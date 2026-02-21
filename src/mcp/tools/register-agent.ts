import { AgentRegistryBuilder } from '../../index.js';
import type { z } from 'zod';
import type { RegisterAgentInputSchema } from '../types.js';
import type { SessionStore } from '../store.js';

type RegisterAgentInput = z.infer<typeof RegisterAgentInputSchema>;

export function handleRegisterAgent(input: RegisterAgentInput, store: SessionStore) {
  if (store.agents.has(input.agent_id)) {
    return {
      isError: true,
      content: [{
        type: 'text' as const,
        text: `Agent '${input.agent_id}' is already registered. Use a unique agent_id.`,
      }],
    };
  }

  try {
    const builder = new AgentRegistryBuilder()
      .agentId(input.agent_id)
      .name(input.name)
      .description(input.description)
      .autonomyLevel(input.autonomy_level)
      .owner({ name: input.owner_name, email: input.owner_email });

    if (input.status) builder.status(input.status);
    if (input.version) builder.version(input.version);

    if (input.allowed_decisions || input.max_risk_level) {
      builder.autonomy({
        level: input.autonomy_level,
        allowed_decisions: input.allowed_decisions,
        max_risk_level: input.max_risk_level,
      });
    }

    const entry = builder.build();

    if (input.tools) {
      entry.capabilities = { tools: input.tools };
    }

    store.agents.set(input.agent_id, entry);

    return {
      content: [{
        type: 'text' as const,
        text: JSON.stringify({
          agent_id: entry.agent_id,
          name: entry.name,
          autonomy_level: entry.autonomy.level,
          status: entry.status,
          created_at: entry.created_at,
          total_agents: store.agents.size,
          message: `Agent '${entry.name}' registered successfully.`,
        }, null, 2),
      }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: `Agent registration error: ${(error as Error).message}` }],
    };
  }
}
