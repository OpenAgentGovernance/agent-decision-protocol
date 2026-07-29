# ADP Documentation

## Specifications (v0.1)

| # | Document | Description |
|---|----------|-------------|
| 01 | [Autonomy Taxonomy](specs/01-autonomy-taxonomy.md) | 5 standardized levels of agent autonomy (A1-A5) with governance requirements |
| 02 | [Decision Classification](specs/02-decision-classification.md) | 4 decision types x 4 risk levels x 3 reversibility classes |
| 03 | [Trace Format](specs/03-trace-format.md) | Hash-chained immutable event schema for decision logging |
| 04 | [Authorization Matrix](specs/04-authorization-matrix.md) | Rules determining when human approval is required |
| 05 | [Policy Schema](specs/05-policy-schema.md) | Pre-built governance rule templates mapped to regulations |
| 06 | [Regulatory Mapping](specs/06-regulatory-mapping.md) | Mappings to EU AI Act, Loi 25, NIST, ISO 42001, Singapore MGF, IEEE 7001 |
| 07 | [Agent Registry](specs/07-agent-registry.md) | Structured inventory schema for AI agents in an organization |
| 08 | [A2A Binding](specs/08-a2a-binding.md) | ADP as an A2A protocol extension: AgentCard declaration, task lifecycle, error mapping |

## JSON Schemas (v0.2)

Machine-readable validation schemas for all core specifications:

| Schema | Validates | Spec |
|--------|-----------|------|
| [common.schema.json](specs/schemas/common.schema.json) | Shared definitions — 17 enums, 4 regex patterns | All |
| [trace-format.schema.json](specs/schemas/trace-format.schema.json) | Decision trace events | [03](specs/03-trace-format.md) |
| [policy-schema.schema.json](specs/schemas/policy-schema.schema.json) | Governance policies | [05](specs/05-policy-schema.md) |
| [agent-registry.schema.json](specs/schemas/agent-registry.schema.json) | Agent registry entries | [07](specs/07-agent-registry.md) |
| [authorization-matrix.schema.json](specs/schemas/authorization-matrix.schema.json) | Matrix configuration | [04](specs/04-authorization-matrix.md) |
| [a2a-binding.schema.json](specs/schemas/a2a-binding.schema.json) | ADP metadata objects and AgentCard params | [08](specs/08-a2a-binding.md) |

## TypeScript Reference Implementation (v0.2)

The `src/` directory contains a complete TypeScript SDK:

| Module | Description |
|--------|-------------|
| `src/types/` | TypeScript interfaces matching all JSON schemas |
| `src/core/` | Core logic: `classify()`, `authorize()`, `evaluatePolicy()`, `generateTraceId()`, `hashTrace()`, `verifyChain()` |
| `src/validators/` | AJV-based schema validators for all document types |
| `src/builders/` | Fluent API builders: `TraceEventBuilder`, `PolicyBuilder`, `AgentRegistryBuilder` |
| `src/__tests__/` | 90 tests covering all matrix cells, overrides, edge cases, and the MCP server |

### Usage

```typescript
import {
  classify, authorize, evaluatePolicy,
  TraceEventBuilder, PolicyBuilder, AgentRegistryBuilder,
  validateTrace, validatePolicy,
} from '@adp/core';
```

## MCP Server (v0.3)

An MCP (Model Context Protocol) server wraps the SDK so any MCP-compatible AI assistant can call ADP governance directly. Run it with `npx adp-mcp` (or `npm run mcp:dev`).

| Surface | Items |
|---------|-------|
| Tools (8) | `adp_classify`, `adp_authorize`, `adp_evaluate_policy`, `adp_log_trace`, `adp_validate`, `adp_register_agent`, `adp_add_policy`, `adp_verify_chain` |
| Resources (5) | `adp://registry`, `adp://policies`, `adp://traces`, `adp://matrix`, `adp://specs/{name}` |

Inputs are validated with Zod; session state lives in an in-memory store with SHA-256 hash-chained traces. See the [main README](../README.md) for Claude Desktop setup.

## Examples

See the [examples/](../examples/) directory for schema-validated integration examples.

## White Paper

The founding document is available at [gouvernance.ai/whitepaper](https://gouvernance.ai/whitepaper).
