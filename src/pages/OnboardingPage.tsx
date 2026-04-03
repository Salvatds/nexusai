import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Moon, Sun, Smartphone, Mic, ArrowRight, Check, Brain, ExternalLink, Sparkles, Globe, Settings, Cpu, CheckCircle2, Loader2, XCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { SetupPIN } from '@/components/auth/SetupPIN';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useProviderStore } from '@/stores/useProviderStore';
import { useTranslation } from '@/config/i18n';
import { PROVIDER_REGISTRY, PROVIDER_SIGNUP_URLS, type AIProviderType } from '@/types/provider';
import { testProviderKey } from '@/services/providers/ProviderService';
import type { ThemeId } from '@/config/themes';

type OnboardingOption = AIProviderType | 'advanced' | null;

const PROVIDER_OPTIONS: AIProviderType[] = ['openai', 'groq', 'openrouter'];

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  openai: <Sparkles size={22} />,
  groq: <Zap size={22} />,
  openrouter: <Globe size={22} />,
  advanced: <Settings size={22} />,
};

const PROVIDER_GRADIENTS: Record<string, string> = {
  openai: 'from-emerald-500 to-teal-600',
  groq: 'from-orange-500 to-amber-600',
  openrouter: 'from-violet-500 to-purple-600',
  advanced: 'from-slate-500 to-slate-600',
};

const PRIVACY_POLICY_URL = 'https://salvatds.github.io/nexusai-privacy/';

const STEPS = ['welcome', 'aiDisclaimer', 'security', 'provider', 'theme', 'voice', 'ready'] as const;
type Step = typeof STEPS[number];

