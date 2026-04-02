import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Square } from 'lucide-react';

interface VoiceButtonProps {
  onVoiceNote?: (blob: Blob, duration: number, waveform: number[]) => void;
  onPushToTalk?: (transcript: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

const iconSizeMap = {
  sm: 18,
  md: 22,
  lg: 28,
};

export function VoiceButton({
  onVoiceNote,
  onRecordingStart,
  onRecordingStop,
  disabled = false,
  size = 'md',
  className = '',
}: VoiceButtonProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isPushToTalk, setIsPushToTalk] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const waveformRef = useRef<number[]>([]);
  const startTimeRef = useRef(0);
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
    setIsPushToTalk(false);
    setDuration(0);
    onRecordingStop?.();
  }, [onRecordingStop]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      waveformRef.current = [];
      startTimeRef.current = Date.now();

      // Audio analysis
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const collectWaveform = () => {
        if (!analyserRef.current) return;
        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const f = (data[i] - 128) / 128;
          sum += f * f;
        }
        waveformRef.current.push(Math.min(1, Math.sqrt(sum / data.length) * 3));
        animFrameRef.current = requestAnimationFrame(collectWaveform);
      };

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
        const dur = (Date.now() - startTimeRef.current) / 1000;
        onVoiceNote?.(blob, dur, [...waveformRef.current]);
      };

      recorder.start(100);
      setIsRecording(true);
      onRecordingStart?.();

      durationTimerRef.current = setInterval(() => {
        setDuration((Date.now() - startTimeRef.current) / 1000);
      }, 100);

      collectWaveform();
    } catch {
      // Microphone access denied
    }
  }, [onVoiceNote, onRecordingStart]);

  const handlePointerDown = useCallback(() => {
    if (disabled || isRecording) return;
    longPressTimerRef.current = setTimeout(() => {
      setIsPushToTalk(true);
      startRecording();
    }, 500);
  }, [disabled, isRecording, startRecording]);

  const handlePointerUp = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (isPushToTalk && isRecording) {
      stopRecording();
    }
  }, [isPushToTalk, isRecording, stopRecording]);

  const handleClick = useCallback(() => {
    if (disabled) return;
    if (isPushToTalk) return; // Handled by pointer up
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [disabled, isPushToTalk, isRecording, startRecording, stopRecording]);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      if (durationTimerRef.current) clearInterval(durationTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`relative inline-flex items-center gap-2 ${className}`}>
      {/* Recording duration badge */}
      <AnimatePresence>
        {isRecording && (
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="text-xs font-mono text-[var(--accent-danger)] font-medium"
          >
            {formatDuration(duration)}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Button */}
      <motion.button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        aria-pressed={isRecording}
        className={`
          relative ${sizeMap[size]} rounded-full flex items-center justify-center
          transition-colors duration-200 cursor-pointer select-none
          disabled:opacity-40 disabled:cursor-not-allowed
          ${isRecording
            ? 'bg-[var(--accent-danger)] text-white'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-active)]'
          }
        `}
        whileTap={{ scale: 0.9 }}
      >
        {/* Pulsing ring when recording */}
        <AnimatePresence>
          {isRecording && (
            <>
              <motion.span
                className="absolute inset-0 rounded-full bg-[var(--accent-danger)]"
                initial={{ scale: 1, opacity: 0.4 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.span
                className="absolute inset-0 rounded-full bg-[var(--accent-danger)]"
                initial={{ scale: 1, opacity: 0.3 }}
                animate={{ scale: 1.3, opacity: 0 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut', delay: 0.4 }}
              />
            </>
          )}
        </AnimatePresence>

        {/* Icon */}
        <span className="relative z-10">
          {isRecording ? (
            <Square size={iconSizeMap[size] * 0.7} fill="currentColor" />
          ) : disabled ? (
            <MicOff size={iconSizeMap[size]} />
          ) : (
            <Mic size={iconSizeMap[size]} />
          )}
        </span>
      </motion.button>
    </div>
  );
}
