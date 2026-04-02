import type { Agent } from '@/types/agent';
import { Avatar } from '@/components/common/Avatar';

interface AgentAvatarProps {
  agent: Agent;
  size?: 'sm' | 'md' | 'lg';
}

export function AgentAvatar({ agent, size = 'md' }: AgentAvatarProps) {
  return (
    <Avatar
      src={agent.profileImage}
      emoji={agent.avatar}
      name={agent.name}
      color={agent.color}
      status={agent.status}
      size={size}
    />
  );
}
