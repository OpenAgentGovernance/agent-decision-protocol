import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..', '..');
const SCHEMAS_DIR = join(ROOT, 'docs', 'specs', 'schemas');
const EXAMPLES_DIR = join(ROOT, 'examples');

function loadJson(path: string): Record<string, unknown> {
  return JSON.parse(readFileSync(path, 'utf-8')) as Record<string, unknown>;
}

// Schema name mapping from $schema references
const SCHEMA_MAP: Record<string, string> = {
  'trace-format.schema.json': 'trace-format.schema.json',
  'policy-schema.schema.json': 'policy-schema.schema.json',
  'agent-registry.schema.json': 'agent-registry.schema.json',
  'authorization-matrix.schema.json': 'authorization-matrix.schema.json',
};

// Setup Ajv
const ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false });
addFormats(ajv);

// Load and register common schema
const commonSchema = loadJson(join(SCHEMAS_DIR, 'common.schema.json'));
ajv.addSchema(commonSchema, 'common.schema.json');

// Compile all schemas
const compiledSchemas: Record<string, ReturnType<typeof ajv.compile>> = {};
for (const [key, file] of Object.entries(SCHEMA_MAP)) {
  const schema = loadJson(join(SCHEMAS_DIR, file));
  compiledSchemas[key] = ajv.compile(schema);
}

// Validate all examples
let hasErrors = false;
const exampleFiles = readdirSync(EXAMPLES_DIR).filter((f) => f.endsWith('.json'));

for (const file of exampleFiles) {
  const filePath = join(EXAMPLES_DIR, file);
  const data = loadJson(filePath);

  // Extract schema reference
  const schemaRef = data['$schema'] as string | undefined;
  if (!schemaRef) {
    console.log(`⚠️  ${file}: No $schema reference, skipping`);
    continue;
  }

  // Find matching schema
  const schemaName = Object.keys(SCHEMA_MAP).find((key) => schemaRef.includes(key));
  if (!schemaName) {
    console.log(`⚠️  ${file}: Unknown schema reference "${schemaRef}", skipping`);
    continue;
  }

  const validate = compiledSchemas[schemaName];
  const valid = validate(data);

  if (valid) {
    console.log(`✅ ${file} — valid against ${schemaName}`);
  } else {
    hasErrors = true;
    console.log(`❌ ${file} — INVALID against ${schemaName}`);
    for (const error of validate.errors ?? []) {
      console.log(`   ${error.instancePath || '/'}: ${error.message}`);
    }
  }
}

if (hasErrors) {
  console.log('\n❌ Validation failed');
  process.exit(1);
} else {
  console.log('\n✅ All examples valid');
}
