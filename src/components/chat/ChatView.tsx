import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Wifi } from 'lucide-react';
import type { Agent } from '@/types/agent';
import type { Message } from '@/types/message';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { AgentProfile } from '@/components/agents/AgentProfile';
import { FileUploader } from '@/components/media/FileUploader';
import { useMessageStore } from '@/stores/useMessageStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useGateway } from '@/hooks/useGateway';
import { useTranslation } from '@/config/i18n';
import { sendMessageStream, normalizeBaseUrl } from '@/services/openclaw';
import { isDemoAgent, getDemoResponse, createDemoWelcomeMessage } from '@/services/demo/DemoService';
import { parseRichContent } from '@/services/gateway/protocols';

interface ChatViewProps {
  agent: Agent;
  conversationId: string;
}

function getWelcomeMessage(agent: Agent, t: (key: string) => string): string {
  return t('chat.welcome').replace('{0}', agent.name).replace('{1}', agent.role ? `, ${agent.role}` : '');
}

const SIMULATED_RESPONSES: Array<{ match: RegExp; response: string }> = [
  { match: /hola|hey|buenas|saludos/i, response: '¡Hola! 👋 ¿En qué puedo ayudarte hoy?' },
  { match: /tarea|task|pendiente/i, response: 'Puedo ayudarte a organizar tus tareas. ¿Quieres crear una nueva tarea o ver las pendientes?' },
  { match: /email|correo|mensaje/i, response: 'Puedo redactar un borrador de correo. ¿Cuál es el tema y el destinatario?' },
  { match: /código|code|programar|función/i, response: 'Claro, puedo ayudarte con código. ¿Qué lenguaje y qué necesitas implementar?' },
  { match: /ayuda|help|qué puedes/i, response: 'Puedo ayudarte con:\n- **Análisis de datos** 📊\n- **Redacción de textos** ✍️\n- **Programación** 💻\n- **Traducción** 🌍\n- **Investigación** 🔍\n\n¿Qué necesitas?' },
  { match: /gracias|thanks|genial/i, response: '¡De nada! Si necesitas algo más, aquí estaré. 😊' },
];

