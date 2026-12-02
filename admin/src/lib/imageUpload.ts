import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase';

const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DIMENSION = 720;

function compressImageToBlob(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/webp', 0.8);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({ blob, dataUrl });
            } else {
              reject(new Error('Failed to compress image.'));
            }
          },
          'image/webp',
          0.8
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an image and uploads to Firebase Storage if available,
 * falling back to a compact WebP data URL for direct Firestore storage.
 */
export async function uploadProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image must be smaller than 10 MB.');
  }

  const { blob, dataUrl } = await compressImageToBlob(file);

  if (app) {
    try {
      const storage = getStorage(app);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
      const storageRef = ref(storage, `products/${Date.now()}-${safeName}.webp`);

      const uploadPromise = uploadBytes(storageRef, blob, { contentType: 'image/webp' })
        .then(() => getDownloadURL(storageRef));

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Storage upload timeout')), 5000)
      );

      return await Promise.race([uploadPromise, timeoutPromise]);
    } catch {
      // Fallback to compact WebP data URL stored in Firestore document
    }
  }

  return dataUrl;
}
