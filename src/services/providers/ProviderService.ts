/**
 * Generic OpenAI-compatible streaming client for AI providers.
 * Works with OpenAI, Groq, and OpenRouter (all share the same API schema).
 */

import type { AIProviderType, ProviderChatMessage, ProviderResult } from '@/types/provider';
import { PROVIDER_REGISTRY } from '@/types/provider';
import type { Agent } from '@/types/agent';
import type { Message } from '@/types/message';

/**
 * Send a message to an AI provider via streaming SSE.
 * Accumulates chunks and calls onChunk with the running total.
 */
export async function sendProviderMessage(
  provider: AIProviderType,
  apiKey: string,
  model: string,
  messages: ProviderChatMessage[],
  config: { temperature: number; maxTokens: number },
  onChunk: (accumulated: string) => void,
): Promise<ProviderResult> {
  const providerDef = PROVIDER_REGISTRY[provider];
  if (!providerDef) {
    return { content: '', error: `Unknown provider: ${provider}` };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
    ...providerDef.extraHeaders,
  };

  const body = JSON.stringify({
    model,
    messages,
    temperature: config.temperature,
    max_tokens: config.maxTokens,
    stream: true,
  });

  try {
    const res = await fetch(providerDef.baseUrl, {
      method: 'POST',
      headers,
      body,
      signal: AbortSignal.timeout(120000),
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => '');
      if (res.status === 401) {
        return { content: '', error: 'INVALID_KEY' };
      }
      if (res.status === 429) {
        const retryAfter = res.headers.get('Retry-After');
        return {
          content: '',
          error: retryAfter ? `RATE_LIMIT:${retryAfter}` : 'RATE_LIMIT',
        };
      }
      return { content: '', error: `HTTP ${res.status}: ${errorText || res.statusText}` };
    }

    // Streaming SSE response
    if (res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';
      let tokensUsed: number | undefined;
      let responseModel: string | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });

        for (const line of chunk.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;
          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);

            // Extract model from first chunk
            if (!responseModel && parsed.model) {
              responseModel = parsed.model;
            }

            // Extract content delta
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullContent += delta;
              onChunk(fullContent);
            }

            // Extract usage from final chunk (some providers include it)
            if (parsed.usage?.total_tokens) {
              tokensUsed = parsed.usage.total_tokens;
            }
          } catch {
            // Non-JSON line, skip
          }
        }
      }

      return { content: fullContent, model: responseModel, tokensUsed };
    }

    // Non-streaming fallback (shouldn't happen with stream:true)
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';
    return {
      content,
      model: data.model,
      tokensUsed: data.usage?.total_tokens,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('timeout') || msg.includes('abort')) {
      return { content: '', error: 'Timeout: no response in 120 seconds' };
    }
    return { content: '', error: msg };
  }
}

/**
 * Test if an API key is valid by calling the models endpoint.
 */
export async function testProviderKey(
  provider: AIProviderType,
  apiKey: string,
): Promise<{ ok: boolean; error?: string }> {
  const providerDef = PROVIDER_REGISTRY[provider];
  if (!providerDef) return { ok: false, error: 'Unknown provider' };

  // Derive the models endpoint from the chat completions URL
  const modelsUrl = providerDef.baseUrl.replace('/chat/completions', '/models');

  try {
    const res = await fetch(modelsUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        ...providerDef.extraHeaders,
      },
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok) return { ok: true };
    if (res.status === 401) return { ok: false, error: 'INVALID_KEY' };
    return { ok: false, error: `HTTP ${res.status}` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: msg };
  }
}

/**
 * Build the messages array for the provider API from agent config
 * and conversation history.
 */
export function buildMessagesArray(
  agent: Agent,
  conversationMessages: Message[],
): ProviderChatMessage[] {
  const result: ProviderChatMessage[] = [];
  const maxCtx = agent.maxContextMessages ?? 50;

  // System prompt
  if (agent.systemPrompt?.trim()) {
    result.push({ role: 'system', content: agent.systemPrompt.trim() });
  }

  // Memory / persistent context
  if (agent.memory?.trim()) {
    result.push({ role: 'system', content: `[Context notes]\n${agent.memory.trim()}` });
  }

  // Response language instruction
  if (agent.responseLanguage && agent.responseLanguage !== 'auto') {
    result.push({
      role: 'system',
      content: `Respond in ${agent.responseLanguage}.`,
    });
  }

  // Conversation history (last N messages, user + agent only)
  const historyMessages = conversationMessages
    .filter((m) => m.role === 'user' || m.role === 'agent')
    .slice(-maxCtx);

  for (const msg of historyMessages) {
    result.push({
      role: msg.role === 'agent' ? 'assistant' : 'user',
      content: msg.content,
    });
  }

  return result;
}
