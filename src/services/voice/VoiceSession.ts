import { STTService } from './STTService';
import { TTSService } from './TTSService';
import { VOICE } from '@/config/constants';
import type { VoiceConfig } from '@/types/voice';

type VoiceSessionStatus = 'idle' | 'listening' | 'processing' | 'speaking';

interface VoiceSessionCallbacks {
  onTranscript?: (text: string, isFinal: boolean) => void;
  onAgentSpeaking?: (text: string) => void;
  onSilence?: () => void;
  onStatusChange?: (status: VoiceSessionStatus) => void;
  onError?: (error: string) => void;
  onProcessMessage?: (transcript: string) => Promise<string>;
}

interface VoiceSessionOptions {
  silenceTimeout?: number;
  config?: Partial<VoiceConfig>;
}

class VoiceSession {
  private stt: STTService;
  private tts: TTSService;
  private callbacks: VoiceSessionCallbacks = {};
  private status: VoiceSessionStatus = 'idle';
  private agentId: string = '';
  private silenceTimer: ReturnType<typeof setTimeout> | null = null;
  private silenceTimeout: number;
  private active: boolean = false;
  private lastTranscript: string = '';

  constructor(options?: VoiceSessionOptions) {
    this.silenceTimeout = options?.silenceTimeout ?? VOICE.silenceTimeout;

    this.stt = new STTService({
      language: options?.config?.language ?? VOICE.defaultLanguage,
      continuous: true,
      provider: options?.config?.sttProvider ?? 'web',
    });

    this.tts = new TTSService({
      language: options?.config?.language ?? VOICE.defaultLanguage,
      speed: options?.config?.speed ?? VOICE.defaultSpeed,
      pitch: options?.config?.pitch ?? VOICE.defaultPitch,
      provider: options?.config?.ttsProvider ?? 'web',
    });

    this.setupSTTCallbacks();
    this.setupTTSCallbacks();
  }

  private setupSTTCallbacks(): void {
    this.stt.onResult((transcript, isFinal) => {
      this.callbacks.onTranscript?.(transcript, isFinal);

      // Reset silence detection
      this.resetSilenceTimer();

      if (isFinal) {
        this.lastTranscript = transcript;
        this.handleFinalTranscript(transcript);
      }
    });

    this.stt.onError((error) => {
      this.callbacks.onError?.(error);
    });

    this.stt.onEnd(() => {
      // If session still active and we were listening, start silence detection
      if (this.active && this.status === 'listening') {
        this.startSilenceTimer();
      }
    });
  }

  private setupTTSCallbacks(): void {
    this.tts.onStart(() => {
      this.setStatus('speaking');
    });

    this.tts.onEnd(() => {
      if (this.active) {
        // Return to listening after speaking
        this.setStatus('listening');
        this.startListening();
      }
    });

    this.tts.onError((error) => {
      this.callbacks.onError?.(error);
      if (this.active) {
        this.setStatus('listening');
        this.startListening();
      }
    });
  }

  private async handleFinalTranscript(transcript: string): Promise<void> {
    if (!this.active || !transcript.trim()) return;

    // Stop listening while processing
    this.stt.stop();
    this.clearSilenceTimer();
    this.setStatus('processing');

    try {
      if (this.callbacks.onProcessMessage) {
        const response = await this.callbacks.onProcessMessage(transcript);
        if (this.active && response) {
          this.callbacks.onAgentSpeaking?.(response);
          this.tts.speak(response);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al procesar mensaje';
      this.callbacks.onError?.(message);
      if (this.active) {
        this.setStatus('listening');
        this.startListening();
      }
    }
  }

  private startListening(): void {
    if (!this.active) return;
    this.stt.start();
    this.startSilenceTimer();
  }

  private startSilenceTimer(): void {
    this.clearSilenceTimer();
    this.silenceTimer = setTimeout(() => {
      if (this.active && this.status === 'listening') {
        this.callbacks.onSilence?.();
        // Restart listening - silence doesn't mean we stop
        this.startSilenceTimer();
      }
    }, this.silenceTimeout);
  }

  private resetSilenceTimer(): void {
    this.clearSilenceTimer();
    this.startSilenceTimer();
  }

  private clearSilenceTimer(): void {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  private setStatus(status: VoiceSessionStatus): void {
    this.status = status;
    this.callbacks.onStatusChange?.(status);
  }

  // --- Public API ---

  start(agentId: string): void {
    this.agentId = agentId;
    this.active = true;
    this.setStatus('listening');
    this.startListening();
  }

  stop(): void {
    this.active = false;
    this.clearSilenceTimer();
    this.stt.stop();
    this.tts.stop();
    this.setStatus('idle');
    this.lastTranscript = '';
  }

  isActive(): boolean {
    return this.active;
  }

  getStatus(): VoiceSessionStatus {
    return this.status;
  }

  getAgentId(): string {
    return this.agentId;
  }

  getLastTranscript(): string {
    return this.lastTranscript;
  }

  // Callbacks
  onTranscript(callback: (text: string, isFinal: boolean) => void): void {
    this.callbacks.onTranscript = callback;
  }

  onAgentSpeaking(callback: (text: string) => void): void {
    this.callbacks.onAgentSpeaking = callback;
  }

  onSilence(callback: () => void): void {
    this.callbacks.onSilence = callback;
  }

  onStatusChange(callback: (status: VoiceSessionStatus) => void): void {
    this.callbacks.onStatusChange = callback;
  }

  onError(callback: (error: string) => void): void {
    this.callbacks.onError = callback;
  }

  onProcessMessage(callback: (transcript: string) => Promise<string>): void {
    this.callbacks.onProcessMessage = callback;
  }

  // Configuration
  updateConfig(config: Partial<VoiceConfig>): void {
    if (config.language) {
      this.stt.setLanguage(config.language);
      this.tts.setLanguage(config.language);
    }
    if (config.speed !== undefined) this.tts.setSpeed(config.speed);
    if (config.pitch !== undefined) this.tts.setPitch(config.pitch);
    if (config.sttProvider) this.stt.setProvider(config.sttProvider);
    if (config.ttsProvider) this.tts.setProvider(config.ttsProvider);
    if (config.voiceId) this.tts.setVoice(config.voiceId);
  }

  destroy(): void {
    this.stop();
    this.stt.destroy();
    this.tts.destroy();
    this.callbacks = {};
  }
}

export { VoiceSession };
export type { VoiceSessionStatus, VoiceSessionCallbacks, VoiceSessionOptions };
