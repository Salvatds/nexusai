import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, ClipboardList } from 'lucide-react';
import { useTaskStore } from '@/stores/useTaskStore';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { TaskCard } from './TaskCard';
import { TaskCreator } from './TaskCreator';
import { useTranslation } from '@/config/i18n';
import type { TaskStatus } from '@/types/task';

type TabFilter = 'all' | TaskStatus;

const tabs: { key: TabFilter; labelKey: string }[] = [
  { key: 'all', labelKey: 'tasks.all' },
  { key: 'pending', labelKey: 'tasks.pending' },
  { key: 'in_progress', labelKey: 'tasks.in_progress' },
  { key: 'completed', labelKey: 'tasks.completed' },
];

export function TaskPanel() {
  const t = useTranslation();
  const tasks = useTaskStore((s) => s.tasks);
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [showCreator, setShowCreator] = useState(false);

  const filtered = useMemo(() => {
    if (activeTab === 'all') return tasks;
    return tasks.filter((t) => t.status === activeTab);
  }, [tasks, activeTab]);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-primary)]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">{t('tasks.title')}</h2>
        <Button
          size="sm"
          icon={<Plus size={14} />}
          onClick={() => setShowCreator(true)}
        >
          {t('tasks.new')}
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 px-5 pt-3 pb-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={t('tasks.empty')}
            description={t('tasks.empty.desc')}
            action={{ label: t('tasks.new'), onClick: () => setShowCreator(true) }}
          />
        ) : (
          <motion.div layout className="space-y-2">
            {filtered.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </motion.div>
        )}
      </div>

      {/* Creator modal */}
      <TaskCreator open={showCreator} onClose={() => setShowCreator(false)} />
    </div>
  );
}
