import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Check } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useGroupStore } from '@/stores/useGroupStore';
import { useTranslation } from '@/config/i18n';
import type { AgentGroup } from '@/types/group';

/* ------------------------------------------------------------------ */
/*  Emoji picker (simple inline grid)                                  */
/* ------------------------------------------------------------------ */

const EMOJI_OPTIONS = [
  '\u{1F680}', '\u{1F4A1}', '\u{1F525}', '\u{2B50}', '\u{1F3AF}',
  '\u{1F916}', '\u{1F4AC}', '\u{1F4E1}', '\u{1F9E0}', '\u{26A1}',
  '\u{1F30D}', '\u{1F48E}', '\u{1F389}', '\u{1F6E0}', '\u{1F50D}',
  '\u{1F3B5}', '\u{1F4DD}', '\u{2764}', '\u{1F31F}', '\u{1F3C6}',
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface GroupCreatorProps {
  onCreated?: (group: AgentGroup) => void;
  onCancel?: () => void;
}

export default function GroupCreator({ onCreated, onCancel }: GroupCreatorProps) {
  const t = useTranslation();
  const agents = useAgentStore((s) => s.agents);
  const createGroup = useGroupStore((s) => s.createGroup);

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(EMOJI_OPTIONS[0]);
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());
  const [showEmoji, setShowEmoji] = useState(false);

  const canCreate = name.trim().length > 0 && selectedAgentIds.size >= 2;

  const toggleAgent = (id: string) => {
    setSelectedAgentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCreate = () => {
    if (!canCreate) return;
    const group: AgentGroup = {
      id: crypto.randomUUID(),
      name: name.trim(),
      avatar,
      agentIds: Array.from(selectedAgentIds),
      createdAt: new Date(),
    };
    createGroup(group);
    onCreated?.(group);
  };

  const selectedCount = selectedAgentIds.size;

  return (
    <motion.div
      className="w-full max-w-md mx-auto rounded-2xl border border-[var(--border-primary)] overflow-hidden"
      style={{ background: 'var(--bg-secondary)' }}
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 28, stiffness: 350 }}
    >
      {/* header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-primary)]">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/15 flex items-center justify-center">
          <Users size={18} className="text-[var(--accent)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t('group.create')}</h3>
          <p className="text-[11px] text-[var(--text-tertiary)]">{t('group.selectMin')}</p>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* name + avatar */}
        <div className="flex items-center gap-3">
          {/* avatar button */}
          <div className="relative">
            <button
              className="w-10 h-10 rounded-xl border border-[var(--border-primary)]
                         flex items-center justify-center text-xl
                         hover:border-[var(--accent)] transition-colors"
              onClick={() => setShowEmoji((v) => !v)}
            >
              {avatar}
            </button>
            {showEmoji && (
              <motion.div
                className="absolute top-full left-0 mt-1 z-50 p-2 rounded-xl border border-[var(--border-primary)]
                           shadow-xl grid grid-cols-5 gap-1"
                style={{ background: 'var(--bg-primary)' }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.12 }}
              >
                {EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg
                               hover:bg-[var(--bg-tertiary)] transition-colors
                               ${e === avatar ? 'ring-2 ring-[var(--accent)]' : ''}`}
                    onClick={() => {
                      setAvatar(e);
                      setShowEmoji(false);
                    }}
                  >
                    {e}
                  </button>
                ))}
              </motion.div>
            )}
          </div>

          {/* name input */}
          <input
            type="text"
            placeholder={t('group.namePlaceholder')}
            className="flex-1 bg-[var(--bg-tertiary)] rounded-xl px-3 py-2.5 text-sm
                       text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]
                       border border-transparent focus:border-[var(--accent)] outline-none transition-colors"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
          />
        </div>

        {/* agent list */}
        <div>
          <p className="text-[11px] font-medium text-[var(--text-tertiary)] mb-2 uppercase tracking-wider">
            {t('group.agentsSelected').replace('{0}', String(selectedCount))}
          </p>
          <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1">
            {agents.map((agent) => {
              const checked = selectedAgentIds.has(agent.id);
              return (
                <button
                  key={agent.id}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors
                    ${checked
                      ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/30'
                      : 'border border-transparent hover:bg-[var(--bg-tertiary)]'
                    }`}
                  onClick={() => toggleAgent(agent.id)}
                >
                  {/* checkbox */}
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors
                      ${checked
                        ? 'bg-[var(--accent)] border-[var(--accent)]'
                        : 'border-[var(--border-primary)]'
                      }`}
                  >
                    {checked && <Check size={13} className="text-white" />}
                  </div>

                  <span className="text-lg">{agent.avatar}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text-primary)] truncate">{agent.name}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)] truncate">{agent.description}</p>
                  </div>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        agent.status === 'online' ? '#22c55e' :
                        agent.status === 'offline' ? '#666' : '#f59e0b',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[var(--border-primary)]">
        <button
          className="px-4 py-2 rounded-xl text-sm text-[var(--text-secondary)]
                     hover:bg-[var(--bg-tertiary)] transition-colors"
          onClick={onCancel}
        >
          {t('common.cancel')}
        </button>
        <button
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${canCreate
              ? 'bg-[var(--accent)] text-white hover:brightness-110 active:scale-[0.97]'
              : 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] cursor-not-allowed'
            }`}
          disabled={!canCreate}
          onClick={handleCreate}
        >
          {t('group.create')}
        </button>
      </div>
    </motion.div>
  );
}
