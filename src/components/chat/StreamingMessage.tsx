import { motion } from 'framer-motion';
import { AgentIcon } from '@/components/agents/AgentIcon';

interface StreamingMessageProps {
  content: string;
  agentColor?: string;
  agentName?: string;
}

export function StreamingMessage({ content, agentColor, agentName }: StreamingMessageProps) {
  return (
    <div className="flex items-end gap-2.5 px-4 py-1.5">
      <div className="shrink-0 mb-5">
        <AgentIcon name={agentName ?? 'Agent'} color={agentColor} size={36} />
      </div>
      <div className="flex flex-col max-w-[70%]">
        <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-[var(--surface-agent)] border border-[var(--border-subtle)]">
          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
            {content}
            <motion.span
              className="inline-block w-0.5 h-4 ml-0.5 align-middle bg-[var(--text-primary)]"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          </p>
        </div>
      </div>
    </div>
  );
}
