import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, hash, materials, merge, plane, texture, turned } from './kit.js';

// A signpost where the paths divide, and nothing is written on it.
// Nobody tells you where to go. You choose, and the choice is yours to answer for.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 96 : 48, wide = 1.14, high = 0.13;
  add(g, disc(wide, high, seg, 0.04), materials.mottled('#5d5145', '#3f372f', size, { scale: 7, bump: 2, roughness: 0.95 }));

  // Grass, with one path that comes in at the front and leaves in three directions
  const ways = [[0.1, 1.2], [-1.1, -0.35], [0.3, -1.2], [1.15, 0.15]];
  const edge = plane(1, { octaves: 3, reach: 14 }), soil = plane(3, { octaves: 3, reach: 26 });
  const path = (x, z) => {
    let near = 9;
    for (const [bx, bz] of ways) {
      const t = Math.min(1, Math.max(0, (x * bx + (z - 0.1) * (bz - 0.1)) / (bx * bx + (bz - 0.1) ** 2)));
      near = Math.min(near, Math.hypot(x - bx * t, z - 0.1 - (bz - 0.1) * t));
    }
    return near + (edge(x * 4 + 9, z * 4 + 9) - 0.45) * 0.14;
  };
  const ground = new T.CylinderGeometry(wide - 0.035, wide - 0.035, 0.004, seg);
  const { position: p, uv } = ground.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * wide) + 0.5, 0.5 - p.getZ(i) / (2 * wide));
  const map = texture(size, (u, v) => {
    const t = Math.min(1, Math.max(0, (path((u - 0.5) * 2 * wide, (v - 0.5) * 2 * wide) - 0.13) / 0.06));
    const n = 0.7 + soil(u * 26, v * 26) * 0.6;
    return [[176, 72], [148, 88], [112, 52]].map(([sand, grass]) => (sand + (grass - sand) * t) * n);
  }, { color: true });
  add(g, ground, new T.MeshStandardMaterial({ map, roughness: 1 }), 0, high + 0.002).castShadow = false;

  const blades = [], tufts = full ? 520 : 240;
  for (let i = 0; i < tufts; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / tufts) * (wide - 0.07), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (path(x, z) < 0.17) continue;
    for (let k = 0; k < 3; k++) {
      const h = 0.05 + hash(i, k, 1) * 0.075, turn = hash(i, k, 2) * 6.3;
      blades.push(new T.ConeGeometry(0.008, h, 3).translate(0, h / 2, 0).rotateX(0.35 * hash(i, k, 3)).rotateY(turn).translate(x + (hash(i, k, 4) - 0.5) * 0.05, high, z + (hash(i, k, 5) - 0.5) * 0.05));
    }
  }
  add(g, merge(blades), new T.MeshStandardMaterial({ color: '#6f8a45', roughness: 0.9 }));

  // The post and its empty boards
  const wood = (a, b) => { const m = materials.mottled(a, b, size, { scale: 4, grain: 0.14, bump: 1.6, roughness: 0.85 }); for (const t of [m.map, m.bumpMap]) t.repeat.set(1, 7); return m; };
  const at = new T.Group();
  at.position.set(-0.1, high, -0.17);
  const trunk = turned([[0.075, 0], [0.066, 0.3], [0.062, 1.2], [0.058, 1.68], [0.04, 1.74], [0, 1.77]], 24, 60);
  deform(trunk, v => { const k = 1 + (fbm(v.x * 9 + 3, v.y * 2, v.z * 9 + 3, 2) - 0.4) * 0.18; v.x *= k; v.z *= k; });
  const post = materials.mottled('#6a5340', '#47372c', size, { scale: 5, grain: 0.15, bump: 2, roughness: 0.9 });
  post.map.repeat.set(3, 0.5);
  add(at, trunk, post);

  const iron = new T.MeshStandardMaterial({ color: '#2a272c', metalness: 0.7, roughness: 0.5 });
  [[1.5, 0.32, 0.86, ['#b48a5a', '#8a6540']], [1.22, 2.75, 0.8, ['#a57c55', '#7b5a3d']], [0.95, -0.5, 0.72, ['#c09a69', '#94714a']], [0.69, 3.5, 0.6, ['#9c7a5a', '#725640']]].forEach(([y, turn, long, tone], i) => {
    const h = 0.095, s = new T.Shape(), back = -0.17;
    s.moveTo(back, -h); s.lineTo(long - 0.12, -h); s.lineTo(long, 0); s.lineTo(long - 0.12, h); s.lineTo(back, h); s.lineTo(back + 0.03, 0.02); s.lineTo(back, -h);
    const board = new T.Group();
    add(board, new T.ExtrudeGeometry(s, { depth: 0.026, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.007, bevelSegments: 2 }), wood(...tone), 0, 0, 0.062);
    for (const e of [-0.045, 0.045]) add(board, new T.SphereGeometry(0.013, 12, 8), iron, 0, e, 0.098);
    board.position.y = y;
    // A board that points left is seen from behind unless it is mirrored, so every board faces the front.
    const left = Math.cos(turn) < 0;
    board.scale.x = left ? -1 : 1;
    board.rotation.set(0, left ? turn - Math.PI : turn, (hash(i, 5, 1) - 0.5) * 0.09, 'YXZ');
    at.add(board);
  });
  const rock = materials.mottled('#8b8790', '#5f5b66', 128, { scale: 4, bump: 2, roughness: 0.9 });
  for (const [x, z, r] of [[0.13, 0.05, 0.075], [-0.13, 0.08, 0.06], [0.02, 0.14, 0.05]]) {
    add(at, deform(new T.SphereGeometry(r, 20, 14), v => { const k = 0.8 + fbm(v.x * 14 + x * 9 + 5, v.y * 14 + 5, v.z * 14 + 5, 2) * 0.5; v.set(v.x * k * 1.2, v.y * k * 0.8, v.z * k); }), rock, x, r * 0.4, z);
  }
  g.add(at);
  return g;
}
