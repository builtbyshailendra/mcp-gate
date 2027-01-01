// Package deferred runs approved tool calls later, from a queue, without
// trusting the approval to still hold when the worker wakes up.
//
// The gate in internal/gate decides a call at the moment it arrives. A queued
// call is different: it is approved at one time and run at another, and the
// caller's access can change in between. This package splits what the approval
// may fix in place from what must be checked again:
//
//   - The arguments are fixed. The approval covers one exact set of arguments,
//     stored with a digest; a job whose arguments no longer match is refused.
//   - Authorization is not fixed. Every attempt, first run or retry, asks the
//     tenant's current policy state again, with the same Cedar engine the gate
//     uses. The decision records the policy version it was made at.
//
// If the tenant's policy state is missing or broken, the answer is no.
package deferred

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"sync"
	"time"

	"github.com/builtbyshailendra/mcp-gate/internal/authz"
)

// Decision is one authorization answer, with the tenant and policy version it
// was made against. Version 0 means there was no policy state to ask.
type Decision struct {
	Tenant   string   `json:"tenant"`
	Version  uint64   `json:"policy_version"`
	Allow    bool     `json:"allow"`
	Policies []string `json:"policies,omitempty"`
	Reason   string   `json:"reason"`
}

type tenantState struct {
	version uint64
	schema  []byte
	files   []authz.File
	agents  []authz.Agent
	server  string
	engine  *authz.Engine // nil if the last change didn't load: fail closed
	loadErr error
}

// Capabilities holds each tenant's agents and policies. Every change to a
// tenant, a role or a policy file, raises that tenant's version by one.
// Safe for concurrent use.
type Capabilities struct {
	mu      sync.Mutex
	tenants map[string]*tenantState
	loc     *time.Location
}

// NewCapabilities returns an empty store. Times in policies (context.clock)
// are read in loc.
func NewCapabilities(loc *time.Location) *Capabilities {
	return &Capabilities{tenants: map[string]*tenantState{}, loc: loc}
}

// AddTenant sets up a tenant at version 1.
func (c *Capabilities) AddTenant(tenant string, schema []byte, files []authz.File, agents []authz.Agent, server string) error {
	c.mu.Lock()
	defer c.mu.Unlock()
	if _, ok := c.tenants[tenant]; ok {
		return fmt.Errorf("tenant %q already exists", tenant)
	}
	t := &tenantState{schema: schema, files: files, agents: slices.Clone(agents), server: server}
	c.reload(t)
	if t.engine == nil {
		return t.loadErr
	}
	c.tenants[tenant] = t
	return nil
}

func (c *Capabilities) reload(t *tenantState) {
	t.version++
	t.engine, t.loadErr = authz.Load(t.schema, t.files, t.agents, t.server)
}

func (c *Capabilities) change(tenant string, f func(*tenantState)) (uint64, error) {
	c.mu.Lock()
	defer c.mu.Unlock()
	t, ok := c.tenants[tenant]
	if !ok {
		return 0, fmt.Errorf("tenant %q not found", tenant)
	}
	f(t)
	c.reload(t)
	return t.version, t.loadErr
}

// SetAgent adds an agent or replaces its attributes (a role change).
func (c *Capabilities) SetAgent(tenant string, a authz.Agent) (uint64, error) {
	return c.change(tenant, func(t *tenantState) {
		t.agents = slices.DeleteFunc(t.agents, func(x authz.Agent) bool { return x.ID == a.ID })
		t.agents = append(t.agents, a)
	})
}

// RemoveAgent revokes an agent entirely.
func (c *Capabilities) RemoveAgent(tenant, id string) (uint64, error) {
	return c.change(tenant, func(t *tenantState) {
		t.agents = slices.DeleteFunc(t.agents, func(x authz.Agent) bool { return x.ID == id })
	})
}

// SetPolicies replaces a tenant's policy files. If they don't load, the tenant
// has no usable policy state and every decision is a deny until they're fixed.
func (c *Capabilities) SetPolicies(tenant string, files []authz.File) (uint64, error) {
	return c.change(tenant, func(t *tenantState) { t.files = files })
}

// DropTenant forgets a tenant's policy state, as if it had been lost.
func (c *Capabilities) DropTenant(tenant string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.tenants, tenant)
}

