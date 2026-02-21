import { PolicyBuilder } from '../../index.js';
import type { z } from 'zod';
import type { AddPolicyInputSchema } from '../types.js';
import type { SessionStore } from '../store.js';

type AddPolicyInput = z.infer<typeof AddPolicyInputSchema>;

export function handleAddPolicy(input: AddPolicyInput, store: SessionStore) {
  if (store.policies.has(input.policy_id)) {
    return {
      isError: true,
      content: [{
        type: 'text' as const,
        text: `Policy '${input.policy_id}' already exists. Use a unique policy_id.`,
      }],
    };
  }

  try {
    const builder = new PolicyBuilder()
      .policyId(input.policy_id)
      .name(input.name)
      .severity(input.severity)
      .requirement(input.requirement);

    if (input.description) builder.description(input.description);
    if (input.category) builder.category(input.category);
    if (input.action_type) builder.forActionType(input.action_type);
    if (input.targets) builder.forTargets(input.targets);
    if (input.decision_types) builder.forDecisionTypes(input.decision_types);
    if (input.risk_levels) builder.forRiskLevels(input.risk_levels);
    if (input.escalation_to) builder.escalateTo(input.escalation_to);
    if (input.active !== undefined) builder.active(input.active);

    const policy = builder.build();

    if (input.agent_ids) {
      policy.rule.condition.agent_ids = input.agent_ids;
    }

    store.policies.set(input.policy_id, policy);

    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          policy_id: policy.policy_id,
          name: policy.name,
          severity: policy.severity,
          requirement: policy.rule.requirement,
          active: policy.active,
          total_policies: store.policies.size,
          message: `Policy '${policy.name}' added successfully.`,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Policy creation error: ${(error as Error).message}` }],
    };
  }
}
