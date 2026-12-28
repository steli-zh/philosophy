import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, hash, materials, merge, plane, smooth, texture } from './kit.js';

// Sisyphus has to push his rock up the hill, again and again. Camus imagined him happy.
// The path is worn from all those climbs, and flowers have come up beside it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36, wide = 1.12;
  add(g, flatUV(disc(wide, 0.12, seg)), materials.mottled('#6a5d50', '#4a4038', size, { scale: 6, bump: 2, roughness: 0.95 }));

  // The hill rises from the front left to a top at the back right.
  const peak = [0.34, -0.28];
  const height = (x, z) => {
    const r = Math.hypot(x, z) / wide, d = Math.hypot(x - peak[0], z - peak[1]);
    const rise = Math.exp(-d * d * 1.55) * 1.12;
    return rise * smooth(Math.min(1, Math.max(0, (1 - r) / 0.42))) + (fbm(x * 2.4 + 9, z * 2.4 + 9, 0, 4) - 0.45) * 0.13 * Math.min(1, (1 - r) * 5);
  };
  const way = [[-0.62, 0.78], [-0.3, 0.5], [0.12, 0.42], [0.34, 0.2], [0.14, 0.02], [0.02, -0.16], [0.2, -0.27], [0.34, -0.28]];
  const curve = new T.CatmullRomCurve3(way.map(([x, z]) => new T.Vector3(x, 0, z))).getPoints(90);
  const near = (x, z) => curve.reduce((n, p) => Math.min(n, Math.hypot(x - p.x, z - p.z)), 9);

  const soil = plane(3, { octaves: 3, reach: 24 }), edge = plane(1, { octaves: 3, reach: 12 });
  const map = texture(full ? 384 : 192, (u, v) => {
    const x = (u - 0.5) * 2 * wide, z = (v - 0.5) * 2 * wide;
    const t = Math.min(1, Math.max(0, (near(x, z) + (edge(u * 12, v * 12) - 0.45) * 0.08 - 0.055) / 0.04));
    const n = 0.72 + soil(u * 24, v * 24) * 0.58;
    return [[206, 118], [172, 128], [122, 62]].map(([sand, grass]) => (sand + (grass - sand) * t) * n);
  }, { color: true });
  const rings = full ? 90 : 48, around = full ? 144 : 72, hill = new T.LatheGeometry(Array.from({ length: rings + 1 }, (_, i) => new T.Vector2((wide - 0.02) * (1 - i / rings), 0)), around);
  deform(hill, v => { v.y = Math.max(0, height(v.x, v.z)); });
  const { position: p, uv } = hill.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * wide) + 0.5, 0.5 - p.getZ(i) / (2 * wide));
  add(g, hill, new T.MeshStandardMaterial({ map, roughness: 1 }), 0, 0.122);
  const ground = (x, z) => 0.122 + Math.max(0, height(x, z));

  // Grass and flowers, away from the path
  const blades = [], petals = [[], []], hearts = [], tufts = full ? 620 : 280;
  for (let i = 0; i < tufts; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / tufts) * (wide - 0.06), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const d = near(x, z);
    if (d < 0.1) continue;
    for (let k = 0; k < 3; k++) {
      const h = 0.035 + hash(i, k, 1) * 0.055, bx = x + (hash(i, k, 4) - 0.5) * 0.05, bz = z + (hash(i, k, 5) - 0.5) * 0.05;
      blades.push(new T.ConeGeometry(0.007, h, 3).translate(0, h / 2, 0).rotateX(0.4 * hash(i, k, 3)).rotateY(hash(i, k, 2) * 6.3).translate(bx, ground(bx, bz) - 0.004, bz));
    }
    if (d < 0.3 && z > -0.35 && hash(i, 3, 7) > 0.55) {
      const y = ground(x, z) + 0.085, kind = petals[i % 2];
      blades.push(new T.CylinderGeometry(0.004, 0.004, 0.09, 4).translate(x, y - 0.045, z));
      for (let k = 0; k < 5; k++) kind.push(new T.SphereGeometry(0.016, 8, 6).scale(1, 0.4, 0.75).translate(0.019, 0, 0).rotateY(k * Math.PI * 0.4).rotateX(0.35).translate(x, y, z));
      hearts.push(new T.SphereGeometry(0.01, 8, 6).translate(x, y + 0.006, z));
    }
  }
  add(g, merge(blades), new T.MeshStandardMaterial({ color: '#87934a', roughness: 0.9 }));
  add(g, merge(petals[0]), new T.MeshStandardMaterial({ color: '#e2583e', roughness: 0.7 }));
  add(g, merge(petals[1]), new T.MeshStandardMaterial({ color: '#f1e6d2', roughness: 0.7 }));
  add(g, merge(hearts), new T.MeshStandardMaterial({ color: '#e3b23c', roughness: 0.7 }));

  // The rock, partway up
  const big = 0.33, rock = deform(new T.SphereGeometry(big, full ? 80 : 40, full ? 60 : 30), v => {
    const n = v.clone().normalize();
    v.multiplyScalar(0.86 + (fbm(n.x * 1.7 + 6, n.y * 1.7 + 6, n.z * 1.7 + 6, 4)) * 0.32);
  });
  add(g, rock, materials.mottled('#b3aaa4', '#7f7880', size, { scale: 5, grain: 0.15, bump: 3, roughness: 0.9 }), 0.3, ground(0.3, 0.26) + big * 0.84, 0.26);
  return g;
}
