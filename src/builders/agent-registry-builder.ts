import type { AgentRegistryEntry, AgentOwner, AgentAutonomy } from '../types/agent-registry.js';
import type { AgentStatus, AutonomyLevel } from '../types/common.js';

export class AgentRegistryBuilder {
  private entry: Partial<AgentRegistryEntry> = { created_at: new Date().toISOString(), status: 'draft' };
  agentId(id: string): this { this.entry.agent_id = id; return this; }
  name(name: string): this { this.entry.name = name; return this; }
  description(desc: string): this { this.entry.description = desc; return this; }
  version(ver: string): this { this.entry.version = ver; return this; }
  status(status: AgentStatus): this { this.entry.status = status; return this; }
  autonomy(config: AgentAutonomy): this { this.entry.autonomy = config; return this; }
  autonomyLevel(level: AutonomyLevel): this {
    if (!this.entry.autonomy) { this.entry.autonomy = { level }; } else { this.entry.autonomy.level = level; }
    return this;
  }
  owner(owner: AgentOwner): this { this.entry.owner = owner; return this; }
  build(): AgentRegistryEntry {
    if (!this.entry.agent_id) throw new Error('agent_id is required');
    if (!this.entry.name) throw new Error('name is required');
    if (!this.entry.description) throw new Error('description is required');
    if (!this.entry.autonomy) throw new Error('autonomy is required');
    if (!this.entry.owner) throw new Error('owner is required');
    return this.entry as AgentRegistryEntry;
  }
}
