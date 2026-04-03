import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Message } from '@/types/message';
import { useToastStore } from '@/stores/useToastStore';
import { t } from '@/config/i18n';

const EMPTY_MESSAGES: Message[] = [];
const MAX_MESSAGES_PER_CONVERSATION = 500;

interface MessageState {
  messages: Record<string, Message[]>; // conversationId -> messages
  streamingMessage: Message | null;

  addMessage: (conversationId: string, message: Message) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  removeMessage: (conversationId: string, messageId: string) => void;
  getMessages: (conversationId: string) => Message[];
  setStreamingMessage: (message: Message | null) => void;
  appendStreamContent: (content: string) => void;
  clearConversation: (conversationId: string) => void;
  deleteConversationMessages: (conversationId: string) => void;
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      messages: {},
      streamingMessage: null,

      addMessage: (conversationId, message) => set((s) => {
        const existing = s.messages[conversationId] ?? [];
        const updated = [...existing, message];
        const overLimit = updated.length > MAX_MESSAGES_PER_CONVERSATION;
        const trimmed = overLimit
          ? updated.slice(updated.length - MAX_MESSAGES_PER_CONVERSATION)
          : updated;

        if (overLimit) {
          const dropped = updated.length - MAX_MESSAGES_PER_CONVERSATION;
          useToastStore.getState().addToast(
            'info',
            t('messages.trimmed').replace('{0}', String(dropped)),
          );
        }

        return {
          messages: { ...s.messages, [conversationId]: trimmed },
        };
      }),

      setMessages: (conversationId, messages) => set((s) => ({
        messages: { ...s.messages, [conversationId]: messages },
      })),

      updateMessage: (conversationId, messageId, updates) => set((s) => ({
        messages: {
          ...s.messages,
          [conversationId]: (s.messages[conversationId] ?? []).map((m) =>
            m.id === messageId ? { ...m, ...updates } : m
          ),
        },
      })),

      removeMessage: (conversationId, messageId) => set((s) => ({
        messages: {
          ...s.messages,
          [conversationId]: (s.messages[conversationId] ?? []).filter(
            (m) => m.id !== messageId
          ),
        },
      })),

      getMessages: (conversationId) => {
        const msgs = get().messages[conversationId];
        return msgs !== undefined ? msgs : EMPTY_MESSAGES;
      },

      setStreamingMessage: (message) => set({ streamingMessage: message }),

      appendStreamContent: (content) => set((s) => ({
        streamingMessage: s.streamingMessage
          ? { ...s.streamingMessage, content: s.streamingMessage.content + content }
          : null,
      })),

      clearConversation: (conversationId) => set((s) => ({
        messages: { ...s.messages, [conversationId]: [] },
      })),

      deleteConversationMessages: (conversationId) => set((s) => {
        const rest = { ...s.messages };
        delete rest[conversationId];
        return { messages: rest };
      }),
    }),
    {
      name: 'nexus-messages',
      version: 1,
      partialize: (state) => ({ messages: state.messages }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<MessageState>;
      },
    }
  )
);
