import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Wifi, WifiOff, Eye, EyeOff, Loader2, CheckCircle2, XCircle, RefreshCw, Shield } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useTranslation } from '@/config/i18n';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { useGateway } from '@/hooks/useGateway';

type TestStatus = 'idle' | 'testing' | 'success' | 'error';

export function GatewayConfig() {
  const t = useTranslation();
  const config = useGatewayStore((s) => s.config);
  const setConfig = useGatewayStore((s) => s.setConfig);
  const gatewayStatus = useGatewayStore((s) => s.status);
  const lastConnected = useGatewayStore((s) => s.lastConnected);
  const gatewayError = useGatewayStore((s) => s.error);
  const { connect, disconnect } = useGateway();

  const [showToken, setShowToken] = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testError, setTestError] = useState<string | null>(null);

  const handleTestConnection = useCallback(async () => {
    if (!config.url.trim()) {
      setTestStatus('error');
      setTestError(t('gateway.enterUrl'));
      return;
    }

    setTestStatus('testing');
    setTestError(null);

    // Test by opening a real WebSocket connection
    try {
      const ws = new WebSocket(config.url);
      const timeout = setTimeout(() => {
        ws.close();
        setTestStatus('error');
        setTestError(t('gateway.timeout'));
      }, 8000);

      ws.onopen = () => {
        clearTimeout(timeout);
        // Send auth if token is configured
        if (config.token) {
          ws.send(JSON.stringify({ type: 'auth', token: config.token, timestamp: Date.now() }));
        }
        ws.close();
        setTestStatus('success');
      };

      ws.onerror = () => {
        clearTimeout(timeout);
        setTestStatus('error');
        setTestError(t('gateway.connectionError'));
      };
    } catch {
      setTestStatus('error');
      setTestError(t('gateway.invalidUrl'));
    }
  }, [config.url, config.token]);

  const handleConnect = useCallback(() => {
    if (gatewayStatus === 'connected' || gatewayStatus === 'connecting') {
      disconnect();
    } else {
      connect();
    }
  }, [gatewayStatus, connect, disconnect]);

  const displayStatus = gatewayStatus;
  const statusConfig: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    disconnected: {
      icon: <WifiOff size={16} />,
      label: t('settings.gateway.disconnected'),
      color: 'text-[var(--text-muted)]',
    },
    connecting: {
      icon: <Loader2 size={16} className="animate-spin" />,
      label: t('settings.gateway.testing'),
      color: 'text-blue-400',
    },
    connected: {
      icon: <CheckCircle2 size={16} />,
      label: t('settings.gateway.connected'),
      color: 'text-emerald-400',
    },
    reconnecting: {
      icon: <Loader2 size={16} className="animate-spin" />,
      label: t('gateway.reconnecting'),
      color: 'text-amber-400',
    },
    error: {
      icon: <XCircle size={16} />,
      label: t('settings.gateway.error'),
      color: 'text-red-400',
    },
  };

  const currentStatus = statusConfig[displayStatus] ?? statusConfig.disconnected;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
          <Wifi size={20} className="text-[var(--accent-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('settings.gateway')}
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {t('gateway.subtitle')}
          </p>
        </div>
      </div>

      {/* Connection status indicator */}
      <motion.div
        layout
        className={`flex items-center gap-2 px-3.5 py-2.5 rounded-[var(--radius-sm)] border ${
          displayStatus === 'connected'
            ? 'border-emerald-500/30 bg-emerald-500/5'
            : displayStatus === 'error'
            ? 'border-red-500/30 bg-red-500/5'
            : 'border-[var(--border-subtle)] bg-[var(--bg-tertiary)]'
        }`}
      >
        <span className={currentStatus.color}>{currentStatus.icon}</span>
        <span className={`text-sm font-medium ${currentStatus.color}`}>
          {currentStatus.label}
        </span>
        {lastConnected && displayStatus === 'connected' && (
          <span className="ml-auto text-[10px] text-[var(--text-muted)]">
            {t('settings.gateway.lastConnected')}: {new Date(lastConnected).toLocaleTimeString()}
          </span>
        )}
      </motion.div>

      {/* Gateway error */}
      {gatewayError && (
        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-[var(--radius-sm)] px-3 py-2">
          {gatewayError}
        </div>
      )}

      {/* Test error */}
      {testError && (
        <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-[var(--radius-sm)] px-3 py-2">
          {testError}
        </div>
      )}

      {/* Test success */}
      {testStatus === 'success' && (
        <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[var(--radius-sm)] px-3 py-2">
          {t('gateway.success')}
        </div>
      )}

      {/* URL */}
      <Input
        label={t('settings.gateway.url')}
        placeholder="ws://localhost:18789"
        value={config.url}
        onChange={(e) => setConfig({ url: e.target.value })}
      />

      {/* Token */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[var(--text-secondary)]">
          {t('settings.gateway.token')}
        </label>
        <div className="relative">
          <input
            type={showToken ? 'text' : 'password'}
            className="w-full px-3 py-2 pr-10 text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] placeholder-[var(--text-muted)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors duration-150"
            placeholder="sk-..."
            value={config.token}
            onChange={(e) => setConfig({ token: e.target.value })}
          />
          <button
            onClick={() => setShowToken(!showToken)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Security warning */}
      {config.url && !config.url.startsWith('wss://') && !config.url.includes('localhost') && !config.url.includes('127.0.0.1') && (
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-[var(--radius-sm)]">
          <Shield size={14} className="shrink-0" />
          <span>{t('gateway.insecure')}</span>
        </div>
      )}

      {/* Auto-reconnect toggle */}
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <RefreshCw size={14} className="text-[var(--text-secondary)]" />
          <span className="text-sm text-[var(--text-primary)]">
            {t('settings.gateway.autoReconnect')}
          </span>
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          {t('gateway.maxAttempts').replace('{0}', String(config.maxReconnectAttempts))}
        </span>
      </div>

      {/* AI disclaimer */}
      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
        {t('settings.gateway.aiDisclaimer')}
      </p>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button
          onClick={handleTestConnection}
          loading={testStatus === 'testing'}
          icon={<Wifi size={14} />}
          variant="secondary"
          className="flex-1"
        >
          {t('settings.gateway.test')}
        </Button>
        <Button
          onClick={handleConnect}
          loading={gatewayStatus === 'connecting'}
          icon={gatewayStatus === 'connected' ? <WifiOff size={14} /> : <Wifi size={14} />}
          variant={gatewayStatus === 'connected' ? 'danger' : 'primary'}
          className="flex-1"
        >
          {gatewayStatus === 'connected' ? t('gateway.disconnect') : t('gateway.connect')}
        </Button>
      </div>
    </div>
  );
}
