import { validateAuthMatrixSchema } from './schema-loader.js';
import type { ValidationResult } from './validate-trace.js';
export function validateAuthorizationMatrix(data: unknown): ValidationResult {
  const valid = validateAuthMatrixSchema(data);
  if (valid) return { valid: true };
  return { valid: false, errors: validateAuthMatrixSchema.errors?.map((e) => ({ path: e.instancePath || '/', message: e.message ?? 'Unknown validation error' })) };
}
