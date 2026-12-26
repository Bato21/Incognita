import { requireNativeModule } from 'expo';
import * as ImagePicker from 'expo-image-picker';
import { PermissionsAndroid } from 'react-native';

import type { Mode, Photo } from './types';

type NativePhoto = Photo & { authority?: string; requireOriginal?: string };

const SpikePicker = requireNativeModule<{
  info(): { model: string; sdk: number; extension33: number };
  pick(mode: string): Promise<NativePhoto[]>;
}>('SpikePicker');

export const modes: Mode[] = [
  { id: 'expo', label: 'expo-image-picker' },
  { id: 'expo-legacy', label: 'expo-image-picker legacy' },
  { id: 'photo-picker', label: 'Selector del sistema' },
  { id: 'photo-picker-location', label: 'Selector del sistema + pedir ubicación' },
  { id: 'get-content', label: 'GET_CONTENT' },
  { id: 'open-document', label: 'OPEN_DOCUMENT' },
];

export function describeDevice(): string {
  const { model, sdk, extension33 } = SpikePicker.info();
  return `${model} | API ${sdk} | SDK extension (33): ${extension33}`;
}

async function pickWithExpo(legacy: boolean): Promise<Photo[]> {
  const { assets } = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    exif: true,
    legacy,
  });
  return (assets ?? []).map(({ fileName, mimeType, fileSize, exif }) => ({
    name: fileName,
    type: mimeType,
    size: fileSize,
    date: exif?.DateTimeOriginal,
    offset: exif?.OffsetTimeOriginal,
    latitude: exif?.GPSLatitude,
    longitude: exif?.GPSLongitude,
  }));
}

export async function pick(
  mode: string,
  onProgress: (done: number, total: number) => void,
): Promise<{ photos: Photo[]; ms: number }> {
  // Includes the time spent choosing: the native side does not report when the picker closes.
  const start = performance.now();
  const photos = mode.startsWith('expo')
    ? await pickWithExpo(mode === 'expo-legacy')
    : (await SpikePicker.pick(mode)).map(({ authority, requireOriginal, ...photo }) => ({
        ...photo,
        note: `${authority}, requireOriginal: ${requireOriginal}`,
      }));
  onProgress(photos.length, photos.length);
  return { photos, ms: performance.now() - start };
}

export const requestMediaLocation: (() => Promise<string>) | null = () =>
  PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_MEDIA_LOCATION);
