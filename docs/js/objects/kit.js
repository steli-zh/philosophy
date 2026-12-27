// Tools shared by all objects: noise, textures, materials and basic shapes.
import * as T from '../../vendor/three.min.js';

/* ---------- noise and textures ---------- */

export const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = t => t * t * (3 - 2 * t);

export function noise(x, y, z = 0, wrap = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi);
  const m = n => (wrap ? ((n % wrap) + wrap) % wrap : n);
  const h = (i, j, k) => hash(m(xi + i), m(yi + j), zi + k);
  return mix(
    mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v),
    mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w);
}

export function fbm(x, y, z = 0, octaves = 5, wrap = 0) {
  let sum = 0, amp = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, z, wrap);
    x *= 2; y *= 2; z *= 2; wrap *= 2; amp *= 0.5;
  }
  return sum;
}

// The same noise as fbm on a flat plane, but fast enough to paint a whole texture:
// the random values are worked out once and then looked up. `z` must be a whole number.
// With `wrap` the pattern repeats. Without it, x and y must stay between 0 and `reach`.
export function plane(z, { octaves = 5, wrap = 0, reach = 0 }) {
  const layers = [];
  for (let i = 0; i < octaves; i++) {
    const n = wrap ? wrap * 2 ** i : Math.ceil(reach) * 2 ** i + 2;
    const values = new Float32Array(n * n);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) values[b * n + a] = hash(a, b, z * 2 ** i);
    layers.push({ n, values });
  }
  return (x, y) => {
    let sum = 0, amp = 0.5;
    for (const { n, values } of layers) {
      const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
      const a = xi % n, b = (yi % n) * n, a1 = (xi + 1) % n, b1 = ((yi + 1) % n) * n;
      sum += amp * mix(mix(values[b + a], values[b + a1], u), mix(values[b1 + a], values[b1 + a1], u), v);
      x *= 2; y *= 2; amp *= 0.5;
    }
    return sum;
  };
}

