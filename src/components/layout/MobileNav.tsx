import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, CheckSquare, Settings } from 'lucide-react';
import { useTranslation } from '@/config/i18n';

export function MobileNav() {
  const t = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: '/', icon: MessageSquare, label: t('nav.chats') },
    { path: '/tasks', icon: CheckSquare, label: t('nav.tasks') },
    { path: '/settings', icon: Settings, label: t('nav.settings') },
  ] as const;

  return (
    <nav className="flex items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ path, icon: Icon, label }) => {
        const active = location.pathname === path;
        return (
          <button
            key={path}
            onClick={() => navigate(path)}
            className={`flex flex-col items-center gap-0.5 py-2 px-4 text-xs transition-colors cursor-pointer ${
              active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
            }`}
            aria-label={label}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
