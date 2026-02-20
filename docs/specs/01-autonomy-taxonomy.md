# Autonomy Taxonomy — ADP Specification v0.1

## Overview

The ADP Autonomy Taxonomy defines five standardized levels of agent autonomy. Each level determines the agent's decision-making authority, the required human oversight intensity, and the governance controls that apply.

This taxonomy is aligned with:
- **Singapore MGF for Agentic AI** (Jan 2026) — 5 user roles
- **EU AI Act Art. 14** — Human oversight requirements proportionate to autonomy
- **NIST AI RMF** — GOVERN function accountability structures

---

## Autonomy Levels

### A1 — Operator

| Property | Value |
|----------|-------|
| **Human role** | Complete direction |
| **Agent behavior** | Executes specific commands step-by-step |
| **Decision authority** | D1 only (operational, within defined scope) |
| **Oversight** | Continuous — human directs each action |
| **Approval workflow** | Real-time, per-action |
| **Example** | Code formatter, data converter, template filler |

**Governance requirements:**
- Standard logging of actions
- Minimal documentation
- No autonomous decision-making permitted
- Error handling escalates to human immediately

---

### A2 — Collaborator

| Property | Value |
|----------|-------|
| **Human role** | Approval per action |
| **Agent behavior** | Assists human decisions, provides recommendations |
| **Decision authority** | D1 authorized; D2 requires approval |
| **Oversight** | Frequent — human reviews each significant action |
| **Approval workflow** | Per-action for D2+, batch for D1 |
| **Example** | Email draft assistant, code review copilot, research summarizer |

**Governance requirements:**
- Enhanced logging with reasoning
- Human approval records for D2 decisions
- Regular review of agent recommendations quality
- Bias monitoring on recommendations

---

### A3 — Consultant

| Property | Value |
|----------|-------|
| **Human role** | Decision-maker with agent input |
| **Agent behavior** | Provides analyses, recommendations; human decides |
| **Decision authority** | D1-D2 authorized; D3 requires approval |
| **Oversight** | Regular — periodic review of agent outputs |
| **Approval workflow** | Periodic review for D2, pre-approval for D3 |
| **Example** | Market analysis agent, risk assessment agent, customer triage agent |

**Governance requirements:**
- Comprehensive logging with full reasoning chains
- Periodic accuracy audits
- Documentation of recommendation acceptance/rejection rates
- Risk assessment for each D3 escalation
- Right-to-explanation capability (Loi 25 compliance)

---

### A4 — Delegate

| Property | Value |
|----------|-------|
| **Human role** | Post-action review |
| **Agent behavior** | Acts autonomously, human approves retrospectively |
| **Decision authority** | D1-D3 authorized (D3 with post-review); D4 requires approval |
| **Oversight** | Periodic — review of completed actions |
| **Approval workflow** | Post-action review for D3, pre-approval for D4 |
| **Example** | Automated billing agent, content publishing agent, vendor selection agent |

**Governance requirements:**
- Full audit trail with immutable logging
- Post-action review workflow with SLA
- Anomaly detection on decision patterns
- Automatic escalation for risk threshold breaches
- Rollback capability for reversible actions
- EU AI Act Art. 14 compliant oversight mechanism

---

### A5 — Autonomous

| Property | Value |
|----------|-------|
| **Human role** | Monitoring and deactivation |
| **Agent behavior** | Operates fully autonomously, human monitors |
| **Decision authority** | D1-D3 authorized (D3 with monitoring); D4 requires approval |
| **Oversight** | Continuous monitoring — automated alerts |
| **Approval workflow** | Real-time monitoring for D3, pre-approval for D4 |
| **Example** | Autonomous trading agent, infrastructure scaling agent, real-time fraud detection |

**Governance requirements:**
- Real-time monitoring dashboard
- Automated compliance checking against all policies
- Kill switch / emergency deactivation procedure
- Comprehensive audit trail (SOX-compliant for financial agents)
- Regular third-party audit of agent behavior
- Incident response procedure documented and tested
- Insurance/liability coverage documentation
- Autonomy certificate (Singapore MGF recommendation)

---

## Autonomy Level Assignment

### Criteria for assignment

An agent's autonomy level is determined by evaluating:

1. **Impact scope** — Who/what is affected by agent decisions?
2. **Data sensitivity** — What data does the agent access?
3. **Action reversibility** — Can actions be undone?
4. **Decision frequency** — How often does the agent make decisions?
5. **Regulatory context** — What regulations apply to this domain?

### Assignment matrix

| Factor | A1 | A2 | A3 | A4 | A5 |
|--------|----|----|----|----|-----|
| Impact scope | Internal, limited | Internal, moderate | Internal + limited external | External, significant | Critical infrastructure / rights |
| Data sensitivity | Non-sensitive | Low sensitivity | Moderate (some PII) | Sensitive (PII, financial) | Critical (health, legal) |
| Reversibility | Fully reversible | Fully reversible | Mostly reversible | Partially reversible | May be irreversible |
| Decision frequency | On-demand | On-demand | Regular | Continuous | Continuous |
| Human availability | Always available | Available | Periodically available | Async available | Monitoring only |

### Level change protocol

Changing an agent's autonomy level requires:

1. **Risk assessment** documenting why the change is needed
2. **Approval** from the designated human owner
3. **Policy review** to ensure governance rules are updated
4. **Testing period** at the new level with enhanced monitoring
5. **Audit log entry** recording the change, rationale, and approver

---

## JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ADP Autonomy Level",
  "type": "object",
  "required": ["agent_id", "autonomy_level", "owner", "assigned_at"],
  "properties": {
    "agent_id": {
      "type": "string",
      "description": "Unique identifier for the agent"
    },
    "autonomy_level": {
      "type": "string",
      "enum": ["A1", "A2", "A3", "A4", "A5"],
      "description": "Current autonomy level"
    },
    "owner": {
      "type": "string",
      "format": "email",
      "description": "Human responsible for this agent"
    },
    "assigned_at": {
      "type": "string",
      "format": "date-time",
      "description": "When this level was assigned"
    },
    "assigned_by": {
      "type": "string",
      "description": "Who assigned this level"
    },
    "justification": {
      "type": "string",
      "description": "Why this autonomy level was chosen"
    },
    "review_schedule": {
      "type": "string",
      "description": "How often the level should be reviewed (ISO 8601 duration)"
    },
    "constraints": {
      "type": "object",
      "properties": {
        "max_decision_type": {
          "type": "string",
          "enum": ["D1", "D2", "D3", "D4"]
        },
        "max_risk_level": {
          "type": "string",
          "enum": ["R1", "R2", "R3", "R4"]
        },
        "requires_approval_for": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  }
}
```
