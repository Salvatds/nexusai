import { motion } from 'framer-motion';

interface TypingIndicatorProps {
  agentColor?: string;
}

export function TypingIndicator({ agentColor }: TypingIndicatorProps) {
  return (
    <div className="flex px-4 py-1 justify-start">
      <div
        className="flex items-center gap-1 px-4 py-3 rounded-[var(--radius-lg)] bg-[var(--surface-agent)] border border-[var(--border-subtle)]"
        style={agentColor ? { borderLeftColor: agentColor, borderLeftWidth: 3 } : undefined}
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: agentColor ?? 'var(--text-muted)' }}
            animate={{ y: [0, -4, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  );
}
