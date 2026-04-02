import { useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home, MessageSquare, Bot, Settings,
  Plus, Users, Trash2, HelpCircle,
} from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useConversationStore } from '@/stores/useConversationStore';
import { useGroupStore } from '@/stores/useGroupStore';
import { AgentCard } from '@/components/agents/AgentCard';
import { AgentCreator } from '@/components/agents/AgentCreator';
import GroupCreator from '@/components/agents/GroupCreator';
import { HelpGuide } from '@/components/common/HelpGuide';
import { useTranslation } from '@/config/i18n';

export function Sidebar() {
  const t = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { agents, selectedAgentId, selectAgent } = useAgentStore();
  const { conversations, removeConversation } = useConversationStore();
  const { groups } = useGroupStore();

  const [showAgentCreator, setShowAgentCreator] = useState(false);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ agentId: string; x: number; y: number } | null>(null);

  const sortedAgents = useMemo(() => {
    return [...agents].sort((a, b) => {
      const convA = conversations.find((c) => c.agentId === a.id);
      const convB = conversations.find((c) => c.agentId === b.id);
      const pinnedA = convA?.pinned ? 1 : 0;
      const pinnedB = convB?.pinned ? 1 : 0;
      if (pinnedA !== pinnedB) return pinnedB - pinnedA;
      const timeA = convA?.lastMessageAt ? new Date(convA.lastMessageAt).getTime() : 0;
      const timeB = convB?.lastMessageAt ? new Date(convB.lastMessageAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [agents, conversations]);

  const handleSelectAgent = useCallback((agent: (typeof agents)[0]) => {
    selectAgent(agent.id);
    navigate(`/chat/${agent.id}`);
    setContextMenu(null);
  }, [selectAgent, navigate]);

  const handleContextMenu = useCallback((e: React.MouseEvent, agentId: string) => {
    e.preventDefault();
    setContextMenu({ agentId, x: e.clientX, y: e.clientY });
  }, []);

  const handleDeleteConversation = useCallback((agentId: string) => {
    const conv = conversations.find((c) => c.agentId === agentId);
    if (conv) removeConversation(conv.id);
    setContextMenu(null);
  }, [conversations, removeConversation]);

  const navItems = [
    { icon: Home, label: t('nav.home'), path: '/' },
    { icon: MessageSquare, label: t('nav.conversations'), path: '/' },
    { icon: Bot, label: t('nav.agents'), action: () => setShowAgentCreator(true) },
    { icon: Settings, label: t('nav.settings'), path: '/settings' },
  ];

  return (
    <>
      <nav
        aria-label="Sidebar navigation"
        className="w-[300px] border-r flex flex-col shrink-0 h-full"
        style={{ background: 'var(--shell-sidebar)', borderColor: 'var(--border-subtle)' }}
      >
        {/* Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            {t('nav.agents')}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowHelp(true)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--surface-active)] transition-colors cursor-pointer"
              title={t('faq.title')}
              aria-label={t('faq.title')}
            >
              <HelpCircle size={16} />
            </button>
            <button
              onClick={() => setShowGroupCreator(true)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-active)] transition-colors cursor-pointer"
              title={t('group.newGroup')}
              aria-label={t('group.newGroup')}
            >
              <Users size={16} />
            </button>
            <button
              onClick={() => setShowAgentCreator(true)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-active)] transition-colors cursor-pointer"
              title={t('agent.newAgent')}
              aria-label={t('agent.newAgent')}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Agent List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {sortedAgents.map((agent) => (
            <div key={agent.id} onContextMenu={(e) => handleContextMenu(e, agent.id)}>
              <AgentCard
                agent={agent}
                selected={agent.id === selectedAgentId}
                onClick={() => handleSelectAgent(agent)}
              />
            </div>
          ))}

          {agents.length === 0 && (
            <div className="text-center py-8">
              <Bot size={32} className="mx-auto mb-2 text-[var(--text-muted)]" />
              <p className="text-sm text-[var(--text-muted)]">{t('agent.empty')}</p>
              <button
                onClick={() => setShowAgentCreator(true)}
                className="mt-2 text-sm text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                {t('agent.create')}
              </button>
            </div>
          )}
        </div>

        {/* Groups */}
        {groups.length > 0 && (
          <div className="px-4 py-2 border-t border-[var(--border-subtle)]">
            <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
              {t('nav.groups')}
            </h3>
            {groups.map((group) => (
              <button
                key={group.id}
                onClick={() => navigate(`/group/${group.id}`)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer text-left"
              >
                <Users size={16} className="text-[var(--text-muted)]" />
                {group.name}
              </button>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div className="px-2 py-3 border-t border-[var(--border-subtle)]">
          <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 px-3">
            {t('sidebar.navigation')}
          </h3>
          {navItems.map((item) => {
            const isActive = item.path ? location.pathname === item.path : false;
            return (
              <button
                key={item.label}
                onClick={() => item.action ? item.action() : item.path && navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${isActive
                  ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed z-50 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl shadow-xl py-1 min-w-[160px]"
              style={{ left: contextMenu.x, top: contextMenu.y }}
            >
              <button
                onClick={() => handleDeleteConversation(contextMenu.agentId)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
                {t('common.delete')}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {showAgentCreator && <AgentCreator open={showAgentCreator} onClose={() => setShowAgentCreator(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showGroupCreator && <GroupCreator onCancel={() => setShowGroupCreator(false)} />}
      </AnimatePresence>
      <HelpGuide open={showHelp} onClose={() => setShowHelp(false)} />
    </>
  );
}
