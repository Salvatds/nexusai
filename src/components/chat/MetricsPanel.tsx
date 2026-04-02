import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Zap,
  DollarSign,
  Clock,
  Wrench,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { MessageMetadata, ToolCall } from '@/types/message';

interface MetricsPanelProps {
  metadata: MessageMetadata;
}

function ToolCallRow({ tool }: { tool: ToolCall }) {
  const statusIcon = {
    running: <Loader2 size={12} className="animate-spin text-blue-400" />,
    completed: <CheckCircle2 size={12} className="text-emerald-400" />,
    error: <AlertCircle size={12} className="text-red-400" />,
  }[tool.status];

  return (
    <div className="flex items-center gap-2 py-1">
      {statusIcon}
      <span className="font-mono text-xs text-[var(--text-secondary)]">{tool.name}</span>
      {tool.duration != null && (
        <span className="ml-auto font-mono text-[10px] text-[var(--text-tertiary)]">
          {tool.duration}ms
        </span>
      )}
    </div>
  );
}

export default function MetricsPanel({ metadata }: MetricsPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const { model, tokensUsed, latencyMs, toolCalls } = metadata;
  const hasContent = model || tokensUsed || latencyMs || (toolCalls && toolCalls.length > 0);
  if (!hasContent) return null;

  // Rough cost estimate based on typical pricing
  const estimatedCost = tokensUsed ? (tokensUsed * 0.00003).toFixed(5) : null;

  return (
    <div className="mt-1 ml-10">
      <button
        className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]
                   hover:text-[var(--text-secondary)] transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <Cpu size={11} />
        <span className="font-mono">
          {model ?? 'model'}
          {tokensUsed != null && <> &middot; {tokensUsed} tok</>}
          {latencyMs != null && <> &middot; {latencyMs}ms</>}
        </span>
        {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="mt-1.5 rounded-lg border border-[var(--border-primary)] px-3 py-2.5 space-y-2"
            style={{ background: 'var(--bg-secondary)' }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* metrics grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {model && (
                <MetricItem icon={Cpu} label="Modelo" value={model} />
              )}
              {tokensUsed != null && (
                <MetricItem icon={Zap} label="Tokens" value={String(tokensUsed)} />
              )}
              {latencyMs != null && (
                <MetricItem icon={Clock} label="Latencia" value={`${latencyMs}ms`} />
              )}
              {estimatedCost && (
                <MetricItem icon={DollarSign} label="Coste est." value={`$${estimatedCost}`} />
              )}
            </div>

            {/* tool calls */}
            {toolCalls && toolCalls.length > 0 && (
              <div className="pt-1.5 border-t border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 mb-1">
                  <Wrench size={11} className="text-[var(--text-tertiary)]" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Tool calls ({toolCalls.length})
                  </span>
                </div>
                {toolCalls.map((tc, i) => (
                  <ToolCallRow key={`${tc.name}-${i}`} tool={tc} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small stat item                                                    */
/* ------------------------------------------------------------------ */

function MetricItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Cpu;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={12} className="text-[var(--text-tertiary)] shrink-0" />
      <span className="text-[10px] text-[var(--text-tertiary)]">{label}</span>
      <span className="ml-auto font-mono text-xs text-[var(--text-secondary)]">{value}</span>
    </div>
  );
}
