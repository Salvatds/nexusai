import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, X, File, FileText, Image, Video, Music, Archive, FileCode, Sheet, Presentation,
} from 'lucide-react';
import { FileService } from '@/services/media/FileService';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  className?: string;
}

interface UploadItem {
  file: File;
  id: string;
  thumbnail: string;
  info: ReturnType<typeof FileService.formatFileInfo>;
  error?: string;
}

const iconMap: Record<string, React.ReactNode> = {
  File: <File size={20} />,
  FileText: <FileText size={20} />,
  Image: <Image size={20} />,
  Video: <Video size={20} />,
  Music: <Music size={20} />,
  Archive: <Archive size={20} />,
  FileCode: <FileCode size={20} />,
  Sheet: <Sheet size={20} />,
  Presentation: <Presentation size={20} />,
};

export function FileUploader({
  onFilesSelected,
  accept,
  maxSize = 25 * 1024 * 1024,
  maxFiles = 5,
  className = '',
}: FileUploaderProps) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCountRef = useRef(0);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).slice(0, maxFiles - items.length);
      const allowedTypes = accept?.split(',').map((t) => t.trim()) ?? undefined;

      const newItems: UploadItem[] = [];

      for (const file of files) {
        const validation = FileService.validateFile(file, maxSize, allowedTypes);
        const info = FileService.formatFileInfo(file);
        let thumbnail = '';

        if (validation.valid && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
          try {
            thumbnail = await FileService.createThumbnail(file);
          } catch {
            // No thumbnail
          }
        }

        newItems.push({
          file,
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          thumbnail,
          info,
          error: validation.valid ? undefined : validation.error,
        });
      }

      setItems((prev) => [...prev, ...newItems]);

      const validFiles = newItems.filter((i) => !i.error).map((i) => i.file);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [items.length, maxFiles, maxSize, accept, onFilesSelected]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current++;
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current--;
    if (dragCountRef.current === 0) setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      dragCountRef.current = 0;
      setIsDragging(false);
      if (e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
        // Reset input
        e.target.value = '';
      }
    },
    [processFiles]
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Cleanup thumbnails on unmount
  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.thumbnail && item.thumbnail.startsWith('blob:')) {
          URL.revokeObjectURL(item.thumbnail);
        }
      });
    };
  }, []);

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Drop zone */}
      <motion.div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-[var(--radius-md)] p-6
          flex flex-col items-center justify-center gap-2 cursor-pointer
          transition-colors duration-200 min-h-[120px]
          ${isDragging
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
            : 'border-[var(--border-default)] hover:border-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
          }
        `}
        animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
        transition={{ duration: 0.15 }}
      >
        <Upload
          size={24}
          className={isDragging ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}
        />
        <p className="text-sm text-[var(--text-secondary)] text-center">
          {isDragging
            ? 'Suelta los archivos aqui'
            : 'Arrastra archivos o haz clic para seleccionar'}
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Max {FileService.formatSize(maxSize)} por archivo
        </p>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={maxFiles > 1}
          onChange={handleInputChange}
          className="hidden"
        />
      </motion.div>

      {/* File list */}
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            className={`
              flex items-center gap-3 p-3 rounded-[var(--radius-sm)]
              ${item.error
                ? 'bg-[var(--accent-danger)]/10 border border-[var(--accent-danger)]/20'
                : 'bg-[var(--bg-tertiary)]'
              }
            `}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Thumbnail or icon */}
            <div className="w-10 h-10 rounded-[var(--radius-sm)] overflow-hidden shrink-0 flex items-center justify-center bg-[var(--bg-elevated)]">
              {item.thumbnail ? (
                <img
                  src={item.thumbnail}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[var(--text-muted)]">
                  {iconMap[item.info.icon] ?? <File size={20} />}
                </span>
              )}
            </div>

            {/* File info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-[var(--text-primary)] truncate">
                {item.info.name}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {item.error ? (
                  <span className="text-[var(--accent-danger)]">{item.error}</span>
                ) : (
                  `${item.info.type} - ${item.info.size}`
                )}
              </p>
            </div>

            {/* Remove */}
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
