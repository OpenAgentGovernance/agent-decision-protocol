# ADP Examples

Copy-paste examples for integrating the Agent Decision Protocol.

| Example | Description | Key Concepts |
|---------|-------------|--------------|
| [register-agent.json](register-agent.json) | Register a billing reconciliation agent at autonomy level A3 | Agent Registry, Autonomy Levels, Constraints, Compliance |
| [log-decision.json](log-decision.json) | Log a tactical vendor selection decision | Trace Format, D2 Tactical, Authorization Matrix |
| [define-policy.json](define-policy.json) | Define an external communication control policy | Policy Schema, Regulatory Mapping, Escalation |
| [trace-self-modification.json](trace-self-modification.json) | Agent self-modification blocked pending approval | D4 Self-Modification, Mandatory Approval, Risk Override |

## Usage

These examples follow the JSON schemas defined in the [specification documents](../docs/specs/). Copy any example as a starting point for your own integration.

Each example includes:
- A `$schema` reference to the relevant specification
- A `_comment` field explaining the scenario
- Realistic but fictional data
