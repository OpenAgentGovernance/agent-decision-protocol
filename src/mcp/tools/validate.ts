import { validateTrace, validatePolicy, validateAgentRegistry, validateAuthorizationMatrix } from '../../index.js';
import type { z } from 'zod';
import type { ValidateInputSchema } from '../types.js';

type ValidateInput = z.infer<typeof ValidateInputSchema>;

const VALIDATORS = {
  trace: validateTrace,
  policy: validatePolicy,
  agent_registry: validateAgentRegistry,
  authorization_matrix: validateAuthorizationMatrix,
} as const;

export function handleValidate(input: ValidateInput) {
  const validator = VALIDATORS[input.schema_type];
  try {
    const result = validator(input.data);
    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          valid: result.valid,
          schema_type: input.schema_type,
          errors: result.errors ?? [],
          message: result.valid
            ? `Document is valid against the ${input.schema_type} schema.`
            : `Document has ${result.errors?.length ?? 0} validation error(s).`,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Validation error: ${(error as Error).message}` }],
    };
  }
}
