import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  Group,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  RGBAFormat,
  ShaderMaterial,
  SRGBColorSpace,
} from 'three';

const TEX = 128;

export type MergedRegions = {
  group: Group;
  /** Region under a point given in globe coordinates, or null for the sea. */
  pick: (x: number, y: number, z: number) => number | null;
  paint: (region: number, color: string) => void;
};

/** All regions in one mesh. Each vertex knows its region; the color lives in a small texture. */
export function buildMergedRegions(
  data: ArrayBuffer,
  count: number,
  radius: number,
  colors: { land: string; border: string }
): MergedRegions {
  const [regions, vertexLength, indexLength, lineVertexLength, lineIndexLength] = new Uint32Array(data, 0, 5);
  let offset = 20;
  const u32 = (length: number) => {
    const view = new Uint32Array(data, offset, length);
    offset += length * 4;
    return view;
  };
  const i16 = (length: number) => {
    const view = new Int16Array(data, offset, length);
    offset += length * 2;
    return view;
  };
  const indexEnd = u32(regions);
  const lineEnd = u32(regions);
  const index = u32(indexLength);
  const lineIndex = u32(lineIndexLength);
  const vertices = i16(vertexLength);
  const lineVertices = i16(lineVertexLength);
  const last = Math.min(count, regions) - 1;

  const texels = new Uint8Array(TEX * TEX * 4);
  const texture = new DataTexture(texels, TEX, TEX, RGBAFormat);
  texture.colorSpace = SRGBColorSpace;
  const paint = (region: number, color: string) => {
    const hex = new Color(color).getHex();
    texels.set([hex >> 16, (hex >> 8) & 255, hex & 255, 255], region * 4);
    texture.needsUpdate = true;
  };
  for (let i = 0; i < regions; i++) paint(i, colors.land);

  const geometry = new BufferGeometry();
  const interleaved = new InterleavedBuffer(vertices, 4);
  geometry.setAttribute('position', new InterleavedBufferAttribute(interleaved, 3, 0, true));
  geometry.setAttribute('region', new InterleavedBufferAttribute(interleaved, 1, 3, false));
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.setDrawRange(0, indexEnd[last]);

  const land = new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms: { colors: { value: texture } },
      vertexShader: `
        attribute float region;
        uniform sampler2D colors;
        flat varying vec3 vColor;
        void main() {
          int id = int(region + 0.5);
          vColor = texelFetch(colors, ivec2(id % ${TEX}, id / ${TEX}), 0).rgb;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        flat varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, 1.0);
          #include <colorspace_fragment>
        }`,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    })
  );
  land.scale.setScalar(radius * 1.004);

  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute(
    'position',
    new InterleavedBufferAttribute(new InterleavedBuffer(lineVertices, 4), 3, 0, true)
  );
  lineGeometry.setIndex(new BufferAttribute(lineIndex, 1));
  lineGeometry.setDrawRange(0, lineEnd[last]);
  const borders = new LineSegments(lineGeometry, new LineBasicMaterial({ color: colors.border }));
  borders.scale.setScalar(radius * 1.0055);

  const group = new Group();
  for (const object of [land, borders]) {
    object.frustumCulled = false;
    object.raycast = () => {};
    group.add(object);
  }

  function pick(x: number, y: number, z: number): number | null {
    // Is the point inside the cone from the center through each triangle? Runs once per tap.
    const v = vertices;
    for (let i = 0; i < indexEnd[last]; i += 3) {
      const a = index[i] * 4;
      const b = index[i + 1] * 4;
      const c = index[i + 2] * 4;
      if (v[a] * x + v[a + 1] * y + v[a + 2] * z <= 0) continue;
      const side = (p: number, q: number) =>
        x * (v[p + 1] * v[q + 2] - v[p + 2] * v[q + 1]) +
        y * (v[p + 2] * v[q] - v[p] * v[q + 2]) +
        z * (v[p] * v[q + 1] - v[p + 1] * v[q]);
      const [s1, s2, s3] = [side(a, b), side(b, c), side(c, a)];
      if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) return v[a + 3];
    }
    return null;
  }

  return { group, pick, paint };
}
