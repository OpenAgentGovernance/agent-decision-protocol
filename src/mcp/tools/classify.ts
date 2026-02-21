import { classify } from '../../index.js';
import type { z } from 'zod';
import type { ClassifyInputSchema } from '../types.js';

type ClassifyInput = z.infer<typeof ClassifyInputSchema>;

const DT_NAMES: Record<string, string> = {
  D1: 'Operational', D2: 'Tactical', D3: 'Strategic', D4: 'Self-Modification',
};
const RL_NAMES: Record<string, string> = {
  R1: 'Negligible', R2: 'Moderate', R3: 'Significant', R4: 'Critical',
};

export function handleClassify(input: ClassifyInput) {
  const { decision_type, risk_level, reversibility } = input;
  try {
    const code = classify(decision_type, risk_level, reversibility);
    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          classification_code: code,
          decision_type,
          risk_level,
          reversibility,
          description: `${DT_NAMES[decision_type]} decision, ${RL_NAMES[risk_level]} risk, ${reversibility} reversibility`,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Classification error: ${(error as Error).message}` }],
    };
  }
}
