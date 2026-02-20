import type { MatrixResult } from './common.js';

export interface RiskOverrideRule { condition: string; override_to: MatrixResult; immutable?: boolean; }
export interface EscalationDefaults { low_timeout_hours?: number; normal_timeout_hours?: number; high_timeout_hours?: number; critical_timeout_hours?: number; timeout_action?: 'reject' | 'escalate' | 'escalate_and_alert'; }
export interface AuthorizationMatrixConfig { organization_id?: string; version?: string; effective_date?: string; base_matrix?: Record<string, Record<string, MatrixResult>>; risk_overrides?: RiskOverrideRule[]; escalation_defaults?: EscalationDefaults; _comment?: string; }
