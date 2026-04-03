import { useState, useRef, useCallback } from 'react';
import { Mic, Paperclip, Send } from 'lucide-react';
import { useTranslation } from '@/config/i18n';

interface MessageInputProps {
  onSend: (text: string) => void;
  onAttach?: () => void;
  onVoice?: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({ onSend, onAttach, onVoice, disabled, placeholder }: MessageInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const t = useTranslation();

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  }, [text, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const hasText = text.trim().length > 0;

  return (
    <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 backdrop-blur-sm">
      <div className="flex items-end gap-2 bg-[var(--bg-tertiary)]/60 border border-[var(--border-subtle)] rounded-2xl px-3 py-2 focus-within:border-[var(--accent-primary)]/40 focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent-primary)_10%,transparent)] transition-all">
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || t('chat.placeholder')}
          aria-label={t('chat.placeholder')}
          disabled={disabled}
          rows={1}
          className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none resize-none py-1.5 px-1"
          style={{ maxHeight: 120 }}
        />
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={onVoice}
            aria-label={t('message.voice') || 'Voice note'}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer"
          >
            <Mic size={18} />
          </button>
          <button
            onClick={onAttach}
            aria-label={t('message.attach') || 'Attach file'}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer"
          >
            <Paperclip size={18} />
          </button>
          <button
            onClick={handleSend}
            disabled={disabled || !hasText}
            aria-label={t('common.send')}
            className={`p-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              hasText
                ? 'bg-[var(--accent-primary)] text-white hover:brightness-110 shadow-[0_2px_10px_color-mix(in_srgb,var(--accent-primary)_35%,transparent)]'
                : 'bg-[var(--accent-primary)]/20 text-[var(--text-muted)] cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
