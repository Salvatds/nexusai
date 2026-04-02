import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { X, Download, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import type { MediaAttachment } from '@/types/message';

interface MediaLightboxProps {
  open: boolean;
  media: MediaAttachment[];
  initialIndex?: number;
  onClose: () => void;
}

export function MediaLightbox({
  open,
  media,
  initialIndex = 0,
  onClose,
}: MediaLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const item = media[currentIndex];
  const total = media.length;

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [initialIndex, open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goTo(-1);
      if (e.key === 'ArrowRight') goTo(1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, currentIndex]);

  const goTo = useCallback(
    (delta: number) => {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setCurrentIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return total - 1;
        if (next >= total) return 0;
        return next;
      });
    },
    [total]
  );

  const handleSwipe = useCallback(
    (_: unknown, info: PanInfo) => {
      if (zoom > 1) return;
      if (info.offset.x < -80) goTo(1);
      else if (info.offset.x > 80) goTo(-1);
    },
    [goTo, zoom]
  );

  const toggleZoom = useCallback(() => {
    if (zoom > 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      setZoom(2);
    }
  }, [zoom]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.2 : 0.2;
      setZoom((prev) => Math.max(0.5, Math.min(5, prev + delta)));
    },
    []
  );

  const handleDownload = useCallback(() => {
    if (!item) return;
    const a = document.createElement('a');
    a.href = item.url;
    a.download = item.filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [item]);

  if (!item) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Overlay */}
          <motion.div
            className="absolute inset-0 bg-black/95"
            onClick={onClose}
          />

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={22} />
            </button>

            {/* Counter */}
            <span className="text-sm text-white/60 font-mono">
              {currentIndex + 1} / {total}
            </span>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleZoom}
                className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {zoom > 1 ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Download size={20} />
              </button>
            </div>
          </div>

          {/* Main content */}
          <div
            ref={containerRef}
            className="relative z-10 flex-1 flex items-center justify-center overflow-hidden"
            onWheel={handleWheel}
          >
            {/* Navigation arrows */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(-1)}
                  className="absolute left-2 z-20 p-2 rounded-full bg-black/40 text-white/70 hover:text-white hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="absolute right-2 z-20 p-2 rounded-full bg-black/40 text-white/70 hover:text-white hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            {/* Image / video */}
            <AnimatePresence mode="wait">
              <motion.div
                key={item.id}
                className="flex items-center justify-center w-full h-full p-4"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.2 }}
                drag={zoom <= 1 ? 'x' : true}
                dragConstraints={containerRef}
                onDragEnd={handleSwipe}
                dragElastic={0.15}
              >
                {item.type === 'image' ? (
                  <motion.img
                    src={item.url}
                    alt={item.filename}
                    className="max-w-full max-h-full object-contain select-none"
                    style={{
                      scale: zoom,
                      x: pan.x,
                      y: pan.y,
                    }}
                    onDoubleClick={toggleZoom}
                    draggable={false}
                  />
                ) : item.type === 'video' ? (
                  <video
                    src={item.url}
                    controls
                    className="max-w-full max-h-full rounded-[var(--radius-sm)]"
                    autoPlay
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-white/60">
                    <div className="w-16 h-16 rounded-[var(--radius-md)] bg-white/10 flex items-center justify-center">
                      <Download size={28} />
                    </div>
                    <p className="text-sm">{item.filename}</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Filename */}
          <div className="relative z-10 text-center py-3">
            <p className="text-xs text-white/40">{item.filename}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
