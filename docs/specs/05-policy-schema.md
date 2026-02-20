# Policy Schema — ADP Specification v0.1

## Overview

Governance policies define organizational rules that agents must follow. The ADP Policy Schema provides a standardized format for expressing these rules in a way that is both human-readable and machine-enforceable.

---

## Policy Structure

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ADP Governance Policy",
  "type": "object",
  "required": ["policy_id", "name", "rule", "severity", "active"],
  "properties": {
    "policy_id": {
      "type": "string",
      "pattern": "^POL-[A-Z]{2,5}-[0-9]{3}$",
      "description": "Unique policy identifier"
    },
    "name": {
      "type": "string",
      "description": "Human-readable policy name"
    },
    "description": {
      "type": "string",
      "description": "Detailed description of what this policy enforces"
    },
    "category": {
      "type": "string",
      "enum": [
        "data_access",
        "communication",
        "financial",
        "self_modification",
        "inter_agent",
        "escalation",
        "compliance",
        "operational"
      ]
    },
    "rule": {
      "type": "object",
      "required": ["condition", "requirement"],
      "properties": {
        "condition": {
          "type": "object",
          "description": "When this policy applies",
          "properties": {
            "agent_ids": {
              "type": "array",
              "items": { "type": "string" },
              "description": "Specific agents (empty = all agents)"
            },
            "autonomy_levels": {
              "type": "array",
              "items": { "type": "string", "enum": ["A1","A2","A3","A4","A5"] }
            },
            "decision_types": {
              "type": "array",
              "items": { "type": "string", "enum": ["D1","D2","D3","D4"] }
            },
            "risk_levels": {
              "type": "array",
              "items": { "type": "string", "enum": ["R1","R2","R3","R4"] }
            },
            "action_type": {
              "type": "string",
              "description": "Specific action category"
            },
            "data_categories": {
              "type": "array",
              "items": { "type": "string" },
              "description": "Types of data involved"
            },
            "targets": {
              "type": "array",
              "items": { "type": "string" },
              "description": "Target systems or channels"
            },
            "schedule": {
              "type": "object",
              "description": "Time-based conditions",
              "properties": {
                "active_hours": { "type": "string" },
                "timezone": { "type": "string" }
              }
            }
          }
        },
        "requirement": {
          "type": "string",
          "enum": [
            "human_approval",
            "log_with_reasoning",
            "notify_owner",
            "block",
            "rate_limit",
            "enhanced_monitoring",
            "dual_approval"
          ]
        },
        "escalation_to": {
          "type": "string",
          "description": "Who to escalate to"
        },
        "max_response_time": {
          "type": "string",
          "description": "ISO 8601 duration for response SLA"
        }
      }
    },
    "severity": {
      "type": "string",
      "enum": ["low", "medium", "high", "critical"]
    },
    "regulatory_mapping": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Applicable regulatory references"
    },
    "active": {
      "type": "boolean"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "created_by": {
      "type": "string"
    },
    "version": {
      "type": "integer"
    }
  }
}
```

---

## Policy Templates

### Template 1: External Communication Control

```json
{
  "policy_id": "POL-COM-001",
  "name": "External Communication Control",
  "description": "No agent may send external communications without human approval",
  "category": "communication",
  "rule": {
    "condition": {
      "action_type": "external_communication",
      "targets": ["email", "sms", "api_webhook_external", "social_media"]
    },
    "requirement": "human_approval",
    "escalation_to": "department_lead",
    "max_response_time": "PT1H"
  },
  "severity": "high",
  "regulatory_mapping": ["loi25_art12", "eu_ai_act_art14"],
  "active": true
}
```

### Template 2: Self-Modification Lock

```json
{
  "policy_id": "POL-SELF-001",
  "name": "Self-Modification Approval Gate",
  "description": "All agent self-modifications require human approval and documentation",
  "category": "self_modification",
  "rule": {
    "condition": {
      "decision_types": ["D4"]
    },
    "requirement": "dual_approval",
    "escalation_to": "ai_governance_lead",
    "max_response_time": "PT24H"
  },
  "severity": "critical",
  "regulatory_mapping": ["nist_rmf_manage", "iso42001_a9"],
  "active": true
}
```

### Template 3: Personal Data Processing

```json
{
  "policy_id": "POL-DATA-001",
  "name": "Personal Data Processing Control",
  "description": "Agents processing personal data must log decisions with reasoning and enable right-to-explanation",
  "category": "data_access",
  "rule": {
    "condition": {
      "data_categories": ["personal_data", "pii", "health_data", "financial_data"],
      "decision_types": ["D2", "D3", "D4"]
    },
    "requirement": "log_with_reasoning",
    "escalation_to": "privacy_officer",
    "max_response_time": "PT4H"
  },
  "severity": "high",
  "regulatory_mapping": ["loi25_art12", "eu_ai_act_art10", "gdpr_art22"],
  "active": true
}
```

### Template 4: Financial Decision Threshold

```json
{
  "policy_id": "POL-FIN-001",
  "name": "Financial Decision Threshold",
  "description": "Financial decisions above threshold require approval",
  "category": "financial",
  "rule": {
    "condition": {
      "action_type": "financial_transaction",
      "risk_levels": ["R2", "R3", "R4"]
    },
    "requirement": "human_approval",
    "escalation_to": "finance_controller",
    "max_response_time": "PT2H"
  },
  "severity": "high",
  "regulatory_mapping": ["sox_section404"],
  "active": true
}
```

### Template 5: Inter-Agent Delegation Control

```json
{
  "policy_id": "POL-AGT-001",
  "name": "Inter-Agent Delegation Control",
  "description": "Agents delegating tasks to other agents must log the delegation and cannot delegate beyond their own authorization level",
  "category": "inter_agent",
  "rule": {
    "condition": {
      "action_type": "agent_delegation"
    },
    "requirement": "log_with_reasoning",
    "escalation_to": "system_administrator",
    "max_response_time": "PT4H"
  },
  "severity": "medium",
  "regulatory_mapping": ["nist_rmf_govern", "singapore_mgf_accountability"],
  "active": true
}
```

### Template 6: Operating Hours Restriction

```json
{
  "policy_id": "POL-OPS-001",
  "name": "Off-Hours Restriction",
  "description": "D3+ decisions outside business hours require approval",
  "category": "operational",
  "rule": {
    "condition": {
      "decision_types": ["D3", "D4"],
      "schedule": {
        "active_hours": "outside 08:00-18:00",
        "timezone": "America/Montreal"
      }
    },
    "requirement": "human_approval",
    "escalation_to": "on_call_manager",
    "max_response_time": "PT1H"
  },
  "severity": "medium",
  "regulatory_mapping": [],
  "active": true
}
```

---

## Policy Evaluation

When an agent attempts a decision, the policy engine evaluates all active policies:

1. **Match** — Find all policies whose conditions match the decision context
2. **Aggregate** — If multiple policies match, apply the most restrictive requirement
3. **Enforce** — Execute the requirement (block, request approval, log, etc.)
4. **Log** — Record which policies were evaluated and the result

### Conflict resolution

When multiple policies match with conflicting requirements:
- `block` overrides all other requirements
- `dual_approval` overrides `human_approval`
- `human_approval` overrides `log_with_reasoning`
- `log_with_reasoning` overrides `notify_owner`
- Higher severity policy takes precedence at same requirement level
