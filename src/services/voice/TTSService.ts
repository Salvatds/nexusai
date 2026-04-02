import type { TTSProvider } from '@/types/voice';
import { VOICE } from '@/config/constants';

interface TTSOptions {
  voice?: string;
  speed?: number;
  pitch?: number;
  language?: string;
  provider?: TTSProvider;
}

interface TTSCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
  onPause?: () => void;
  onResume?: () => void;
}

interface QueueItem {
  text: string;
  options?: TTSOptions;
}

class TTSService {
  private synth: SpeechSynthesis;

  private callbacks: TTSCallbacks = {};
  private queue: QueueItem[] = [];
  private isProcessing: boolean = false;
  private provider: TTSProvider = 'web';

  private language: string = VOICE.defaultLanguage;
  private speed: number = VOICE.defaultSpeed;
  private pitch: number = VOICE.defaultPitch;
  private voiceId: string | undefined;

  constructor(options?: TTSOptions) {
    this.synth = window.speechSynthesis;
    if (options?.language) this.language = options.language;
    if (options?.speed) this.speed = options.speed;
    if (options?.pitch) this.pitch = options.pitch;
    if (options?.voice) this.voiceId = options.voice;
    if (options?.provider) this.provider = options.provider;
  }

  speak(text: string, options?: TTSOptions): void {
    if (this.provider === 'elevenlabs') {
      this.speakElevenLabs(text, options);
      return;
    }
    if (this.provider === 'openai') {
      this.speakOpenAI(text, options);
      return;
    }

    this.queue.push({ text, options });
    if (!this.isProcessing) {
      this.processQueue();
    }
  }

  private processQueue(): void {
    if (this.queue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const item = this.queue.shift()!;
    this.speakWeb(item.text, item.options);
  }

  private speakWeb(text: string, options?: TTSOptions): void {
    // Cancel any ongoing speech first
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options?.language ?? this.language;
    utterance.rate = options?.speed ?? this.speed;
    utterance.pitch = options?.pitch ?? this.pitch;

    // Find matching voice
    const targetVoiceId = options?.voice ?? this.voiceId;
    if (targetVoiceId) {
      const voices = this.synth.getVoices();
      const match = voices.find(
        (v) => v.name === targetVoiceId || v.voiceURI === targetVoiceId
      );
      if (match) utterance.voice = match;
    }

    utterance.onstart = () => {
      this.callbacks.onStart?.();
    };

    utterance.onend = () => {

      this.callbacks.onEnd?.();
      this.processQueue();
    };

    utterance.onerror = (e) => {

      this.callbacks.onError?.(e.error);
      this.processQueue();
    };

    this.synth.speak(utterance);
  }

  stop(): void {
    this.queue = [];
    this.isProcessing = false;
    this.synth.cancel();
  }

  pause(): void {
    this.synth.pause();
    this.callbacks.onPause?.();
  }

  resume(): void {
    this.synth.resume();
    this.callbacks.onResume?.();
  }

  get isSpeaking(): boolean {
    return this.synth.speaking;
  }

  get isPaused(): boolean {
    return this.synth.paused;
  }

  onStart(callback: () => void): void {
    this.callbacks.onStart = callback;
  }

  onEnd(callback: () => void): void {
    this.callbacks.onEnd = callback;
  }

  onError(callback: (error: string) => void): void {
    this.callbacks.onError = callback;
  }

  onPause(callback: () => void): void {
    this.callbacks.onPause = callback;
  }

  onResume(callback: () => void): void {
    this.callbacks.onResume = callback;
  }

  setLanguage(language: string): void {
    this.language = language;
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.1, Math.min(3, speed));
  }

  setPitch(pitch: number): void {
    this.pitch = Math.max(0, Math.min(2, pitch));
  }

  setVoice(voiceId: string): void {
    this.voiceId = voiceId;
  }

  setProvider(provider: TTSProvider): void {
    this.provider = provider;
  }

  getVoices(): SpeechSynthesisVoice[] {
    return this.synth.getVoices();
  }

  getVoicesForLanguage(language: string): SpeechSynthesisVoice[] {
    return this.synth.getVoices().filter((v) => v.lang.startsWith(language.split('-')[0]));
  }

  destroy(): void {
    this.stop();
    this.callbacks = {};
  }

  // --- ElevenLabs placeholder ---
  private async speakElevenLabs(text: string, _options?: TTSOptions): Promise<void> {
    console.warn('[TTSService] ElevenLabs API not yet implemented, falling back to Web Speech');
    this.speakWeb(text, _options);
  }

  // --- OpenAI TTS placeholder ---
  private async speakOpenAI(text: string, _options?: TTSOptions): Promise<void> {
    console.warn('[TTSService] OpenAI TTS API not yet implemented, falling back to Web Speech');
    this.speakWeb(text, _options);
  }

  static isSupported(): boolean {
    return 'speechSynthesis' in window;
  }
}

export { TTSService };
export type { TTSOptions, TTSCallbacks };
