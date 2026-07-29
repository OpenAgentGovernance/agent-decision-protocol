# A2A Binding — ADP Specification v0.1

## Overview

The A2A Binding defines how the Agent Decision Protocol (ADP) is carried over the Agent2Agent protocol (A2A, version 1.0, a Linux Foundation project) as a standard A2A extension. A governed agent requests decision authorization, appends hash-chained decision traces, and verifies chain integrity by exchanging plain A2A messages and tasks with an ADP control plane, without any proprietary API.

The binding is designed to be:
- **Native to A2A**: it uses only standard extension points (AgentCard extension declarations, `Message.metadata`, task states, artifacts) and standard A2A methods (`SendMessage`, `GetTask`, `ListTasks`, `CancelTask`)
- **ProtoJSON-faithful**: field names are camelCase, task states are SCREAMING_SNAKE_CASE, timestamps are ISO 8601 UTC with the `Z` suffix
- **Fail-closed**: authorization semantics are exactly those of the Authorization Matrix (Spec 04), including the D4 and R3/R4 overrides
- **Human-in-the-loop**: the A2A `TASK_STATE_INPUT_REQUIRED` state carries the ADP human approval loop; the expected input is a human verdict delivered out of band

---

## Extension Identity

| Property | Value |
|----------|-------|
| Extension URI | `https://openagentgovernance.org/ext/adp/v1` |
| Metadata key | The extension URI itself (see ADP Metadata Object) |
| JSON Schema | [`schemas/a2a-binding.schema.json`](schemas/a2a-binding.schema.json), addressable at `https://openagentgovernance.org/ext/adp/v1#schema` (`$id` is the extension URI, with `$anchor: "schema"`) |
| Compatibility | The `/v1` URI is stable. Any breaking change requires a new URI (`https://openagentgovernance.org/ext/adp/v2`) |

---

## AgentCard Declaration

### Governed agents

An agent whose decisions are governed by ADP declares the extension in its own AgentCard under `capabilities.extensions`, with `required: false` (the agent remains usable by clients that do not understand ADP) and a `params` object describing its governance profile:

```json
{
  "uri": "https://openagentgovernance.org/ext/adp/v1",
  "description": "This agent's decisions are governed by the Agent Decision Protocol.",
  "required": false,
  "params": {
    "autonomyLevel": "A3",
    "decisionTypes": ["D1", "D2", "D3"],
    "maxRiskLevel": "R3",
    "registryId": "agent-analyste-contrats",
    "controlPlaneUrl": "https://gouvernance.ai/.well-known/agent-card.json"
  }
}
```

The `params` object is validated by `#/$defs/agentCardParams` of the binding schema:

| Param | Type | Description |
|-------|------|-------------|
| `autonomyLevel` | string, `A1` to `A5` | Autonomy level from the Autonomy Taxonomy (Spec 01) |
| `decisionTypes` | array of `D1` to `D4` | Decision types the agent is allowed to make (Spec 02) |
| `maxRiskLevel` | string, `R1` to `R4` | Maximum risk level the agent may handle (Spec 02) |
| `registryId` | string | The agent's identifier in its organization's Agent Registry (Spec 07) |
| `controlPlaneUrl` | string (URI) | AgentCard URL of the control plane governing this agent |

### Control planes

An ADP control plane declares the same URI with `required: true` and `params.role: "control-plane"`:

```json
{
  "uri": "https://openagentgovernance.org/ext/adp/v1",
  "description": "Agent Decision Protocol governance: authorization requests, chained decision traces, human approval loop.",
  "required": true,
  "params": { "role": "control-plane" }
}
```

Because the extension is declared as required, clients MUST activate it on every request through the `A2A-Extensions` header (see HTTP Headers); requests that do not are rejected with `ExtensionSupportRequiredError` (-32008).

---

## ADP Metadata Object

In an A2A `Message`, ADP data travels in `Message.metadata` under a key equal to the extension URI, and the message's `extensions` array MUST list that URI:

