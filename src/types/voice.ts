export interface VoiceConfig {
  ttsProvider: 'web' | 'elevenlabs' | 'openai';
  sttProvider: 'web' | 'whisper';
  voiceId?: string;
  language: string;
  speed: number;
  pitch: number;
  autoPlay: boolean;
}

export interface VoiceSession {
  active: boolean;
  listening: boolean;
  speaking: boolean;
  transcript: string;
  agentId: string;
}

export type TTSProvider = 'web' | 'elevenlabs' | 'openai';
export type STTProvider = 'web' | 'whisper';
