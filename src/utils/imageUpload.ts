export const MAX_GALLERY_IMAGE_DATA_URL_LENGTH = 850_000;
const TARGET_MAX_DATA_URL_LENGTH = 760_000;
const MAX_SOURCE_FILE_BYTES = 25 * 1024 * 1024;

export type ImageUploadErrorCode =
  | 'INVALID_TYPE'
  | 'FILE_TOO_LARGE'
  | 'DECODE_FAILED'
  | 'ENCODE_TOO_LARGE';

export class ImageUploadError extends Error {
  readonly code: ImageUploadErrorCode;

  constructor(code: ImageUploadErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

export function isValidUploadImageType(mimeType: string): boolean {
  const clean = mimeType.trim().toLowerCase();
  return clean.startsWith('image/') && clean !== 'image/svg+xml';
}

export function computeResizedDimensions(
  width: number,
  height: number,
  maxDimension: number,
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: maxDimension, height: maxDimension };
  }
  const largest = Math.max(width, height);
  if (largest <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxDimension / largest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ImageUploadError('DECODE_FAILED'));
    img.src = src;
  });
}

export async function processImageFileForGallery(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
  estimatedKb: number;
}> {
  if (!isValidUploadImageType(file.type)) {
    throw new ImageUploadError('INVALID_TYPE');
  }
  if (file.size > MAX_SOURCE_FILE_BYTES) {
    throw new ImageUploadError('FILE_TOO_LARGE');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    const dimensionSteps = [1920, 1600, 1280, 960];
    const qualitySteps = [0.92, 0.86, 0.78, 0.68, 0.56];
    const mimeCandidates = ['image/webp', 'image/jpeg'];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new ImageUploadError('DECODE_FAILED');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    for (const maxDim of dimensionSteps) {
      const { width, height } = computeResizedDimensions(naturalWidth, naturalHeight, maxDim);
      canvas.width = width;
      canvas.height = height;

      for (const mime of mimeCandidates) {
        ctx.clearRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);

        for (const quality of qualitySteps) {
          const encoded = canvas.toDataURL(mime, quality);
          if (
            (encoded.startsWith(`data:${mime};`) || mime === 'image/jpeg') &&
            encoded.length <= TARGET_MAX_DATA_URL_LENGTH
          ) {
            return {
              dataUrl: encoded,
              width,
              height,
              estimatedKb: Math.max(1, Math.round((encoded.length * 0.75) / 1024)),
            };
          }
        }
      }
    }

    throw new ImageUploadError('ENCODE_TOO_LARGE');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
