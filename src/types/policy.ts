import type { AutonomyLevel, DecisionType, RiskLevel, PolicyCategory, Severity, Requirement } from './common.js';

export interface PolicyCondition {
  agent_ids?: string[]; autonomy_levels?: AutonomyLevel[]; decision_types?: DecisionType[];
  risk_levels?: RiskLevel[]; action_type?: string; data_categories?: string[]; targets?: string[];
  schedule?: { active_hours?: string; timezone?: string };
}

export interface PolicyRule {
  condition: PolicyCondition; requirement: Requirement; escalation_to?: string;
  max_response_time?: string; timeout_action?: string;
}

export interface PolicyMetadata {
  created_by?: string; approved_by?: string; review_frequency?: string; next_review?: string;
}

export interface GovernancePolicy {
  policy_id: string; name: string; description?: string; category?: PolicyCategory;
  version?: number; rule: PolicyRule; regulatory_mapping?: string[]; severity: Severity;
  active: boolean; effective_date?: string; created_at?: string; created_by?: string;
  metadata?: PolicyMetadata; _comment?: string;
}
