import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Image as ImageIcon } from 'lucide-react';
import { ImageService } from '@/services/media/ImageService';
import { FileService } from '@/services/media/FileService';
import { useTranslation } from '@/config/i18n';

interface ImagePreviewProps {
  open: boolean;
  blob: Blob | null;
  onSend: (blob: Blob, caption: string) => void;
  onCancel: () => void;
}

export function ImagePreview({ open, blob, onSend, onCancel }: ImagePreviewProps) {
  const t = useTranslation();
  const [caption, setCaption] = useState('');
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  const previewUrl = useMemo(() => {
    if (!blob) return '';
    return URL.createObjectURL(blob);
  }, [blob]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!blob) return;
    ImageService.getImageDimensions(blob).then(setDimensions).catch(() => {});
  }, [blob]);

  useEffect(() => {
    if (!open) {
      setCaption('');
      setDimensions(null);
    }
  }, [open]);

  const handleSend = () => {
    if (!blob) return;
    onSend(blob, caption);
  };

  const sizeStr = blob ? FileService.formatSize(blob.size) : '';

  return (
    <AnimatePresence>
      {open && blob && (
        <motion.div
          className="fixed inset-0 z-[80] flex flex-col bg-black/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3">
            <button
              type="button"
              onClick={onCancel}
              className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={22} />
            </button>
            <div className="flex items-center gap-2 text-xs text-white/50">
              <ImageIcon size={14} />
              <span>{sizeStr}</span>
              {dimensions && (
                <span>
                  {dimensions.width} x {dimensions.height}
                </span>
              )}
            </div>
          </div>

          {/* Image with blur background */}
          <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
            {/* Blurred background */}
            <div
              className="absolute inset-0 bg-cover bg-center blur-3xl opacity-20 scale-110"
              style={{ backgroundImage: `url(${previewUrl})` }}
            />

            {/* Main image */}
            <motion.img
              src={previewUrl}
              alt="Preview"
              className="relative max-w-full max-h-full object-contain rounded-[var(--radius-md)] shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            />
          </div>

          {/* Caption input + send */}
          <div className="px-4 py-4 flex items-center gap-3 bg-black/60 backdrop-blur-sm">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={t('image.addDescription')}
              className="flex-1 bg-white/10 text-white placeholder:text-white/40 rounded-full px-4 py-2.5 text-sm outline-none focus:bg-white/15 transition-colors"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
            <motion.button
              type="button"
              onClick={handleSend}
              className="w-11 h-11 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center cursor-pointer"
              whileTap={{ scale: 0.9 }}
            >
              <Send size={18} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
