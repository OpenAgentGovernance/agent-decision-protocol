import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createStore, type SessionStore } from './store.js';
import {
  ClassifyInputSchema, AuthorizeInputSchema, EvaluatePolicyInputSchema,
  LogTraceInputSchema, ValidateInputSchema, RegisterAgentInputSchema,
  AddPolicyInputSchema, VerifyChainInputSchema,
} from './types.js';
import {
  handleClassify, handleAuthorize, handleEvaluatePolicy, handleLogTrace,
  handleValidate, handleRegisterAgent, handleAddPolicy, handleVerifyChain,
} from './tools/index.js';
import {
  readRegistry, readPolicies, readTraces, readMatrix, listSpecs, readSpec,
} from './resources/index.js';

export function createAdpServer(): { server: McpServer; store: SessionStore } {
  const store = createStore();

  const server = new McpServer({
    name: 'adp-governance',
    version: '0.3.0',
  });

  // === TOOLS ===

  server.registerTool('adp_classify', {
    title: 'Classify Decision',
    description: 'Classify a decision using ADP taxonomy. Returns a classification code like D2-R2-partial combining decision type, risk level, and reversibility.',
    inputSchema: ClassifyInputSchema,
  }, async (input) => handleClassify(input));

  server.registerTool('adp_authorize', {
    title: 'Check Authorization',
    description: 'Check whether an action is authorized using the ADP 5x4 authorization matrix (autonomy level x decision type). Applies risk override rules for R3/R4 risk, irreversible decisions, personal data, and cross-agent delegation.',
    inputSchema: AuthorizeInputSchema,
  }, async (input) => handleAuthorize(input));

  server.registerTool('adp_evaluate_policy', {
    title: 'Evaluate Governance Policies',
    description: 'Evaluate registered governance policies against an action context. Returns the most restrictive matching policy requirement. Policies must be added first using adp_add_policy.',
    inputSchema: EvaluatePolicyInputSchema,
  }, async (input) => handleEvaluatePolicy(input, store));

  server.registerTool('adp_log_trace', {
    title: 'Log Decision Trace',
    description: 'Log a decision trace event with automatic hash chain integrity. Each event gets a unique trace ID, timestamp, classification code, and SHA-256 hash linked to the previous event.',
    inputSchema: LogTraceInputSchema,
  }, async (input) => handleLogTrace(input, store));

  server.registerTool('adp_validate', {
    title: 'Validate ADP Document',
    description: 'Validate a JSON document against one of the ADP JSON schemas (trace, policy, agent_registry, or authorization_matrix). Returns validation status and any errors.',
    inputSchema: ValidateInputSchema,
  }, async (input) => handleValidate(input));

  server.registerTool('adp_register_agent', {
    title: 'Register Agent',
    description: 'Register an AI agent in the session registry with its autonomy level, owner, and capabilities. The agent must have a unique ID matching the pattern agent-xxx.',
    inputSchema: RegisterAgentInputSchema,
  }, async (input) => handleRegisterAgent(input, store));

  server.registerTool('adp_add_policy', {
    title: 'Add Governance Policy',
    description: 'Add a governance policy to the session store. Policies define conditions and requirements (e.g., human_approval, block, rate_limit) that apply to agent decisions. Used by adp_evaluate_policy.',
    inputSchema: AddPolicyInputSchema,
  }, async (input) => handleAddPolicy(input, store));

  server.registerTool('adp_verify_chain', {
    title: 'Verify Trace Chain Integrity',
    description: 'Verify the SHA-256 hash chain integrity of logged trace events. Detects tampering or broken chains. Optionally filter to specific trace IDs.',
    inputSchema: VerifyChainInputSchema,
  }, async (input) => handleVerifyChain(input, store));

  // === RESOURCES ===

  server.registerResource('registry', 'adp://registry', {
    description: 'List of all registered agents in the current session',
    mimeType: 'application/json',
  }, async () => readRegistry(store));

  server.registerResource('policies', 'adp://policies', {
    description: 'List of all active governance policies in the current session',
    mimeType: 'application/json',
  }, async () => readPolicies(store));

  server.registerResource('traces', 'adp://traces', {
    description: 'Recent decision trace events logged in the current session (last 100)',
    mimeType: 'application/json',
  }, async () => readTraces(store));

  server.registerResource('matrix', 'adp://matrix', {
    description: 'The ADP 5x4 authorization matrix configuration with risk overrides and escalation defaults',
    mimeType: 'application/json',
  }, async () => readMatrix(store));

  server.registerResource('specs', new ResourceTemplate('adp://specs/{specName}', {
    list: async () => ({
      resources: listSpecs(),
    }),
  }), {
    description: 'ADP specification documents (autonomy-taxonomy, decision-classification, trace-format, authorization-matrix, policy-schema, regulatory-mapping, agent-registry)',
    mimeType: 'text/markdown',
  }, async (_uri, variables) => readSpec(variables.specName as string));

  return { server, store };
}
