type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: BadgeVariant;
  count?: number;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
  success: 'bg-[var(--accent-success)]/20 text-[var(--accent-success)]',
  warning: 'bg-[var(--accent-warning)]/20 text-[var(--accent-warning)]',
  danger: 'bg-[var(--accent-danger)]/20 text-[var(--accent-danger)]',
  info: 'bg-[var(--accent-info)]/20 text-[var(--accent-info)]',
};

export function Badge({ children, variant = 'default', count }: BadgeProps) {
  if (count !== undefined) {
    return count > 0 ? (
      <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-semibold text-white bg-[var(--accent-primary)] rounded-full">
        {count > 99 ? '99+' : count}
      </span>
    ) : null;
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${variantClasses[variant]}`}>
      {children}
    </span>
  );
}
