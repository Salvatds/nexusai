import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Wifi, Moon, Sun, Smartphone, Mic, ArrowRight, Check, Brain, ExternalLink } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { SetupPIN } from '@/components/auth/SetupPIN';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useTranslation } from '@/config/i18n';
import type { ThemeId } from '@/config/themes';

const PRIVACY_POLICY_URL = 'https://salvatds.github.io/nexusai-privacy/';

const STEPS = ['welcome', 'aiDisclaimer', 'security', 'gateway', 'theme', 'voice', 'ready'] as const;
type Step = typeof STEPS[number];

export function OnboardingPage() {
  const t = useTranslation();
  const [step, setStep] = useState<Step>('welcome');
  const setOnboarded = useSettingsStore((s) => s.setOnboarded);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setAiDisclaimerAccepted = useSettingsStore((s) => s.setAiDisclaimerAccepted);
  const setConfig = useGatewayStore((s) => s.setConfig);
  const config = useGatewayStore((s) => s.config);
  const [selectedTheme, setSelectedThemeLocal] = useState<ThemeId>('dark');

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

          {step === 'gateway' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[var(--accent-info)]/20 flex items-center justify-center mb-4">
                  <Wifi size={28} className="text-[var(--accent-info)]" />
                </div>
                <h2 className="text-xl font-bold">{t('onboarding.gateway')}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{t('onboarding.gateway.desc')}</p>
              </div>
              <Input label={t('onboarding.gateway.url')} value={config.url} onChange={(e) => setConfig({ url: e.target.value })} placeholder="ws://localhost:18789" />
              <Input label="Token" type="password" value={config.token} onChange={(e) => setConfig({ token: e.target.value })} placeholder={t('onboarding.gateway.tokenPlaceholder')} />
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
