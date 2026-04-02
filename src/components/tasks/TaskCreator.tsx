import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useTaskStore } from '@/stores/useTaskStore';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTranslation } from '@/config/i18n';
import type { TaskPriority } from '@/types/task';

interface TaskCreatorProps {
  open: boolean;
  onClose: () => void;
}

const priorities: { value: TaskPriority; labelKey: string; color: string }[] = [
  { value: 'low', labelKey: 'tasks.priority.low', color: 'bg-gray-500' },
  { value: 'medium', labelKey: 'tasks.priority.medium', color: 'bg-yellow-500' },
  { value: 'high', labelKey: 'tasks.priority.high', color: 'bg-orange-500' },
  { value: 'urgent', labelKey: 'tasks.priority.urgent', color: 'bg-red-500' },
];

export function TaskCreator({ open, onClose }: TaskCreatorProps) {
  const t = useTranslation();
  const addTask = useTaskStore((s) => s.addTask);
  const agents = useAgentStore((s) => s.agents);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [agentId, setAgentId] = useState(agents[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const handleCreate = () => {
    if (!title.trim()) return;

    addTask({
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim() || undefined,
      agentId,
      status: 'pending',
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      subtasks: [],
    });

    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setAgentId(agents[0]?.id ?? '');
    setDueDate('');
    setTagsInput('');
  };

  return (
    <Modal open={open} onClose={onClose} title={t('tasks.create.title')} size="md">
      <div className="flex flex-col gap-4">
        {/* Title */}
        <Input
          label={t('tasks.create.name')}
          placeholder={t('tasks.create.name.placeholder')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            {t('tasks.create.description')}
          </label>
          <textarea
            className="w-full px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors duration-150 resize-none"
            rows={3}
            placeholder={t('tasks.create.description.placeholder')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Priority */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            {t('tasks.create.priority')}
          </label>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button
                key={p.value}
                onClick={() => setPriority(p.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  priority === p.value
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${p.color}`} />
                {t(p.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {/* Agent selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            {t('tasks.create.agent')}
          </label>
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.avatar} {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Due date */}
        <Input
          label={t('tasks.create.dueDate')}
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        {/* Tags */}
        <Input
          label={t('tasks.create.tags')}
          placeholder={t('tasks.create.tags.placeholder')}
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleCreate} disabled={!title.trim()}>
            {t('common.create')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
