import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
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

  it('produces the same hash when nested keys are inserted in a different order', () => {
    const event1 = makeEvent({
      decision: {
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
        context: { amount: 1200, vendor: { name: 'Acme', id: 'v-1' } },
      },
    });
    const event2 = makeEvent({
      decision: {
        context: { vendor: { id: 'v-1', name: 'Acme' }, amount: 1200 },
        description: 'Test decision',
        reversibility: 'partial',
        risk_level: 'R2',
        type: 'D2',
      },
    });
    expect(hashTrace(event1)).toBe(hashTrace(event2));
  });

  it('matches the canonical v2 payload hashed byte for byte (known answer)', () => {
    const canonical =
      '{"agent_id":"agent-test-001",' +
      '"authorization":{"matrix_result":"authorized","required":false},' +
      '"decision":{"description":"Test decision","reversibility":"partial","risk_level":"R2","type":"D2"},' +
      '"event_type":"decision",' +
      '"hash_version":2,' +
      '"timestamp":"2026-02-20T14:30:52Z",' +
      '"trace_id":"tr_20260220_143052_a7b3"}';
    const expected = createHash('sha256').update(canonical, 'utf8').digest('hex');
    expect(hashTrace(makeEvent())).toBe(expected);
  });

  it('omits object keys whose value is undefined', () => {
    const withUndefined = makeEvent({
      decision: {
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
        context: { note: 'x', extra: undefined },
      },
    });
    const without = makeEvent({
      decision: {
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
        context: { note: 'x' },
      },
    });
    expect(hashTrace(withUndefined)).toBe(hashTrace(without));
  });

  it('serializes undefined array elements as null', () => {
    const withUndefined = makeEvent({
      decision: {
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
        context: { tags: ['a', undefined, 'b'] },
      },
    });
    const withNull = makeEvent({
      decision: {
        type: 'D2',
        risk_level: 'R2',
        reversibility: 'partial',
        description: 'Test decision',
        context: { tags: ['a', null, 'b'] },
      },
    });
    expect(hashTrace(withUndefined)).toBe(hashTrace(withNull));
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

  it('stamps hash_version 2', () => {
    const integrity = buildIntegrity(makeEvent());
    expect(integrity.hash_version).toBe(2);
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

  it('detects tampering of nested content in a v2 event', () => {
    const data = makeEvent();
    const event: TraceEvent = { ...data, integrity: buildIntegrity(data) };
    const tampered: TraceEvent = {
      ...event,
      decision: { ...event.decision, description: 'Altered after hashing' },
    };
    expect(verifyChain([tampered])).toBe(false);
  });

  it('verifies legacy v1 events by chain linkage only', () => {
    const legacyData = makeEvent();
    const legacy: TraceEvent = {
      ...legacyData,
      integrity: {
        hash: 'e3'.repeat(32),
        previous_hash: '0'.repeat(64),
        algorithm: 'SHA-256',
        hash_version: 1,
      },
    };

    const nextData = makeEvent({
      trace_id: 'tr_20260220_143053_b8c4',
      timestamp: '2026-02-20T14:30:53Z',
    });
    const next: TraceEvent = {
      ...nextData,
      integrity: buildIntegrity(nextData, legacy.integrity?.hash),
    };

    expect(verifyChain([legacy, next])).toBe(true);
  });

  it('treats an event without hash_version as legacy v1 (linkage only)', () => {
    const legacyData = makeEvent();
    const legacy: TraceEvent = {
      ...legacyData,
      integrity: {
        hash: 'c4'.repeat(32),
        previous_hash: '0'.repeat(64),
        algorithm: 'SHA-256',
      },
    };
    expect(verifyChain([legacy])).toBe(true);
  });

  it('fails closed on an unknown hash_version', () => {
    const data = makeEvent();
    const integrity = { ...buildIntegrity(data), hash_version: 3 };
    expect(verifyChain([{ ...data, integrity }])).toBe(false);
  });

  it('fails when linkage is broken between legacy v1 events', () => {
    const event1Data = makeEvent();
    const event1: TraceEvent = {
      ...event1Data,
      integrity: {
        hash: 'a1'.repeat(32),
        previous_hash: '0'.repeat(64),
        algorithm: 'SHA-256',
        hash_version: 1,
      },
    };
    const event2Data = makeEvent({ trace_id: 'tr_20260220_143053_b8c4' });
    const event2: TraceEvent = {
      ...event2Data,
      integrity: {
        hash: 'b2'.repeat(32),
        previous_hash: 'f9'.repeat(32),
        algorithm: 'SHA-256',
        hash_version: 1,
      },
    };
    expect(verifyChain([event1, event2])).toBe(false);
  });

  it('fails when an event has no integrity block', () => {
    expect(verifyChain([makeEvent() as TraceEvent])).toBe(false);
  });
});
