import type { TraceEvent, Decision, Authorization, Outcome, Regulatory, Integrity } from '../types/trace.js';
import type { EventType } from '../types/common.js';
import { classify } from '../core/classify.js';
import { generateTraceId } from '../core/trace-id.js';
import { buildIntegrity } from '../core/hash.js';

export class TraceEventBuilder {
  private event: Partial<TraceEvent> = {};
  constructor() { this.event.trace_id = generateTraceId(); this.event.timestamp = new Date().toISOString(); }
  traceId(id: string): this { this.event.trace_id = id; return this; }
  agentId(id: string): this { this.event.agent_id = id; return this; }
  eventType(type: EventType): this { this.event.event_type = type; return this; }
  sessionId(id: string): this { this.event.session_id = id; return this; }
  parentTraceId(id: string): this { this.event.parent_trace_id = id; return this; }
  decision(d: Decision): this { this.event.decision = d; return this; }
  authorization(a: Authorization): this { this.event.authorization = a; return this; }
  outcome(o: Outcome): this { this.event.outcome = o; return this; }
  regulatory(r: Regulatory): this { this.event.regulatory = r; return this; }
  withIntegrity(previousHash?: string): this {
    const { integrity: _, ...rest } = this.event as TraceEvent & { integrity?: Integrity };
    this.event.integrity = buildIntegrity(rest as Omit<TraceEvent, 'integrity'>, previousHash);
    return this;
  }
  build(): TraceEvent {
    if (!this.event.agent_id) throw new Error('agent_id is required');
    if (!this.event.event_type) throw new Error('event_type is required');
    if (!this.event.decision) throw new Error('decision is required');
    if (!this.event.authorization) throw new Error('authorization is required');
    if (this.event.decision && !this.event.decision.classification_code) {
      this.event.decision.classification_code = classify(this.event.decision.type, this.event.decision.risk_level, this.event.decision.reversibility);
    }
    return this.event as TraceEvent;
  }
}
