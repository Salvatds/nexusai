import { useTaskStore } from '@/stores/useTaskStore';
import { notificationService } from '@/services/notifications/NotificationService';
import type { Task } from '@/types/task';

export class TaskService {
  static createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date();
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    useTaskStore.getState().addTask(newTask);
    return newTask;
  }

  static updateTaskStatus(taskId: string, status: Task['status']): void {
    const store = useTaskStore.getState();
    const task = store.tasks.find((t) => t.id === taskId);
    if (!task) return;

    store.updateTask(taskId, { status, updatedAt: new Date() });
    notificationService.notifyTask(task.title, status);
  }

  static getOverdueTasks(): Task[] {
    const now = new Date();
    return useTaskStore.getState().tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed' && t.status !== 'cancelled'
    );
  }

  static getTasksByPriority(priority: Task['priority']): Task[] {
    return useTaskStore.getState().tasks.filter((t) => t.priority === priority);
  }

  static getTaskStats(): { total: number; completed: number; pending: number; inProgress: number } {
    const tasks = useTaskStore.getState().tasks;
    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      pending: tasks.filter((t) => t.status === 'pending').length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    };
  }
}
