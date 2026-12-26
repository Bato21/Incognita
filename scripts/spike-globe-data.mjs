// Spike only. Usage: node scripts/spike-globe-data.mjs <natural-earth-admin-1.geojson>
// Source: Natural Earth v5.1.2, ne_10m_admin_1_states_provinces (public domain).
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { geoArea, geoDistance, geoInterpolate } from 'd3-geo';

globalThis.window = {};
const { default: ConicPolygonGeometry } = await import('three-conic-polygon-geometry');

const LEVELS = { simple: '15km', fino: '5km' };
const CURVATURE_DEG = 5;
const Q = 32767;
const out = 'public/spike';

const polygonsOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

function unit([lng, lat]) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((90 - lng) * Math.PI) / 180;
  return [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
}

/** One buffer for every region. Regions go from largest to smallest, so N regions are a prefix. */
function pack(features) {
  const verts = [];
  const index = [];
  const lineVerts = [];
  const lineIndex = [];
  const indexEnd = [];
  const lineEnd = [];
  const seenEdges = new Set();

  features.forEach((feature, id) => {
    for (const rings of polygonsOf(feature.geometry)) {
      const geometry = new ConicPolygonGeometry(rings, 0, 1, false, true, false, CURVATURE_DEG);
      const base = verts.length / 4;
      const p = geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3)
        verts.push(Math.round(p[i] * Q), Math.round(p[i + 1] * Q), Math.round(p[i + 2] * Q), id);
      for (const i of geometry.index.array) index.push(base + i);

      for (const ring of rings) {
        for (let i = 1; i < ring.length; i++) {
          const [a, b] = [ring[i - 1], ring[i]];
          // Neighbours share the border: draw it once.
          const key = [a.join(), b.join()].sort().join('|');
          if (seenEdges.has(key)) continue;
          seenEdges.add(key);
          const steps = Math.max(1, Math.ceil((geoDistance(a, b) * 180) / Math.PI / CURVATURE_DEG));
          const at = geoInterpolate(a, b);
          for (let s = 0; s <= steps; s++) {
            const point = s === 0 ? a : s === steps ? b : at(s / steps);
            if (s > 0) lineIndex.push(lineVerts.length / 4 - 1, lineVerts.length / 4);
            lineVerts.push(...unit(point).map((c) => Math.round(c * Q)), id);
          }
        }
      }
    }
    indexEnd.push(index.length);
    lineEnd.push(lineIndex.length);
  });

  const head = [features.length, verts.length, index.length, lineVerts.length, lineIndex.length];
  const parts = [
    Uint32Array.from([...head, ...indexEnd, ...lineEnd, ...index, ...lineIndex]),
    Int16Array.from(verts),
    Int16Array.from(lineVerts),
  ];
  return Buffer.concat(parts.map((a) => Buffer.from(a.buffer)));
}

for (const [level, interval] of Object.entries(LEVELS)) {
  const tmp = `${out}/${level}.tmp.json`;
  execFileSync('npx', ['-y', 'mapshaper@0.8.31', process.argv[2], '-filter-fields', '-simplify', `interval=${interval}`,
    'keep-shapes', '-clean', '-o', tmp, 'format=geojson', 'gj2008', 'precision=0.001']);
  const features = JSON.parse(readFileSync(tmp, 'utf8')).geometries.map((geometry) => ({ geometry }));
  rmSync(tmp);
  const area = new Map(features.map((f) => [f, geoArea(f.geometry)]));
  if ([...area.values()].some((a) => a > 2 * Math.PI)) throw new Error('wrong ring winding');
  features.sort((a, b) => area.get(b) - area.get(a));
  // Both files are gzipped by hand, so both modes pay the same download and unzip path.
  writeFileSync(`${out}/${level}.json.gz`, gzipSync(JSON.stringify(features), { level: 9 }));
  writeFileSync(`${out}/${level}.bin.gz`, gzipSync(pack(features), { level: 9 }));
  for (const ext of ['json', 'bin']) console.log(level, ext, features.length, `${(statSync(`${out}/${level}.${ext}.gz`).size / 1024).toFixed(0)} KB`);
}
