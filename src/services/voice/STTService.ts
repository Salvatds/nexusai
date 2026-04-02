import type { STTProvider } from '@/types/voice';
import { VOICE } from '@/config/constants';

type SpeechRecognitionEvent = {
  results: SpeechRecognitionResultList;
  resultIndex: number;
};

type SpeechRecognitionErrorEvent = {
  error: string;
  message: string;
};

interface STTCallbacks {
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

interface STTOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  provider?: STTProvider;
}

class STTService {
  private recognition: SpeechRecognition | null = null;
  private callbacks: STTCallbacks = {};
  private language: string = VOICE.defaultLanguage;
  private continuous: boolean = false;
  private isRunning: boolean = false;
  private provider: STTProvider = 'web';

  constructor(options?: STTOptions) {
    if (options?.language) this.language = options.language;
    if (options?.continuous) this.continuous = options.continuous;
    if (options?.provider) this.provider = options.provider;
  }

  private initWebSpeech(): boolean {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      this.callbacks.onError?.('Speech Recognition API no disponible en este navegador');
      return false;
    }

    this.recognition = new SpeechRecognitionClass();
    this.recognition.lang = this.language;
    this.recognition.continuous = this.continuous;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      if (finalTranscript) {
        this.callbacks.onResult?.(finalTranscript, true);
      } else if (interimTranscript) {
        this.callbacks.onResult?.(interimTranscript, false);
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech') return;
      this.callbacks.onError?.(event.error);
    };

    this.recognition.onstart = () => {
      this.isRunning = true;
      this.callbacks.onStart?.();
    };

    this.recognition.onend = () => {
      this.isRunning = false;
      if (this.continuous && this.isRunning) {
        // Restart if continuous mode was interrupted
        try {
          this.recognition?.start();
        } catch {
          // Already started
        }
      }
      this.callbacks.onEnd?.();
    };

    return true;
  }

  start(): void {
    if (this.provider === 'whisper') {
      this.startWhisper();
      return;
    }

    if (!this.recognition) {
      if (!this.initWebSpeech()) return;
    }

    try {
      this.recognition?.start();
    } catch {
      // Recognition already started
    }
  }

  stop(): void {
    this.isRunning = false;
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  abort(): void {
    this.isRunning = false;
    if (this.recognition) {
      this.recognition.abort();
    }
  }

  onResult(callback: (transcript: string, isFinal: boolean) => void): void {
    this.callbacks.onResult = callback;
  }

  onError(callback: (error: string) => void): void {
    this.callbacks.onError = callback;
  }

  onStart(callback: () => void): void {
    this.callbacks.onStart = callback;
  }

  onEnd(callback: () => void): void {
    this.callbacks.onEnd = callback;
  }

  setLanguage(language: string): void {
    this.language = language;
    if (this.recognition) {
      this.recognition.lang = language;
    }
  }

  setContinuous(continuous: boolean): void {
    this.continuous = continuous;
    if (this.recognition) {
      this.recognition.continuous = continuous;
    }
  }

  setProvider(provider: STTProvider): void {
    this.provider = provider;
    // Reset recognition when provider changes
    this.destroy();
  }

  getIsRunning(): boolean {
    return this.isRunning;
  }

  destroy(): void {
    this.stop();
    this.recognition = null;
    this.callbacks = {};
  }

  // --- Whisper API placeholder ---
  private async startWhisper(): Promise<void> {
    // Placeholder: In production, this would record audio and send to Whisper API
    // For now, fall back to Web Speech API with a warning
    console.warn('[STTService] Whisper API not yet implemented, falling back to Web Speech');
    this.provider = 'web';
    this.start();
  }

  static isSupported(): boolean {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
}

export { STTService };
export type { STTCallbacks, STTOptions };
