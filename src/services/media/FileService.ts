interface FileValidation {
  valid: boolean;
  error?: string;
}

interface FileInfo {
  name: string;
  size: string;
  type: string;
  icon: string;
}

class FileService {
  /**
   * Validates a file against size and type constraints.
   */
  static validateFile(
    file: File,
    maxSize: number = 25 * 1024 * 1024, // 25MB default
    allowedTypes?: string[]
  ): FileValidation {
    if (file.size > maxSize) {
      const maxMB = (maxSize / (1024 * 1024)).toFixed(0);
      return {
        valid: false,
        error: `El archivo excede el limite de ${maxMB}MB`,
      };
    }

    if (allowedTypes && allowedTypes.length > 0) {
      const isAllowed = allowedTypes.some((type) => {
        if (type.endsWith('/*')) {
          const category = type.split('/')[0];
          return file.type.startsWith(category + '/');
        }
        return file.type === type;
      });

      if (!isAllowed) {
        return {
          valid: false,
          error: `Tipo de archivo no permitido: ${file.type || 'desconocido'}`,
        };
      }
    }

    return { valid: true };
  }

  /**
   * Creates a thumbnail data URL for a file.
   * Works for images and videos. Returns a generic icon for other types.
   */
  static async createThumbnail(file: File, size: number = 100): Promise<string> {
    if (file.type.startsWith('image/')) {
      return FileService.createImageThumbnail(file, size);
    }

    if (file.type.startsWith('video/')) {
      return FileService.createVideoThumbnail(file, size);
    }

    // For non-visual files, return empty string (use icon instead)
    return '';
  }

  private static createImageThumbnail(file: File, size: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement('canvas');
        const ratio = Math.min(size / img.width, size / img.height);
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Error cargando imagen'));
      };

      img.src = url;
    });
  }

  private static createVideoThumbnail(file: File, size: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const url = URL.createObjectURL(file);
      video.muted = true;
      video.preload = 'metadata';

      video.onloadeddata = () => {
        video.currentTime = Math.min(1, video.duration / 4);
      };

      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(size / video.videoWidth, size / video.videoHeight);
        canvas.width = Math.round(video.videoWidth * ratio);
        canvas.height = Math.round(video.videoHeight * ratio);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas no disponible'));
          return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };

      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Error cargando video'));
      };

      video.src = url;
    });
  }

  /**
   * Returns the Lucide icon name for a given MIME type.
   */
  static getFileIcon(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'Image';
    if (mimeType.startsWith('video/')) return 'Video';
    if (mimeType.startsWith('audio/')) return 'Music';
    if (mimeType === 'application/pdf') return 'FileText';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType === 'text/csv')
      return 'Sheet';
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint'))
      return 'Presentation';
    if (mimeType.includes('document') || mimeType.includes('word') || mimeType === 'text/plain')
      return 'FileText';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar') || mimeType.includes('compressed'))
      return 'Archive';
    if (mimeType.startsWith('text/') || mimeType.includes('json') || mimeType.includes('xml'))
      return 'FileCode';
    return 'File';
  }

  /**
   * Returns formatted file information.
   */
  static formatFileInfo(file: File): FileInfo {
    return {
      name: file.name,
      size: FileService.formatSize(file.size),
      type: FileService.getReadableType(file.type, file.name),
      icon: FileService.getFileIcon(file.type),
    };
  }

  /**
   * Formats a byte size into a human-readable string.
   */
  static formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const value = bytes / Math.pow(1024, i);
    return `${value.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
  }

  /**
   * Returns a human-readable file type string.
   */
  private static getReadableType(mimeType: string, filename: string): string {
    const ext = filename.split('.').pop()?.toUpperCase();

    if (mimeType.startsWith('image/')) return `Imagen ${ext}`;
    if (mimeType.startsWith('video/')) return `Video ${ext}`;
    if (mimeType.startsWith('audio/')) return `Audio ${ext}`;
    if (mimeType === 'application/pdf') return 'PDF';
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'Hoja de calculo';
    if (mimeType.includes('presentation')) return 'Presentacion';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'Documento';
    if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'Archivo comprimido';

    return ext ? `Archivo ${ext}` : 'Archivo';
  }
}

export { FileService };
export type { FileValidation, FileInfo };
