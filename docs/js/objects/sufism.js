import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, materials, merge, texture, tube, turned } from './kit.js';

// In Sufi poetry, a moth circles a candle and longs to become one with the light.
// Love, here, means forgetting yourself.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 96 : 48;
  add(g, flatUV(disc(0.98, 0.1, seg)), materials.mottled('#4a3b52', '#2f2637', size, { scale: 5, roughness: 0.6, clearcoat: 0.3 }));
  const copper = new T.MeshPhysicalMaterial({ color: '#a8683f', metalness: 1, roughness: 0.33, side: T.DoubleSide });
  add(g, turned([[0, 0.1], [0.5, 0.1], [0.56, 0.13], [0.64, 0.2], [0.68, 0.21], [0.67, 0.225], [0.62, 0.215], [0.53, 0.15], [0, 0.14]], seg, 90), copper);

  // The candle glows near the flame, as real wax does
  const base = 0.14, height = 0.98, r = 0.25;
  const wax = new T.MeshPhysicalMaterial({
    color: '#b99a68', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4,
    emissive: '#ff8f3a', emissiveIntensity: 1.25,
    emissiveMap: texture(128, (u, v) => { const n = 255 * Math.max(0, 1 - v * 1.2) ** 1.8; return [n, n, n]; }),
  });
  const candle = new T.CylinderGeometry(r, r * 1.03, height, seg, 60, true);
  const melt = a => 0.025 * Math.sin(a + 2.4) + 0.016 * Math.sin(a * 3 + 1);
  deform(candle, v => {
    const a = Math.atan2(v.z, v.x), t = v.y / height + 0.5;
    const k = 1 + (fbm(v.x * 3 + 4, v.y * 2 + 4, v.z * 3 + 4, 3) - 0.45) * 0.07 - 0.05 * Math.max(0, t - 0.94) / 0.06;
    v.set(v.x * k, v.y + melt(a) * t ** 6, v.z * k);
  });
  add(g, candle, wax, 0, base + height / 2);
  const pool = new T.PlaneGeometry(1, 1, seg, 16);
  deform(pool, v => {
    const a = (v.x + 0.5) * Math.PI * 2, t = v.y + 0.5;
    v.set(Math.cos(a) * r * 0.955 * t, melt(a) * t ** 3 - 0.045 * (1 - t ** 5), -Math.sin(a) * r * 0.955 * t);
    v.y = melt(-a) * t ** 3 - 0.05 * (1 - t ** 5);
  });
  add(g, pool, new T.MeshPhysicalMaterial({ color: '#f0c98a', roughness: 0.12, clearcoat: 1, emissive: '#ff9a3f', emissiveIntensity: 0.75, side: T.DoubleSide }), 0, base + height);
  const drips = [[0.9, 0.42, 0.04], [1.45, 0.72, 0.034], [2.3, 0.3, 0.036], [0.35, 0.86, 0.03], [3.6, 0.5, 0.04], [5.2, 0.6, 0.036]].map(([a, l, w]) => {
    const x = Math.cos(a) * r * 0.99, z = Math.sin(a) * r * 0.99, y = base + height + melt(a) - 0.045;
    const line = tube([[x * 0.93, y + 0.012, z * 0.93], [x, y - 0.04, z], [x * 1.02, y - l * 0.5, z * 1.02], [x * 1.05, y - l, z * 1.05]], w * 0.72, 24, 10);
    return merge([line, new T.SphereGeometry(w, 14, 10).scale(1, 1.5, 1).translate(x * 1.05, y - l, z * 1.05)]);
  });
  const run = add(g, merge(drips), new T.MeshPhysicalMaterial({ color: '#c9a873', roughness: 0.45, clearcoat: 0.3, emissive: '#ff8f3a', emissiveIntensity: 0.14 }));
  run.castShadow = false;

  // The flame: blue at the root, bright in the middle, orange at the tip
  const top = base + height - 0.05;
  add(g, tube([[0, top, 0], [0.004, top + 0.07, 0], [0.018, top + 0.13, 0]], 0.012, 10, 8), new T.MeshStandardMaterial({ color: '#17110f', roughness: 1 }));
  const fire = turned([[0, 0], [0.045, 0.03], [0.074, 0.1], [0.066, 0.2], [0.034, 0.32], [0.01, 0.42], [0, 0.46]], 32, 48);
  deform(fire, v => { v.x += Math.sin(v.y * 6) * 0.012 + v.y * 0.04; });
  const colours = [[0, '#3b4dd0', 0.7], [0.1, '#ff9b3a', 1.1], [0.3, '#ffc766', 1.7], [0.6, '#ffa43c', 1.6], [1, '#ff6a14', 1.2]].map(([at, c, power]) => [at, new T.Color(c).multiplyScalar(power)]);
  const paint = [];
  for (let i = 0; i < fire.attributes.position.count; i++) {
    const t = fire.attributes.position.getY(i) / 0.46;
    const n = Math.max(1, colours.findIndex(([at]) => at >= t - 1e-6)), [a, from] = colours[n - 1], [b, to] = colours[n];
    paint.push(...from.clone().lerp(to, Math.min(1, Math.max(0, (t - a) / (b - a)))).toArray());
  }
  fire.setAttribute('color', new T.BufferAttribute(new Float32Array(paint), 3));
  const flame = add(g, fire, new T.MeshBasicMaterial({ vertexColors: true }), 0.012, top + 0.07);
  flame.castShadow = flame.receiveShadow = false;
  const glow = new T.PointLight('#ffa04a', 5, 4, 1.6);
  glow.position.set(0.02, top + 0.36, 0.05);
  g.add(glow);

  g.add(moth(full));
  return g;
}

