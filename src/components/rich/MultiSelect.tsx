import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { MultiSelectPrompt } from '@/types/message';

interface MultiSelectProps {
  data: MultiSelectPrompt;
  onAction: (action: string, value?: any) => void;
}

export default function MultiSelect({ data, onAction }: MultiSelectProps) {
  const [selected, setSelected] = useState<Set<string>>(
    new Set(data.options.filter((o) => o.selected).map((o) => o.id))
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (data.maxSelect && next.size >= data.maxSelect) return prev;
        next.add(id);
      }
      return next;
    });
  };

  const canSubmit =
    selected.size >= (data.minSelect ?? 0) &&
    selected.size <= (data.maxSelect ?? Infinity);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
    >
      <div className="px-4 pt-4 pb-2">
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
        {data.description && (
          <p className="text-xs text-[var(--text-secondary)] mt-1">{data.description}</p>
        )}
        {(data.minSelect || data.maxSelect) && (
          <p className="text-xs text-[var(--text-tertiary)] mt-1">
            Select {data.minSelect && `at least ${data.minSelect}`}
            {data.minSelect && data.maxSelect && ', '}
            {data.maxSelect && `up to ${data.maxSelect}`}
          </p>
        )}
      </div>

      <div className="px-2 pb-2 space-y-1">
        {data.options.map((opt, i) => {
          const isSelected = selected.has(opt.id);
          return (
            <motion.button
              key={opt.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => toggle(opt.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)]
                text-left cursor-pointer transition-all duration-150
                ${
                  isSelected
                    ? 'bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/30'
                    : 'hover:bg-[var(--bg-primary)]/50 border border-transparent'
                }
              `}
            >
              <div
                className={`
                  w-5 h-5 rounded-[4px] flex items-center justify-center flex-shrink-0
                  border transition-all duration-150
                  ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] bg-transparent'
                  }
                `}
              >
                {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {opt.icon && <span className="text-base">{opt.icon}</span>}
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {opt.label}
                  </span>
                </div>
                {opt.description && (
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{opt.description}</p>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="px-4 py-3 border-t border-[var(--border-default)]">
        <button
          disabled={!canSubmit}
          onClick={() => onAction('multi_select', Array.from(selected))}
          className="w-full py-2 rounded-[var(--radius-md)] text-sm font-medium bg-[var(--accent-primary)] text-white cursor-pointer hover:brightness-110 active:brightness-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {data.submitLabel} ({selected.size})
        </button>
      </div>
    </motion.div>
  );
}
