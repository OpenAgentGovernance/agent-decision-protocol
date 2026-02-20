export const AutonomyLevel = { A1: 'A1', A2: 'A2', A3: 'A3', A4: 'A4', A5: 'A5' } as const;
export type AutonomyLevel = (typeof AutonomyLevel)[keyof typeof AutonomyLevel];

export const DecisionType = { D1: 'D1', D2: 'D2', D3: 'D3', D4: 'D4' } as const;
export type DecisionType = (typeof DecisionType)[keyof typeof DecisionType];

export const RiskLevel = { R1: 'R1', R2: 'R2', R3: 'R3', R4: 'R4' } as const;
export type RiskLevel = (typeof RiskLevel)[keyof typeof RiskLevel];

export const Reversibility = { Total: 'total', Partial: 'partial', Irreversible: 'irreversible' } as const;
export type Reversibility = (typeof Reversibility)[keyof typeof Reversibility];

export const EventType = {
  Decision: 'decision', Interaction: 'interaction', SelfModification: 'self_modification',
  Escalation: 'escalation', Approval: 'approval', PolicyViolation: 'policy_violation', Anomaly: 'anomaly',
} as const;
export type EventType = (typeof EventType)[keyof typeof EventType];

export const OutcomeStatus = {
  Executed: 'executed', PendingApproval: 'pending_approval', Rejected: 'rejected',
  Failed: 'failed', RolledBack: 'rolled_back', BlockedPendingApproval: 'blocked_pending_approval',
} as const;
export type OutcomeStatus = (typeof OutcomeStatus)[keyof typeof OutcomeStatus];

export const AgentStatus = {
  Draft: 'draft', Testing: 'testing', Active: 'active', Suspended: 'suspended', Decommissioned: 'decommissioned',
} as const;
export type AgentStatus = (typeof AgentStatus)[keyof typeof AgentStatus];

export const MatrixResult = {
  Authorized: 'authorized', AuthorizedPostReview: 'authorized_post_review',
  AuthorizedMonitoring: 'authorized_monitoring', ApprovalRequired: 'approval_required', Prohibited: 'prohibited',
} as const;
export type MatrixResult = (typeof MatrixResult)[keyof typeof MatrixResult];

export const PolicyCategory = {
  DataAccess: 'data_access', Communication: 'communication', Financial: 'financial',
  SelfModification: 'self_modification', InterAgent: 'inter_agent', Escalation: 'escalation',
  Compliance: 'compliance', Operational: 'operational',
} as const;
export type PolicyCategory = (typeof PolicyCategory)[keyof typeof PolicyCategory];

export const Severity = { Low: 'low', Medium: 'medium', High: 'high', Critical: 'critical' } as const;
export type Severity = (typeof Severity)[keyof typeof Severity];

export const Requirement = {
  HumanApproval: 'human_approval', LogWithReasoning: 'log_with_reasoning', NotifyOwner: 'notify_owner',
  Block: 'block', RateLimit: 'rate_limit', EnhancedMonitoring: 'enhanced_monitoring', DualApproval: 'dual_approval',
} as const;
export type Requirement = (typeof Requirement)[keyof typeof Requirement];

export const DataAccessLevel = { Read: 'read', Write: 'write', Admin: 'admin' } as const;
export type DataAccessLevel = (typeof DataAccessLevel)[keyof typeof DataAccessLevel];

export const DataClassification = { Public: 'public', Internal: 'internal', Confidential: 'confidential', Restricted: 'restricted' } as const;
export type DataClassification = (typeof DataClassification)[keyof typeof DataClassification];

export const EuAiActRiskClass = { Minimal: 'minimal', Limited: 'limited', High: 'high', Unacceptable: 'unacceptable' } as const;
export type EuAiActRiskClass = (typeof EuAiActRiskClass)[keyof typeof EuAiActRiskClass];

export const TRACE_ID_PATTERN = /^tr_[0-9]{8}_[0-9]{6}_[a-f0-9]{4}$/;
export const CLASSIFICATION_CODE_PATTERN = /^D[1-4]-R[1-4]-(total|partial|irreversible)$/;
export const POLICY_ID_PATTERN = /^POL-[A-Z]{2,5}-[0-9]{3}$/;
export const AGENT_ID_PATTERN = /^agent-[a-z0-9-]+$/;
