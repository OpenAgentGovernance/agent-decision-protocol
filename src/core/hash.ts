import { createHash } from 'node:crypto';
import type { TraceEvent, Integrity } from '../types/trace.js';

/** Current canonicalization/hashing algorithm version (spec 03, "Canonicalization and Hash Versioning"). */
export const HASH_VERSION = 2;

/**
 * Canonical JSON per spec 03 (hash_version 2): keys sorted at every nesting
 * level, undefined-valued keys omitted, undefined array elements as null,
 * primitives as JSON.stringify, no insignificant whitespace.
 */
export function canonicalJson(value: unknown): string {
  return serialize(value) ?? 'null';
}

function serialize(value: unknown): string | undefined {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'string':
    case 'number':
    case 'boolean':
      return JSON.stringify(value);
    case 'bigint':
      throw new TypeError('Do not know how to serialize a BigInt');
    case 'object': {
      if (Array.isArray(value)) {
        return `[${value.map((element) => serialize(element) ?? 'null').join(',')}]`;
      }
      const members: string[] = [];
      for (const key of Object.keys(value).sort()) {
        const serialized = serialize((value as Record<string, unknown>)[key]);
        if (serialized !== undefined) members.push(`${JSON.stringify(key)}:${serialized}`);
      }
      return `{${members.join(',')}}`;
    }
    default:
      return undefined;
  }
}

export function hashTrace(event: Omit<TraceEvent, 'integrity'>): string {
  const payload = { ...event, hash_version: HASH_VERSION };
  return createHash('sha256').update(canonicalJson(payload), 'utf8').digest('hex');
}

export function buildIntegrity(event: Omit<TraceEvent, 'integrity'>, previousHash?: string): Integrity {
  return {
    hash: hashTrace(event),
    previous_hash: previousHash ?? '0'.repeat(64),
    algorithm: 'SHA-256',
    hash_version: HASH_VERSION,
  };
}

/**
 * Verifies per event according to its hash_version (spec 03, "Verification rules"):
 * v1 (or absent, i.e. pre-versioning events) — chain linkage only, hashes are
 * not recomputable; v2 — full content recomputation; unknown versions fail closed.
 * Chain linkage is checked for all versions, including across version boundaries.
 */
export function verifyChain(events: TraceEvent[]): boolean {
  for (let i = 0; i < events.length; i++) {
    const { integrity, ...rest } = events[i];
    if (!integrity?.hash) return false;
    const version = integrity.hash_version ?? 1;
    if (version === 2) {
      if (hashTrace(rest) !== integrity.hash) return false;
    } else if (version !== 1) {
      return false;
    }
    if (i > 0 && integrity.previous_hash !== events[i - 1].integrity?.hash) return false;
  }
  return true;
}
