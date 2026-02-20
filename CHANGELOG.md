# Changelog

All notable changes to the Agent Decision Protocol will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-02-20

### Added

- **Autonomy Taxonomy** (01): 5 standardized levels of agent autonomy (A1–A5) with governance requirements per level, assignment criteria matrix, and level change protocol
- **Decision Classification** (02): 4 decision types (D1–D4) × 4 risk levels (R1–R4) × 3 reversibility classes with 7 escalation rules and combined classification codes
- **Trace Format** (03): 7 event types with full JSON schema, SHA-256 hash-chained integrity, OpenTelemetry compatibility mapping, and retention periods by regulation
- **Authorization Matrix** (04): Base matrix A1–A5 × D1–D4 with 5 immutable risk override rules, approval workflow with timeout handling, and configurable customization boundaries
- **Policy Schema** (05): 8 policy categories, 7 requirement types, 6 pre-built policy templates (external communication, self-modification lock, personal data, financial threshold, inter-agent delegation, off-hours), conflict resolution rules
- **Regulatory Mapping** (06): Detailed mapping to Quebec Law 25, EU AI Act, NIST AI RMF, ISO 42001, Singapore MGF for Agentic AI, and IEEE 7001 with compliance checklists
- **Agent Registry** (07): Complete registration schema with identity, autonomy config, capabilities, constraints, compliance metadata, lifecycle states, and change history
- **White Paper** (FR/EN): Founding document covering the governance gap, regulatory landscape, ADP protocol overview, and gouvernance.ai platform vision
