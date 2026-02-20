<p align="center">
  <img src="assets/adp-logo.svg" alt="Agent Decision Protocol" width="200"/>
</p>

<h1 align="center">Agent Decision Protocol (ADP)</h1>

<p align="center">
  <strong>The open governance framework for autonomous AI agents.</strong><br/>
  Classify decisions. Enforce policies. Prove compliance.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue.svg" alt="License"></a>
  <a href="#"><img src="https://img.shields.io/badge/version-0.1.0-orange.svg" alt="Version"></a>
  <a href="#"><img src="https://img.shields.io/badge/status-draft-yellow.svg" alt="Status"></a>
  <a href="#regulatory-compatibility"><img src="https://img.shields.io/badge/EU%20AI%20Act-compatible-green.svg" alt="EU AI Act"></a>
  <a href="#regulatory-compatibility"><img src="https://img.shields.io/badge/Loi%2025%20QC-compatible-green.svg" alt="Loi 25"></a>
  <a href="#regulatory-compatibility"><img src="https://img.shields.io/badge/NIST%20AI%20RMF-compatible-green.svg" alt="NIST"></a>
  <a href="#regulatory-compatibility"><img src="https://img.shields.io/badge/ISO%2042001-compatible-green.svg" alt="ISO 42001"></a>
  <a href="#regulatory-compatibility"><img src="https://img.shields.io/badge/Singapore%20MGF-compatible-green.svg" alt="Singapore MGF"></a>
</p>

<!-- Replace OWNER/REPO below with your actual GitHub org/repo after creating the repository -->
<p align="center">
  <a href="../../stargazers"><img src="https://img.shields.io/github/stars/OWNER/agent-decision-protocol?style=social" alt="Stars"></a>
  <a href="../../network/members"><img src="https://img.shields.io/github/forks/OWNER/agent-decision-protocol?style=social" alt="Forks"></a>
  <a href="../../actions/workflows/validate-schemas.yml"><img src="https://img.shields.io/github/actions/workflow/status/OWNER/agent-decision-protocol/validate-schemas.yml?label=CI" alt="CI"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> •
  <a href="#why-this-exists">Why This Exists</a> •
  <a href="docs/">Documentation</a> •
  <a href="#contributing">Contributing</a> •
  <a href="https://gouvernance.ai">gouvernance.ai</a>
</p>

---

## Why This Exists

AI agents are making decisions autonomously — selecting vendors, sending communications, accessing personal data, even modifying their own behavior. But **no one can answer these questions**:

- Which agents are **authorized** to make which decisions?
- When is **human approval** required?
- How do you **trace the chain of responsibility** when something goes wrong?
- How do you **prove regulatory compliance** to an auditor?
- How do you **detect unauthorized self-modification**?

Existing observability tools (Langfuse, LangSmith, OpenTelemetry) tell you **what happened technically**. ADP tells you **whether it should have happened at all**.

> ADP is **not** an observability tool. It's the **governance layer** that sits on top of observability to answer: *Are my agents acting within policy? Am I compliant?*

---

## What is ADP?

The Agent Decision Protocol is an open standard that defines how to **document**, **classify**, and **govern** decisions made by autonomous AI agents.

```
┌─────────────────────────────────────────────────────────┐
│                    gouvernance.ai                         │
│  ┌──────────────┐ ┌───────────────┐ ┌────────────────┐  │
│  │    Agent      │ │    Policy     │ │   Compliance   │  │
│  │   Registry    │ │    Engine     │ │   Dashboard    │  │
│  └──────┬───────┘ └──────┬────────┘ └───────┬────────┘  │
│         │                │                   │           │
│  ┌──────┴────────────────┴───────────────────┴────────┐  │
│  │           ADP Core (this specification)             │  │
│  │                                                     │  │
│  │  • Autonomy Taxonomy    • Decision Classification   │  │
│  │  • Trace Format         • Authorization Matrix      │  │
│  │  • Policy Schema        • Regulatory Mapping        │  │
│  │  • Agent Registry                                   │  │
│  └────────────────────────┬────────────────────────────┘  │
└───────────────────────────┼───────────────────────────────┘
                            │ Connectors
            ┌───────────────┼───────────────┐
            │               │               │
      ┌─────┴─────┐  ┌─────┴──────┐  ┌─────┴─────┐
      │ Langfuse  │  │OpenTelemetry│  │ LangSmith │
      └───────────┘  └────────────┘  └───────────┘
            │               │               │
      ┌─────┴───────────────┴───────────────┴──────┐
      │            AI Agent Infrastructure          │
      │   CrewAI · LangGraph · AutoGen · Custom     │
      └─────────────────────────────────────────────┘
```

