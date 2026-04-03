import { useState, useRef, useCallback } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import type { ChatBackground, FontSize, MessageDensity, FontFamily, CustomColors } from '@/stores/useSettingsStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { SetupPIN } from '@/components/auth/SetupPIN';
import { setLocale, useTranslation } from '@/config/i18n';
import {
  Moon, Sun, Smartphone, ChevronRight, ChevronLeft,
  Wifi, Palette, Bell, Mic, HelpCircle, Globe, MessageSquare,
  Volume2, Type, Droplets, RotateCcw, Check, Shield, Lock,
  Clock, Trash2, AlertTriangle, Eye, ShieldCheck, Key,
  Database, Radio, ScrollText, Code2, Download, Upload, HardDrive,
  Loader2, ExternalLink, Info, Cpu,
} from 'lucide-react';
import { BackupService } from '@/services/backup/BackupService';
import { ProvidersConfig } from '@/components/settings/ProvidersConfig';
import type { ThemeId } from '@/config/themes';

const PRIVACY_POLICY_URL = 'https://salvatds.github.io/nexusai-privacy/';
const SUPPORT_EMAIL = 'nexusai.app@proton.me';

type SettingsSection = 'main' | 'gateway' | 'providers' | 'appearance' | 'notifications' | 'voice' | 'language' | 'help' | 'security' | 'securityInfo' | 'backup';

const themeOptionsDef: { id: ThemeId; labelKey: string; icon: React.ReactNode; desc: string }[] = [
  { id: 'dark', labelKey: 'settings.theme.dark', icon: <Moon size={20} />, desc: 'Elegant dark interface' },
  { id: 'light', labelKey: 'settings.theme.light', icon: <Sun size={20} />, desc: 'Clean light interface' },
  { id: 'oled', labelKey: 'settings.theme.oled', icon: <Smartphone size={20} />, desc: 'Pure black for OLED' },
];

