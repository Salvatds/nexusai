import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AgentGroup } from '@/types/group';

interface GroupState {
  groups: AgentGroup[];

  createGroup: (group: AgentGroup) => void;
  updateGroup: (id: string, updates: Partial<AgentGroup>) => void;
  deleteGroup: (id: string) => void;
  addAgentToGroup: (groupId: string, agentId: string) => void;
  removeAgentFromGroup: (groupId: string, agentId: string) => void;
  getGroup: (id: string) => AgentGroup | undefined;
}

export const useGroupStore = create<GroupState>()(
  persist(
    (set, get) => ({
      groups: [],

      createGroup: (group) =>
        set((s) => ({ groups: [...s.groups, group] })),

      updateGroup: (id, updates) =>
        set((s) => ({
          groups: s.groups.map((g) =>
            g.id === id ? { ...g, ...updates } : g
          ),
        })),

      deleteGroup: (id) =>
        set((s) => ({
          groups: s.groups.filter((g) => g.id !== id),
        })),

      addAgentToGroup: (groupId, agentId) =>
        set((s) => ({
          groups: s.groups.map((g) =>
            g.id === groupId && !g.agentIds.includes(agentId)
              ? { ...g, agentIds: [...g.agentIds, agentId] }
              : g
          ),
        })),

      removeAgentFromGroup: (groupId, agentId) =>
        set((s) => ({
          groups: s.groups.map((g) =>
            g.id === groupId
              ? { ...g, agentIds: g.agentIds.filter((id) => id !== agentId) }
              : g
          ),
        })),

      getGroup: (id) => get().groups.find((g) => g.id === id),
    }),
    {
      name: 'nexus-groups',
      version: 1,
      partialize: (state) => ({ groups: state.groups }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<GroupState>;
      },
    }
  )
);
