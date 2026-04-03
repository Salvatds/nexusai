import { useEffect, useRef, useCallback } from 'react';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { WebSocketClient } from '@/services/gateway/WebSocketClient';
import { routeMessage } from '@/services/gateway/MessageRouter';
import type { WSOutbound, WSInbound } from '@/types/gateway';

export function useGateway() {
  const config = useGatewayStore((s) => s.config);
  const setStatus = useGatewayStore((s) => s.setStatus);
  const setError = useGatewayStore((s) => s.setError);
  const setLastConnected = useGatewayStore((s) => s.setLastConnected);
  const status = useGatewayStore((s) => s.status);

  const clientRef = useRef<WebSocketClient | null>(null);
  const unsubscribersRef = useRef<Array<() => void>>([]);

  const setupListeners = useCallback((client: WebSocketClient) => {
    // Clean up previous listeners
    unsubscribersRef.current.forEach((unsub) => unsub());
    unsubscribersRef.current = [];

    const unsubs = [
      client.on('connected', () => {
        setStatus('connected');
        setError(null);
        setLastConnected(new Date());
      }),
      client.on('disconnected', () => {
        setStatus('disconnected');
      }),
      client.on('reconnecting', () => {
        setStatus('reconnecting');
      }),
      client.on('error', (err: unknown) => {
        const message = err instanceof Error ? err.message : 'Unknown connection error';
        setError(message);
        if (clientRef.current?.status === 'error') {
          setStatus('error');
        }
      }),
      client.on('message', (msg: WSInbound) => {
        routeMessage(msg);
      }),
    ];

    unsubscribersRef.current = unsubs;
  }, [setStatus, setError, setLastConnected]);

  const connect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.destroy();
    }

    const currentConfig = useGatewayStore.getState().config;
    const client = new WebSocketClient(currentConfig);
    clientRef.current = client;
    setupListeners(client);
    client.connect();
  }, [setupListeners]);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
    }
  }, []);

  const send = useCallback((msg: WSOutbound) => {
    if (clientRef.current) {
      clientRef.current.send(msg);
    } else {
      console.warn('[useGateway] No WebSocket client available to send message');
    }
  }, []);

  // Auto-connect on mount if token is configured
  useEffect(() => {
    if (config.token) {
      connect();
    }

    return () => {
      unsubscribersRef.current.forEach((unsub) => unsub());
      unsubscribersRef.current = [];

      if (clientRef.current) {
        clientRef.current.destroy();
        clientRef.current = null;
      }
    };
  }, [config.token, config.url, connect]);

  return { connect, disconnect, send, status } as const;
}
