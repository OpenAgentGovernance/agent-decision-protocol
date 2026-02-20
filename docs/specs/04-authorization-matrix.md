# Authorization Matrix — ADP Specification v0.1

## Overview

The Authorization Matrix determines whether a human approval is required before an agent can execute a decision. It crosses the agent's **autonomy level** with the **decision type** and **risk level**.

---

## Base Matrix

### Autonomy Level × Decision Type

|  | D1 Operational | D2 Tactical | D3 Strategic | D4 Self-Modification |
|--|---------------|------------|-------------|---------------------|
| **A1 Operator** | AUTHORIZED | APPROVAL REQUIRED | PROHIBITED | PROHIBITED |
| **A2 Collaborator** | AUTHORIZED | APPROVAL REQUIRED | PROHIBITED | PROHIBITED |
| **A3 Consultant** | AUTHORIZED | AUTHORIZED | APPROVAL REQUIRED | PROHIBITED |
| **A4 Delegate** | AUTHORIZED | AUTHORIZED | AUTHORIZED + POST-REVIEW | APPROVAL REQUIRED |
| **A5 Autonomous** | AUTHORIZED | AUTHORIZED | AUTHORIZED + MONITORING | APPROVAL REQUIRED |

### Statuses

- **AUTHORIZED** — Agent may proceed without human approval. Action is logged.
- **AUTHORIZED + POST-REVIEW** — Agent may proceed but action enters review queue within defined SLA.
- **AUTHORIZED + MONITORING** — Agent may proceed; action triggers real-time monitoring alert.
- **APPROVAL REQUIRED** — Agent must request and receive human approval before proceeding.
- **PROHIBITED** — Agent is not permitted to make this type of decision at this autonomy level.

---

## Risk Override Rules

The base matrix is **overridden** by risk level in the following cases:

| Condition | Override |
|-----------|---------|
| Risk R3 (Elevated) + D2 or higher | → APPROVAL REQUIRED |
| Risk R4 (Critical) + any decision type | → APPROVAL REQUIRED |
| Irreversible + D2 or higher | → APPROVAL REQUIRED |
| Personal data involved (Loi 25) | → APPROVAL REQUIRED for D3+ |
| Cross-agent delegation | → APPROVAL REQUIRED for the delegating agent |

**Priority:** Risk overrides always take precedence over the base matrix. An A5 agent making a D2 decision that involves R3 risk still requires approval.

---

## Approval Workflow

### Request format

When an agent requires approval, it creates a pending approval request:

```json
{
  "approval_id": "apr_20260220_143100_x1y2",
  "trace_id": "tr_20260220_143052_a7b3",
  "agent_id": "agent-billing-001",
  "requested_at": "2026-02-20T14:30:52Z",
  "decision_summary": "Send payment reminder to 150 customers with overdue balance > $500",
  "classification": "D3-R3-partial",
  "matrix_result": "A3 × D3 = APPROVAL REQUIRED",
  "risk_override": "R3 + personal_data",
  "urgency": "normal",
  "deadline": "2026-02-21T14:30:52Z",
  "escalation_chain": [
    "finance-lead@company.com",
    "cfo@company.com"
  ],
  "status": "pending"
}
```

### Response format

```json
{
  "approval_id": "apr_20260220_143100_x1y2",
  "approved": true,
  "approved_by": "finance-lead@company.com",
  "approved_at": "2026-02-20T15:10:00Z",
  "conditions": "Proceed with customers > $1000 only. Review $500-$1000 segment manually.",
  "valid_until": "2026-02-21T15:10:00Z"
}
```

### Timeout handling

| Urgency | Default Timeout | Timeout Action |
|---------|----------------|----------------|
| Low | 72 hours | Escalate to next in chain |
| Normal | 24 hours | Escalate to next in chain |
| High | 4 hours | Escalate to next in chain |
| Critical | 1 hour | Escalate + alert all in chain |

If the full escalation chain times out, the decision is **automatically rejected** and an anomaly event is logged.

---

## Matrix Configuration

Organizations can customize the base matrix within bounds:

### Allowed customizations

- **Tighten** any cell (e.g., change AUTHORIZED to APPROVAL REQUIRED)
- **Add conditions** to AUTHORIZED cells (e.g., "authorized if amount < $10,000")
- **Define custom escalation chains** per agent or per decision type
- **Set custom timeouts** per urgency level

### Prohibited customizations

- **Loosen** D4 (Self-Modification) — Always requires approval
- **Remove** R4 override — Critical risk always requires approval
- **Remove** irreversibility override — Irreversible D2+ always requires approval
- **Remove** personal data override — Loi 25 compliance is mandatory

---

## JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ADP Authorization Matrix Configuration",
  "type": "object",
  "properties": {
    "organization_id": { "type": "string" },
    "version": { "type": "string" },
    "effective_date": { "type": "string", "format": "date-time" },
    "base_matrix": {
      "type": "object",
      "description": "Override cells in the base matrix",
      "patternProperties": {
        "^A[1-5]$": {
          "type": "object",
          "patternProperties": {
            "^D[1-4]$": {
              "type": "string",
              "enum": [
                "authorized",
                "authorized_post_review",
                "authorized_monitoring",
                "approval_required",
                "prohibited"
              ]
            }
          }
        }
      }
    },
    "risk_overrides": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "condition": { "type": "string" },
          "override_to": { "type": "string" },
          "immutable": { "type": "boolean" }
        }
      }
    },
    "escalation_defaults": {
      "type": "object",
      "properties": {
        "low_timeout_hours": { "type": "number" },
        "normal_timeout_hours": { "type": "number" },
        "high_timeout_hours": { "type": "number" },
        "critical_timeout_hours": { "type": "number" },
        "timeout_action": {
          "type": "string",
          "enum": ["reject", "escalate", "escalate_and_alert"]
        }
      }
    }
  }
}
```
