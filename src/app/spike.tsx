import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isInstalled, runAttempt, toLine, type Attempt, type Method } from '@/spike/readLocation';
import { colors } from '@/theme/colors';

const SCENARIOS = [
  '1 Safari',
  '2 Primera vez',
  '3 Reabrir',
  '4 Segundo plano',
  '5 Aproximada',
  '6 Rechazado',
  '7a Aire libre',
  '7b Bajo techo',
];

type ButtonProps = { label: string; onPress: () => void; disabled?: boolean; active?: boolean };

function Button({ label, onPress, disabled = false, active = true }: ButtonProps) {
  const palette = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        { borderColor: palette.accent, opacity: disabled ? 0.4 : 1 },
        active && { backgroundColor: palette.accent },
      ]}
    >
      <Text style={{ color: active ? palette.background : palette.text }}>{label}</Text>
    </Pressable>
  );
}

export default function LocationSpikeScreen() {
  const palette = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();
  const [scenario, setScenario] = useState<string>();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const nextId = useRef(1);
  const opened = useRef(false);

  async function run(method: Method, trigger: Attempt['trigger']) {
    setBusy(true);
    setCopied('');
    const id = nextId.current++;
    const attempt = await runAttempt({ id, method, trigger, scenario: scenario ?? 'sin elegir' });
    setAttempts((list) => [attempt, ...list]);
    setBusy(false);
  }

  // The real app reads on open, without a tap, so the installed spike does too.
  useEffect(() => {
    if (opened.current || !isInstalled()) return;
    opened.current = true;
    void run('expo', 'open');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Picking the scenario also labels attempts made before it was chosen (the one on open).
  function pickScenario(value: string) {
    setScenario(value);
    setAttempts((list) => list.map((a) => (a.scenario === 'sin elegir' ? { ...a, scenario: value } : a)));
  }

  function setDialog(id: number, dialogShown: boolean) {
    setAttempts((list) => list.map((a) => (a.id === id ? { ...a, dialogShown } : a)));
  }

  const history = [...attempts].reverse().map(toLine).join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(history);
      setCopied('Copiado, sin coordenadas');
    } catch {
      setCopied('No se pudo copiar: mantén apretado el texto de abajo');
    }
  }

  const text = { color: palette.text };
  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
      ]}
    >
      <Text accessibilityRole="header" style={[styles.title, text]}>
        Spike de ubicación
      </Text>
      <Text style={text}>Modo: {isInstalled() ? 'instalada' : 'navegador, sin instalar'}</Text>

      <Text style={text}>1. ¿Qué prueba estás haciendo?</Text>
      <View style={styles.row}>
        {SCENARIOS.map((s) => (
          <Button key={s} label={s} onPress={() => pickScenario(s)} active={s === scenario} />
        ))}
      </View>

      <Text style={text}>2. Pide la ubicación</Text>
      <View style={styles.row}>
        <Button label="Pedir ubicación" onPress={() => void run('expo', 'button')} disabled={busy} />
        <Button
          label="Comparar sin librería"
          onPress={() => void run('direct', 'button')}
          disabled={busy}
          active={false}
        />
      </View>
      {busy && <Text style={{ color: palette.accent }}>Esperando a iOS…</Text>}

      {attempts.map((a) => (
        <View key={a.id} style={[styles.card, { borderColor: a.error ? '#C4553B' : palette.accent }]}>
          <Text style={[styles.strong, text]}>
            #{a.id} {a.error ? 'Falla' : 'OK'} · {a.trigger === 'open' ? 'al abrir' : 'botón'} · {a.method}
          </Text>
          {a.latitude !== null && a.longitude !== null && (
            <Text style={text}>
              {a.latitude.toFixed(5)}, {a.longitude.toFixed(5)}
            </Text>
          )}
          <Text selectable style={text}>
            {toLine(a)}
          </Text>
          <Text style={text}>¿Apareció el cuadro de permiso de iOS?</Text>
          <View style={styles.row}>
            <Button label="Sí" onPress={() => setDialog(a.id, true)} active={a.dialogShown === true} />
            <Button label="No" onPress={() => setDialog(a.id, false)} active={a.dialogShown === false} />
          </View>
        </View>
      ))}

      {attempts.length > 0 && (
        <>
          <Text style={text}>3. Copia antes de cerrar: al cerrar se borra todo</Text>
          <View style={styles.row}>
            <Button label="Copiar historial" onPress={() => void copy()} />
          </View>
          <Text style={{ color: palette.accent }}>{copied}</Text>
          <Text selectable style={[styles.small, text]}>
            {history}
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingHorizontal: 16 },
  title: { fontSize: 26, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { borderWidth: 1, borderRadius: 10, minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  card: { borderWidth: 1, borderRadius: 10, gap: 8, padding: 12 },
  strong: { fontWeight: '600' },
  small: { fontSize: 12 },
});