```json
{
  "messageId": "d6f1c1f2-8f3a-4a8e-9b57-2f6f4f0a1c11",
  "role": "ROLE_USER",
  "parts": [{ "text": "Request authorization to terminate supplier contract." }],
  "extensions": ["https://openagentgovernance.org/ext/adp/v1"],
  "metadata": {
    "https://openagentgovernance.org/ext/adp/v1": {
      "action": "authorize",
      "agentId": "agent-analyste-contrats",
      "decision": {
        "type": "D3",
        "riskLevel": "R3",
        "reversibility": "partial",
        "classificationCode": "D3-R3-partial",
        "description": "Terminate the TransitPlus supplier contract",
        "reasoning": "SLA at 89.2% for 3 months, below the 97% threshold."
      },
      "context": { "supplier": "TransitPlus" }
    }
  }
}
```

### Actions

| Action | Purpose | Required fields | Optional fields |
|--------|---------|-----------------|-----------------|
| `authorize` | Evaluate a classified decision against the Authorization Matrix (Spec 04) | `agentId`, `decision.type` | `decision.riskLevel`, `decision.reversibility`, `decision.classificationCode`, `decision.description`, `decision.reasoning`, `context` |
| `log_trace` | Append a decision event to the hash-chained audit trail (Spec 03) | `agentId`, `eventType` | `decision`, `authorization`, `context` |
| `verify_chain` | Verify the integrity of the agent's trace chain (Spec 03) | `agentId` | none |

Field rules:

- `action` is required and MUST be one of the three values above.
- `agentId` is required for all three actions. It is the calling agent's registry identifier. The control plane MUST verify that it matches the authenticated agent identity carried by the API key; on mismatch it responds HTTP 403 with a single generic message, whatever the cause (unknown agent, inactive agent, or an identity belonging to another key), so that registry contents cannot be probed.
- `authorize` semantics are identical to the ADP authorization matrix: fail-closed evaluation, D4 decisions always require human approval, and R3/R4 risk always triggers escalation regardless of the matrix cell. A missing `riskLevel` is accepted.
- `eventType` is one of the Spec 03 event types (`decision`, `interaction`, `self_modification`, `escalation`, `approval`, `policy_violation`, `anomaly`).

---

## Task Lifecycle

Every accepted `SendMessage` creates a new task. The resulting task state depends on the action and, for `authorize`, on the matrix result:

| Action | Result | Task state |
|--------|--------|-----------|
| `authorize` | `authorized` | `TASK_STATE_COMPLETED` immediately, verdict artifact attached |
| `authorize` | `prohibited` | `TASK_STATE_COMPLETED` immediately, verdict artifact attached |
| `authorize` | `approval_required` | `TASK_STATE_INPUT_REQUIRED`, a human approval request is created |
| `log_trace` | trace appended | `TASK_STATE_COMPLETED`, `adp-trace` artifact attached |
| `verify_chain` | chain verified | `TASK_STATE_COMPLETED`, `adp-chain-verification` artifact attached |

`TASK_STATE_REJECTED` is not used by this binding: a `prohibited` verdict means the control plane completed the requested work, which is to evaluate the decision. The refusal is a result, not a protocol failure.

### Resolving `TASK_STATE_INPUT_REQUIRED`

| Event | Final task state | Verdict artifact `result` |
|-------|------------------|---------------------------|
| The human approver approves | `TASK_STATE_COMPLETED` | `approved` |
| The human approver denies | `TASK_STATE_COMPLETED` | `denied` |
| The approval request expires | `TASK_STATE_COMPLETED` | `expired` |
| The agent withdraws the request via `CancelTask` | `TASK_STATE_CANCELED` | none |

- The expected input of an `INPUT_REQUIRED` task is the human verdict, delivered out of band through the control plane's approval interface. The task takes no input through follow-up messages (see Binding Rules); clients observe the resolution by polling `GetTask` (or `ListTasks`). Servers MAY materialize the final state lazily, at read time.
- `CancelTask` succeeds only while the task is `TASK_STATE_INPUT_REQUIRED` and its approval request is still pending and unexpired; otherwise the server responds `TaskNotCancelableError` (-32002).
- Servers SHOULD attach a short human-readable `TaskStatus.message`; for `INPUT_REQUIRED` it points the client at `GetTask` polling and states the approval deadline.

