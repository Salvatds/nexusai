import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Play, FileCode } from 'lucide-react';
import type { CodeBlockData } from '@/types/message';

interface CodeBlockProps {
  data: CodeBlockData;
  onAction: (action: string, value?: any) => void;
}

export default function CodeBlock({ data, onAction }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const lines = data.code.split('\n');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/90 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-default)] bg-[var(--bg-primary)]/40">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <FileCode className="w-3.5 h-3.5" />
          {data.filename ? (
            <span className="font-medium">{data.filename}</span>
          ) : (
            <span>{data.language}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {data.runnable && (
            <button
              onClick={() => onAction('code_run', data.code)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[var(--radius-sm)] text-[11px] font-medium text-emerald-400 hover:bg-emerald-500/15 cursor-pointer transition-colors"
            >
              <Play className="w-3 h-3" />
              Run
            </button>
          )}
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-[var(--radius-sm)] text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code */}
      <div className="overflow-x-auto">
        <pre className="p-3 text-[13px] leading-relaxed font-mono">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isHighlighted = data.highlightLines?.includes(lineNum);
            return (
              <div
                key={i}
                className={`flex ${
                  isHighlighted
                    ? 'bg-[var(--accent-primary)]/10 -mx-3 px-3 border-l-2 border-[var(--accent-primary)]'
                    : ''
                }`}
              >
                <span className="inline-block w-8 text-right pr-3 text-[var(--text-tertiary)] select-none flex-shrink-0 text-xs leading-relaxed">
                  {lineNum}
                </span>
                <code className={`text-[var(--text-primary)] language-${data.language}`}>
                  {line || ' '}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </motion.div>
  );
}
