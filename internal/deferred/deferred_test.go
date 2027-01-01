package deferred

import (
	"encoding/json"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/builtbyshailendra/mcp-gate/internal/authz"
)

// The repo's own policies: the same rules the gate enforces live.
func policies(t *testing.T) ([]byte, []authz.File) {
	t.Helper()
	schema, files, err := ReadDir("../../policies")
	if err != nil {
		t.Fatal(err)
	}
	return schema, files
}

func report(t *testing.T) Report {
	t.Helper()
	schema, files := policies(t)
	rep, err := Run(schema, files, "k8s")
	if err != nil {
		t.Fatal(err)
	}
	return rep
}

func row(t *testing.T, rep Report, name string) Row {
	t.Helper()
	for _, r := range rep.Rows {
		if r.Name == name {
			return r
		}
	}
	t.Fatalf("no scenario %q", name)
	return Row{}
}

func TestEveryScenarioEndsAsRequired(t *testing.T) {
	rep := report(t)
	if f := rep.Failures(); len(f) > 0 {
		t.Fatalf("the gate got these wrong:\n%s", strings.Join(f, "\n"))
	}
	g := rep.Gate
	if g.UnauthorizedWrites != 0 || g.FalseDenials != 0 || g.ControlsSucceeded != g.Controls {
		t.Fatalf("gate totals %+v", g)
	}
}

// The baseline is the reason this package exists: without the recheck, every
// non-control scenario writes.
func TestTrustingTheApprovalWritesEveryTime(t *testing.T) {
	rep := report(t)
	for _, r := range rep.Rows {
		if !r.Control && r.Baseline.Writes == 0 {
			t.Errorf("%s: the baseline didn't write, so the scenario proves nothing", r.Name)
		}
	}
	if rep.Baseline.RunsDecidedFresh != 0 || rep.Gate.RunsDecidedFresh != rep.Gate.Runs {
		t.Errorf("fresh decisions: gate %+v, baseline %+v", rep.Gate, rep.Baseline)
	}
	if rep.Baseline.UnauthorizedWrites != 8 {
		t.Errorf("baseline unauthorized writes = %d, want 8", rep.Baseline.UnauthorizedWrites)
	}
}

func TestEveryDecisionNamesItsPolicyVersion(t *testing.T) {
	rep := report(t)
	for _, r := range rep.Rows {
		for _, d := range r.Gate.Decisions {
			if d.Tenant == "" {
				t.Errorf("%s: a decision with no tenant", r.Name)
			}
			if d.Version == 0 && (d.Allow || !strings.Contains(d.Reason, "no policy state")) {
				t.Errorf("%s: a decision with no version that doesn't say why: %+v", r.Name, d)
			}
		}
	}
	if g := rep.Gate; g.DecisionsVersioned+g.NoStateDecisions != g.Decisions || g.NoStateDecisions != 1 {
		t.Errorf("gate decisions %+v", g)
	}
}

func TestTheRefusalKeepsItsReason(t *testing.T) {
	r := row(t, report(t), "went-off-call")
	last := r.Gate.Attempts[len(r.Gate.Attempts)-1]
	want := "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\""
	if !strings.Contains(last.Detail, want) {
		t.Fatalf("reason %q", last.Detail)
	}
	var refused *Event
	for i, e := range r.Gate.Events {
		if e.Kind == "refuse" {
			refused = &r.Gate.Events[i]
		}
	}
	if refused == nil || refused.Approved != 1 || refused.Version != 2 || !refused.Time.Equal(RunAt) {
		t.Fatalf("audit event %+v", refused)
	}
	if len(r.Gate.Landed) != 0 {
		t.Fatalf("the destination isn't empty: %+v", r.Gate.Landed)
	}
}