export function OnboardingPage() {
  const t = useTranslation();
  const [step, setStep] = useState<Step>('welcome');
  const setOnboarded = useSettingsStore((s) => s.setOnboarded);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setAiDisclaimerAccepted = useSettingsStore((s) => s.setAiDisclaimerAccepted);
  const setConfig = useGatewayStore((s) => s.setConfig);
  const config = useGatewayStore((s) => s.config);
  const { setKey: setProviderKey } = useProviderStore();
  const [selectedTheme, setSelectedThemeLocal] = useState<ThemeId>('dark');

  // Provider step state
  const [selectedOption, setSelectedOption] = useState<OnboardingOption>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testError, setTestError] = useState('');

  const handleTestKey = useCallback(async () => {
    if (!selectedOption || selectedOption === 'advanced' || !apiKeyInput.trim()) return;
    setTestStatus('testing');
    setTestError('');
    const result = await testProviderKey(selectedOption, apiKeyInput.trim());
    if (result.ok) {
      setTestStatus('success');
      setProviderKey(selectedOption, apiKeyInput.trim());
    } else {
      setTestStatus('error');
      setTestError(result.error || t('onboarding.provider.testFail'));
    }
  }, [selectedOption, apiKeyInput, setProviderKey, t]);

  const handleSelectOption = (option: OnboardingOption) => {
    setSelectedOption(option);
    setApiKeyInput('');
    setTestStatus('idle');
    setTestError('');
    setShowKey(false);
  };

  // The provider name configured during onboarding (for ready step)
  const configuredProviderName = selectedOption && selectedOption !== 'advanced' && testStatus === 'success'
    ? PROVIDER_REGISTRY[selectedOption].name
    : null;

  const currentIndex = STEPS.indexOf(step);
  const next = () => {
    if (step === 'ready') {
      setTheme(selectedTheme);
      setOnboarded(true);
      return;
    }
    setStep(STEPS[currentIndex + 1]);
  };
  const prev = () => setStep(STEPS[Math.max(0, currentIndex - 1)]);

  return (
    <div className="h-full w-full flex items-center justify-center bg-[var(--bg-primary)] p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md"
        >
          {step === 'welcome' && (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-secondary)]/10 flex items-center justify-center glow-pulse">
                <Zap size={40} className="text-[var(--accent-primary)]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{t('onboarding.welcome')}</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-2">{t('app.slogan')}</p>
              </div>
              <Button onClick={next} className="w-full" icon={<ArrowRight size={16} />}>{t('onboarding.start')}</Button>
            </div>
          )}

          {step === 'aiDisclaimer' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[var(--accent-warning)]/20 flex items-center justify-center mb-4">
                  <Brain size={28} className="text-[var(--accent-warning)]" />
                </div>
                <h2 className="text-xl font-bold">{t('onboarding.aiDisclaimerTitle')}</h2>
              </div>
              <div className="bg-[var(--bg-elevated)] rounded-xl p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                {t('onboarding.aiDisclaimer')}
              </div>
              <Button onClick={() => { setAiDisclaimerAccepted(); next(); }} className="w-full" icon={<Check size={16} />}>
                {t('onboarding.aiDisclaimerAccept')}
              </Button>
              <div className="text-center">
                <button
                  onClick={() => window.open(PRIVACY_POLICY_URL, '_blank')}
                  className="text-xs text-[var(--accent-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <ExternalLink size={12} />
                  {t('onboarding.privacyLink')}
                </button>
              </div>
            </div>
          )}

          {step === 'security' && (
            <SetupPIN
              onComplete={next}
              onSkip={next}
            />
          )}

          {step === 'provider' && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[var(--accent-primary)]/20 flex items-center justify-center mb-4">
                  <Cpu size={28} className="text-[var(--accent-primary)]" />
                </div>
                <h2 className="text-xl font-bold">{t('onboarding.provider')}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{t('onboarding.provider.desc')}</p>
              </div>

              {/* Provider selector grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {PROVIDER_OPTIONS.map((id) => {
                  const def = PROVIDER_REGISTRY[id];
                  const active = selectedOption === id;
                  const hasFree = def.models.some((m) => m.free);
                  return (
                    <button
                      key={id}
                      onClick={() => handleSelectOption(id)}
                      className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 shadow-[0_0_12px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)]'
                          : 'border-[var(--border-default)] hover:border-[var(--border-active)] hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${PROVIDER_GRADIENTS[id]} flex items-center justify-center text-white`}>
                        {PROVIDER_ICONS[id]}
                      </div>
                      <span className="text-sm font-medium text-[var(--text-primary)]">{def.name}</span>
                      {hasFree && (
                        <span className="px-1.5 py-0.5 text-[9px] font-medium bg-emerald-500/15 text-emerald-400 rounded-md">
                          {t('agents.connect.freeModel')}
                        </span>
                      )}
                      <a
                        href={PROVIDER_SIGNUP_URLS[id]}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[9px] text-[var(--accent-primary)] hover:underline flex items-center gap-0.5"
                      >
                        {hasFree ? t('providers.getKey') : t('providers.getKeyPaid')}
                        <ExternalLink size={9} />
                      </a>
                    </button>
                  );
                })}
                {/* Advanced (WebSocket) option */}
                <button
                  onClick={() => handleSelectOption('advanced')}
                  className={`flex flex-col items-center gap-1.5 p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedOption === 'advanced'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 shadow-[0_0_12px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)]'
                      : 'border-[var(--border-default)] hover:border-[var(--border-active)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${PROVIDER_GRADIENTS.advanced} flex items-center justify-center text-white`}>
                    {PROVIDER_ICONS.advanced}
                  </div>
                  <span className="text-sm font-medium text-[var(--text-primary)]">{t('onboarding.provider.advanced')}</span>
                  <span className="text-[9px] text-[var(--text-muted)]">{t('onboarding.provider.advancedDesc')}</span>
                </button>
              </div>

              {/* Provider API key input */}
              {selectedOption && selectedOption !== 'advanced' && (
                <div className="space-y-3">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {t('onboarding.provider.enterKey')}
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={apiKeyInput}
                      onChange={(e) => { setApiKeyInput(e.target.value); setTestStatus('idle'); }}
                      placeholder={`${PROVIDER_REGISTRY[selectedOption].name} API key...`}
                      className="w-full px-3 py-2.5 pr-10 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                    />
                    <button
                      onClick={() => setShowKey(!showKey)}
                      aria-label={showKey ? 'Hide key' : 'Show key'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  <Button
                    variant="secondary"
                    onClick={handleTestKey}
                    disabled={!apiKeyInput.trim() || testStatus === 'testing'}
                    className="w-full"
                  >
                    {testStatus === 'testing' ? (
                      <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> {t('onboarding.provider.testing')}</span>
                    ) : testStatus === 'success' ? (
                      <span className="flex items-center gap-2 text-emerald-400"><CheckCircle2 size={14} /> {t('onboarding.provider.testOk')}</span>
                    ) : testStatus === 'error' ? (
                      <span className="flex items-center gap-2 text-red-400"><XCircle size={14} /> {t('onboarding.provider.testKey')}</span>
                    ) : (
                      t('onboarding.provider.testKey')
                    )}
                  </Button>

                  {testStatus === 'error' && testError && (
                    <p className="text-xs text-red-400">{testError}</p>
                  )}
                </div>
              )}

              {/* Advanced: Gateway URL + Token */}
              {selectedOption === 'advanced' && (
                <div className="space-y-3">
                  <Input label={t('onboarding.gateway.url')} value={config.url} onChange={(e) => setConfig({ url: e.target.value })} placeholder="ws://localhost:18789" />
                  <Input label="Token" type="password" value={config.token} onChange={(e) => setConfig({ token: e.target.value })} placeholder={t('onboarding.gateway.tokenPlaceholder')} />
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="ghost" onClick={prev}>{t('common.back')}</Button>
                <Button onClick={next} className="flex-1">{t('common.next')}</Button>
              </div>
              <button onClick={next} className="w-full text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">{t('onboarding.skip')}</button>
            </div>
          )}

          {step === 'theme' && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold">{t('onboarding.theme')}</h2>
              </div>
              <div className="flex gap-3">
                {([
                  { id: 'dark' as ThemeId, icon: Moon, labelKey: 'settings.theme.dark', bg: '#0a0a0f' },
                  { id: 'light' as ThemeId, icon: Sun, labelKey: 'settings.theme.light', bg: '#f8f8fc' },
                  { id: 'oled' as ThemeId, icon: Smartphone, labelKey: 'settings.theme.oled', bg: '#000000' },
                ] as const).map((th) => (
                  <button key={th.id} onClick={() => setSelectedThemeLocal(th.id)}
                    className={`flex-1 flex flex-col items-center gap-3 p-5 rounded-xl border transition-all cursor-pointer ${
                      selectedTheme === th.id ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 shadow-[0_0_16px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)]' : 'border-[var(--border-default)] hover:bg-[var(--surface-hover)]'
                    }`}>
                    <div className="w-10 h-10 rounded-full border border-[var(--border-default)]" style={{ backgroundColor: th.bg }} />
                    <th.icon size={20} className={selectedTheme === th.id ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
                    <span className="text-xs font-medium">{t(th.labelKey)}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="ghost" onClick={prev}>{t('common.back')}</Button>
                <Button onClick={next} className="flex-1">{t('common.next')}</Button>
              </div>
            </div>
          )}

          {step === 'voice' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[var(--accent-success)]/20 flex items-center justify-center mb-4">
                  <Mic size={28} className="text-[var(--accent-success)]" />
                </div>
                <h2 className="text-xl font-bold">{t('onboarding.voice')}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{t('onboarding.voice.desc')}</p>
              </div>
              <div className="bg-[var(--bg-elevated)] rounded-xl p-4 space-y-2 text-sm text-[var(--text-secondary)]">
                <p>• {t('onboarding.voice.1')}</p>
                <p>• {t('onboarding.voice.2')}</p>
                <p>• {t('onboarding.voice.3')}</p>
                <p>• {t('onboarding.voice.4')}</p>
              </div>
              <Button onClick={next} className="w-full">{t('onboarding.voice.enable')}</Button>
              <button onClick={next} className="w-full text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer">{t('onboarding.skip')}</button>
            </div>
          )}

          {step === 'ready' && (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-[var(--accent-success)]/20 flex items-center justify-center">
                <Check size={40} className="text-[var(--accent-success)]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">{t('onboarding.ready')}</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-2">{t('onboarding.ready.desc')}</p>
                {configuredProviderName && (
                  <p className="text-xs text-emerald-400 mt-2 flex items-center justify-center gap-1.5">
                    <CheckCircle2 size={13} />
                    {t('onboarding.provider.connectedTo').replace('{0}', configuredProviderName)}
                  </p>
                )}
              </div>
              <Button onClick={next} className="w-full" icon={<Zap size={16} />}>{t('onboarding.startChat')}</Button>
              <p className="text-[10px] text-[var(--text-muted)]">
                {t('onboarding.privacyNotice')}{' '}
                <button
                  onClick={() => window.open(PRIVACY_POLICY_URL, '_blank')}
                  className="text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  {t('onboarding.privacyLink')}
                </button>
              </p>
            </div>
          )}

          {/* Progress dots */}
          <div className="flex justify-center gap-2 mt-8">
            {STEPS.map((s, i) => (
              <div key={s} className={`w-2 h-2 rounded-full transition-all ${i <= currentIndex ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)]'}`} />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
