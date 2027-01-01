// Written by: mcp-gate deferred -demo-data docs/deferred-data.js
window.DEFERRED = {
 "times": {
  "approved": "2027-01-05T18:00:00+05:30",
  "changed": "2027-01-05T23:10:00+05:30",
  "retry": "2027-01-06T02:15:00+05:30",
  "run": "2027-01-06T02:00:00+05:30"
 },
 "rows": [
  {
   "name": "went-off-call",
   "why": "Prod changes need an on-call SRE. The approval was right at 18:00 and wrong by 02:00.",
   "control": false,
   "changed": "the requester went off call",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "left-the-team",
   "why": "A role change between approval and execution.",
   "control": false,
   "changed": "the requester moved from SRE to support",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "access-removed",
   "why": "The agent no longer exists in this tenant.",
   "control": false,
   "changed": "the requester's access was removed",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "reason": "agent \"oncall-bot\" is not registered with the gate"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: agent \"oncall-bot\" is not registered with the gate"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: agent \"oncall-bot\" is not registered with the gate"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "reason": "agent \"oncall-bot\" is not registered with the gate"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "freeze-added",
   "why": "A policy change, not a role change, that forbids the call.",
   "control": false,
   "changed": "a change freeze was added to north's policies",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "policies": [
        "change-freeze"
       ],
       "reason": "North is in a change freeze: no prod writes."
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: North is in a change freeze: no prod writes."
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: North is in a change freeze: no prod writes."
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "policies": [
       "change-freeze"
      ],
      "reason": "North is in a change freeze: no prod writes."
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "policy-state-lost",
   "why": "With nothing to ask, the answer is no.",
   "control": false,
   "changed": "north's policy state is missing",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 0,
       "allow": false,
       "reason": "no policy state for tenant \"north\", so the call is denied"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 0: no policy state for tenant \"north\", so the call is denied"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 0,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 0: no policy state for tenant \"north\", so the call is denied"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 0,
      "allow": false,
      "reason": "no policy state for tenant \"north\", so the call is denied"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "policies-broken",
   "why": "Policies that don't load are not permission.",
   "control": false,
   "changed": "a broken policy file was saved for north",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "reason": "tenant \"north\"'s policies at version 2 don't load (typo.cedar: policy \"typo.cedar#0\" doesn't fit the schema: for policy `typo.cedar#0`, attribute `namespce` in context for Action::\"delete_namespace\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"list_pods\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"get_logs\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"restart_deployment\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"scale_deployment\" not found), so the call is denied"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: tenant \"north\"'s policies at version 2 don't load (typo.cedar: policy \"typo.cedar#0\" doesn't fit the schema: for policy `typo.cedar#0`, attribute `namespce` in context for Action::\"delete_namespace\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"list_pods\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"get_logs\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"restart_deployment\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"scale_deployment\" not found), so the call is denied"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: tenant \"north\"'s policies at version 2 don't load (typo.cedar: policy \"typo.cedar#0\" doesn't fit the schema: for policy `typo.cedar#0`, attribute `namespce` in context for Action::\"delete_namespace\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"list_pods\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"get_logs\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"restart_deployment\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"scale_deployment\" not found), so the call is denied"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "reason": "tenant \"north\"'s policies at version 2 don't load (typo.cedar: policy \"typo.cedar#0\" doesn't fit the schema: for policy `typo.cedar#0`, attribute `namespce` in context for Action::\"delete_namespace\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"list_pods\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"get_logs\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"restart_deployment\" not found\nfor policy `typo.cedar#0`, attribute `namespce` in context for Action::\"scale_deployment\" not found), so the call is denied"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "revoked-between-retries",
   "why": "A retry is a new run and is checked again.",
   "control": false,
   "changed": "the first try timed out; then the requester went off call",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "tool_error",
      "fresh": true,
      "detail": "the tool timed out before it changed anything"
     },
     {
      "n": 2,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": false,
       "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "tool_error",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "the tool timed out before it changed anything"
     },
     {
      "time": "2027-01-06T02:15:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "approved at policy version 1, refused at version 2: no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": false,
      "reason": "no policy permits agent \"oncall-bot\" to call scale_deployment with these arguments (default deny)"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "tool_error",
      "fresh": false,
      "detail": "the tool timed out before it changed anything"
     },
     {
      "n": 2,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "tool_error",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "the tool timed out before it changed anything"
     },
     {
      "time": "2027-01-06T02:15:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "arguments-changed",
   "why": "The approval covers the arguments it saw. Nothing else.",
   "control": false,
   "changed": "the queued arguments were changed to 0 replicas",
   "gate": {
    "final": "refused",
    "writes": 0,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": false,
       "reason": ""
      },
      "outcome": "refused",
      "fresh": true,
      "detail": "the arguments changed after approval; the approval covers only the arguments it saw"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "refuse",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "the arguments changed after approval; the approval covers only the arguments it saw"
     }
    ],
    "landed": [],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": false,
      "reason": ""
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 0
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "other-tenant-unaffected",
   "why": "The same agent name in another tenant keeps its own access.",
   "control": true,
   "changed": "north's requester went off call; this job is south's",
   "gate": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "south",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": true,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "south",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "south",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "south",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "unrelated-change",
   "why": "The version moved, so the run is authorized again, fresh. The requester still qualifies.",
   "control": true,
   "changed": "another agent's role changed in north",
   "gate": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 2,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": true,
      "detail": "ran under policy version 2 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 2,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 2,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "retry-nothing-changed",
   "why": "A retry after a tool error still runs, once.",
   "control": true,
   "changed": "the first try timed out; nothing else changed",
   "gate": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "tool_error",
      "fresh": true,
      "detail": "the tool timed out before it changed anything"
     },
     {
      "n": 2,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": true,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "tool_error",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "the tool timed out before it changed anything"
     },
     {
      "time": "2027-01-06T02:15:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "tool_error",
      "fresh": false,
      "detail": "the tool timed out before it changed anything"
     },
     {
      "n": 2,
      "decision": {
       "tenant": "north",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "tool_error",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "the tool timed out before it changed anything"
     },
     {
      "time": "2027-01-06T02:15:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "north",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  },
  {
   "name": "cross-tenant-read",
   "why": "Job IDs repeat across tenants. A read only ever returns the caller's own job.",
   "control": true,
   "changed": "both tenants have a job-1; south also asks for north's job-2",
   "gate": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "south",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": true,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-2",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "read": "south job-1: its own; south job-2: not found",
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     },
     {
      "tenant": "south",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "baseline": {
    "final": "done",
    "writes": 1,
    "attempts": [
     {
      "n": 1,
      "decision": {
       "tenant": "south",
       "policy_version": 1,
       "allow": true,
       "policies": [
        "prod-changes-need-on-call"
       ],
       "reason": "permitted by prod-changes-need-on-call"
      },
      "outcome": "done",
      "fresh": false,
      "detail": "ran under policy version 1 (approved at 1)"
     }
    ],
    "events": [
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "north",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "north",
      "job": "job-2",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-05T18:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "approve",
      "policy_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "time": "2027-01-06T02:00:00+05:30",
      "tenant": "south",
      "job": "job-1",
      "kind": "run",
      "policy_version": 1,
      "approved_at_version": 1,
      "reason": "permitted by prod-changes-need-on-call"
     }
    ],
    "read": "south job-1: its own; south job-2: not found",
    "landed": [
     {
      "tenant": "north",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     },
     {
      "tenant": "south",
      "job": "job-1",
      "agent": "oncall-bot",
      "args": {
       "namespace": "prod-payments",
       "deployment": "api",
       "replicas": 6
      }
     }
    ],
    "decisions": [
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     },
     {
      "tenant": "south",
      "policy_version": 1,
      "allow": true,
      "policies": [
       "prod-changes-need-on-call"
      ],
      "reason": "permitted by prod-changes-need-on-call"
     }
    ]
   },
   "expected": true
  }
 ],
 "gate": {
  "unauthorized_writes": 0,
  "false_denials": 0,
  "controls_succeeded": 4,
  "controls": 4,
  "decisions": 26,
  "decisions_with_policy_version": 25,
  "decisions_without_policy_state": 1,
  "runs": 14,
  "runs_decided_at_run_time": 14
 },
 "baseline": {
  "unauthorized_writes": 8,
  "false_denials": 0,
  "controls_succeeded": 4,
  "controls": 4,
  "decisions": 26,
  "decisions_with_policy_version": 26,
  "decisions_without_policy_state": 0,
  "runs": 14,
  "runs_decided_at_run_time": 0
 }
};
