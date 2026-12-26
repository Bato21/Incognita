import { File, Paths } from 'expo-file-system';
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

const store = () => new File(Paths.document, 'spike-globo.json');

function readStore(): string {
  try {
    return store().textSync();
  } catch {
    return ''; // first run: the file does not exist yet
  }
}

async function persist(text: string) {
  store().writeSync(text);
}

async function share(message: string) {
  await Share.share({ message });
}

export default function GlobeSpikeScreen() {
  useKeepAwake();
  const dark = useColorScheme() === 'dark';
  const [run, setRun] = useState(() => ({
    id: 0,
    startedAt: appStart(),
    saved: Platform.OS === 'web' ? '' : readStore(),
  }));
  if (Platform.OS === 'web') return <GlobeSpike dataUrl="/spike" dark={dark} />;
  const { Model, Release } = Platform.constants as { Model?: string; Release?: string };
  return (
    <GlobeSpike
      dataUrl={PREVIEW}
      dark={dark}
      key={run.id}
      startedAt={run.startedAt}
      warm={run.id > 0}
      saved={run.saved}
      persist={persist}
      restart={async (text) => {
        await persist(text);
        setRun({ id: run.id + 1, startedAt: Date.now(), saved: text });
      }}
      device={`APK · ${Model} · Android ${Release}`}
      share={share}
      dom={{ scrollEnabled: false, overScrollMode: 'never' }}
    />
  );
}
