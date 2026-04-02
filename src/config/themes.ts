export type ThemeId = 'dark' | 'light' | 'oled';

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  icon: string;
}

export const themes: ThemeConfig[] = [
  { id: 'dark', label: 'Oscuro', icon: 'moon' },
  { id: 'light', label: 'Claro', icon: 'sun' },
  { id: 'oled', label: 'OLED', icon: 'smartphone' },
];

export function applyTheme(themeId: ThemeId): void {
  document.documentElement.setAttribute('data-theme', themeId);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const colors: Record<ThemeId, string> = {
    dark: '#0a0a0f',
    light: '#f8f8fc',
    oled: '#000000',
  };
  metaTheme?.setAttribute('content', colors[themeId]);
}
