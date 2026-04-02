import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MessageSquare,
  ListTodo,
  Settings,
  Bot,
  Plus,
  Trash2,
  Download,
  Mic,
  Moon,
  Sun,
  Smartphone,
  Clock,
  Command,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useTranslation } from '@/config/i18n';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PaletteCommand {
  id: string;
  icon: LucideIcon;
  label: string;
  category: string;
  shortcut?: string;
  action: () => void;
  keywords?: string[];
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const RECENT_KEY = 'nexus-recent-commands';
const MAX_RECENT = 5;

function loadRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveRecent(ids: string[]) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, MAX_RECENT)));
}

function fuzzyMatch(text: string, query: string): boolean {
  const lower = text.toLowerCase();
  const q = query.toLowerCase();
  let qi = 0;
  for (let i = 0; i < lower.length && qi < q.length; i++) {
    if (lower[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>(loadRecent);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const agents = useAgentStore((s) => s.agents);
  const selectAgent = useAgentStore((s) => s.selectAgent);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const t = useTranslation();

  /* ----- build commands list ----- */
  const commands = useMemo<PaletteCommand[]>(() => {
    const nav: PaletteCommand[] = [
      {
        id: 'nav-chats',
        icon: MessageSquare,
        label: t('cmd.goChats'),
        category: t('cmd.catNavigation'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:navigate', { detail: 'chats' })),
        keywords: ['chat', 'mensajes', 'conversaciones'],
      },
      {
        id: 'nav-tasks',
        icon: ListTodo,
        label: t('cmd.goTasks'),
        category: t('cmd.catNavigation'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:navigate', { detail: 'tasks' })),
        keywords: ['tareas', 'todo'],
      },
      {
        id: 'nav-settings',
        icon: Settings,
        label: t('cmd.goSettings'),
        category: t('cmd.catNavigation'),
        shortcut: 'Ctrl+,',
        action: () => window.dispatchEvent(new CustomEvent('nexus:open-settings')),
        keywords: ['config', 'ajustes', 'preferencias'],
      },
    ];

    const agentCmds: PaletteCommand[] = [
      ...agents.map((a) => ({
        id: `agent-${a.id}`,
        icon: Bot,
        label: `${t('cmd.openAgent')} ${a.name}`,
        category: t('cmd.catAgents'),
        action: () => selectAgent(a.id),
        keywords: [a.name.toLowerCase()],
      })),
      {
        id: 'agent-connect',
        icon: Plus,
        label: t('cmd.connectAgent'),
        category: t('cmd.catAgents'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:connect-agent')),
        keywords: ['conectar', 'nuevo', 'agente', 'añadir'],
      },
    ];

    const chatCmds: PaletteCommand[] = [
      {
        id: 'chat-clear',
        icon: Trash2,
        label: t('cmd.clearConversation'),
        category: t('cmd.catChat'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:clear-conversation')),
        keywords: ['limpiar', 'borrar'],
      },
      {
        id: 'chat-export',
        icon: Download,
        label: t('cmd.exportChat'),
        category: t('cmd.catChat'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:export-chat')),
        keywords: ['exportar', 'descargar'],
      },
      {
        id: 'chat-search',
        icon: Search,
        label: t('cmd.searchMessages'),
        category: t('cmd.catChat'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:search-messages')),
        keywords: ['buscar', 'encontrar'],
      },
    ];

    const voiceCmds: PaletteCommand[] = [
      {
        id: 'voice-mode',
        icon: Mic,
        label: t('cmd.voiceMode'),
        category: t('cmd.catVoice'),
        shortcut: 'Ctrl+Shift+V',
        action: () => window.dispatchEvent(new CustomEvent('nexus:toggle-voice')),
        keywords: ['voz', 'micro', 'hablar'],
      },
      {
        id: 'voice-note',
        icon: Mic,
        label: t('cmd.recordVoice'),
        category: t('cmd.catVoice'),
        action: () => window.dispatchEvent(new CustomEvent('nexus:record-voice-note')),
        keywords: ['grabar', 'nota', 'audio'],
      },
    ];

    const themeCmds: PaletteCommand[] = [
      {
        id: 'theme-dark',
        icon: Moon,
        label: t('cmd.themeDark'),
        category: t('cmd.catTheme'),
        action: () => setTheme('dark'),
        keywords: ['oscuro', 'dark'],
      },
      {
        id: 'theme-light',
        icon: Sun,
        label: t('cmd.themeLight'),
        category: t('cmd.catTheme'),
        action: () => setTheme('light'),
        keywords: ['claro', 'light'],
      },
      {
        id: 'theme-oled',
        icon: Smartphone,
        label: t('cmd.themeOled'),
        category: t('cmd.catTheme'),
        action: () => setTheme('oled'),
        keywords: ['oled', 'negro'],
      },
    ];

    return [...nav, ...agentCmds, ...chatCmds, ...voiceCmds, ...themeCmds];
  }, [agents, selectAgent, setTheme]);

  /* ----- filtered & grouped ----- */
  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    return commands.filter(
      (c) =>
        fuzzyMatch(c.label, query) ||
        c.keywords?.some((k) => fuzzyMatch(k, query)) ||
        fuzzyMatch(c.category, query)
    );
  }, [commands, query]);

  const recentCommands = useMemo(
    () => commands.filter((c) => recentIds.includes(c.id)),
    [commands, recentIds]
  );

  const grouped = useMemo(() => {
    const groups: Record<string, PaletteCommand[]> = {};
    for (const cmd of filtered) {
      (groups[cmd.category] ??= []).push(cmd);
    }
    return groups;
  }, [filtered]);

  const flatList = useMemo(() => {
    const items: PaletteCommand[] = [];
    if (!query.trim() && recentCommands.length > 0) {
      items.push(...recentCommands);
    }
    for (const cmds of Object.values(grouped)) {
      items.push(...cmds);
    }
    return items;
  }, [grouped, recentCommands, query]);

  /* ----- open/close handlers ----- */
  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onToggle = () => setOpen((prev) => !prev);
    const onClose = () => close();
    window.addEventListener('nexus:toggle-command-palette', onToggle);
    window.addEventListener('nexus:close-overlay', onClose);
    return () => {
      window.removeEventListener('nexus:toggle-command-palette', onToggle);
      window.removeEventListener('nexus:close-overlay', onClose);
    };
  }, [close]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  /* ----- execute ----- */
  const execute = useCallback(
    (cmd: PaletteCommand) => {
      const updated = [cmd.id, ...recentIds.filter((id) => id !== cmd.id)].slice(0, MAX_RECENT);
      setRecentIds(updated);
      saveRecent(updated);
      close();
      cmd.action();
    },
    [recentIds, close]
  );

  /* ----- keyboard nav ----- */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, flatList.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && flatList[activeIndex]) {
        e.preventDefault();
        execute(flatList[activeIndex]);
      }
    },
    [flatList, activeIndex, execute]
  );

  /* keep active item scrolled into view */
  useEffect(() => {
    const el = listRef.current?.querySelector('[data-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  /* reset index on query change */
  useEffect(() => setActiveIndex(0), [query]);

  /* ------------------------------------------------------------------ */
  /*  Render                                                             */
  /* ------------------------------------------------------------------ */

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />

          {/* palette */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="relative w-full max-w-[560px] mx-4 rounded-2xl overflow-hidden shadow-2xl
                       border border-[var(--border-primary)]"
            style={{ background: 'var(--bg-primary)' }}
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
          >
            {/* search bar */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-primary)]">
              <Search size={18} className="shrink-0 text-[var(--text-tertiary)]" />
              <input
                ref={inputRef}
                type="text"
                placeholder={t('cmd.placeholder')}
                className="flex-1 bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]
                           text-sm outline-none"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <kbd
                className="hidden sm:inline-flex items-center gap-0.5 rounded-md
                           border border-[var(--border-primary)] px-1.5 py-0.5
                           text-[10px] font-medium text-[var(--text-tertiary)]"
              >
                ESC
              </kbd>
            </div>

            {/* results */}
            <div
              ref={listRef}
              className="max-h-[360px] overflow-y-auto overscroll-contain py-2"
            >
              {flatList.length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-[var(--text-tertiary)]">
                  {t('cmd.noResults')} &quot;{query}&quot;
                </p>
              )}

              {/* recent section */}
              {!query.trim() && recentCommands.length > 0 && (
                <>
                  <div className="px-4 pt-1 pb-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] flex items-center gap-1.5">
                      <Clock size={11} /> {t('cmd.recent')}
                    </span>
                  </div>
                  {recentCommands.map((cmd) => {
                    flatIndex++;
                    const isActive = flatIndex === activeIndex;
                    const Icon = cmd.icon;
                    const idx = flatIndex;
                    return (
                      <button
                        key={`recent-${cmd.id}`}
                        data-active={isActive}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors
                          ${isActive ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}`}
                        onClick={() => execute(cmd)}
                        onMouseEnter={() => setActiveIndex(idx)}
                      >
                        <Icon size={16} className="shrink-0" />
                        <span className="flex-1 truncate">{cmd.label}</span>
                      </button>
                    );
                  })}
                  <div className="mx-4 my-2 border-t border-[var(--border-primary)]" />
                </>
              )}

              {/* grouped commands */}
              {Object.entries(grouped).map(([category, cmds]) => (
                <div key={category}>
                  <div className="px-4 pt-2 pb-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      {category}
                    </span>
                  </div>
                  {cmds.map((cmd) => {
                    flatIndex++;
                    const isActive = flatIndex === activeIndex;
                    const Icon = cmd.icon;
                    const idx = flatIndex;
                    return (
                      <button
                        key={cmd.id}
                        data-active={isActive}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors
                          ${isActive ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'}`}
                        onClick={() => execute(cmd)}
                        onMouseEnter={() => setActiveIndex(idx)}
                      >
                        <Icon size={16} className="shrink-0" />
                        <span className="flex-1 truncate">{cmd.label}</span>
                        {cmd.shortcut && (
                          <kbd
                            className="ml-auto text-[10px] font-mono rounded border border-[var(--border-primary)]
                                       px-1.5 py-0.5 text-[var(--text-tertiary)]"
                          >
                            {cmd.shortcut}
                          </kbd>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* footer hints */}
            <div
              className="flex items-center justify-between gap-4 px-4 py-2 border-t border-[var(--border-primary)]
                         text-[10px] text-[var(--text-tertiary)]"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <ArrowUp size={10} />
                  <ArrowDown size={10} />
                  {t('cmd.navigate')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft size={10} />
                  {t('cmd.execute')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <X size={10} />
                  {t('cmd.close')}
                </span>
              </div>
              <span className="inline-flex items-center gap-1">
                <Command size={10} /> K
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
