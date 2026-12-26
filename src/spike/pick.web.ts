import { load } from 'exifreader';

import type { Mode, Photo } from './types';

// iOS decides whether to convert HEIC to JPEG from the accept list, so each list is a test case.
export const modes: Mode[] = [
  { id: 'image/*', label: 'accept image/*' },
  { id: 'image/heic,image/heif,image/jpeg', label: 'accept HEIC + JPEG' },
  { id: 'image/jpeg', label: 'accept solo JPEG' },
  { id: '', label: 'sin accept' },
];

export function describeDevice(): string {
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  return `${standalone ? 'PWA instalada' : 'navegador'} | ${navigator.userAgent}`;
}

function chooseFiles(accept: string): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    if (accept) input.accept = accept;
    input.style.display = 'none';
    // iOS needs the input in the document for the change event to be reliable.
    document.body.appendChild(input);
    const finish = () => {
      resolve(Array.from(input.files ?? []));
      input.remove();
    };
    input.addEventListener('change', finish);
    input.addEventListener('cancel', finish);
    input.click();
  });
}

export async function readPhoto(file: File): Promise<Photo> {
  const photo: Photo = { name: file.name, type: file.type, size: file.size };
  try {
    const { exif, gps } = load(await file.arrayBuffer(), { expanded: true });
    photo.date = exif?.DateTimeOriginal?.description;
    photo.offset = exif?.OffsetTimeOriginal?.description;
    photo.latitude = gps?.Latitude;
    photo.longitude = gps?.Longitude;
  } catch (error) {
    // The reader throws this when the file is fine but carries no metadata at all.
    if (error instanceof Error && error.name === 'MetadataMissingError') photo.note = 'sin metadatos';
    else photo.error = String(error);
  }
  return photo;
}

export async function pick(
  mode: string,
  onProgress: (done: number, total: number) => void,
): Promise<{ photos: Photo[]; ms: number }> {
  const files = await chooseFiles(mode);
  const start = performance.now();
  const photos: Photo[] = [];
  // One at a time: 50 originals in memory at once can make iOS kill the page.
  for (const file of files) {
    photos.push(await readPhoto(file));
    onProgress(photos.length, files.length);
  }
  return { photos, ms: performance.now() - start };
}

/** There is no permission to ask for on the web. */
export const requestMediaLocation: (() => Promise<string>) | null = null;
