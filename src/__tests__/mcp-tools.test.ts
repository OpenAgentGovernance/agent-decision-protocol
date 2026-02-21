import { describe, it, expect, beforeEach } from 'vitest';
import { createStore, type SessionStore } from '../mcp/store.js';
import { handleClassify } from '../mcp/tools/classify.js';
import { handleAuthorize } from '../mcp/tools/authorize.js';
import { handleEvaluatePolicy } from '../mcp/tools/evaluate-policy.js';
import { handleLogTrace } from '../mcp/tools/log-trace.js';
import { handleValidate } from '../mcp/tools/validate.js';
import { handleRegisterAgent } from '../mcp/tools/register-agent.js';
import { handleAddPolicy } from '../mcp/tools/add-policy.js';
import { handleVerifyChain } from '../mcp/tools/verify-chain.js';

function parseResult(result: { content: Array<{ text: string }> }) {
  return JSON.parse(result.content[0].text);
}

describe('MCP Tool Handlers', () => {
  let store: SessionStore;
  beforeEach(() => { store = createStore(); });

  // --- adp_classify ---

  describe('handleClassify', () => {
    it('returns classification code for valid input', () => {
      const result = handleClassify({ decision_type: 'D2', risk_level: 'R2', reversibility: 'partial' });
      const data = parseResult(result);
      expect(data.classification_code).toBe('D2-R2-partial');
      expect(data.description).toContain('Tactical');
      expect(data.description).toContain('Moderate');
    });

    it('handles all decision types', () => {
      for (const dt of ['D1', 'D2', 'D3', 'D4'] as const) {
        const result = handleClassify({ decision_type: dt, risk_level: 'R1', reversibility: 'total' });
        const data = parseResult(result);
        expect(data.classification_code).toBe(`${dt}-R1-total`);
      }
    });
  });

  // --- adp_authorize ---

  describe('handleAuthorize', () => {
    it('returns authorized for A3 x D1', () => {
      const result = handleAuthorize({ autonomy_level: 'A3', decision_type: 'D1' });
      const data = parseResult(result);
      expect(data.result).toBe('authorized');
      expect(data.override_applied).toBe(false);
    });

    it('returns prohibited for A1 x D3', () => {
      const result = handleAuthorize({ autonomy_level: 'A1', decision_type: 'D3' });
      const data = parseResult(result);
      expect(data.result).toBe('prohibited');
    });

    it('applies R4 risk override', () => {
      const result = handleAuthorize({
        autonomy_level: 'A5', decision_type: 'D1', risk_level: 'R4',
      });
      const data = parseResult(result);
      expect(data.result).toBe('approval_required');
      expect(data.override_applied).toBe(true);
      expect(data.override_reasons).toContain('R4 critical risk');
    });

    it('applies personal data override for D3+', () => {
      const result = handleAuthorize({
        autonomy_level: 'A4', decision_type: 'D3', personal_data_involved: true,
      });
      const data = parseResult(result);
      expect(data.result).toBe('approval_required');
      expect(data.override_applied).toBe(true);
    });

    it('applies cross-agent delegation override', () => {
      const result = handleAuthorize({
        autonomy_level: 'A5', decision_type: 'D1', cross_agent_delegation: true,
      });
      const data = parseResult(result);
      expect(data.result).toBe('approval_required');
    });
  });

  // --- adp_log_trace ---

  describe('handleLogTrace', () => {
    const baseInput = {
      agent_id: 'agent-test-001',
      event_type: 'decision' as const,
      decision_type: 'D1' as const,
      risk_level: 'R1' as const,
      reversibility: 'total' as const,
      description: 'Test decision',
      authorization_required: false,
      matrix_result: 'authorized',
    };

    it('logs a trace and returns trace_id', () => {
      const result = handleLogTrace(baseInput, store);
      const data = parseResult(result);
      expect(data.trace_id).toMatch(/^tr_/);
      expect(data.chain_position).toBe(1);
      expect(data.classification_code).toBe('D1-R1-total');
      expect(store.traces).toHaveLength(1);
    });

    it('chains hash to previous event', () => {
      handleLogTrace(baseInput, store);
      handleLogTrace({ ...baseInput, description: 'Second decision' }, store);

      expect(store.traces).toHaveLength(2);
      expect(store.traces[1].integrity?.previous_hash).toBe(store.traces[0].integrity?.hash);
    });

    it('includes outcome when provided', () => {
      const result = handleLogTrace({
        ...baseInput,
        outcome_status: 'executed',
        outcome_effects: ['vendor_b_selected'],
      }, store);
      expect(store.traces[0].outcome?.status).toBe('executed');
      expect(store.traces[0].outcome?.effects).toEqual(['vendor_b_selected']);
    });
  });

  // --- adp_register_agent ---

  describe('handleRegisterAgent', () => {
    const agentInput = {
      agent_id: 'agent-test-001',
      name: 'Test Agent',
      description: 'A test agent',
      autonomy_level: 'A3' as const,
      owner_name: 'Test User',
      owner_email: 'test@example.com',
    };

    it('registers agent successfully', () => {
      const result = handleRegisterAgent(agentInput, store);
      const data = parseResult(result);
      expect(data.agent_id).toBe('agent-test-001');
      expect(data.autonomy_level).toBe('A3');
      expect(data.status).toBe('draft');
      expect(store.agents.size).toBe(1);
    });

    it('rejects duplicate agent_id', () => {
      handleRegisterAgent(agentInput, store);
      const result = handleRegisterAgent(agentInput, store);
      expect(result.isError).toBe(true);
      expect(store.agents.size).toBe(1);
    });

    it('sets custom status and version', () => {
      handleRegisterAgent({ ...agentInput, status: 'active', version: '1.0.0' }, store);
      const agent = store.agents.get('agent-test-001')!;
      expect(agent.status).toBe('active');
      expect(agent.version).toBe('1.0.0');
    });
  });

  // --- adp_add_policy ---

  describe('handleAddPolicy', () => {
    const policyInput = {
      policy_id: 'POL-COM-001',
      name: 'Communication Control',
      severity: 'high' as const,
      requirement: 'human_approval' as const,
      action_type: 'external_communication',
    };

    it('adds policy successfully', () => {
      const result = handleAddPolicy(policyInput, store);
      const data = parseResult(result);
      expect(data.policy_id).toBe('POL-COM-001');
      expect(data.requirement).toBe('human_approval');
      expect(store.policies.size).toBe(1);
    });

    it('rejects duplicate policy_id', () => {
      handleAddPolicy(policyInput, store);
      const result = handleAddPolicy(policyInput, store);
      expect(result.isError).toBe(true);
      expect(store.policies.size).toBe(1);
    });

    it('sets agent_ids condition', () => {
      handleAddPolicy({ ...policyInput, agent_ids: ['agent-billing-001'] }, store);
      const policy = store.policies.get('POL-COM-001')!;
      expect(policy.rule.condition.agent_ids).toEqual(['agent-billing-001']);
    });
  });

  // --- adp_evaluate_policy ---

  describe('handleEvaluatePolicy', () => {
    it('returns null requirement when no policies exist', () => {
      const result = handleEvaluatePolicy({ decision_type: 'D2' }, store);
      const data = parseResult(result);
      expect(data.requirement).toBeNull();
    });

    it('matches policy by action_type', () => {
      handleAddPolicy({
        policy_id: 'POL-COM-001', name: 'Comm Control',
        severity: 'high', requirement: 'human_approval',
        action_type: 'external_communication',
      }, store);

      const result = handleEvaluatePolicy({
        action_type: 'external_communication',
      }, store);
      const data = parseResult(result);
      expect(data.requirement).toBe('human_approval');
      expect(data.matched_policies).toHaveLength(1);
    });

    it('returns most restrictive requirement', () => {
      handleAddPolicy({
        policy_id: 'POL-COM-001', name: 'Comm Notify',
        severity: 'low', requirement: 'notify_owner',
        action_type: 'external_communication',
      }, store);
      handleAddPolicy({
        policy_id: 'POL-COM-002', name: 'Comm Block',
        severity: 'critical', requirement: 'block',
        action_type: 'external_communication',
      }, store);

      const result = handleEvaluatePolicy({
        action_type: 'external_communication',
      }, store);
      const data = parseResult(result);
      expect(data.requirement).toBe('block');
    });
  });

  // --- adp_verify_chain ---

  describe('handleVerifyChain', () => {
    const baseTrace = {
      agent_id: 'agent-test-001',
      event_type: 'decision' as const,
      decision_type: 'D1' as const,
      risk_level: 'R1' as const,
      reversibility: 'total' as const,
      description: 'Test',
      authorization_required: false,
      matrix_result: 'authorized',
    };

    it('returns valid for empty chain', () => {
      const result = handleVerifyChain({}, store);
      const data = parseResult(result);
      expect(data.valid).toBe(true);
      expect(data.chain_length).toBe(0);
    });

    it('validates intact chain', () => {
      handleLogTrace(baseTrace, store);
      handleLogTrace({ ...baseTrace, description: 'Second' }, store);
      handleLogTrace({ ...baseTrace, description: 'Third' }, store);

      const result = handleVerifyChain({}, store);
      const data = parseResult(result);
      expect(data.valid).toBe(true);
      expect(data.chain_length).toBe(3);
    });

    it('detects tampered chain', () => {
      handleLogTrace(baseTrace, store);
      handleLogTrace({ ...baseTrace, description: 'Second' }, store);

      store.traces[0].decision.description = 'TAMPERED';

      const result = handleVerifyChain({}, store);
      const data = parseResult(result);
      expect(data.valid).toBe(false);
    });
  });

  // --- adp_validate ---

  describe('handleValidate', () => {
    it('returns errors for invalid document', () => {
      const result = handleValidate({ schema_type: 'trace', data: { invalid: true } });
      const data = parseResult(result);
      expect(data.valid).toBe(false);
      expect(data.errors.length).toBeGreaterThan(0);
    });

    it('returns valid for correct trace structure', () => {
      handleLogTrace({
        agent_id: 'agent-test-001', event_type: 'decision',
        decision_type: 'D2', risk_level: 'R2', reversibility: 'partial',
        description: 'Test', authorization_required: false, matrix_result: 'authorized',
        outcome_status: 'executed',
      }, store);

      const traceData = { ...store.traces[0] };
      const result = handleValidate({ schema_type: 'trace', data: traceData as unknown as Record<string, unknown> });
      const data = parseResult(result);
      expect(data.valid).toBe(true);
    });
  });
});
