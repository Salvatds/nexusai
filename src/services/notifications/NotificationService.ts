import { useSettingsStore } from '@/stores/useSettingsStore';

export class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;

    if (Notification.permission === 'granted') {
      this.permission = 'granted';
      return true;
    }

    if (Notification.permission === 'denied') {
      this.permission = 'denied';
      return false;
    }

    const result = await Notification.requestPermission();
    this.permission = result;
    return result === 'granted';
  }

  private isInDndSchedule(): boolean {
    const state = useSettingsStore.getState();
    const { dndStart, dndEnd } = state;
    if (!dndStart || !dndEnd) return false;

    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTime = hours * 60 + minutes;

    const [startH, startM] = dndStart.split(':').map(Number);
    const [endH, endM] = dndEnd.split(':').map(Number);
    const startTime = startH * 60 + startM;
    const endTime = endH * 60 + endM;

    if (startTime <= endTime) {
      return currentTime >= startTime && currentTime < endTime;
    }
    // Wraps midnight
    return currentTime >= startTime || currentTime < endTime;
  }

  private canNotify(): boolean {
    const state = useSettingsStore.getState();
    if (!state.notificationsEnabled) return false;
    if (this.permission !== 'granted') return false;
    if (this.isInDndSchedule()) return false;
    return true;
  }

  notifyMessage(agentName: string, message: string): void {
    const state = useSettingsStore.getState();
    if (!this.canNotify() || !state.notifyOnMessages) return;

    this.showNotification(`${agentName}`, {
      body: message.slice(0, 120),
      icon: '/icons/icon-192.png',
      tag: `msg-${Date.now()}`,
    });

    if (state.soundEnabled) {
      this.playSound('message');
    }
  }

  notifyTask(title: string, status: string): void {
    const state = useSettingsStore.getState();
    if (!this.canNotify() || !state.notifyOnTasks) return;

    this.showNotification('Actualización de tarea', {
      body: `${title}: ${status}`,
      icon: '/icons/icon-192.png',
      tag: `task-${Date.now()}`,
    });
  }

  notifyAgentStatus(agentName: string, status: string): void {
    const state = useSettingsStore.getState();
    if (!this.canNotify() || !state.notifyOnAgentStatus) return;

    this.showNotification(`${agentName}`, {
      body: `Estado: ${status}`,
      icon: '/icons/icon-192.png',
      tag: `agent-${Date.now()}`,
    });
  }

  private showNotification(title: string, options: NotificationOptions): void {
    if (!('Notification' in window) || this.permission !== 'granted') return;

    try {
      const notification = new Notification(title, options);
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
      // Auto-close after 5s
      setTimeout(() => notification.close(), 5000);
    } catch {
      // Silently fail (e.g. in non-secure contexts)
    }
  }

  private playSound(type: 'message' | 'notification'): void {
    try {
      const soundFile = type === 'message' ? '/sounds/message.mp3' : '/sounds/notification.mp3';
      const audio = new Audio(soundFile);
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch {
      // Audio playback failed silently
    }
  }
}

export const notificationService = NotificationService.getInstance();
