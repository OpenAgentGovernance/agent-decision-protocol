import { verifyChain } from '../../index.js';
import type { z } from 'zod';
import type { VerifyChainInputSchema } from '../types.js';
import type { SessionStore } from '../store.js';

type VerifyChainInput = z.infer<typeof VerifyChainInputSchema>;

export function handleVerifyChain(input: VerifyChainInput, store: SessionStore) {
  try {
    let events = store.traces;

    if (input.trace_ids && input.trace_ids.length > 0) {
      const idSet = new Set(input.trace_ids);
      events = store.traces.filter(e => idSet.has(e.trace_id));
    }

    if (events.length === 0) {
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            valid: true,
            chain_length: 0,
            message: 'No trace events to verify.',
          }, null, 2),
        }],
      };
    }

    const valid = verifyChain(events);

    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          valid,
          chain_length: events.length,
          first_trace_id: events[0].trace_id,
          last_trace_id: events[events.length - 1].trace_id,
          message: valid
            ? `Trace chain of ${events.length} event(s) is intact.`
            : 'INTEGRITY VIOLATION: Trace chain has been tampered with or is broken.',
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Chain verification error: ${(error as Error).message}` }],
    };
  }
}
