import type { AgentStatus } from '@/types/agent';
import { useTranslation } from '@/config/i18n';

interface AgentStatusBadgeProps {
  status: AgentStatus;
}

const statusColors: Record<AgentStatus, string> = {
  online: 'var(--accent-success)',
  offline: 'var(--text-muted)',
  thinking: 'var(--accent-warning)',
  speaking: 'var(--accent-info)',
  error: 'var(--accent-danger)',
};

const statusKeys: Record<AgentStatus, string> = {
  online: 'status.online',
  offline: 'status.offline',
  thinking: 'status.thinking',
  speaking: 'status.speaking',
  error: 'status.error',
};

export function AgentStatusBadge({ status }: AgentStatusBadgeProps) {
  const t = useTranslation();
  const color = statusColors[status];
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`w-2 h-2 rounded-full ${status === 'thinking' || status === 'speaking' ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span className="text-xs" style={{ color }}>
        {t(statusKeys[status])}
      </span>
    </div>
  );
}
