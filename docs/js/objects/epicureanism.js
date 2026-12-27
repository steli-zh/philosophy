import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, materials, turned } from './kit.js';

// Epicurus was content with bread and water, shared with friends in a garden.
// The loaf is scored in eight, as Roman bakers did, so that it can be passed around.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;

  add(g, flatUV(disc(1.12, 0.14, seg)), materials.mottled('#b8ab98', '#8f8577', size, { bump: 1.2, roughness: 0.85 }));
  const top = 0.14;

  const terracotta = materials.mottled('#a9603f', '#7d4029', size, { scale: 5, grain: 0.1, roughness: 0.72, side: T.DoubleSide });
  const jug = new T.Group();
  add(jug, turned([[0, 0], [0.2, 0], [0.24, 0.03], [0.36, 0.3], [0.37, 0.5], [0.25, 0.78], [0.14, 0.95], [0.135, 1.08], [0.2, 1.2], [0.185, 1.2], [0.115, 1.08], [0.11, 0.95]], seg), terracotta);
  add(jug, new T.TubeGeometry(new T.CatmullRomCurve3([[0.13, 1.1], [0.3, 1.16], [0.44, 1], [0.44, 0.78], [0.31, 0.62]].map(([x, y]) => new T.Vector3(x, y, 0))), 40, 0.038, 12), terracotta);
  for (const y of [0.56, 0.6]) add(jug, new T.TorusGeometry(y === 0.56 ? 0.357 : 0.347, 0.008, 8, seg).rotateX(Math.PI / 2), terracotta, 0, y);
  jug.position.set(-0.4, top, -0.3);
  jug.rotation.y = 0.5;
  g.add(jug);

  const water = new T.MeshPhysicalMaterial({ color: '#27454a', roughness: 0.06, clearcoat: 1 });
  for (const [x, z] of [[-0.52, 0.52], [0.62, -0.42]]) {
    const cup = new T.Group();
    add(cup, turned([[0, 0], [0.1, 0], [0.11, 0.02], [0.18, 0.12], [0.2, 0.27], [0.185, 0.27], [0.165, 0.13], [0, 0.05]], seg), terracotta);
    add(cup, new T.CylinderGeometry(0.18, 0.18, 0.004, 40), water, 0, 0.22);
    cup.position.set(x, top, z);
    g.add(cup);
  }

  const crust = materials.mottled('#7d441b', '#b97b3c', size, { scale: 4, grain: 0.14, bump: 1.4, roughness: 0.82 });
  const loaf = new T.SphereGeometry(0.46, full ? 160 : 80, full ? 80 : 40);
  deform(loaf, v => {
    const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z) / 0.46;
    const score = Math.exp(-(((Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5)) / 0.06) ** 2));
    const n = fbm(v.x * 7 + 4, v.y * 7, v.z * 7, 3) - 0.45;
    const waist = Math.exp(-(((v.y - 0.02) / 0.035) ** 2)) * 0.035;
    const k = 1 + n * 0.09 - waist;
    v.x *= k; v.z *= k;
    v.y = v.y > 0 ? v.y * 0.6 * (1 + n * 0.15) - score * 0.055 * Math.min(1, r * 3) : Math.max(v.y * 0.5, -0.12);
  });
  add(g, loaf, crust, 0.34, top + 0.12, 0.34);

  const fig = materials.mottled('#3b2340', '#6b3f55', 256, { scale: 4, roughness: 0.5, clearcoat: 0.2 });
  [[-0.08, 0.72, 0.4], [-0.2, 0.6, 2.2], [0.86, 0.02, 1.2]].forEach(([x, z, turn]) => {
    const f = add(g, turned([[0, 0], [0.07, 0.01], [0.095, 0.07], [0.065, 0.14], [0.02, 0.19], [0.014, 0.225], [0, 0.23]], 28, 30), fig, x, top + 0.04, z);
    f.rotation.set(0.9, turn, 0, 'YXZ');
  });
  return g;
}
