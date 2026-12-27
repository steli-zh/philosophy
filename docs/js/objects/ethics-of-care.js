import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, hash, materials, merge, tube, turned } from './kit.js';

// Care is small work, done again and again: noticing that the soil is dry, and bringing water.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  const wood = materials.mottled('#a98360', '#86623f', size, { scale: 4, grain: 0.1, bump: 1, roughness: 0.7 });
  add(g, flatUV(disc(1.18, 0.12, seg), 0.4), wood);

  // The pot
  const pot = new T.Group();
  const clay = materials.mottled('#c0693f', '#9c4f2e', size, { scale: 5, grain: 0.1, bump: 1.4, roughness: 0.85, side: T.DoubleSide });
  add(pot, turned([[0, 0], [0.25, 0], [0.265, 0.02], [0.35, 0.44], [0.355, 0.45], [0.4, 0.455], [0.41, 0.47], [0.415, 0.6], [0.4, 0.62], [0.37, 0.615], [0.36, 0.5]], seg, 120), clay);
  add(pot, deform(new T.CylinderGeometry(0.365, 0.33, 0.08, seg, 1).translate(0, 0, 0), v => { if (v.y > 0) v.y += (fbm(v.x * 9 + 5, v.z * 9 + 5, 0, 2) - 0.4) * 0.04; }), materials.mottled('#3b2a20', '#261a14', 128, { scale: 10, grain: 0.5, bump: 4, roughness: 1 }), 0, 0.52);

  // The young plant: a stem, with leaves that get smaller towards the top
  const green = materials.mottled('#5f9a45', '#3f7536', 128, { scale: 4, roughness: 0.55, clearcoat: 0.2, side: T.DoubleSide });
  const stem = new T.CatmullRomCurve3([[0, 0.52, 0], [0.02, 0.75, 0.01], [-0.02, 1.0, 0], [0.02, 1.24, 0.02], [0.01, 1.4, 0.03]].map(p => new T.Vector3(...p)));
  add(pot, new T.TubeGeometry(stem, 40, 0.017, 10), new T.MeshStandardMaterial({ color: '#6c9448', roughness: 0.7 }));
  const leaf = (long, wide) => deform(new T.PlaneGeometry(long, 1, 24, 10).rotateX(-Math.PI / 2).translate(long / 2, 0, 0), v => {
    const t = v.x / long, half = wide * Math.sin(Math.PI * Math.min(1, t ** 0.75)) * (1 - t * 0.25);
    v.z *= half * 2;
    v.y = 0.2 * long * Math.sin(t * Math.PI * 0.9) - t * t * long * 0.28 + Math.abs(v.z) * 0.42;
  });
  const leaves = [];
  for (let i = 0; i < 9; i++) {
    const t = 0.24 + i * 0.092, at = stem.getPoint(Math.min(1, t)), long = 0.44 - i * 0.032;
    leaves.push(leaf(long, long * 0.3).rotateZ(0.32 + i * 0.075).rotateY(i * 2.39996 + 0.5 + hash(i, 2, 2) * 0.3).translate(at.x, at.y, at.z));
  }
  add(pot, merge(leaves), green);
  pot.position.set(0.42, 0.12, -0.16);
  g.add(pot);

  // The watering can, with its spout towards the plant
  const can = new T.Group();
  const enamel = new T.MeshPhysicalMaterial({ color: '#4f7f97', roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2, side: T.DoubleSide });
  const brass = materials.brass();
  add(can, turned([[0, 0], [0.29, 0], [0.305, 0.02], [0.3, 0.2], [0.275, 0.44], [0.26, 0.47], [0.2, 0.52], [0.15, 0.54], [0.155, 0.6], [0.14, 0.6], [0.13, 0.54]], seg, 90), enamel);
  for (const [r, y] of [[0.306, 0.03], [0.268, 0.462]]) add(can, new T.TorusGeometry(r, 0.012, 10, seg).rotateX(Math.PI / 2), brass, 0, y);
  add(can, tube([[0.25, 0.12, 0], [0.42, 0.2, 0], [0.55, 0.42, 0], [0.7, 0.64, 0]], 0.037, 40, 16), enamel);
  const rose = add(can, turned([[0.036, 0], [0.05, 0.03], [0.1, 0.1], [0.1, 0.115], [0, 0.13]], 32, 40), brass, 0.68, 0.61, 0);
  rose.rotation.z = -0.75;
  add(can, tube([[-0.27, 0.12, 0], [-0.46, 0.2, 0], [-0.5, 0.45, 0], [-0.36, 0.66, 0], [-0.12, 0.72, 0], [0.1, 0.64, 0], [0.16, 0.54, 0]], 0.025, 60, 14), enamel);
  can.position.set(-0.52, 0.12, 0.36);
  can.rotation.y = 0.22;
  can.scale.setScalar(0.98);
  g.add(can);

  // A few drops that missed
  const water = new T.MeshPhysicalMaterial({ color: '#c9dfe6', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 });
  for (const [x, z, r] of [[0.16, 0.58, 0.04], [0.3, 0.66, 0.026], [0.24, 0.47, 0.02], [0.44, 0.56, 0.03]]) add(g, new T.SphereGeometry(r, 20, 14).scale(1, 0.4, 1), water, x, 0.125, z);
  return g;
}
