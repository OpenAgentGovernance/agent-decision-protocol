import { describe, it, expect } from 'vitest';
import { TraceEventBuilder } from '../builders/trace-builder.js';
import { PolicyBuilder } from '../builders/policy-builder.js';
import { AgentRegistryBuilder } from '../builders/agent-registry-builder.js';

describe('TraceEventBuilder', () => {
  it('builds a valid trace event', () => {
    const event = new TraceEventBuilder()
      .agentId('agent-test-001')
      .eventType('decision')
      .decision({
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
      })
      .authorization({
        required: false,
        matrix_result: 'authorized',
      })
      .build();

    expect(event.agent_id).toBe('agent-test-001');
    expect(event.event_type).toBe('decision');
    expect(event.trace_id).toMatch(/^tr_/);
    expect(event.timestamp).toBeTruthy();
    expect(event.decision.classification_code).toBe('D2-R2-partial');
  });

  it('throws when agent_id is missing', () => {
    expect(() =>
      new TraceEventBuilder()
        .eventType('decision')
        .decision({
          type: 'D1',
          risk_level: 'R1',
          reversibility: 'total',
          description: 'Test',
        })
        .authorization({ required: false, matrix_result: 'authorized' })
        .build(),
    ).toThrow('agent_id is required');
  });

  it('auto-generates trace_id and timestamp', () => {
    const event = new TraceEventBuilder()
      .agentId('agent-test-001')
      .eventType('decision')
      .decision({
        type: 'D1',
        risk_level: 'R1',
        reversibility: 'total',
        description: 'Test',
      })
      .authorization({ required: false, matrix_result: 'authorized' })
      .build();

    expect(event.trace_id).toMatch(/^tr_[0-9]{8}_[0-9]{6}_[a-f0-9]{4}$/);
    expect(new Date(event.timestamp).getTime()).not.toBeNaN();
  });
});

describe('PolicyBuilder', () => {
  it('builds a valid policy', () => {
    const policy = new PolicyBuilder()
      .policyId('POL-COM-001')
      .name('External Communication Control')
      .severity('high')
      .requirement('human_approval')
      .forActionType('external_communication')
      .build();

    expect(policy.policy_id).toBe('POL-COM-001');
    expect(policy.rule.requirement).toBe('human_approval');
    expect(policy.active).toBe(true);
  });

  it('throws when policy_id is missing', () => {
    expect(() =>
      new PolicyBuilder().name('Test').severity('low').requirement('block').build(),
    ).toThrow('policy_id is required');
  });
});

describe('AgentRegistryBuilder', () => {
  it('builds a valid agent registry entry', () => {
    const entry = new AgentRegistryBuilder()
      .agentId('agent-test-001')
      .name('Test Agent')
      .description('A test agent')
      .autonomyLevel('A3')
      .owner({ email: 'test@example.com', name: 'Test User' })
      .build();

    expect(entry.agent_id).toBe('agent-test-001');
    expect(entry.autonomy.level).toBe('A3');
    expect(entry.status).toBe('draft');
    expect(entry.created_at).toBeTruthy();
  });

  it('throws when owner is missing', () => {
    expect(() =>
      new AgentRegistryBuilder()
        .agentId('agent-test-001')
        .name('Test')
        .description('Test')
        .autonomyLevel('A1')
        .build(),
    ).toThrow('owner is required');
  });
});
