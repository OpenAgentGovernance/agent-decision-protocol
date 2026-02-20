import { describe, it, expect } from 'vitest';
import { hashTrace, buildIntegrity, verifyChain } from '../core/hash.js';
import type { TraceEvent } from '../types/trace.js';

const makeEvent = (overrides?: Partial<TraceEvent>): Omit<TraceEvent, 'integrity'> => ({
  trace_id: 'tr_20260220_143052_a7b3',
  event_type: 'decision',
  agent_id: 'agent-test-001',
  timestamp: '2026-02-20T14:30:52Z',
  decision: {
    type: 'D2',
    risk_level: 'R2',
    reversibility: 'partial',
    description: 'Test decision',
  },
  authorization: {
    required: false,
    matrix_result: 'authorized',
  },
  ...overrides,
});

describe('hashTrace', () => {
  it('produces deterministic output', () => {
    const event = makeEvent();
    const hash1 = hashTrace(event);
    const hash2 = hashTrace(event);
    expect(hash1).toBe(hash2);
  });

  it('produces different hashes for different events', () => {
    const event1 = makeEvent();
    const event2 = makeEvent({ agent_id: 'agent-test-002' });
    expect(hashTrace(event1)).not.toBe(hashTrace(event2));
  });

  it('produces a 64-char hex string (SHA-256)', () => {
    const hash = hashTrace(makeEvent());
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe('buildIntegrity', () => {
  it('creates integrity with hash and default previous_hash', () => {
    const integrity = buildIntegrity(makeEvent());
    expect(integrity.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(integrity.previous_hash).toBe('0'.repeat(64));
    expect(integrity.algorithm).toBe('SHA-256');
  });

  it('uses provided previous_hash', () => {
    const prevHash = 'a'.repeat(64);
    const integrity = buildIntegrity(makeEvent(), prevHash);
    expect(integrity.previous_hash).toBe(prevHash);
  });
});

describe('verifyChain', () => {
  it('verifies a valid chain', () => {
    const event1Data = makeEvent();
    const integrity1 = buildIntegrity(event1Data);
    const event1: TraceEvent = { ...event1Data, integrity: integrity1 };

    const event2Data = makeEvent({
      trace_id: 'tr_20260220_143053_b8c4',
      timestamp: '2026-02-20T14:30:53Z',
    });
    const integrity2 = buildIntegrity(event2Data, integrity1.hash);
    const event2: TraceEvent = { ...event2Data, integrity: integrity2 };

    expect(verifyChain([event1, event2])).toBe(true);
  });

  it('fails on tampered chain', () => {
    const event1Data = makeEvent();
    const integrity1 = buildIntegrity(event1Data);
    const event1: TraceEvent = { ...event1Data, integrity: integrity1 };

    const event2Data = makeEvent({
      trace_id: 'tr_20260220_143053_b8c4',
    });
    const integrity2 = buildIntegrity(event2Data, 'wrong_hash');
    const event2: TraceEvent = { ...event2Data, integrity: integrity2 };

    expect(verifyChain([event1, event2])).toBe(false);
  });

  it('returns true for empty array', () => {
    expect(verifyChain([])).toBe(true);
  });
});
