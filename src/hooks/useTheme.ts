import { useCallback } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import type { ThemeId } from '@/config/themes';

const CHAT_BG_KEY = 'nexus-chat-background';

interface UseThemeReturn {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  chatBackground: string;
  setChatBackground: (bg: string) => void;
}

export function useTheme(): UseThemeReturn {
  const theme = useSettingsStore((s) => s.theme);
  const setThemeStore = useSettingsStore((s) => s.setTheme);

  const chatBackground = typeof window !== 'undefined'
    ? localStorage.getItem(CHAT_BG_KEY) ?? ''
    : '';

  const setChatBackground = useCallback((bg: string) => {
    localStorage.setItem(CHAT_BG_KEY, bg);
    document.documentElement.style.setProperty('--chat-background', bg);
  }, []);

  const setTheme = useCallback((t: ThemeId) => {
    setThemeStore(t);
  }, [setThemeStore]);

  return { theme, setTheme, chatBackground, setChatBackground };
}