function getSimulatedResponse(input: string): string {
  for (const { match, response } of SIMULATED_RESPONSES) {
    if (match.test(input)) return response;
  }
  return `He recibido tu mensaje: "${input.slice(0, 50)}${input.length > 50 ? '...' : ''}". Estoy procesando la información para darte la mejor respuesta posible.`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ChatView({ agent, conversationId }: ChatViewProps) {
  const { getMessages, addMessage, removeMessage, clearConversation } = useMessageStore();
  const { updateAgent } = useAgentStore();
  const t = useTranslation();
  const navigate = useNavigate();
  const gatewayStatus = useGatewayStore((s) => s.status);
  const gateway = useGateway();
  const isDemo = isDemoAgent(agent.id);

  const [showProfile, setShowProfile] = useState(true);
  const [showUploader, setShowUploader] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string | null>(null);
  const welcomeSent = useRef(false);

  const messages = getMessages(conversationId);

  // Send welcome message on first open
  useEffect(() => {
    if (!welcomeSent.current && messages.length === 0) {
      welcomeSent.current = true;
      if (isDemo) {
        const demoWelcome = createDemoWelcomeMessage(conversationId);
        const { text, richBlocks } = parseRichContent(demoWelcome.content);
        addMessage(conversationId, {
          ...demoWelcome,
          content: text,
          richContent: richBlocks.length > 0 ? richBlocks : undefined,
        });
      } else {
        const welcome: Message = {
          id: `welcome-${Date.now()}`,
          conversationId,
          role: 'agent',
          content: getWelcomeMessage(agent, t),
          timestamp: new Date(),
          status: 'delivered',
        };
        addMessage(conversationId, welcome);
      }
    }
  }, [conversationId, agent, messages.length, addMessage, isDemo, t]);

  const handleSend = useCallback(async (text: string) => {
    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      conversationId,
      role: 'user',
      content: text,
      timestamp: new Date(),
      status: 'sent',
    };
    addMessage(conversationId, userMsg);
    updateAgent(agent.id, { status: 'thinking' });

    // 0. Demo agent — local rich responses with simulated streaming
    if (isDemo) {
      const demo = getDemoResponse(text);
      await new Promise((r) => setTimeout(r, demo.delay));

      // Simulate typing then streaming
      await new Promise((r) => setTimeout(r, demo.typingDuration));

      const words = demo.content.split(' ');
      let accumulated = '';
      for (let i = 0; i < words.length; i++) {
        accumulated += (i === 0 ? '' : ' ') + words[i];
        setStreamingContent(accumulated);
        await new Promise((r) => setTimeout(r, 25 + Math.random() * 25));
      }

      setStreamingContent(null);
      updateAgent(agent.id, { status: 'online' });

      const { text: cleanText, richBlocks } = parseRichContent(demo.content);
      const demoMsg: Message = {
        id: `msg-${Date.now()}-agent`,
        conversationId,
        role: 'agent',
        content: cleanText,
        richContent: richBlocks.length > 0 ? richBlocks : undefined,
        timestamp: new Date(),
        status: 'delivered',
      };
      addMessage(conversationId, demoMsg);
      return;
    }

    // 1. If agent has a direct endpoint (OpenClaw HTTP API), use it
    if (agent.endpoint) {
      try {
        const config = {
          baseUrl: normalizeBaseUrl(agent.endpoint),
          token: agent.endpointToken || '',
        };
        const result = await sendMessageStream(
          config,
          text,
          conversationId,
          (chunk) => setStreamingContent(chunk),
        );
        setStreamingContent(null);
        updateAgent(agent.id, { status: 'online' });

        if (result.error) {
          addMessage(conversationId, {
            id: `msg-${Date.now()}-error`,
            conversationId,
            role: 'agent',
            content: `⚠️ ${result.error}`,
            timestamp: new Date(),
            status: 'error',
          });
        } else {
          addMessage(conversationId, {
            id: `msg-${Date.now()}-agent`,
            conversationId,
            role: 'agent',
            content: result.content,
            timestamp: new Date(),
            status: 'delivered',
          });
        }
        return;
      } catch {
        // fall through to gateway or simulation
      }
    }

    // 2. Try global WebSocket gateway
    if (gatewayStatus === 'connected') {
      try {
        gateway.send({
          type: 'chat.send',
          session: agent.gatewaySession,
          content: { text },
        });
        return;
      } catch {
        // fall through to simulation
      }
    }

    // 3. Simulate streaming response (fallback)
    const response = getSimulatedResponse(text);
    const words = response.split(' ');
    let accumulated = '';

    for (let i = 0; i < words.length; i++) {
      accumulated += (i === 0 ? '' : ' ') + words[i];
      setStreamingContent(accumulated);
      await new Promise((r) => setTimeout(r, 40 + Math.random() * 30));
    }

    setStreamingContent(null);
    updateAgent(agent.id, { status: 'online' });

    const assistantMsg: Message = {
      id: `msg-${Date.now()}-agent`,
      conversationId,
      role: 'agent',
      content: response,
      timestamp: new Date(),
      status: 'delivered',
    };
    addMessage(conversationId, assistantMsg);
  }, [conversationId, agent, gatewayStatus, gateway, addMessage, updateAgent, isDemo]);

  const handleFilesSelected = useCallback((files: File[]) => {
    setShowUploader(false);
    for (const file of files) {
      const fileMsg: Message = {
        id: `msg-${Date.now()}-file-${file.name}`,
        conversationId,
        role: 'user',
        content: `📎 **${file.name}** (${formatSize(file.size)})`,
        timestamp: new Date(),
        status: 'sent',
      };
      addMessage(conversationId, fileMsg);
    }

    // Simulate acknowledgment
    setTimeout(() => {
      const ackMsg: Message = {
        id: `msg-${Date.now()}-ack`,
        conversationId,
        role: 'agent',
        content: t('chat.fileReceived').replace('{0}', String(files.length)),
        timestamp: new Date(),
        status: 'delivered',
      };
      addMessage(conversationId, ackMsg);
    }, 1200);
  }, [conversationId, addMessage, t]);

  return (
    <div className="flex h-full">
      {/* Chat Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <ChatHeader agent={agent} onProfileToggle={() => setShowProfile(!showProfile)} onClearChat={() => clearConversation(conversationId)} />

        {/* Demo mode banner */}
        {isDemo && (
          <div className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-warning)]/10 border-b border-[var(--accent-warning)]/20">
            <span className="text-xs text-[var(--accent-warning)] flex-1">
              {t('demo.banner')}
            </span>
            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-white text-[10px] font-medium hover:brightness-110 transition-all cursor-pointer"
            >
              <Wifi size={12} />
              {t('demo.connectGateway')}
            </button>
          </div>
        )}

        <MessageList
          messages={messages}
          isTyping={agent.status === 'thinking'}
          streamingContent={streamingContent}
          agentColor={agent.color}
          agentName={agent.name}
          onDeleteMessage={(msgId) => removeMessage(conversationId, msgId)}
        />
        <MessageInput
          onSend={handleSend}
          onAttach={() => setShowUploader(true)}
          disabled={agent.status === 'thinking'}
        />
      </div>

      {/* Profile Panel */}
      <AnimatePresence>
        {showProfile && (
          <div className="hidden lg:block w-[340px] border-l border-[var(--border-subtle)] shrink-0">
            <AgentProfile agent={agent} onClose={() => setShowProfile(false)} />
          </div>
        )}
      </AnimatePresence>

      {/* File Uploader */}
      <AnimatePresence>
        {showUploader && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowUploader(false)}>
            <div className="bg-[var(--bg-secondary)] rounded-2xl p-6 max-w-lg w-full mx-4" onClick={(e) => e.stopPropagation()}>
              <FileUploader onFilesSelected={handleFilesSelected} />
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
