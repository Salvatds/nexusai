import { VOICE } from '@/config/constants';

interface AudioRecorderOptions {
  maxDuration?: number;
  mimeType?: string;
  audioBitsPerSecond?: number;
}

interface AudioRecorderCallbacks {
  onStart?: () => void;
  onStop?: (blob: Blob, duration: number) => void;
  onError?: (error: string) => void;
  onWaveformData?: (data: number[]) => void;
  onDurationUpdate?: (seconds: number) => void;
}

class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private chunks: Blob[] = [];
  private callbacks: AudioRecorderCallbacks = {};
  private startTime: number = 0;
  private durationTimer: ReturnType<typeof setInterval> | null = null;
  private waveformTimer: ReturnType<typeof requestAnimationFrame> | null = null;
  private maxDuration: number;
  private maxDurationTimer: ReturnType<typeof setTimeout> | null = null;
  private mimeType: string;
  private waveformData: number[] = [];
  private isRecording: boolean = false;

  constructor(options?: AudioRecorderOptions) {
    this.maxDuration = options?.maxDuration ?? VOICE.maxRecordingDuration;
    this.mimeType = options?.mimeType ?? this.getPreferredMimeType();
  }

  private getPreferredMimeType(): string {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return 'audio/webm';
  }

  async start(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      });

      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType: this.mimeType,
      });

      this.chunks = [];
      this.waveformData = [];

      // Set up audio analysis for waveform
      this.audioContext = new AudioContext();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.mimeType });
        const duration = (Date.now() - this.startTime) / 1000;
        this.callbacks.onStop?.(blob, duration);
        this.cleanup();
      };

      this.mediaRecorder.onerror = () => {
        this.callbacks.onError?.('Error durante la grabacion');
        this.cleanup();
      };

      this.mediaRecorder.start(100); // Collect data every 100ms
      this.startTime = Date.now();
      this.isRecording = true;
      this.callbacks.onStart?.();

      // Duration updates
      this.durationTimer = setInterval(() => {
        const elapsed = (Date.now() - this.startTime) / 1000;
        this.callbacks.onDurationUpdate?.(elapsed);
      }, 100);

      // Waveform data collection
      this.collectWaveform();

      // Auto-stop at max duration
      this.maxDurationTimer = setTimeout(() => {
        if (this.isRecording) this.stop();
      }, this.maxDuration * 1000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo acceder al microfono';
      this.callbacks.onError?.(message);
    }
  }

  private collectWaveform(): void {
    if (!this.analyser || !this.isRecording) return;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    this.analyser.getByteTimeDomainData(dataArray);

    // Calculate RMS amplitude
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      const float = (dataArray[i] - 128) / 128;
      sum += float * float;
    }
    const rms = Math.sqrt(sum / bufferLength);
    const normalized = Math.min(1, rms * 3); // Amplify for visibility

    this.waveformData.push(normalized);
    this.callbacks.onWaveformData?.([...this.waveformData]);

    this.waveformTimer = requestAnimationFrame(() => this.collectWaveform());
  }

  stop(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.isRecording = false;
      this.mediaRecorder.stop();
    }
  }

  private cleanup(): void {
    this.isRecording = false;

    if (this.durationTimer) {
      clearInterval(this.durationTimer);
      this.durationTimer = null;
    }

    if (this.maxDurationTimer) {
      clearTimeout(this.maxDurationTimer);
      this.maxDurationTimer = null;
    }

    if (this.waveformTimer) {
      cancelAnimationFrame(this.waveformTimer);
      this.waveformTimer = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    this.analyser = null;
  }

  getBlob(): Blob | null {
    if (this.chunks.length === 0) return null;
    return new Blob(this.chunks, { type: this.mimeType });
  }

  getDuration(): number {
    if (this.startTime === 0) return 0;
    return (Date.now() - this.startTime) / 1000;
  }

  getWaveformData(): number[] {
    return [...this.waveformData];
  }

  getIsRecording(): boolean {
    return this.isRecording;
  }

  onStart(callback: () => void): void {
    this.callbacks.onStart = callback;
  }

  onStop(callback: (blob: Blob, duration: number) => void): void {
    this.callbacks.onStop = callback;
  }

  onError(callback: (error: string) => void): void {
    this.callbacks.onError = callback;
  }

  onWaveformData(callback: (data: number[]) => void): void {
    this.callbacks.onWaveformData = callback;
  }

  onDurationUpdate(callback: (seconds: number) => void): void {
    this.callbacks.onDurationUpdate = callback;
  }

  destroy(): void {
    this.stop();
    this.cleanup();
    this.callbacks = {};
    this.chunks = [];
    this.waveformData = [];
  }

  static isSupported(): boolean {
    return typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof MediaRecorder !== 'undefined';
  }
}

export { AudioRecorder };
export type { AudioRecorderOptions, AudioRecorderCallbacks };
