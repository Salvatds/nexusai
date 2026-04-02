import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronDown, ChevronRight, Check } from 'lucide-react';
import type { Task, TaskStatus, TaskPriority } from '@/types/task';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { Avatar } from '@/components/common/Avatar';
import { useTranslation } from '@/config/i18n';

interface TaskCardProps {
  task: Task;
}

const statusConfig: Record<TaskStatus, { label: string; bg: string; text: string }> = {
  pending: { label: 'tasks.pending', bg: 'bg-[var(--text-muted)]/15', text: 'text-[var(--text-muted)]' },
  in_progress: { label: 'tasks.in_progress', bg: 'bg-blue-500/15', text: 'text-blue-400' },
  waiting: { label: 'tasks.waiting', bg: 'bg-yellow-500/15', text: 'text-yellow-400' },
  completed: { label: 'tasks.completed', bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
  cancelled: { label: 'tasks.cancelled', bg: 'bg-red-500/15', text: 'text-red-400' },
};

const priorityDot: Record<TaskPriority, React.ReactNode> = {
  low: null,
  medium: <span className="w-2 h-2 rounded-full bg-yellow-400" />,
  high: <span className="w-2 h-2 rounded-full bg-orange-500" />,
  urgent: <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />,
};

export function TaskCard({ task }: TaskCardProps) {
  const t = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const agent = useAgentStore((s) => s.getAgent(task.agentId));
  const setTaskStatus = useTaskStore((s) => s.setTaskStatus);
  const status = statusConfig[task.status];
  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const isCompleted = task.status === 'completed';

  const handleToggleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTaskStatus(task.id, isCompleted ? 'pending' : 'completed');
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="group rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--border-default)] transition-all duration-200"
    >
      <div
        className="flex items-start gap-3 p-3.5 cursor-pointer"
        onClick={() => hasSubtasks && setExpanded(!expanded)}
      >
        {/* Checkbox */}
        <button
          onClick={handleToggleComplete}
          className={`mt-0.5 shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
            isCompleted
              ? 'bg-emerald-500 border-emerald-500'
              : 'border-[var(--border-default)] hover:border-[var(--accent-primary)]'
          }`}
        >
          {isCompleted && <Check size={12} className="text-white" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {priorityDot[task.priority]}
            <span
              className={`text-sm font-medium truncate ${
                isCompleted ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {task.title}
            </span>
          </div>

          {task.description && (
            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status badge */}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${status.bg} ${status.text}`}>
              {t(status.label)}
            </span>

            {/* Tags */}
            {task.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
              >
                {tag}
              </span>
            ))}
            {task.tags.length > 2 && (
              <span className="text-[10px] text-[var(--text-muted)]">
                +{task.tags.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {agent && (
            <Avatar
              emoji={agent.avatar}
              name={agent.name}
              color={agent.color}
              size="sm"
            />
          )}

          {task.dueDate && (
            <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
              <Calendar size={10} />
              {formatDate(task.dueDate)}
            </div>
          )}

          {hasSubtasks && (
            <div className="text-[var(--text-muted)]">
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </div>
          )}
        </div>
      </div>

      {/* Subtasks */}
      <AnimatePresence>
        {expanded && hasSubtasks && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3 pt-0 ml-8 border-t border-[var(--border-subtle)]">
              <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mt-2.5 mb-1.5">
                {t('tasks.subtasks')}
              </p>
              {task.subtasks!.map((sub) => (
                <div key={sub.id} className="flex items-center gap-2 py-1">
                  <span
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                      sub.completed
                        ? 'bg-emerald-500/20 border-emerald-500/40'
                        : 'border-[var(--border-default)]'
                    }`}
                  >
                    {sub.completed && <Check size={8} className="text-emerald-400" />}
                  </span>
                  <span
                    className={`text-xs ${
                      sub.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {sub.title}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
