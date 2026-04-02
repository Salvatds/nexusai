interface ImageDimensions {
  width: number;
  height: number;
}

class ImageService {
  /**
   * Opens the device camera and captures a photo.
   * Returns the photo as a Blob.
   */
  static async captureFromCamera(facingMode: 'user' | 'environment' = 'environment'): Promise<Blob> {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
    });

    const video = document.createElement('video');
    video.srcObject = stream;
    video.setAttribute('playsinline', 'true');
    await video.play();

    // Wait for video to have dimensions
    await new Promise<void>((resolve) => {
      if (video.videoWidth > 0) {
        resolve();
      } else {
        video.addEventListener('loadedmetadata', () => resolve(), { once: true });
      }
    });

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo crear canvas context');

    // Mirror if front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0);

    // Stop the stream
    stream.getTracks().forEach((track) => track.stop());

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Error al capturar imagen'));
        },
        'image/jpeg',
        0.92
      );
    });
  }

  /**
   * Resizes an image blob to fit within maxWidth and maxHeight,
   * maintaining aspect ratio.
   */
  static async resizeImage(
    blob: Blob,
    maxWidth: number,
    maxHeight: number
  ): Promise<Blob> {
    const img = await ImageService.loadImage(blob);

    let { width, height } = img;
    const ratio = Math.min(maxWidth / width, maxHeight / height);

    if (ratio >= 1) return blob; // Already small enough

    width = Math.round(width * ratio);
    height = Math.round(height * ratio);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo crear canvas context');

    ctx.drawImage(img, 0, 0, width, height);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Error al redimensionar imagen'));
        },
        blob.type || 'image/jpeg',
        0.9
      );
    });
  }

  /**
   * Compresses an image blob to reduce file size.
   * Quality is 0-1, where 1 is maximum quality.
   */
  static async compressImage(blob: Blob, quality: number = 0.7): Promise<Blob> {
    const img = await ImageService.loadImage(blob);

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo crear canvas context');

    ctx.drawImage(img, 0, 0);

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Error al comprimir imagen'));
        },
        'image/jpeg',
        Math.max(0.1, Math.min(1, quality))
      );
    });
  }

  /**
   * Gets the natural dimensions of an image blob.
   */
  static async getImageDimensions(blob: Blob): Promise<ImageDimensions> {
    const img = await ImageService.loadImage(blob);
    return { width: img.naturalWidth, height: img.naturalHeight };
  }

  /**
   * Creates an object URL from a blob for preview.
   */
  static createPreviewUrl(blob: Blob): string {
    return URL.createObjectURL(blob);
  }

  /**
   * Revokes a previously created object URL to free memory.
   */
  static revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  }

  // --- Helpers ---

  private static loadImage(blob: Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(img.src);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        reject(new Error('Error al cargar imagen'));
      };
      img.src = URL.createObjectURL(blob);
    });
  }
}

export { ImageService };
export type { ImageDimensions };
