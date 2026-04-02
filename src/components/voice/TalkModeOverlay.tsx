import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Square } from 'lucide-react';
import { VoiceSession } from '@/services/voice/VoiceSession';
import type { VoiceSessionStatus } from '@/services/voice/VoiceSession';
import { useTranslation } from '@/config/i18n';

interface TalkModeOverlayProps {
  open: boolean;
  onClose: () => void;
  agentId: string;
  agentName: string;
  agentAvatar: string;
  agentColor: string;
  onProcessMessage?: (transcript: string) => Promise<string>;
}

const statusKeys: Record<VoiceSessionStatus, string> = {
  idle: '',
  listening: 'talk.listening',
  processing: 'talk.processing',
  speaking: 'talk.speaking',
};

export function TalkModeOverlay({
  open,
  onClose,
  agentId,
  agentName,
  agentAvatar,
  agentColor,
  onProcessMessage,
}: TalkModeOverlayProps) {
  const t = useTranslation();
  const [status, setStatus] = useState<VoiceSessionStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [agentText, setAgentText] = useState('');
  const sessionRef = useRef<VoiceSession | null>(null);

  const handleStop = useCallback(() => {
    sessionRef.current?.stop();
    sessionRef.current?.destroy();
    sessionRef.current = null;
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const session = new VoiceSession({
      config: { language: 'es-ES', speed: 1, pitch: 1, ttsProvider: 'web', sttProvider: 'web', autoPlay: true },
    });

    session.onStatusChange((s) => setStatus(s));
    session.onTranscript((text, isFinal) => {
      setTranscript(isFinal ? text : text);
    });
    session.onAgentSpeaking((text) => {
      setAgentText(text);
    });
    session.onError((_err) => {
      // Silently handle - could show toast
    });

    if (onProcessMessage) {
      session.onProcessMessage(onProcessMessage);
    }

    session.start(agentId);
    sessionRef.current = session;

    return () => {
      session.stop();
      session.destroy();
    };
  }, [open, agentId, onProcessMessage]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center flex-1 w-full px-6">
            {/* Agent name */}
            <motion.p
              className="text-sm font-medium text-[var(--text-secondary)] mb-8"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {agentName}
            </motion.p>

            {/* Concentric waves + avatar */}
            <div className="relative flex items-center justify-center mb-10">
              {/* Animated concentric circles */}
              {[1, 2, 3, 4].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute rounded-full"
                  style={{
                    border: `1.5px solid ${agentColor}`,
                    width: 100 + ring * 50,
                    height: 100 + ring * 50,
                  }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={
                    status === 'listening' || status === 'speaking'
                      ? {
                          scale: [0.9, 1.1, 0.9],
                          opacity: [0.1, 0.3 / ring, 0.1],
                        }
                      : {
                          scale: 1,
                          opacity: 0.08,
                        }
                  }
                  transition={{
                    duration: status === 'speaking' ? 1 : 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: ring * 0.2,
                  }}
                />
              ))}

              {/* Glow effect behind avatar */}
              <motion.div
                className="absolute w-28 h-28 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${agentColor}40 0%, transparent 70%)`,
                }}
                animate={
                  status === 'speaking'
                    ? { scale: [1, 1.4, 1], opacity: [0.5, 0.8, 0.5] }
                    : status === 'listening'
                      ? { scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }
                      : { scale: 1, opacity: 0.2 }
                }
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Avatar */}
              <motion.div
                className="relative w-24 h-24 rounded-full flex items-center justify-center text-5xl"
                style={{ backgroundColor: `${agentColor}20` }}
                animate={
                  status === 'speaking'
                    ? { scale: [1, 1.08, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                {agentAvatar}
              </motion.div>
            </div>

            {/* Status text */}
            <motion.div
              className="mb-4 h-8 flex items-center"
              key={status}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
            >
              <span
                className="text-base font-medium"
                style={{ color: agentColor }}
              >
                {statusKeys[status] ? t(statusKeys[status]) : ''}
              </span>

              {/* Pulsing dot indicator */}
              {(status === 'listening' || status === 'processing') && (
                <motion.span
                  className="ml-1.5 w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: agentColor }}
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </motion.div>

            {/* Agent response text */}
            <AnimatePresence mode="wait">
              {agentText && status === 'speaking' && (
                <motion.p
                  className="text-sm text-[var(--text-secondary)] text-center max-w-xs mb-6 line-clamp-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  exit={{ opacity: 0 }}
                >
                  {agentText}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom section: transcript + stop button */}
          <div className="relative z-10 w-full pb-safe px-6 pb-10 flex flex-col items-center gap-6">
            {/* Live transcript */}
            <AnimatePresence>
              {transcript && (
                <motion.div
                  className="w-full max-w-sm bg-white/5 rounded-[var(--radius-md)] px-4 py-3 backdrop-blur-md"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                >
                  <p className="text-sm text-[var(--text-primary)] text-center leading-relaxed">
                    {transcript}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stop button */}
            <motion.button
              type="button"
              onClick={handleStop}
              className="w-16 h-16 rounded-full bg-[var(--accent-danger)] text-white flex items-center justify-center shadow-lg cursor-pointer"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.3 }}
            >
              <Square size={24} fill="currentColor" />
            </motion.button>
            <p className="text-xs text-[var(--text-muted)]">{t('talk.pressToStop')}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
