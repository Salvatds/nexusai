import { useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';

interface VoiceWaveformProps {
  /** Static waveform data array (0-1 values) */
  waveformData?: number[];
  /** Live audio stream for real-time visualization */
  stream?: MediaStream;
  /** Color for the bars */
  color?: string;
  /** Number of bars to render */
  barCount?: number;
  /** Height of the visualization */
  height?: number;
  /** Gap between bars in px */
  gap?: number;
  /** Bar width in px */
  barWidth?: number;
  /** Whether the waveform is actively animating */
  active?: boolean;
  className?: string;
}

export function VoiceWaveform({
  waveformData,
  stream,
  color = 'var(--accent-primary)',
  barCount = 32,
  height = 40,
  gap = 2,
  barWidth = 3,
  active = true,
  className = '',
}: VoiceWaveformProps) {
  const animFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Normalize waveform data to the target bar count
  const normalizedData = useMemo(() => {
    if (!waveformData || waveformData.length === 0) {
      return new Array(barCount).fill(0.05);
    }

    const result: number[] = [];
    const step = waveformData.length / barCount;

    for (let i = 0; i < barCount; i++) {
      const startIdx = Math.floor(i * step);
      const endIdx = Math.floor((i + 1) * step);
      let sum = 0;
      let count = 0;
      for (let j = startIdx; j < endIdx && j < waveformData.length; j++) {
        sum += waveformData[j];
        count++;
      }
      result.push(count > 0 ? sum / count : 0.05);
    }

    return result;
  }, [waveformData, barCount]);

  // Live audio stream visualization
  useEffect(() => {
    if (!stream || !active) return;

    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyserRef.current = analyser;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const update = () => {
      analyser.getByteFrequencyData(dataArray);

      const step = dataArray.length / barCount;
      for (let i = 0; i < barCount; i++) {
        const idx = Math.floor(i * step);
        const value = dataArray[idx] / 255;
        const bar = barsRef.current[i];
        if (bar) {
          const h = Math.max(0.08, value);
          bar.style.transform = `scaleY(${h})`;
        }
      }

      animFrameRef.current = requestAnimationFrame(update);
    };

    update();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      ctx.close();
    };
  }, [stream, active, barCount]);

  const totalWidth = barCount * (barWidth + gap) - gap;

  // If we have a live stream, render bars that update via refs
  if (stream) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ height, width: totalWidth }}
      >
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            ref={(el) => { barsRef.current[i] = el; }}
            style={{
              width: barWidth,
              height: '100%',
              marginRight: i < barCount - 1 ? gap : 0,
              backgroundColor: color,
              borderRadius: barWidth,
              transformOrigin: 'center',
              transform: 'scaleY(0.08)',
              transition: 'transform 80ms ease-out',
            }}
          />
        ))}
      </div>
    );
  }

  // Static waveform with animation
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ height, width: totalWidth }}
    >
      {normalizedData.map((value, i) => (
        <motion.div
          key={i}
          initial={{ scaleY: 0.05 }}
          animate={{
            scaleY: active ? Math.max(0.08, value) : 0.08,
          }}
          transition={{
            duration: 0.3,
            ease: 'easeOut',
            delay: active ? i * 0.02 : 0,
          }}
          style={{
            width: barWidth,
            height: '100%',
            marginRight: i < barCount - 1 ? gap : 0,
            backgroundColor: color,
            borderRadius: barWidth,
            transformOrigin: 'center',
          }}
        />
      ))}
    </div>
  );
}
