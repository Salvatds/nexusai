import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import type { ActionButtonGroup, ActionButton as ActionButtonType } from '@/types/message';

interface ActionButtonsProps {
  data: ActionButtonGroup;
  onAction: (action: string, value?: any) => void;
}

const variantClasses: Record<ActionButtonType['variant'], string> = {
  primary:
    'bg-[var(--accent-primary)] text-white hover:brightness-110 active:brightness-90 shadow-sm',
  secondary:
    'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)]/60 active:bg-[var(--bg-elevated)]/40',
  danger:
    'bg-[var(--accent-danger)] text-white hover:brightness-110 active:brightness-90 shadow-sm',
  ghost:
    'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/50 active:bg-[var(--bg-elevated)]/30',
};

const layoutClasses: Record<ActionButtonGroup['layout'], string> = {
  horizontal: 'flex flex-row flex-wrap gap-2',
  vertical: 'flex flex-col gap-2',
  grid: 'grid grid-cols-2 gap-2',
};

export default function ActionButtons({ data, onAction }: ActionButtonsProps) {
  return (
    <div className={layoutClasses[data.layout]}>
      {data.buttons.map((btn, i) => (
        <motion.button
          key={btn.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04, duration: 0.2 }}
          disabled={btn.disabled || btn.loading}
          onClick={() => onAction(btn.action, btn.id)}
          className={`
            inline-flex items-center justify-center gap-2 px-4 py-2
            rounded-[var(--radius-md)] text-sm font-medium
            transition-all duration-150 cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed
            ${variantClasses[btn.variant]}
          `}
        >
          {btn.loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : btn.icon ? (
            <span className="text-base leading-none">{btn.icon}</span>
          ) : null}
          {btn.label}
        </motion.button>
      ))}
    </div>
  );
}