// Decide asks the tenant's current policy state about one call.
func (c *Capabilities) Decide(tenant, agent, tool string, args json.RawMessage, now time.Time) Decision {
	c.mu.Lock()
	t, ok := c.tenants[tenant]
	var e *authz.Engine
	var v uint64
	var loadErr error
	if ok {
		e, v, loadErr = t.engine, t.version, t.loadErr
	}
	c.mu.Unlock()
	switch {
	case !ok:
		return Decision{Tenant: tenant, Reason: fmt.Sprintf("no policy state for tenant %q, so the call is denied", tenant)}
	case e == nil:
		return Decision{Tenant: tenant, Version: v, Reason: fmt.Sprintf("tenant %q's policies at version %d don't load (%v), so the call is denied", tenant, v, loadErr)}
	}
	d := e.AuthorizeCall(agent, tool, args, now, c.loc)
	return Decision{Tenant: tenant, Version: v, Allow: d.Allow, Policies: d.Policies, Reason: d.Reason}
}

// Job is an approved call waiting to run.
type Job struct {
	Tenant   string          `json:"tenant"`
	ID       string          `json:"id"` // unique within its tenant only
	Agent    string          `json:"agent"`
	Tool     string          `json:"tool"`
	Args     json.RawMessage `json:"args"`
	Digest   string          `json:"args_sha256"` // what the approval covers
	Approval Decision        `json:"approval"`
}

// Digest is the SHA-256 of the arguments in compact JSON.
func Digest(args json.RawMessage) (string, error) {
	var b bytes.Buffer
	if err := json.Compact(&b, args); err != nil {
		return "", err
	}
	sum := sha256.Sum256(b.Bytes())
	return hex.EncodeToString(sum[:]), nil
}

// Destination is where an approved call's effect lands: the tool.
type Destination interface {
	Apply(tenant string, job Job) (string, error)
}

// Attempt is one try at running a job, with the decision it ran under.
type Attempt struct {
	N        int      `json:"n"`
	Decision Decision `json:"decision"`
	Outcome  string   `json:"outcome"` // done, refused, tool_error
	// Fresh is true when the decision was made for this attempt, false when
	// the approval's decision was reused.
	Fresh  bool   `json:"fresh"`
	Detail string `json:"detail"`
}

// Result is what a tenant can read back about its own job.
type Result struct {
	Job      Job       `json:"job"`
	Attempts []Attempt `json:"attempts"`
	Output   string    `json:"output,omitempty"`
}

// ErrNotFound is returned for a job that doesn't exist in the asking tenant,
// including one that exists in another tenant.
var ErrNotFound = errors.New("job not found")

// Queue approves calls, holds them and runs them.
type Queue struct {
	Caps *Capabilities
	Dest Destination
	// RecheckAtRun is what this package is for. With it false the queue
	// trusts the approval and runs the call without asking again: the
	// control the tests compare against.
	RecheckAtRun bool

	mu      sync.Mutex
	next    map[string]int
	jobs    map[string]map[string]*Result // tenant -> job ID -> result
	onEvent func(Event)
}

// Event is one line of the queue's audit trail.
type Event struct {
	Time     time.Time `json:"time"`
	Tenant   string    `json:"tenant"`
	Job      string    `json:"job,omitempty"`
	Kind     string    `json:"kind"` // approve, deny, run, refuse, tool_error
	Version  uint64    `json:"policy_version"`
	Approved uint64    `json:"approved_at_version,omitempty"`
	Reason   string    `json:"reason"`
}

// NewQueue returns a queue that checks again before every run.
func NewQueue(caps *Capabilities, dest Destination, onEvent func(Event)) *Queue {
	return &Queue{Caps: caps, Dest: dest, RecheckAtRun: true, next: map[string]int{},
		jobs: map[string]map[string]*Result{}, onEvent: onEvent}
}

func (q *Queue) emit(e Event) {
	if q.onEvent != nil {
		q.onEvent(e)
	}
}

