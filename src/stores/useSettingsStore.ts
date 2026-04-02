import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeId } from '@/config/themes';
import { applyTheme } from '@/config/themes';
import type { TTSProvider, STTProvider } from '@/types/voice';
import { obfuscate, deobfuscate } from '@/utils/crypto';

function detectLanguage(): string {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'es';
  const lang = nav.split('-')[0];
  const supported = ['es','en','fr','de','it','pt','ja','zh','ko','ar','hi','ru','tr','nl','pl','sv','no','da','fi','el','cs','ro','hu','uk','vi','th','id','ms','fil','he'];
  return supported.includes(lang) ? lang : 'en';
}

export type ChatBackground =
  | { type: 'solid'; value: string }
  | { type: 'gradient'; value: string }
  | { type: 'pattern'; value: string };

export type FontSize = 'small' | 'medium' | 'large';
export type MessageDensity = 'compact' | 'comfortable' | 'spacious';

/** User-customizable color overrides (hex). Empty string = use theme default. */
export interface CustomColors {
  accentPrimary: string;
  textPrimary: string;
  textSecondary: string;
  bgPrimary: string;
  bgSecondary: string;
  userBubble: string;
  agentBubble: string;
}

const defaultCustomColors: CustomColors = {
  accentPrimary: '',
  textPrimary: '',
  textSecondary: '',
  bgPrimary: '',
  bgSecondary: '',
  userBubble: '',
  agentBubble: '',
};

export type FontFamily = 'system' | 'geist' | 'inter' | 'roboto' | 'mono';

interface SettingsState {
  theme: ThemeId;
  language: string;
  onboarded: boolean;
  aiDisclaimerAccepted: boolean;
  aiDisclaimerAcceptedAt: string | null;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  chatBackground: ChatBackground;
  fontSize: FontSize;
  messageDensity: MessageDensity;
  fontFamily: FontFamily;
  customColors: CustomColors;
  notifyOnMessages: boolean;
  notifyOnTasks: boolean;
  notifyOnAgentStatus: boolean;
  dndStart: string;
  dndEnd: string;

  // Voice settings
  ttsProvider: TTSProvider;
  sttProvider: STTProvider;
  voiceLanguage: string;
  voiceSpeed: number;
  voicePitch: number;
  autoVoiceReply: boolean;
  elevenLabsKey: string;
  openAIKey: string;
  whisperKey: string;

  setTheme: (theme: ThemeId) => void;
  setLanguage: (lang: string) => void;
  setOnboarded: (value: boolean) => void;
  setAiDisclaimerAccepted: () => void;
  toggleSound: () => void;
  toggleNotifications: () => void;
  setChatBackground: (bg: ChatBackground) => void;
  setFontSize: (size: FontSize) => void;
  setMessageDensity: (density: MessageDensity) => void;
  setFontFamily: (font: FontFamily) => void;
  setCustomColor: (key: keyof CustomColors, value: string) => void;
  resetCustomColors: () => void;
  setNotifyOnMessages: (v: boolean) => void;
  setNotifyOnTasks: (v: boolean) => void;
  setNotifyOnAgentStatus: (v: boolean) => void;
  setDndSchedule: (start: string, end: string) => void;
  setTtsProvider: (provider: TTSProvider) => void;
  setSttProvider: (provider: STTProvider) => void;
  setVoiceLanguage: (lang: string) => void;
  setVoiceSpeed: (speed: number) => void;
  setVoicePitch: (pitch: number) => void;
  setAutoVoiceReply: (v: boolean) => void;
  setElevenLabsKey: (key: string) => void;
  setOpenAIKey: (key: string) => void;
  setWhisperKey: (key: string) => void;
}

const API_KEY_FIELDS = ['elevenLabsKey', 'openAIKey', 'whisperKey'] as const;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: detectLanguage(),
      onboarded: false,
      aiDisclaimerAccepted: false,
      aiDisclaimerAcceptedAt: null,
      soundEnabled: true,
      notificationsEnabled: true,
      chatBackground: { type: 'solid', value: 'var(--bg-chat)' },
      fontSize: 'medium',
      messageDensity: 'comfortable',
      fontFamily: 'geist',
      customColors: { ...defaultCustomColors },
      notifyOnMessages: true,
      notifyOnTasks: true,
      notifyOnAgentStatus: false,
      dndStart: '23:00',
      dndEnd: '07:00',

      // Voice defaults
      ttsProvider: 'web',
      sttProvider: 'web',
      voiceLanguage: 'es-ES',
      voiceSpeed: 1.0,
      voicePitch: 1.0,
      autoVoiceReply: false,
      elevenLabsKey: '',
      openAIKey: '',
      whisperKey: '',

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      setLanguage: (language) => set({ language }),
      setOnboarded: (onboarded) => set({ onboarded }),
      setAiDisclaimerAccepted: () => set({ aiDisclaimerAccepted: true, aiDisclaimerAcceptedAt: new Date().toISOString() }),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleNotifications: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      setChatBackground: (chatBackground) => set({ chatBackground }),
      setFontSize: (fontSize) => set({ fontSize }),
      setMessageDensity: (messageDensity) => set({ messageDensity }),
      setFontFamily: (fontFamily) => set({ fontFamily }),
      setCustomColor: (key, value) => set((s) => ({
        customColors: { ...s.customColors, [key]: value },
      })),
      resetCustomColors: () => set({ customColors: { ...defaultCustomColors } }),
      setNotifyOnMessages: (notifyOnMessages) => set({ notifyOnMessages }),
      setNotifyOnTasks: (notifyOnTasks) => set({ notifyOnTasks }),
      setNotifyOnAgentStatus: (notifyOnAgentStatus) => set({ notifyOnAgentStatus }),
      setDndSchedule: (dndStart, dndEnd) => set({ dndStart, dndEnd }),
      setTtsProvider: (ttsProvider) => set({ ttsProvider }),
      setSttProvider: (sttProvider) => set({ sttProvider }),
      setVoiceLanguage: (voiceLanguage) => set({ voiceLanguage }),
      setVoiceSpeed: (voiceSpeed) => set({ voiceSpeed }),
      setVoicePitch: (voicePitch) => set({ voicePitch }),
      setAutoVoiceReply: (autoVoiceReply) => set({ autoVoiceReply }),
      setElevenLabsKey: (elevenLabsKey) => set({ elevenLabsKey }),
      setOpenAIKey: (openAIKey) => set({ openAIKey }),
      setWhisperKey: (whisperKey) => set({ whisperKey }),
    }),
    {
      name: 'nexus-settings',
      version: 1,
      migrate: (persisted: unknown) => {
        return persisted as Partial<SettingsState>;
      },
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name);
          if (!raw) return null;
          try {
            const parsed = JSON.parse(raw);
            if (parsed?.state) {
              for (const field of API_KEY_FIELDS) {
                if (parsed.state[field]) {
                  parsed.state[field] = deobfuscate(parsed.state[field]);
                }
              }
            }
            return parsed;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          const cloned = JSON.parse(JSON.stringify(value));
          if (cloned?.state) {
            for (const field of API_KEY_FIELDS) {
              if (cloned.state[field]) {
                cloned.state[field] = obfuscate(cloned.state[field]);
              }
            }
          }
          localStorage.setItem(name, JSON.stringify(cloned));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
