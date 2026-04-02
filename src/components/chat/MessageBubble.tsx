import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Markdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import type { Message } from '@/types/message';
import { formatTime } from '@/utils/formatters';
import { Check, CheckCheck, Clock, AlertCircle, Trash2, Copy, AlertTriangle } from 'lucide-react';
import { AgentIcon } from '@/components/agents/AgentIcon';
import RichContentRenderer from '@/components/rich/RichContentRenderer';
import { useTranslation } from '@/config/i18n';

interface MessageBubbleProps {
  message: Message;
  agentColor?: string;
  agentName?: string;
  onAction?: (action: string, value?: unknown) => void;
  onDelete?: (messageId: string) => void;
}

function StatusIcon({ status }: { status?: string }) {
  if (status === 'sending') return <Clock size={12} className="text-[var(--text-muted)]" />;
  if (status === 'sent') return <Check size={12} className="text-[var(--text-muted)]" />;
  if (status === 'delivered') return <CheckCheck size={12} className="text-[var(--text-muted)]" />;
  if (status === 'read') return <CheckCheck size={12} className="text-[var(--accent-info)]" />;
  if (status === 'error') return <AlertCircle size={12} className="text-[var(--accent-danger)]" />;
  return null;
}

export function MessageBubble({ message, agentColor, agentName, onAction, onDelete }: MessageBubbleProps) {
  const t = useTranslation();
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
    setShowMenu(true);
    setConfirmDelete(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    longPressTimer.current = setTimeout(() => {
      setMenuPos({ x: touch.clientX, y: touch.clientY });
      setShowMenu(true);
      setConfirmDelete(false);
      if (navigator.vibrate) navigator.vibrate(30);
    }, 500);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(message.content);
    setShowMenu(false);
  }, [message.content]);

  const handleDelete = useCallback(() => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDelete?.(message.id);
    setShowMenu(false);
    setConfirmDelete(false);
  }, [confirmDelete, onDelete, message.id]);

  if (isSystem) {
    return (
      <div className="flex justify-center py-2 px-4">
        <span className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-4 py-1.5 rounded-full border border-[var(--border-subtle)]">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <>
      <motion.div
        ref={bubbleRef}
        initial={{ opacity: 0, y: 6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className={`flex items-end gap-2.5 px-4 py-1.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        onContextMenu={handleContextMenu}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchEnd}
      >
        {/* Avatar */}
        <div className="shrink-0 mb-5">
          {isUser ? (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center shadow-[0_2px_8px_color-mix(in_srgb,var(--accent-primary)_30%,transparent)]">
              <span className="text-xs font-bold text-white">U</span>
            </div>
          ) : (
            <AgentIcon name={agentName ?? 'Agent'} color={agentColor} size={36} />
          )}
        </div>

        {/* Bubble */}
        <div className="flex flex-col max-w-[70%]">
          <div
            className={`px-4 py-3 rounded-2xl backdrop-blur-sm transition-colors select-text ${isUser
              ? 'bg-[var(--surface-user)] text-white rounded-br-md shadow-[0_2px_8px_color-mix(in_srgb,var(--surface-user)_30%,transparent)]'
              : 'bg-[var(--surface-agent)] border border-[var(--border-subtle)] rounded-bl-md'
              }`}
          >
            {isUser ? (
              <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                {message.content}
              </p>
            ) : (
              <div className="text-sm leading-relaxed prose-nexus text-[var(--text-primary)]">
                <Markdown
                  rehypePlugins={[rehypeSanitize]}
                  components={{
                    p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                    strong: ({ children }) => (
                      <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>
                    ),
                    em: ({ children }) => <em className="italic">{children}</em>,
                    ul: ({ children }) => <ul className="list-disc pl-4 mb-1.5 space-y-0.5">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-4 mb-1.5 space-y-0.5">{children}</ol>,
                    li: ({ children }) => <li className="text-sm">{children}</li>,
                    code: ({ children, className }) => {
                      const isBlock = className?.includes('language-');
                      if (isBlock) {
                        return (
                          <pre className="bg-[var(--bg-primary)] rounded-xl p-3 my-2 overflow-x-auto border border-[var(--border-subtle)]">
                            <code className="text-xs font-mono text-[var(--accent-secondary)]">{children}</code>
                          </pre>
                        );
                      }
                      return (
                        <code className="px-1.5 py-0.5 bg-[var(--bg-primary)] rounded-md text-xs font-mono text-[var(--accent-secondary)] border border-[var(--border-subtle)]">
                          {children}
                        </code>
                      );
                    },
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent-info)] underline decoration-[var(--accent-info)]/30 underline-offset-2 hover:decoration-[var(--accent-info)] transition-colors"
                      >
                        {children}
                      </a>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-2 border-[var(--accent-primary)] pl-3 my-1.5 text-[var(--text-secondary)] italic">
                        {children}
                      </blockquote>
                    ),
                  }}
                >
                  {message.content}
                </Markdown>
                {message.richContent?.map((rc, i) => (
                  <div key={i} className="mt-2">
                    <RichContentRenderer content={rc} onAction={onAction ?? (() => { })} />
                  </div>
                ))}
              </div>
            )}

            {/* Timestamp + status */}
            <div className={`flex items-center gap-1 mt-1.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
              <span className="text-[10px] text-[var(--text-muted)]">{formatTime(message.timestamp)}</span>
              {isUser && <StatusIcon status={message.status} />}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Context Menu */}
      <AnimatePresence>
        {showMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => { setShowMenu(false); setConfirmDelete(false); }} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="fixed z-50 bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-xl shadow-2xl py-1.5 min-w-[180px] overflow-hidden"
              style={{ left: Math.min(menuPos.x, window.innerWidth - 200), top: Math.min(menuPos.y, window.innerHeight - 120) }}
            >
              <button
                onClick={handleCopy}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              >
                <Copy size={15} className="text-[var(--text-muted)]" />
                {t('message.copy')}
              </button>
              <div className="h-px bg-[var(--border-subtle)] mx-2" />
              <button
                onClick={handleDelete}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                  confirmDelete
                    ? 'text-[var(--accent-danger)] bg-[var(--accent-danger)]/5 hover:bg-[var(--accent-danger)]/10'
                    : 'text-red-400 hover:bg-[var(--surface-hover)]'
                }`}
              >
                {confirmDelete ? (
                  <>
                    <AlertTriangle size={15} />
                    {t('message.confirmDelete')}
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    {t('message.delete')}
                  </>
                )}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
