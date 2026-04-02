import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { hashPIN, verifyPIN } from '@/utils/encryption';

export type BiometricType = 'fingerprint' | 'face' | 'none';

interface AuthState {
  // Persisted
  pinHash: string | null;
  pinSalt: string | null;
  biometricEnabled: boolean;
  biometricType: BiometricType;
  autoLockMinutes: number; // 0 = never, 1/5/15/30
  maxAttempts: number;
  lockoutDurationMinutes: number;
  sessionHistory: SessionEvent[];

  // Ephemeral (not persisted)
  isLocked: boolean;
  failedAttempts: number;
  lockedUntil: number | null; // timestamp
  lastActivity: number;

  // Actions
  setupPIN: (pin: string) => Promise<void>;
  verifyAndUnlock: (pin: string) => Promise<boolean>;
  lock: () => void;
  updateActivity: () => void;
  changePIN: (oldPin: string, newPin: string) => Promise<boolean>;
  setBiometric: (enabled: boolean, type?: BiometricType) => void;
  setAutoLockMinutes: (minutes: number) => void;
  clearAllData: () => void;
  hasPIN: () => boolean;
  isLockedOut: () => boolean;
  getRemainingLockout: () => number;
  addSessionEvent: (event: Omit<SessionEvent, 'id' | 'timestamp'>) => void;
}

export interface SessionEvent {
  id: string;
  timestamp: number;
  type: 'unlock' | 'lock' | 'failed_attempt' | 'pin_changed' | 'lockout' | 'data_cleared';
  details?: string;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Persisted defaults
      pinHash: null,
      pinSalt: null,
      biometricEnabled: false,
      biometricType: 'none',
      autoLockMinutes: 5,
      maxAttempts: 5,
      lockoutDurationMinutes: 15,
      sessionHistory: [],

      // Ephemeral defaults
      isLocked: true,
      failedAttempts: 0,
      lockedUntil: null,
      lastActivity: Date.now(),

      setupPIN: async (pin: string) => {
        const { hash, salt } = await hashPIN(pin);
        set({
          pinHash: hash,
          pinSalt: salt,
          isLocked: false,
          failedAttempts: 0,
          lastActivity: Date.now(),
        });
        get().addSessionEvent({ type: 'unlock', details: 'PIN setup complete' });
      },

      verifyAndUnlock: async (pin: string) => {
        const state = get();

        // Check lockout
        if (state.lockedUntil && Date.now() < state.lockedUntil) {
          return false;
        }

        if (!state.pinHash || !state.pinSalt) return false;

        const valid = await verifyPIN(pin, state.pinHash, state.pinSalt);

        if (valid) {
          set({
            isLocked: false,
            failedAttempts: 0,
            lockedUntil: null,
            lastActivity: Date.now(),
          });
          get().addSessionEvent({ type: 'unlock' });
          return true;
        }

        // Failed attempt
        const newAttempts = state.failedAttempts + 1;
        const updates: Partial<AuthState> = { failedAttempts: newAttempts };

        get().addSessionEvent({
          type: 'failed_attempt',
          details: `Attempt ${newAttempts}/${state.maxAttempts}`,
        });

        if (newAttempts >= state.maxAttempts) {
          const lockoutMs = state.lockoutDurationMinutes * 60 * 1000;
          updates.lockedUntil = Date.now() + lockoutMs;
          updates.failedAttempts = 0;
          get().addSessionEvent({
            type: 'lockout',
            details: `${state.lockoutDurationMinutes} min lockout`,
          });
        }

        set(updates);
        return false;
      },

      lock: () => {
        set({ isLocked: true });
        get().addSessionEvent({ type: 'lock' });
      },

      updateActivity: () => {
        set({ lastActivity: Date.now() });
      },

      changePIN: async (oldPin: string, newPin: string) => {
        const state = get();
        if (!state.pinHash || !state.pinSalt) return false;

        const valid = await verifyPIN(oldPin, state.pinHash, state.pinSalt);
        if (!valid) return false;

        const { hash, salt } = await hashPIN(newPin);
        set({ pinHash: hash, pinSalt: salt });
        get().addSessionEvent({ type: 'pin_changed' });
        return true;
      },

      setBiometric: (enabled: boolean, type?: BiometricType) => {
        set({
          biometricEnabled: enabled,
          biometricType: type ?? (enabled ? 'fingerprint' : 'none'),
        });
      },

      setAutoLockMinutes: (minutes: number) => {
        set({ autoLockMinutes: minutes });
      },

      clearAllData: () => {
        get().addSessionEvent({ type: 'data_cleared' });
        // Clear all localStorage keys used by the app
        const keys: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) keys.push(key);
        }
        keys.forEach(k => localStorage.removeItem(k));
        // Reload to reset all state and show onboarding
        window.location.reload();
      },

      hasPIN: () => !!get().pinHash,

      isLockedOut: () => {
        const { lockedUntil } = get();
        return !!lockedUntil && Date.now() < lockedUntil;
      },

      getRemainingLockout: () => {
        const { lockedUntil } = get();
        if (!lockedUntil) return 0;
        return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
      },

      addSessionEvent: (event) => {
        set((state) => ({
          sessionHistory: [
            {
              ...event,
              id: crypto.randomUUID(),
              timestamp: Date.now(),
            },
            ...state.sessionHistory,
          ].slice(0, 50), // Keep last 50 events
        }));
      },
    }),
    {
      name: 'nexus-auth',
      version: 1,
      partialize: (state) => ({
        pinHash: state.pinHash,
        pinSalt: state.pinSalt,
        biometricEnabled: state.biometricEnabled,
        biometricType: state.biometricType,
        autoLockMinutes: state.autoLockMinutes,
        maxAttempts: state.maxAttempts,
        lockoutDurationMinutes: state.lockoutDurationMinutes,
        sessionHistory: state.sessionHistory,
      }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<AuthState>;
      },
    }
  )
);
