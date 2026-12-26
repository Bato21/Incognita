import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { describeDevice, modes, pick, requestMediaLocation } from '@/spike/pick';
import { hasGps, summarize, type Mode, type Photo } from '@/spike/types';
import { colors } from '@/theme/colors';

/** Spike E0: what the system photo picker leaves in the EXIF. Nothing is uploaded or stored. */
export default function PhotosSpikeScreen() {
  const palette = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const [device] = useState(describeDevice);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const [status, setStatus] = useState('Elige un modo');
  const text = { color: palette.text };

  async function run({ id, label }: Mode) {
    setPhotos([]);
    setStatus(`${label}: esperando fotos`);
    try {
      const result = await pick(id, (done, total) => setStatus(`${label}: ${done} de ${total}`));
      setPhotos(result.photos);
      setLog((lines) => [...lines, summarize(label, result.photos, result.ms)]);
      setStatus(result.photos.length > 0 ? `${label}: listo` : `${label}: sin fotos`);
    } catch (error) {
      setLog((lines) => [...lines, `${label}: ERROR ${String(error)}`]);
      setStatus(`${label}: error`);
    }
  }

  async function askPermission(request: () => Promise<string>) {
    const answer = await request();
    setLog((lines) => [...lines, `ACCESS_MEDIA_LOCATION: ${answer}`]);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, text]}>
          Prueba: ubicación de las fotos
        </Text>
        <Text style={text}>Las fotos no salen del teléfono.</Text>

        {modes.map((mode) => (
          <Button key={mode.label} label={mode.label} color={palette.accent} onPress={() => run(mode)} />
        ))}
        {requestMediaLocation && (
          <Button
            label="Pedir ACCESS_MEDIA_LOCATION"
            color={palette.accent}
            onPress={() => askPermission(requestMediaLocation!)}
          />
        )}

        <Text accessibilityLiveRegion="polite" style={[styles.strong, text]}>
          {status}
        </Text>

        <Text style={[styles.strong, text]}>Resumen para copiar (sin coordenadas)</Text>
        <Text selectable style={text}>
          {[device, ...log].join('\n')}
        </Text>

        {photos.map((photo, index) => (
          <View key={index} style={[styles.photo, { borderColor: palette.accent }]}>
            <Text style={[styles.strong, text]}>{photo.name ?? 'sin nombre'}</Text>
            <Text style={text}>
              {photo.type || 'sin tipo'} · {((photo.size ?? 0) / 1e6).toFixed(2)} MB
            </Text>
            <Text style={text}>
              Fecha: {photo.date ? `${photo.date} ${photo.offset ?? '(sin zona horaria)'}` : 'NO'}
            </Text>
            <Text style={text}>
              GPS:{' '}
              {hasGps(photo) ? `${photo.latitude?.toFixed(5)}, ${photo.longitude?.toFixed(5)}` : 'NO'}
            </Text>
            {photo.note && <Text style={text}>{photo.note}</Text>}
            {photo.error && <Text style={text}>Error: {photo.error}</Text>}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Button({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, { borderColor: color }]}>
      <Text style={[styles.strong, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: 12, padding: 24 },
  title: { fontSize: 24, fontWeight: '600' },
  strong: { fontWeight: '600' },
  button: { borderWidth: 1, borderRadius: 12, minHeight: 48, padding: 12, justifyContent: 'center' },
  photo: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
});
