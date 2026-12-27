import * as T from '../../vendor/three.min.js';
import { add, disc, flatUV, hash, materials, merge, tube } from './kit.js';

// An early Buddhist text compares things that depend on each other to two sheaves of reeds.
// They stand only because they lean together. Take one away, and the other falls.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.12, 0.12, seg), 0.7), materials.mottled('#6d6152', '#453c35', size, { scale: 7, grain: 0.2, bump: 3, roughness: 0.95 }));

  const straw = materials.mottled('#c2a467', '#8f7a45', 256, { scale: 4, grain: 0.1, roughness: 0.6 });
  const plume = materials.mottled('#b39a86', '#75594f', 256, { scale: 4, grain: 0.25, roughness: 0.95 });
  const cord = materials.mottled('#7a4a2c', '#4d2d1e', 256, { scale: 8, roughness: 0.9 });
  const seed = new T.SphereGeometry(1, 5, 4).scale(0.0095, 0.052, 0.0095).translate(0, 0.035, 0).rotateX(0.45).toNonIndexed();
  const up = new T.Vector3(0, 1, 0), count = full ? 38 : 24;

  for (const side of [-1, 1]) {
    const stalks = [], tufts = [];
    // The middle line of a sheaf: feet apart, shoulders together.
    const middle = h => [side * (0.6 - h * 0.56), 0.1 + h * 1.12, side * (0.1 - h * 0.12)];
    const tie = 0.62;
    for (let i = 0; i < count; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / count);
      const spread = h => 0.085 + 0.16 * Math.abs(h - tie) ** 1.25;
      const top = 1.12 + hash(i, side, 1) * 0.2;
      const at = h => {
        const [x, y, z] = middle(h), k = spread(h) * r;
        return [x + Math.cos(a) * k, y - 0.02, z + Math.sin(a) * k];
      };
      stalks.push(tube([at(0), at(0.3), at(tie), at(0.9), at(top)], 0.013 + hash(i, side, 2) * 0.006, 18, 6));

      // A soft plume on the end of each reed
      const end = new T.Vector3(...at(top)), before = new T.Vector3(...at(top - 0.1));
      const way = end.clone().sub(before).normalize();
      const grains = full ? 24 : 16, length = 0.36 + hash(i, side, 3) * 0.12;
      const place = new T.Group();
      const lean = new T.Vector3(Math.cos(a), 0, Math.sin(a));
      for (let j = 0; j < grains; j++) {
        const t = j / (grains - 1), b = j * 2.4;
        const wide = 0.036 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12));
        const grain = seed.clone().rotateY(b).translate(Math.sin(b) * wide, 0, Math.cos(b) * wide);
        place.quaternion.setFromUnitVectors(up, way);
        place.position.copy(end).addScaledVector(way, t * length).addScaledVector(lean, t * t * 0.13);
        place.updateMatrix();
        tufts.push(grain.applyMatrix4(place.matrix));
      }
    }
    add(g, merge(stalks), straw);
    add(g, merge(tufts), plume);

    const tilt = new T.Vector3(...middle(tie + 0.1)).sub(new T.Vector3(...middle(tie - 0.1))).normalize();
    for (const k of [-0.03, -0.01, 0.01, 0.03]) {
      const ring = add(g, new T.TorusGeometry(0.098, 0.014, 8, 40).rotateX(Math.PI / 2), cord, ...middle(tie + k));
      ring.quaternion.setFromUnitVectors(up, tilt);
    }
  }
  return g;
}
