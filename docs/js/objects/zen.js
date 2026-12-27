import * as T from '../../vendor/three.min.js';
import { add, deform, fbm, materials, mix, noise, smooth } from './kit.js';

// Zen: a dry garden. Nothing in it but stone, gravel and the attention of whoever raked it.
export default function (full) {
  const g = new T.Group();
  const seg = full ? 128 : 64;
  const tray = new T.LatheGeometry(
    [[0, 0], [1.14, 0], [1.2, 0.03], [1.22, 0.2], [1.2, 0.225], [1.165, 0.225], [1.15, 0.2], [1.15, 0.1], [0, 0.1]]
      .map(p => new T.Vector2(...p)), seg);
  add(g, tray, materials.lacquer());

  const stones = [
    { x: -0.2, z: -0.18, r: 0.42, s: [0.8, 1.75, 0.68], seed: 4, lean: 0.07 },
    { x: 0.42, z: 0.12, r: 0.3, s: [1.2, 0.72, 0.9], seed: 11, lean: 0 },
    { x: -0.52, z: 0.36, r: 0.16, s: [1.25, 0.72, 1], seed: 23, lean: 0 },
  ];

  const rings = full ? 200 : 90, spokes = full ? 256 : 128;
  const pos = [], uv = [], index = [];
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j <= spokes; j++) {
      const r = (i / rings) * 1.15, a = (j / spokes) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      let d = Infinity;
      for (const s of stones) d = Math.min(d, Math.hypot((x - s.x) / s.s[0], (z - s.z) / s.s[2]) - s.r);
      const around = Math.cos(d * 78), straight = Math.cos(z * 78);
      const t = smooth(Math.min(1, Math.max(0, (d - 0.27) / 0.05)));
      const edge = smooth(Math.min(1, (1.15 - r) / 0.06));
      pos.push(x, 0.165 + 0.019 * mix(around, straight, t) * edge, z);
      uv.push(x, z);
      if (i < rings && j < spokes) {
        const p = i * (spokes + 1) + j, q = p + spokes + 1;
        index.push(p, p + 1, q, q, p + 1, q + 1);
      }
    }
  }
  const bed = new T.BufferGeometry();
  bed.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  bed.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
  bed.setIndex(index);
  bed.computeVertexNormals();
  add(g, bed, materials.sand(full ? 512 : 256));

  const rock = materials.riverStone(full ? 512 : 256);
  for (const s of stones) {
    const geo = new T.SphereGeometry(s.r, full ? 96 : 40, full ? 72 : 30);
    deform(geo, v => {
      const n = v.clone().normalize();
      const big = noise(n.x * 1.5 + s.seed, n.y * 1.5, n.z * 1.5 + s.seed) - 0.5;
      const small = fbm(n.x * 4 + s.seed, n.y * 4, n.z * 4, 4) - 0.47;
      v.multiplyScalar(1 + big * 0.55 + small * 0.2);
      v.set(v.x * s.s[0], v.y * s.s[1], v.z * s.s[2]);
    });
    const m = add(g, geo, rock, s.x, 0.14 + s.r * s.s[1] * 0.62, s.z);
    m.rotation.z = s.lean;
  }
  return g;
}
