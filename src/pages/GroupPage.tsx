import { useState, useCallback, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useGroupStore } from '@/stores/useGroupStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useGateway } from '@/hooks/useGateway';
import { useMessageStore } from '@/stores/useMessageStore';
import GroupChat, { type GroupMessage } from '@/components/agents/GroupChat';
import { generateId } from '@/utils/formatters';
import { useNavigate } from 'react-router-dom';

export function GroupPage() {
  const { groupId } = useParams<{ groupId: string }>();
  const group = useGroupStore((s) => groupId ? s.getGroup(groupId) : undefined);
  const agents = useAgentStore((s) => s.agents);
  const updateGroup = useGroupStore((s) => s.updateGroup);
  const navigate = useNavigate();
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const gatewayStatus = useGatewayStore((s) => s.status);
  const { send } = useGateway();
  const isConnected = gatewayStatus === 'connected';

  // Listen for incoming messages from MessageRouter for this group
  const allStoreMessages = useMessageStore((s) => s.messages);
  const groupConvId = groupId ? `group-${groupId}` : '';
  const storeMessages = allStoreMessages[groupConvId];

  useEffect(() => {
    if (!storeMessages || !isConnected) return;
    // Convert store messages to GroupMessage format
    const converted: GroupMessage[] = storeMessages.map((m) => ({
      id: m.id,
      agentId: m.role === 'user' ? 'user' : (m.metadata as any)?.agentId ?? 'unknown',
      role: m.role === 'agent' ? 'agent' : 'user',
      content: m.content,
      timestamp: new Date(m.timestamp),
    }));
    setMessages(converted);
  }, [storeMessages, isConnected]);

  const handleSend = useCallback((text: string) => {
    // Add user message
    const userMsg: GroupMessage = {
      id: generateId(),
      agentId: 'user',
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    if (!group) return;

    if (isConnected) {
      // Send through real gateway — responses come via MessageRouter
      send({
        type: 'chat.send',
        session: `group-${group.id}`,
        content: { text },
      });
    } else {
      // Fallback: simulate responses from group agents (demo mode)
      const respondingAgents = group.agentIds
        .map((id) => agents.find((a) => a.id === id))
        .filter(Boolean);

      respondingAgents.forEach((agent, idx) => {
        if (!agent) return;
        setTimeout(() => {
          const response: GroupMessage = {
            id: generateId(),
            agentId: agent.id,
            role: 'agent',
            content: getGroupResponse(text, agent.name, idx),
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, response]);
        }, 800 + idx * 1200 + Math.random() * 800);
      });
    }

    updateGroup(group.id, { lastMessageAt: new Date() });
  }, [group, agents, updateGroup, isConnected, send]);

  if (!groupId || !group) {
    return <Navigate to="/" replace />;
  }

  return (
    <GroupChat
      groupId={groupId}
      messages={messages}
      onSend={handleSend}
      onBack={() => navigate('/')}
    />
  );
}

function getGroupResponse(_input: string, _agentName: string, index: number): string {
  const responses: string[][] = [
    // First agent responses
    [
      `Desde mi perspectiva, creo que podemos abordar esto de manera estructurada. ¿Qué opinan los demás?`,
      `He analizado la solicitud. Aquí van mis ideas iniciales sobre el tema.`,
      `Interesante pregunta. Déjame compartir lo que sé al respecto.`,
    ],
    // Second agent responses
    [
      `Estoy de acuerdo con lo anterior y añadiría que también podríamos considerar alternativas.`,
      `Complementando lo que se ha dicho, tengo datos adicionales que podrían ser útiles.`,
      `Mi análisis sugiere un enfoque ligeramente diferente. Veamos los pros y contras.`,
    ],
    // Third+ agent responses
    [
      `Resumiendo las contribuciones del grupo, creo que tenemos un plan sólido.`,
      `Aporto una perspectiva adicional que podría enriquecer la discusión.`,
      `Basándome en la experiencia del equipo, propongo lo siguiente.`,
    ],
  ];

  const pool = responses[Math.min(index, responses.length - 1)];
  return pool[Math.floor(Math.random() * pool.length)];
}
