import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskStatus } from '@/types/task';

interface TaskState {
  tasks: Task[];

  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  getTasksByAgent: (agentId: string) => Task[];
  getTasksByStatus: (status: TaskStatus) => Task[];
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),

      updateTask: (id, updates) => set((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t)),
      })),

      removeTask: (id) => set((s) => ({
        tasks: s.tasks.filter((t) => t.id !== id),
      })),

      setTaskStatus: (id, status) => set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === id
            ? { ...t, status, updatedAt: new Date(), ...(status === 'completed' ? { completedAt: new Date() } : {}) }
            : t
        ),
      })),

      getTasksByAgent: (agentId) => get().tasks.filter((t) => t.agentId === agentId),

      getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),
    }),
    {
      name: 'nexus-tasks',
      version: 1,
      partialize: (state) => ({ tasks: state.tasks }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<TaskState>;
      },
    }
  )
);
