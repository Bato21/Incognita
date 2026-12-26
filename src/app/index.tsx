import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

export default function HomeScreen() {
  const i18n = useI18n();
  const palette = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
        Incógnita
      </Text>
      <Text style={[styles.tagline, { color: palette.text }]}>{i18n.t('home.tagline')}</Text>
      <Text style={{ color: palette.accent }}>{i18n.t('home.status')}</Text>
      <Pressable accessibilityRole="button" onPress={() => router.push('/fotos')} style={styles.spike}>
        <Text style={{ color: palette.text }}>Prueba de fotos</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 40, fontWeight: '600' },
  spike: { minHeight: 48, justifyContent: 'center', padding: 12 },
  tagline: { fontSize: 18, textAlign: 'center' },
});
