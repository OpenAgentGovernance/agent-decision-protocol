import { describe, it, expect } from 'vitest';
import { classify } from '../core/classify.js';

describe('classify', () => {
  it('generates valid classification code for all 48 combinations', () => {
    const types = ['D1', 'D2', 'D3', 'D4'] as const;
    const risks = ['R1', 'R2', 'R3', 'R4'] as const;
    const reversibilities = ['total', 'partial', 'irreversible'] as const;
    const pattern = /^D[1-4]-R[1-4]-(total|partial|irreversible)$/;

    for (const type of types) {
      for (const risk of risks) {
        for (const rev of reversibilities) {
          const code = classify(type, risk, rev);
          expect(code).toMatch(pattern);
          expect(code).toBe(`${type}-${risk}-${rev}`);
        }
      }
    }
  });

  it('returns correct code for D2-R2-partial', () => {
    expect(classify('D2', 'R2', 'partial')).toBe('D2-R2-partial');
  });

  it('returns correct code for D4-R3-irreversible', () => {
    expect(classify('D4', 'R3', 'irreversible')).toBe('D4-R3-irreversible');
  });

  it('returns correct code for D1-R1-total', () => {
    expect(classify('D1', 'R1', 'total')).toBe('D1-R1-total');
  });
});
