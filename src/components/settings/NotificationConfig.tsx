import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Volume2, Moon, Play } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useTranslation } from '@/config/i18n';

const soundOptions = [
  { id: 'default', label: 'Default' },
  { id: 'chime', label: 'Chime' },
  { id: 'ding', label: 'Ding' },
  { id: 'pop', label: 'Pop' },
  { id: 'swoosh', label: 'Swoosh' },
  { id: 'bell', label: 'Bell' },
];

interface ToggleRowProps {
  icon?: React.ReactNode;
  label: string;
  enabled: boolean;
  onToggle: () => void;
}

function ToggleRow({ icon, label, enabled, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-[var(--text-secondary)]">{icon}</span>}
        <span className="text-sm text-[var(--text-primary)]">{label}</span>
      </div>
      <button
        onClick={onToggle}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${
          enabled ? 'bg-[var(--accent-primary)]' : 'bg-[var(--bg-elevated)]'
        }`}
      >
        <motion.div
          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
          animate={{ left: enabled ? '24px' : '4px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}

export function NotificationConfig() {
  const t = useTranslation();
  const { notificationsEnabled, soundEnabled, toggleNotifications, toggleSound } = useSettingsStore();
  const [selectedSound, setSelectedSound] = useState('default');
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [notifyTasks, setNotifyTasks] = useState(true);
  const [notifyAgents, setNotifyAgents] = useState(true);
  const [dndEnabled, setDndEnabled] = useState(false);
  const [dndStart, setDndStart] = useState('22:00');
  const [dndEnd, setDndEnd] = useState('08:00');

  const handlePreviewSound = () => {
    // Simulate sound preview with Web Audio API
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = selectedSound === 'chime' ? 880 : selectedSound === 'bell' ? 660 : 520;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Audio not available
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
          <Bell size={20} className="text-[var(--accent-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('settings.notifications')}
          </h3>
        </div>
      </div>

      {/* Main toggles */}
      <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
        <ToggleRow
          icon={<Bell size={14} />}
          label={t('settings.notifications.enable')}
          enabled={notificationsEnabled}
          onToggle={toggleNotifications}
        />
        <ToggleRow
          icon={<Volume2 size={14} />}
          label={t('settings.notifications.sound')}
          enabled={soundEnabled}
          onToggle={toggleSound}
        />
      </div>

      {/* Sound selector */}
      {soundEnabled && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex flex-col gap-2"
        >
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            {t('settings.notifications.soundType')}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {soundOptions.map((sound) => (
              <button
                key={sound.id}
                onClick={() => setSelectedSound(sound.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  selectedSound === sound.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {sound.label}
              </button>
            ))}
          </div>
          <button
            onClick={handlePreviewSound}
            className="flex items-center gap-1.5 self-start text-xs text-[var(--accent-primary)] hover:underline cursor-pointer mt-1"
          >
            <Play size={12} />
            Preview
          </button>
        </motion.div>
      )}

      {/* Notification types */}
      {notificationsEnabled && (
        <div className="flex flex-col gap-0 border-t border-[var(--border-subtle)] pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
            Notify on
          </p>
          <ToggleRow
            label={t('settings.notifications.onMessage')}
            enabled={notifyMessages}
            onToggle={() => setNotifyMessages(!notifyMessages)}
          />
          <ToggleRow
            label={t('settings.notifications.onTask')}
            enabled={notifyTasks}
            onToggle={() => setNotifyTasks(!notifyTasks)}
          />
          <ToggleRow
            label={t('settings.notifications.onAgent')}
            enabled={notifyAgents}
            onToggle={() => setNotifyAgents(!notifyAgents)}
          />
        </div>
      )}

      {/* Do Not Disturb */}
      <div className="border-t border-[var(--border-subtle)] pt-3">
        <ToggleRow
          icon={<Moon size={14} />}
          label={t('settings.notifications.dnd')}
          enabled={dndEnabled}
          onToggle={() => setDndEnabled(!dndEnabled)}
        />
        {dndEnabled && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center gap-3 mt-2 pl-6"
          >
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[var(--text-muted)]">
                {t('settings.notifications.dnd.start')}
              </label>
              <input
                type="time"
                value={dndStart}
                onChange={(e) => setDndStart(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <span className="text-[var(--text-muted)] mt-3">—</span>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-[var(--text-muted)]">
                {t('settings.notifications.dnd.end')}
              </label>
              <input
                type="time"
                value={dndEnd}
                onChange={(e) => setDndEnd(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)] rounded-[var(--radius-sm)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
