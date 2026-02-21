import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SPECS_DIR = join(__dirname, '..', '..', '..', 'docs', 'specs');

const VALID_SPECS: Record<string, string> = {
  'autonomy-taxonomy': '01-autonomy-taxonomy.md',
  'decision-classification': '02-decision-classification.md',
  'trace-format': '03-trace-format.md',
  'authorization-matrix': '04-authorization-matrix.md',
  'policy-schema': '05-policy-schema.md',
  'regulatory-mapping': '06-regulatory-mapping.md',
  'agent-registry': '07-agent-registry.md',
};

export function listSpecs() {
  return Object.keys(VALID_SPECS).map(name => ({
    uri: `adp://specs/${name}`,
    name: `ADP Spec: ${name}`,
    mimeType: 'text/markdown' as const,
  }));
}

export function readSpec(specName: string) {
  const filename = VALID_SPECS[specName];
  if (!filename) {
    throw new Error(
      `Unknown spec '${specName}'. Valid specs: ${Object.keys(VALID_SPECS).join(', ')}`
    );
  }

  const content = readFileSync(join(SPECS_DIR, filename), 'utf-8');
  return {
    contents: [{
      uri: `adp://specs/${specName}`,
      mimeType: 'text/markdown' as const,
      text: content,
    }],
  };
}
