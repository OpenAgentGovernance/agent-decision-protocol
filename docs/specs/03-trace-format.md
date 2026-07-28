# Trace Format — ADP Specification v0.1

## Overview

The ADP Trace Format defines the standardized event schema for logging agent decisions. Every decision, interaction, and self-modification generates a trace event that forms the basis of the audit trail.

The format is designed to be:
- **Append-only** — Events are immutable once recorded
- **Self-contained** — Each event carries full context for independent interpretation
- **Interoperable** — Compatible with OpenTelemetry spans and Langfuse traces
- **Auditable** — Sufficient for regulatory compliance (Loi 25, EU AI Act, SOX)

---

## Event Types

| Event Type | Code | Description |
|-----------|------|-------------|
| Decision | `decision` | Agent made a decision (D1–D4) |
| Interaction | `interaction` | Agent communicated with another agent |
| Self-Modification | `self_modification` | Agent modified its own behavior |
| Escalation | `escalation` | Decision escalated to human oversight |
| Approval | `approval` | Human approved/rejected a pending action |
| Policy Violation | `policy_violation` | Agent attempted action outside policy |
| Anomaly | `anomaly` | Anomalous behavior detected |

---

## Core Schema

### Decision Event

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ADP Decision Trace Event",
  "type": "object",
  "required": [
    "trace_id", "event_type", "agent_id", "timestamp",
    "decision", "authorization"
  ],
  "properties": {
    "trace_id": {
      "type": "string",
      "description": "Unique identifier for this trace event",
      "pattern": "^tr_[0-9]{8}_[0-9]{6}_[a-f0-9]{4}$"
    },
    "event_type": {
      "type": "string",
      "enum": ["decision", "interaction", "self_modification",
               "escalation", "approval", "policy_violation", "anomaly"]
    },
    "agent_id": {
      "type": "string",
      "description": "Identifier of the agent that generated this event"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time",
      "description": "ISO 8601 timestamp with timezone"
    },
    "session_id": {
      "type": "string",
      "description": "Groups related events in a single agent session"
    },
    "parent_trace_id": {
      "type": "string",
      "description": "Links to a parent event (for causal chains)"
    },
    "decision": {
      "type": "object",
      "required": ["type", "risk_level", "reversibility", "description"],
      "properties": {
        "type": {
          "type": "string",
          "enum": ["D1", "D2", "D3", "D4"]
        },
        "risk_level": {
          "type": "string",
          "enum": ["R1", "R2", "R3", "R4"]
        },
        "reversibility": {
          "type": "string",
          "enum": ["total", "partial", "irreversible"]
        },
        "classification_code": {
          "type": "string",
          "pattern": "^D[1-4]-R[1-4]-(total|partial|irreversible)$"
        },
        "description": {
          "type": "string",
          "description": "Human-readable description of the decision"
        },
        "reasoning": {
          "type": "string",
          "description": "Agent's reasoning for this decision (required for D2+)"
        },
        "alternatives_considered": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "description": { "type": "string" },
              "reason_rejected": { "type": "string" }
            }
          },
          "description": "Other options the agent considered (required for D2+)"
        },
        "confidence": {
          "type": "number",
          "minimum": 0,
          "maximum": 1,
          "description": "Agent's confidence in this decision"
        },
        "context": {
          "type": "object",
          "properties": {
            "input_data": {
              "type": "array",
              "items": { "type": "string" },
              "description": "Data sources used for this decision"
            },
            "tools_used": {
              "type": "array",
              "items": { "type": "string" },
              "description": "MCP tools or APIs invoked"
            },
            "preceding_decisions": {
              "type": "array",
              "items": { "type": "string" },
              "description": "trace_ids of decisions that led to this one"
            }
          }
        }
      }
    },
    "authorization": {
      "type": "object",
      "required": ["required", "matrix_result"],
      "properties": {
        "required": {
          "type": "boolean",
          "description": "Whether human approval was required"
        },
        "approved": {
          "type": "boolean",
          "description": "Whether approval was granted (if required)"
        },
        "approved_by": {
          "type": "string",
          "description": "Who approved (if applicable)"
        },
        "approved_at": {
          "type": "string",
          "format": "date-time"
        },
        "policy_ref": {
          "type": "string",
          "description": "Policy that authorized or required approval"
        },
        "matrix_result": {
          "type": "string",
          "description": "Result from the authorization matrix"
        }
      }
    },
    "outcome": {
      "type": "object",
      "properties": {
        "status": {
          "type": "string",
          "enum": ["executed", "pending_approval", "rejected", "failed", "rolled_back"]
        },
        "effects": {
          "type": "array",
          "items": { "type": "string" },
          "description": "Observable effects of the decision"
        },
        "error": {
          "type": "string",
          "description": "Error message if failed"
        }
      }
    },
    "regulatory": {
      "type": "object",
      "description": "Regulatory compliance metadata",
      "properties": {
        "personal_data_involved": {
          "type": "boolean"
        },
        "data_subjects_affected": {
          "type": "integer"
        },
        "applicable_regulations": {
          "type": "array",
          "items": { "type": "string" }
        },
        "explanation_available": {
          "type": "boolean",
          "description": "Whether a right-to-explanation response is available (Loi 25)"
        }
      }
    },
    "integrity": {
      "type": "object",
      "description": "Tamper detection",
      "properties": {
        "hash": {
          "type": "string",
          "description": "SHA-256 hash of the canonicalized event content"
        },
        "previous_hash": {
          "type": "string",
          "description": "Hash of the previous event (chained integrity)"
        },
        "hash_version": {
          "type": "integer",
          "enum": [1, 2],
          "description": "Version of the canonicalization and hashing algorithm (see Canonicalization and Hash Versioning)"
        }
      }
    }
  }
}
```

---

### Interaction Event

```json
{
  "trace_id": "tr_20260220_143100_b2c4",
  "event_type": "interaction",
  "agent_id": "agent-billing-001",
  "timestamp": "2026-02-20T14:31:00Z",
  "interaction": {
    "target_agent_id": "agent-vendor-002",
    "direction": "outbound",
    "protocol": "mcp",
    "tool_called": "get_vendor_pricing",
    "request_summary": "Requested Q1 2026 pricing for payment processors",
    "response_summary": "Received pricing for 3 vendors",
    "data_shared": ["vendor_ids", "volume_estimates"],
    "data_received": ["pricing_tiers", "sla_terms"]
  }
}
```

### Self-Modification Event

```json
{
  "trace_id": "tr_20260220_150000_c3d5",
  "event_type": "self_modification",
  "agent_id": "agent-billing-001",
  "timestamp": "2026-02-20T15:00:00Z",
  "self_modification": {
    "component_modified": "prompt",
    "modification_type": "parameter_update",
    "before": "threshold: 1000",
    "after": "threshold: 1500",
    "justification": "Reduce false positives in billing anomaly detection",
    "impact_assessment": "Will flag fewer transactions, may miss some genuine anomalies"
  },
  "authorization": {
    "required": true,
    "approved": true,
    "approved_by": "finance-lead@company.com",
    "approved_at": "2026-02-20T14:55:00Z",
    "policy_ref": "POL-SELF-001"
  }
}
```

---

## Storage Requirements

### Retention periods

| Context | Minimum Retention | Regulation |
|---------|------------------|-----------|
| General | 24 months | Best practice |
| Personal data decisions | 36 months | Loi 25, GDPR |
| Financial decisions | 7 years | SOX compliance |
| Healthcare decisions | 6 years | HIPAA |
| High-risk AI systems | System lifecycle + 10 years | EU AI Act |

### Integrity

- Events must be stored in **append-only** storage
- Each event includes a SHA-256 hash of its **canonicalized** content (see Canonicalization and Hash Versioning below)
- Each event records the `hash_version` of the algorithm that produced its hash
- Events are **hash-chained** to the previous event for tamper detection
- Deletion of individual events is prohibited (anonymization is permitted for GDPR compliance)

### Access control

- Trace events are readable by: agent owner, compliance team, designated auditors
- Trace events are immutable once created
- Access to traces must itself be logged

---

## Canonicalization and Hash Versioning

### Why canonicalization matters

The `integrity.hash` of an event only proves its content if every implementation serializes that content to the exact same bytes before hashing. Without a fully specified canonical form, two implementations (or two versions of the same one) can compute different hashes for identical content, or worse, identical hashes for different content.

### Canonical JSON (hash_version 2)

The canonical serialization of an event payload is defined as follows:

1. **Objects**: keys are sorted lexicographically by UTF-16 code units, at every nesting level (recursive). Keys whose value is `undefined` are omitted.
2. **Arrays**: element order is preserved; elements are canonicalized recursively; `undefined` elements serialize as `null`.
3. **Primitives**: serialized as by JavaScript's `JSON.stringify` (strings with standard JSON escaping, numbers in shortest round-trip form, `true`/`false`/`null`).
4. **No insignificant whitespace**: the only separators are `,` and `:`.
5. The resulting string is encoded as UTF-8 and hashed with SHA-256; the hash is the lowercase hexadecimal digest.

This is deliberately compatible with the behaviour of `JSON.stringify` for values that survive JSON round-tripping, with the single addition of recursive key ordering (in the spirit of RFC 8785 JSON Canonicalization Scheme).

### Hashed payload (hash_version 2)

The hashed payload contains every content field of the trace event, plus two requirements:

- `hash_version`: the integer version of the hashing algorithm is included **inside** the hashed payload, binding each hash to its algorithm so hashes of different versions can never be confused.
- `timestamp`: the ISO 8601 timestamp included in the hash MUST be persisted verbatim by the storage layer (as an opaque string), so the hash can be recomputed byte for byte. A storage-generated creation time is not a substitute.

### Version history

| `hash_version` | Status | Canonicalization | Content verifiable |
|---|---|---|---|
| 1 | Legacy | Flawed (top-level key sort passed as `JSON.stringify` replacer) | No: chain linkage only |
| 2 | Current | Recursive canonical JSON (this section) | Yes: full recomputation |

**Version 1 (legacy).** Early implementations passed the sorted top-level key array as the replacer argument of `JSON.stringify`. A replacer array applies to every nesting level, so nested objects whose keys did not appear at the top level were serialized as `{}`: two events with different nested content (for example `decision.context` or `authorization`) could produce the same hash. In addition, the hashed timestamp was not persisted. Version 1 hashes are therefore NOT recomputable. Verification of v1 events is limited to hash-chain linkage (`previous_hash` continuity): a v1 chain proves the order of events, not their nested content. Existing v1 chains remain valid as ordering proofs and MUST NOT be invalidated or rewritten.

**Version 2 (current).** Recursive canonical JSON as defined above, with `hash_version: 2` and the persisted `timestamp` inside the hashed payload. Every field of the hashed payload is recoverable from storage, so verifiers can recompute the hash and compare it to `integrity.hash`.

### Verification rules

For each event, the verifier selects the procedure according to the event's `hash_version`:

1. **v1**: verify chain linkage only.
2. **v2**: recompute the content hash from stored fields and compare it to `integrity.hash`. Any mismatch, and any v2 event whose hashed timestamp was not persisted, MUST be reported as an integrity failure (fail closed).

Chain linkage (`previous_hash` equals the previous event's hash) is verified for all versions, including across version boundaries: a v2 event may chain onto a v1 event, which is the normal shape of a chain that predates the v2 migration.

---

## OpenTelemetry Compatibility

ADP trace events can be mapped to OpenTelemetry spans:

| ADP Field | OpenTelemetry Equivalent |
|-----------|------------------------|
| `trace_id` | `span_id` |
| `session_id` | `trace_id` |
| `parent_trace_id` | `parent_span_id` |
| `agent_id` | `service.name` |
| `timestamp` | `start_time` |
| `decision.*` | Span attributes (`adp.decision.type`, etc.) |
| `outcome.status` | Span status |

This mapping enables organizations already using OpenTelemetry to ingest ADP events without changing their infrastructure.
