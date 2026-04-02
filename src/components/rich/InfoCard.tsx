import { motion } from 'framer-motion';
import type { InfoCardData, ActionButton } from '@/types/message';

interface InfoCardProps {
  data: InfoCardData;
  onAction: (action: string, value?: any) => void;
}

const variantBorder: Record<InfoCardData['variant'], string> = {
  default: 'border-l-[var(--accent-primary)]',
  success: 'border-l-emerald-500',
  warning: 'border-l-amber-500',
  error: 'border-l-red-500',
  info: 'border-l-sky-500',
};

const btnVariant: Record<ActionButton['variant'], string> = {
  primary: 'bg-[var(--accent-primary)] text-white hover:brightness-110',
  secondary:
    'bg-[var(--bg-primary)]/60 text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-primary)]',
  danger: 'bg-[var(--accent-danger)] text-white hover:brightness-110',
  ghost: 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50',
};

export default function InfoCard({ data, onAction }: InfoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm
        border border-[var(--border-default)] border-l-4 ${variantBorder[data.variant]}
        overflow-hidden
      `}
    >
      {data.imageUrl && (
        <div className="w-full h-40 overflow-hidden">
          <img src={data.imageUrl} alt={data.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-4 space-y-3">
        <div>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
            {data.description}
          </p>
        </div>

        {data.stats && data.stats.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
            {data.stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  {stat.label}
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{stat.value}</p>
              </div>
            ))}
          </div>
        )}

        {data.actions && data.actions.length > 0 && (
          <div className="flex gap-2 pt-1">
            {data.actions.map((btn) => (
              <button
                key={btn.id}
                disabled={btn.disabled}
                onClick={() => onAction(btn.action, btn.id)}
                className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium cursor-pointer transition-all disabled:opacity-50 ${btnVariant[btn.variant]}`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
