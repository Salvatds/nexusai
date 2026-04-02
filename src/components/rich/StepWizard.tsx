import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { StepWizardData, FormField } from '@/types/message';

interface StepWizardProps {
  data: StepWizardData;
  onAction: (action: string, value?: any) => void;
}

export default function StepWizard({ data, onAction }: StepWizardProps) {
  const [current, setCurrent] = useState(data.currentStep);
  const [formData, setFormData] = useState<Record<string, any>>({});

  const step = data.steps[current];
  const isFirst = current === 0;
  const isLast = current === data.steps.length - 1;

  const update = (id: string, val: any) => {
    setFormData((prev) => ({ ...prev, [id]: val }));
  };

  const handleNext = () => {
    if (isLast) {
      onAction('wizard_finish', formData);
    } else {
      setCurrent((c) => c + 1);
    }
  };

  const handleBack = () => {
    if (!isFirst) setCurrent((c) => c - 1);
  };

  const renderField = (field: FormField) => {
    const value = formData[field.id] ?? field.defaultValue ?? '';
    const baseInput =
      'w-full px-3 py-2 rounded-[var(--radius-sm)] text-sm bg-[var(--bg-primary)]/60 text-[var(--text-primary)] border border-[var(--border-default)] focus:border-[var(--accent-primary)] outline-none transition-colors placeholder:text-[var(--text-tertiary)]';

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            rows={3}
            placeholder={field.placeholder}
            value={value}
            onChange={(e) => update(field.id, e.target.value)}
            className={`${baseInput} resize-none`}
          />
        );
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => update(field.id, e.target.value)}
            className={baseInput}
          >
            <option value="">{field.placeholder || 'Select...'}</option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      case 'toggle':
        return (
          <button
            type="button"
            onClick={() => update(field.id, !formData[field.id])}
            className={`relative w-11 h-6 rounded-full cursor-pointer transition-colors ${
              formData[field.id] ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-default)]'
            }`}
          >
            <motion.div
              animate={{ x: formData[field.id] ? 20 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
            />
          </button>
        );
      default:
        return (
          <input
            type={field.type}
            placeholder={field.placeholder}
            value={value}
            onChange={(e) =>
              update(field.id, field.type === 'number' ? Number(e.target.value) : e.target.value)
            }
            className={baseInput}
          />
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
      </div>

      {/* Step indicator */}
      <div className="px-4 pb-3 flex items-center gap-1.5">
        {data.steps.map((_, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div
              className={`
                w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold
                transition-all duration-200
                ${
                  i < current
                    ? 'bg-emerald-500 text-white'
                    : i === current
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-primary)]/60 text-[var(--text-tertiary)] border border-[var(--border-default)]'
                }
              `}
            >
              {i < current ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            {i < data.steps.length - 1 && (
              <div
                className={`w-6 h-0.5 rounded-full ${
                  i < current ? 'bg-emerald-500' : 'bg-[var(--border-default)]'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
          className="px-4 pb-2"
        >
          <h5 className="text-sm font-medium text-[var(--text-primary)] mb-1">{step.title}</h5>
          <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">
            {step.content}
          </p>

          {step.fields && step.fields.length > 0 && (
            <div className="space-y-3">
              {step.fields.map((field) => (
                <div key={field.id}>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    {field.label}
                    {field.required && <span className="text-red-400 ml-0.5">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="px-4 py-3 border-t border-[var(--border-default)] flex justify-between">
        <button
          onClick={handleBack}
          disabled={isFirst}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-[var(--radius-md)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50 cursor-pointer transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={handleNext}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium bg-[var(--accent-primary)] text-white cursor-pointer hover:brightness-110 active:brightness-90 transition-all"
        >
          {isLast ? 'Finish' : 'Next'}
          {!isLast && <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </motion.div>
  );
}
