import { X, SlidersHorizontal } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTranslation } from '@/config/i18n';
import type { TaskStatus, TaskPriority } from '@/types/task';

interface TaskFiltersProps {
  agentFilter: string | null;
  statusFilters: TaskStatus[];
  priorityFilters: TaskPriority[];
  sortBy: 'date' | 'priority' | 'status';
  onAgentChange: (agentId: string | null) => void;
  onStatusToggle: (status: TaskStatus) => void;
  onPriorityToggle: (priority: TaskPriority) => void;
  onSortChange: (sort: 'date' | 'priority' | 'status') => void;
  onClear: () => void;
}

const statuses: { value: TaskStatus; labelKey: string; color: string }[] = [
  { value: 'pending', labelKey: 'tasks.pending', color: 'bg-gray-500' },
  { value: 'in_progress', labelKey: 'tasks.in_progress', color: 'bg-blue-500' },
  { value: 'waiting', labelKey: 'tasks.waiting', color: 'bg-yellow-500' },
  { value: 'completed', labelKey: 'tasks.completed', color: 'bg-emerald-500' },
  { value: 'cancelled', labelKey: 'tasks.cancelled', color: 'bg-red-500' },
];

const priorityOptions: { value: TaskPriority; labelKey: string; color: string }[] = [
  { value: 'low', labelKey: 'tasks.priority.low', color: 'bg-gray-400' },
  { value: 'medium', labelKey: 'tasks.priority.medium', color: 'bg-yellow-400' },
  { value: 'high', labelKey: 'tasks.priority.high', color: 'bg-orange-500' },
  { value: 'urgent', labelKey: 'tasks.priority.urgent', color: 'bg-red-500' },
];

const sortOptions: { value: 'date' | 'priority' | 'status'; labelKey: string }[] = [
  { value: 'date', labelKey: 'tasks.sort.date' },
  { value: 'priority', labelKey: 'tasks.sort.priority' },
  { value: 'status', labelKey: 'tasks.sort.status' },
];

export function TaskFilters({
  agentFilter,
  statusFilters,
  priorityFilters,
  sortBy,
  onAgentChange,
  onStatusToggle,
  onPriorityToggle,
  onSortChange,
  onClear,
}: TaskFiltersProps) {
  const t = useTranslation();
  const agents = useAgentStore((s) => s.agents);
  const hasFilters = agentFilter || statusFilters.length > 0 || priorityFilters.length > 0;

  return (
    <div className="flex flex-col gap-4 p-4 bg-[var(--bg-secondary)] rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
          <SlidersHorizontal size={14} />
          {t('common.filter')}
        </div>
        {hasFilters && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-[var(--accent-danger)] hover:underline cursor-pointer"
          >
            <X size={12} />
            {t('tasks.filter.clear')}
          </button>
        )}
      </div>

      {/* Agent filter */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('tasks.filter.agent')}
        </label>
        <select
          value={agentFilter ?? ''}
          onChange={(e) => onAgentChange(e.target.value || null)}
          className="w-full px-2.5 py-1.5 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] cursor-pointer"
        >
          <option value="">{t('common.all')}</option>
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.avatar} {a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Status chips */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('tasks.filter.status')}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {statuses.map((s) => {
            const active = statusFilters.includes(s.value);
            return (
              <button
                key={s.value}
                onClick={() => onStatusToggle(s.value)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.color}`} />
                {t(s.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Priority chips */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('tasks.filter.priority')}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {priorityOptions.map((p) => {
            const active = priorityFilters.includes(p.value);
            return (
              <button
                key={p.value}
                onClick={() => onPriorityToggle(p.value)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${p.color}`} />
                {t(p.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('common.sort')}
        </label>
        <div className="flex gap-1.5">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSortChange(opt.value)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all cursor-pointer ${
                sortBy === opt.value
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {t(opt.labelKey)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
