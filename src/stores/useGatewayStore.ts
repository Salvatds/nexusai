import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GatewayConfig, ConnectionStatus } from '@/types/gateway';
import { GATEWAY_DEFAULTS } from '@/config/constants';
import { obfuscate, deobfuscate } from '@/utils/crypto';

interface GatewayState {
  config: GatewayConfig;
  status: ConnectionStatus;
  error: string | null;
  lastConnected: Date | null;

  setConfig: (config: Partial<GatewayConfig>) => void;
  setStatus: (status: ConnectionStatus) => void;
  setError: (error: string | null) => void;
  setLastConnected: (date: Date) => void;
}

export const useGatewayStore = create<GatewayState>()(
  persist(
    (set) => ({
      config: {
        url: GATEWAY_DEFAULTS.url,
        token: '',
        reconnectInterval: GATEWAY_DEFAULTS.reconnectInterval,
        maxReconnectAttempts: GATEWAY_DEFAULTS.maxReconnectAttempts,
        heartbeatInterval: GATEWAY_DEFAULTS.heartbeatInterval,
      },
      status: 'disconnected',
      error: null,
      lastConnected: null,

      setConfig: (config) => set((s) => ({
        config: { ...s.config, ...config },
      })),
      setStatus: (status) => set({ status }),
      setError: (error) => set({ error }),
      setLastConnected: (date) => set({ lastConnected: date }),
    }),
    {
      name: 'nexus-gateway',
      version: 1,
      partialize: (state) => ({ config: state.config }),
      migrate: (persisted: unknown) => {
        return persisted as Partial<GatewayState>;
      },
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name);
          if (!raw) return null;
          try {
            const parsed = JSON.parse(raw);
            if (parsed?.state?.config?.token) {
              parsed.state.config.token = deobfuscate(parsed.state.config.token);
            }
            return parsed;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          const cloned = JSON.parse(JSON.stringify(value));
          if (cloned?.state?.config?.token) {
            cloned.state.config.token = obfuscate(cloned.state.config.token);
          }
          localStorage.setItem(name, JSON.stringify(cloned));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
