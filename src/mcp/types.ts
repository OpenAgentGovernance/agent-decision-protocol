import { z } from 'zod';

export const DecisionTypeZ = z.enum(['D1', 'D2', 'D3', 'D4']);
export const RiskLevelZ = z.enum(['R1', 'R2', 'R3', 'R4']);
export const ReversibilityZ = z.enum(['total', 'partial', 'irreversible']);
export const AutonomyLevelZ = z.enum(['A1', 'A2', 'A3', 'A4', 'A5']);
export const EventTypeZ = z.enum([
  'decision', 'interaction', 'self_modification',
  'escalation', 'approval', 'policy_violation', 'anomaly',
]);
export const SeverityZ = z.enum(['low', 'medium', 'high', 'critical']);
export const RequirementZ = z.enum([
  'human_approval', 'log_with_reasoning', 'notify_owner',
  'block', 'rate_limit', 'enhanced_monitoring', 'dual_approval',
]);
export const AgentStatusZ = z.enum([
  'draft', 'testing', 'active', 'suspended', 'decommissioned',
]);
export const PolicyCategoryZ = z.enum([
  'data_access', 'communication', 'financial', 'self_modification',
  'inter_agent', 'escalation', 'compliance', 'operational',
]);
export const OutcomeStatusZ = z.enum([
  'executed', 'pending_approval', 'rejected', 'failed',
  'rolled_back', 'blocked_pending_approval',
]);

export const ClassifyInputSchema = z.object({
  decision_type: DecisionTypeZ.describe('Decision type: D1 (operational), D2 (tactical), D3 (strategic), D4 (self-modification)'),
  risk_level: RiskLevelZ.describe('Risk level: R1 (negligible), R2 (moderate), R3 (significant), R4 (critical)'),
  reversibility: ReversibilityZ.describe('Reversibility: total, partial, or irreversible'),
});

export const AuthorizeInputSchema = z.object({
  autonomy_level: AutonomyLevelZ.describe('Agent autonomy level: A1 (operator) through A5 (autonomous)'),
  decision_type: DecisionTypeZ.describe('Decision type: D1 through D4'),
  risk_level: RiskLevelZ.optional().describe('Optional risk level for override evaluation'),
  reversibility: ReversibilityZ.optional().describe('Optional reversibility for override evaluation'),
  personal_data_involved: z.boolean().optional().describe('Whether personal data is involved (Loi 25 compliance)'),
  cross_agent_delegation: z.boolean().optional().describe('Whether this involves cross-agent delegation'),
});

export const EvaluatePolicyInputSchema = z.object({
  agent_id: z.string().optional().describe('Agent ID to evaluate policies for'),
  autonomy_level: AutonomyLevelZ.optional().describe('Agent autonomy level'),
  decision_type: DecisionTypeZ.optional().describe('Decision type'),
  risk_level: RiskLevelZ.optional().describe('Risk level'),
  action_type: z.string().optional().describe('Action type (e.g., external_communication)'),
  data_categories: z.array(z.string()).optional().describe('Data categories involved'),
  targets: z.array(z.string()).optional().describe('Target systems or entities'),
});

export const LogTraceInputSchema = z.object({
  agent_id: z.string().describe('Agent ID (pattern: agent-xxx)'),
  event_type: EventTypeZ.describe('Type of trace event'),
  decision_type: DecisionTypeZ.describe('Decision type'),
  risk_level: RiskLevelZ.describe('Risk level'),
  reversibility: ReversibilityZ.describe('Reversibility'),
  description: z.string().describe('Human-readable description of the decision'),
  reasoning: z.string().optional().describe('Agent reasoning for the decision'),
  authorization_required: z.boolean().describe('Whether human authorization was required'),
  matrix_result: z.string().describe('Authorization matrix result'),
  outcome_status: OutcomeStatusZ.optional().describe('Outcome status if decision was executed'),
  outcome_effects: z.array(z.string()).optional().describe('Effects of the decision'),
  session_id: z.string().optional().describe('Session ID for grouping related events'),
  parent_trace_id: z.string().optional().describe('Parent trace ID for hierarchical tracing'),
});

export const ValidateInputSchema = z.object({
  schema_type: z.enum(['trace', 'policy', 'agent_registry', 'authorization_matrix'])
    .describe('Which ADP schema to validate against'),
  data: z.record(z.unknown()).describe('The JSON document to validate'),
});

export const RegisterAgentInputSchema = z.object({
  agent_id: z.string().describe('Unique agent ID (pattern: agent-xxx)'),
  name: z.string().describe('Human-readable agent name'),
  description: z.string().describe('Description of what this agent does'),
  autonomy_level: AutonomyLevelZ.describe('Agent autonomy level'),
  owner_name: z.string().describe('Name of the agent owner'),
  owner_email: z.string().describe('Email of the agent owner'),
  status: AgentStatusZ.optional().describe('Initial agent status (default: draft)'),
  version: z.string().optional().describe('Agent version string'),
  allowed_decisions: z.array(DecisionTypeZ).optional().describe('Decision types this agent may make'),
  max_risk_level: RiskLevelZ.optional().describe('Maximum risk level the agent may handle'),
  tools: z.array(z.string()).optional().describe('Tools the agent can use'),
});

export const AddPolicyInputSchema = z.object({
  policy_id: z.string().describe('Unique policy ID (pattern: POL-XXX-000)'),
  name: z.string().describe('Policy name'),
  description: z.string().optional().describe('Policy description'),
  category: PolicyCategoryZ.optional().describe('Policy category'),
  severity: SeverityZ.describe('Policy severity'),
  requirement: RequirementZ.describe('Required action when policy matches'),
  action_type: z.string().optional().describe('Action type condition'),
  targets: z.array(z.string()).optional().describe('Target entities condition'),
  decision_types: z.array(DecisionTypeZ).optional().describe('Decision types condition'),
  risk_levels: z.array(RiskLevelZ).optional().describe('Risk levels condition'),
  agent_ids: z.array(z.string()).optional().describe('Specific agent IDs this policy applies to'),
  escalation_to: z.string().optional().describe('Escalation target'),
  active: z.boolean().optional().describe('Whether the policy is active (default: true)'),
});

export const VerifyChainInputSchema = z.object({
  trace_ids: z.array(z.string()).optional()
    .describe('Optional list of specific trace IDs to verify. If omitted, verifies the entire chain.'),
});
