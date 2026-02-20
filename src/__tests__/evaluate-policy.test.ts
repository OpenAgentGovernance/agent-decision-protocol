import { describe, it, expect } from 'vitest';
import { evaluatePolicy } from '../core/evaluate-policy.js';
import type { GovernancePolicy } from '../types/policy.js';

const makePolicy = (
  id: string,
  requirement: GovernancePolicy['rule']['requirement'],
  overrides?: Partial<GovernancePolicy>,
): GovernancePolicy => ({
  policy_id: id,
  name: `Policy ${id}`,
  severity: 'high',
  active: true,
  rule: {
    condition: {
      action_type: 'external_communication',
    },
    requirement,
  },
  ...overrides,
});

describe('evaluatePolicy', () => {
  it('returns null when no policies match', () => {
    const result = evaluatePolicy(
      { actionType: 'internal_log' },
      [makePolicy('POL-COM-001', 'human_approval')],
    );
    expect(result.requirement).toBeNull();
    expect(result.matchedPolicies).toHaveLength(0);
  });

  it('returns the requirement of a single matching policy', () => {
    const result = evaluatePolicy(
      { actionType: 'external_communication' },
      [makePolicy('POL-COM-001', 'human_approval')],
    );
    expect(result.requirement).toBe('human_approval');
    expect(result.matchedPolicies).toHaveLength(1);
  });

  it('returns the most restrictive requirement when multiple match', () => {
    const result = evaluatePolicy(
      { actionType: 'external_communication' },
      [
        makePolicy('POL-COM-001', 'log_with_reasoning'),
        makePolicy('POL-COM-002', 'block'),
        makePolicy('POL-COM-003', 'human_approval'),
      ],
    );
    expect(result.requirement).toBe('block');
  });

  it('ignores inactive policies', () => {
    const result = evaluatePolicy(
      { actionType: 'external_communication' },
      [
        makePolicy('POL-COM-001', 'block', { active: false }),
        makePolicy('POL-COM-002', 'log_with_reasoning'),
      ],
    );
    expect(result.requirement).toBe('log_with_reasoning');
  });

  it('conflict resolution: block > dual_approval > human_approval', () => {
    const result = evaluatePolicy(
      { actionType: 'external_communication' },
      [
        makePolicy('P1', 'human_approval'),
        makePolicy('P2', 'dual_approval'),
      ],
    );
    expect(result.requirement).toBe('dual_approval');
  });

  it('matches on decision type', () => {
    const policy = makePolicy('P1', 'human_approval', {
      rule: {
        condition: { decision_types: ['D3', 'D4'] },
        requirement: 'human_approval',
      },
    });
    const result = evaluatePolicy({ decisionType: 'D3' }, [policy]);
    expect(result.requirement).toBe('human_approval');
  });

  it('does not match on non-matching decision type', () => {
    const policy = makePolicy('P1', 'human_approval', {
      rule: {
        condition: { decision_types: ['D3', 'D4'] },
        requirement: 'human_approval',
      },
    });
    const result = evaluatePolicy({ decisionType: 'D1' }, [policy]);
    expect(result.requirement).toBeNull();
  });
});
