# Regulatory Mapping — ADP Specification v0.1

## Overview

This document maps each ADP component to the specific requirements of global regulatory frameworks. Organizations can use this mapping to determine which ADP features address which regulatory obligations.

---

## Mapping Table

### Agent Registry

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| EU AI Act | Registration of high-risk AI systems | Agent Registry | Art. 49 |
| EU AI Act | Provider must document system purpose, capabilities | Agent Registry `description`, `capabilities` | Annex IV |
| NIST AI RMF | Establish accountability structures | Agent Registry `owner` | GOVERN 1.1 |
| ISO 42001 | Document AI system inventory | Agent Registry | A.6.2.3 |
| Singapore MGF | Bound agent powers and access | Agent Registry `data_access`, `constraints` | Dimension 1 |

### Autonomy Taxonomy

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| EU AI Act | Human oversight proportionate to autonomy | Autonomy levels A1–A5 | Art. 14 |
| NIST AI RMF | Define escalation procedures | Level-based escalation rules | GOVERN 1.2 |
| Singapore MGF | Assess autonomy level upfront | Autonomy level assignment criteria | Dimension 1 |
| Singapore MGF | Autonomy certificates | Level documentation + constraints | Emerging |
| IEEE 7001 | Measurable transparency levels | Governance requirements per level | §5 |

### Decision Classification

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| Loi 25 | Identify automated decision-making | Decision types D1–D4 | Art. 12.1 |
| EU AI Act | Risk management throughout lifecycle | Risk levels R1–R4 | Art. 9 |
| EU AI Act | Classification rules for high-risk | Risk classification criteria | Art. 6 |
| NIST AI RMF | Identify and document risks | Risk levels + reversibility | MAP 1.1 |
| ISO 42001 | Risk assessment and treatment | Decision classification + escalation | A.5 |

### Trace Format

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| Loi 25 | Inform individual of information used, factors, parameters | Trace `decision.reasoning`, `context` | Art. 12.1 |
| Loi 25 | Right to have information corrected | Trace `regulatory.explanation_available` | Art. 12.1 |
| EU AI Act | Record-keeping and traceability | Full trace events | Art. 12 |
| EU AI Act | Technical documentation | Trace archive as documentation | Annex IV |
| NIST AI RMF | Employ tools to measure AI risks | Trace analysis for risk measurement | MEASURE 2.1 |
| ISO 42001 | Maintain records for system lifecycle | Trace retention policies | A.7 |
| SOX | Audit trails for financial systems | Hash-chained immutable traces | §404 |
| HIPAA | Access logs for health data | Trace events with data access logging | §164.312 |

### Authorization Matrix

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| Loi 25 | Implicit human oversight for automated decisions | Approval workflows | Art. 12.1 |
| EU AI Act | Human oversight mechanisms | Matrix + approval workflow | Art. 14 |
| EU AI Act | Oversight proportionate to autonomy and risk | Risk override rules | Art. 14(4) |
| NIST AI RMF | Establish oversight mechanisms | Matrix configuration | GOVERN 1.4 |
| Singapore MGF | Human-in-the-loop effectiveness | Approval workflow + timeout handling | Dimension 2 |
| Singapore MGF | Address automation bias | Mandatory approval for D4 | Dimension 2 |

### Policy Schema

| Regulation | Requirement | ADP Component | Reference |
|-----------|------------|--------------|-----------|
| EU AI Act | Quality management system | Policy engine + templates | Art. 17 |
| EU AI Act | Post-market monitoring | Monitoring policies | Art. 72 |
| NIST AI RMF | Establish policies and procedures | Policy templates | GOVERN 1.1 |
| ISO 42001 | AI governance policies | Policy schema | A.4 |
| Singapore MGF | Technical controls and processes | Policy enforcement | Dimension 3 |

---

## Compliance Checklist by Regulation

### Quebec Law 25 — Compliance Checklist

| # | Requirement | ADP Implementation | Status |
|---|-----------|-------------------|--------|
| 1 | Notify individual when automated decision is made | Trace event with `regulatory.explanation_available = true` | ✅ |
| 2 | Inform of personal information used | Trace `context.input_data` documents data sources | ✅ |
| 3 | Inform of factors and parameters | Trace `decision.reasoning` and `alternatives_considered` | ✅ |
| 4 | Right to correction | Agent Registry links to data correction workflow | ✅ |
| 5 | Respond within 30 days | Approval workflow SLA management | ✅ |
| 6 | Contact information for inquiries | Agent Registry `owner` field | ✅ |
| 7 | Internal policies and training | Policy Schema templates | ✅ |

