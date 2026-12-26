export type FrameStats = {
  seconds: number;
  fps: number;
  /** Fewest frames in any whole second. */
  worst: number;
  /** 95% of frames took this long or less. */
  p95: number;
  longest: number;
  /** Average JS time spent submitting a frame. Shows headroom that fps hides. */
  cpu: number;
  calls: number;
};

/** `times` are requestAnimationFrame timestamps in ms. */
export function summarize(times: number[], cpu: number[], calls: number): FrameStats {
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const total = times[times.length - 1] - times[0];
  const buckets = new Array<number>(Math.floor(total / 1000)).fill(0);
  for (const t of times.slice(1)) {
    const second = Math.floor((t - times[0] - 0.001) / 1000);
    if (second < buckets.length) buckets[second]++;
  }
  const sorted = [...gaps].sort((a, b) => a - b);
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    seconds: round(total / 1000),
    fps: round((gaps.length * 1000) / total),
    worst: Math.min(...buckets),
    p95: round(sorted[Math.floor(sorted.length * 0.95)]),
    longest: round(sorted[sorted.length - 1]),
    cpu: round(cpu.reduce((a, b) => a + b, 0) / Math.max(1, cpu.length)),
    calls,
  };
}
