import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Forward, Reply, Trash2, Info } from 'lucide-react';
import type { Message } from '@/types/message';
import { useMode } from '@/hooks/useMode';
import { useTranslation } from '@/config/i18n';

interface MessageActionsProps {
  message: Message;
  /** Position the toolbar above or below the bubble */
  position?: 'top' | 'bottom';
  onCopy?: () => void;
  onForward?: () => void;
  onReply?: () => void;
  onDelete?: () => void;
  onViewDetails?: () => void;
}

interface ActionDef {
  id: string;
  icon: typeof Copy;
  label: string;
  onClick: () => void;
  danger?: boolean;
  advancedOnly?: boolean;
}

export default function MessageActions({
  message,
  position = 'top',
  onCopy,
  onForward,
  onReply,
  onDelete,
  onViewDetails,
}: MessageActionsProps) {
  const [visible, setVisible] = useState(false);
  const [tooltip, setTooltip] = useState<string | null>(null);
  const { isAdvanced } = useMode();

  const t = useTranslation();

  const copyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      onCopy?.();
    } catch {
      // Fallback for browsers/contexts where clipboard API is unavailable
      const textarea = document.createElement('textarea');
      textarea.value = message.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onCopy?.();
    }
  }, [message.content, onCopy]);

  const actions: ActionDef[] = [
    { id: 'copy', icon: Copy, label: t('message.copy'), onClick: copyText },
    { id: 'reply', icon: Reply, label: t('message.reply'), onClick: () => onReply?.() },
    { id: 'forward', icon: Forward, label: t('message.forward'), onClick: () => onForward?.() },
    {
      id: 'details',
      icon: Info,
      label: t('message.details'),
      onClick: () => onViewDetails?.(),
      advancedOnly: true,
    },
    { id: 'delete', icon: Trash2, label: t('message.delete'), onClick: () => onDelete?.(), danger: true },
  ];

  const filtered = actions.filter((a) => !a.advancedOnly || isAdvanced);

  return (
    <div
      className="relative"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => {
        setVisible(false);
        setTooltip(null);
      }}
      onTouchStart={() => setVisible(true)}
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            className={`absolute z-50 flex items-center gap-0.5 rounded-xl px-1.5 py-1
                        border border-[var(--border-primary)] shadow-lg
                        ${position === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}
                        left-1/2 -translate-x-1/2`}
            style={{ background: 'var(--bg-secondary)' }}
            initial={{ opacity: 0, scale: 0.85, y: position === 'top' ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: position === 'top' ? 6 : -6 }}
            transition={{ type: 'spring', damping: 25, stiffness: 400 }}
          >
            {filtered.map((action) => {
              const Icon = action.icon;
              return (
                <div key={action.id} className="relative">
                  <button
                    className={`relative p-1.5 rounded-lg transition-colors
                      ${action.danger
                        ? 'text-red-400 hover:bg-red-500/15'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                      }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      action.onClick();
                    }}
                    onMouseEnter={() => setTooltip(action.id)}
                    onMouseLeave={() => setTooltip(null)}
                    aria-label={action.label}
                  >
                    <Icon size={15} />
                  </button>
                  <AnimatePresence>
                    {tooltip === action.id && (
                      <motion.span
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5
                                   whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-medium
                                   border border-[var(--border-primary)] shadow-md pointer-events-none"
                        style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)' }}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.12 }}
                      >
                        {action.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
