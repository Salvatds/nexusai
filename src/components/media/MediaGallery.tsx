import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Video, FileText } from 'lucide-react';
import type { MediaAttachment } from '@/types/message';

type FilterType = 'all' | 'image' | 'video' | 'document';

interface MediaGalleryProps {
  media: MediaAttachment[];
  onItemClick: (index: number) => void;
  className?: string;
}

const FILTER_OPTIONS: { value: FilterType; label: string; icon: React.ReactNode }[] = [
  { value: 'all', label: 'Todo', icon: null },
  { value: 'image', label: 'Imagenes', icon: <Image size={14} /> },
  { value: 'video', label: 'Videos', icon: <Video size={14} /> },
  { value: 'document', label: 'Archivos', icon: <FileText size={14} /> },
];

export function MediaGallery({ media, onItemClick, className = '' }: MediaGalleryProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return media;
    return media.filter((m) => {
      if (filter === 'document') return m.type === 'document' || m.type === 'audio';
      return m.type === filter;
    });
  }, [media, filter]);

  if (media.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center py-12 text-[var(--text-muted)] ${className}`}>
        <Image size={32} className="mb-2 opacity-40" />
        <p className="text-sm">No hay archivos compartidos</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-[var(--bg-tertiary)] rounded-[var(--radius-sm)]">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`
              flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[var(--radius-sm)]
              text-xs font-medium transition-all duration-150 cursor-pointer
              ${filter === opt.value
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }
            `}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>

      {/* Thumbnail grid */}
      <motion.div
        className="grid grid-cols-3 gap-1 rounded-[var(--radius-sm)] overflow-hidden"
        layout
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => {
            const originalIndex = media.indexOf(item);

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => onItemClick(originalIndex)}
                className="relative aspect-square bg-[var(--bg-elevated)] overflow-hidden cursor-pointer group"
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
              >
                {item.type === 'image' || item.type === 'video' ? (
                  <>
                    <img
                      src={item.thumbnailUrl ?? item.url}
                      alt={item.filename}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    {item.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center">
                          <Video size={14} className="text-black ml-0.5" />
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2">
                    <FileText size={24} className="text-[var(--text-muted)]" />
                    <span className="text-[10px] text-[var(--text-muted)] truncate max-w-full">
                      {item.filename}
                    </span>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200" />
              </motion.button>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-[var(--text-muted)] py-6">
          No hay elementos en esta categoria
        </p>
      )}
    </div>
  );
}
