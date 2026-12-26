import { useKeepAwake } from 'expo-keep-awake';
import { useState } from 'react';
import { Platform, Share, useColorScheme } from 'react-native';

import GlobeSpike from '@/spike/GlobeSpike';

const PREVIEW = 'https://globo-incognita.incognita.workers.dev/spike';
const bundleStart = Date.now();

/** When the process started, not when our code did. Falls back to the first line of this file. */
function appStart(): number {
  const timing = (performance as unknown as { rnStartupTiming?: { startTime?: number } }).rnStartupTiming;
  return timing?.startTime ? Date.now() - (performance.now() - timing.startTime) : bundleStart;
}

async function share(message: string) {
  await Share.share({ message });
}

export default function GlobeSpikeScreen() {
  useKeepAwake();
  const dark = useColorScheme() === 'dark';
  const [startedAt] = useState(appStart);
  if (Platform.OS === 'web') return <GlobeSpike dataUrl="/spike" dark={dark} />;
  const { Model, Release } = Platform.constants as { Model?: string; Release?: string };
  return (
    <GlobeSpike
      dataUrl={PREVIEW}
      dark={dark}
      startedAt={startedAt}
      device={`APK · ${Model} · Android ${Release}`}
      share={share}
      dom={{ scrollEnabled: false, overScrollMode: 'never' }}
    />
  );
}
