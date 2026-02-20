import { describe, it, expect } from 'vitest';
import { generateTraceId, isValidTraceId } from '../core/trace-id.js';

describe('generateTraceId', () => {
  it('generates valid trace IDs', () => {
    const id = generateTraceId();
    expect(isValidTraceId(id)).toBe(true);
  });

  it('matches the expected pattern', () => {
    const id = generateTraceId();
    expect(id).toMatch(/^tr_[0-9]{8}_[0-9]{6}_[a-f0-9]{4}$/);
  });

  it('generates unique IDs', () => {
    // 4-char hex = 65536 possibilities; 100 IDs in same second should be unique
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      ids.add(generateTraceId());
    }
    expect(ids.size).toBe(100);
  });

  it('uses provided date', () => {
    const date = new Date('2026-02-20T14:30:52Z');
    const id = generateTraceId(date);
    expect(id).toMatch(/^tr_20260220_143052_[a-f0-9]{4}$/);
  });
});

describe('isValidTraceId', () => {
  it('accepts valid trace IDs', () => {
    expect(isValidTraceId('tr_20260220_143052_a7b3')).toBe(true);
  });

  it('rejects invalid formats', () => {
    expect(isValidTraceId('invalid')).toBe(false);
    expect(isValidTraceId('tr_2026_14_a7')).toBe(false);
    expect(isValidTraceId('TR_20260220_143052_A7B3')).toBe(false);
  });
});
