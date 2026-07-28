# Changelog

All notable changes to the Agent Decision Protocol will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **`hashTrace()` now implements spec 03 canonicalization v2**: recursive canonical JSON (keys sorted at every nesting level, undefined-valued keys omitted, undefined array elements as null) with `hash_version: 2` bound inside the hashed payload. Previously only top-level keys were sorted, so reordered nested keys produced different hashes for identical content.
- **`verifyChain()` dispatches per `hash_version`**: v2 events get full content recomputation; v1 events (or events without `hash_version`) are verified by chain linkage only, per spec; unknown versions fail closed.
- **`buildIntegrity()`** stamps `hash_version: 2` on new events.

### Added

- `canonicalJson()` and `HASH_VERSION` exported from the SDK for cross-implementation alignment.
- `hash_version` field on the `Integrity` type and in `trace-format.schema.json` (enum `[1, 2]`), matching spec 03.

## [0.3.0] - 2026-02-20

### Added

- **MCP Server** (v0.3): Model Context Protocol server wrapping the ADP TypeScript SDK
  - **8 MCP Tools**: `adp_classify`, `adp_authorize`, `adp_evaluate_policy`, `adp_log_trace`, `adp_validate`, `adp_register_agent`, `adp_add_policy`, `adp_verify_chain`
  - **5 MCP Resources**: `adp://registry`, `adp://policies`, `adp://traces`, `adp://matrix`, `adp://specs/{specName}`
  - In-memory session store for agents, policies, and trace events with hash chain integrity
  - STDIO transport for Claude Desktop and other MCP clients
  - Zod input schemas with LLM-friendly parameter descriptions
  - `bin` entry (`adp-mcp`) for direct invocation via `npx`
- **30 new tests**: Unit tests for all tool handlers + integration test via InMemoryTransport
- **New dependencies**: `@modelcontextprotocol/sdk`, `zod`

## [0.2.0] - 2026-02-19

### Added

- **JSON Schemas** (v0.2): Machine-readable validation schemas for 4 core specifications
  - `common.schema.json` — Shared definitions with 17 reusable enums and 4 regex patterns
  - `trace-format.schema.json` — Decision trace event validation (Spec 03)
  - `policy-schema.schema.json` — Governance policy validation (Spec 05)
  - `agent-registry.schema.json` — Agent registry entry validation (Spec 07)
  - `authorization-matrix.schema.json` — Matrix configuration validation (Spec 04)
- **TypeScript Reference Implementation** (`src/`): Full SDK for building ADP-compliant systems
  - **Types**: Complete TypeScript interfaces matching all JSON schemas
  - **Core logic**: `classify()`, `authorize()`, `evaluatePolicy()`, `generateTraceId()`, `hashTrace()`, `verifyChain()`
  - **Validators**: AJV-based schema validation for all 4 document types
  - **Builders**: Fluent API builders for TraceEvent, Policy, and AgentRegistry with auto-generated fields
  - **Tests**: Full test suite with vitest covering all 48 classification combinations, 20 matrix cells, 5 override rules
- **CI Pipeline upgrade**: Real JSON Schema validation + TypeScript compilation + test execution

### Changed

- **Examples updated**: All 4 JSON examples aligned with formal schemas (field names, structure, enums)
- **CI workflow**: Upgraded from JSON.parse-only to full schema validation with ajv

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
