import { authorize } from '../../index.js';
import type { RiskContext } from '../../core/authorize.js';
import type { z } from 'zod';
import type { AuthorizeInputSchema } from '../types.js';

type AuthorizeInput = z.infer<typeof AuthorizeInputSchema>;

export function handleAuthorize(input: AuthorizeInput) {
  const { autonomy_level, decision_type, risk_level, reversibility, personal_data_involved, cross_agent_delegation } = input;

  const riskContext: RiskContext | undefined =
    (risk_level || reversibility || personal_data_involved || cross_agent_delegation)
      ? {
          riskLevel: risk_level,
          reversibility,
          personalDataInvolved: personal_data_involved,
          crossAgentDelegation: cross_agent_delegation,
        }
      : undefined;

  try {
    const result = authorize(autonomy_level, decision_type, riskContext);
    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          result: result.result,
          base_result: result.baseResult,
          override_applied: result.overrideApplied,
          override_reasons: result.overrideReasons,
          autonomy_level,
          decision_type,
          risk_context: riskContext ?? null,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Authorization error: ${(error as Error).message}` }],
    };
  }
}
