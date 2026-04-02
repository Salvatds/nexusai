import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import type { QuickReplySet } from '@/types/message';

interface QuickRepliesProps {
  data: QuickReplySet;
  onAction: (action: string, value?: any) => void;
}

export default function QuickReplies({ data, onAction }: QuickRepliesProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const handleClick = (optionId: string, value: string) => {
    if (!data.allowMultiple) {
      onAction('quick_reply', value);
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
  };

  const handleSubmit = () => {
    const values = data.options
      .filter((o) => selected.has(o.id))
      .map((o) => o.value);
    onAction('quick_reply_multi', values);
  };

  return (
    <div className="space-y-2">
      {data.prompt && (
        <p className="text-xs text-[var(--text-secondary)] px-1">{data.prompt}</p>
      )}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {data.options.map((opt, i) => {
          const isSelected = selected.has(opt.id);
          return (
            <motion.button
              key={opt.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03, duration: 0.2 }}
              onClick={() => handleClick(opt.id, opt.value)}
              className={`
                flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5
                rounded-full text-sm font-medium cursor-pointer
                transition-all duration-150 border
                ${
                  isSelected
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-elevated)]/80 text-[var(--text-primary)] border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)]/50'
                }
              `}
            >
              {opt.emoji && <span className="text-base leading-none">{opt.emoji}</span>}
              {opt.label}
            </motion.button>
          );
        })}
      </div>

      {data.allowMultiple && selected.size > 0 && (
        <motion.button
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={handleSubmit}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[var(--radius-md)] text-sm font-medium bg-[var(--accent-primary)] text-white cursor-pointer hover:brightness-110 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          Send ({selected.size})
        </motion.button>
      )}
    </div>
  );
}
