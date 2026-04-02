import { type InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`
            w-full px-3 py-2.5 text-sm bg-[var(--bg-tertiary)]
            text-[var(--text-primary)] placeholder-[var(--text-muted)]
            border border-[var(--border-default)] rounded-[var(--radius-md)]
            focus:outline-none focus:border-[var(--accent-primary)]
            focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent-primary)_15%,transparent)]
            transition-all duration-200 ${className}
          `}
          {...props}
        />
        {error && (
          <span className="text-xs text-[var(--accent-danger)]">{error}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
