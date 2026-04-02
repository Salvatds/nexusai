import { useEffect, useRef } from 'react';
import type { Message } from '@/types/message';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { StreamingMessage } from './StreamingMessage';

interface MessageListProps {
  messages: Message[];
  isTyping?: boolean;
  streamingContent?: string | null;
  agentColor?: string;
  agentName?: string;
  onDeleteMessage?: (messageId: string) => void;
}

export function MessageList({ messages, isTyping, streamingContent, agentColor, agentName, onDeleteMessage }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, streamingContent]);

  return (
    <div className="flex-1 overflow-y-auto py-4" style={{ background: 'var(--chat-background)' }}>
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} agentColor={agentColor} agentName={agentName} onDelete={onDeleteMessage} />
      ))}
      {streamingContent && (
        <StreamingMessage content={streamingContent} agentColor={agentColor} agentName={agentName} />
      )}
      {isTyping && !streamingContent && <TypingIndicator agentColor={agentColor} />}
      <div ref={bottomRef} />
    </div>
  );
}
