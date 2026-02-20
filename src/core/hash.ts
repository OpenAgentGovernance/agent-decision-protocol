import { createHash } from 'node:crypto';
import type { TraceEvent, Integrity } from '../types/trace.js';

export function hashTrace(event: Omit<TraceEvent, 'integrity'>): string {
  const sortedKeys = Object.keys(event).sort();
  const canonical: Record<string, unknown> = {};
  for (const key of sortedKeys) { canonical[key] = (event as Record<string, unknown>)[key]; }
  return createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

export function buildIntegrity(event: Omit<TraceEvent, 'integrity'>, previousHash?: string): Integrity {
  return { hash: hashTrace(event), previous_hash: previousHash ?? '0'.repeat(64), algorithm: 'SHA-256' };
}

export function verifyChain(events: TraceEvent[]): boolean {
  if (events.length === 0) return true;
  for (let i = 0; i < events.length; i++) {
    const { integrity, ...rest } = events[i];
    if (!integrity?.hash) return false;
    if (hashTrace(rest) !== integrity.hash) return false;
    if (i > 0 && integrity.previous_hash !== events[i - 1].integrity?.hash) return false;
  }
  return true;
}
