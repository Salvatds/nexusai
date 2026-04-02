import type { GatewayConfig, WSOutbound, ConnectionStatus } from '@/types/gateway';
import { serializeMessage, deserializeMessage } from '@/services/gateway/protocols';
import { EventEmitter } from '@/services/gateway/EventEmitter';

export class WebSocketClient {
  private config: GatewayConfig;
  private ws: WebSocket | null = null;
  private emitter = new EventEmitter();
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private _status: ConnectionStatus = 'disconnected';
  private intentionalClose = false;

  constructor(config: GatewayConfig) {
    this.config = config;
  }

  get status(): ConnectionStatus {
    return this._status;
  }

  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.intentionalClose = false;
    this.setStatus('connecting');

    try {
      // Security: never send token in URL params (visible in logs/history).
      // Token is sent as the first message after connection opens.
      this.ws = new WebSocket(this.config.url);
    } catch {
      this.setStatus('error');
      this.emitter.emit('error', new Error(`Invalid WebSocket URL: ${this.config.url}`));
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;

      // Authenticate via first message — never in URL
      if (this.ws && this.config.token) {
        this.ws.send(JSON.stringify({
          type: 'auth',
          token: this.config.token,
          timestamp: Date.now(),
        }));
      }

      this.setStatus('connected');
      this.emitter.emit('connected');
      this.startHeartbeat();
    };

    this.ws.onmessage = (event) => {
      if (event.data === 'pong') return;

      try {
        const msg = deserializeMessage(event.data as string);
        this.emitter.emit('message', msg);
      } catch (err) {
        console.error('[WebSocketClient] Failed to process message:', err);
        this.emitter.emit('error', err);
      }
    };

    this.ws.onerror = (event) => {
      console.error('[WebSocketClient] WebSocket error:', event);
      this.emitter.emit('error', event);
    };

    this.ws.onclose = () => {
      this.stopHeartbeat();

      if (this.intentionalClose) {
        this.setStatus('disconnected');
        this.emitter.emit('disconnected');
        return;
      }

      this.attemptReconnect();
    };
  }

  disconnect(): void {
    this.intentionalClose = true;
    this.clearReconnectTimer();
    this.stopHeartbeat();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.setStatus('disconnected');
    this.emitter.emit('disconnected');
  }

  send(msg: WSOutbound): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocketClient] Cannot send: WebSocket is not open');
      return;
    }

    this.ws.send(serializeMessage(msg));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on(event: 'message' | 'connected' | 'disconnected' | 'error' | 'reconnecting', fn: (...args: any[]) => void): () => void {
    return this.emitter.on(event, fn);
  }

  destroy(): void {
    this.disconnect();
    this.emitter.removeAll();
  }

  private setStatus(status: ConnectionStatus): void {
    this._status = status;
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send('ping');
      }
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.setStatus('error');
      this.emitter.emit('error', new Error('Max reconnection attempts reached'));
      this.emitter.emit('disconnected');
      return;
    }

    this.setStatus('reconnecting');
    this.reconnectAttempts++;

    const delay = this.config.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);

    this.emitter.emit('reconnecting', {
      attempt: this.reconnectAttempts,
      maxAttempts: this.config.maxReconnectAttempts,
      nextRetryMs: delay,
    });

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
