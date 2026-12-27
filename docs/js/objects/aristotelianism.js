import * as T from '../../vendor/three.min.js';
import { add, deform, disc, flatUV, hash, materials, tube, turned } from './kit.js';

// Aristotle saw flourishing as growing into what you can be, as an acorn becomes an oak.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(0.92, 0.13, seg)), materials.marble(size));

  const nut = materials.mottled('#a5642e', '#6b3a1a', size, { scale: 3, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  nut.map.repeat.set(6, 0.4); // stretched, so that it reads as wood grain
  const cap = materials.mottled('#6f5a40', '#4a3a29', 256, { scale: 5, roughness: 0.85 });

  const acorn = new T.Group();
  add(acorn, turned([[0, 0.24], [0.42, 0.26], [0.47, 0.44], [0.44, 0.72], [0.3, 0.95], [0.12, 1.06], [0.055, 1.12], [0, 1.13]], seg), nut);
  const cup = [[0, 0], [0.2, 0.01], [0.42, 0.13], [0.525, 0.33], [0.515, 0.43], [0.46, 0.45]];
  add(acorn, turned(cup, seg), cap);
  const curve = new T.CatmullRomCurve3(cup.slice(1, 5).map(([r, y]) => new T.Vector3(r, y, 0)));
  const scale = new T.SphereGeometry(0.062, full ? 12 : 7, full ? 8 : 5).scale(1, 0.72, 0.5);
  const rows = 8;
  for (let i = 0; i < rows; i++) {
    const p = curve.getPoint((i + 0.4) / rows), n = Math.round(p.x * 46);
    for (let j = 0; j < n; j++) {
      const a = ((j + (i % 2) / 2) / n) * Math.PI * 2;
      const m = add(acorn, scale, cap, Math.cos(a) * p.x, p.y, Math.sin(a) * p.x);
      m.rotation.set(0.25, Math.PI / 2 - a, 0, 'YXZ');
      m.scale.setScalar(0.9 + hash(i, j, 3) * 0.25);
    }
  }
  acorn.position.set(0, 0.13, 0);
  acorn.scale.setScalar(0.92);
  g.add(acorn);

  const green = materials.mottled('#9dba5c', '#6b9140', 256, { scale: 5, emissive: '#26380f', emissiveIntensity: 0.6, roughness: 0.5, clearcoat: 0.25, side: T.DoubleSide });
  const stem = materials.mottled('#7a7a3c', '#5a4a2a', 256, { roughness: 0.6 });
  const base = 1.13;
  const trunk = [[0, base, 0], [0.03, base + 0.2, 0.01], [-0.02, base + 0.42, 0.02], [0.02, base + 0.62, 0]];
  add(g, tube(trunk, 0.026, 40, 10), stem);

  const leaf = length => deform(new T.PlaneGeometry(1, 1, full ? 14 : 8, full ? 60 : 32), v => {
    const t = v.y + 0.5, side = v.x * 2;
    const lobes = 1 + 0.3 * Math.cos(t * Math.PI * 2 * 4.2 + 2.4) * Math.sin(Math.min(1, t * 1.2) * Math.PI);
    const w = length * 0.36 * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.95 + 0.025, 1.25)), 0.8) * lobes;
    v.set(side * w, Math.sin(t * 2.3) * length * 0.2 + Math.abs(side) * w * 0.28 - t * t * length * 0.22, t * length);
  });
  const curveTrunk = new T.CatmullRomCurve3(trunk.map(p => new T.Vector3(...p)));
  [[0.4, 0.56, 1.1, 0.25], [0.52, 0.6, 4.9, 0.3], [0.68, 0.58, 0.1, 0.2], [0.8, 0.54, 2.6, 0.6], [0.9, 0.52, 3.9, 0.7], [1, 0.46, 1.5, 1], [1, 0.44, 5, 1.05]].forEach(([t, length, turn, up]) => {
    const p = curveTrunk.getPoint(t);
    const m = add(g, leaf(length), green, p.x, p.y, p.z);
    m.rotation.set(-up, turn, 0, 'YXZ');
  });
  return g;
}