function moth(full) {
  const m = new T.Group(), n = full ? 256 : 128;
  // Brown bands and one pale-ringed spot on each wing
  const pattern = (spotU, spotV) => texture(n, (u, v) => {
    const wave = v + (fbm(u * 5 + 2, v * 5 + 2, 1, 3) - 0.45) * 0.12;
    const band = Math.max(0, Math.sin(wave * 19)) ** 3 * 0.4, d = Math.hypot(u - spotU, (v - spotV) * 1.1);
    const c = [150, 112, 78].map((x, i) => x * (1 - band * [0.8, 1, 1.2][i]) * (0.82 + fbm(u * 22, v * 22, 2, 2) * 0.34));
    if (d < 0.055) return [48, 30, 32];
    if (d < 0.085) return [222, 190, 140];
    return c;
  }, { color: true });
  const wingShape = (points, map) => {
    const s = new T.Shape();
    s.moveTo(0, 0);
    points.forEach(p => s.bezierCurveTo(...p));
    const geometry = new T.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 24 });
    const { position: p, uv } = geometry.attributes;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getY(i) / 0.5 + 0.5, p.getX(i) / 0.5);
    return [geometry, new T.MeshStandardMaterial({ map, roughness: 0.9, emissive: '#8a4a1c', emissiveIntensity: 0.12, side: T.DoubleSide })];
  };
  const fore = wingShape([[0.06, 0.12, 0.26, 0.26, 0.42, 0.24], [0.45, 0.2, 0.4, 0.08, 0.33, -0.02], [0.22, -0.05, 0.08, -0.03, 0, 0]], pattern(0.74, 0.5));
  const hind = wingShape([[0.1, 0.0, 0.26, -0.02, 0.31, -0.08], [0.3, -0.2, 0.2, -0.27, 0.12, -0.25], [0.05, -0.2, 0.01, -0.1, 0, 0]], pattern(-1, -1));
  for (const side of [-1, 1]) {
    const wing = new T.Group();
    add(wing, ...hind, 0, 0, -0.012);
    add(wing, ...fore);
    wing.scale.x = side;
    wing.rotation.y = side * -0.5;
    m.add(wing);
  }
  const fur = materials.mottled('#8a6543', '#5a3f2c', 128, { scale: 8, grain: 0.4, bump: 3, roughness: 1 });
  add(m, new T.SphereGeometry(1, 24, 16).scale(0.044, 0.075, 0.046), fur, 0, 0.03, 0.01);
  add(m, new T.SphereGeometry(1, 24, 16).scale(0.036, 0.115, 0.037), fur, 0, -0.09, 0);
  add(m, new T.SphereGeometry(0.024, 20, 14), fur, 0, 0.1, 0.015);
  for (const s of [-1, 1]) add(m, tube([[s * 0.01, 0.115, 0.02], [s * 0.05, 0.175, 0.04], [s * 0.115, 0.2, 0.05]], 0.0045, 12, 6), fur);
  m.position.set(0.62, 1.62, 0.12);
  m.rotation.set(-0.35, -0.5, 0.62);
  m.scale.setScalar(1.02);
  m.children.forEach(part => part.traverse(p => { p.castShadow = false; }));
  return m;
}
