import { type DecisionType, type RiskLevel, type Reversibility, CLASSIFICATION_CODE_PATTERN } from '../types/common.js';

export function classify(type: DecisionType, risk: RiskLevel, reversibility: Reversibility): string {
  const code = `${type}-${risk}-${reversibility}`;
  if (!CLASSIFICATION_CODE_PATTERN.test(code)) {
    throw new Error(`Invalid classification components: ${code}`);
  }
  return code;
}
