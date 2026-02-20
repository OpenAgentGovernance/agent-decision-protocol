import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMAS_DIR = join(__dirname, '..', '..', 'docs', 'specs', 'schemas');

function loadSchema(name: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(SCHEMAS_DIR, name), 'utf-8')) as Record<string, unknown>;
}

const ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false });
addFormats(ajv);

const commonSchema = loadSchema('common.schema.json');
ajv.addSchema(commonSchema, 'common.schema.json');

export const validateTraceSchema = ajv.compile(loadSchema('trace-format.schema.json'));
export const validatePolicySchema = ajv.compile(loadSchema('policy-schema.schema.json'));
export const validateAgentRegistrySchema = ajv.compile(loadSchema('agent-registry.schema.json'));
export const validateAuthMatrixSchema = ajv.compile(loadSchema('authorization-matrix.schema.json'));
