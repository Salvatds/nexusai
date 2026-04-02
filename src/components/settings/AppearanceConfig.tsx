import { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, Check } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { themes, type ThemeId } from '@/config/themes';
import { useTranslation, supportedLocaleEntries, setLocale, getLocale } from '@/config/i18n';

type ChatBgType = 'default' | 'gradient' | 'pattern' | 'custom';
type FontSize = 'small' | 'medium' | 'large';
type Density = 'compact' | 'comfortable' | 'spacious';

const presetGradients = [
  { id: 'g1', css: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' },
  { id: 'g2', css: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)' },
  { id: 'g3', css: 'linear-gradient(135deg, #0d1117, #161b22, #21262d)' },
  { id: 'g4', css: 'linear-gradient(135deg, #1b1b2f, #162447, #1f4068)' },
  { id: 'g5', css: 'linear-gradient(135deg, #141e30, #243b55)' },
  { id: 'g6', css: 'linear-gradient(135deg, #0c0c1d, #1a0a2e, #2d1b69)' },
];

const presetPatterns = [
  { id: 'p1', label: 'Dots', css: 'radial-gradient(circle, var(--border-subtle) 1px, transparent 1px)', size: '20px 20px' },
  { id: 'p2', label: 'Grid', css: 'linear-gradient(var(--border-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)', size: '24px 24px' },
  { id: 'p3', label: 'Diagonal', css: 'repeating-linear-gradient(45deg, transparent, transparent 10px, var(--border-subtle) 10px, var(--border-subtle) 11px)', size: 'auto' },
  { id: 'p4', label: 'Crosses', css: 'radial-gradient(circle, var(--border-subtle) 1px, transparent 1px), radial-gradient(circle, var(--border-subtle) 1px, transparent 1px)', size: '20px 20px' },
];

const themePreviews: Record<ThemeId, { bg: string; surface: string; accent: string }> = {
  dark: { bg: '#0a0a0f', surface: '#14141f', accent: '#6366f1' },
  light: { bg: '#f8f8fc', surface: '#ffffff', accent: '#6366f1' },
  oled: { bg: '#000000', surface: '#0a0a0a', accent: '#6366f1' },
};

export function AppearanceConfig() {
  const t = useTranslation();
  const { theme, setTheme, language, setLanguage } = useSettingsStore();
  const [chatBgType, setChatBgType] = useState<ChatBgType>('default');
  const [selectedGradient, setSelectedGradient] = useState(presetGradients[0].id);
  const [selectedPattern, setSelectedPattern] = useState(presetPatterns[0].id);
  const [customColor, setCustomColor] = useState('#0a0a0f');
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [density, setDensity] = useState<Density>('comfortable');

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    setLocale(lang);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
          <Palette size={20} className="text-[var(--accent-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('settings.appearance')}
          </h3>
        </div>
      </div>

      {/* Theme selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.appearance.theme')}
        </label>
        <div className="flex gap-3">
          {themes.map((th) => {
            const preview = themePreviews[th.id];
            const active = theme === th.id;
            return (
              <button
                key={th.id}
                onClick={() => setTheme(th.id)}
                className={`relative flex flex-col items-center gap-2 p-3 rounded-[var(--radius-md)] border-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                }`}
              >
                {/* Swatch */}
                <div
                  className="w-16 h-12 rounded-[var(--radius-sm)] overflow-hidden flex flex-col"
                  style={{ backgroundColor: preview.bg }}
                >
                  <div className="h-3 w-full" style={{ backgroundColor: preview.accent }} />
                  <div className="flex-1 p-1.5 flex flex-col gap-1">
                    <div className="h-1 w-8 rounded-full" style={{ backgroundColor: preview.surface }} />
                    <div className="h-1 w-6 rounded-full" style={{ backgroundColor: preview.surface }} />
                  </div>
                </div>
                <span className="text-[10px] font-medium text-[var(--text-primary)]">{th.label}</span>
                {active && (
                  <motion.div
                    layoutId="theme-check"
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[var(--accent-primary)] flex items-center justify-center"
                  >
                    <Check size={10} className="text-white" />
                  </motion.div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat background */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.appearance.chatBg')}
        </label>

        {/* Type tabs */}
        <div className="flex gap-1.5 mb-2">
          {(['default', 'gradient', 'pattern', 'custom'] as ChatBgType[]).map((type) => (
            <button
              key={type}
              onClick={() => setChatBgType(type)}
              className={`px-3 py-1.5 text-[10px] font-medium rounded-full transition-all cursor-pointer ${
                chatBgType === type
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {t(`settings.appearance.chatBg.${type}`)}
            </button>
          ))}
        </div>

        {/* Gradient options */}
        {chatBgType === 'gradient' && (
          <div className="grid grid-cols-3 gap-2">
            {presetGradients.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedGradient(g.id)}
                className={`h-14 rounded-[var(--radius-sm)] border-2 transition-all cursor-pointer ${
                  selectedGradient === g.id
                    ? 'border-[var(--accent-primary)]'
                    : 'border-transparent hover:border-[var(--border-default)]'
                }`}
                style={{ background: g.css }}
              />
            ))}
          </div>
        )}

        {/* Pattern options */}
        {chatBgType === 'pattern' && (
          <div className="grid grid-cols-2 gap-2">
            {presetPatterns.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPattern(p.id)}
                className={`h-14 rounded-[var(--radius-sm)] border-2 transition-all cursor-pointer bg-[var(--bg-primary)] ${
                  selectedPattern === p.id
                    ? 'border-[var(--accent-primary)]'
                    : 'border-transparent hover:border-[var(--border-default)]'
                }`}
                style={{
                  backgroundImage: p.css,
                  backgroundSize: p.size,
                }}
              >
                <span className="text-[9px] font-medium text-[var(--text-muted)]">{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Custom color */}
        {chatBgType === 'custom' && (
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="w-10 h-10 rounded-[var(--radius-sm)] cursor-pointer border border-[var(--border-default)] bg-transparent"
            />
            <input
              type="text"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="flex-1 px-3 py-2 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}
      </div>

      {/* Font size */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.appearance.fontSize')}
        </label>
        <div className="flex gap-2">
          {(['small', 'medium', 'large'] as FontSize[]).map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`flex-1 py-2 text-center rounded-[var(--radius-sm)] transition-all cursor-pointer ${
                fontSize === size
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <span
                className={`font-medium ${
                  size === 'small' ? 'text-[10px]' : size === 'medium' ? 'text-xs' : 'text-sm'
                }`}
              >
                {t(`settings.appearance.fontSize.${size}`)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Message density */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.appearance.density')}
        </label>
        <div className="flex gap-2">
          {(['compact', 'comfortable', 'spacious'] as Density[]).map((d) => (
            <button
              key={d}
              onClick={() => setDensity(d)}
              className={`flex-1 py-2 text-xs text-center rounded-[var(--radius-sm)] font-medium transition-all cursor-pointer ${
                density === d
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {t(`settings.appearance.density.${d}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Language selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.appearance.language')}
        </label>
        <div className="grid grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-1">
          {supportedLocaleEntries.map((loc) => {
            const active = (language || getLocale()).startsWith(loc.code);
            return (
              <button
                key={loc.code}
                onClick={() => handleLanguageChange(loc.code)}
                className={`px-2.5 py-1.5 text-[10px] font-medium rounded-[var(--radius-sm)] text-left transition-all cursor-pointer truncate ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {loc.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
