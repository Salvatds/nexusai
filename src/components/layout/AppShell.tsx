import { useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { useIsMobile } from '@/utils/responsive';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { useTranslation } from '@/config/i18n';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const isMobile = useIsMobile();
  const t = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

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
            {/* Spacer where window controls were */}
            <div className="w-4" />

            {/* Search */}
            <div className="flex-1 max-w-md mx-auto">
              <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: 'var(--shell-input-bg)', border: '1px solid var(--shell-input-border)' }}>
                <Search size={14} className="text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search.placeholder')}
                  className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
                />
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3 ml-4">
              <button aria-label="Notifications" className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-all cursor-pointer">
                <Bell size={18} />
              </button>
              <div className="flex items-center gap-1.5 cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center ring-2 ring-[var(--border-subtle)] shadow-[0_2px_8px_color-mix(in_srgb,var(--accent-primary)_25%,transparent)]">
                  <span className="text-xs font-bold text-white">U</span>
                </div>
                <ChevronDown size={14} className="text-[var(--text-muted)]" />
              </div>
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
