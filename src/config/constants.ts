export const GATEWAY_DEFAULTS = {
  url: 'ws://localhost:18789',
  reconnectInterval: 3000,
  maxReconnectAttempts: 10,
  heartbeatInterval: 30000,
} as const;

export const MESSAGE_LIMITS = {
  maxLength: 10000,
  maxMediaSize: 25 * 1024 * 1024, // 25MB
  maxMediaCount: 5,
  streamingBufferMs: 50,
} as const;

export const UI = {
  sidebarWidth: 360,
  sidebarCollapsedWidth: 72,
  mobileBreakpoint: 768,
  messagePageSize: 50,
  typingTimeout: 3000,
  toastDuration: 4000,
} as const;

export const VOICE = {
  defaultLanguage: 'es-ES',
  defaultSpeed: 1.0,
  defaultPitch: 1.0,
  maxRecordingDuration: 120, // seconds
  silenceTimeout: 2000,
} as const;

export const STORAGE_KEYS = {
  theme: 'nexus-theme',
  mode: 'nexus-mode',
  gateway: 'nexus-gateway',
  onboarded: 'nexus-onboarded',
} as const;
