import * as T from '../../vendor/three.min.js';
import { add, deform, hash, materials } from './kit.js';

// Nahua: "flower and song" was a name for poetry, the truest thing people can make.
// The flower is jade and gold, and one petal has already fallen.
export default function (full) {
  const g = new T.Group();
  const jade = materials.jade(full ? 512 : 256);
  const gold = materials.brass();
  gold.color.set('#d9a440');

  // A knapped block of obsidian. Rounding first keeps shared corners together.
  const base = new T.IcosahedronGeometry(0.84, 2);
  deform(base, v => {
    const k = [v.x, v.y, v.z].map(n => Math.round(n * 50));
    v.multiplyScalar(0.94 + hash(...k) * 0.13);
    v.y = Math.max(0, Math.min(0.24, v.y * 0.62 + 0.02));
  });
  add(g, base, materials.obsidian());

  // Two strands twisted into one stem.
  const steps = full ? 90 : 40;
  const sway = t => new T.Vector3(0.1 * Math.sin(t * Math.PI), 0.2 + t * 1.12, 0.12 * t * t);
  for (const [phase, mat] of [[0, jade], [Math.PI, gold]]) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = t * Math.PI * 7 + phase, r = 0.042;
      pts.push(sway(t).add(new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)));
    }
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), steps * 2, 0.04, full ? 14 : 8), mat);
  }

  const petal = (length, width, cup) => {
    const geo = new T.PlaneGeometry(1, 1, full ? 18 : 8, full ? 26 : 12);
    return deform(geo, v => {
      const t = v.y + 0.5, side = v.x * 2;
      const w = width * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.03, 0.72)), 0.75);
      const crease = 0.05 * (1 - Math.abs(side)) * Math.sin(t * Math.PI);
      const lift = cup * Math.sin(t * Math.PI * 0.62) - 0.22 * length * Math.pow(t, 4);
      v.set(side * w, lift + side * side * w * 0.42 - crease, t * length);
    });
  };

  const bloom = new T.Group();
  bloom.position.copy(sway(1));
  bloom.rotation.x = 0.8;
  const layers = [
    { n: 8, length: 0.8, width: 0.25, cup: 0.14, tilt: -0.08, y: 0 },
    { n: 8, length: 0.6, width: 0.2, cup: 0.15, tilt: -0.3, y: 0.04 },
    { n: 6, length: 0.36, width: 0.13, cup: 0.08, tilt: -0.5, y: 0.07 },
  ];
  layers.forEach((l, k) => {
    const geo = petal(l.length, l.width, l.cup);
    for (let i = 0; i < l.n; i++) {
      if (k === 0 && i === 1) continue; // the one that fell
      const arm = new T.Group();
      arm.rotation.y = ((i + (k % 2) / 2) / l.n) * Math.PI * 2;
      const m = add(arm, geo, jade, 0, l.y, 0.06);
      m.rotation.x = l.tilt;
      bloom.add(arm);
    }
  });
  add(bloom, new T.SphereGeometry(0.13, 24, 16), gold, 0, 0.09);
  const bead = new T.SphereGeometry(0.03, full ? 14 : 8, full ? 10 : 6);
  for (let i = 0; i < 44; i++) {
    const a = i * 2.39996, r = 0.15 * Math.sqrt(i / 44);
    add(bloom, bead, gold, Math.cos(a) * r, 0.13 + Math.sqrt(Math.max(0, 0.026 - r * r)) * 0.8, Math.sin(a) * r);
  }
  g.add(bloom);

  const fallen = add(g, petal(0.62, 0.22, 0.1), jade, 0.5, 0.03, 0.55);
  fallen.rotation.set(0.04, 0.9, 0.12);
  return g;
}
