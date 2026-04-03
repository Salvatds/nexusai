import { useState, useCallback } from 'react';
import { Eye, EyeOff, CheckCircle2, XCircle, Loader2, Cpu, Zap, Globe, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useTranslation } from '@/config/i18n';
import { useProviderStore } from '@/stores/useProviderStore';
import { testProviderKey } from '@/services/providers/ProviderService';
import { PROVIDER_REGISTRY, PROVIDER_SIGNUP_URLS, type AIProviderType } from '@/types/provider';

type TestStatus = 'idle' | 'testing' | 'success' | 'error';

const PROVIDER_ORDER: AIProviderType[] = ['openai', 'groq', 'openrouter'];

const PROVIDER_ICONS: Record<AIProviderType, React.ReactNode> = {
  openai: <Sparkles size={20} />,
  groq: <Zap size={20} />,
  openrouter: <Globe size={20} />,
};

const PROVIDER_COLORS: Record<AIProviderType, string> = {
  openai: 'from-emerald-500 to-teal-600',
  groq: 'from-orange-500 to-amber-600',
  openrouter: 'from-violet-500 to-purple-600',
};

function ProviderCard({ providerId }: { providerId: AIProviderType }) {
  const t = useTranslation();
  const providerDef = PROVIDER_REGISTRY[providerId];
  const { getKey, setKey, clearKey } = useProviderStore();

  const [inputValue, setInputValue] = useState(getKey(providerId));
  const [showKey, setShowKey] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testError, setTestError] = useState<string | null>(null);

  const hasFreeModels = providerDef.models.some((m) => m.free);
  const hasKey = Boolean(getKey(providerId));

  const handleSave = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      setKey(providerId, trimmed);
    } else {
      clearKey(providerId);
    }
    setTestStatus('idle');
    setTestError(null);
  }, [inputValue, providerId, setKey, clearKey]);

  const handleTest = useCallback(async () => {
    const key = inputValue.trim() || getKey(providerId);
    if (!key) return;

    setTestStatus('testing');
    setTestError(null);

    const result = await testProviderKey(providerId, key);
    if (result.ok) {
      setTestStatus('success');
      // Auto-save on successful test
      if (inputValue.trim()) setKey(providerId, inputValue.trim());
    } else {
      setTestStatus('error');
      setTestError(result.error || t('settings.providers.testError'));
    }
  }, [inputValue, providerId, getKey, setKey, t]);

  const handleClear = useCallback(() => {
    clearKey(providerId);
    setInputValue('');
    setTestStatus('idle');
    setTestError(null);
  }, [providerId, clearKey]);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${PROVIDER_COLORS[providerId]} flex items-center justify-center text-white shrink-0`}>
          {PROVIDER_ICONS[providerId]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {providerDef.name}
            </span>
            {hasFreeModels && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium bg-emerald-500/15 text-emerald-400 rounded-md">
                {t('settings.providers.freeTier')}
              </span>
            )}
          </div>
          <span className={`text-[11px] ${hasKey ? 'text-emerald-400' : 'text-[var(--text-muted)]'}`}>
            {hasKey ? t('settings.providers.keySet') : t('settings.providers.noKey')}
          </span>
          {!hasKey && (
            <a
              href={PROVIDER_SIGNUP_URLS[providerId]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] text-[var(--accent-primary)] hover:underline"
            >
              {t('providers.noAccount')} {t('providers.createFree')}
              <ExternalLink size={10} />
            </a>
          )}
        </div>
        {hasKey && (
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        )}
      </div>

      {/* Key input */}
      <div className="px-4 py-3 space-y-3">
        <div className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); setTestStatus('idle'); }}
            onBlur={handleSave}
            placeholder={t('settings.providers.apiKeyPlaceholder')}
            aria-label={`${providerDef.name} ${t('settings.providers.apiKey')}`}
            className="w-full px-3 py-2 pr-10 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-lg focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
          />
          <button
            onClick={() => setShowKey(!showKey)}
            aria-label={showKey ? 'Hide key' : 'Show key'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        {/* Test result */}
        {testStatus === 'success' && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 size={13} />
            {t('settings.providers.testSuccess')}
          </div>
        )}
        {testStatus === 'error' && (
          <div className="flex items-center gap-1.5 text-xs text-red-400">
            <XCircle size={13} />
            {testError || t('settings.providers.testError')}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            onClick={handleTest}
            loading={testStatus === 'testing'}
            variant="secondary"
            className="flex-1 text-xs"
            icon={testStatus === 'testing' ? <Loader2 size={13} className="animate-spin" /> : <Cpu size={13} />}
            disabled={!inputValue.trim() && !hasKey}
          >
            {testStatus === 'testing' ? t('settings.providers.testing') : t('settings.providers.test')}
          </Button>
          {hasKey && (
            <Button onClick={handleClear} variant="danger" className="text-xs">
              {t('common.clear')}
            </Button>
          )}
        </div>

        {/* Models list */}
        <div>
          <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
            {t('settings.providers.models')}
          </p>
          <div className="flex flex-wrap gap-1">
            {providerDef.models.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded-md bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
              >
                {m.name}
                {m.free && (
                  <span className="text-emerald-400 font-medium">
                    {t('agents.connect.freeModel')}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProvidersConfig() {
  const t = useTranslation();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
          <Cpu size={20} className="text-[var(--accent-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('settings.providers.title')}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {t('settings.providers.subtitle')}
          </p>
        </div>
      </div>

      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
        {t('settings.providers.desc')}
      </p>

      {PROVIDER_ORDER.map((id) => (
        <ProviderCard key={id} providerId={id} />
      ))}
    </div>
  );
}
