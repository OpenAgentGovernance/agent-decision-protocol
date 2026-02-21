import type { SessionStore } from '../store.js';

export function readPolicies(store: SessionStore) {
  const policies = Array.from(store.policies.values()).map(p => ({
    policy_id: p.policy_id,
    name: p.name,
    category: p.category,
    severity: p.severity,
    requirement: p.rule.requirement,
    active: p.active,
  }));

  return {
    contents: [{
      uri: 'adp://policies',
      mimeType: 'application/json',
      text: JSON.stringify({ policies, total: policies.length }, null, 2),
    }],
  };
}
