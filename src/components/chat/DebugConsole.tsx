import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/config/i18n';
import {
  X,
  Trash2,
  Pause,
  Play,
  Filter,
  ArrowRight,
  ArrowLeft,
  GripHorizontal,
  FileJson,
  Globe,
  Radio,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type TabId = 'raw' | 'network' | 'events';

type Direction = 'inbound' | 'outbound';

export interface DebugEntry {
  id: string;
  tab: TabId;
  timestamp: Date;
  direction: Direction;
  content: string;
  label?: string;
}

interface DebugConsoleProps {
  entries: DebugEntry[];
  onClear?: () => void;
  onClose?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Tabs config                                                        */
/* ------------------------------------------------------------------ */

const TABS: { id: TabId; label: string; icon: typeof FileJson }[] = [
  { id: 'raw', label: 'Raw Messages', icon: FileJson },
  { id: 'network', label: 'Network', icon: Globe },
  { id: 'events', label: 'Events', icon: Radio },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DebugConsole({ entries, onClear, onClose }: DebugConsoleProps) {
  const t = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('raw');
  const [filterText, setFilterText] = useState('');
  const [autoscroll, setAutoscroll] = useState(true);
  const [height, setHeight] = useState(260);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const startY = useRef(0);
  const startH = useRef(0);

  /* ----- filtered entries ----- */
  const filtered = entries.filter((e) => {
    if (e.tab !== activeTab) return false;
    if (!filterText) return true;
    const lower = filterText.toLowerCase();
    return (
      e.content.toLowerCase().includes(lower) ||
      (e.label?.toLowerCase().includes(lower) ?? false)
    );
  });

  /* ----- autoscroll ----- */
  useEffect(() => {
    if (autoscroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filtered.length, autoscroll]);

  /* ----- drag resize ----- */
  const onDragStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      dragging.current = true;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      startY.current = clientY;
      startH.current = height;

      const onMove = (ev: MouseEvent | TouchEvent) => {
        if (!dragging.current) return;
        const cy = 'touches' in ev ? ev.touches[0].clientY : ev.clientY;
        const delta = startY.current - cy;
        setHeight(Math.max(120, Math.min(600, startH.current + delta)));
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
    },
    [height]
  );

  /* ------------------------------------------------------------------ */
  /*  Render                                                             */
  /* ------------------------------------------------------------------ */

  return (
    <motion.div
      className="flex flex-col border-t border-[var(--border-primary)] overflow-hidden"
      style={{ height, background: '#0d0d12' }}
      initial={{ height: 0 }}
      animate={{ height }}
      transition={{ duration: 0.2 }}
    >
      {/* resize handle */}
      <div
        className="flex justify-center py-1 cursor-ns-resize hover:bg-white/5 transition-colors select-none"
        onMouseDown={onDragStart}
        onTouchStart={onDragStart}
      >
        <GripHorizontal size={14} className="text-[#555]" />
      </div>

      {/* toolbar */}
      <div className="flex items-center gap-1 px-3 pb-1.5 shrink-0">
        {/* tabs */}
        <div className="flex items-center gap-0.5 mr-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors
                  ${isActive
                    ? 'bg-white/10 text-white'
                    : 'text-[#888] hover:text-[#ccc] hover:bg-white/5'
                  }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={12} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* filter */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0 max-w-[220px] rounded-md border border-[#333] px-2 py-1">
          <Filter size={11} className="text-[#666] shrink-0" />
          <input
            type="text"
            placeholder={t('debug.filter')}
            className="flex-1 bg-transparent text-[11px] text-[#ccc] placeholder:text-[#555] outline-none font-mono"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <button
            className={`p-1 rounded transition-colors ${autoscroll ? 'text-emerald-400' : 'text-[#666]'} hover:bg-white/5`}
            onClick={() => setAutoscroll((v) => !v)}
            title={autoscroll ? t('debug.pauseScroll') : t('debug.resumeScroll')}
          >
            {autoscroll ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            className="p-1 rounded text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-colors"
            onClick={onClear}
            title={t('debug.clear')}
          >
            <Trash2 size={13} />
          </button>
          <button
            className="p-1 rounded text-[#666] hover:text-[#ccc] hover:bg-white/5 transition-colors"
            onClick={onClose}
            title={t('common.close')}
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* entries list */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-2 font-mono text-[11px] leading-relaxed
                   scrollbar-thin scrollbar-thumb-[#333] scrollbar-track-transparent"
      >
        {filtered.length === 0 && (
          <p className="text-[#555] py-4 text-center text-[10px]">{t('debug.noEntries')}</p>
        )}
        {filtered.map((entry) => (
          <div key={entry.id} className="flex gap-2 py-0.5 hover:bg-white/[0.02]">
            {/* timestamp */}
            <span className="shrink-0 text-[#555] select-none w-[72px]">
              {formatTime(entry.timestamp)}
            </span>
            {/* direction arrow */}
            <span className="shrink-0 w-4">
              {entry.direction === 'outbound' ? (
                <ArrowRight size={11} className="text-blue-400 mt-[2px]" />
              ) : (
                <ArrowLeft size={11} className="text-emerald-400 mt-[2px]" />
              )}
            </span>
            {/* label */}
            {entry.label && (
              <span className="shrink-0 text-yellow-500/80 mr-1">[{entry.label}]</span>
            )}
            {/* content */}
            <span className="text-[#bbb] break-all whitespace-pre-wrap min-w-0">{entry.content}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  const ms = String(d.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}
