import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, RefreshCw } from 'lucide-react';

interface MediaCaptureProps {
  open: boolean;
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}

export function MediaCapture({ open, onCapture, onClose }: MediaCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);

  const startCamera = useCallback(async (facing: 'user' | 'environment') => {
    // Stop previous stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    setReady(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setReady(true);
      }
    } catch {
      // Camera not available
    }
  }, []);

  useEffect(() => {
    if (open) {
      startCamera(facingMode);
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open, facingMode, startCamera]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video || !ready) return;

    setCapturing(true);

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(blob);
        }
        setCapturing(false);
      },
      'image/jpeg',
      0.92
    );
  }, [ready, facingMode, onCapture]);

  const switchCamera = useCallback(() => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Video preview */}
          <div className="flex-1 relative overflow-hidden">
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              style={facingMode === 'user' ? { transform: 'scaleX(-1)' } : undefined}
              playsInline
              muted
              autoPlay
            />

            {/* Loading overlay */}
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center bg-black">
                <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              </div>
            )}

            {/* Flash effect on capture */}
            <AnimatePresence>
              {capturing && (
                <motion.div
                  className="absolute inset-0 bg-white"
                  initial={{ opacity: 0.8 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="relative z-10 flex items-center justify-center gap-8 py-8 px-6 bg-black/80 backdrop-blur-sm">
            {/* Cancel */}
            <motion.button
              type="button"
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              whileTap={{ scale: 0.9 }}
            >
              <X size={22} />
            </motion.button>

            {/* Capture */}
            <motion.button
              type="button"
              onClick={handleCapture}
              disabled={!ready || capturing}
              className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center cursor-pointer disabled:opacity-40"
              whileTap={{ scale: 0.9 }}
            >
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center">
                <Camera size={24} className="text-black" />
              </div>
            </motion.button>

            {/* Switch camera */}
            <motion.button
              type="button"
              onClick={switchCamera}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              whileTap={{ scale: 0.9, rotate: 180 }}
            >
              <RefreshCw size={20} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
