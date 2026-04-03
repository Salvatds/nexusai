import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIProviderType } from '@/types/provider';
import { obfuscate, deobfuscate } from '@/utils/crypto';

interface ProviderState {
  keys: Record<AIProviderType, string>;
  setKey: (provider: AIProviderType, key: string) => void;
  getKey: (provider: AIProviderType) => string;
  hasKey: (provider: AIProviderType) => boolean;
  clearKey: (provider: AIProviderType) => void;
}

export const useProviderStore = create<ProviderState>()(
  persist(
    (set, get) => ({
      keys: { openai: '', groq: '', openrouter: '' },

      setKey: (provider, key) =>
        set((s) => ({ keys: { ...s.keys, [provider]: key } })),

      getKey: (provider) => get().keys[provider] || '',

      hasKey: (provider) => Boolean(get().keys[provider]),

      clearKey: (provider) =>
        set((s) => ({ keys: { ...s.keys, [provider]: '' } })),
    }),
    {
      name: 'nexus-providers',
      version: 1,
      partialize: (state) => ({ keys: state.keys }),
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name);
          if (!raw) return null;
          try {
            const parsed = JSON.parse(raw);
            if (parsed?.state?.keys) {
              const keys = parsed.state.keys as Record<string, string>;
              for (const provider of Object.keys(keys)) {
                if (keys[provider]) {
                  keys[provider] = deobfuscate(keys[provider]);
                }
              }
            }
            return parsed;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          const cloned = JSON.parse(JSON.stringify(value));
          if (cloned?.state?.keys) {
            const keys = cloned.state.keys as Record<string, string>;
            for (const provider of Object.keys(keys)) {
              if (keys[provider]) {
                keys[provider] = obfuscate(keys[provider]);
              }
            }
          }
          localStorage.setItem(name, JSON.stringify(cloned));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
