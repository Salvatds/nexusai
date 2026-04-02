import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, Delete } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useTranslation } from '@/config/i18n';

interface SetupPINProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export function SetupPIN({ onComplete, onSkip }: SetupPINProps) {
  const t = useTranslation();
  const setupPIN = useAuthStore((s) => s.setupPIN);
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = useCallback((digit: string) => {
    if (pin.length >= 6) return;
    const newPin = pin + digit;
    setPin(newPin);

    if (newPin.length === 6) {
      if (step === 'create') {
        setFirstPin(newPin);
        setPin('');
        setStep('confirm');
      } else {
        // Confirm step
        if (newPin === firstPin) {
          setupPIN(newPin).then(onComplete);
        } else {
          setError(true);
          setPin('');
          if (navigator.vibrate) navigator.vibrate(200);
          setTimeout(() => {
            setError(false);
            setStep('create');
            setFirstPin('');
          }, 1500);
        }
      }
    }
  }, [pin, step, firstPin, setupPIN, onComplete]);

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

  return (
    <div className="text-center space-y-8">
      <div className="flex flex-col items-center gap-3">
        <motion.div
          animate={error ? { x: [-12, 12, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.4 }}
          className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
            error
              ? 'bg-[var(--accent-danger)]/20'
              : step === 'confirm'
                ? 'bg-[var(--accent-success)]/20'
                : 'bg-[var(--accent-primary)]/20'
          }`}
        >
          {step === 'confirm' && !error ? (
            <Check size={28} className="text-[var(--accent-success)]" />
          ) : (
            <Shield size={28} className={error ? 'text-[var(--accent-danger)]' : 'text-[var(--accent-primary)]'} />
          )}
        </motion.div>
        <h2 className="text-xl font-bold">
          {error ? t('lock.pinMismatch') : step === 'create' ? t('lock.createPin') : t('lock.confirmPin')}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          {step === 'create' ? t('lock.createPinDesc') : t('lock.confirmPinDesc')}
        </p>
      </div>

      {/* PIN Dots */}
      <div className="flex justify-center gap-3">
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

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-3 max-w-[280px] mx-auto">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            onClick={() => handleDigit(digit)}
            className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-2xl font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-active)] active:scale-95 transition-all cursor-pointer"
          >
            {digit}
          </button>
        ))}
        <div />
        <button
          onClick={() => handleDigit('0')}
          className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-2xl font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-active)] active:scale-95 transition-all cursor-pointer"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          disabled={pin.length === 0}
          className="w-full aspect-square rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-hover)] active:scale-95 transition-all cursor-pointer disabled:opacity-20"
        >
          <Delete size={22} />
        </button>
      </div>

      {/* Skip option */}
      {onSkip && (
        <button
          onClick={onSkip}
          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer transition-colors"
        >
          {t('lock.skipForNow')}
        </button>
      )}
    </div>
  );
}
