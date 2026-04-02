export interface Conversation {
  id: string;
  agentId: string;
  title?: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  messageCount: number;
  pinned: boolean;
  archived: boolean;
}

export interface ConversationMeta {
  id: string;
  agentId: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount: number;
}
