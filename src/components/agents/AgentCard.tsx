import type { Agent } from '@/types/agent';
import { AgentIcon } from './AgentIcon';
import { VolumeX, Ban } from 'lucide-react';

interface AgentCardProps {
  agent: Agent;
  selected: boolean;
  onClick: () => void;
}

export function AgentCard({ agent, selected, onClick }: AgentCardProps) {
  return (
    <button
      onClick={onClick}
      aria-label={`Open chat with ${agent.name}`}
      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl my-0.5
        transition-all duration-200 text-left cursor-pointer group
        ${agent.blocked ? 'opacity-40' : ''}
        ${selected
          ? 'bg-[var(--surface-active)] border-l-2 border-l-[var(--accent-primary)] shadow-[inset_0_0_20px_color-mix(in_srgb,var(--accent-primary)_8%,transparent)]'
          : 'border-l-2 border-l-transparent hover:bg-[var(--surface-hover)]'
        }`}
    >
      <div className="relative">
        <AgentIcon
          name={agent.name}
          color={agent.color}
          size={44}
          profileImage={agent.profileImage}
        />
        {/* Online indicator glow */}
        {agent.status === 'online' && !agent.blocked && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[var(--bg-secondary)] shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
        )}
        {/* Blocked overlay */}
        {agent.blocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
            <Ban size={20} className="text-red-400" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-semibold text-[var(--text-primary)] truncate tracking-wide flex items-center gap-1.5">
          {agent.name}
          {agent.muted && <VolumeX size={12} className="text-[var(--text-muted)] shrink-0" />}
        </span>
        <span className="text-xs text-[var(--text-secondary)] truncate block mt-0.5 opacity-70 group-hover:opacity-100 transition-opacity">
          {agent.role || agent.description}
        </span>
      </div>
      {!agent.blocked && agent.status !== 'online' && (
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            agent.status === 'thinking' || agent.status === 'speaking' ? 'bg-amber-400 animate-pulse' :
            agent.status === 'error' ? 'bg-red-400' :
            'bg-[var(--text-muted)]/40'
          }`}
        />
      )}
    </button>
  );
}
