import { useState } from 'react';
import { ArrowLeft, Pencil, MoreVertical, Trash2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Agent } from '@/types/agent';
import { useIsMobile } from '@/utils/responsive';
import { useTranslation } from '@/config/i18n';

interface ChatHeaderProps {
  agent: Agent;
  onProfileToggle?: () => void;
  onClearChat?: () => void;
}

export function ChatHeader({ agent, onProfileToggle, onClearChat }: ChatHeaderProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const t = useTranslation();
  const [showMenu, setShowMenu] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearChat = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClearChat?.();
    setShowMenu(false);
    setConfirmClear(false);
  };

  return (
    <div className="flex items-center gap-3 px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 backdrop-blur-sm relative">
      {isMobile && (
        <button
          onClick={() => navigate('/')}
          aria-label={t('common.back')}
          className="p-1 -ml-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft size={20} />
        </button>
      )}

      <button
        onClick={onProfileToggle}
        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
      >
        <span className="text-base font-medium text-[var(--text-secondary)]">
          {t('chat.chatWith')}
        </span>
        <span className="text-base font-bold text-[var(--text-primary)] tracking-wide">
          {agent.name}
        </span>
        {agent.role && (
          <>
            <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]" />
            <span className="text-sm text-[var(--text-secondary)]">{agent.role}</span>
          </>
        )}
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <button
          onClick={onProfileToggle}
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
          aria-label="Edit agent profile"
        >
          <Pencil size={16} />
        </button>
        <div className="relative">
          <button
            onClick={() => { setShowMenu(!showMenu); setConfirmClear(false); }}
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            aria-label="Chat menu"
            aria-expanded={showMenu}
          >
            <MoreVertical size={18} />
          </button>

          <AnimatePresence>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => { setShowMenu(false); setConfirmClear(false); }} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-1 z-50 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl shadow-2xl py-1.5 min-w-[200px] overflow-hidden"
                >
                  <button
                    onClick={handleClearChat}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                      confirmClear
                        ? 'text-[var(--accent-danger)] bg-[var(--accent-danger)]/5 hover:bg-[var(--accent-danger)]/10'
                        : 'text-red-400 hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {confirmClear ? (
                      <>
                        <AlertTriangle size={15} />
                        {t('message.clearChatAction')}
                      </>
                    ) : (
                      <>
                        <Trash2 size={15} />
                        {t('message.clearChat')}
                      </>
                    )}
                  </button>
                  {confirmClear && (
                    <p className="px-4 py-1.5 text-[10px] text-[var(--text-muted)]">
                      {t('message.clearChatConfirm')}
                    </p>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
