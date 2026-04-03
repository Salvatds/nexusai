import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, ChevronUp, HelpCircle, Bot, Shield, Zap, Cpu, Sparkles, Users, ExternalLink, FileText } from 'lucide-react';
import { useTranslation } from '@/config/i18n';

interface HelpGuideProps {
  open: boolean;
  onClose: () => void;
}

interface FAQItem {
  questionKey: string;
  answerKey: string;
  icon: React.ReactNode;
}

function FAQAccordion({ item, t }: { item: FAQItem; t: (key: string) => string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
      >
        <span className="text-[var(--accent-primary)]">{item.icon}</span>
        <span className="flex-1 text-sm font-medium text-[var(--text-primary)]">
          {t(item.questionKey)}
        </span>
        {expanded ? (
          <ChevronUp size={16} className="text-[var(--text-muted)]" />
        ) : (
          <ChevronDown size={16} className="text-[var(--text-muted)]" />
        )}
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-4 pb-4 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {t(item.answerKey)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HelpGuide({ open, onClose }: HelpGuideProps) {
  const t = useTranslation();

  const faqItems: FAQItem[] = [
    { questionKey: 'faq.whatIs.q', answerKey: 'faq.whatIs.a', icon: <Zap size={18} /> },
    { questionKey: 'faq.whatAgent.q', answerKey: 'faq.whatAgent.a', icon: <Bot size={18} /> },
    { questionKey: 'faq.howConnect.q', answerKey: 'faq.howConnect.a', icon: <Sparkles size={18} /> },
    { questionKey: 'faq.providers.q', answerKey: 'faq.providers.a', icon: <Cpu size={18} /> },
    { questionKey: 'faq.atlas.q', answerKey: 'faq.atlas.a', icon: <Bot size={18} /> },
    { questionKey: 'faq.security.q', answerKey: 'faq.security.a', icon: <Shield size={18} /> },
    { questionKey: 'faq.groups.q', answerKey: 'faq.groups.a', icon: <Users size={18} /> },
    { questionKey: 'faq.privacy.q', answerKey: 'faq.privacy.a', icon: <FileText size={18} /> },
  ];

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg max-h-[80vh] bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/15 flex items-center justify-center">
                <HelpCircle size={20} className="text-[var(--accent-primary)]" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{t('faq.title')}</h2>
                <p className="text-xs text-[var(--text-muted)]">{t('faq.subtitle')}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* FAQ List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {faqItems.map((item) => (
              <FAQAccordion key={item.questionKey} item={item} t={t} />
            ))}
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <p className="text-xs text-[var(--text-muted)]">{t('faq.footer')}</p>
            <a
              href="https://salvatds.github.io/nexusai-privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-[var(--accent-primary)] hover:underline"
            >
              <ExternalLink size={12} />
              {t('faq.privacy.q')}
            </a>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
