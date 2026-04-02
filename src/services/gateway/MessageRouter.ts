import type { WSInbound } from '@/types/gateway';
import type { Message } from '@/types/message';
import type { Task } from '@/types/task';
import type { AgentStatus } from '@/types/agent';
import { parseRichContent } from '@/services/gateway/protocols';
import { useMessageStore } from '@/stores/useMessageStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { generateId } from '@/utils/formatters';

interface ChatMessagePayload {
  agentId: string;
  conversationId: string;
  content: string;
  timestamp?: string;
}

interface ChatStreamPayload {
  conversationId: string;
  agentId: string;
  delta: string;
  done?: boolean;
}

interface ChatStatusPayload {
  agentId: string;
  status: 'thinking' | 'idle';
}

interface AgentStatusPayload {
  agentId: string;
  status: AgentStatus;
}

interface TaskUpdatePayload {
  task: Partial<Task> & { id: string };
}

export function routeMessage(msg: WSInbound): void {
  switch (msg.type) {
    case 'chat.message':
      handleChatMessage(msg.payload as ChatMessagePayload);
      break;
    case 'chat.stream':
      handleChatStream(msg.payload as ChatStreamPayload);
      break;
    case 'chat.status':
      handleChatStatus(msg.payload as ChatStatusPayload);
      break;
    case 'agent.status':
      handleAgentStatus(msg.payload as AgentStatusPayload);
      break;
    case 'task.update':
      handleTaskUpdate(msg.payload as TaskUpdatePayload);
      break;
    default:
      console.warn('[MessageRouter] Unhandled message type:', msg.type);
  }
}

function handleChatMessage(payload: ChatMessagePayload): void {
  const { text, richBlocks } = parseRichContent(payload.content);

  const message: Message = {
    id: generateId(),
    conversationId: payload.conversationId,
    role: 'agent',
    content: text,
    richContent: richBlocks.length > 0 ? richBlocks : undefined,
    timestamp: payload.timestamp ? new Date(payload.timestamp) : new Date(),
    status: 'delivered',
  };

  useMessageStore.getState().addMessage(payload.conversationId, message);

  // Finalize any ongoing streaming message
  const streaming = useMessageStore.getState().streamingMessage;
  if (streaming && streaming.conversationId === payload.conversationId) {
    useMessageStore.getState().setStreamingMessage(null);
  }

  // Update agent's last message preview
  useAgentStore.getState().updateAgent(payload.agentId, {
    lastMessage: text.slice(0, 100),
    lastMessageAt: new Date(),
    status: 'online',
  });
}

function handleChatStream(payload: ChatStreamPayload): void {
  const store = useMessageStore.getState();
  const current = store.streamingMessage;

  if (payload.done) {
    if (current) {
      const { text, richBlocks } = parseRichContent(current.content);
      const finalMessage: Message = {
        ...current,
        content: text,
        richContent: richBlocks.length > 0 ? richBlocks : undefined,
        status: 'delivered',
      };
      store.addMessage(current.conversationId, finalMessage);
      store.setStreamingMessage(null);
    }

    useAgentStore.getState().setAgentStatus(payload.agentId, 'online');
    return;
  }

  if (!current || current.conversationId !== payload.conversationId) {
    const streamMsg: Message = {
      id: generateId(),
      conversationId: payload.conversationId,
      role: 'agent',
      content: payload.delta,
      timestamp: new Date(),
      status: 'sending',
    };
    store.setStreamingMessage(streamMsg);
  } else {
    store.appendStreamContent(payload.delta);
  }
}

function handleChatStatus(payload: ChatStatusPayload): void {
  const status: AgentStatus = payload.status === 'thinking' ? 'thinking' : 'online';
  useAgentStore.getState().setAgentStatus(payload.agentId, status);
}

function handleAgentStatus(payload: AgentStatusPayload): void {
  useAgentStore.getState().setAgentStatus(payload.agentId, payload.status);
}

function handleTaskUpdate(payload: TaskUpdatePayload): void {
  const { task } = payload;
  const store = useTaskStore.getState();
  const existing = store.tasks.find((t) => t.id === task.id);

  if (existing) {
    store.updateTask(task.id, {
      ...task,
      updatedAt: new Date(),
    });
  } else if (isFullTask(task)) {
    store.addTask({
      ...task,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Task);
  }
}

function isFullTask(task: Partial<Task> & { id: string }): boolean {
  return typeof task.title === 'string' && typeof task.agentId === 'string' && typeof task.status === 'string';
}