export function texture(size, paint, { color = false, repeat = [1, 1] } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const rgb = paint(x / size, y / size), at = (y * size + x) * 4;
      image.data[at] = rgb[0];
      image.data[at + 1] = rgb[1];
      image.data[at + 2] = rgb[2];
      image.data[at + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(...repeat);
  map.anisotropy = 4;
  if (color) map.colorSpace = T.SRGBColorSpace;
  return map;
}

/* ---------- materials ---------- */

export const materials = {
  marble(size) {
    const clouds = plane(3, { wrap: 4 }), veins = plane(7, { reach: 6 });
    return new T.MeshPhysicalMaterial({
      map: texture(size, (u, v) => {
        const warp = clouds(u * 4, v * 4);
        const vein = Math.abs(veins(u * 3 + warp * 2.2, v * 3 + warp * 2.2) - 0.5);
        const line = Math.pow(1 - Math.min(1, vein * 9), 3);
        const cloud = 0.93 + 0.12 * (warp - 0.5);
        return [236 * cloud - 78 * line, 228 * cloud - 80 * line, 214 * cloud - 72 * line];
      }, { color: true }),
      roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35,
    });
  },
  brass() {
    return new T.MeshPhysicalMaterial({ color: '#c79a4b', metalness: 1, roughness: 0.24 });
  },
  riverStone(size) {
    const pits = plane(1, { octaves: 4, wrap: 24 });
    return new T.MeshPhysicalMaterial({
      color: '#4b4852',
      bumpMap: texture(size, (u, v) => { const n = pits(u * 24, v * 24) * 255; return [n, n, n]; }),
      bumpScale: 1.6, roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.45,
    });
  },
  sand(size) {
    return new T.MeshStandardMaterial({
      color: '#a99c86',
      bumpMap: texture(size, (u, v) => { const n = hash(Math.floor(u * size), Math.floor(v * size), 2) * 255; return [n, n, n]; }, { repeat: [3, 3] }),
      bumpScale: 0.9, roughness: 0.95,
    });
  },
  lacquer() {
    return new T.MeshPhysicalMaterial({ color: '#1a1518', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  },
  jade(size) {
    const depth = plane(5, { wrap: 5 });
    return new T.MeshPhysicalMaterial({
      map: texture(size, (u, v) => {
        const n = depth(u * 5, v * 5);
        const pale = Math.pow(n, 1.6);
        return [38 + 120 * pale, 118 + 110 * pale, 88 + 110 * pale];
      }, { color: true }),
      emissive: '#0d3a2a', emissiveIntensity: 0.55, // fakes light passing through thin stone
      roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.18, side: T.DoubleSide,
    });
  },
  obsidian() {
    return new T.MeshPhysicalMaterial({ color: '#0d0c11', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.22, flatShading: true });
  },
  // Any material with two colours blending softly into each other.
  mottled(from, to, size, { scale = 6, grain = 0, bump = 0, ...rest } = {}) {
    const a = new T.Color(from).convertLinearToSRGB(), b = new T.Color(to).convertLinearToSRGB();
    const spots = plane(9, { wrap: scale });
    const at = (u, v) => spots(u * scale, v * scale);
    return new T.MeshPhysicalMaterial({
      map: texture(size, (u, v) => {
        const t = Math.min(1, Math.max(0, (at(u, v) - 0.28) * 2.3)), g = 1 + (hash(u * size, v * size, 4) - 0.5) * grain;
        return [255 * g * mix(a.r, b.r, t), 255 * g * mix(a.g, b.g, t), 255 * g * mix(a.b, b.b, t)];
      }, { color: true }),
      ...(bump && { bumpMap: texture(size, (u, v) => { const n = at(u, v) * 255; return [n, n, n]; }), bumpScale: bump }),
      roughness: 0.8, ...rest,
    });
  },
  clay() {
    return new T.MeshStandardMaterial({ color: '#7d7787', roughness: 0.78 });
  },
};

/* ---------- small helpers ---------- */

export function add(group, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// Moves every vertex of a geometry, then repairs its lighting.
export function deform(geometry, fn) {
  const p = geometry.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A disc with a softly rounded edge.
export function disc(radius, height, segments, bevel = 0.025) {
  const pts = [[0, 0], [radius - bevel, 0]];
  for (let i = 0; i <= 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI / 2;
    pts.push([radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel]);
  }
  for (let i = 0; i <= 5; i++) {
    const a = (i / 5) * Math.PI / 2;
    pts.push([radius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel]);
  }
  pts.push([0, height]);
  return new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), segments);
}

// Lays a texture flat across a round shape, so that no seam shows.
export function flatUV(geometry, scale = 0.45) {
  const { position: p, uv } = geometry.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * scale + 0.5 + p.getY(i) * 0.3, p.getZ(i) * scale + 0.5);
  return geometry;
}

// A solid of revolution from [radius, height] points, smoothed into a curve.
export function turned(points, segments, steps = 60) {
  const curve = new T.CatmullRomCurve3(points.map(([r, y]) => new T.Vector3(r, y, 0)), false, 'catmullrom', 0.35);
  return new T.LatheGeometry(curve.getPoints(steps).map(p => new T.Vector2(Math.max(0, p.x), p.y)), segments);
}

// A tube through a list of [x, y, z] points.
export function tube(points, radius, segments = 40, sides = 10) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), segments, radius, sides);
}

// A curved block between two radii and two angles (in degrees), standing on y = 0.
export function arcBlock(r1, r2, from, to, height, curveSegments = 12, bevel = 0.012) {
  const s = new T.Shape();
  const a = -to * Math.PI / 180, b = -from * Math.PI / 180;
  s.absarc(0, 0, r2, a, b, false);
  s.absarc(0, 0, r1, b, a, true);
  return new T.ExtrudeGeometry(s, { depth: height, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments }).rotateX(-Math.PI / 2);
}

// Joins many small geometries into one, so that a bundle or a braid is drawn in a single go.
export function merge(geometries) {
  const parts = geometries.map(g => (g.index ? g.toNonIndexed() : g));
  const joined = new T.BufferGeometry();
  for (const [name, width] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const values = new Float32Array(parts.reduce((n, g) => n + g.attributes.position.count * width, 0));
    let at = 0;
    for (const g of parts) { values.set(g.attributes[name].array, at); at += g.attributes[name].array.length; }
    joined.setAttribute(name, new T.BufferAttribute(values, width));
  }
  return joined;
}

// A box with softly rounded edges, standing on y = 0.
export function block(width, height, depth, bevel = 0.012) {
  const w = width / 2 - bevel, d = depth / 2 - bevel;
  const s = new T.Shape();
  s.moveTo(-w, -d); s.lineTo(w, -d); s.lineTo(w, d); s.lineTo(-w, d); s.lineTo(-w, -d);
  return new T.ExtrudeGeometry(s, { depth: height - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 })
    .rotateX(-Math.PI / 2).translate(0, bevel, 0);
}
