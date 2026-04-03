/** Supported AI provider types */
export type AIProviderType = 'openai' | 'groq' | 'openrouter';

/** Model definition within a provider */
export interface ProviderModel {
  id: string;
  name: string;
  free: boolean;
  contextWindow: number;
}

/** Provider definition */
export interface ProviderDef {
  id: AIProviderType;
  name: string;
  baseUrl: string;
  models: ProviderModel[];
  /** Extra headers required by this provider */
  extraHeaders?: Record<string, string>;
}

/** Chat message for the OpenAI-compatible API */
export interface ProviderChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** Result from a provider API call */
export interface ProviderResult {
  content: string;
  model?: string;
  tokensUsed?: number;
  error?: string;
}

/** Signup / API-key portal URLs for each provider */
export const PROVIDER_SIGNUP_URLS: Record<AIProviderType, string> = {
  groq: 'https://console.groq.com',
  openrouter: 'https://openrouter.ai/keys',
  openai: 'https://platform.openai.com/api-keys',
};

/** Registry of all supported providers with their endpoints and model catalogs */
export const PROVIDER_REGISTRY: Record<AIProviderType, ProviderDef> = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    models: [
      { id: 'gpt-4.1-nano', name: 'GPT-4.1 Nano', free: false, contextWindow: 1047576 },
      { id: 'gpt-4.1-mini', name: 'GPT-4.1 Mini', free: false, contextWindow: 1047576 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', free: false, contextWindow: 128000 },
      { id: 'gpt-4o', name: 'GPT-4o', free: false, contextWindow: 128000 },
    ],
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', free: true, contextWindow: 128000 },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', free: true, contextWindow: 128000 },
      { id: 'gemma2-9b-it', name: 'Gemma 2 9B', free: true, contextWindow: 8192 },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', free: true, contextWindow: 32768 },
    ],
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    extraHeaders: {
      'HTTP-Referer': 'https://nexusai.app',
      'X-Title': 'NexusAI',
    },
    models: [
      { id: 'google/gemini-2.0-flash-exp:free', name: 'Gemini 2.0 Flash (free)', free: true, contextWindow: 1048576 },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B (free)', free: true, contextWindow: 131072 },
      { id: 'mistralai/mistral-small-3.1-24b-instruct:free', name: 'Mistral Small 3.1 (free)', free: true, contextWindow: 96000 },
    ],
  },
};
