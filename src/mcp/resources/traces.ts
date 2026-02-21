import type { SessionStore } from '../store.js';

export function readTraces(store: SessionStore) {
  const recentTraces = store.traces.slice(-100).reverse().map(t => ({
    trace_id: t.trace_id,
    event_type: t.event_type,
    agent_id: t.agent_id,
    timestamp: t.timestamp,
    classification_code: t.decision.classification_code,
    outcome_status: t.outcome?.status,
    integrity_hash: t.integrity?.hash ? t.integrity.hash.substring(0, 16) + '...' : undefined,
  }));

  return {
    contents: [{
      uri: 'adp://traces',
      mimeType: 'application/json',
      text: JSON.stringify({
        traces: recentTraces,
        total_in_session: store.traces.length,
        showing: recentTraces.length,
      }, null, 2),
    }],
  };
}
