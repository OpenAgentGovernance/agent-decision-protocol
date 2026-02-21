import type { SessionStore } from '../store.js';

export function readRegistry(store: SessionStore) {
  const agents = Array.from(store.agents.values()).map(a => ({
    agent_id: a.agent_id,
    name: a.name,
    autonomy_level: a.autonomy.level,
    status: a.status,
    owner: a.owner.name,
    created_at: a.created_at,
  }));

  return {
    contents: [{
      uri: 'adp://registry',
      mimeType: 'application/json',
      text: JSON.stringify({ agents, total: agents.length }, null, 2),
    }],
  };
}
