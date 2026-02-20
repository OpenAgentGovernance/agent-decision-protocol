import { randomBytes } from 'node:crypto';
import { TRACE_ID_PATTERN } from '../types/common.js';

export function generateTraceId(date?: Date): string {
  const d = date ?? new Date();
  const year = d.getUTCFullYear().toString();
  const month = (d.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = d.getUTCDate().toString().padStart(2, '0');
  const hours = d.getUTCHours().toString().padStart(2, '0');
  const minutes = d.getUTCMinutes().toString().padStart(2, '0');
  const seconds = d.getUTCSeconds().toString().padStart(2, '0');
  const hex = randomBytes(2).toString('hex');
  return `tr_${year}${month}${day}_${hours}${minutes}${seconds}_${hex}`;
}

export function isValidTraceId(id: string): boolean {
  return TRACE_ID_PATTERN.test(id);
}
