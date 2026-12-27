import * as T from '../../vendor/three.min.js';
import { add, disc, flatUV, hash, materials } from './kit.js';

// Jain thinkers say that everything has many sides, and that each of us sees only a few.
// This is one stone, but every side of it is different.
export default function (full) {
  const g = new T.Group();
  const size = full ? 384 : 192, seg = full ? 72 : 36;
  add(g, flatUV(disc(0.9, 0.12, seg)), materials.mottled('#d6cbb8', '#b9ab95', size, { roughness: 0.7 }));

  const polished = { roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 };
  const kind = (a, b, scale = 4) => materials.mottled(a, b, size, { scale, grain: 0.12, ...polished });
  const stones = [
    materials.marble(size),
    kind('#1d2f52', '#34507c', 5),
    kind('#7a3b28', '#5a2a22'),
    kind('#2f5a49', '#56806a', 5),
    materials.brass(),
    kind('#a67c3f', '#835a2a'),
    kind('#4d4754', '#35303c', 6),
    kind('#a87f78', '#c2a398'),
    kind('#5b4030', '#412c22', 8),
    kind('#54496f', '#776b92'),
    kind('#8c8579', '#a9a294', 6),
  ];

  // The faces of the stone: a direction and a distance from the centre
  const count = 21, faces = [{ n: new T.Vector3(0, -1, 0), d: 0.72 }];
  for (let i = 0; i < count; i++) {
    const y = 0.94 - (i / (count - 1)) * 1.66, a = i * 2.39996 + 0.4, r = Math.sqrt(1 - y * y);
    faces.push({ n: new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), d: 0.76 + (hash(i, 4, 1) - 0.5) * 0.06 });
  }
  const stone = new T.Group();
  faces.forEach((face, i) => {
    const across = new T.Vector3(0, 1, 0).cross(face.n);
    if (across.length() < 0.01) across.set(1, 0, 0);
    across.normalize();
    const along = face.n.clone().cross(across);
    // Start with a large square and cut away everything beyond the other faces.
    let edge = [[-3, -3], [3, -3], [3, 3], [-3, 3]];
    faces.forEach((other, j) => {
      if (i === j) return;
      const gap = 0.016;
      const beyond = ([x, y]) => face.n.clone().multiplyScalar(face.d).addScaledVector(across, x).addScaledVector(along, y).dot(other.n) - other.d
        + gap * Math.sqrt(1 - face.n.dot(other.n) ** 2);
      edge = edge.flatMap((p, k) => {
        const q = edge[(k + 1) % edge.length], a = beyond(p), b = beyond(q), t = a / (a - b);
        const cut = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        return a <= 0 ? (b <= 0 ? [p] : [p, cut]) : (b <= 0 ? [cut] : []);
      });
    });
    if (edge.length < 3) return;
    const shape = new T.Shape();
    edge.forEach(([x, y], k) => (k ? shape.lineTo(x, y) : shape.moveTo(x, y)));
    const slab = new T.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelOffset: -0.012, bevelThickness: 0.014, bevelSegments: 3 });
    const m = add(stone, slab, stones[(i * 3) % stones.length], ...face.n.clone().multiplyScalar(face.d - 0.044).toArray());
    m.up.copy(along);
    m.lookAt(m.position.clone().add(face.n));
  });
  add(stone, new T.IcosahedronGeometry(0.69, 3), new T.MeshStandardMaterial({ color: '#16131a', roughness: 0.9 }));
  stone.position.y = 0.12 + 0.72 * 1.12;
  stone.scale.setScalar(1.12);
  g.add(stone);
  return g;
}
