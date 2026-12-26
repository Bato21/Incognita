export type Photo = {
  name?: string | null;
  type?: string | null;
  size?: number | null;
  /** EXIF capture date, in the camera's local time: "YYYY:MM:DD HH:MM:SS". */
  date?: string | null;
  offset?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  /** Extra evidence for this photo. Never holds coordinates. */
  note?: string | null;
  error?: string | null;
};

export type Mode = { id: string; label: string };

/** True only for usable coordinates: a redacting system can leave zeros or NaN behind. */
export function hasGps({ latitude, longitude }: Photo): boolean {
  return (
    Number.isFinite(latitude) && Number.isFinite(longitude) && !(latitude === 0 && longitude === 0)
  );
}

function count<T>(items: T[], key: (item: T) => string): string {
  const totals = new Map<string, number>();
  for (const item of items) totals.set(key(item), (totals.get(key(item)) ?? 0) + 1);
  return [...totals].map(([name, total]) => `${name} x${total}`).join(', ');
}

/** One line to paste in the spike notes. It leaves out coordinates, dates and file names. */
export function summarize(label: string, photos: Photo[], ms: number): string {
  const notes = photos.map((photo) => photo.note).filter((note) => note != null);
  const errors = photos.map((photo) => photo.error).filter((error) => error != null);
  return [
    `${label}: ${photos.length} fotos`,
    `fecha ${photos.filter((photo) => photo.date).length}`,
    `GPS ${photos.filter(hasGps).length}`,
    count(photos, (photo) => photo.type || 'sin tipo'),
    `${(ms / 1000).toFixed(1)} s`,
    notes.length > 0 ? count(notes, (note) => note) : null,
    errors.length > 0 ? `errores: ${count(errors, (error) => error)}` : null,
  ]
    .filter(Boolean)
    .join(' | ');
}
