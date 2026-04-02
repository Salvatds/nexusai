/**
 * OpenClaw Gateway HTTP API client.
 * Connects to an OpenClaw instance via its REST API (default port 18789).
 */

export interface OpenClawConfig {
  /** Base URL, e.g. "http://192.168.1.50:18789" or "https://my-server.com:18789" */
  baseUrl: string;
  /** Bearer token for authentication */
  token: string;
}

export interface OpenClawMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface OpenClawResponse {
  content: string;
  session?: string;
  error?: string;
}

/** Normalize user input into a proper base URL */
export function normalizeBaseUrl(input: string): string {
  let url = input.trim();
  // Remove trailing slashes
  url = url.replace(/\/+$/, '');
  // If no protocol, add http:// (user can switch to https)
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `http://${url}`;
  }
  return url;
}

/** Test connection to an OpenClaw instance */
export async function testConnection(config: OpenClawConfig): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${config.baseUrl}/api/status`, {
      method: 'GET',
      headers: config.token ? { 'Authorization': `Bearer ${config.token}` } : {},
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true };
    return { ok: false, error: `HTTP ${res.status}: ${res.statusText}` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('timeout') || msg.includes('abort')) {
      return { ok: false, error: 'Timeout: no response in 8 seconds' };
    }
    return { ok: false, error: msg };
  }
}

/** Send a message to an OpenClaw agent and get a response */
export async function sendMessage(
  config: OpenClawConfig,
  message: string,
  sessionId: string,
): Promise<OpenClawResponse> {
  try {
    const res = await fetch(`${config.baseUrl}/api/v1/sessions/${sessionId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.token ? { 'Authorization': `Bearer ${config.token}` } : {}),
      },
      body: JSON.stringify({
        content: message,
        channel: 'nexusai',
        user: sessionId,
      }),
      signal: AbortSignal.timeout(60000), // 60s for LLM responses
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { content: '', error: `HTTP ${res.status}: ${text || res.statusText}` };
    }

    const data = await res.json();
    return {
      content: data.content || data.text || data.message || JSON.stringify(data),
      session: data.session,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { content: '', error: msg };
  }
}

/** Send a message using the streaming endpoint if available, falling back to regular */
export async function sendMessageStream(
  config: OpenClawConfig,
  message: string,
  sessionId: string,
  onChunk: (text: string) => void,
): Promise<OpenClawResponse> {
  try {
    const res = await fetch(`${config.baseUrl}/api/v1/sessions/${sessionId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        ...(config.token ? { 'Authorization': `Bearer ${config.token}` } : {}),
      },
      body: JSON.stringify({
        content: message,
        channel: 'nexusai',
        user: sessionId,
        stream: true,
      }),
      signal: AbortSignal.timeout(120000),
    });

    if (!res.ok) {
      // Fall back to non-streaming
      return sendMessage(config, message, sessionId);
    }

    // If response is SSE / streaming
    if (res.headers.get('content-type')?.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        // Parse SSE events
        for (const line of chunk.split('\n')) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              const text = parsed.content || parsed.delta || parsed.text || '';
              if (text) {
                fullContent += text;
                onChunk(fullContent);
              }
            } catch {
              // Plain text chunk
              fullContent += data;
              onChunk(fullContent);
            }
          }
        }
      }
      return { content: fullContent };
    }

    // Non-streaming JSON response
    const data = await res.json();
    const content = data.content || data.text || data.message || JSON.stringify(data);
    onChunk(content);
    return { content };
  } catch {
    // Fall back to non-streaming on any error
    return sendMessage(config, message, sessionId);
  }
}
