#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createAdpServer } from './server.js';

async function main() {
  const { server } = createAdpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('ADP Governance MCP Server v0.3.0 started');
}

main().catch((error) => {
  console.error('Fatal error starting ADP MCP server:', error);
  process.exit(1);
});