<details>
<summary><strong>Interactive architecture diagram</strong> (click to expand)</summary>

```mermaid
graph TD
    subgraph Platform["gouvernance.ai"]
        L["Agent Registry UI"]
        M["Policy Engine"]
        N["Compliance Dashboard"]
    end

    subgraph ADP["ADP Core — this specification"]
        E["Autonomy Taxonomy<br/>A1–A5"]
        F["Decision Classification<br/>4 types × 4 risks"]
        G["Trace Format<br/>SHA-256 hash-chained"]
        H["Authorization Matrix"]
        I["Policy Schema<br/>6 templates"]
        J["Regulatory Mapping<br/>6 frameworks"]
        K["Agent Registry"]
    end

    subgraph Connectors["Observability Connectors"]
        B["Langfuse"]
        C["OpenTelemetry"]
        D["LangSmith"]
    end

    subgraph Infra["AI Agent Infrastructure"]
        A["CrewAI · LangGraph · AutoGen · Custom"]
    end

    A --> B & C & D
    B & C & D --> ADP
    ADP --> Platform

    style Platform fill:#1a56db,stroke:#3b82f6,color:#fff
    style ADP fill:#7c3aed,stroke:#8b5cf6,color:#fff
    style Connectors fill:#374151,stroke:#6b7280,color:#fff
    style Infra fill:#1f2937,stroke:#4b5563,color:#fff
```

</details>

### Core Components

| Component | Description | Spec |
|-----------|-------------|------|
| **Autonomy Taxonomy** | 5 standardized levels of agent autonomy (A1–A5) | [View →](docs/specs/01-autonomy-taxonomy.md) |
| **Decision Classification** | 4 decision types × 4 risk levels × 3 reversibility classes | [View →](docs/specs/02-decision-classification.md) |
| **Trace Format** | Hash-chained event schema for immutable decision logging | [View →](docs/specs/03-trace-format.md) |
| **Authorization Matrix** | Rules determining when human approval is required | [View →](docs/specs/04-authorization-matrix.md) |
| **Policy Schema** | Pre-built governance rules mapped to regulations | [View →](docs/specs/05-policy-schema.md) |
| **Regulatory Mapping** | How ADP maps to EU AI Act, Loi 25, NIST, ISO, Singapore MGF | [View →](docs/specs/06-regulatory-mapping.md) |
| **Agent Registry** | Structured inventory of all AI agents in an organization | [View →](docs/specs/07-agent-registry.md) |

---

## Quick Start

### 1. Register an agent

```json
{
  "agent_id": "agent-billing-001",
  "name": "Billing Reconciliation Agent",
  "autonomy_level": "A3",
  "owner": "finance-team@company.com",
  "allowed_decisions": ["D1", "D2"],
  "max_risk_level": "R2",
  "data_access": ["billing_db", "customer_records"]
}
```

### 2. Log a decision trace

```json
{
  "trace_id": "tr_20260220_143052_a7b3",
  "agent_id": "agent-billing-001",
  "event_type": "decision",
  "decision": {
    "type": "D2",
    "risk_level": "R2",
    "reversibility": "partial",
    "description": "Selected vendor B over vendor A for payment processing",
    "reasoning": "Vendor B offers 15% lower fees with equivalent SLA"
  },
  "authorization": {
    "required": false,
    "matrix_result": "A3 × D2 = AUTHORIZED"
  }
}
```

### 3. Check the authorization matrix

```
                D1              D2             D3              D4
              Operational     Tactical      Strategic     Self-Modification
 ┌──────────┬──────────────┬─────────────┬──────────────┬──────────────────┐
 │ A1–A2    │ ✅ Authorized │ ⚠️ Approval  │ 🛑 Prohibited │ 🛑 Prohibited     │
 │ A3       │ ✅ Authorized │ ✅ Authorized │ ⚠️ Approval   │ 🛑 Prohibited     │
 │ A4       │ ✅ Authorized │ ✅ Authorized │ ✅ + Review   │ ⚠️ Approval       │
 │ A5       │ ✅ Authorized │ ✅ Authorized │ ✅ + Monitor  │ ⚠️ Approval       │
 └──────────┴──────────────┴─────────────┴──────────────┴──────────────────┘

 ⚡ Immutable override: D4 (self-modification) ALWAYS requires human approval.
 ⚡ Risk R3–R4 ALWAYS triggers escalation, regardless of matrix.
```

