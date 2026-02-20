import { validatePolicySchema } from './schema-loader.js';
import type { ValidationResult } from './validate-trace.js';
export function validatePolicy(data: unknown): ValidationResult {
  const valid = validatePolicySchema(data);
  if (valid) return { valid: true };
  return { valid: false, errors: validatePolicySchema.errors?.map((e) => ({ path: e.instancePath || '/', message: e.message ?? 'Unknown validation error' })) };
}
