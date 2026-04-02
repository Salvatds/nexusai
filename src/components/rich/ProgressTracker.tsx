import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { ProgressTrackerData, ProgressStep } from '@/types/message';

interface ProgressTrackerProps {
  data: ProgressTrackerData;
}

function StepIcon({ status }: { status: ProgressStep['status'] }) {
  if (status === 'completed') {
    return (
      <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
        <Check className="w-3.5 h-3.5 text-white" />
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
        <X className="w-3.5 h-3.5 text-white" />
      </div>
    );
  }
  if (status === 'active') {
    return (
      <div className="w-6 h-6 rounded-full border-2 border-[var(--accent-primary)] flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)]"
        />
      </div>
    );
  }
  return (
    <div className="w-6 h-6 rounded-full border-2 border-[var(--border-default)] flex items-center justify-center">
      <div className="w-2 h-2 rounded-full bg-[var(--border-default)]" />
    </div>
  );
}

export default function ProgressTracker({ data }: ProgressTrackerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] p-4"
    >
      <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{data.title}</h4>

      <div className="space-y-0">
        {data.steps.map((step, i) => (
          <div key={i} className="flex gap-3">
            {/* Icon + connector line */}
            <div className="flex flex-col items-center">
              <StepIcon status={step.status} />
              {i < data.steps.length - 1 && (
                <div
                  className={`w-0.5 flex-1 min-h-[24px] ${
                    step.status === 'completed'
                      ? 'bg-emerald-500'
                      : 'bg-[var(--border-default)]'
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className={`pb-4 ${i === data.steps.length - 1 ? 'pb-0' : ''}`}>
              <p
                className={`text-sm font-medium ${
                  step.status === 'active'
                    ? 'text-[var(--accent-primary)]'
                    : step.status === 'completed'
                      ? 'text-[var(--text-primary)]'
                      : step.status === 'error'
                        ? 'text-red-400'
                        : 'text-[var(--text-tertiary)]'
                }`}
              >
                {step.label}
              </p>
              {step.description && (
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{step.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
