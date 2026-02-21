import { TraceEventBuilder, classify } from '../../index.js';
import type { z } from 'zod';
import type { LogTraceInputSchema } from '../types.js';
import type { SessionStore } from '../store.js';
import { getLastTraceHash } from '../store.js';

type LogTraceInput = z.infer<typeof LogTraceInputSchema>;

export function handleLogTrace(input: LogTraceInput, store: SessionStore) {
  try {
    const previousHash = getLastTraceHash(store);
    const classificationCode = classify(input.decision_type, input.risk_level, input.reversibility);

    const builder = new TraceEventBuilder()
      .agentId(input.agent_id)
      .eventType(input.event_type)
      .decision({
        type: input.decision_type,
        risk_level: input.risk_level,
        reversibility: input.reversibility,
        classification_code: classificationCode,
        description: input.description,
        reasoning: input.reasoning,
      })
      .authorization({
        required: input.authorization_required,
        matrix_result: input.matrix_result,
      });

    if (input.session_id) builder.sessionId(input.session_id);
    if (input.parent_trace_id) builder.parentTraceId(input.parent_trace_id);

    if (input.outcome_status) {
      builder.outcome({
        status: input.outcome_status,
        effects: input.outcome_effects,
      });
    }

    builder.withIntegrity(previousHash);

    const event = builder.build();
    store.traces.push(event);

    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          trace_id: event.trace_id,
          timestamp: event.timestamp,
          classification_code: event.decision.classification_code,
          integrity_hash: event.integrity?.hash,
          chain_position: store.traces.length,
          message: 'Trace event logged successfully.',
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Trace logging error: ${(error as Error).message}` }],
    };
  }
}
