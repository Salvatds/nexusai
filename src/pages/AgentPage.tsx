import { useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useAgentStore } from '@/stores/useAgentStore';
import { useConversationStore } from '@/stores/useConversationStore';
import { ChatView } from '@/components/chat/ChatView';

export function AgentPage() {
  const { agentId } = useParams<{ agentId: string }>();
  const agents = useAgentStore((s) => s.agents);
  const selectAgent = useAgentStore((s) => s.selectAgent);
  const agent = agentId ? agents.find((a) => a.id === agentId) : undefined;
  const getOrCreateConversation = useConversationStore((s) => s.getOrCreateConversation);
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);

  const conversation = agentId ? getOrCreateConversation(agentId) : undefined;

  useEffect(() => {
    if (agentId) {
      selectAgent(agentId);
    }
    if (conversation) {
      setActiveConversation(conversation.id);
    }
  }, [agentId, selectAgent, conversation, setActiveConversation]);

  if (!agentId || !agent) {
    return <Navigate to="/" replace />;
  }

  return <ChatView agent={agent} conversationId={conversation?.id ?? `conv-${agentId}`} />;
}
