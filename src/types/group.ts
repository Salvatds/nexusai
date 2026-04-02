export interface AgentGroup {
  id: string;
  name: string;
  avatar: string;
  agentIds: string[];
  createdAt: Date;
  lastMessageAt?: Date;
}
