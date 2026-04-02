import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import type { PollData } from '@/types/message';

interface PollWidgetProps {
  data: PollData;
  onAction: (action: string, value?: any) => void;
}

export default function PollWidget({ data, onAction }: PollWidgetProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [voted, setVoted] = useState(false);

  const totalVotes = useMemo(
    () => data.options.reduce((sum, o) => sum + (o.votes ?? 0), 0),
    [data.options]
  );

  const handleClick = (id: string) => {
    if (voted || data.showResults) return;
    if (!data.multiVote) {
      setSelected(new Set([id]));
      setVoted(true);
      onAction('poll_vote', id);
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmitMulti = () => {
    setVoted(true);
    onAction('poll_vote', Array.from(selected));
  };

  const showBars = data.showResults || voted;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
    >
      <div className="px-4 pt-4 pb-2 flex items-start gap-2">
        <BarChart3 className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 flex-shrink-0" />
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.question}</h4>
      </div>

      <div className="px-4 pb-2 space-y-2">
        {data.options.map((opt) => {
          const pct = totalVotes > 0 ? Math.round(((opt.votes ?? 0) / totalVotes) * 100) : 0;
          const isSelected = selected.has(opt.id);

          return (
            <button
              key={opt.id}
              onClick={() => handleClick(opt.id)}
              disabled={voted && !data.showResults}
              className={`
                w-full relative rounded-[var(--radius-sm)] overflow-hidden text-left
                cursor-pointer transition-all duration-200
                ${!showBars ? 'hover:bg-[var(--bg-primary)]/60' : ''}
                ${isSelected ? 'ring-1 ring-[var(--accent-primary)]' : ''}
              `}
            >
              {showBars && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="absolute inset-y-0 left-0 bg-[var(--accent-primary)]/15"
                />
              )}
              <div className="relative flex items-center justify-between px-3 py-2.5">
                <span className="text-sm text-[var(--text-primary)]">{opt.label}</span>
                {showBars && (
                  <span className="text-xs font-medium text-[var(--text-secondary)] ml-2">
                    {pct}% ({opt.votes ?? 0})
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {data.multiVote && !voted && selected.size > 0 && (
        <div className="px-4 pb-3">
          <button
            onClick={handleSubmitMulti}
            className="w-full py-2 rounded-[var(--radius-md)] text-sm font-medium bg-[var(--accent-primary)] text-white cursor-pointer hover:brightness-110 transition-all"
          >
            Vote ({selected.size})
          </button>
        </div>
      )}

      {showBars && (
        <div className="px-4 pb-3">
          <p className="text-[10px] text-[var(--text-tertiary)]">
            {totalVotes} total vote{totalVotes !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </motion.div>
  );
}
