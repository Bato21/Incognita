'use dom';

import type { DOMProps } from 'expo/dom';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import { MeshBasicMaterial, Raycaster, Sphere, Vector2, Vector3, Color, SRGBColorSpace, type Object3D, type PerspectiveCamera } from 'three';

import { colors } from '@/theme/colors';

import { buildMergedRegions, type MergedRegions } from './mergedRegions';
import { summarize, type FrameStats } from './recorder';

type Test = { mode: 'libreria' | 'unida'; detail: 'simple' | 'fino'; count: number };
type Region = { geometry: { type: string; coordinates: number[][][] } };
type Phase = 'cargando' | 'listo' | 'girando' | 'arrastra' | 'fin';

const TESTS: Test[] = [
  { mode: 'libreria', detail: 'simple', count: 200 },
  { mode: 'libreria', detail: 'simple', count: 1000 },
  { mode: 'libreria', detail: 'simple', count: 4596 },
  { mode: 'unida', detail: 'simple', count: 4596 },
  { mode: 'unida', detail: 'fino', count: 4596 },
];
const PHASE_MS = 30_000;
const KEY = 'spike-globo';
const RADIUS = 100;

type Saved = { test: number | null; loading: boolean; history: string[] };
// @expo/dom-webview leaves localStorage off on Android, so there the native side keeps this text.
let native: { text: string; persist: (text: string) => Promise<void> } | null = null;
const read = (): Saved => {
  const empty = { test: null, loading: false, history: [] };
  try {
    return { ...empty, ...JSON.parse((native ? native.text : localStorage.getItem(KEY)) || '{}') };
  } catch {
    return empty;
  }
};
const save = (patch: Partial<Saved>) => {
  const text = JSON.stringify({ ...read(), ...patch });
  if (!native) return localStorage.setItem(KEY, text);
  native.text = text;
  void native.persist(text);
};

const label = (t: Test) => `${t.mode} ${t.detail} ${t.count}`;
/** Mixes in sRGB, as CSS does. Three's own lerp works in linear light and comes out much brighter. */
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [a, b].map((c) => new Color(c).getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace));
  const channel = (k: 'r' | 'g' | 'b') => x[k] + (y[k] - x[k]) * t;
  return `#${new Color().setRGB(channel('r'), channel('g'), channel('b'), SRGBColorSpace).getHexString()}`;
};

/** 200 invented points, always the same ones. */
const PINS = Array.from({ length: 200 }, (_, i) => ({
  lat: (Math.asin(1 - (2 * (i + 0.5)) / 200) * 180) / Math.PI,
  lng: ((i * 137.508) % 360) - 180,
}));

const unlockedSet = (count: number) => new Set(Array.from({ length: 50 }, (_, i) => Math.floor((i * count) / 50)));

async function download(url: string) {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const entry = performance.getEntriesByName(new URL(url, location.href).href)[0] as PerformanceResourceTiming | undefined;
  return { buffer, kb: Math.round((entry?.transferSize ?? 0) / 1024) };
}

type Props = {
  dataUrl: string;
  dark: boolean;
  /** Epoch ms when the native app started. Absent on web. */
  startedAt?: number;
  /** The native app was already open: this is a second load. */
  warm?: boolean;
  saved?: string;
  persist?: (text: string) => Promise<void>;
  restart?: (text: string) => Promise<void>;
  device?: string;
  share?: (text: string) => Promise<void>;
  dom?: DOMProps;
};

