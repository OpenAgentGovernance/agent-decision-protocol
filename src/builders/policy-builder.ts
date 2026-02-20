import type { GovernancePolicy, PolicyCondition } from '../types/policy.js';
import type { PolicyCategory, Severity, Requirement } from '../types/common.js';

export class PolicyBuilder {
  private policy: Partial<GovernancePolicy> = { active: true };
  private condition: PolicyCondition = {};
  policyId(id: string): this { this.policy.policy_id = id; return this; }
  name(name: string): this { this.policy.name = name; return this; }
  description(desc: string): this { this.policy.description = desc; return this; }
  category(cat: PolicyCategory): this { this.policy.category = cat; return this; }
  severity(sev: Severity): this { this.policy.severity = sev; return this; }
  requirement(req: Requirement): this {
    if (!this.policy.rule) { this.policy.rule = { condition: this.condition, requirement: req }; }
    else { this.policy.rule.requirement = req; }
    return this;
  }
  forActionType(actionType: string): this { this.condition.action_type = actionType; return this; }
  forTargets(targets: string[]): this { this.condition.targets = targets; return this; }
  forDecisionTypes(types: Array<'D1' | 'D2' | 'D3' | 'D4'>): this { this.condition.decision_types = types; return this; }
  forRiskLevels(levels: Array<'R1' | 'R2' | 'R3' | 'R4'>): this { this.condition.risk_levels = levels; return this; }
  escalateTo(target: string): this {
    if (!this.policy.rule) { this.policy.rule = { condition: this.condition, requirement: 'human_approval' }; }
    this.policy.rule.escalation_to = target;
    return this;
  }
  regulatoryMapping(refs: string[]): this { this.policy.regulatory_mapping = refs; return this; }
  active(isActive: boolean): this { this.policy.active = isActive; return this; }
  build(): GovernancePolicy {
    if (!this.policy.policy_id) throw new Error('policy_id is required');
    if (!this.policy.name) throw new Error('name is required');
    if (!this.policy.severity) throw new Error('severity is required');
    if (!this.policy.rule) throw new Error('rule with requirement is required');
    this.policy.rule.condition = this.condition;
    return this.policy as GovernancePolicy;
  }
}
