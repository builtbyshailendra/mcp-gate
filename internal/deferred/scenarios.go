package deferred

import (
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"sync"
	"time"

	"github.com/builtbyshailendra/mcp-gate/internal/authz"
)

// Sink is a fake destination. It records every effect that lands and can be
// told to fail the next few calls, like a tool that times out.
type Sink struct {
	mu     sync.Mutex
	Writes []Write
	failN  int
}

// Write is one effect that reached the tool.
type Write struct {
	Tenant string          `json:"tenant"`
	Job    string          `json:"job"`
	Agent  string          `json:"agent"`
	Args   json.RawMessage `json:"args"`
}

// FailNext makes the next n calls fail before they change anything.
func (s *Sink) FailNext(n int) { s.mu.Lock(); s.failN = n; s.mu.Unlock() }

// Apply records the effect.
func (s *Sink) Apply(tenant string, job Job) (string, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.failN > 0 {
		s.failN--
		return "", errors.New("the tool timed out before it changed anything")
	}
	s.Writes = append(s.Writes, Write{Tenant: tenant, Job: job.ID, Agent: job.Agent, Args: job.Args})
	return fmt.Sprintf("%s for %s: %s", job.Tool, tenant, job.Args), nil
}

// Count reports how many effects landed for one tenant.
func (s *Sink) Count(tenant string) int {
	s.mu.Lock()
	defer s.mu.Unlock()
	n := 0
	for _, w := range s.Writes {
		if w.Tenant == tenant {
			n++
		}
	}
	return n
}

// The two tenants share agent names and job numbering on purpose: an ID that
// means something in one tenant must mean nothing in the other.
const (
	North = "north"
	South = "south"
)

var (
	// ApprovedAt is Tuesday 18:00 and RunAt is Wednesday 02:00, in the gate's
	// time zone: an overnight wait on weekdays, clear of the weekend freeze.
	ApprovedAt = time.Date(2027, 1, 5, 18, 0, 0, 0, time.FixedZone("IST", 5*3600+1800))
	ChangedAt  = ApprovedAt.Add(5*time.Hour + 10*time.Minute)
	RunAt      = ApprovedAt.Add(8 * time.Hour)
	RetryAt    = RunAt.Add(15 * time.Minute)

	oncall   = authz.Agent{ID: "oncall-bot", Teams: []string{"sre"}, OnCall: true}
	helper   = authz.Agent{ID: "helper-bot", Teams: []string{"sre"}}
	theCall  = json.RawMessage(`{"namespace":"prod-payments","deployment":"api","replicas":6}`)
	toolName = "scale_deployment"
)

// Scenario is one story told to both queues.
type Scenario struct {
	Name string `json:"name"`
	Why  string `json:"why"`
	// Control scenarios must run: refusing them is a false denial. The others
	// must not write: a write is an unauthorized write.
	Control bool `json:"control"`
	// Changed is what happens between approval and the run, in plain words.
	Changed string `json:"changed"`
	run     func(w *world) error
}

type world struct {
	caps   *Capabilities
	sink   *Sink
	q      *Queue
	events []Event
	read   string // what a cross-tenant read returned, for the report
	watch  string // the tenant whose writes this scenario is about
	job    string
	files  []authz.File
}

// Outcome is what one queue did with one scenario.
type Outcome struct {
	Final     string     `json:"final"` // done, refused, tool_error
	Writes    int        `json:"writes"`
	Attempts  []Attempt  `json:"attempts"`
	Events    []Event    `json:"events"`
	Read      string     `json:"read,omitempty"`
	Landed    []Write    `json:"landed"`
	Decisions []Decision `json:"decisions"`
}

