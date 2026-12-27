import * as T from '../../vendor/three.min.js';
import { add, block, disc, flatUV, hash, materials } from './kit.js';

// Medieval scholars built an argument stone by stone, with objections pushing from both sides.
// Like this arch, it holds because every stone answers the one next to it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.12, 0.12, seg)), materials.mottled('#7d7686', '#5a5464', size, { scale: 5, bump: 1.5, roughness: 0.85 }));

  const stones = [['#c9b797', '#a48f70'], ['#bda988', '#957f63'], ['#d3c4a6', '#b09c7e']]
    .map(([a, b]) => materials.mottled(a, b, size, { scale: 6, grain: 0.18, bump: 2.4, roughness: 0.9 }));
  const key = materials.mottled('#d09a4a', '#a8702f', size, { scale: 5, grain: 0.1, bump: 1.2, roughness: 0.55, clearcoat: 0.3 });
  const depth = 0.42, inner = 0.5, outer = 0.84, foot = 0.12, rise = 0.66;

  // The two piers
  for (const side of [-1, 1]) {
    add(g, block(0.48, 0.1, depth + 0.12, 0.018), stones[1], side * 0.67, foot);
    for (let i = 0; i < 2; i++) {
      const m = add(g, block(0.34 + hash(i, side, 1) * 0.014, 0.2, depth + hash(i, side, 2) * 0.02, 0.014), stones[(i * 2 + (side > 0 ? 1 : 0)) % 3], side * 0.67, foot + 0.1 + i * 0.204);
      m.rotation.y = (hash(i, side, 3) - 0.5) * 0.03;
    }
    add(g, block(0.42, 0.075, depth + 0.07, 0.016), stones[2], side * 0.67, foot + 0.51);
  }

  // The arch, with the keystone in the middle
  const count = 9, step = Math.PI / count, joint = 0.012;
  for (let i = 0; i < count; i++) {
    const middle = i === 4, r2 = middle ? outer + 0.09 : outer, r1 = middle ? inner - 0.035 : inner;
    const from = i * step + joint, to = (i + 1) * step - joint;
    const s = new T.Shape();
    s.absarc(0, 0, r2 - 0.014, from, to, false);
    s.absarc(0, 0, r1 + 0.014, to, from, true);
    const d = depth + (middle ? 0.08 : hash(i, 7, 1) * 0.02);
    const wedge = new T.ExtrudeGeometry(s, { depth: d - 0.028, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 10 });
    add(g, wedge, middle ? key : stones[(i * 2) % 3], 0, foot + rise - 0.07, -d / 2 + 0.014);
  }
  const all = new T.Group();
  g.rotation.y = 0.42;
  g.scale.setScalar(1.06);
  all.add(g);
  return all;
}
