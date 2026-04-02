import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Conversation } from '@/types/conversation';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;

  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  removeConversation: (id: string) => void;
  setActiveConversation: (id: string | null) => void;
  getConversation: (id: string) => Conversation | undefined;
  getConversationsByAgent: (agentId: string) => Conversation[];
  togglePin: (id: string) => void;
  archiveConversation: (id: string) => void;
  getOrCreateConversation: (agentId: string) => Conversation;
}

export const useConversationStore = create<ConversationState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,

      setConversations: (conversations) => set({ conversations }),

      addConversation: (conversation) => set((s) => ({
        conversations: [conversation, ...s.conversations],
      })),

      updateConversation: (id, updates) => set((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),

      removeConversation: (id) => set((s) => ({
        conversations: s.conversations.filter((c) => c.id !== id),
        activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
      })),

      setActiveConversation: (id) => set({ activeConversationId: id }),

      getConversation: (id) => get().conversations.find((c) => c.id === id),

      getConversationsByAgent: (agentId) =>
        get().conversations.filter((c) => c.agentId === agentId && !c.archived),

      togglePin: (id) => set((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === id ? { ...c, pinned: !c.pinned } : c
        ),
      })),

      archiveConversation: (id) => set((s) => ({
        conversations: s.conversations.map((c) =>
          c.id === id ? { ...c, archived: true } : c
        ),
        activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
      })),

      getOrCreateConversation: (agentId) => {
        const existing = get().conversations.find(
          (c) => c.agentId === agentId && !c.archived
        );
        if (existing) return existing;

        const newConv: Conversation = {
          id: `conv-${agentId}-${Date.now()}`,
          agentId,
          createdAt: new Date(),
          updatedAt: new Date(),
          messageCount: 0,
          pinned: false,
          archived: false,
        };
        get().addConversation(newConv);
        return newConv;
      },
    }),
    {
      name: 'nexus-conversations',
      version: 1,
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
      }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<ConversationState>;
      },
    }
  )
);
