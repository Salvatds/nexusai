import type { ReactNode } from 'react';

interface AgentIconProps {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}

function getSvg(name: string, c: string): ReactNode {
  const k = name.toLowerCase();

  if (k === 'atlas') {
    return (
      <g>
        <path d="M24 6L38 20L24 42L10 20Z" fill="none" stroke={c} strokeWidth="1.5" opacity="0.8" />
        <path d="M24 6L38 20L24 28Z" fill={c} opacity="0.15" />
        <path d="M24 6L10 20L24 28Z" fill={c} opacity="0.25" />
        <path d="M10 20L24 42L24 28Z" fill={c} opacity="0.1" />
        <path d="M38 20L24 42L24 28Z" fill={c} opacity="0.2" />
        <line x1="10" y1="20" x2="38" y2="20" stroke={c} strokeWidth="1" opacity="0.4" />
      </g>
    );
  }

  if (k === 'veritas') {
    return (
      <g>
        <path d="M12 18L22 18" stroke={c} strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        <path d="M18 13L22 18L18 23" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        <path d="M36 30L26 30" stroke={c} strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
        <path d="M30 25L26 30L30 35" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        <circle cx="14" cy="32" r="4" fill="none" stroke={c} strokeWidth="1.2" opacity="0.5" />
        <circle cx="34" cy="16" r="4" fill="none" stroke={c} strokeWidth="1.2" opacity="0.5" />
      </g>
    );
  }

  if (k === 'aura') {
    return (
      <g>
        <circle cx="24" cy="24" r="6" fill={c} opacity="0.15" />
        <circle cx="24" cy="24" r="3" fill={c} opacity="0.3" />
        <line x1="24" y1="8" x2="24" y2="16" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <line x1="24" y1="32" x2="24" y2="40" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <line x1="8" y1="24" x2="16" y2="24" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <line x1="32" y1="24" x2="40" y2="24" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        <line x1="13" y1="13" x2="18" y2="18" stroke={c} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
        <line x1="30" y1="30" x2="35" y2="35" stroke={c} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
        <line x1="35" y1="13" x2="30" y2="18" stroke={c} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
        <line x1="18" y1="30" x2="13" y2="35" stroke={c} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      </g>
    );
  }

  if (k === 'volcan') {
    return (
      <g>
        <path d="M12 38L24 14L36 38Z" fill="none" stroke={c} strokeWidth="1.5" opacity="0.7" />
        <path d="M16 38L24 20L32 38Z" fill={c} opacity="0.1" />
        <path d="M20 16L24 9L28 16" fill="none" stroke={c} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <circle cx="31" cy="28" r="5" fill="none" stroke={c} strokeWidth="1.4" opacity="0.6" />
        <line x1="35" y1="32" x2="38" y2="35" stroke={c} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      </g>
    );
  }

  // Default: generic geometric shape
  return (
    <g>
      <polygon points="24,8 40,30 8,30" fill={c} opacity="0.12" stroke={c} strokeWidth="1.5" />
      <circle cx="24" cy="23" r="5" fill={c} opacity="0.15" stroke={c} strokeWidth="1" />
    </g>
  );
}

export function AgentIcon({ name, color = '#6366f1', size = 48, className, profileImage }: AgentIconProps & { profileImage?: string }) {
  if (profileImage) {
    return (
      <div
        className={`rounded-full overflow-hidden shrink-0 ${className ?? ''}`}
        style={{ width: size, height: size }}
      >
        <img src={profileImage} alt={name} className="w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center shrink-0 ${className ?? ''}`}
      style={{ width: size, height: size, backgroundColor: `${color}15` }}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" role="img" aria-label={`Avatar of ${name}`}>
        {getSvg(name, color)}
      </svg>
    </div>
  );
}
