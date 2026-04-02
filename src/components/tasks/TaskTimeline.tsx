import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Circle, Clock } from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { Avatar } from '@/components/common/Avatar';
import { useTranslation } from '@/config/i18n';
import type { Task } from '@/types/task';

interface TaskGroup {
  label: string;
  tasks: Task[];
}

function getDateGroup(date: Date): string {
  const now = new Date();
  const d = new Date(date);
  const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

  if (diff === 0 && now.getDate() === d.getDate()) return 'tasks.timeline.today';
  if (diff <= 1 && now.getDate() - d.getDate() === 1) return 'tasks.timeline.yesterday';
  if (diff < 7) return 'tasks.timeline.thisWeek';
  return 'tasks.timeline.older';
}

const statusIcon: Record<string, React.ReactNode> = {
  completed: <Check size={12} className="text-emerald-400" />,
  in_progress: <Clock size={12} className="text-blue-400 animate-pulse" />,
  pending: <Circle size={12} className="text-[var(--text-muted)]" />,
  waiting: <Clock size={12} className="text-yellow-400" />,
  cancelled: <Circle size={12} className="text-red-400" />,
};

export function TaskTimeline() {
  const t = useTranslation();
  const tasks = useTaskStore((s) => s.tasks);
  const getAgent = useAgentStore((s) => s.getAgent);

  const groups = useMemo<TaskGroup[]>(() => {
    const sorted = [...tasks].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    const map = new Map<string, Task[]>();
    const order = ['tasks.timeline.today', 'tasks.timeline.yesterday', 'tasks.timeline.thisWeek', 'tasks.timeline.older'];

    for (const task of sorted) {
      const key = getDateGroup(task.updatedAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(task);
    }

    return order
      .filter((key) => map.has(key))
      .map((key) => ({ label: key, tasks: map.get(key)! }));
  }, [tasks]);

  if (tasks.length === 0) return null;

  return (
    <div className="flex flex-col gap-6 px-5 py-4">
      {groups.map((group) => (
        <div key={group.label}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
            {t(group.label)}
          </h3>

          <div className="relative ml-3">
            {/* Vertical line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-[var(--border-subtle)]" />

            <div className="flex flex-col gap-1">
              {group.tasks.map((task, idx) => {
                const agent = getAgent(task.agentId);
                const isCompleted = task.status === 'completed';

                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center gap-3 py-2 pl-0 relative"
                  >
                    {/* Dot */}
                    <div
                      className={`relative z-10 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-500/20 ring-2 ring-emerald-500/30'
                          : 'bg-[var(--bg-secondary)] ring-2 ring-[var(--border-default)]'
                      }`}
                    >
                      {statusIcon[task.status]}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex items-center gap-2">
                      <span
                        className={`text-sm truncate ${
                          isCompleted
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    {/* Agent avatar */}
                    {agent && (
                      <Avatar
                        emoji={agent.avatar}
                        name={agent.name}
                        color={agent.color}
                        size="sm"
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