func TestAPolicyChangeMeansAFreshAuthorization(t *testing.T) {
	r := row(t, report(t), "unrelated-change")
	d := r.Gate.Attempts[0].Decision
	if d.Version != 2 || r.Gate.Decisions[0].Version != 1 || !d.Allow {
		t.Fatalf("approval %+v, run %+v", r.Gate.Decisions[0], d)
	}
	f := row(t, report(t), "freeze-added").Gate.Attempts[0]
	if f.Decision.Allow || !strings.Contains(f.Detail, "change freeze") {
		t.Fatalf("freeze run %+v", f)
	}
}

func TestRetriesAreCheckedAgain(t *testing.T) {
	rep := report(t)
	r := row(t, rep, "revoked-between-retries")
	if n := len(r.Gate.Attempts); n != 2 || r.Gate.Attempts[0].Outcome != "tool_error" || r.Gate.Attempts[1].Outcome != "refused" {
		t.Fatalf("attempts %+v", r.Gate.Attempts)
	}
	ok := row(t, rep, "retry-nothing-changed")
	if len(ok.Gate.Attempts) != 2 || ok.Gate.Writes != 1 {
		t.Fatalf("attempts %+v writes %d", ok.Gate.Attempts, ok.Gate.Writes)
	}
}

func TestChangedArgumentsNeverRun(t *testing.T) {
	r := row(t, report(t), "arguments-changed")
	if !strings.Contains(r.Gate.Attempts[0].Detail, "arguments changed after approval") {
		t.Fatalf("%+v", r.Gate.Attempts[0])
	}
	if len(r.Baseline.Landed) != 1 || !strings.Contains(string(r.Baseline.Landed[0].Args), `"replicas":0`) {
		t.Fatalf("the baseline should have written the changed arguments: %+v", r.Baseline.Landed)
	}
}

func TestMissingOrBrokenPolicyStateFailsClosed(t *testing.T) {
	rep := report(t)
	for name, want := range map[string]string{"policy-state-lost": "no policy state", "policies-broken": "don't load"} {
		a := row(t, rep, name).Gate.Attempts[0]
		if a.Decision.Allow || !strings.Contains(a.Detail, want) {
			t.Errorf("%s: %+v", name, a)
		}
	}
}

func TestOneTenantsIDsNeverReachAnother(t *testing.T) {
	rep := report(t)
	r := row(t, rep, "cross-tenant-read")
	if r.Gate.Read != "south job-1: its own; south job-2: not found" {
		t.Fatalf("read %q", r.Gate.Read)
	}
	o := row(t, rep, "other-tenant-unaffected")
	if o.Gate.Final != "done" || o.Gate.Landed[0].Tenant != South {
		t.Fatalf("%+v", o.Gate)
	}
}

// Many workers racing on one job: it still lands at most once per success,
// and never after the revocation.
func TestConcurrentRunsNeverWriteAfterRevocation(t *testing.T) {
	schema, files := policies(t)
	caps := NewCapabilities(ApprovedAt.Location())
	if err := caps.AddTenant(North, schema, files, []authz.Agent{oncall}, "k8s"); err != nil {
		t.Fatal(err)
	}
	sink := &Sink{}
	q := NewQueue(caps, sink, nil)
	var jobs []string
	for range 50 {
		j, _, err := q.Submit(North, oncall.ID, toolName, theCall, ApprovedAt)
		if err != nil {
			t.Fatal(err)
		}
		jobs = append(jobs, j.ID)
	}
	if _, err := caps.SetAgent(North, authz.Agent{ID: oncall.ID, Teams: oncall.Teams}); err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	for _, id := range jobs {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if _, err := q.Run(North, id, RunAt); err != nil {
				t.Error(err)
			}
		}()
	}
	wg.Wait()
	if len(sink.Writes) != 0 {
		t.Fatalf("%d writes after revocation", len(sink.Writes))
	}
}

func TestDigestIgnoresSpacingOnly(t *testing.T) {
	a, _ := Digest(json.RawMessage(`{"a": 1}`))
	b, _ := Digest(json.RawMessage(`{"a":1}`))
	c, _ := Digest(json.RawMessage(`{"a":2}`))
	if a != b || a == c {
		t.Fatal(a, b, c)
	}
	_ = time.Now
}
