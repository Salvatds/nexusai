interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className = '', variant = 'text', width, height }: SkeletonProps) {
  const baseClass = 'animate-shimmer rounded';
  const variantClass =
    variant === 'circular' ? 'rounded-full' :
    variant === 'text' ? 'rounded h-4' :
    'rounded-[var(--radius-sm)]';

  return (
    <div
      className={`${baseClass} ${variantClass} ${className}`}
      style={{ width, height }}
    />
  );
}

export function MessageSkeleton() {
  return (
    <div className="flex gap-3 px-4 py-2 animate-fade-in">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex flex-col gap-2 flex-1">
        <Skeleton width="30%" />
        <Skeleton width="80%" />
        <Skeleton width="60%" />
      </div>
    </div>
  );
}
