import * as T from '../../vendor/three.min.js';
import { add, disc, flatUV, hash, materials, merge, tube } from './kit.js';

// In poor light, a coil of rope can look like a snake. Nothing has to be removed, only seen clearly.
// Advaita teachers use this to explain how we mistake what we are.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.12, 0.12, seg), 0.6), materials.mottled('#6f6a78', '#4b4753', size, { scale: 6, bump: 2, roughness: 0.8 }));

  const thick = 0.092, points = [];
  const loops = 4, perLoop = 16;
  points.push([-1.0, 0.12 + thick, 0.3], [-0.88, 0.12 + thick, 0.5]);
  for (let i = 0; i <= loops * perLoop; i++) {
    const t = i / perLoop, a = 2.5 - t * Math.PI * 2;
    const r = 0.74 - t * 0.075 + (hash(i, 2, 5) - 0.5) * 0.014;
    points.push([Math.cos(a) * r, 0.12 + thick + t * thick * 1.72, Math.sin(a) * r * 0.94]);
  }
  // The free end lifts, bends and looks back
  points.push([-0.2, 0.92, 0.4], [0.04, 1.08, 0.36], [0.14, 1.3, 0.18], [0.02, 1.52, 0.08], [-0.16, 1.62, 0.2], [-0.27, 1.56, 0.42]);

  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  curve.arcLengthDivisions = 600;
  const steps = full ? 480 : 320, length = curve.getLength();
  const frames = curve.computeFrenetFrames(steps, false);
  const line = Array.from({ length: steps + 1 }, (_, i) => curve.getPointAt(i / steps));
  const strands = [0, 1, 2].map(n => tube(line.map((p, i) => {
    const a = (i / steps) * length * 13 + (n / 3) * Math.PI * 2;
    return p.clone().addScaledVector(frames.normals[i], Math.cos(a) * thick * 0.48).addScaledVector(frames.binormals[i], Math.sin(a) * thick * 0.48).toArray();
  }), thick * 0.56, full ? 900 : 600, full ? 8 : 6));
  const hemp = materials.mottled('#c39a5f', '#86623a', size, { scale: 5, grain: 0.3, bump: 2.4, roughness: 0.9 });
  hemp.map.repeat.set(90, 1);
  hemp.bumpMap.repeat.set(90, 1);
  add(g, merge(strands), hemp);

  // Frayed ends, and a cord that keeps the rope from coming undone
  const threads = [];
  for (const [at, out] of [[line[steps], line[steps].clone().sub(line[steps - 4]).normalize()], [line[0], line[0].clone().sub(line[4]).normalize()]]) {
    for (let i = 0; i < (full ? 46 : 26); i++) {
      const a = i * 2.4, r = Math.sqrt(hash(i, 1, 1)) * thick * 0.8, l = 0.1 + hash(i, 2, 1) * 0.09;
      const side = new T.Vector3(Math.cos(a), Math.sin(a), Math.cos(a + 1) * 0.6);
      const from = at.clone().addScaledVector(side, r).addScaledVector(out, -0.03);
      const mid = from.clone().addScaledVector(out, l * 0.6).addScaledVector(side, 0.012);
      const to = from.clone().addScaledVector(out, l).addScaledVector(side, 0.05);
      to.y = Math.max(to.y - 0.03, 0.13);
      threads.push(tube([from.toArray(), mid.toArray(), to.toArray()], 0.006, 5, 4));
    }
  }
  add(g, merge(threads), hemp);
  const cord = materials.mottled('#6b2f2a', '#47201f', 256, { scale: 8, roughness: 0.85 });
  for (const i of [12, 14, 16, 18, 20]) {
    const k = steps - Math.round((i * steps) / 620);
    const ring = add(g, new T.TorusGeometry(thick * 1.03, 0.014, 8, 32), cord, ...line[k].toArray());
    ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), frames.tangents[k]);
  }
  return g;
}
