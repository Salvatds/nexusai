import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Mic, Globe, Zap, Key, Play } from 'lucide-react';
import { TTSService } from '@/services/voice/TTSService';
import type { TTSProvider, STTProvider } from '@/types/voice';
import { useTranslation } from '@/config/i18n';

interface VoiceSettingsProps {
  ttsProvider: TTSProvider;
  sttProvider: STTProvider;
  language: string;
  speed: number;
  pitch: number;
  autoVoiceReply: boolean;
  elevenLabsKey?: string;
  openAIKey?: string;
  whisperKey?: string;
  onChange: (settings: VoiceSettingsData) => void;
  className?: string;
}

export interface VoiceSettingsData {
  ttsProvider: TTSProvider;
  sttProvider: STTProvider;
  language: string;
  speed: number;
  pitch: number;
  autoVoiceReply: boolean;
  elevenLabsKey?: string;
  openAIKey?: string;
  whisperKey?: string;
}

const LANGUAGES = [
  { value: 'es-ES', label: 'Espanol (ES)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'fr-FR', label: 'Francais' },
  { value: 'de-DE', label: 'Deutsch' },
  { value: 'it-IT', label: 'Italiano' },
  { value: 'pt-BR', label: 'Portugues (BR)' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
];

const TTS_PROVIDERS: { value: TTSProvider; label: string; icon: typeof Volume2 }[] = [
  { value: 'web', label: 'Web Speech', icon: Volume2 },
  { value: 'elevenlabs', label: 'ElevenLabs', icon: Zap },
  { value: 'openai', label: 'OpenAI TTS', icon: Zap },
];

const STT_PROVIDERS: { value: STTProvider; label: string; icon: typeof Mic }[] = [
  { value: 'web', label: 'Web Speech', icon: Mic },
  { value: 'whisper', label: 'Whisper', icon: Zap },
];

export function VoiceSettings({
  ttsProvider: initialTtsProvider,
  sttProvider: initialSttProvider,
  language: initialLanguage,
  speed: initialSpeed,
  pitch: initialPitch,
  autoVoiceReply: initialAutoVoice,
  elevenLabsKey: initialElevenLabsKey,
  openAIKey: initialOpenAIKey,
  whisperKey: initialWhisperKey,
  onChange,
  className = '',
}: VoiceSettingsProps) {
  const [ttsProvider, setTtsProvider] = useState<TTSProvider>(initialTtsProvider);
  const [sttProvider, setSttProvider] = useState<STTProvider>(initialSttProvider);
  const [language, setLanguage] = useState(initialLanguage);
  const [speed, setSpeed] = useState(initialSpeed);
  const [pitch, setPitch] = useState(initialPitch);
  const [autoVoiceReply, setAutoVoiceReply] = useState(initialAutoVoice);
  const [elevenLabsKey, setElevenLabsKey] = useState(initialElevenLabsKey ?? '');
  const [openAIKey, setOpenAIKey] = useState(initialOpenAIKey ?? '');
  const [whisperKey, setWhisperKey] = useState(initialWhisperKey ?? '');
  const [isTesting, setIsTesting] = useState(false);
  const t = useTranslation();

  useEffect(() => {
    onChange({
      ttsProvider,
      sttProvider,
      language,
      speed,
      pitch,
      autoVoiceReply,
      elevenLabsKey: elevenLabsKey || undefined,
      openAIKey: openAIKey || undefined,
      whisperKey: whisperKey || undefined,
    });
  }, [ttsProvider, sttProvider, language, speed, pitch, autoVoiceReply, elevenLabsKey, openAIKey, whisperKey]);

  const testVoice = useCallback(() => {
    setIsTesting(true);
    const tts = new TTSService({ language, speed, pitch, provider: ttsProvider });
    tts.onEnd(() => {
      setIsTesting(false);
      tts.destroy();
    });
    tts.onError(() => {
      setIsTesting(false);
      tts.destroy();
    });
    tts.speak(t('voice.testPhrase'));
  }, [language, speed, pitch, ttsProvider]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* TTS Provider */}
      <Section label={t('voice.ttsProvider')} icon={<Volume2 size={16} />}>
        <div className="flex gap-2">
          {TTS_PROVIDERS.map((p) => (
            <ProviderPill
              key={p.value}
              label={p.label}
              selected={ttsProvider === p.value}
              onClick={() => setTtsProvider(p.value)}
            />
          ))}
        </div>
      </Section>

      {/* STT Provider */}
      <Section label={t('voice.sttProvider')} icon={<Mic size={16} />}>
        <div className="flex gap-2">
          {STT_PROVIDERS.map((p) => (
            <ProviderPill
              key={p.value}
              label={p.label}
              selected={sttProvider === p.value}
              onClick={() => setSttProvider(p.value)}
            />
          ))}
        </div>
      </Section>

      {/* API Keys */}
      {(ttsProvider === 'elevenlabs' || sttProvider === 'whisper' || ttsProvider === 'openai') && (
        <Section label="API Keys" icon={<Key size={16} />}>
          <div className="space-y-3">
            {ttsProvider === 'elevenlabs' && (
              <ApiKeyInput
                label="ElevenLabs API Key"
                value={elevenLabsKey}
                onChange={setElevenLabsKey}
              />
            )}
            {ttsProvider === 'openai' && (
              <ApiKeyInput
                label="OpenAI API Key"
                value={openAIKey}
                onChange={setOpenAIKey}
              />
            )}
            {sttProvider === 'whisper' && (
              <ApiKeyInput
                label="Whisper API Key"
                value={whisperKey}
                onChange={setWhisperKey}
              />
            )}
          </div>
        </Section>
      )}

      {/* Language */}
      <Section label={t('voice.language')} icon={<Globe size={16} />}>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-primary)] transition-colors"
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </Section>

      {/* Speed */}
      <Section label={`${t('voice.speed')}: ${speed.toFixed(1)}x`} icon={<Zap size={16} />}>
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.1}
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className="w-full accent-[var(--accent-primary)] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
          <span>0.5x</span>
          <span>1.0x</span>
          <span>2.0x</span>
        </div>
      </Section>

      {/* Pitch */}
      <Section label={`${t('voice.pitch')}: ${pitch.toFixed(1)}`} icon={<Volume2 size={16} />}>
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.1}
          value={pitch}
          onChange={(e) => setPitch(parseFloat(e.target.value))}
          className="w-full accent-[var(--accent-primary)] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-[var(--text-muted)] mt-1">
          <span>{t('voice.pitchLow')}</span>
          <span>{t('voice.pitchNormal')}</span>
          <span>{t('voice.pitchHigh')}</span>
        </div>
      </Section>

      {/* Auto voice reply toggle */}
      <Section label={t('voice.autoReply')} icon={<Volume2 size={16} />}>
        <button
          type="button"
          onClick={() => setAutoVoiceReply(!autoVoiceReply)}
          className={`
            relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer
            ${autoVoiceReply ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)]'}
          `}
        >
          <motion.div
            className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
            animate={{ x: autoVoiceReply ? 20 : 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
      </Section>

      {/* Test button */}
      <motion.button
        type="button"
        onClick={testVoice}
        disabled={isTesting}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-white text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        whileTap={{ scale: 0.97 }}
      >
        <Play size={16} fill="currentColor" />
        {isTesting ? t('voice.playing') : t('voice.test')}
      </motion.button>
    </div>
  );
}

// --- Internal sub-components ---

function Section({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[var(--text-muted)]">{icon}</span>
        <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
      </div>
      {children}
    </div>
  );
}

function ProviderPill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer
        ${selected
          ? 'bg-[var(--accent-primary)] text-white'
          : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
        }
      `}
    >
      {label}
    </button>
  );
}

function ApiKeyInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs text-[var(--text-muted)] mb-1 block">{label}</label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="sk-..."
        className="w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] px-3 py-2 text-sm outline-none focus:border-[var(--accent-primary)] transition-colors font-mono"
      />
    </div>
  );
}