export default function GlobeSpike({ dataUrl, dark, startedAt, warm, saved: savedText, persist, restart, device, share }: Props) {
  const [initial] = useState(() => {
    if (persist) native = { text: savedText ?? '', persist };
    const saved = read();
    // A test that never finished loading killed the page: do not start it again on its own.
    if (saved.loading && saved.test !== null) {
      const history = [...saved.history, `${label(TESTS[saved.test])} | NO TERMINÓ DE CARGAR (se cerró o se recargó)`];
      save({ loading: false, test: null, history });
      return { ...saved, test: null, history };
    }
    return saved;
  });
  const test = initial.test === null ? null : TESTS[initial.test];
  const [history, setHistory] = useState(initial.history);
  const [phase, setPhase] = useState<Phase>(test ? 'cargando' : 'fin');
  const [loadText, setLoadText] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [menu, setMenu] = useState(!test);
  const [regions, setRegions] = useState<Region[]>([]);
  const [unlocked, setUnlocked] = useState(() => unlockedSet(test?.count ?? 0));
  const [globeReady, setGlobeReady] = useState(false);
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const live = useRef<HTMLDivElement>(null);
  const merged = useRef<MergedRegions | null>(null);
  const marks = useRef({ mount: 0, data: 0, kb: 0, painted: 0, tap: 0, tapMs: [] as number[] });
  const recording = useRef<{ times: number[]; cpu: number[]; calls: number } | null>(null);

  const palette = colors[dark ? 'dark' : 'light'];
  const tones = useMemo(
    () => ({
      sea: mix(palette.background, palette.text, 0.02),
      land: mix(palette.background, palette.text, 0.1),
      border: mix(palette.background, palette.text, 0.22),
    }),
    [palette]
  );
  const seaMaterial = useMemo(() => new MeshBasicMaterial({ color: tones.sea }), [tones]);
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    marks.current.mount = Date.now();
    const onResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  function addLine(line: string) {
    const next = [...read().history, line];
    save({ history: next });
    setHistory(next);
  }

  // Data. Starts at once, in parallel with the globe.
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null);
  useEffect(() => {
    if (!test) return;
    save({ loading: true });
    const file = `${dataUrl}/${test.detail}.${test.mode === 'unida' ? 'bin' : 'json'}.gz`;
    download(file)
      .then(({ buffer: data, kb }) => {
        marks.current.kb = kb;
        if (test.mode === 'unida') setBuffer(data);
        else setRegions((JSON.parse(new TextDecoder().decode(data)) as Region[]).slice(0, test.count));
        marks.current.data = Date.now();
      })
      .catch((e: unknown) => setError(`No se pudieron cargar las regiones: ${String(e)}`));
  }, [test, dataUrl]);

  // One mesh for every region, inside the same react-globe.gl scene.
  useEffect(() => {
    if (!globeReady || !buffer || !test || !globe.current) return;
    const built = buildMergedRegions(buffer, test.count, RADIUS, tones);
    unlockedSet(test.count).forEach((id) => built.paint(id, palette.accent));
    merged.current = built;
    const scene = globe.current.scene();
    scene.add(built.group);
    return () => {
      scene.remove(built.group);
    };
  }, [globeReady, buffer, test, tones, palette]);

  // Frame loop: live numbers, load detection and recording.
  useEffect(() => {
    if (!globeReady || !test || !globe.current) return;
    const g = globe.current;
    const renderer = g.renderer();
    const controls = g.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2; // one turn every 30 s
    if (window.innerHeight > window.innerWidth) g.pointOfView({ altitude: 4 }); // whole globe in portrait

    let cpu = 0;
    const render = renderer.render.bind(renderer);
    renderer.render = (scene, camera) => {
      const start = performance.now();
      render(scene, camera);
      cpu += performance.now() - start;
    };
    renderer.info.autoReset = false;

    let framesWithRegions = 0;
    let shown = performance.now();
    let frames = 0;
    let handle = requestAnimationFrame(function frame(now) {
      handle = requestAnimationFrame(frame);
      const calls = renderer.info.render.calls;
      const triangles = renderer.info.render.triangles;
      renderer.info.reset();
      const m = marks.current;

      // The library keeps `near` tiny, which leaves no depth precision to tell land from sea.
      const eye = g.camera() as PerspectiveCamera;
      eye.near = Math.max(0.1, (eye.position.length() - RADIUS * 1.05) / 2);
      eye.updateProjectionMatrix();

      if (!m.painted) {
        let found = 0;
        if (test.mode === 'unida') found = merged.current ? test.count : 0;
        else
          g.scene().traverse((o: Object3D & { __globeObjType?: string }) => {
            if (o.__globeObjType === 'polygon') found++;
          });
        if (found >= test.count) framesWithRegions++;
        // The first frame submits the regions; by the third the phone has shown them.
        if (framesWithRegions === 3) {
          m.painted = Date.now();
          save({ loading: false });
          const reload = startedAt
            ? warm
            : (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type === 'reload';
          const origin = startedAt ?? performance.timeOrigin;
          const s = (t: number) => ((t - origin) / 1000).toFixed(2);
          const kind = reload ? 'recarga' : 'en frío';
          const text = `carga ${kind} ${s(m.painted)} s (código ${s(m.mount)}, datos ${s(m.data)}, red ${m.kb} KB)`;
          setLoadText(text);
          addLine(`${label(test)} | ${text}`);
          setPhase('listo');
        }
      }
      if (m.tap) {
        m.tapMs.push(performance.now() - m.tap);
        m.tap = 0;
      }
      const r = recording.current;
      if (r) {
        r.times.push(now);
        r.cpu.push(cpu);
        r.calls = Math.max(r.calls, calls);
      }
      frames++;
      if (now - shown >= 1000) {
        if (live.current)
          live.current.textContent = `${Math.round((frames * 1000) / (now - shown))} fps · ${calls} draw calls · ${Math.round(triangles / 1000)}k triángulos · CPU ${cpu.toFixed(1)} ms`;
        shown = now;
        frames = 0;
      }
      cpu = 0;
    });
    return () => {
      cancelAnimationFrame(handle);
      renderer.render = render;
      controls.autoRotate = false;
    };
  }, [globeReady, test, startedAt, warm]);

  async function measure() {
    if (!test || !globe.current) return;
    const controls = globe.current.controls();
    const run = async (next: Phase): Promise<FrameStats> => {
      setPhase(next);
      controls.autoRotate = next === 'girando';
      await new Promise((done) => setTimeout(done, 1500)); // skip the UI change itself
      recording.current = { times: [], cpu: [], calls: 0 };
      await new Promise((done) => setTimeout(done, PHASE_MS));
      const r = recording.current;
      recording.current = null;
      return summarize(r.times, r.cpu, r.calls);
    };
    setMenu(false);
    let hidden = false;
    const onHide = () => {
      hidden = true;
    };
    document.addEventListener('visibilitychange', onHide);
    const spin = await run('girando');
    const drag = await run('arrastra');
    document.removeEventListener('visibilitychange', onHide);
    controls.autoRotate = true;
    const line = (n: string, s: FrameStats) =>
      `${n} ${s.fps} fps, peor segundo ${s.worst}, p95 ${s.p95} ms, máx ${s.longest} ms, CPU ${s.cpu} ms, ${s.calls} draw calls`;
    addLine(`${label(test)} | ${line('GIRO', spin)}`);
    addLine(`${label(test)} | ${line('ARRASTRE', drag)}`);
    if (hidden) addLine(`${label(test)} | NO VALE: la pantalla se ocultó durante la medición`);
    if (marks.current.tapMs.length)
      addLine(`${label(test)} | TOQUES ${marks.current.tapMs.map((t) => Math.round(t)).join(', ')} ms`);
    setPhase('fin');
    setMenu(true);
  }

  function toggle(id: number) {
    if (!test) return;
    marks.current.tap = performance.now();
    const next = new Set(unlocked);
    if (!next.delete(id)) next.add(id);
    setUnlocked(next);
    merged.current?.paint(id, next.has(id) ? palette.accent : tones.land);
  }

  // Tap on the merged mesh: the library only knows about its own objects.
  const down = useRef({ x: 0, y: 0 });
  function onPointerUp(e: React.PointerEvent) {
    const g = globe.current;
    if (test?.mode !== 'unida' || !g || !merged.current) return;
    if (Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) > 8) return;
    const ray = new Raycaster();
    ray.setFromCamera(new Vector2((e.clientX / size.width) * 2 - 1, 1 - (e.clientY / size.height) * 2), g.camera());
    const hit = ray.ray.intersectSphere(new Sphere(new Vector3(), RADIUS), new Vector3());
    const id = hit && merged.current.pick(hit.x, hit.y, hit.z);
    if (id !== null) toggle(id);
  }

  function choose(index: number) {
    save({ test: index, loading: false });
    if (restart && native) void restart(native.text);
    else location.reload();
  }

  const report = [device ?? navigator.userAgent, `${size.width}x${size.height} @${window.devicePixelRatio}`, ...history].join('\n');
  async function copy() {
    try {
      if (share) await share(report);
      else await navigator.clipboard.writeText(report);
      setCopied('Listo');
    } catch {
      setCopied('No se pudo: mantén apretado el texto de abajo');
    }
  }

  const button = (primary: boolean): CSSProperties => ({
    font: 'inherit',
    minHeight: 44,
    padding: '0 14px',
    borderRadius: 10,
    border: `1px solid ${palette.text}`,
    background: primary ? palette.text : 'transparent',
    color: primary ? palette.background : palette.text,
  });
  const busy = phase === 'girando' || phase === 'arrastra';

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: palette.background, color: palette.text, font: '14px system-ui', overflow: 'hidden' }}
    >
      {test && (
        <div
          style={{ position: 'absolute', inset: 0, touchAction: 'none' }}
          onPointerDownCapture={(e) => {
            down.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUpCapture={onPointerUp}
        >
          <Globe
            ref={globe}
            width={size.width}
            height={size.height}
            backgroundColor={palette.background}
            animateIn={false}
            showAtmosphere={false}
            showGraticules
            globeMaterial={seaMaterial}
            onGlobeReady={() => setGlobeReady(true)}
            enablePointerInteraction={test.mode === 'libreria'}
            polygonsData={regions}
            polygonAltitude={0.004}
            polygonCapColor={(d) => (unlocked.has(regions.indexOf(d as Region)) ? palette.accent : tones.land)}
            polygonSideColor={() => null as unknown as string}
            polygonStrokeColor={() => tones.border}
            polygonsTransitionDuration={0}
            onPolygonClick={(d) => toggle(regions.indexOf(d as Region))}
            pointsData={PINS}
            pointColor={() => palette.text}
            pointAltitude={0.03}
            pointRadius={0.35}
            pointResolution={6}
            pointsMerge={test.mode === 'unida'}
          />
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '12px 16px calc(12px + env(safe-area-inset-bottom))',
          display: 'grid',
          gap: 8,
          maxHeight: '55%',
          overflowY: 'auto',
          background: menu || phase !== 'arrastra' ? palette.background : 'transparent',
          pointerEvents: busy ? 'none' : 'auto',
        }}
      >
        {test && <div>{`Prueba ${TESTS.indexOf(test) + 1}: ${label(test)}`}</div>}
        <div ref={live} />
        {loadText && <div>{loadText}</div>}
        {error && <div role="alert">{error}</div>}
        {phase === 'cargando' && <div>Cargando…</div>}
        {phase === 'girando' && <strong>No toques la pantalla (30 s)</strong>}
        {phase === 'arrastra' && <strong style={{ fontSize: 20 }}>Arrastra el globo sin parar (30 s)</strong>}
        {phase === 'listo' && (
          <button style={button(true)} onClick={() => void measure()}>
            Medir (1 minuto)
          </button>
        )}
        {!busy && test && (
          <button style={button(false)} onClick={() => setMenu(!menu)}>
            {menu ? 'Ver el globo' : 'Pruebas y resultados'}
          </button>
        )}
        {menu && !busy && (
          <>
            {TESTS.map((t, i) => (
              <button key={i} style={button(false)} onClick={() => choose(i)}>{`${i + 1}. ${label(t)}`}</button>
            ))}
            <button style={button(true)} onClick={() => void copy()}>
              {copied || (share ? 'Compartir resultados' : 'Copiar resultados')}
            </button>
            <pre style={{ whiteSpace: 'pre-wrap', userSelect: 'text', WebkitUserSelect: 'text', fontSize: 12 }}>{report}</pre>
          </>
        )}
      </div>
    </div>
  );
}