### 4. Define a governance policy

```json
{
  "policy_id": "POL-COM-001",
  "name": "External Communication Control",
  "rule": {
    "condition": {
      "action_type": "external_communication",
      "targets": ["email", "sms", "api_webhook_external"]
    },
    "requirement": "human_approval",
    "escalation_to": "department_lead"
  },
  "regulatory_mapping": ["loi25_art12", "eu_ai_act_art14"]
}
```

---

## Autonomy Levels

| Level | Name | Description | Human Role |
|-------|------|-------------|------------|
| **A1** | Operator | Executes specific step-by-step commands | Full direction |
| **A2** | Collaborator | Assists human decisions with recommendations | Approval per action |
| **A3** | Consultant | Provides analysis and recommendations, human decides | Decision-maker with agent input |
| **A4** | Delegate | Acts autonomously, human reviews after the fact | Post-action review |
| **A5** | Autonomous | Fully autonomous operation, human monitors | Monitoring & kill switch |

---

## Decision Classification

Every agent decision is classified on **3 axes**:

**Type** — What kind of decision?
- **D1 Operational**: Task execution within defined scope (API call, DB query)
- **D2 Tactical**: Choice between approaches (vendor selection, prioritization)
- **D3 Strategic**: Significant organizational impact (client communication, financial commitment)
- **D4 Self-Modification**: Agent modifying its own behavior or parameters

**Risk** — What's the potential impact?
- **R1 Negligible**: Reversible, no sensitive data, limited scope
- **R2 Moderate**: Potential operational impact, partially reversible
- **R3 Elevated**: Direct impact on people or critical operations
- **R4 Critical**: Irreversible, fundamental rights, critical infrastructure

**Reversibility** — Can it be undone?
- **Total**: Fully reversible with no consequences
- **Partial**: Partially reversible with reasonable effort
- **Irreversible**: Cannot be undone once executed

---

## Regulatory Compatibility

ADP is designed to satisfy **multiple regulatory frameworks simultaneously**:

| Regulation | Jurisdiction | Status | ADP Coverage |
|-----------|-------------|--------|-------------|
| **Quebec Law 25** | 🇨🇦 Canada/QC | Enacted | Decision traceability, right to explanation, notification |
| **EU AI Act** | 🇪🇺 Europe | Enacted (phased) | Risk management, documentation, human oversight, registry |
| **NIST AI RMF** | 🇺🇸 USA | Published | All 4 functions: GOVERN, MAP, MEASURE, MANAGE |
| **ISO 42001** | 🌍 International | Published | Management system, risk, documentation, improvement |
| **Singapore MGF** | 🇸🇬 Singapore | Published (Jan 2026) | Autonomy levels, accountability, technical controls |
| **IEEE 7001** | 🌍 International | Published | Transparency levels, measurable standards |

### Regulatory Mapping Example

| ADP Component | Loi 25 | EU AI Act | NIST RMF | ISO 42001 |
|---------------|--------|-----------|----------|-----------|
| Agent Registry | — | Art. 49 | GOVERN | A.6 |
| Risk Classification | — | Art. 6-7 | MAP | A.5 |
| Decision Traceability | Art. 12.1 | Art. 12 | MEASURE | A.7 |
| Right to Explanation | Art. 12.1 | Art. 13 | GOVERN | A.8 |
| Human Oversight | Implicit | Art. 14 | MANAGE | A.9 |
| Risk Management | — | Art. 9 | MAP+MANAGE | A.5 |
| Post-deployment Monitoring | — | Art. 72 | MEASURE | A.10 |

> **ADP uniquely addresses self-modification governance** — no existing regulation explicitly covers an agent's ability to modify its own behavior. ADP classifies all self-modification as D4 with mandatory human approval.

---

## Project Structure

