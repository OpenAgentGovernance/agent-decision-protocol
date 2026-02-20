import type { AutonomyLevel, DecisionType, RiskLevel, AgentStatus, DataAccessLevel, DataClassification, EuAiActRiskClass } from './common.js';

export interface AgentAutonomy {
  level: AutonomyLevel; allowed_decisions?: DecisionType[]; max_risk_level?: RiskLevel;
  self_modification_allowed?: boolean; designation?: string; human_role?: string; supervision_frequency?: string;
}
export interface AgentOwner { email: string; name: string; department?: string; role?: string; }
export interface EscalationContact { email: string; name: string; role?: string; }
export interface DataAccessEntry { source: string; access_level: DataAccessLevel; data_classification?: DataClassification; }
export interface AgentCapabilities { tools?: string[]; data_access?: DataAccessEntry[]; can_delegate_to?: string[]; external_access?: string[]; }
export interface OperatingHours { start?: string; end?: string; timezone?: string; }
export interface RateLimits { decisions_per_hour?: number; external_actions_per_hour?: number; }
export interface FinancialLimits { max_transaction_amount?: number; max_daily_total?: number; currency?: string; }
export interface AgentConstraints { operating_hours?: OperatingHours; rate_limits?: RateLimits; financial_limits?: FinancialLimits; prohibited_actions?: string[]; }
export interface AgentCompliance { applicable_regulations?: string[]; risk_assessment_date?: string; next_review_date?: string; eu_ai_act_risk_class?: EuAiActRiskClass; impact_assessment_ref?: string; }
export interface AgentTechnical { model_provider?: string; model_id?: string; framework?: string; mcp_servers?: string[]; observability?: { provider?: string; trace_endpoint?: string }; }
export interface ChangeHistoryEntry { timestamp?: string; changed_by?: string; field_changed?: string; old_value?: unknown; new_value?: unknown; reason?: string; }

export interface AgentRegistryEntry {
  agent_id: string; name: string; description: string; version?: string; status: AgentStatus;
  created_at: string; updated_at?: string; activated_at?: string; last_audit?: string;
  autonomy: AgentAutonomy; owner: AgentOwner; escalation_chain?: EscalationContact[];
  capabilities?: AgentCapabilities; constraints?: AgentConstraints; compliance?: AgentCompliance;
  technical?: AgentTechnical; change_history?: ChangeHistoryEntry[]; _comment?: string;
}
