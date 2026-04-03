import type { AIProviderType } from './provider';

/** Predefined avatar options (SVG-based identicons) */
export type PredefinedAvatar =
  | 'bot-classic' | 'bot-sphere' | 'bot-hex' | 'bot-crystal'
  | 'bot-wave' | 'bot-star' | 'bot-circuit' | 'bot-eye'
  | 'bot-atom' | 'bot-prism' | 'bot-nexus' | 'bot-pulse';

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  /** URL or data-URI for a custom profile photo */
  profileImage?: string;
  /** Predefined avatar ID (used when no custom profileImage) */
  predefinedAvatar?: PredefinedAvatar;
  role: string;
  description: string;
  status: AgentStatus;
  capabilities: AgentCapability[];
  skills: string[];
  quickTools: QuickTool[];
  model: string;
  personality: string;
  color: string;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  /** Whether notifications from this agent are muted */
  muted: boolean;
  /** Whether this agent is blocked (cannot send/receive messages) */
  blocked: boolean;
  /** Plugins installed by or for this agent */
  installedPlugins: AgentPlugin[];
  gatewaySession: string;
  /** Optional per-agent endpoint. If empty, uses the global gateway. */
  endpoint?: string;
  /** Optional per-agent auth token. If empty, uses the global token. */
  endpointToken?: string;
  /** AI provider for direct API calls (when not using endpoint/gateway) */
  provider?: AIProviderType;
  /** Model ID for the selected provider */
  providerModel?: string;
  /** Custom system prompt / instructions for this agent */
  systemPrompt?: string;
  /** Persistent memory/notes for context across conversations */
  memory?: string;
  /** Response language preference (ISO code) */
  responseLanguage?: string;
  /** Maximum context window for this agent */
  maxContextMessages?: number;
  config: AgentConfig;
}

export interface AgentPlugin {
  id: string;
  name: string;
  description: string;
  version: string;
  /** Declared permissions: read_messages, send_messages, access_files, web_access */
  permissions: PluginPermission[];
  enabled: boolean;
  installedAt: Date;
}

export type PluginPermission =
  | 'read_messages'
  | 'send_messages'
  | 'access_files'
  | 'web_access'
  | 'execute_tools';

export interface QuickTool {
  id: string;
  label: string;
  action: string;
}

export type AgentStatus = 'online' | 'offline' | 'thinking' | 'speaking' | 'error';

export type AgentCapability =
  | 'text' | 'voice' | 'vision' | 'image-gen'
  | 'web-search' | 'code' | 'files' | 'tasks'
  | 'calendar' | 'email' | 'browser';

export interface AgentConfig {
  temperature: number;
  maxTokens: number;
  voiceId?: string;
  ttsProvider: 'web' | 'elevenlabs' | 'openai';
  sttProvider: 'web' | 'whisper';
  autoVoiceReply: boolean;
  richResponses: boolean;
}
