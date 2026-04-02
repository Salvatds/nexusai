import { useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';

/**
 * Auto-lock the app after a period of inactivity.
 * Listens for mouse, keyboard, touch, and scroll events.
 */
export function useAutoLock() {
  const autoLockMinutes = useAuthStore((s) => s.autoLockMinutes);
  const isLocked = useAuthStore((s) => s.isLocked);
  const hasPIN = useAuthStore((s) => s.hasPIN);
  const lock = useAuthStore((s) => s.lock);
  const updateActivity = useAuthStore((s) => s.updateActivity);
  const lastActivity = useAuthStore((s) => s.lastActivity);

  const handleActivity = useCallback(() => {
    if (!isLocked) {
      updateActivity();
    }
  }, [isLocked, updateActivity]);

  // Listen for user activity
  useEffect(() => {
    if (!hasPIN() || isLocked || autoLockMinutes === 0) return;

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const;
    events.forEach(e => window.addEventListener(e, handleActivity, { passive: true }));

    return () => {
      events.forEach(e => window.removeEventListener(e, handleActivity));
    };
  }, [hasPIN, isLocked, autoLockMinutes, handleActivity]);

  // Check for inactivity periodically
  useEffect(() => {
    if (!hasPIN() || isLocked || autoLockMinutes === 0) return;

    const interval = setInterval(() => {
      const elapsed = (Date.now() - lastActivity) / 1000 / 60; // minutes
      if (elapsed >= autoLockMinutes) {
        lock();
      }
    }, 10_000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [hasPIN, isLocked, autoLockMinutes, lastActivity, lock]);

  // Lock on visibility change (tab hidden / app background)
  useEffect(() => {
    if (!hasPIN() || autoLockMinutes === 0) return;

    const handleVisibility = () => {
      if (document.hidden && !isLocked) {
        // On mobile/Capacitor, lock immediately when app goes to background
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (isMobile) {
          lock();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [hasPIN, isLocked, autoLockMinutes, lock]);
}
