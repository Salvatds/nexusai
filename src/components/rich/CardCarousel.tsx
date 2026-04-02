import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CardCarouselData, ActionButton } from '@/types/message';

interface CardCarouselProps {
  data: CardCarouselData;
  onAction: (action: string, value?: any) => void;
}

const btnVariant: Record<ActionButton['variant'], string> = {
  primary: 'bg-[var(--accent-primary)] text-white hover:brightness-110',
  secondary:
    'bg-[var(--bg-primary)]/60 text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-primary)]',
  danger: 'bg-[var(--accent-danger)] text-white hover:brightness-110',
  ghost: 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)]/50',
};

export default function CardCarousel({ data, onAction }: CardCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.7;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <div
      className="relative group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Scroll arrows */}
      {hovered && (
        <>
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center shadow-md cursor-pointer hover:bg-[var(--bg-primary)] transition-colors -ml-2"
          >
            <ChevronLeft className="w-4 h-4 text-[var(--text-primary)]" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center shadow-md cursor-pointer hover:bg-[var(--bg-primary)] transition-colors -mr-2"
          >
            <ChevronRight className="w-4 h-4 text-[var(--text-primary)]" />
          </button>
        </>
      )}

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-thin"
      >
        {data.cards.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, duration: 0.25 }}
            className="flex-shrink-0 w-64 snap-start rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
          >
            {card.imageUrl && (
              <div className="w-full h-36 overflow-hidden">
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-3 space-y-2">
              <div>
                <h4 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1">
                  {card.title}
                </h4>
                {card.subtitle && (
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{card.subtitle}</p>
                )}
              </div>
              {card.description && (
                <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                  {card.description}
                </p>
              )}
              {card.badges && card.badges.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {card.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border border-[var(--accent-primary)]/20"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}
              {card.actions && card.actions.length > 0 && (
                <div className="flex gap-1.5 pt-1">
                  {card.actions.map((btn) => (
                    <button
                      key={btn.id}
                      disabled={btn.disabled}
                      onClick={() => onAction(btn.action, btn.id)}
                      className={`flex-1 px-2.5 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium cursor-pointer transition-all disabled:opacity-50 ${btnVariant[btn.variant]}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