const languages = [
  { code: 'es', label: 'Español', flag: '🇪🇸' }, { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' }, { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' }, { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' }, { code: 'zh', label: '中文', flag: '🇨🇳' },
  { code: 'ko', label: '한국어', flag: '🇰🇷' }, { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' }, { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' }, { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
  { code: 'pl', label: 'Polski', flag: '🇵🇱' }, { code: 'sv', label: 'Svenska', flag: '🇸🇪' },
  { code: 'no', label: 'Norsk', flag: '🇳🇴' }, { code: 'da', label: 'Dansk', flag: '🇩🇰' },
  { code: 'fi', label: 'Suomi', flag: '🇫🇮' }, { code: 'el', label: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'cs', label: 'Čeština', flag: '🇨🇿' }, { code: 'ro', label: 'Română', flag: '🇷🇴' },
  { code: 'hu', label: 'Magyar', flag: '🇭🇺' }, { code: 'uk', label: 'Українська', flag: '🇺🇦' },
  { code: 'vi', label: 'Tiếng Việt', flag: '🇻🇳' }, { code: 'th', label: 'ไทย', flag: '🇹🇭' },
  { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' }, { code: 'ms', label: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'fil', label: 'Filipino', flag: '🇵🇭' }, { code: 'he', label: 'עברית', flag: '🇮🇱' },
];

const gradients = [
  'linear-gradient(135deg, #0a0a1a 0%, #1a1a3e 100%)',
  'linear-gradient(135deg, #0d1117 0%, #161b22 100%)',
  'linear-gradient(135deg, #1a0a2e 0%, #16213e 100%)',
  'linear-gradient(135deg, #0a1628 0%, #1a0a28 100%)',
  'linear-gradient(135deg, #071e0a 0%, #0a1e1e 100%)',
  'linear-gradient(135deg, #1e0a0a 0%, #1e1a0a 100%)',
];

export function SettingsPage() {
  const [section, setSection] = useState<SettingsSection>('main');
  const [showSetupPIN, setShowSetupPIN] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [appearanceDirty, setAppearanceDirty] = useState(false);
  const [backupStatus, setBackupStatus] = useState<'idle' | 'exporting' | 'importing' | 'success' | 'error'>('idle');
  const [backupMessage, setBackupMessage] = useState('');
  const [confirmImport, setConfirmImport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const settings = useSettingsStore();
  const gateway = useGatewayStore();
  const auth = useAuthStore();
  const t = useTranslation();

  // Snapshot of appearance settings for preview+revert
  const appearanceSnap = useRef<{
    theme: ThemeId; chatBackground: ChatBackground; fontSize: FontSize;
    messageDensity: MessageDensity; fontFamily: FontFamily; customColors: CustomColors;
  } | null>(null);

  const enterAppearance = useCallback(() => {
    appearanceSnap.current = {
      theme: settings.theme, chatBackground: settings.chatBackground,
      fontSize: settings.fontSize, messageDensity: settings.messageDensity,
      fontFamily: settings.fontFamily, customColors: { ...settings.customColors },
    };
    setAppearanceDirty(false);
    setSection('appearance');
  }, [settings]);

  const revertAppearance = useCallback(() => {
    const snap = appearanceSnap.current;
    if (!snap) return;
    settings.setTheme(snap.theme);
    settings.setChatBackground(snap.chatBackground);
    settings.setFontSize(snap.fontSize);
    settings.setMessageDensity(snap.messageDensity);
    settings.setFontFamily(snap.fontFamily);
    for (const key of Object.keys(snap.customColors) as (keyof CustomColors)[]) {
      settings.setCustomColor(key, snap.customColors[key]);
    }
    setAppearanceDirty(false);
  }, [settings]);

  const acceptAppearance = useCallback(() => {
    appearanceSnap.current = null;
    setAppearanceDirty(false);
  }, []);

  const goBack = useCallback(() => setSection('main'), []);

  const renderMenuItem = (icon: React.ReactNode, label: string, target: SettingsSection, subtitle?: string) => (
    <button
      onClick={() => setSection(target)}
      className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-[var(--surface-hover)] transition-all cursor-pointer rounded-xl group"
    >
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/10 to-[var(--accent-secondary)]/5 border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)]/70 group-hover:text-[var(--accent-primary)] transition-colors">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
        {subtitle && <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{subtitle}</p>}
      </div>
      <ChevronRight size={16} className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors" />
    </button>
  );

  if (section === 'main') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[var(--border-subtle)]">
          <h1 className="text-lg font-bold tracking-tight">{t('settings.main.title')}</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {renderMenuItem(<Wifi size={18} />, t('settings.gateway.title'), 'gateway', gateway.status === 'connected' ? t('settings.gateway.subtitle.on') : t('settings.gateway.subtitle.off'))}
          {renderMenuItem(<Cpu size={18} />, t('settings.providers.title'), 'providers', t('settings.providers.subtitle'))}
          <button
            onClick={enterAppearance}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left hover:bg-[var(--surface-hover)] transition-all cursor-pointer rounded-xl group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/10 to-[var(--accent-secondary)]/5 border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)]/70 group-hover:text-[var(--accent-primary)] transition-colors">
              <Palette size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-[var(--text-primary)]">{t('settings.appearance.title')}</span>
              <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{`${t('settings.appearance.subtitle')} ${settings.theme}`}</p>
            </div>
            <ChevronRight size={16} className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors" />
          </button>
          {renderMenuItem(<Globe size={18} />, t('settings.language.title'), 'language', languages.find(l => l.code === settings.language)?.label)}
          {renderMenuItem(<Bell size={18} />, t('settings.notifications.title'), 'notifications', settings.notificationsEnabled ? t('settings.notifications.subtitle.on') : t('settings.notifications.subtitle.off'))}
          {renderMenuItem(<Mic size={18} />, t('settings.voice.title'), 'voice', t('settings.voice.subtitle'))}
          {renderMenuItem(<HardDrive size={18} />, t('backup.title'), 'backup', t('backup.subtitle'))}
          {renderMenuItem(<Shield size={18} />, t('security.title'), 'security', auth.hasPIN() ? t('security.pin.enabled') : t('security.pin.disabled'))}
          {renderMenuItem(<HelpCircle size={18} />, t('settings.help.title'), 'help', '')}
        </div>
      </div>
    );
  }

  if (section === 'gateway') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.gateway.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">
          <Input label={t('settings.gateway.url')} value={gateway.config.url} onChange={(e) => gateway.setConfig({ url: e.target.value })} placeholder="ws://localhost:18789" />
          <Input label="Token" type="password" value={gateway.config.token} onChange={(e) => gateway.setConfig({ token: e.target.value })} placeholder="" />
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]">
            <span className={`w-2.5 h-2.5 rounded-full ${gateway.status === 'connected' ? 'bg-[var(--accent-success)] shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-[var(--text-muted)]'}`} />
            <span className="text-sm text-[var(--text-secondary)]">
              {gateway.status === 'connected' ? t('settings.gateway.subtitle.on') : gateway.status === 'connecting' ? t('common.loading') : t('settings.gateway.subtitle.off')}
            </span>
          </div>
          <Button variant="primary">{t('settings.gateway.test')}</Button>
          <div className="flex items-start gap-2 p-3 rounded-xl bg-[var(--accent-warning)]/5 border border-[var(--accent-warning)]/20">
            <Info size={14} className="text-[var(--accent-warning)] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{t('settings.gateway.aiDisclaimer')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'providers') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.providers.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">
          <ProvidersConfig />
        </div>
      </div>
    );
  }

  if (section === 'appearance') {
    const markDirty = () => setAppearanceDirty(true);
    return (
      <div className="flex flex-col h-full animate-fade-in relative">
        <SettingsBackHeader onBack={goBack} title={t('settings.appearance.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-7 max-w-lg pb-20">

          {/* Theme */}
          <SectionCard title={t('settings.theme.title')} icon={<Palette size={14} />}>
            <div className="grid grid-cols-3 gap-2.5">
              {themeOptionsDef.map((opt) => (
                <button key={opt.id} onClick={() => { settings.setTheme(opt.id); markDirty(); }}
                  className={`flex flex-col items-center gap-2 px-3 py-4 rounded-xl border text-center transition-all cursor-pointer ${
                    settings.theme === opt.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 shadow-[0_0_16px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)]'
                      : 'border-[var(--border-default)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-default)]'
                  }`}>
                  <div className={`p-2 rounded-lg ${settings.theme === opt.id ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {opt.icon}
                  </div>
                  <span className={`text-xs font-medium ${settings.theme === opt.id ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}>
                    {t(opt.labelKey)}
                  </span>
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Chat Background */}
          <SectionCard title={t('settings.chatBg.title')} icon={<Droplets size={14} />}>
            <div className="grid grid-cols-4 gap-2.5">
              <button onClick={() => { settings.setChatBackground({ type: 'solid', value: 'var(--bg-chat)' }); markDirty(); }}
                className="w-full aspect-square rounded-xl bg-[var(--bg-chat)] border-2 border-[var(--border-default)] cursor-pointer hover:border-[var(--accent-primary)] transition-all" />
              {gradients.map((g, i) => (
                <button key={i} onClick={() => { settings.setChatBackground({ type: 'gradient', value: g }); markDirty(); }}
                  className="w-full aspect-square rounded-xl border-2 border-[var(--border-default)] cursor-pointer hover:border-[var(--accent-primary)] transition-all"
                  style={{ background: g }} />
              ))}
            </div>
          </SectionCard>

          {/* Font Size */}
          <SectionCard title={t('settings.fontSize.title')} icon={<Type size={14} />}>
            <div className="flex gap-2">
              {(['small', 'medium', 'large'] as const).map((s) => (
                <button key={s} onClick={() => { settings.setFontSize(s); markDirty(); }}
                  className={`flex-1 flex flex-col items-center gap-1.5 px-3 py-3 rounded-xl border transition-all cursor-pointer ${
                    settings.fontSize === s
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8'
                      : 'border-[var(--border-default)] hover:bg-[var(--surface-hover)]'
                  }`}>
                  <MessageSquare size={s === 'small' ? 14 : s === 'medium' ? 18 : 22}
                    className={settings.fontSize === s ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
                  <span className={`text-[10px] font-medium ${settings.fontSize === s ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {s === 'small' ? 'S' : s === 'medium' ? 'M' : 'L'}
                  </span>
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Density */}
          <SectionCard title={t('settings.density.title')}>
            <div className="flex gap-2">
              {(['compact', 'comfortable', 'spacious'] as const).map((d) => (
                <button key={d} onClick={() => { settings.setMessageDensity(d); markDirty(); }}
                  className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                    settings.messageDensity === d
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}>
                  {d === 'compact' ? t('settings.density.compact') : d === 'comfortable' ? t('settings.density.comfortable') : t('settings.density.spacious')}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Font Family */}
          <SectionCard title={t('settings.fontFamily.title')} icon={<Type size={14} />}>
            <div className="grid grid-cols-5 gap-2">
              {([
                { id: 'geist' as const, label: 'Geist', font: "'Geist', sans-serif" },
                { id: 'system' as const, label: 'System', font: 'system-ui, sans-serif' },
                { id: 'inter' as const, label: 'Inter', font: "'Inter', sans-serif" },
                { id: 'roboto' as const, label: 'Roboto', font: "'Roboto', sans-serif" },
                { id: 'mono' as const, label: 'Mono', font: 'monospace' },
              ]).map((f) => (
                <button key={f.id} onClick={() => { settings.setFontFamily(f.id); markDirty(); }}
                  className={`px-2 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                    settings.fontFamily === f.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                  style={{ fontFamily: f.font }}>
                  {f.label}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Custom Colors */}
          <SectionCard title={t('settings.colors.title')} icon={<Palette size={14} />}
            action={<button onClick={() => { settings.resetCustomColors(); markDirty(); }}
              className="flex items-center gap-1 text-[10px] text-[var(--accent-primary)] hover:text-[var(--accent-primary)]/80 cursor-pointer transition-colors">
              <RotateCcw size={10} /> {t('settings.colors.reset')}
            </button>}>
            <div className="grid grid-cols-2 gap-3">
              {([
                { key: 'accentPrimary' as const, label: t('settings.colors.accent'), defaultColor: '#6366f1' },
                { key: 'textPrimary' as const, label: t('settings.colors.textPrimary'), defaultColor: '#e8e8f0' },
                { key: 'textSecondary' as const, label: t('settings.colors.textSecondary'), defaultColor: '#8888a0' },
                { key: 'bgPrimary' as const, label: t('settings.colors.bgPrimary'), defaultColor: '#0a0a0f' },
                { key: 'bgSecondary' as const, label: t('settings.colors.bgSecondary'), defaultColor: '#12121a' },
                { key: 'userBubble' as const, label: t('settings.colors.userBubble'), defaultColor: '#1e3a5f' },
                { key: 'agentBubble' as const, label: t('settings.colors.agentBubble'), defaultColor: '#1a1a26' },
              ]).map(({ key, label, defaultColor }) => (
                <div key={key} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-[var(--surface-hover)] transition-colors group">
                  <div className="relative">
                    <input
                      type="color"
                      value={settings.customColors[key] || defaultColor}
                      onChange={(e) => { settings.setCustomColor(key, e.target.value); markDirty(); }}
                      className="w-9 h-9 rounded-lg border border-[var(--border-default)] cursor-pointer bg-transparent hover:border-[var(--accent-primary)] transition-colors"
                    />
                    {settings.customColors[key] && (
                      <button
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent-danger)] text-white flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); settings.setCustomColor(key, ''); markDirty(); }}>
                        ×
                      </button>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-[var(--text-secondary)] truncate block">{label}</span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      {settings.customColors[key] || defaultColor}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* Floating Accept / Revert bar */}
        {appearanceDirty && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-default)] shadow-2xl backdrop-blur-sm z-10 animate-fade-in">
            <button
              onClick={() => { revertAppearance(); }}
              className="px-4 py-1.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer border border-[var(--border-subtle)]"
            >
              {t('settings.preview.revert')}
            </button>
            <button
              onClick={() => { acceptAppearance(); }}
              className="px-4 py-1.5 rounded-xl text-xs font-medium text-white bg-[var(--accent-primary)] hover:opacity-90 transition-all cursor-pointer shadow-[0_0_12px_color-mix(in_srgb,var(--accent-primary)_30%,transparent)]"
            >
              {t('settings.preview.accept')}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (section === 'language') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.language.title')} />
        <div className="flex-1 overflow-y-auto p-2">
          {languages.map((lang) => (
            <button key={lang.code} onClick={() => setLocale(lang.code)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all cursor-pointer rounded-xl my-0.5 ${
                settings.language === lang.code
                  ? 'bg-[var(--accent-primary)]/8 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20'
                  : 'text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-transparent'
              }`}>
              <span className="text-lg">{lang.flag}</span>
              <span className="flex-1">{lang.label}</span>
              {settings.language === lang.code && <Check size={16} className="text-[var(--accent-primary)]" />}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'notifications') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.notifications.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">
          <SectionCard>
            <ToggleRow label={t('settings.notifications.title')} value={settings.notificationsEnabled} onChange={settings.toggleNotifications} />
            <ToggleRow label={t('settings.notifications.sound')} value={settings.soundEnabled} onChange={settings.toggleSound} icon={<Volume2 size={16} />} />
          </SectionCard>

          <SectionCard title={t('settings.notifyWhen')}>
            <ToggleRow label={t('settings.newMessages')} value={settings.notifyOnMessages} onChange={() => settings.setNotifyOnMessages(!settings.notifyOnMessages)} />
            <ToggleRow label={t('settings.taskUpdates')} value={settings.notifyOnTasks} onChange={() => settings.setNotifyOnTasks(!settings.notifyOnTasks)} />
            <ToggleRow label={t('settings.agentStatus')} value={settings.notifyOnAgentStatus} onChange={() => settings.setNotifyOnAgentStatus(!settings.notifyOnAgentStatus)} />
          </SectionCard>

          <SectionCard title={t('settings.dnd')}>
            <div className="flex gap-3">
              <Input label={t('settings.dnd.from')} type="time" value={settings.dndStart} onChange={(e) => settings.setDndSchedule(e.target.value, settings.dndEnd)} />
              <Input label={t('settings.dnd.to')} type="time" value={settings.dndEnd} onChange={(e) => settings.setDndSchedule(settings.dndStart, e.target.value)} />
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (section === 'voice') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.voice.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">
          <SectionCard title={t('settings.tts.title')}>
            <div className="flex gap-2">
              {(['web', 'elevenlabs', 'openai'] as const).map((p) => (
                <button key={p} onClick={() => settings.setTtsProvider(p)}
                  className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                    settings.ttsProvider === p
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}>
                  {t(`settings.tts.${p}`)}
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard title={t('settings.stt.title')}>
            <div className="flex gap-2">
              {(['web', 'whisper'] as const).map((p) => (
                <button key={p} onClick={() => settings.setSttProvider(p)}
                  className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                    settings.sttProvider === p
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}>
                  {t(`settings.stt.${p}`)}
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard>
            <ToggleRow label={t('settings.voiceAutoReply')} value={settings.autoVoiceReply} onChange={() => settings.setAutoVoiceReply(!settings.autoVoiceReply)} icon={<Mic size={16} />} />
          </SectionCard>

          <SectionCard title={t('settings.voiceSpeed.title')}>
            <div className="space-y-2">
              <input type="range" min={0.5} max={2} step={0.1} value={settings.voiceSpeed}
                onChange={(e) => settings.setVoiceSpeed(parseFloat(e.target.value))}
                className="w-full" />
              <div className="flex justify-between">
                <span className="text-[10px] text-[var(--text-muted)]">0.5x</span>
                <span className="text-xs font-medium text-[var(--accent-primary)]">{settings.voiceSpeed}x</span>
                <span className="text-[10px] text-[var(--text-muted)]">2.0x</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="API Keys">
            <p className="text-xs text-[var(--text-muted)] mb-3">
              <strong>{t('settings.apiKeys.optional').split(' — ')[0]}</strong> — {t('settings.apiKeys.optional').split(' — ')[1]}
            </p>
            <div className="space-y-3">
              <Input label={`API Key ElevenLabs (${t('settings.apiKeys.optionalLabel')})`} type="password" placeholder="sk-..."
                value={settings.elevenLabsKey} onChange={(e) => settings.setElevenLabsKey(e.target.value)} />
              <Input label={`API Key OpenAI (${t('settings.apiKeys.optionalLabel')})`} type="password" placeholder="sk-..."
                value={settings.openAIKey} onChange={(e) => settings.setOpenAIKey(e.target.value)} />
            </div>
            <p className="text-[10px] text-[var(--text-muted)] mt-2 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-success)]" />
              {t('settings.apiKeys.encrypted')}
            </p>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (section === 'help') {
    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('settings.help.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-6 max-w-lg">

          {/* Quick Start */}
          <SectionCard title={t('help.quickStart')}>
            <div className="space-y-3">
              {[
                { n: 1, title: t('help.step1.title'), desc: t('help.step1.desc') },
                { n: 2, title: t('help.step2.title'), desc: t('help.step2.desc') },
                { n: 3, title: t('help.step3.title'), desc: t('help.step3.desc') },
                { n: 4, title: t('help.step4.title'), desc: t('help.step4.desc') },
              ].map((step) => (
                <div key={step.n} className="flex gap-3 items-start">
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-[0_2px_8px_color-mix(in_srgb,var(--accent-primary)_30%,transparent)]">
                    {step.n}
                  </span>
                  <div>
                    <h4 className="text-sm font-medium text-[var(--text-primary)]">{step.title}</h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Connection Guide */}
          <SectionCard title={t('help.connectionGuide')}>
            <div className="space-y-4 text-xs text-[var(--text-secondary)] leading-relaxed">
              <div>
                <h4 className="text-sm font-medium text-[var(--text-primary)] mb-1">{t('help.optionA')}</h4>
                <p>{t('help.optionA.desc')}</p>
                <ol className="list-decimal pl-4 mt-1 space-y-0.5">
                  <li>{t('help.optionA.1')}</li>
                  <li>{t('help.optionA.2')}</li>
                  <li>{t('help.optionA.3')}</li>
                  <li>{t('help.optionA.4')}</li>
                </ol>
              </div>
              <div>
                <h4 className="text-sm font-medium text-[var(--text-primary)] mb-1">{t('help.optionB')}</h4>
                <p>{t('help.optionB.desc')}</p>
                <ol className="list-decimal pl-4 mt-1 space-y-0.5">
                  <li>{t('help.optionB.1')}</li>
                  <li>{t('help.optionB.2')}</li>
                  <li>{t('help.optionB.3')}</li>
                  <li>{t('help.optionB.4')}</li>
                </ol>
              </div>
              <div>
                <h4 className="text-sm font-medium text-[var(--text-primary)] mb-1">{t('help.serverReqs')}</h4>
                <p>{t('help.serverReqs.desc')}</p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li>{t('help.serverReqs.1')}</li>
                  <li>{t('help.serverReqs.2')}</li>
                  <li>{t('help.serverReqs.3')}</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-[var(--text-primary)] mb-1">{t('help.security')}</h4>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>{t('help.security.1')}</li>
                  <li>{t('help.security.2')}</li>
                  <li>{t('help.security.3')}</li>
                  <li>{t('help.security.4')}</li>
                </ul>
              </div>
            </div>
          </SectionCard>

          {/* Keyboard Shortcuts */}
          <SectionCard title={t('help.shortcuts')}>
            <div className="space-y-2.5">
              {[
                ['⌘K / Ctrl+K', t('help.shortcuts.palette')],
                ['Enter', t('help.shortcuts.send')],
                ['Shift+Enter', t('help.shortcuts.newline')],
                ['Ctrl+Shift+V', t('help.shortcuts.voice')],
                ['Ctrl+,', t('help.shortcuts.settings')],
                ['Escape', t('help.shortcuts.close')],
              ].map(([key, desc]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-xs text-[var(--text-secondary)]">{desc}</span>
                  <kbd className="px-2.5 py-1 text-[10px] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg text-[var(--text-muted)] font-mono shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* FAQ */}
          <SectionCard title={t('help.faq')}>
            <div className="space-y-2.5">
              {[
                { q: t('help.faq.q1'), a: t('help.faq.a1') },
                { q: t('help.faq.q2'), a: t('help.faq.a2') },
                { q: t('help.faq.q3'), a: t('help.faq.a3') },
                { q: t('help.faq.q4'), a: t('help.faq.a4') },
                { q: t('help.faq.q5'), a: t('help.faq.a5') },
              ].map(({ q, a }, i) => (
                <details key={i} className="group rounded-xl border border-[var(--border-subtle)] overflow-hidden">
                  <summary className="px-4 py-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer hover:bg-[var(--surface-hover)] transition-colors list-none flex items-center justify-between">
                    {q}
                    <ChevronRight size={14} className="text-[var(--text-muted)] group-open:rotate-90 transition-transform" />
                  </summary>
                  <div className="px-4 pb-3 text-xs text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)]">
                    <p className="pt-2">{a}</p>
                  </div>
                </details>
              ))}
            </div>
          </SectionCard>

          {/* About */}
          <SectionCard title={t('settings.about')} icon={<Info size={14} />}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">{t('settings.about.version')}</span>
                <span className="text-xs font-mono text-[var(--text-muted)]">{t('app.version')}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{t('settings.about.desc')}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">{t('settings.about.contact')}</span>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-xs text-[var(--accent-primary)] hover:underline">{SUPPORT_EMAIL}</a>
              </div>
              <button
                onClick={() => window.open(PRIVACY_POLICY_URL, '_blank')}
                className="w-full flex items-center justify-between py-2 cursor-pointer group"
              >
                <span className="text-xs text-[var(--text-secondary)]">{t('settings.privacyPolicy')}</span>
                <ExternalLink size={14} className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </button>
            </div>
          </SectionCard>

          <div className="pt-4 text-center space-y-1">
            <p className="text-xs text-[var(--text-muted)]">{t('app.version')}</p>
            <p className="text-[10px] text-[var(--text-muted)]/60">{t('app.slogan')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (section === 'backup') {
    const handleExport = async () => {
      setBackupStatus('exporting');
      try {
        await BackupService.downloadBackup();
        setBackupStatus('success');
        setBackupMessage(t('backup.export.success'));
        setTimeout(() => setBackupStatus('idle'), 3000);
      } catch {
        setBackupStatus('error');
        setBackupMessage(t('backup.import.error'));
        setTimeout(() => setBackupStatus('idle'), 3000);
      }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      e.target.value = '';
      try {
        const payload = await BackupService.readFile(file);
        // Store payload temporarily and ask for confirmation
        (window as unknown as Record<string, unknown>).__nexusBackupPayload = payload;
        setConfirmImport(true);
      } catch (err) {
        setBackupStatus('error');
        setBackupMessage(err instanceof Error ? err.message : t('backup.import.error'));
        setTimeout(() => setBackupStatus('idle'), 3000);
      }
    };

    const handleConfirmImport = async () => {
      setConfirmImport(false);
      setBackupStatus('importing');
      try {
        const payload = (window as unknown as Record<string, unknown>).__nexusBackupPayload as Awaited<ReturnType<typeof BackupService.readFile>>;
        delete (window as unknown as Record<string, unknown>).__nexusBackupPayload;
        const stats = await BackupService.importBackup(payload);
        setBackupStatus('success');
        setBackupMessage(
          t('backup.import.stats')
            .replace('{agents}', String(stats.agents))
            .replace('{conversations}', String(stats.conversations))
            .replace('{messages}', String(stats.messages))
          + ' — ' + t('backup.import.reload')
        );
      } catch {
        setBackupStatus('error');
        setBackupMessage(t('backup.import.error'));
        setTimeout(() => setBackupStatus('idle'), 3000);
      }
    };

    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('backup.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">

          {/* Export */}
          <SectionCard title={t('backup.export')} icon={<Download size={14} />}>
            <p className="text-xs text-[var(--text-secondary)] mb-3">{t('backup.export.desc')}</p>
            <Button
              variant="primary"
              className="w-full"
              icon={backupStatus === 'exporting' ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              onClick={handleExport}
              disabled={backupStatus === 'exporting' || backupStatus === 'importing'}
            >
              {backupStatus === 'exporting' ? t('backup.exporting') : t('backup.export.button')}
            </Button>
          </SectionCard>

          {/* Import */}
          <SectionCard title={t('backup.import')} icon={<Upload size={14} />}>
            <p className="text-xs text-[var(--text-secondary)] mb-3">{t('backup.import.desc')}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileSelect}
            />

            {!confirmImport ? (
              <Button
                variant="secondary"
                className="w-full"
                icon={backupStatus === 'importing' ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                onClick={() => fileInputRef.current?.click()}
                disabled={backupStatus === 'exporting' || backupStatus === 'importing'}
              >
                {backupStatus === 'importing' ? t('backup.importing') : t('backup.import.button')}
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[var(--accent-warning)]">{t('backup.import.confirm')}</p>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={() => {
                    setConfirmImport(false);
                    delete (window as unknown as Record<string, unknown>).__nexusBackupPayload;
                  }}>
                    {t('common.cancel')}
                  </Button>
                  <Button variant="primary" size="sm" className="flex-1" onClick={handleConfirmImport}>
                    {t('common.confirm')}
                  </Button>
                </div>
              </div>
            )}
          </SectionCard>

          {/* Status message */}
          {backupStatus === 'success' && (
            <div className="rounded-2xl border border-[var(--accent-success)]/30 bg-[var(--accent-success)]/5 p-4 text-xs text-[var(--accent-success)] animate-fade-in">
              {backupMessage}
            </div>
          )}
          {backupStatus === 'error' && (
            <div className="rounded-2xl border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/5 p-4 text-xs text-[var(--accent-danger)] animate-fade-in">
              {backupMessage}
            </div>
          )}

          {/* Delete all data shortcut */}
          <SectionCard title={t('backup.deleteAll')} icon={<Trash2 size={14} />}>
            <p className="text-xs text-[var(--text-secondary)] mb-3">{t('backup.deleteAll.desc')}</p>
            <Button variant="danger" className="w-full" icon={<Trash2 size={14} />}
              onClick={() => { setSection('security'); setConfirmClear(true); }}>
              {t('security.clearData.button')}
            </Button>
          </SectionCard>
        </div>
      </div>
    );
  }

  if (section === 'security') {
    if (showSetupPIN) {
      return (
        <div className="flex flex-col h-full animate-fade-in">
          <SettingsBackHeader onBack={goBack} title={t('security.pin.setup')} />
          <div className="flex-1 overflow-y-auto flex items-center justify-center p-5">
            <SetupPIN onComplete={() => setShowSetupPIN(false)} onSkip={() => setShowSetupPIN(false)} />
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('security.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-lg">

          {/* PIN Status */}
          <SectionCard title={t('security.pin.title')} icon={<Key size={14} />}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${auth.hasPIN() ? 'bg-[var(--accent-success)] shadow-[0_0_6px_rgba(52,211,153,0.5)]' : 'bg-[var(--text-muted)]'}`} />
                <span className="text-sm text-[var(--text-primary)]">
                  {auth.hasPIN() ? t('security.pin.enabled') : t('security.pin.disabled')}
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setShowSetupPIN(true)}>
                {auth.hasPIN() ? t('security.pin.change') : t('security.pin.setup')}
              </Button>
            </div>
          </SectionCard>

          {/* Biometric */}
          <SectionCard title={t('security.biometric.title')} icon={<Shield size={14} />}>
            <ToggleRow
              label={t('security.biometric.desc')}
              value={auth.biometricEnabled}
              onChange={() => auth.setBiometric(!auth.biometricEnabled)}
            />
          </SectionCard>

          {/* Auto-lock */}
          <SectionCard title={t('security.autoLock.title')} icon={<Clock size={14} />}>
            <div className="grid grid-cols-5 gap-2">
              {([
                { min: 0, label: t('security.autoLock.never') },
                { min: 1, label: t('security.autoLock.1') },
                { min: 5, label: t('security.autoLock.5') },
                { min: 15, label: t('security.autoLock.15') },
                { min: 30, label: t('security.autoLock.30') },
              ]).map(({ min, label }) => (
                <button key={min} onClick={() => auth.setAutoLockMinutes(min)}
                  className={`px-2 py-2 rounded-xl border text-[10px] font-medium cursor-pointer transition-all ${
                    auth.autoLockMinutes === min
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/8 text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Lock now */}
          {auth.hasPIN() && (
            <SectionCard>
              <Button variant="secondary" className="w-full" icon={<Lock size={14} />}
                onClick={() => auth.lock()}>
                {t('security.lockNow')}
              </Button>
            </SectionCard>
          )}

          {/* Security Info link */}
          <button
            onClick={() => setSection('securityInfo')}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/40 hover:bg-[var(--surface-hover)] transition-all cursor-pointer group"
          >
            <ShieldCheck size={18} className="text-[var(--accent-success)]" />
            <div className="flex-1 text-left">
              <span className="text-sm font-medium text-[var(--text-primary)]">{t('security.info.title')}</span>
              <p className="text-xs text-[var(--text-muted)]">{t('security.info.subtitle')}</p>
            </div>
            <ChevronRight size={16} className="text-[var(--text-muted)]" />
          </button>

          {/* Session History */}
          {auth.sessionHistory.length > 0 && (
            <SectionCard title={t('security.sessionHistory')} icon={<ScrollText size={14} />}>
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {auth.sessionHistory.slice(0, 20).map((event) => (
                  <div key={event.id} className="flex items-center justify-between py-1.5 border-b border-[var(--border-subtle)] last:border-0">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        event.type === 'unlock' ? 'bg-[var(--accent-success)]' :
                        event.type === 'failed_attempt' || event.type === 'lockout' ? 'bg-[var(--accent-danger)]' :
                        'bg-[var(--text-muted)]'
                      }`} />
                      <span className="text-xs text-[var(--text-secondary)]">
                        {t(`security.event.${event.type}`)}
                      </span>
                    </div>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* Danger zone */}
          <SectionCard title={t('security.clearData')} icon={<AlertTriangle size={14} />}>
            {!confirmClear ? (
              <Button variant="danger" className="w-full" icon={<Trash2 size={14} />}
                onClick={() => setConfirmClear(true)}>
                {t('security.clearData.button')}
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[var(--accent-danger)]">{t('security.clearData.confirm')}</p>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={() => setConfirmClear(false)}>
                    {t('common.cancel')}
                  </Button>
                  <Button variant="danger" size="sm" className="flex-1" onClick={() => auth.clearAllData()}>
                    {t('security.clearData.button')}
                  </Button>
                </div>
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    );
  }

  if (section === 'securityInfo') {
    const infoSections = [
      { icon: <Lock size={16} />, titleKey: 'security.info.encryption.title', descKey: 'security.info.encryption.desc', color: 'var(--accent-primary)' },
      { icon: <Key size={16} />, titleKey: 'security.info.pin.title', descKey: 'security.info.pin.desc', color: 'var(--accent-secondary)' },
      { icon: <Shield size={16} />, titleKey: 'security.info.lockout.title', descKey: 'security.info.lockout.desc', color: 'var(--accent-danger)' },
      { icon: <Clock size={16} />, titleKey: 'security.info.autolock.title', descKey: 'security.info.autolock.desc', color: 'var(--accent-warning)' },
      { icon: <Radio size={16} />, titleKey: 'security.info.transport.title', descKey: 'security.info.transport.desc', color: 'var(--accent-info)' },
      { icon: <Database size={16} />, titleKey: 'security.info.storage.title', descKey: 'security.info.storage.desc', color: 'var(--accent-success)' },
      { icon: <Eye size={16} />, titleKey: 'security.info.audit.title', descKey: 'security.info.audit.desc', color: 'var(--accent-primary)' },
      { icon: <Code2 size={16} />, titleKey: 'security.info.opensource.title', descKey: 'security.info.opensource.desc', color: 'var(--text-secondary)' },
    ];

    return (
      <div className="flex flex-col h-full animate-fade-in">
        <SettingsBackHeader onBack={goBack} title={t('security.info.title')} />
        <div className="flex-1 overflow-y-auto p-5 space-y-4 max-w-lg">
          <div className="text-center pb-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--accent-success)]/20 to-[var(--accent-primary)]/10 border border-[var(--border-subtle)] flex items-center justify-center mx-auto mb-3 glow-pulse">
              <ShieldCheck size={28} className="text-[var(--accent-success)]" />
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{t('security.info.subtitle')}</p>
          </div>

          {infoSections.map(({ icon, titleKey, descKey, color }, i) => (
            <div key={i} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/40 p-4 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}>
                  {icon}
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t(titleKey)}</h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pl-[42px]">{t(descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

/* ─── Back Header ─── */
function SettingsBackHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border-subtle)]">
      <button onClick={onBack} className="p-1 -ml-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer" aria-label="Back">
        <ChevronLeft size={20} />
      </button>
      <h1 className="text-lg font-bold tracking-tight">{title}</h1>
    </div>
  );
}

/* ─── Reusable Section Card ─── */
function SectionCard({ title, icon, action, children }: {
  title?: string; icon?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/40 backdrop-blur-sm overflow-hidden">
      {title && (
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            {icon && <span className="text-[var(--text-muted)]">{icon}</span>}
            <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">{title}</h3>
          </div>
          {action}
        </div>
      )}
      <div className={`px-4 ${title ? 'pb-4' : 'py-4'} space-y-3`}>
        {children}
      </div>
    </div>
  );
}

/* ─── Toggle Row ─── */
function ToggleRow({ label, value, onChange, icon }: { label: string; value: boolean; onChange: () => void; icon?: React.ReactNode }) {
  return (
    <button onClick={onChange} role="switch" aria-checked={value} aria-label={label} className="w-full flex items-center justify-between py-2.5 cursor-pointer group">
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors">{icon}</span>}
        <span className="text-sm text-[var(--text-primary)]">{label}</span>
      </div>
      <div className={`w-11 h-6 rounded-full transition-all relative ${value ? 'bg-[var(--accent-primary)] shadow-[0_0_10px_color-mix(in_srgb,var(--accent-primary)_30%,transparent)]' : 'bg-[var(--bg-elevated)] border border-[var(--border-default)]'}`}>
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${value ? 'left-[22px]' : 'left-1'}`} />
      </div>
    </button>
  );
}
