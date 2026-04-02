import { create } from 'zustand';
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

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],

  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),

  updateTask: (id, updates) => set((s) => ({
    tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
  })),

  removeTask: (id) => set((s) => ({
    tasks: s.tasks.filter((t) => t.id !== id),
  })),

  setTaskStatus: (id, status) => set((s) => ({
    tasks: s.tasks.map((t) =>
      t.id === id
        ? { ...t, status, ...(status === 'completed' ? { completedAt: new Date() } : {}) }
        : t
    ),
  })),

  getTasksByAgent: (agentId) => get().tasks.filter((t) => t.agentId === agentId),

  getTasksByStatus: (status) => get().tasks.filter((t) => t.status === status),
}));