```
agent-decision-protocol/
├── README.md                     ← You are here
├── LICENSE                       ← Apache 2.0
├── CITATION.cff                  ← Cite this project
├── CONTRIBUTING.md               ← How to contribute
├── CODE_OF_CONDUCT.md            ← Community standards
├── CHANGELOG.md                  ← Version history
├── SECURITY.md                   ← Security policy
├── docs/
│   ├── README.md                 ← Documentation index
│   └── specs/                    ← Full technical specifications
│       ├── 01-autonomy-taxonomy.md
│       ├── 02-decision-classification.md
│       ├── 03-trace-format.md
│       ├── 04-authorization-matrix.md
│       ├── 05-policy-schema.md
│       ├── 06-regulatory-mapping.md
│       └── 07-agent-registry.md
├── examples/                     ← Copy-paste integration examples
│   ├── README.md                 ← Examples index
│   ├── register-agent.json
│   ├── log-decision.json
│   ├── define-policy.json
│   └── trace-self-modification.json
├── src/                          ← Reference implementation (v0.2)
├── assets/                       ← Logo, diagrams
│   ├── adp-logo.svg
│   └── social-preview.svg
└── .github/
    ├── FUNDING.yml
    ├── PULL_REQUEST_TEMPLATE.md
    ├── DISCUSSION_TEMPLATE/
    │   ├── general.yml
    │   └── show-and-tell.yml
    ├── ISSUE_TEMPLATE/
    │   ├── config.yml
    │   ├── bug_report.md
    │   ├── feature_request.md
    │   └── spec_discussion.md
    └── workflows/
        └── validate-schemas.yml
```

---

## Roadmap

- [x] **v0.1** — Core specification (7 technical documents)
- [ ] **v0.2** — JSON Schema validation files + reference implementation
- [ ] **v0.3** — MCP server reference implementation (TypeScript)
- [ ] **v0.4** — Langfuse / OpenTelemetry connectors
- [ ] **v1.0** — Stable specification + governance platform beta

See the [CHANGELOG](CHANGELOG.md) for detailed version history.

---

## Adopters

> Building with ADP? [Open a PR](CONTRIBUTING.md) to add your organization here.

*Be the first to adopt ADP and get featured in this section.*

---

## How ADP Compares

| | ADP | Langfuse | LangSmith | Datadog LLM | Credo AI |
|---|---|---|---|---|---|
| **Focus** | Governance & compliance | Observability | Observability | Monitoring | Model governance |
| **Agent autonomy levels** | ✅ A1–A5 taxonomy | ❌ | ❌ | ❌ | Partial |
| **Decision classification** | ✅ 4 types × 4 risks | ❌ | ❌ | ❌ | ❌ |
| **Authorization matrix** | ✅ With escalation | ❌ | ❌ | ❌ | ❌ |
| **Policy engine** | ✅ 6 templates | ❌ | ❌ | ❌ | Partial |
| **Self-modification detection** | ✅ D4 category | ❌ | ❌ | ❌ | ❌ |
| **Regulatory mapping** | ✅ 6 frameworks | ❌ | ❌ | ❌ | Partial |
| **Vendor-independent** | ✅ Open standard | ✅ | ❌ LangChain | ❌ Datadog | ❌ |
| **Open source** | ✅ Apache 2.0 | ✅ | ❌ | ❌ | ❌ |

**ADP complements observability tools — it doesn't replace them.** Use Langfuse/LangSmith for technical tracing. Use ADP for governance, compliance, and policy enforcement.

---

## Contributing

We welcome contributions! ADP is an open standard and benefits from community input.

- 🐛 [Report a bug](../../issues/new?template=bug_report.md)
- 💡 [Request a feature](../../issues/new?template=feature_request.md)
- 📝 [Discuss the spec](../../issues/new?template=spec_discussion.md)
- 🔧 [Read the contribution guide](CONTRIBUTING.md)

Issues labeled [`good first issue`](../../labels/good%20first%20issue) are great starting points for new contributors.

---

## Community

- 🌐 [gouvernance.ai](https://gouvernance.ai) — Commercial governance platform
- 📖 [White Paper (FR/EN)](https://gouvernance.ai/whitepaper) — Founding document
- 💬 [Discussions](../../discussions) — Questions and ideas

---

## Cite This Project

GitHub provides a "Cite this repository" button in the sidebar (powered by [`CITATION.cff`](CITATION.cff)).

```bibtex
@misc{adp2026,
  title   = {Agent Decision Protocol: An Open Governance Framework for Autonomous AI Agents},
  author  = {Bromberger, Florian},
  year    = {2026},
  url     = {https://github.com/gouvernance-ai/agent-decision-protocol},
  note    = {Version 0.1.0}
}
```

---

## License

[Apache 2.0](LICENSE) — Free for commercial and non-commercial use.

---

<p align="center">
  <sub>Built by <a href="https://gouvernance.ai">gouvernance.ai</a> — The compliance platform for autonomous AI agents.</sub><br/>
  <sub>ADP is vendor-independent and framework-agnostic by design.</sub>
</p>
