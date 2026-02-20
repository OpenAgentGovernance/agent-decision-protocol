import { type AutonomyLevel, type DecisionType, type RiskLevel, type Reversibility, type MatrixResult } from '../types/common.js';

const DECISION_ORDER: Record<DecisionType, number> = { D1: 1, D2: 2, D3: 3, D4: 4 };
const RESULT_SEVERITY: Record<MatrixResult, number> = { authorized: 0, authorized_post_review: 1, authorized_monitoring: 2, approval_required: 3, prohibited: 4 };

function isAtLeast(dt: DecisionType, threshold: DecisionType): boolean {
  return DECISION_ORDER[dt] >= DECISION_ORDER[threshold];
}

function mostRestrictive(a: MatrixResult, b: MatrixResult): MatrixResult {
  return RESULT_SEVERITY[a] >= RESULT_SEVERITY[b] ? a : b;
}

const BASE_MATRIX: Record<AutonomyLevel, Record<DecisionType, MatrixResult>> = {
  A1: { D1: 'authorized', D2: 'approval_required', D3: 'prohibited', D4: 'prohibited' },
  A2: { D1: 'authorized', D2: 'approval_required', D3: 'prohibited', D4: 'prohibited' },
  A3: { D1: 'authorized', D2: 'authorized', D3: 'approval_required', D4: 'prohibited' },
  A4: { D1: 'authorized', D2: 'authorized', D3: 'authorized_post_review', D4: 'approval_required' },
  A5: { D1: 'authorized', D2: 'authorized', D3: 'authorized_monitoring', D4: 'approval_required' },
};

export interface RiskContext {
  riskLevel?: RiskLevel; reversibility?: Reversibility;
  personalDataInvolved?: boolean; crossAgentDelegation?: boolean;
}

export interface AuthorizationResult {
  result: MatrixResult; baseResult: MatrixResult;
  overrideApplied: boolean; overrideReasons: string[];
}

export function authorize(autonomyLevel: AutonomyLevel, decisionType: DecisionType, riskContext?: RiskContext): AuthorizationResult {
  const baseResult = BASE_MATRIX[autonomyLevel][decisionType];
  const overrideReasons: string[] = [];
  let result = baseResult;

  if (riskContext) {
    if (riskContext.riskLevel === 'R3' && isAtLeast(decisionType, 'D2')) {
      result = mostRestrictive(result, 'approval_required');
      overrideReasons.push('R3 risk with D2+ decision');
    }
    if (riskContext.riskLevel === 'R4') {
      result = mostRestrictive(result, 'approval_required');
      overrideReasons.push('R4 critical risk');
    }
    if (riskContext.reversibility === 'irreversible' && isAtLeast(decisionType, 'D2')) {
      result = mostRestrictive(result, 'approval_required');
      overrideReasons.push('Irreversible decision with D2+');
    }
    if (riskContext.personalDataInvolved && isAtLeast(decisionType, 'D3')) {
      result = mostRestrictive(result, 'approval_required');
      overrideReasons.push('Personal data involved with D3+ (Loi 25)');
    }
    if (riskContext.crossAgentDelegation) {
      result = mostRestrictive(result, 'approval_required');
      overrideReasons.push('Cross-agent delegation');
    }
  }

  return { result, baseResult, overrideApplied: overrideReasons.length > 0, overrideReasons };
}
