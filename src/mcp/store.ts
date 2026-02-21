import type { AgentRegistryEntry } from '../types/agent-registry.js';
import type { GovernancePolicy } from '../types/policy.js';
import type { TraceEvent } from '../types/trace.js';
import type { AuthorizationMatrixConfig } from '../types/authorization-matrix.js';

export interface SessionStore {
  agents: Map<string, AgentRegistryEntry>;
  policies: Map<string, GovernancePolicy>;
  traces: TraceEvent[];
  matrix: AuthorizationMatrixConfig;
}

const DEFAULT_MATRIX: AuthorizationMatrixConfig = {
  organization_id: 'default',
  version: '0.3.0',
  effective_date: new Date().toISOString(),
  base_matrix: {
    A1: { D1: 'authorized', D2: 'approval_required', D3: 'prohibited', D4: 'prohibited' },
    A2: { D1: 'authorized', D2: 'approval_required', D3: 'prohibited', D4: 'prohibited' },
    A3: { D1: 'authorized', D2: 'authorized', D3: 'approval_required', D4: 'prohibited' },
    A4: { D1: 'authorized', D2: 'authorized', D3: 'authorized_post_review', D4: 'approval_required' },
    A5: { D1: 'authorized', D2: 'authorized', D3: 'authorized_monitoring', D4: 'approval_required' },
  },
  risk_overrides: [
    { condition: 'R3 risk with D2+ decision', override_to: 'approval_required' },
    { condition: 'R4 critical risk', override_to: 'approval_required' },
    { condition: 'Irreversible decision with D2+', override_to: 'approval_required' },
    { condition: 'Personal data involved with D3+ (Loi 25)', override_to: 'approval_required' },
    { condition: 'Cross-agent delegation', override_to: 'approval_required' },
  ],
  escalation_defaults: {
    low_timeout_hours: 24,
    normal_timeout_hours: 4,
    high_timeout_hours: 1,
    critical_timeout_hours: 0.25,
    timeout_action: 'escalate',
  },
};

export function createStore(): SessionStore {
  return {
    agents: new Map(),
    policies: new Map(),
    traces: [],
    matrix: DEFAULT_MATRIX,
  };
}

export function getLastTraceHash(store: SessionStore): string | undefined {
  if (store.traces.length === 0) return undefined;
  const last = store.traces[store.traces.length - 1];
  return last.integrity?.hash;
}
