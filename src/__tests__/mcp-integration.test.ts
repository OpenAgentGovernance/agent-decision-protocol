import { describe, it, expect } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createAdpServer } from '../mcp/server.js';

async function setup() {
  const { server, store } = createAdpServer();
  const client = new Client({ name: 'test-client', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);
  return { client, server, store };
}

function parseToolResult(result: { content?: unknown[] }) {
  const content = result.content as Array<{ type: string; text: string }>;
  return JSON.parse(content[0].text);
}

describe('MCP Server Integration', () => {
  it('lists all 8 tools', async () => {
    const { client } = await setup();
    const result = await client.listTools();
    expect(result.tools).toHaveLength(8);
    const names = result.tools.map(t => t.name);
    expect(names).toContain('adp_classify');
    expect(names).toContain('adp_authorize');
    expect(names).toContain('adp_evaluate_policy');
    expect(names).toContain('adp_log_trace');
    expect(names).toContain('adp_validate');
    expect(names).toContain('adp_register_agent');
    expect(names).toContain('adp_add_policy');
    expect(names).toContain('adp_verify_chain');
  });

  it('lists static resources', async () => {
    const { client } = await setup();
    const result = await client.listResources();
    const uris = result.resources.map(r => r.uri);
    expect(uris).toContain('adp://registry');
    expect(uris).toContain('adp://policies');
    expect(uris).toContain('adp://traces');
    expect(uris).toContain('adp://matrix');
  });

  it('calls adp_classify through MCP', async () => {
    const { client } = await setup();
    const result = await client.callTool({
      name: 'adp_classify',
      arguments: { decision_type: 'D2', risk_level: 'R3', reversibility: 'irreversible' },
    });
    const data = parseToolResult(result);
    expect(data.classification_code).toBe('D2-R3-irreversible');
  });

  it('calls adp_authorize with risk override through MCP', async () => {
    const { client } = await setup();
    const result = await client.callTool({
      name: 'adp_authorize',
      arguments: { autonomy_level: 'A5', decision_type: 'D1', risk_level: 'R4' },
    });
    const data = parseToolResult(result);
    expect(data.result).toBe('approval_required');
    expect(data.override_applied).toBe(true);
  });

  it('reads authorization matrix resource', async () => {
    const { client } = await setup();
    const result = await client.readResource({ uri: 'adp://matrix' });
    const content = result.contents[0] as { text: string };
    const matrix = JSON.parse(content.text);
    expect(matrix.base_matrix.A3.D1).toBe('authorized');
    expect(matrix.risk_overrides).toHaveLength(5);
  });

  it('runs full governance workflow', async () => {
    const { client } = await setup();

    // 1. Register an agent
    const regResult = await client.callTool({
      name: 'adp_register_agent',
      arguments: {
        agent_id: 'agent-billing-001', name: 'Billing Agent',
        description: 'Handles billing reconciliation', autonomy_level: 'A3',
        owner_name: 'Test User', owner_email: 'test@example.com',
      },
    });
    const regData = parseToolResult(regResult);
    expect(regData.agent_id).toBe('agent-billing-001');

    // 2. Add a policy
    const polResult = await client.callTool({
      name: 'adp_add_policy',
      arguments: {
        policy_id: 'POL-FIN-001', name: 'Financial Control',
        severity: 'high', requirement: 'human_approval',
        decision_types: ['D3', 'D4'],
      },
    });
    const polData = parseToolResult(polResult);
    expect(polData.policy_id).toBe('POL-FIN-001');

    // 3. Log a decision trace
    const traceResult = await client.callTool({
      name: 'adp_log_trace',
      arguments: {
        agent_id: 'agent-billing-001', event_type: 'decision',
        decision_type: 'D2', risk_level: 'R2', reversibility: 'partial',
        description: 'Selected vendor B for Q2 supplies',
        authorization_required: false, matrix_result: 'authorized',
        outcome_status: 'executed', outcome_effects: ['vendor_b_selected'],
      },
    });
    const traceData = parseToolResult(traceResult);
    expect(traceData.trace_id).toMatch(/^tr_/);
    expect(traceData.chain_position).toBe(1);

    // 4. Log a second trace (tests hash chain)
    const trace2Result = await client.callTool({
      name: 'adp_log_trace',
      arguments: {
        agent_id: 'agent-billing-001', event_type: 'decision',
        decision_type: 'D1', risk_level: 'R1', reversibility: 'total',
        description: 'Logged invoice amount',
        authorization_required: false, matrix_result: 'authorized',
        outcome_status: 'executed',
      },
    });
    const trace2Data = parseToolResult(trace2Result);
    expect(trace2Data.chain_position).toBe(2);

    // 5. Verify the chain
    const chainResult = await client.callTool({
      name: 'adp_verify_chain',
      arguments: {},
    });
    const chainData = parseToolResult(chainResult);
    expect(chainData.valid).toBe(true);
    expect(chainData.chain_length).toBe(2);

    // 6. Read registry resource
    const registry = await client.readResource({ uri: 'adp://registry' });
    const registryContent = registry.contents[0] as { text: string };
    const registryData = JSON.parse(registryContent.text);
    expect(registryData.total).toBe(1);
    expect(registryData.agents[0].agent_id).toBe('agent-billing-001');

    // 7. Read policies resource
    const policies = await client.readResource({ uri: 'adp://policies' });
    const policiesContent = policies.contents[0] as { text: string };
    const policiesData = JSON.parse(policiesContent.text);
    expect(policiesData.total).toBe(1);

    // 8. Read traces resource
    const traces = await client.readResource({ uri: 'adp://traces' });
    const tracesContent = traces.contents[0] as { text: string };
    const tracesData = JSON.parse(tracesContent.text);
    expect(tracesData.total_in_session).toBe(2);
  });
});
