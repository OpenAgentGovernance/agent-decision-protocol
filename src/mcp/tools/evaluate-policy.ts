import { evaluatePolicy } from '../../index.js';
import type { z } from 'zod';
import type { EvaluatePolicyInputSchema } from '../types.js';
import type { SessionStore } from '../store.js';

type EvaluatePolicyInput = z.infer<typeof EvaluatePolicyInputSchema>;

export function handleEvaluatePolicy(input: EvaluatePolicyInput, store: SessionStore) {
  const policies = Array.from(store.policies.values());

  if (policies.length === 0) {
    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          requirement: null,
          matched_policies: [],
          message: 'No policies registered. Use adp_add_policy to add governance policies first.',
        }, null, 2),
      }],
    };
  }

  try {
    const context = {
      agentId: input.agent_id,
      autonomyLevel: input.autonomy_level,
      decisionType: input.decision_type,
      riskLevel: input.risk_level,
      actionType: input.action_type,
      dataCategories: input.data_categories,
      targets: input.targets,
    };

    const result = evaluatePolicy(context, policies);
    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          requirement: result.requirement,
          matched_policies: result.matchedPolicies.map(p => ({
            policy_id: p.policy_id,
            name: p.name,
            severity: p.severity,
            requirement: p.rule.requirement,
          })),
          total_policies_evaluated: policies.length,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Policy evaluation error: ${(error as Error).message}` }],
    };
  }
}
