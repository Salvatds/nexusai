import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, GripVertical } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTranslation } from '@/config/i18n';
import type { Agent } from '@/types/agent';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SplitViewProps {
  /** Render function for each panel's chat content */
  renderChat: (agentId: string) => React.ReactNode;
  /** Called when the user closes split view */
  onClose?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Agent selector dropdown                                            */
/* ------------------------------------------------------------------ */

function AgentSelector({
  agents,
  selectedId,
  onChange,
}: {
  agents: Agent[];
  selectedId: string | null;
  onChange: (id: string) => void;
}) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const selected = agents.find((a) => a.id === selectedId);

  return (
    <div ref={ref} className="relative">
      <button
        className="flex items-center gap-2 rounded-lg px-2.5 py-1.5
                   border border-[var(--border-primary)] text-sm
                   text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors"
        onClick={() => setOpen((v) => !v)}
      >
        {selected ? (
          <>
            <span className="text-base">{selected.avatar}</span>
            <span className="truncate max-w-[120px]">{selected.name}</span>
          </>
        ) : (
          <span className="text-[var(--text-tertiary)]">{t('split.selectAgent')}</span>
        )}
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute top-full left-0 mt-1 z-50 w-52 rounded-xl border border-[var(--border-primary)]
                       shadow-xl overflow-hidden"
            style={{ background: 'var(--bg-secondary)' }}
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
          >
            <div className="max-h-[240px] overflow-y-auto py-1">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors
                    ${agent.id === selectedId
                      ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                    }`}
                  onClick={() => {
                    onChange(agent.id);
                    setOpen(false);
                  }}
                >
                  <span className="text-base">{agent.avatar}</span>
                  <span className="truncate">{agent.name}</span>
                  <span
                    className="ml-auto w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        agent.status === 'online' ? '#22c55e' :
                        agent.status === 'offline' ? '#666' : '#f59e0b',
                    }}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SplitView                                                          */
/* ------------------------------------------------------------------ */

export default function SplitView({ renderChat, onClose }: SplitViewProps) {
  const agents = useAgentStore((s) => s.agents);
  const [leftAgentId, setLeftAgentId] = useState<string | null>(agents[0]?.id ?? null);
  const [rightAgentId, setRightAgentId] = useState<string | null>(agents[1]?.id ?? null);
  const [splitRatio, setSplitRatio] = useState(0.5); // 0..1
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  /* ----- drag divider ----- */
  const onDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    dragging.current = true;
    e.preventDefault();

    const onMove = (ev: MouseEvent | TouchEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = 'touches' in ev ? ev.touches[0].clientX : ev.clientX;
      const ratio = (clientX - rect.left) / rect.width;
      setSplitRatio(Math.max(0.2, Math.min(0.8, ratio)));
    };
    const onEnd = () => {
      dragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchend', onEnd);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);
  }, []);

  return (
    <motion.div
      ref={containerRef}
      className="flex h-full w-full overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* ---- Left panel ---- */}
      <motion.div
        className="flex flex-col h-full min-w-0 overflow-hidden"
        style={{ width: `${splitRatio * 100}%` }}
        layout
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        <PanelHeader
          agents={agents}
          selectedId={leftAgentId}
          onSelect={setLeftAgentId}
          onClosePanel={onClose}
        />
        <div className="flex-1 overflow-hidden">
          {leftAgentId ? renderChat(leftAgentId) : <EmptyPanel />}
        </div>
      </motion.div>

      {/* ---- Divider ---- */}
      <div
        className="relative shrink-0 w-1.5 cursor-col-resize group
                   flex items-center justify-center hover:bg-[var(--accent)]/20 transition-colors"
        style={{ background: 'var(--border-primary)' }}
        onMouseDown={onDragStart}
        onTouchStart={onDragStart}
      >
        <GripVertical
          size={14}
          className="absolute text-[var(--text-tertiary)] group-hover:text-[var(--accent)] transition-colors"
        />
      </div>

      {/* ---- Right panel ---- */}
      <motion.div
        className="flex flex-col h-full min-w-0 overflow-hidden"
        style={{ width: `${(1 - splitRatio) * 100}%` }}
        layout
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        <PanelHeader
          agents={agents}
          selectedId={rightAgentId}
          onSelect={setRightAgentId}
          onClosePanel={onClose}
        />
        <div className="flex-1 overflow-hidden">
          {rightAgentId ? renderChat(rightAgentId) : <EmptyPanel />}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Panel header                                                       */
/* ------------------------------------------------------------------ */

function PanelHeader({
  agents,
  selectedId,
  onSelect,
  onClosePanel,
}: {
  agents: Agent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClosePanel?: () => void;
}) {
  const t = useTranslation();
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 border-b border-[var(--border-primary)] shrink-0"
      style={{ background: 'var(--bg-secondary)' }}
    >
      <AgentSelector agents={agents} selectedId={selectedId} onChange={onSelect} />
      <div className="flex-1" />
      {onClosePanel && (
        <button
          className="p-1 rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)]
                     hover:bg-[var(--bg-tertiary)] transition-colors"
          onClick={onClosePanel}
          title={t('common.close')}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty panel placeholder                                            */
/* ------------------------------------------------------------------ */

function EmptyPanel() {
  const t = useTranslation();
  return (
    <div className="flex items-center justify-center h-full text-[var(--text-tertiary)] text-sm">
      {t('split.selectAgent')}
    </div>
  );
}
