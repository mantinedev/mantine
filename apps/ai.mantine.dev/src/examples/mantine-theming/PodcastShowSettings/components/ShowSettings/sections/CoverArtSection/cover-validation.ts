import type { FileRejection } from '@mantine/dropzone';

export const COVER_MIN = 1400;
export const COVER_MAX = 3000;
export const COVER_TYPES = ['image/jpeg', 'image/png'];

const readImageSize = (url: string) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error('unreadable'));
    image.src = url;
  });

const fileKind = (file: File) => {
  const extension = file.name.includes('.') ? file.name.split('.').pop()!.toUpperCase() : null;
  return extension ? `${extension} file` : 'file of an unsupported type';
};

// Resolves to an error message, or null when the image can be used as cover art
export async function validateCover(file: File, url: string): Promise<string | null> {
  if (!COVER_TYPES.includes(file.type)) {
    return `“${file.name}” is a ${fileKind(file)}. Use a JPG or PNG image.`;
  }

  try {
    const { width, height } = await readImageSize(url);
    const size = `${width}×${height} px`;

    if (width !== height) {
      return `The image is ${size}. Cover art must be square, the same width and height.`;
    }
    if (width < COVER_MIN) {
      return `The image is ${size}. It must be at least ${COVER_MIN}×${COVER_MIN} px.`;
    }
    if (width > COVER_MAX) {
      return `The image is ${size}. It must be at most ${COVER_MAX}×${COVER_MAX} px.`;
    }
    return null;
  } catch {
    return `“${file.name}” could not be read as an image. Try exporting it again as JPG or PNG.`;
  }
}

export function describeRejection(rejections: FileRejection[]) {
  if (rejections.length > 1) {
    return 'Drop one image at a time.';
  }
  const [{ file, errors }] = rejections;
  if (errors.some((error) => error.code === 'file-invalid-type')) {
    return `“${file.name}” is a ${fileKind(file)}. Use a JPG or PNG image.`;
  }
  return errors[0]?.message ?? 'This file cannot be used as cover art.';
}
