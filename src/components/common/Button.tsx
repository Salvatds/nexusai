import { forwardRef } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-[var(--accent-primary)] text-white hover:brightness-110 shadow-[0_2px_12px_color-mix(in_srgb,var(--accent-primary)_30%,transparent)] hover:shadow-[0_4px_20px_color-mix(in_srgb,var(--accent-primary)_40%,transparent)]',
  secondary: 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--surface-active)] border border-[var(--border-default)] hover:border-[var(--accent-primary)]/30',
  danger: 'bg-[var(--accent-danger)] text-white hover:brightness-110 shadow-[0_2px_12px_color-mix(in_srgb,var(--accent-danger)_25%,transparent)]',
  ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, children, className = '', disabled, onClick, type = 'button' }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        onClick={onClick}
        className={`
          inline-flex items-center justify-center font-medium
          rounded-[var(--radius-sm)] transition-all duration-150
          disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer
          active:scale-[0.97]
          ${variantClasses[variant]} ${sizeClasses[size]} ${className}
        `}
        disabled={disabled || loading}
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : icon ? (
          icon
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
