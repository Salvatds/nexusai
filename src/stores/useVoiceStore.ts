import { create } from 'zustand';
import type { VoiceSession } from '@/types/voice';

interface VoiceState {
  session: VoiceSession | null;
  talkMode: boolean;

  startSession: (agentId: string) => void;
  endSession: () => void;
  setListening: (listening: boolean) => void;
  setSpeaking: (speaking: boolean) => void;
  setTranscript: (transcript: string) => void;
  toggleTalkMode: () => void;
}

export const useVoiceStore = create<VoiceState>()((set) => ({
  session: null,
  talkMode: false,

  startSession: (agentId) => set({
    session: { active: true, listening: false, speaking: false, transcript: '', agentId },
  }),

  endSession: () => set({ session: null, talkMode: false }),

  setListening: (listening) => set((s) => ({
    session: s.session ? { ...s.session, listening } : null,
  })),

  setSpeaking: (speaking) => set((s) => ({
    session: s.session ? { ...s.session, speaking } : null,
  })),

  setTranscript: (transcript) => set((s) => ({
    session: s.session ? { ...s.session, transcript } : null,
  })),

  toggleTalkMode: () => set((s) => ({ talkMode: !s.talkMode })),
}));
