import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import type { ConfirmDialogData } from '@/types/message';

interface ConfirmDialogProps {
  data: ConfirmDialogData;
  onAction: (action: string, value?: any) => void;
}

export default function ConfirmDialog({ data, onAction }: ConfirmDialogProps) {
  const isDanger = data.variant === 'danger';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/90 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden shadow-[var(--shadow-md)]"
    >
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          {isDanger && (
            <div className="w-9 h-9 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
          )}
          <div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              {data.message}
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-1">
          <button
            onClick={() => onAction('confirm_cancel', data.action)}
            className="px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50 cursor-pointer transition-colors"
          >
            {data.cancelLabel}
          </button>
          <button
            onClick={() => onAction('confirm_ok', data.action)}
            className={`
              px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium text-white cursor-pointer
              transition-all hover:brightness-110 active:brightness-90
              ${isDanger ? 'bg-red-500' : 'bg-[var(--accent-primary)]'}
            `}
          >
            {data.confirmLabel}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
