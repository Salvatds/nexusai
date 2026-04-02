import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ChevronLeft } from 'lucide-react';
import { useAgentStore } from '@/stores/useAgentStore';
import { useGroupStore } from '@/stores/useGroupStore';
import { useTranslation } from '@/config/i18n';
import type { Agent } from '@/types/agent';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface GroupMessage {
  id: string;
  agentId: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

interface GroupChatProps {
  groupId: string;
  messages: GroupMessage[];
  onSend?: (text: string) => void;
  onBack?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Message bubble                                                     */
/* ------------------------------------------------------------------ */

function GroupBubble({
  message,
  agent,
}: {
  message: GroupMessage;
  agent?: Agent;
}) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* avatar */}
      {!isUser && agent && (
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 mt-0.5"
          style={{ backgroundColor: `${agent.color}22`, color: agent.color }}
        >
          {agent.avatar}
        </div>
      )}

      <div className={`max-w-[75%] min-w-0 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {/* agent name */}
        {!isUser && agent && (
          <span
            className="text-[10px] font-semibold mb-0.5 ml-1"
            style={{ color: agent.color }}
          >
            {agent.name}
          </span>
        )}

        {/* bubble */}
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed
            ${isUser
              ? 'bg-[var(--accent)] text-white rounded-br-md'
              : 'rounded-bl-md'
            }`}
          style={
            !isUser && agent
              ? {
                  background: `${agent.color}12`,
                  borderLeft: `3px solid ${agent.color}44`,
                  color: 'var(--text-primary)',
                }
              : undefined
          }
        >
          {message.content}
        </div>

        {/* timestamp */}
        <span className="text-[9px] text-[var(--text-tertiary)] mt-0.5 mx-1">
          {formatMsgTime(message.timestamp)}
        </span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  GroupChat                                                          */
/* ------------------------------------------------------------------ */

export default function GroupChat({ groupId, messages, onSend, onBack }: GroupChatProps) {
  const t = useTranslation();
  const group = useGroupStore((s) => s.getGroup(groupId));
  const agents = useAgentStore((s) => s.agents);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const agentMap = useMemo(() => {
    const map = new Map<string, Agent>();
    for (const a of agents) map.set(a.id, a);
    return map;
  }, [agents]);

  const memberAgents = useMemo(
    () => (group?.agentIds ?? []).map((id) => agentMap.get(id)).filter(Boolean) as Agent[],
    [group, agentMap]
  );

  /* autoscroll */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  /* send handler */
  const send = () => {
    const text = input.trim();
    if (!text) return;
    onSend?.(text);
    setInput('');
    inputRef.current?.focus();
  };

  if (!group) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--text-tertiary)] text-sm">
        {t('group.notFound')}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* header */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-primary)] shrink-0"
        style={{ background: 'var(--bg-secondary)' }}
      >
        {onBack && (
          <button
            className="p-1 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)]
                       hover:bg-[var(--bg-tertiary)] transition-colors"
            onClick={onBack}
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <span className="text-xl">{group.avatar}</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{group.name}</h3>
          <p className="text-[10px] text-[var(--text-tertiary)]">
            {memberAgents.length} {t('nav.agents').toLowerCase()}
          </p>
        </div>

        {/* member avatars */}
        <div className="flex items-center -space-x-1.5">
          {memberAgents.slice(0, 5).map((a) => (
            <div
              key={a.id}
              className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs"
              style={{
                backgroundColor: `${a.color}22`,
                borderColor: 'var(--bg-secondary)',
                color: a.color,
              }}
              title={a.name}
            >
              {a.avatar}
            </div>
          ))}
          {memberAgents.length > 5 && (
            <div
              className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-[9px]
                         font-medium text-[var(--text-tertiary)]"
              style={{
                background: 'var(--bg-tertiary)',
                borderColor: 'var(--bg-secondary)',
              }}
            >
              +{memberAgents.length - 5}
            </div>
          )}
        </div>
      </div>

      {/* messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 space-y-3"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <GroupBubble
              key={msg.id}
              message={msg}
              agent={agentMap.get(msg.agentId)}
            />
          ))}
        </AnimatePresence>

        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center gap-2 py-12">
            <span className="text-3xl">{group.avatar}</span>
            <p className="text-sm text-[var(--text-tertiary)]">
              {t('group.writeMessage')}
            </p>
          </div>
        )}
      </div>

      {/* input */}
      <div className="px-4 py-3 border-t border-[var(--border-primary)] shrink-0">
        <div
          className="flex items-end gap-2 rounded-2xl border border-[var(--border-primary)] px-3 py-2.5
                     focus-within:border-[var(--accent)] transition-colors"
          style={{ background: 'var(--bg-tertiary)' }}
        >
          <textarea
            ref={inputRef}
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)]
                       placeholder:text-[var(--text-tertiary)] outline-none resize-none
                       max-h-[100px] min-h-[20px] leading-relaxed"
            placeholder={`${t('group.messageTo')} ${group.name}...`}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            className={`p-2 rounded-xl transition-all shrink-0
              ${input.trim()
                ? 'bg-[var(--accent)] text-white hover:brightness-110 active:scale-95'
                : 'text-[var(--text-tertiary)] cursor-not-allowed'
              }`}
            disabled={!input.trim()}
            onClick={send}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatMsgTime(d: Date | string): string {
  const date = d instanceof Date ? d : new Date(d);
  return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}
