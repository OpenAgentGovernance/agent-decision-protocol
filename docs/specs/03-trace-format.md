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
          "description": "SHA-256 hash of the event content"
        },
        "previous_hash": {
          "type": "string",
          "description": "Hash of the previous event (chained integrity)"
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
- Each event includes a SHA-256 hash of its content
- Events are **hash-chained** to the previous event for tamper detection
- Deletion of individual events is prohibited (anonymization is permitted for GDPR compliance)

### Access control

- Trace events are readable by: agent owner, compliance team, designated auditors
- Trace events are immutable once created
- Access to traces must itself be logged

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
