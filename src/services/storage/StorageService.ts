import Dexie, { type EntityTable } from 'dexie';
import type { Message } from '@/types/message';
import type { Conversation } from '@/types/conversation';

interface StoredMessage extends Omit<Message, 'timestamp'> {
  timestamp: string;
}

interface StoredConversation extends Omit<Conversation, 'createdAt' | 'updatedAt' | 'lastMessageAt'> {
  createdAt: string;
  updatedAt: string;
  lastMessageAt?: string;
}

class NexusDatabase extends Dexie {
  messages!: EntityTable<StoredMessage, 'id'>;
  conversations!: EntityTable<StoredConversation, 'id'>;

  constructor() {
    super('nexus-ai-db');

    // v1 — original schema
    this.version(1).stores({
      messages: 'id, conversationId, role, timestamp',
      conversations: 'id, agentId, updatedAt',
    });

    // v2 — same indexes, but future-proofs the migration path.
    // Add new .version(N) blocks here when the schema changes.
    this.version(2).stores({
      messages: 'id, conversationId, role, timestamp',
      conversations: 'id, agentId, updatedAt',
    });
  }
}

const db = new NexusDatabase();

export class StorageService {
  // Messages
  static async saveMessages(conversationId: string, messages: Message[]): Promise<void> {
    const stored: StoredMessage[] = messages.map((m) => ({
      ...m,
      timestamp: new Date(m.timestamp).toISOString(),
    }));

    await db.transaction('rw', db.messages, async () => {
      await db.messages.where('conversationId').equals(conversationId).delete();
      await db.messages.bulkPut(stored);
    });
  }

  static async getMessages(conversationId: string): Promise<Message[]> {
    const stored = await db.messages
      .where('conversationId')
      .equals(conversationId)
      .sortBy('timestamp');

    return stored.map((m) => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
  }

  static async deleteMessages(conversationId: string): Promise<void> {
    await db.messages.where('conversationId').equals(conversationId).delete();
  }

  // Conversations
  static async saveConversation(conversation: Conversation): Promise<void> {
    const stored: StoredConversation = {
      ...conversation,
      createdAt: new Date(conversation.createdAt).toISOString(),
      updatedAt: new Date(conversation.updatedAt).toISOString(),
      lastMessageAt: conversation.lastMessageAt
        ? new Date(conversation.lastMessageAt).toISOString()
        : undefined,
    };
    await db.conversations.put(stored);
  }

  static async getConversations(): Promise<Conversation[]> {
    const stored = await db.conversations.orderBy('updatedAt').reverse().toArray();
    return stored.map((c) => ({
      ...c,
      createdAt: new Date(c.createdAt),
      updatedAt: new Date(c.updatedAt),
      lastMessageAt: c.lastMessageAt ? new Date(c.lastMessageAt) : undefined,
    }));
  }

  static async deleteConversation(id: string): Promise<void> {
    await db.transaction('rw', [db.conversations, db.messages], async () => {
      await db.conversations.delete(id);
      await db.messages.where('conversationId').equals(id).delete();
    });
  }

  // Cleanup
  static async clearAll(): Promise<void> {
    await db.transaction('rw', [db.messages, db.conversations], async () => {
      await db.messages.clear();
      await db.conversations.clear();
    });
  }

  static async getDatabaseSize(): Promise<string> {
    const messageCount = await db.messages.count();
    const convCount = await db.conversations.count();
    return `${convCount} conversaciones, ${messageCount} mensajes`;
  }

  // ── Raw export/import for BackupService ──

  static async getAllMessagesRaw(): Promise<StoredMessage[]> {
    return db.messages.toArray();
  }

  static async getAllConversationsRaw(): Promise<StoredConversation[]> {
    return db.conversations.toArray();
  }

  static async restoreMessagesRaw(messages: unknown[]): Promise<void> {
    await db.transaction('rw', db.messages, async () => {
      await db.messages.clear();
      await db.messages.bulkPut(messages as StoredMessage[]);
    });
  }

  static async restoreConversationsRaw(conversations: unknown[]): Promise<void> {
    await db.transaction('rw', db.conversations, async () => {
      await db.conversations.clear();
      await db.conversations.bulkPut(conversations as StoredConversation[]);
    });
  }
}
