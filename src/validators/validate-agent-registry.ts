import { validateAgentRegistrySchema } from './schema-loader.js';
import type { ValidationResult } from './validate-trace.js';
export function validateAgentRegistry(data: unknown): ValidationResult {
  const valid = validateAgentRegistrySchema(data);
  if (valid) return { valid: true };
  return { valid: false, errors: validateAgentRegistrySchema.errors?.map((e) => ({ path: e.instancePath || '/', message: e.message ?? 'Unknown validation error' })) };
}
