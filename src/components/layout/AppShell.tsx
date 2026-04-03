import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { useIsMobile } from '@/utils/responsive';
import { Search, Bell, ChevronDown, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { useTranslation } from '@/config/i18n';
import { useGatewayStore } from '@/stores/useGatewayStore';
import { Tooltip } from '@/components/common/Tooltip';

interface AppShellProps {
  children: ReactNode;
}

const statusConfig = {
  connected:    { color: 'bg-emerald-400', pulse: false, icon: Wifi,    label: 'settings.gateway.connected' },
  connecting:   { color: 'bg-amber-400',   pulse: true,  icon: Loader2, label: 'gateway.reconnecting' },
  reconnecting: { color: 'bg-amber-400',   pulse: true,  icon: Loader2, label: 'gateway.reconnecting' },
  disconnected: { color: 'bg-zinc-500',    pulse: false, icon: WifiOff, label: 'settings.gateway.disconnected' },
  error:        { color: 'bg-red-400',     pulse: false, icon: WifiOff, label: 'settings.gateway.error' },
} as const;

export function AppShell({ children }: AppShellProps) {
  const isMobile = useIsMobile();
  const t = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const gatewayStatus = useGatewayStore((s) => s.status);
  const gatewayToken = useGatewayStore((s) => s.config.token);

  const hasGateway = Boolean(gatewayToken);
  const cfg = statusConfig[gatewayStatus];
  const StatusIcon = cfg.icon;

  return (
    <div
      className="h-screen w-screen overflow-hidden p-2 md:p-4"
      style={{ background: 'var(--shell-page-bg)' }}
    >
      <div
        className="h-full w-full flex flex-col rounded-2xl overflow-hidden shadow-2xl"
        style={{
          background: 'var(--shell-bg)',
          border: '1px solid var(--shell-border)',
          backdropFilter: 'blur(40px)',
          WebkitBackdropFilter: 'blur(40px)',
        }}
      >
        {/* Title bar (desktop only) */}
        {!isMobile && (
          <div
            className="flex items-center h-12 px-4 border-b shrink-0"
            style={{ background: 'var(--shell-titlebar)', borderColor: 'var(--border-subtle)' }}
          >
            {/* Logo / App name */}
            <div className="flex items-center gap-2 mr-4 select-none">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center">
                <span className="text-[10px] font-black text-white">N</span>
              </div>
              <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">NexusAI</span>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-md mx-auto">
              <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: 'var(--shell-input-bg)', border: '1px solid var(--shell-input-border)' }}>
                <Search size={14} className="text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search.placeholder')}
                  aria-label={t('common.search')}
                  className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
                />
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3 ml-4">
              {/* Gateway connection status */}
              {hasGateway && (
                <Tooltip content={t(cfg.label)}>
                  <button
                    onClick={() => navigate('/settings')}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer"
                    aria-label={t(cfg.label)}
                  >
                    <StatusIcon size={14} className={cfg.pulse ? 'animate-spin' : ''} />
                    <span className="relative flex h-2 w-2">
                      {cfg.pulse && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${cfg.color} opacity-75`} />}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${cfg.color}`} />
                    </span>
                  </button>
                </Tooltip>
              )}

              <button aria-label="Notifications" className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer">
                <Bell size={18} />
              </button>
              <button aria-label="User menu" className="flex items-center gap-1.5 cursor-pointer bg-transparent border-none">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center ring-2 ring-[var(--border-subtle)] shadow-[0_2px_8px_color-mix(in_srgb,var(--accent-primary)_25%,transparent)]">
                  <span className="text-xs font-bold text-white">U</span>
                </div>
                <ChevronDown size={14} className="text-[var(--text-muted)]" />
              </button>
            </div>
          </div>
        )}

        {/* Main content */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {!isMobile && <Sidebar />}
          <main role="main" className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {children}
          </main>
        </div>

        {isMobile && <MobileNav />}
      </div>
    </div>
  );
}
