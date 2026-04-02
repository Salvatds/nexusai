import { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';

interface VoiceNotePlayerProps {
  url: string;
  duration: number;
  waveformData?: number[];
  color?: string;
  className?: string;
}

const PLAYBACK_SPEEDS = [1, 1.5, 2] as const;
const BAR_COUNT = 40;

export function VoiceNotePlayer({
  url,
  duration,
  waveformData,
  color = 'var(--accent-primary)',
  className = '',
}: VoiceNotePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animRef = useRef<number | null>(null);

  const speed = PLAYBACK_SPEEDS[speedIndex];

  // Generate normalized bar data
  const bars = (() => {
    if (!waveformData || waveformData.length === 0) {
      // Generate pseudo-random bars for visual appeal
      return Array.from({ length: BAR_COUNT }, (_, i) => {
        const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        return 0.15 + (seed - Math.floor(seed)) * 0.85;
      });
    }

    const result: number[] = [];
    const step = waveformData.length / BAR_COUNT;
    for (let i = 0; i < BAR_COUNT; i++) {
      const start = Math.floor(i * step);
      const end = Math.floor((i + 1) * step);
      let sum = 0;
      let count = 0;
      for (let j = start; j < end && j < waveformData.length; j++) {
        sum += waveformData[j];
        count++;
      }
      result.push(count > 0 ? Math.max(0.1, sum / count) : 0.1);
    }
    return result;
  })();

  const progress = duration > 0 ? currentTime / duration : 0;
  const filledBars = Math.floor(progress * BAR_COUNT);

  useEffect(() => {
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
    });

    return () => {
      audio.pause();
      audio.src = '';
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [url]);

  const updateTime = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
    if (isPlaying) {
      animRef.current = requestAnimationFrame(updateTime);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      animRef.current = requestAnimationFrame(updateTime);
    } else if (animRef.current) {
      cancelAnimationFrame(animRef.current);
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, updateTime]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.playbackRate = speed;
      audio.play();
      setIsPlaying(true);
    }
  }, [isPlaying, speed]);

  const toggleSpeed = useCallback(() => {
    const nextIndex = (speedIndex + 1) % PLAYBACK_SPEEDS.length;
    setSpeedIndex(nextIndex);
    if (audioRef.current) {
      audioRef.current.playbackRate = PLAYBACK_SPEEDS[nextIndex];
    }
  }, [speedIndex]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--bg-tertiary)] min-w-[220px] max-w-[300px] ${className}`}
    >
      {/* Play / Pause */}
      <motion.button
        type="button"
        onClick={togglePlay}
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        style={{ backgroundColor: `${color}20`, color }}
        whileTap={{ scale: 0.9 }}
      >
        {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
      </motion.button>

      {/* Waveform bars */}
      <div className="flex items-center gap-[1.5px] flex-1 h-7">
        {bars.map((value, i) => {
          const filled = i <= filledBars;
          return (
            <motion.div
              key={i}
              className="rounded-full"
              style={{
                width: 2.5,
                height: `${Math.max(12, value * 100)}%`,
                backgroundColor: filled ? color : `${color}30`,
                transition: 'background-color 0.15s ease',
              }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: i * 0.01, duration: 0.2 }}
            />
          );
        })}
      </div>

      {/* Time + speed */}
      <div className="flex flex-col items-end shrink-0 gap-0.5">
        <span className="text-[10px] font-mono text-[var(--text-secondary)]">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <button
          type="button"
          onClick={toggleSpeed}
          className="text-[10px] font-mono font-bold cursor-pointer rounded px-1 py-0.5 hover:bg-[var(--surface-hover)] transition-colors"
          style={{ color }}
        >
          {speed}x
        </button>
      </div>
    </div>
  );
}
