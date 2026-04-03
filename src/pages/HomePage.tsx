import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, HelpCircle, Plus, Zap, Shield, Globe, Bot, Users, CheckSquare } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { useGroupStore } from '@/stores/useGroupStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useIsMobile } from '@/utils/responsive';
import { AgentCard } from '@/components/agents/AgentCard';
import { AgentCreator } from '@/components/agents/AgentCreator';
import { HelpGuide } from '@/components/common/HelpGuide';
import { useTranslation } from '@/config/i18n';

export default function HomePage() {
  const t = useTranslation();
  const navigate = useNavigate();
  const { agents, selectAgent } = useAgentStore();
  const isMobile = useIsMobile();
  const [showHelp, setShowHelp] = useState(false);
  const [showCreator, setShowCreator] = useState(false);
  const gatewayStatus = useGatewayStore((s) => s.status);

  const handleSelect = (agent: (typeof agents)[0]) => {
    selectAgent(agent.id);
    navigate(`/chat/${agent.id}`);
  };

  const features = [
    { icon: Zap, titleKey: 'home.feature.realtime', descKey: 'home.feature.realtime.desc' },
    { icon: Shield, titleKey: 'home.feature.secure', descKey: 'home.feature.secure.desc' },
    { icon: Globe, titleKey: 'home.feature.multi', descKey: 'home.feature.multi.desc' },
  ];

  if (isMobile) {
    return (
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">{t('app.name')}</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowHelp(true)}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              title={t('faq.title')}
            >
              <HelpCircle size={20} />
            </button>
            <button
              onClick={() => setShowCreator(true)}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              title={t('agent.newAgent')}
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {agents.length > 0 ? (
          <div className="px-4 pb-4 space-y-1">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} selected={false} onClick={() => handleSelect(agent)} />
            ))}
          </div>
        ) : (
          /* Empty state with getting started */
          <div className="px-4 pb-4">
            {/* Hero */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-secondary)]/10 flex items-center justify-center mb-4 glow-pulse">
                <Bot size={32} className="text-[var(--accent-primary)]" />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1">{t('home.getStarted')}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{t('home.getStarted.desc')}</p>
            </motion.div>

            {/* Connect button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onClick={() => setShowCreator(true)}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-[var(--accent-primary)]/10 to-[var(--accent-secondary)]/5 border border-[var(--accent-primary)]/20 hover:border-[var(--accent-primary)]/40 transition-all cursor-pointer mb-6"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)]/20 flex items-center justify-center shrink-0">
                <Plus size={20} className="text-[var(--accent-primary)]" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('home.connectFirst')}</p>
                <p className="text-xs text-[var(--text-muted)]">{t('home.connectFirst.desc')}</p>
              </div>
            </motion.button>

            {/* Features */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider px-1">
                {t('home.features')}
              </h3>
              {features.map((feature, i) => (
                <motion.div
                  key={feature.titleKey}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.05 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)]/10 flex items-center justify-center shrink-0 mt-0.5">
                    <feature.icon size={16} className="text-[var(--accent-primary)]/70" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{t(feature.titleKey)}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{t(feature.descKey)}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Help link */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              onClick={() => setShowHelp(true)}
              className="w-full mt-6 flex items-center justify-center gap-2 py-3 text-sm text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              <HelpCircle size={16} />
              {t('home.needHelp')}
            </motion.button>
          </div>
        )}

        <HelpGuide open={showHelp} onClose={() => setShowHelp(false)} />
        {showCreator && <AgentCreator open={showCreator} onClose={() => setShowCreator(false)} />}
      </div>
    );
  }

  // Desktop view
  const onlineAgents = agents.filter((a) => a.status === 'online').length;
  const taskCount = useTaskStore.getState().tasks.filter((t) => t.status !== 'completed').length;
  const groupCount = useGroupStore.getState().groups.length;

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      {agents.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-lg"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/15 to-[var(--accent-secondary)]/10 border border-[var(--border-subtle)] flex items-center justify-center mb-5">
            <MessageSquare size={28} className="text-[var(--accent-primary)]" />
          </div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-1">{t('home.welcome')}</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">{t('home.selectAgent')}</p>

          {/* Quick stats */}
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <Bot size={14} className="text-[var(--accent-primary)]" />
              <span className="text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{agents.length}</strong> {t('nav.agents').toLowerCase()}
              </span>
              {onlineAgents > 0 && (
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {onlineAgents}
                </span>
              )}
            </div>
            {groupCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <Users size={14} className="text-[var(--accent-secondary)]" />
                <span className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">{groupCount}</strong> {t('nav.groups').toLowerCase()}
                </span>
              </div>
            )}
            {taskCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <CheckSquare size={14} className="text-[var(--accent-warning)]" />
                <span className="text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">{taskCount}</strong> {t('nav.tasks').toLowerCase()}
                </span>
              </div>
            )}
          </div>

          {/* Gateway status hint */}
          {gatewayStatus === 'disconnected' && (
            <p className="text-xs text-[var(--text-muted)] mb-4">
              {t('settings.gateway.disconnected')} &middot;{' '}
              <button onClick={() => navigate('/settings')} className="text-[var(--accent-primary)] hover:underline cursor-pointer">
                {t('nav.settings')}
              </button>
            </p>
          )}

          <button
            onClick={() => setShowCreator(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-medium hover:brightness-110 transition-all cursor-pointer"
          >
            <Plus size={16} />
            {t('home.connectFirst')}
          </button>
        </motion.div>
      ) : (
        <div className="text-center max-w-md px-8">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/10 to-[var(--accent-secondary)]/10 border border-[var(--border-subtle)] flex items-center justify-center glow-pulse mb-6">
            <Bot size={32} className="text-[var(--accent-primary)]/60" />
          </div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{t('home.getStarted')}</h3>
          <p className="text-sm text-[var(--text-secondary)] mb-6">{t('home.getStarted.desc')}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setShowCreator(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-sm font-medium hover:brightness-110 transition-all cursor-pointer"
            >
              <Plus size={16} />
              {t('home.connectFirst')}
            </button>
            <button
              onClick={() => setShowHelp(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] text-sm hover:bg-[var(--surface-hover)] transition-all cursor-pointer"
            >
              <HelpCircle size={16} />
              {t('faq.title')}
            </button>
          </div>
        </div>
      )}

      <HelpGuide open={showHelp} onClose={() => setShowHelp(false)} />
      {showCreator && <AgentCreator open={showCreator} onClose={() => setShowCreator(false)} />}
    </div>
  );
}
