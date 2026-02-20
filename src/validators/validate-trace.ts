import { validateTraceSchema } from './schema-loader.js';
export interface ValidationResult { valid: boolean; errors?: Array<{ path: string; message: string }>; }
export function validateTrace(data: unknown): ValidationResult {
  const valid = validateTraceSchema(data);
  if (valid) return { valid: true };
  return { valid: false, errors: validateTraceSchema.errors?.map((e) => ({ path: e.instancePath || '/', message: e.message ?? 'Unknown validation error' })) };
}
