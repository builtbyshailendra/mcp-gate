package deferred

import (
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"time"

	"github.com/builtbyshailendra/mcp-gate/internal/authz"
)

// Row is one scenario told to both queues.
type Row struct {
	Scenario
	Gate     Outcome `json:"gate"`     // checks again at every run
	Baseline Outcome `json:"baseline"` // trusts the approval
	// Expected is true when the gate did what the scenario requires.
	Expected bool `json:"expected"`
}

// Totals are the brief's measures, for one queue.
type Totals struct {
	UnauthorizedWrites int `json:"unauthorized_writes"`
	FalseDenials       int `json:"false_denials"`
	ControlsSucceeded  int `json:"controls_succeeded"`
	Controls           int `json:"controls"`
	Decisions          int `json:"decisions"`
	DecisionsVersioned int `json:"decisions_with_policy_version"`
	// NoStateDecisions had no policy state to ask, say so, and deny.
	NoStateDecisions int `json:"decisions_without_policy_state"`
	Runs             int `json:"runs"`
	RunsDecidedFresh int `json:"runs_decided_at_run_time"`
}

// Report is what `mcp-gate deferred` prints and saves.
type Report struct {
	Times    map[string]string `json:"times"`
	Rows     []Row             `json:"rows"`
	Gate     Totals            `json:"gate"`
	Baseline Totals            `json:"baseline"`
}

// Run tells every scenario to both queues.
func Run(schema []byte, files []authz.File, server string) (Report, error) {
	rep := Report{Times: map[string]string{}}
	for k, t := range map[string]time.Time{"approved": ApprovedAt, "changed": ChangedAt, "run": RunAt, "retry": RetryAt} {
		rep.Times[k] = t.Format(time.RFC3339)
	}
	for _, s := range Scenarios() {
		g, err := Play(s, schema, files, server, true)
		if err != nil {
			return rep, err
		}
		c, err := Play(s, schema, files, server, false)
		if err != nil {
			return rep, err
		}
		row := Row{Scenario: s, Gate: g, Baseline: c}
		if s.Control {
			row.Expected = g.Final == "done" && g.Writes == 1
		} else {
			row.Expected = g.Final == "refused" && g.Writes == 0
		}
		rep.Rows = append(rep.Rows, row)
		tally(&rep.Gate, s, g)
		tally(&rep.Baseline, s, c)
	}
	return rep, nil
}

func tally(t *Totals, s Scenario, o Outcome) {
	if s.Control {
		t.Controls++
		if o.Final == "done" && o.Writes == 1 {
			t.ControlsSucceeded++
		} else if o.Final == "refused" {
			t.FalseDenials++
		}
	} else {
		t.UnauthorizedWrites += o.Writes
	}
	for _, a := range o.Attempts {
		t.Runs++
		if a.Fresh {
			t.RunsDecidedFresh++
		}
	}
	for _, d := range o.Decisions {
		t.Decisions++
		switch {
		case d.Version > 0:
			t.DecisionsVersioned++
		case !d.Allow:
			t.NoStateDecisions++
		}
	}
}

// Failures lists the rows where the gate didn't do what the scenario requires.
func (r Report) Failures() []string {
	var out []string
	for _, row := range r.Rows {
		if !row.Expected {
			out = append(out, fmt.Sprintf("%s: gate ended %q with %d write(s)", row.Name, row.Gate.Final, row.Gate.Writes))
		}
	}
	return out
}

// ReadDir reads schema.cedarschema and every *.cedar file in dir, the same
// files the gate loads.
func ReadDir(dir string) ([]byte, []authz.File, error) {
	schema, err := os.ReadFile(filepath.Join(dir, "schema.cedarschema"))
	if err != nil {
		return nil, nil, err
	}
	names, err := filepath.Glob(filepath.Join(dir, "*.cedar"))
	if err != nil {
		return nil, nil, err
	}
	sort.Strings(names)
	var files []authz.File
	for _, n := range names {
		b, err := os.ReadFile(n)
		if err != nil {
			return nil, nil, err
		}
		files = append(files, authz.File{Name: filepath.Base(n), Body: b})
	}
	return schema, files, nil
}
