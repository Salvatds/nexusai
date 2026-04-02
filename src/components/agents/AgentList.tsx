import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Link2, Pencil, Palette, VolumeX, Trash2, Users,
} from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { Avatar } from '@/components/common/Avatar';
import { EmptyState } from '@/components/common/EmptyState';
import { AgentCreator } from './AgentCreator';
import { useTranslation } from '@/config/i18n';
import type { Agent } from '@/types/agent';

interface AgentListProps {
  onSelectAgent?: (agent: Agent) => void;
}

interface ContextMenuState {
  agent: Agent;
  x: number;
  y: number;
}

const agentColors = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#34d399', '#10b981',
  '#06b6d4', '#3b82f6', '#f59e0b', '#f97316', '#ef4444',
  '#ec4899', '#d946ef',
];

export function AgentList({ onSelectAgent }: AgentListProps) {
  const t = useTranslation();
  const { agents, updateAgent, removeAgent } = useAgentStore();
  const [search, setSearch] = useState('');
  const [showConnector, setShowConnector] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [colorPickerId, setColorPickerId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.description.toLowerCase().includes(search.toLowerCase())
  );

  // Sort by last message time
  const sorted = [...filtered].sort((a, b) => {
    if (a.lastMessageAt && b.lastMessageAt) {
      return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
    }
    if (a.lastMessageAt) return -1;
    if (b.lastMessageAt) return 1;
    return 0;
  });

  // Close context menu on outside click
  useEffect(() => {
    if (!contextMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [contextMenu]);

  const handleContextMenu = (e: React.MouseEvent, agent: Agent) => {
    e.preventDefault();
    setContextMenu({ agent, x: e.clientX, y: e.clientY });
  };

  const handleRename = (agent: Agent) => {
    setEditingId(agent.id);
    setEditName(agent.name);
    setContextMenu(null);
  };

  const handleSaveRename = (id: string) => {
    if (editName.trim()) {
      updateAgent(id, { name: editName.trim() });
    }
    setEditingId(null);
  };

  const handleColorChange = (id: string, color: string) => {
    updateAgent(id, { color });
    setColorPickerId(null);
    setContextMenu(null);
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-primary)]">
      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative flex items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('agents.search')}
            className="w-full pl-3 pr-9 py-2.5 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-md)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
          <Search size={14} className="absolute right-3 text-[var(--text-muted)] pointer-events-none" />
        </div>
      </div>

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {sorted.length === 0 && !search ? (
          <EmptyState
            icon={Users}
            title={t('agents.empty')}
            description={t('agents.empty.desc')}
            action={{ label: t('agents.add'), onClick: () => setShowConnector(true) }}
          />
        ) : sorted.length === 0 ? (
          <p className="text-center text-sm text-[var(--text-muted)] py-8">
            {t('agents.empty')}
          </p>
        ) : (
          <AnimatePresence>
            {sorted.map((agent) => (
              <motion.div
                key={agent.id}
                layout
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onContextMenu={(e) => handleContextMenu(e, agent)}
                onClick={() => onSelectAgent?.(agent)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer group"
              >
                <Avatar
                  emoji={agent.avatar}
                  name={agent.name}
                  color={agent.color}
                  status={agent.status}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  {editingId === agent.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveRename(agent.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      onBlur={() => handleSaveRename(agent.id)}
                      className="w-full px-2 py-0.5 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--accent-primary)] rounded focus:outline-none"
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="text-sm font-medium text-[var(--text-primary)] truncate block">
                      {agent.name}
                    </span>
                  )}
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    {agent.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 max-w-[80px]">
                  {agent.capabilities.slice(0, 2).map((cap) => (
                    <span
                      key={cap}
                      className="px-1.5 py-0.5 rounded text-[8px] font-medium bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* Connect agent card */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setShowConnector(true)}
          className="w-full flex items-center gap-3 px-3 py-3 mt-2 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-all cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center">
            <Link2 size={18} />
          </div>
          <span className="text-sm font-medium">{t('agents.add')}</span>
        </motion.button>
      </div>

      {/* Context menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="fixed z-[100] min-w-[180px] py-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-[var(--radius-sm)] shadow-[var(--shadow-md)]"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <button
              onClick={() => handleRename(contextMenu.agent)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <Pencil size={14} />
              {t('agents.rename')}
            </button>
            <button
              onClick={() => {
                setColorPickerId(contextMenu.agent.id);
                setContextMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <Palette size={14} />
              {t('agents.changeColor')}
            </button>
            <button
              onClick={() => setContextMenu(null)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <VolumeX size={14} />
              {t('agents.mute')}
            </button>
            <div className="h-px bg-[var(--border-subtle)] my-1" />
            <button
              onClick={() => {
                removeAgent(contextMenu.agent.id);
                setContextMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--accent-danger)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <Trash2 size={14} />
              {t('agents.delete')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Color picker overlay */}
      <AnimatePresence>
        {colorPickerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99] flex items-center justify-center bg-black/40 backdrop-blur-sm"
            onClick={() => setColorPickerId(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-[var(--radius-md)] p-4 shadow-[var(--shadow-lg)]"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm font-medium text-[var(--text-primary)] mb-3">
                {t('agents.changeColor')}
              </p>
              <div className="grid grid-cols-6 gap-2">
                {agentColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => handleColorChange(colorPickerId, color)}
                    className="w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connector */}
      <AgentCreator open={showConnector} onClose={() => setShowConnector(false)} />
    </div>
  );
}
