import type { AutonomyLevel, DecisionType, RiskLevel, Requirement } from '../types/common.js';
import type { GovernancePolicy } from '../types/policy.js';

const REQUIREMENT_SEVERITY: Record<Requirement, number> = {
  rate_limit: 0, notify_owner: 1, log_with_reasoning: 2, enhanced_monitoring: 3,
  human_approval: 4, dual_approval: 5, block: 6,
};

export interface ActionContext {
  agentId?: string; autonomyLevel?: AutonomyLevel; decisionType?: DecisionType;
  riskLevel?: RiskLevel; actionType?: string; dataCategories?: string[]; targets?: string[];
}

export interface PolicyEvaluationResult { requirement: Requirement | null; matchedPolicies: GovernancePolicy[]; }

function matchesCondition(policy: GovernancePolicy, context: ActionContext): boolean {
  const cond = policy.rule.condition;
  if (cond.agent_ids && cond.agent_ids.length > 0 && context.agentId && !cond.agent_ids.includes(context.agentId)) return false;
  if (cond.autonomy_levels && cond.autonomy_levels.length > 0 && context.autonomyLevel && !cond.autonomy_levels.includes(context.autonomyLevel)) return false;
  if (cond.decision_types && cond.decision_types.length > 0 && context.decisionType && !cond.decision_types.includes(context.decisionType)) return false;
  if (cond.risk_levels && cond.risk_levels.length > 0 && context.riskLevel && !cond.risk_levels.includes(context.riskLevel)) return false;
  if (cond.action_type && context.actionType && cond.action_type !== context.actionType) return false;
  if (cond.data_categories && cond.data_categories.length > 0 && context.dataCategories) {
    if (!cond.data_categories.some((dc) => context.dataCategories!.includes(dc))) return false;
  }
  if (cond.targets && cond.targets.length > 0 && context.targets) {
    if (!cond.targets.some((t) => context.targets!.includes(t))) return false;
  }
  return true;
}

export function evaluatePolicy(context: ActionContext, policies: GovernancePolicy[]): PolicyEvaluationResult {
  const matched = policies.filter((p) => p.active && matchesCondition(p, context));
  if (matched.length === 0) return { requirement: null, matchedPolicies: [] };

  let mostRestrictiveReq = matched[0].rule.requirement;
  for (const policy of matched) {
    if (REQUIREMENT_SEVERITY[policy.rule.requirement] > REQUIREMENT_SEVERITY[mostRestrictiveReq]) {
      mostRestrictiveReq = policy.rule.requirement;
    }
  }
  return { requirement: mostRestrictiveReq, matchedPolicies: matched };
}
