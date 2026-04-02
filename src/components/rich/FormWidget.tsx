import { useState } from 'react';
import { motion } from 'framer-motion';
import type { FormWidgetData, FormField } from '@/types/message';

interface FormWidgetProps {
  data: FormWidgetData;
  onAction: (action: string, value?: any) => void;
}

export default function FormWidget({ data, onAction }: FormWidgetProps) {
  const [values, setValues] = useState<Record<string, any>>(() => {
    const init: Record<string, any> = {};
    data.fields.forEach((f) => {
      init[f.id] = f.defaultValue ?? (f.type === 'toggle' ? false : '');
    });
    return init;
  });
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const update = (id: string, val: any) => {
    setValues((prev) => ({ ...prev, [id]: val }));
    setErrors((prev) => ({ ...prev, [id]: false }));
  };

  const handleSubmit = () => {
    const errs: Record<string, boolean> = {};
    data.fields.forEach((f) => {
      if (f.required && (values[f.id] === '' || values[f.id] === undefined)) {
        errs[f.id] = true;
      }
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onAction('form_submit', values);
  };

  const renderField = (field: FormField) => {
    const hasError = errors[field.id];
    const baseInput = `w-full px-3 py-2 rounded-[var(--radius-sm)] text-sm bg-[var(--bg-primary)]/60 text-[var(--text-primary)] border transition-colors outline-none placeholder:text-[var(--text-tertiary)] ${
      hasError
        ? 'border-red-500 focus:border-red-500'
        : 'border-[var(--border-default)] focus:border-[var(--accent-primary)]'
    }`;

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            rows={3}
            placeholder={field.placeholder}
            value={values[field.id] ?? ''}
            onChange={(e) => update(field.id, e.target.value)}
            className={`${baseInput} resize-none`}
          />
        );
      case 'select':
        return (
          <select
            value={values[field.id] ?? ''}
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
            onClick={() => update(field.id, !values[field.id])}
            className={`relative w-11 h-6 rounded-full cursor-pointer transition-colors ${
              values[field.id] ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-default)]'
            }`}
          >
            <motion.div
              animate={{ x: values[field.id] ? 20 : 2 }}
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
            value={values[field.id] ?? ''}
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
      <div className="px-4 pt-4 pb-2">
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
      </div>

      <div className="px-4 pb-2 space-y-3">
        {data.fields.map((field) => (
          <div key={field.id}>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {field.label}
              {field.required && <span className="text-red-400 ml-0.5">*</span>}
            </label>
            {renderField(field)}
            {errors[field.id] && (
              <p className="text-[10px] text-red-400 mt-1">This field is required</p>
            )}
          </div>
        ))}
      </div>

      <div className="px-4 py-3 border-t border-[var(--border-default)] flex gap-2 justify-end">
        {data.cancelLabel && (
          <button
            onClick={() => onAction('form_cancel')}
            className="px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50 cursor-pointer transition-colors"
          >
            {data.cancelLabel}
          </button>
        )}
        <button
          onClick={handleSubmit}
          className="px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium bg-[var(--accent-primary)] text-white cursor-pointer hover:brightness-110 active:brightness-90 transition-all"
        >
          {data.submitLabel}
        </button>
      </div>
    </motion.div>
  );
}
