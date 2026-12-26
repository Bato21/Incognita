import * as Location from 'expo-location';

/** Spike only. Nothing here is stored or sent anywhere (P2). */
export type Method = 'expo' | 'direct';

export type Attempt = {
  id: number;
  at: string;
  method: Method;
  trigger: 'open' | 'button';
  scenario: string;
  installed: boolean;
  apiBefore: string;
  apiAfter: string;
  expoPermission: string;
  permissionMs: number | null;
  readMs: number | null;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  /** Age of the fix when received. A large value means iOS returned a cached reading. */
  ageMs: number | null;
  error: string | null;
  dialogShown: boolean | null;
};

const READ_TIMEOUT_MS = 20_000;
/** The browser may never answer, so we also stop waiting on our side. */
const HANG_MS = 60_000;

export function isInstalled(): boolean {
  const legacy = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return legacy || window.matchMedia('(display-mode: standalone)').matches;
}

async function queryPermissionApi(): Promise<string> {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch (error) {
    return `no disponible (${describeError(error)})`;
  }
}

export function describeError(error: unknown): string {
  if (error && typeof error === 'object') {
    const { name, code, message } = error as { name?: string; code?: unknown; message?: string };
    const label = name ?? error.constructor?.name ?? 'Error';
    return `${label} code=${String(code ?? '-')} "${message ?? ''}"`;
  }
  return String(error);
}

function orHang<T>(promise: Promise<T>, step: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const hang = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${step}: sin respuesta en ${HANG_MS / 1000} s`)), HANG_MS);
  });
  return Promise.race([promise, hang]).finally(() => clearTimeout(timer));
}

function readDirect(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: READ_TIMEOUT_MS,
    });
  });
}

function readExpo(): Promise<Location.LocationObject> {
  // On web expo-location defaults to maximumAge: Infinity and no timeout. It spreads
  // the options into the browser call, so these two untyped keys do reach it.
  const options = { accuracy: Location.Accuracy.Highest, maximumAge: 0, timeout: READ_TIMEOUT_MS };
  return Location.getCurrentPositionAsync(options);
}

export async function runAttempt(
  input: Pick<Attempt, 'id' | 'method' | 'trigger' | 'scenario'>
): Promise<Attempt> {
  const attempt: Attempt = {
    ...input,
    at: new Date().toLocaleTimeString('es', { hour12: false }),
    installed: isInstalled(),
    apiBefore: await queryPermissionApi(),
    apiAfter: '-',
    expoPermission: '-',
    permissionMs: null,
    readMs: null,
    latitude: null,
    longitude: null,
    accuracy: null,
    ageMs: null,
    error: null,
    dialogShown: null,
  };

  try {
    if (input.method === 'expo') {
      const start = performance.now();
      try {
        const permission = await orHang(Location.requestForegroundPermissionsAsync(), 'permiso');
        attempt.expoPermission = `${permission.status}/${permission.granted}`;
        // `granted` is false when the web read behind it failed for another reason.
        if (permission.status !== 'granted') throw new Error('expo-location: permiso no concedido');
      } finally {
        attempt.permissionMs = Math.round(performance.now() - start);
      }
    }

    const start = performance.now();
    try {
      const position = await orHang<GeolocationPosition | Location.LocationObject>(
        input.method === 'expo' ? readExpo() : readDirect(),
        'lectura'
      );
      attempt.latitude = position.coords.latitude;
      attempt.longitude = position.coords.longitude;
      attempt.accuracy = position.coords.accuracy;
      attempt.ageMs = Math.round(Date.now() - position.timestamp);
    } finally {
      attempt.readMs = Math.round(performance.now() - start);
    }
  } catch (error) {
    attempt.error = describeError(error);
  }

  attempt.apiAfter = await queryPermissionApi();
  return attempt;
}

const seconds = (ms: number | null) => (ms === null ? '-' : `${(ms / 1000).toFixed(1)}s`);

/** One line per attempt, without coordinates: it is meant to be pasted in chat and docs. */
export function toLine(a: Attempt): string {
  const dialog = a.dialogShown === null ? '?' : a.dialogShown ? 'sí' : 'no';
  return [
    `#${a.id} ${a.at}`,
    a.scenario,
    a.installed ? 'instalada' : 'navegador',
    a.trigger === 'open' ? 'al abrir' : 'botón',
    a.method,
    a.error ? `FALLA ${a.error}` : 'OK',
    `permiso ${seconds(a.permissionMs)}`,
    `lectura ${seconds(a.readMs)}`,
    `precisión ${a.accuracy === null ? '-' : `${Math.round(a.accuracy)}m`}`,
    `edad ${seconds(a.ageMs)}`,
    `api ${a.apiBefore}→${a.apiAfter}`,
    `expo ${a.expoPermission}`,
    `cuadro ${dialog}`,
  ].join(' | ');
}
