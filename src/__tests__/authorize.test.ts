import { describe, it, expect } from 'vitest';
import { authorize } from '../core/authorize.js';

describe('authorize', () => {
  describe('base matrix (no overrides)', () => {
    // A1
    it('A1 × D1 = authorized', () => {
      expect(authorize('A1', 'D1').result).toBe('authorized');
    });
    it('A1 × D2 = approval_required', () => {
      expect(authorize('A1', 'D2').result).toBe('approval_required');
    });
    it('A1 × D3 = prohibited', () => {
      expect(authorize('A1', 'D3').result).toBe('prohibited');
    });
    it('A1 × D4 = prohibited', () => {
      expect(authorize('A1', 'D4').result).toBe('prohibited');
    });

    // A2
    it('A2 × D1 = authorized', () => {
      expect(authorize('A2', 'D1').result).toBe('authorized');
    });
    it('A2 × D2 = approval_required', () => {
      expect(authorize('A2', 'D2').result).toBe('approval_required');
    });
    it('A2 × D3 = prohibited', () => {
      expect(authorize('A2', 'D3').result).toBe('prohibited');
    });

    // A3
    it('A3 × D1 = authorized', () => {
      expect(authorize('A3', 'D1').result).toBe('authorized');
    });
    it('A3 × D2 = authorized', () => {
      expect(authorize('A3', 'D2').result).toBe('authorized');
    });
    it('A3 × D3 = approval_required', () => {
      expect(authorize('A3', 'D3').result).toBe('approval_required');
    });
    it('A3 × D4 = prohibited', () => {
      expect(authorize('A3', 'D4').result).toBe('prohibited');
    });

    // A4
    it('A4 × D1 = authorized', () => {
      expect(authorize('A4', 'D1').result).toBe('authorized');
    });
    it('A4 × D2 = authorized', () => {
      expect(authorize('A4', 'D2').result).toBe('authorized');
    });
    it('A4 × D3 = authorized_post_review', () => {
      expect(authorize('A4', 'D3').result).toBe('authorized_post_review');
    });
    it('A4 × D4 = approval_required', () => {
      expect(authorize('A4', 'D4').result).toBe('approval_required');
    });

    // A5
    it('A5 × D1 = authorized', () => {
      expect(authorize('A5', 'D1').result).toBe('authorized');
    });
    it('A5 × D2 = authorized', () => {
      expect(authorize('A5', 'D2').result).toBe('authorized');
    });
    it('A5 × D3 = authorized_monitoring', () => {
      expect(authorize('A5', 'D3').result).toBe('authorized_monitoring');
    });
    it('A5 × D4 = approval_required', () => {
      expect(authorize('A5', 'D4').result).toBe('approval_required');
    });
  });

  describe('risk overrides', () => {
    it('Rule 1: R3 + D2 → approval_required', () => {
      const result = authorize('A5', 'D2', { riskLevel: 'R3' });
      expect(result.result).toBe('approval_required');
      expect(result.overrideApplied).toBe(true);
    });

    it('Rule 1: R3 + D1 → no override (D1 excluded)', () => {
      const result = authorize('A5', 'D1', { riskLevel: 'R3' });
      expect(result.result).toBe('authorized');
      expect(result.overrideApplied).toBe(false);
    });

    it('Rule 2: R4 + any → approval_required', () => {
      const result = authorize('A5', 'D1', { riskLevel: 'R4' });
      expect(result.result).toBe('approval_required');
      expect(result.overrideApplied).toBe(true);
    });

    it('Rule 3: irreversible + D2 → approval_required', () => {
      const result = authorize('A5', 'D2', { reversibility: 'irreversible' });
      expect(result.result).toBe('approval_required');
      expect(result.overrideApplied).toBe(true);
    });

    it('Rule 3: irreversible + D1 → no override', () => {
      const result = authorize('A5', 'D1', { reversibility: 'irreversible' });
      expect(result.result).toBe('authorized');
      expect(result.overrideApplied).toBe(false);
    });

    it('Rule 4: personal data + D3 → approval_required', () => {
      const result = authorize('A5', 'D3', { personalDataInvolved: true });
      expect(result.result).toBe('approval_required');
      expect(result.overrideApplied).toBe(true);
    });

    it('Rule 5: cross-agent delegation → approval_required', () => {
      const result = authorize('A5', 'D1', { crossAgentDelegation: true });
      expect(result.result).toBe('approval_required');
      expect(result.overrideApplied).toBe(true);
    });

    it('override cannot loosen prohibited to approval_required', () => {
      const result = authorize('A1', 'D3', { riskLevel: 'R4' });
      expect(result.result).toBe('prohibited');
    });

    it('tracks all override reasons', () => {
      const result = authorize('A5', 'D3', {
        riskLevel: 'R4',
        reversibility: 'irreversible',
        personalDataInvolved: true,
      });
      expect(result.overrideReasons.length).toBeGreaterThanOrEqual(3);
    });
  });
});
