import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, materials, plane, texture, tube, turned } from './kit.js';

// Charvakas said that joy is worth having even though some trouble always comes along with it.
// Nobody refuses a ripe mango because there is a stone inside.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.14, 0.12, seg)), materials.mottled('#6b4a5e', '#4e3546', size, { scale: 5, bump: 1.2, roughness: 0.85 }));
  const brass = new T.MeshPhysicalMaterial({ color: '#d3a75c', metalness: 0.6, roughness: 0.5 });
  add(g, turned([[0, 0.02], [0.5, 0.02], [0.55, 0], [0.62, 0.02], [0.93, 0.1], [0.98, 0.13], [0.985, 0.15], [0.96, 0.15], [0.6, 0.065], [0, 0.06]], full ? 96 : 48, 80), brass, 0, 0.12);

  // A leaf under the fruit
  const green = materials.mottled('#4f8a3f', '#356a33', 128, { scale: 4, roughness: 0.5, clearcoat: 0.3, side: T.DoubleSide });
  const leaf = (long, wide, bend) => deform(new T.PlaneGeometry(long, 1, 40, 12).rotateX(-Math.PI / 2), v => {
    const t = v.x / long + 0.5;
    v.z *= wide * 2 * Math.sin(Math.PI * t ** 0.8);
    v.y = Math.abs(v.z) * 0.25 + bend * (t - 0.5) ** 2 + Math.sin(v.x * 34) * 0.004;
  });
  for (const [x, z, turn] of [[-0.42, 0.28, 0.5], [0.5, 0.3, -0.55], [0.1, -0.5, 1.5]]) add(g, leaf(0.95, 0.16, 0.3), green, x, 0.2, z).rotation.y = turn;

  // Ripe skin goes from green at the stalk through yellow to red on the sunny side.
  const spots = plane(4, { wrap: 6 });
  const skin = new T.MeshPhysicalMaterial({
    map: texture(size, (u, v) => {
      const n = spots(u * 6, v * 6), sun = Math.min(1, Math.max(0, 0.5 + 0.55 * Math.cos((u - 0.3) * Math.PI * 2) + (n - 0.5) * 0.9)), top = Math.max(0, 1 - v * 3.4 + (n - 0.5));
      const c = [236 - sun * 22, 168 - sun * 98, 48 - sun * 4];
      return [c[0] + (138 - c[0]) * top, c[1] + (150 - c[1]) * top, c[2] + (56 - c[2]) * top].map(k => k * (0.92 + n * 0.16));
    }, { color: true }),
    roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3,
  });
  const shape = v => {
    const y = v.y / 0.4;
    v.x = v.x * (0.86 + 0.1 * y) + 0.1 * (1 - y * y) * 0.4 - (y < -0.5 ? (y + 0.5) * 0.09 : 0);
    v.z *= 0.8 + 0.06 * y;
    v.y *= 1.12;
  };
  const stalk = new T.MeshStandardMaterial({ color: '#5a4327', roughness: 0.9 });
  const mango = (x, y, z, turn, scale = 1) => {
    const one = new T.Group();
    add(one, deform(new T.SphereGeometry(0.4, full ? 64 : 36, full ? 48 : 28), shape), skin);
    add(one, tube([[0.0, 0.43, 0], [0.01, 0.5, 0], [0.05, 0.56, 0.01]], 0.018, 12, 8), stalk);
    one.position.set(x, y, z);
    one.rotation.set(...turn);
    one.scale.setScalar(scale);
    g.add(one);
  };
  mango(-0.34, 0.55, -0.26, [0.15, 0.6, 0.42], 0.98);
  mango(0.38, 0.54, -0.3, [0.1, 2.4, -0.5], 0.94);
  mango(0.02, 0.96, -0.26, [-0.25, 1.2, 1.25], 0.86);

  // One half, open, with the stone still in it
  const half = new T.Group();
  const inside = deform(new T.SphereGeometry(0.4, full ? 64 : 36, full ? 48 : 28), shape);
  deform(inside, v => { if (v.z > 0) v.z = 0; });
  add(half, inside, skin);
  const juicy = materials.mottled('#f5a623', '#ee8f16', 128, { scale: 6, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const face = deform(new T.SphereGeometry(0.4, full ? 64 : 36, full ? 48 : 28), shape);
  deform(face, v => { v.x *= 0.955; v.y *= 0.965; v.z = v.z > 0 ? v.z * 0.05 + 0.004 : 0; });
  add(half, face, juicy);
  const pit = materials.mottled('#e8cd97', '#c49d5f', 128, { scale: 8, grain: 0.3, bump: 3, roughness: 0.8 });
  add(half, deform(new T.SphereGeometry(0.22, 40, 30), v => { const k = 1 + (fbm(v.x * 30 + 9, v.y * 5 + 9, v.z * 30 + 9, 2) - 0.4) * 0.12; v.set(v.x * 0.78 * k + 0.03, v.y * 1.28, v.z * 0.42 * k); }), pit, 0, 0, 0.02);
  half.position.set(0.02, 0.4, 0.42);
  half.rotation.set(-0.72, 0, 1.15);
  half.scale.setScalar(0.98);
  g.add(half);
  return g;
}
