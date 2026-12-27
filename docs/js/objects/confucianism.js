import * as T from '../../vendor/three.min.js';
import { add, disc, hash, materials, tube, turned } from './kit.js';

// Books in early China were written on bamboo strips tied together with cord.
// The students of Confucius kept his sayings alive this way. The strips here are still blank.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256;
  add(g, disc(1.12, 0.1, full ? 96 : 48), materials.lacquer());

  // The path of the scroll, seen from above: rolled on the left, opening to the right.
  const path = [];
  const roll = { x: -0.62, z: -0.1 };
  for (let a = 0; a <= Math.PI * 5.5; a += 0.12) {
    const r = 0.07 + a * 0.0145;
    path.push(new T.Vector3(roll.x + Math.cos(a) * r, 0, roll.z + Math.sin(a) * r));
  }
  for (const [x, z] of [[-0.36, -0.42], [-0.12, -0.38], [0.14, -0.2], [0.4, -0.14], [0.66, -0.26], [0.9, -0.5]]) path.push(new T.Vector3(x, 0, z));
  const curve = new T.CatmullRomCurve3(path);
  const height = 1.36, width = 0.088;
  const count = Math.floor(curve.getLength() / (width + 0.008));

  const tones = ['#c9a566', '#bb9455', '#d4b478'].map((c, i) => {
    const m = materials.mottled(c, '#9c7740', size, { scale: 3, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    m.map.repeat.set(0.6, 0.12);
    m.map.offset.set(i * 0.3, 0);
    return m;
  });
  const strip = new T.CapsuleGeometry(width / 2, height, 3, full ? 12 : 8).scale(1, 1, 0.3);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const p = curve.getPointAt(u), d = curve.getTangentAt(u);
    const m = add(g, strip, tones[Math.floor(hash(i, 2, 5) * 3)], p.x, 0.1 + height / 2 + 0.035 + hash(i, 1, 1) * 0.012, p.z);
    m.rotation.y = -Math.atan2(d.z, d.x);
  }

  const cord = new T.MeshStandardMaterial({ color: '#7a2f2a', roughness: 0.8 });
  for (const y of [0.42, 0.8, 1.18]) {
    for (const s of [-1, 1]) {
      const pts = [];
      const n = count * 2;
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = curve.getPointAt(u), d = curve.getTangentAt(u);
        const out = s * (i % 2 ? 0.019 : 0.008); // dips between the strips
        pts.push([p.x - d.z * out, y, p.z + d.x * out]);
      }
      add(g, tube(pts, 0.009, n * 2, 6), cord);
    }
  }

  // Ink stone and brush
  const stone = new T.MeshPhysicalMaterial({ color: '#26232b', roughness: 0.55, clearcoat: 0.3 });
  add(g, turned([[0, 0], [0.2, 0], [0.215, 0.02], [0.215, 0.08], [0.2, 0.09], [0.18, 0.065], [0, 0.055]], 56), stone, 0.02, 0.1, 0.56);
  add(g, new T.CylinderGeometry(0.15, 0.15, 0.004, 40), new T.MeshPhysicalMaterial({ color: '#050407', roughness: 0.05, clearcoat: 1 }), 0.02, 0.166, 0.56);
  const brush = new T.Group();
  add(brush, new T.CylinderGeometry(0.02, 0.022, 0.66, 16), tones[1], 0, 0.5, 0);
  add(brush, turned([[0, 0], [0.012, 0.05], [0.03, 0.12], [0.026, 0.18], [0, 0.19]], 20, 30), new T.MeshStandardMaterial({ color: '#1c181d', roughness: 0.7 }));
  brush.position.set(0.16, 0.2, 0.57);
  brush.rotation.set(0, -0.35, -1.52, 'YXZ');
  g.add(brush);
  return g;
}
