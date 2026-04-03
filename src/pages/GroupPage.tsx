import { useState, useCallback, useEffect } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { useGroupStore } from '@/stores/useGroupStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useGateway } from '@/hooks/useGateway';
import { useMessageStore } from '@/stores/useMessageStore';
import GroupChat, { type GroupMessage } from '@/components/agents/GroupChat';
import { generateId } from '@/utils/formatters';
import { t } from '@/config/i18n';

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
    const converted: GroupMessage[] = storeMessages.map((m) => ({
      id: m.id,
      agentId: m.role === 'user' ? 'user' : (m.metadata as Record<string, unknown>)?.agentId as string ?? 'unknown',
      role: m.role === 'agent' ? 'agent' : 'user',
      content: m.content,
      timestamp: new Date(m.timestamp),
    }));
    setMessages(converted);
  }, [storeMessages, isConnected]);

  const handleSend = useCallback((text: string) => {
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
      send({
        type: 'chat.send',
        session: `group-${group.id}`,
        content: { text },
      });
    } else {
      // Demo mode: simulate responses from group agents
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
            content: getGroupResponse(idx),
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

function getGroupResponse(index: number): string {
  const pools: string[][] = [
    [t('group.demo.first.0'), t('group.demo.first.1'), t('group.demo.first.2')],
    [t('group.demo.second.0'), t('group.demo.second.1'), t('group.demo.second.2')],
    [t('group.demo.third.0'), t('group.demo.third.1'), t('group.demo.third.2')],
  ];
  const pool = pools[Math.min(index, pools.length - 1)];
  return pool[Math.floor(Math.random() * pool.length)];
}
