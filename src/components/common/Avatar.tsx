interface AvatarProps {
  src?: string;
  emoji?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  status?: 'online' | 'offline' | 'thinking' | 'speaking' | 'error';
}

const sizeMap = {
  sm: 'w-8 h-8 text-base',
  md: 'w-10 h-10 text-lg',
  lg: 'w-14 h-14 text-2xl',
};

const statusColors = {
  online: 'bg-[var(--accent-success)]',
  offline: 'bg-[var(--text-muted)]',
  thinking: 'bg-[var(--accent-warning)] animate-pulse',
  speaking: 'bg-[var(--accent-info)] animate-pulse',
  error: 'bg-[var(--accent-danger)]',
};

export function Avatar({ src, emoji, name, size = 'md', color, status }: AvatarProps) {
  const sizeClass = sizeMap[size];

  return (
    <div className="relative inline-flex shrink-0">
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClass} rounded-full object-cover`}
          style={color ? { borderColor: color, borderWidth: 2 } : undefined}
        />
      ) : (
        <div
          className={`${sizeClass} rounded-full flex items-center justify-center`}
          style={{ backgroundColor: color ? `${color}20` : 'var(--bg-elevated)' }}
        >
          {emoji ?? name.charAt(0).toUpperCase()}
        </div>
      )}
      {status && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[var(--bg-primary)] ${statusColors[status]}`}
          aria-label={status}
        />
      )}
    </div>
  );
}
