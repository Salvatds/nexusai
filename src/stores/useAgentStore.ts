import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Agent, AgentStatus, AgentPlugin } from '@/types/agent';

interface AgentState {
  agents: Agent[];
  selectedAgentId: string | null;

  setAgents: (agents: Agent[]) => void;
  addAgent: (agent: Agent) => void;
  removeAgent: (id: string) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  setAgentStatus: (id: string, status: AgentStatus) => void;
  selectAgent: (id: string | null) => void;
  getAgent: (id: string) => Agent | undefined;

  // New actions
  toggleMute: (id: string) => void;
  toggleBlock: (id: string) => void;
  setProfileImage: (id: string, url: string | undefined) => void;
  installPlugin: (id: string, plugin: AgentPlugin) => void;
  removePlugin: (id: string, pluginId: string) => void;
  togglePlugin: (id: string, pluginId: string) => void;
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set, get) => ({
      agents: [],
      selectedAgentId: null,

      setAgents: (agents) => set({ agents }),

      addAgent: (agent) => set((s) => ({ agents: [...s.agents, agent] })),

      removeAgent: (id) => set((s) => ({
        agents: s.agents.filter((a) => a.id !== id),
        selectedAgentId: s.selectedAgentId === id ? null : s.selectedAgentId,
      })),

      updateAgent: (id, updates) => set((s) => ({
        agents: s.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)),
      })),

      setAgentStatus: (id, status) => set((s) => ({
        agents: s.agents.map((a) => (a.id === id ? { ...a, status } : a)),
      })),

      selectAgent: (id) => set({ selectedAgentId: id }),

      getAgent: (id) => get().agents.find((a) => a.id === id),

      // --- New actions ---

      toggleMute: (id) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id ? { ...a, muted: !a.muted } : a
        ),
      })),

      toggleBlock: (id) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id ? { ...a, blocked: !a.blocked } : a
        ),
      })),

      setProfileImage: (id, url) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id ? { ...a, profileImage: url } : a
        ),
      })),

      installPlugin: (id, plugin) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id
            ? { ...a, installedPlugins: [...(a.installedPlugins || []), plugin] }
            : a
        ),
      })),

      removePlugin: (id, pluginId) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id
            ? { ...a, installedPlugins: (a.installedPlugins || []).filter((p) => p.id !== pluginId) }
            : a
        ),
      })),

      togglePlugin: (id, pluginId) => set((s) => ({
        agents: s.agents.map((a) =>
          a.id === id
            ? {
              ...a,
              installedPlugins: (a.installedPlugins || []).map((p) =>
                p.id === pluginId ? { ...p, enabled: !p.enabled } : p
              ),
            }
            : a
        ),
      })),
    }),
    {
      name: 'nexus-agents',
      version: 3,
      partialize: (state) => ({ agents: state.agents }),
      migrate: (persisted: unknown, version: number) => {
        const state = persisted as Record<string, unknown>;
        if (version < 2) {
          // v1→v2: add muted, blocked, installedPlugins to each agent
          const agents = (state.agents ?? []) as Record<string, unknown>[];
          state.agents = agents.map((a) => ({
            ...a,
            muted: a.muted ?? false,
            blocked: a.blocked ?? false,
            installedPlugins: a.installedPlugins ?? [],
          }));
        }
        if (version < 3) {
          // v2→v3: add provider fields
          const agents = (state.agents ?? []) as Record<string, unknown>[];
          state.agents = agents.map((a) => ({
            ...a,
            provider: a.provider ?? undefined,
            providerModel: a.providerModel ?? undefined,
          }));
        }
        return state as unknown as AgentState;
      },
    }
  )
);
