import type { DecisionType, RiskLevel, Reversibility, EventType, OutcomeStatus } from './common.js';

export interface Alternative { option: string; description?: string; reason_rejected: string; }

export interface Decision {
  type: DecisionType; risk_level: RiskLevel; reversibility: Reversibility;
  classification_code?: string; description: string; reasoning?: string;
  alternatives_considered?: Alternative[]; confidence?: number; context?: Record<string, unknown>;
}

export interface ApprovalRequest {
  request_id?: string; requested_at?: string; escalated_to?: string;
  urgency?: 'low' | 'normal' | 'high' | 'critical'; timeout?: string; status?: string;
}

export interface Authorization {
  required: boolean; matrix_result: string; approved?: boolean; approved_by?: string;
  approved_at?: string; policy_ref?: string; risk_override_triggered?: boolean;
  risk_override_reason?: string; approval_request?: ApprovalRequest;
}

export interface Outcome {
  status?: OutcomeStatus; effects?: string[]; error?: string;
  reversible?: boolean; revert_procedure?: string; note?: string;
}

export interface Regulatory {
  personal_data_involved?: boolean; data_subjects_affected?: number;
  applicable_regulations?: string[]; explanation_available?: boolean;
}

export interface Integrity {
  hash?: string; previous_hash?: string; algorithm?: string;
  /** Canonicalization/hashing algorithm version: 1 (legacy, linkage-only) or 2 (recursive canonical JSON). Absent on pre-versioning events. */
  hash_version?: number;
}

export interface SelfModification {
  component_modified?: string; modification_type?: string; before?: unknown; after?: unknown;
  justification?: string; impact_assessment?: string;
}

export interface Interaction {
  target_agent_id?: string; direction?: string; protocol?: string; tool_called?: string;
  request_summary?: string; response_summary?: string; data_shared?: string[]; data_received?: string[];
}

export interface TraceEvent {
  trace_id: string; event_type: EventType; agent_id: string; timestamp: string;
  session_id?: string; parent_trace_id?: string; decision: Decision; authorization: Authorization;
  outcome?: Outcome; regulatory?: Regulatory; integrity?: Integrity;
  self_modification?: SelfModification; interaction?: Interaction; _comment?: string;
}