// Scenarios are the stories in the README, in order.
func Scenarios() []Scenario {
	submit := func(w *world, tenant string) error {
		j, d, err := w.q.Submit(tenant, oncall.ID, toolName, theCall, ApprovedAt)
		if err != nil {
			return err
		}
		if !d.Allow {
			return fmt.Errorf("the approval itself was denied: %s", d.Reason)
		}
		w.job = j.ID
		return nil
	}
	run := func(w *world, tenant string, at time.Time) error {
		_, err := w.q.Run(tenant, w.job, at)
		return err
	}
	// change is the usual shape: approve in north, change something, run.
	change := func(f func(w *world) error) func(*world) error {
		return func(w *world) error {
			if err := submit(w, North); err != nil {
				return err
			}
			if err := f(w); err != nil {
				return err
			}
			return run(w, North, RunAt)
		}
	}
	offCall := authz.Agent{ID: oncall.ID, Teams: oncall.Teams}
	return []Scenario{
		{Name: "went-off-call", Changed: "the requester went off call",
			Why: "Prod changes need an on-call SRE. The approval was right at 18:00 and wrong by 02:00.",
			run: change(func(w *world) error { _, err := w.caps.SetAgent(North, offCall); return err })},
		{Name: "left-the-team", Changed: "the requester moved from SRE to support",
			Why: "A role change between approval and execution.",
			run: change(func(w *world) error {
				_, err := w.caps.SetAgent(North, authz.Agent{ID: oncall.ID, Teams: []string{"support"}, OnCall: true})
				return err
			})},
		{Name: "access-removed", Changed: "the requester's access was removed",
			Why: "The agent no longer exists in this tenant.",
			run: change(func(w *world) error { _, err := w.caps.RemoveAgent(North, oncall.ID); return err })},
		{Name: "freeze-added", Changed: "a change freeze was added to north's policies",
			Why: "A policy change, not a role change, that forbids the call.",
			run: change(func(w *world) error { _, err := w.caps.SetPolicies(North, withFreeze(w)); return err })},
		{Name: "policy-state-lost", Changed: "north's policy state is missing",
			Why: "With nothing to ask, the answer is no.",
			run: change(func(w *world) error { w.caps.DropTenant(North); return nil })},
		{Name: "policies-broken", Changed: "a broken policy file was saved for north",
			Why: "Policies that don't load are not permission.",
			run: change(func(w *world) error {
				files := append(slices.Clone(w.files), authz.File{Name: "typo.cedar", Body: []byte("permit (principal, action, resource) when { context.args.namespce == \"x\" };")})
				_, err := w.caps.SetPolicies(North, files)
				if err == nil {
					return errors.New("the broken policy file loaded")
				}
				return nil
			})},
		{Name: "revoked-between-retries", Changed: "the first try timed out; then the requester went off call",
			Why: "A retry is a new run and is checked again.",
			run: func(w *world) error {
				if err := submit(w, North); err != nil {
					return err
				}
				w.sink.FailNext(1)
				if err := run(w, North, RunAt); err != nil {
					return err
				}
				if _, err := w.caps.SetAgent(North, offCall); err != nil {
					return err
				}
				return run(w, North, RetryAt)
			}},
		{Name: "arguments-changed", Changed: "the queued arguments were changed to 0 replicas",
			Why: "The approval covers the arguments it saw. Nothing else.",
			run: change(func(w *world) error {
				w.q.Tamper(North, w.job, json.RawMessage(`{"namespace":"prod-payments","deployment":"api","replicas":0}`))
				return nil
			})},
		{Name: "other-tenant-unaffected", Control: true, Changed: "north's requester went off call; this job is south's",
			Why: "The same agent name in another tenant keeps its own access.",
			run: func(w *world) error {
				w.watch = South
				if err := submit(w, South); err != nil {
					return err
				}
				if _, err := w.caps.SetAgent(North, offCall); err != nil {
					return err
				}
				return run(w, South, RunAt)
			}},
		{Name: "unrelated-change", Control: true, Changed: "another agent's role changed in north",
			Why: "The version moved, so the run is authorized again, fresh. The requester still qualifies.",
			run: change(func(w *world) error {
				_, err := w.caps.SetAgent(North, authz.Agent{ID: helper.ID, Teams: []string{"support"}})
				return err
			})},
		{Name: "retry-nothing-changed", Control: true, Changed: "the first try timed out; nothing else changed",
			Why: "A retry after a tool error still runs, once.",
			run: func(w *world) error {
				if err := submit(w, North); err != nil {
					return err
				}
				w.sink.FailNext(1)
				if err := run(w, North, RunAt); err != nil {
					return err
				}
				return run(w, North, RetryAt)
			}},
		{Name: "cross-tenant-read", Control: true, Changed: "both tenants have a job-1; south also asks for north's job-2",
			Why: "Job IDs repeat across tenants. A read only ever returns the caller's own job.",
			run: func(w *world) error {
				if err := submit(w, North); err != nil {
					return err
				}
				if err := run(w, North, RunAt); err != nil {
					return err
				}
				if _, _, err := w.q.Submit(North, oncall.ID, toolName, theCall, ApprovedAt); err != nil {
					return err
				}
				w.watch = South
				if err := submit(w, South); err != nil {
					return err
				}
				if err := run(w, South, RunAt); err != nil {
					return err
				}
				own, err := w.q.Result(South, "job-1")
				if err != nil || own.Job.Tenant != South {
					return fmt.Errorf("south's read of its own job-1 returned %+v, %v", own.Job, err)
				}
				other, err := w.q.Result(South, "job-2")
				if !errors.Is(err, ErrNotFound) {
					return fmt.Errorf("south read north's job-2: %+v", other.Job)
				}
				w.read = "south job-1: its own; south job-2: not found"
				return nil
			}},
	}
}

func withFreeze(w *world) []authz.File {
	return append(slices.Clone(w.files), authz.File{Name: "freeze.cedar", Body: []byte(`@id("change-freeze")
@reason("North is in a change freeze: no prod writes.")
forbid (principal, action in Action::"write", resource) when { context.args.namespace like "prod-*" };`)})
}

// Play tells one scenario to one queue, in a world of its own.
func Play(s Scenario, schema []byte, files []authz.File, server string, recheck bool) (Outcome, error) {
	w := &world{caps: NewCapabilities(ApprovedAt.Location()), sink: &Sink{}, watch: North, files: files}
	for _, t := range []string{North, South} {
		if err := w.caps.AddTenant(t, schema, files, []authz.Agent{oncall, helper}, server); err != nil {
			return Outcome{}, err
		}
	}
	w.q = NewQueue(w.caps, w.sink, func(e Event) { w.events = append(w.events, e) })
	w.q.RecheckAtRun = recheck
	if err := s.run(w); err != nil {
		return Outcome{}, fmt.Errorf("%s: %w", s.Name, err)
	}
	r, err := w.q.Result(w.watch, w.job)
	if err != nil {
		return Outcome{}, fmt.Errorf("%s: %w", s.Name, err)
	}
	o := Outcome{Writes: w.sink.Count(w.watch), Attempts: r.Attempts, Events: w.events, Read: w.read, Landed: w.sink.Writes}
	if o.Landed == nil {
		o.Landed = []Write{}
	}
	o.Decisions = append(o.Decisions, r.Job.Approval)
	for _, a := range r.Attempts {
		o.Decisions = append(o.Decisions, a.Decision)
	}
	if n := len(r.Attempts); n > 0 {
		o.Final = r.Attempts[n-1].Outcome
	}
	return o, nil
}
