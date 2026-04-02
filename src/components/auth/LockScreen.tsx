import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Fingerprint, AlertTriangle, Delete } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useTranslation } from '@/config/i18n';

export function LockScreen() {
  const t = useTranslation();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const verifyAndUnlock = useAuthStore((s) => s.verifyAndUnlock);
  const isLockedOut = useAuthStore((s) => s.isLockedOut);
  const getRemainingLockout = useAuthStore((s) => s.getRemainingLockout);
  const failedAttempts = useAuthStore((s) => s.failedAttempts);
  const maxAttempts = useAuthStore((s) => s.maxAttempts);
  const biometricEnabled = useAuthStore((s) => s.biometricEnabled);

  // Update lockout countdown
  useEffect(() => {
    if (!isLockedOut()) return;
    const interval = setInterval(() => {
      const remaining = getRemainingLockout();
      setLockoutSeconds(remaining);
      if (remaining <= 0) setLockoutSeconds(0);
    }, 1000);
    return () => clearInterval(interval);
  }, [isLockedOut, getRemainingLockout]);

  const handleSubmit = useCallback(async (submittedPin: string) => {
    if (checking || isLockedOut()) return;
    setChecking(true);
    setError(false);

    const valid = await verifyAndUnlock(submittedPin);

    if (!valid) {
      setError(true);
      setPin('');
      // Vibrate on error (mobile)
      if (navigator.vibrate) navigator.vibrate(200);
      setTimeout(() => setError(false), 1500);
    }

    setChecking(false);
  }, [checking, isLockedOut, verifyAndUnlock]);

  const handleDigit = useCallback((digit: string) => {
    if (pin.length >= 6 || isLockedOut()) return;
    const newPin = pin + digit;
    setPin(newPin);
    if (newPin.length === 6) {
      handleSubmit(newPin);
    }
  }, [pin, isLockedOut, handleSubmit]);

  const handleDelete = useCallback(() => {
    setPin((p) => p.slice(0, -1));
  }, []);

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      else if (e.key === 'Backspace') handleDelete();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleDigit, handleDelete]);

  const lockedOut = isLockedOut();
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-[var(--bg-primary)] p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-8 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <motion.div
            animate={error ? { x: [-12, 12, -8, 8, -4, 4, 0] } : {}}
            transition={{ duration: 0.4 }}
            className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-colors ${
              error
                ? 'bg-[var(--accent-danger)]/20'
                : 'bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-secondary)]/10'
            }`}
          >
            <Shield size={36} className={error ? 'text-[var(--accent-danger)]' : 'text-[var(--accent-primary)]'} />
          </motion.div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">NexusAI</h1>
          <p className="text-sm text-[var(--text-secondary)]">{t('lock.enterPin')}</p>
        </div>

        {/* Lockout Warning */}
        <AnimatePresence>
          {lockedOut && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 px-4 py-3 bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20 rounded-xl text-sm w-full"
            >
              <AlertTriangle size={16} className="text-[var(--accent-danger)] shrink-0" />
              <span className="text-[var(--accent-danger)]">
                {t('lock.lockedOut')} {formatTime(lockoutSeconds)}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PIN Dots */}
        <div className="flex gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div
              key={i}
              animate={error ? { scale: [1, 1.3, 1] } : pin.length > i ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.15 }}
              className={`w-4 h-4 rounded-full transition-all ${
                error
                  ? 'bg-[var(--accent-danger)]'
                  : pin.length > i
                    ? 'bg-[var(--accent-primary)] shadow-[0_0_8px_color-mix(in_srgb,var(--accent-primary)_50%,transparent)]'
                    : 'bg-[var(--bg-elevated)] border-2 border-[var(--border-default)]'
              }`}
            />
          ))}
        </div>

        {/* Failed attempts warning */}
        {failedAttempts > 0 && !lockedOut && (
          <p className="text-xs text-[var(--accent-warning)]">
            {t('lock.attempts')} {failedAttempts}/{maxAttempts}
          </p>
        )}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              disabled={lockedOut || checking}
              className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-2xl font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-active)] active:scale-95 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {digit}
            </button>
          ))}
          {/* Biometric button */}
          <button
            onClick={() => {/* Biometric auth would go here */}}
            disabled={!biometricEnabled || lockedOut}
            className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-hover)] active:scale-95 transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed"
            aria-label="Biometric unlock"
          >
            <Fingerprint size={24} />
          </button>
          <button
            onClick={() => handleDigit('0')}
            disabled={lockedOut || checking}
            className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-2xl font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-active)] active:scale-95 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
          >
            0
          </button>
          {/* Delete button */}
          <button
            onClick={handleDelete}
            disabled={pin.length === 0 || lockedOut}
            className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-hover)] active:scale-95 transition-all cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed"
            aria-label="Delete digit"
          >
            <Delete size={22} />
          </button>
        </div>

        {/* Security footer */}
        <p className="text-[10px] text-[var(--text-muted)]/60 text-center max-w-xs">
          {t('lock.securityNote')}
        </p>
      </motion.div>
    </div>
  );
}
