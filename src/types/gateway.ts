export interface GatewayConfig {
  url: string;
  token: string;
  reconnectInterval: number;
  maxReconnectAttempts: number;
  heartbeatInterval: number;
}

export interface WSOutbound {
  type: 'chat.send';
  session: string;
  content: {
    text?: string;
    media?: { url: string; type: string }[];
    audio?: { base64: string; mimeType: string };
    richAction?: {
      actionId: string;
      value: string | string[];
    };
  };
}

export type WSInboundType = 'chat.message' | 'chat.stream' | 'chat.status' | 'agent.status' | 'task.update';

export interface WSInbound {
  type: WSInboundType;
  session: string;
  payload: unknown;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error';