### EU AI Act — High-Risk System Checklist

| # | Requirement | ADP Implementation | Status |
|---|-----------|-------------------|--------|
| 1 | Risk management system (Art. 9) | Decision Classification R1–R4 + Policy engine | ✅ |
| 2 | Data governance (Art. 10) | Trace `context.input_data` + Policy `data_categories` | ✅ |
| 3 | Technical documentation (Art. 11, Annex IV) | Full trace archive + Agent Registry | ✅ |
| 4 | Record-keeping (Art. 12) | Hash-chained immutable trace events | ✅ |
| 5 | Transparency (Art. 13) | Agent Registry (public description) | ✅ |
| 6 | Human oversight (Art. 14) | Authorization Matrix + approval workflows | ✅ |
| 7 | Accuracy, robustness, security (Art. 15) | Anomaly detection + monitoring policies | ✅ |
| 8 | Quality management (Art. 17) | Policy Schema + evaluation engine | ✅ |
| 9 | Registration (Art. 49) | Agent Registry | ✅ |
| 10 | Post-market monitoring (Art. 72) | Monitoring policies + trace analysis | ✅ |

### NIST AI RMF — Function Mapping

| Function | ADP Component |
|----------|--------------|
| **GOVERN** — Policies, accountability, culture | Policy Schema, Agent Registry (`owner`), Authorization Matrix |
| **MAP** — Risk identification, context | Decision Classification, Autonomy Taxonomy, Agent Registry (`data_access`) |
| **MEASURE** — Assessment, monitoring | Trace Format (analysis), Anomaly detection, Policy evaluation logs |
| **MANAGE** — Mitigation, response | Authorization Matrix (escalation), Policy enforcement, Kill switch procedures |

### ISO 42001 — Controls Mapping

| Control | ADP Component |
|---------|--------------|
| A.4 AI Policy | Policy Schema |
| A.5 Risk Assessment | Decision Classification (R1–R4) |
| A.6 AI System Documentation | Agent Registry + Trace Archive |
| A.7 Data Management | Trace `context.input_data` + Policy `data_categories` |
| A.8 Transparency | Trace `decision.reasoning` + Agent Registry |
| A.9 Human Control | Authorization Matrix + Approval Workflows |
| A.10 Monitoring | Monitoring Policies + Trace Analysis |

---

## Regulatory Reference Identifiers

For use in `regulatory_mapping` fields throughout ADP:

| Identifier | Regulation | Specific Provision |
|-----------|-----------|-------------------|
| `loi25_art12` | Quebec Law 25 | Art. 12.1 — Automated decisions |
| `eu_ai_act_art6` | EU AI Act | Art. 6 — Classification rules |
| `eu_ai_act_art9` | EU AI Act | Art. 9 — Risk management |
| `eu_ai_act_art12` | EU AI Act | Art. 12 — Record-keeping |
| `eu_ai_act_art13` | EU AI Act | Art. 13 — Transparency |
| `eu_ai_act_art14` | EU AI Act | Art. 14 — Human oversight |
| `eu_ai_act_art49` | EU AI Act | Art. 49 — Registration |
| `eu_ai_act_art72` | EU AI Act | Art. 72 — Post-market monitoring |
| `nist_rmf_govern` | NIST AI RMF | GOVERN function |
| `nist_rmf_map` | NIST AI RMF | MAP function |
| `nist_rmf_measure` | NIST AI RMF | MEASURE function |
| `nist_rmf_manage` | NIST AI RMF | MANAGE function |
| `iso42001_a5` | ISO 42001 | A.5 — Risk assessment |
| `iso42001_a6` | ISO 42001 | A.6 — Documentation |
| `iso42001_a9` | ISO 42001 | A.9 — Human control |
| `singapore_mgf_dim1` | Singapore MGF | Dimension 1 — Risk bounding |
| `singapore_mgf_dim2` | Singapore MGF | Dimension 2 — Accountability |
| `singapore_mgf_dim3` | Singapore MGF | Dimension 3 — Technical controls |
| `singapore_mgf_dim4` | Singapore MGF | Dimension 4 — End-user responsibility |
| `sox_section404` | SOX | §404 — Internal controls |
| `gdpr_art22` | GDPR | Art. 22 — Automated decision-making |
| `hipaa_164312` | HIPAA | §164.312 — Technical safeguards |
