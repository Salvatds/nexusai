import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle,
  Wifi,
  Users,
  MessageSquare,
  Mic,
  Settings2,
  ChevronDown,
  Keyboard,
  Star,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from '@/config/i18n';

interface AccordionItemProps {
  question: string;
  answer: string;
}

function AccordionItem({ question, answer }: AccordionItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-[var(--border-subtle)] last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3 text-left cursor-pointer group"
      >
        <span className="text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
          {question}
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 ml-2"
        >
          <ChevronDown size={14} className="text-[var(--text-muted)]" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="text-xs text-[var(--text-secondary)] pb-3 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const steps = [
  { icon: <Wifi size={14} />, key: 'help.step1', color: 'text-blue-400' },
  { icon: <Users size={14} />, key: 'help.step2', color: 'text-purple-400' },
  { icon: <MessageSquare size={14} />, key: 'help.step3', color: 'text-emerald-400' },
  { icon: <Mic size={14} />, key: 'help.step4', color: 'text-orange-400' },
  { icon: <Settings2 size={14} />, key: 'help.step5', color: 'text-pink-400' },
];

const shortcuts = [
  { keys: 'Ctrl + K', descKey: 'help.shortcuts.palette' },
  { keys: 'Enter', descKey: 'help.shortcuts.send' },
  { keys: 'Shift + Enter', descKey: 'help.shortcuts.newline' },
  { keys: 'Ctrl + Shift + V', descKey: 'help.shortcuts.voice' },
];

const features = [
  { icon: <MessageSquare size={14} />, key: 'help.features.chat' },
  { icon: <Mic size={14} />, key: 'help.features.voice' },
  { icon: <Star size={14} />, key: 'help.features.tasks' },
  { icon: <Settings2 size={14} />, key: 'help.features.rich' },
  { icon: <Star size={14} />, key: 'help.features.themes' },
];

export function HelpPanel() {
  const t = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[var(--radius-sm)] bg-[var(--accent-primary)]/10 flex items-center justify-center">
          <HelpCircle size={20} className="text-[var(--accent-primary)]" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t('help.title')}
          </h3>
          <p className="text-[10px] text-[var(--text-muted)]">{t('app.version')}</p>
        </div>
      </div>

      {/* Getting started */}
      <div className="flex flex-col gap-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('help.gettingStarted')}
        </h4>
        <div className="flex flex-col gap-1">
          {steps.map((step, idx) => (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="flex items-center gap-3 py-2 px-3 rounded-[var(--radius-sm)] hover:bg-[var(--surface-hover)] transition-colors group"
            >
              <div className={`w-7 h-7 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-xs font-bold ${step.color}`}>
                {idx + 1}
              </div>
              <span className="text-sm text-[var(--text-primary)] flex-1">
                {t(step.key)}
              </span>
              <span className={`opacity-0 group-hover:opacity-100 transition-opacity ${step.color}`}>
                {step.icon}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="flex flex-col gap-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('help.features')}
        </h4>
        <div className="flex flex-wrap gap-2">
          {features.map((feat) => (
            <div
              key={feat.key}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-tertiary)] text-xs text-[var(--text-secondary)]"
            >
              <span className="text-[var(--accent-primary)]">{feat.icon}</span>
              {t(feat.key)}
            </div>
          ))}
        </div>
      </div>

      {/* Keyboard shortcuts */}
      <div className="flex flex-col gap-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <Keyboard size={12} />
            {t('help.shortcuts')}
          </span>
        </h4>
        <div className="flex flex-col gap-1.5 bg-[var(--bg-tertiary)] rounded-[var(--radius-md)] p-3">
          {shortcuts.map((sc) => (
            <div key={sc.keys} className="flex items-center justify-between py-1">
              <span className="text-xs text-[var(--text-secondary)]">{t(sc.descKey)}</span>
              <kbd className="px-2 py-0.5 text-[10px] font-mono font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] rounded">
                {sc.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('help.faq')}
        </h4>
        <div className="bg-[var(--bg-tertiary)] rounded-[var(--radius-md)] px-3">
          <AccordionItem question={t('help.faq.q1')} answer={t('help.faq.a1')} />
          <AccordionItem question={t('help.faq.q2')} answer={t('help.faq.a2')} />
          <AccordionItem question={t('help.faq.q3')} answer={t('help.faq.a3')} />
        </div>
      </div>

      {/* Credits & report */}
      <div className="flex flex-col gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <p className="text-xs text-[var(--text-muted)] text-center">
          {t('help.credits')}
        </p>
        <button className="flex items-center justify-center gap-1.5 text-xs text-[var(--accent-primary)] hover:underline cursor-pointer">
          <ExternalLink size={12} />
          {t('help.reportIssue')}
        </button>
      </div>
    </div>
  );
}