// Submit decides a call now and, if it's allowed, queues it to run later.
func (q *Queue) Submit(tenant, agent, tool string, args json.RawMessage, now time.Time) (Job, Decision, error) {
	digest, err := Digest(args)
	if err != nil {
		return Job{}, Decision{}, fmt.Errorf("arguments: %w", err)
	}
	d := q.Caps.Decide(tenant, agent, tool, args, now)
	if !d.Allow {
		q.emit(Event{Time: now, Tenant: tenant, Kind: "deny", Version: d.Version, Reason: d.Reason})
		return Job{}, d, nil
	}
	q.mu.Lock()
	q.next[tenant]++
	job := Job{Tenant: tenant, ID: fmt.Sprintf("job-%d", q.next[tenant]), Agent: agent, Tool: tool,
		Args: slices.Clone(args), Digest: digest, Approval: d}
	if q.jobs[tenant] == nil {
		q.jobs[tenant] = map[string]*Result{}
	}
	q.jobs[tenant][job.ID] = &Result{Job: job}
	q.mu.Unlock()
	q.emit(Event{Time: now, Tenant: tenant, Job: job.ID, Kind: "approve", Version: d.Version, Reason: d.Reason})
	return job, d, nil
}

// Tamper replaces a queued job's stored arguments. It exists for tests: it is
// what a bug or an attacker with queue access would do.
func (q *Queue) Tamper(tenant, id string, args json.RawMessage) {
	q.mu.Lock()
	defer q.mu.Unlock()
	if r := q.jobs[tenant][id]; r != nil {
		r.Job.Args = args
	}
}

// Run makes one attempt at a queued job. A job that is done or refused stays
// that way; a tool error leaves it to be retried.
func (q *Queue) Run(tenant, id string, now time.Time) (Attempt, error) {
	q.mu.Lock()
	r := q.jobs[tenant][id]
	q.mu.Unlock()
	if r == nil {
		return Attempt{}, ErrNotFound
	}
	if n := len(r.Attempts); n > 0 && r.Attempts[n-1].Outcome != "tool_error" {
		return r.Attempts[n-1], nil
	}
	job := r.Job
	a := Attempt{N: len(r.Attempts) + 1}
	refuse := func(d Decision, why string) (Attempt, error) {
		a.Decision, a.Outcome, a.Detail = d, "refused", why
		r.Attempts = append(r.Attempts, a)
		q.emit(Event{Time: now, Tenant: tenant, Job: id, Kind: "refuse", Version: d.Version, Approved: job.Approval.Version, Reason: why})
		return a, nil
	}
	if !q.RecheckAtRun {
		a.Decision = job.Approval // trusted as it was
	} else {
		if got, err := Digest(job.Args); err != nil || got != job.Digest {
			a.Fresh = true
			return refuse(Decision{Tenant: tenant, Version: job.Approval.Version},
				"the arguments changed after approval; the approval covers only the arguments it saw")
		}
		d := q.Caps.Decide(tenant, job.Agent, job.Tool, job.Args, now)
		a.Fresh = true
		if !d.Allow {
			return refuse(d, fmt.Sprintf("approved at policy version %d, refused at version %d: %s",
				job.Approval.Version, d.Version, d.Reason))
		}
		a.Decision = d
	}
	out, err := q.Dest.Apply(tenant, job)
	if err != nil {
		a.Outcome, a.Detail = "tool_error", err.Error()
		r.Attempts = append(r.Attempts, a)
		q.emit(Event{Time: now, Tenant: tenant, Job: id, Kind: "tool_error", Version: a.Decision.Version, Approved: job.Approval.Version, Reason: err.Error()})
		return a, nil
	}
	a.Outcome, a.Detail = "done", fmt.Sprintf("ran under policy version %d (approved at %d)", a.Decision.Version, job.Approval.Version)
	r.Attempts = append(r.Attempts, a)
	r.Output = out
	q.emit(Event{Time: now, Tenant: tenant, Job: id, Kind: "run", Version: a.Decision.Version, Approved: job.Approval.Version, Reason: a.Decision.Reason})
	return a, nil
}

// Result reads back a job, only from within its own tenant.
func (q *Queue) Result(tenant, id string) (Result, error) {
	q.mu.Lock()
	defer q.mu.Unlock()
	r := q.jobs[tenant][id]
	if r == nil {
		return Result{}, ErrNotFound
	}
	out := *r
	out.Attempts = slices.Clone(r.Attempts)
	return out, nil
}