---

## Verdict Artifact

An `authorize` task carries exactly one verdict artifact, `artifactId: "adp-verdict"`:

```json
{
  "artifactId": "adp-verdict",
  "name": "ADP authorization verdict",
  "parts": [{
    "data": {
      "result": "approved",
      "matrixCell": "A3-D3",
      "overrideApplied": false,
      "reasons": [],
      "approvalRequestId": "0f8f6c3a-52d4-4be1-9a5d-7c9e2a4b6d10",
      "verdictComment": "Termination justified by the SLA history.",
      "verdictAt": "2026-07-28T18:22:11.000Z",
      "traceId": "trc_9f3a1c2e4b5d6a7f8091a2b3c4d5e6f7"
    }
  }],
  "extensions": ["https://openagentgovernance.org/ext/adp/v1"]
}
```

`result` takes one of five values: `authorized`, `prohibited`, `approved`, `denied`, `expired`. The `approval_required` matrix result never appears in an artifact: that state lives in `TaskStatus.state` as `TASK_STATE_INPUT_REQUIRED`.

### Fields by result

A field that does not apply is OMITTED from the `data` part, never set to `null`:

| Field | `authorized` / `prohibited` | `approved` | `denied` | `expired` |
|-------|------------------------------|------------|----------|-----------|
| `result` | present | present | present | present |
| `matrixCell` | present | present | present | present |
| `overrideApplied` | present | present | present | present |
| `reasons` | present | present | present | present |
| `approvalRequestId` | omitted | present | present | present |
| `verdictAt` | omitted | present | present | present (the request's expiry time) |
| `verdictComment` | omitted | present if the approver left one | present | omitted |
| `traceId` | omitted | present | present | present |

- `matrixCell` is the compact `<autonomyLevel>-<decisionType>` form, for example `"A3-D3"`.
- `verdictAt` is the human decision time for `approved` and `denied`; for `expired` it is the request's deadline.
- `traceId` identifies the escalation trace event recorded when the approval request was created.

---

## Trace and Chain Verification Artifacts

### `adp-trace`

A `log_trace` task carries one artifact with the append result:

```json
{
  "artifactId": "adp-trace",
  "name": "ADP trace event",
  "parts": [{
    "data": {
      "traceId": "trc_c41b2d3e4f5a6b7c8d9e0f1a2b3c4d5e",
      "eventHash": "9c2f1a6e0d4b7358e1af20c96b84d5723f0a1e6c8d94b27a5e3c10f6d8b4a291",
      "previousHash": "4a7d1ed414474e4033ac29ccb8653d9b52f0a1e6c8d94b27a5e3c10f6d8b4a29"
    }
  }],
  "extensions": ["https://openagentgovernance.org/ext/adp/v1"]
}
```

`previousHash` is `null` for the first event of a chain.

### `adp-chain-verification`

A `verify_chain` task carries one artifact, `artifactId: "adp-chain-verification"`, whose `data` part is the ADP chain verification result copied verbatim. It therefore keeps that result's snake_case field names:

| Field | Type | Description |
|-------|------|-------------|
| `valid` | boolean | `true` only when both linkage and content checks pass (fail-closed) |
| `chain_length` | integer | Number of events examined |
| `first_trace` / `last_trace` | string or null | Trace identifiers at both ends of the verified range |
| `broken_at` | string or null | Trace identifier of the first hash-chain linkage break, if any |
| `hash_mismatch_at` | string or null | Trace identifier of the first event whose recomputed content hash did not match (hash version 2, see Spec 03) |
| `content_verified` | integer | Number of events whose content hash was recomputed and matched |

---

## Binding Rules

1. **No continuation by message.** A `SendMessage` carrying a `taskId` never continues a task and never creates one. If the `taskId` is unknown to the authenticated agent, the server responds `TaskNotFoundError` (-32001); if it references one of the agent's existing tasks, whether `INPUT_REQUIRED` or terminal, the server responds `UnsupportedOperationError` (-32004). The only input an `INPUT_REQUIRED` task accepts is the human verdict, out of band; the client observes it through `GetTask`.
2. **`contextId` is a UUID.** The control plane only hosts UUID context identifiers. A2A permits a server to reject a `contextId` it cannot host; a non-UUID value is rejected with `InvalidParams` (-32602). A client-supplied UUID is reused verbatim in the task; the server generates one otherwise.
3. **Timestamps.** All timestamps produced under this binding are ISO 8601 UTC with the `Z` suffix.

---

## HTTP Headers

| Header | Requirement |
|--------|-------------|
| `A2A-Version` | MUST be `1.0`. Per the A2A specification an absent header means version 0.3, which this binding does not serve; any value other than `1.0` is rejected with `VersionNotSupportedError` (-32009) |
| `A2A-Extensions` | MUST contain the extension URI. The control plane declares the ADP extension as required, so a request that does not activate it is rejected with `ExtensionSupportRequiredError` (-32008) |

---

## Error Mapping

A2A error codes take the following meaning under this binding:

| Code | A2A error | Meaning in this binding |
|------|-----------|--------------------------|
| -32001 | `TaskNotFoundError` | The task identifier is unknown to the authenticated agent. The same code is returned whether the task belongs to another agent or does not exist at all (no existence leak) |
| -32002 | `TaskNotCancelableError` | `CancelTask` on a task that is not `INPUT_REQUIRED`, or whose approval request was already resolved, expired, or canceled |
| -32003 | `PushNotificationNotSupportedError` | A push notification configuration was requested; push delivery is not part of this binding |
| -32004 | `UnsupportedOperationError` | The operation is not offered (streaming, extended card), or a `SendMessage` attempted to continue an existing task |
| -32008 | `ExtensionSupportRequiredError` | The `A2A-Extensions` header does not activate the ADP extension URI |
| -32009 | `VersionNotSupportedError` | The `A2A-Version` header requests a version other than `1.0` |

Standard JSON-RPC codes apply as usual; in particular `InvalidParams` (-32602) covers a malformed ADP metadata object and a non-UUID `contextId`.

Authentication surfaces at the HTTP layer, before JSON-RPC processing:

| HTTP status | Meaning |
|-------------|---------|
| 401 | Missing or invalid agent API key |
| 403 | The `agentId` in the ADP metadata does not match the authenticated agent identity. A single generic message covers every cause (unknown, inactive, or different agent) so that registry contents cannot be probed |

---

## Reference Implementation

gouvernance.ai operates an ADP control plane implementing this binding. Its AgentCard is published at `https://gouvernance.ai/.well-known/agent-card.json` and declares the extension and its API key security scheme as follows:

```json
{
  "capabilities": {
    "streaming": false,
    "pushNotifications": false,
    "extendedAgentCard": false,
    "extensions": [
      {
        "uri": "https://openagentgovernance.org/ext/adp/v1",
        "description": "Agent Decision Protocol governance: authorization requests, chained decision traces, human approval loop. / Gouvernance ADP : demandes d'autorisation, traces chaînées, boucle d'approbation humaine.",
        "required": true,
        "params": { "role": "control-plane" }
      }
    ]
  },
  "securitySchemes": {
    "adpApiKey": {
      "apiKeySecurityScheme": {
        "description": "Agent API key issued at https://gouvernance.ai/agents (adp_sk_ prefix). / Clé API d'agent émise sur la page Agents du portail.",
        "location": "header",
        "name": "x-api-key"
      }
    }
  }
}
```

The card exposes three descriptive skills (`request-authorization`, `log-trace`, `verify-chain`). Skills are descriptive in A2A: actual routing is performed by the `action` field of the ADP metadata object, not by `skillId`.
