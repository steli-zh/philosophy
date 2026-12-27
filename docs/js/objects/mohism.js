import * as T from '../../vendor/three.min.js';
import { add, block, disc, flatUV, hash, materials, merge } from './kit.js';

// Mohists spoke against wars of conquest, and travelled to help towns under attack hold their walls.
// This wall is there to protect whoever lives behind it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.18, 0.12, seg)), materials.mottled('#8b7a5e', '#6b5b45', size, { scale: 6, grain: 0.1, bump: 2, roughness: 0.95 }));

  const earth = materials.mottled('#c7a67a', '#a78558', size, { scale: 6, grain: 0.14, bump: 2.6, roughness: 0.95 });
  const pale = materials.mottled('#d6bb92', '#b99a6e', size, { scale: 6, grain: 0.14, bump: 2.2, roughness: 0.95 });
  const wood = materials.mottled('#7b3f2a', '#57291d', size, { scale: 4, grain: 0.1, roughness: 0.6 });
  const tile = materials.mottled('#4c5358', '#33383d', 128, { scale: 5, roughness: 0.6, clearcoat: 0.2 });

  // The wall is wider at the foot. Layers of pressed earth show as fine lines.
  const wall = new T.Group(), high = 0.86, layers = 18;
  const depth = t => 0.62 - t * 0.14;
  const gate = 0.17;
  for (let i = 0; i < layers; i++) {
    const y = i * high / layers, d = depth(i / layers), half = 0.98 - i * 0.004, open = y < 0.36 ? gate : y < 0.5 ? Math.sqrt(Math.max(0, gate ** 2 - (y + high / layers / 2 - 0.36) ** 2)) : 0;
    const h = high / layers - 0.001;
    if (open > 0.03) for (const s of [-1, 1]) add(wall, block(half - open, h, d + hash(i, s, 1) * 0.012, 0.005), i % 3 ? earth : pale, s * (half + open) / 2, y);
    else add(wall, block(half * 2, h, d + hash(i, 4, 1) * 0.012, 0.005), i % 3 ? earth : pale, 0, y);
  }
  // The gate stands open
  for (const s of [-1, 1]) {
    const door = add(wall, block(0.16, 0.47, 0.03, 0.006).translate(-s * 0.08, 0, 0), wood, s * 0.175, 0, 0.32);
    door.rotation.y = s * 2;
    for (const y of [0.12, 0.24, 0.36]) add(door, new T.SphereGeometry(0.012, 10, 8), materials.brass(), -s * 0.08, y, -0.018);
  }
  // Battlements at the front, and a low edge at the back
  const teeth = [];
  for (let i = 0; i < 11; i++) if (i !== 5) teeth.push(block(0.1, 0.12, 0.07, 0.01).translate(-0.86 + i * 0.172, high, 0.2));
  add(wall, merge(teeth), pale);
  add(wall, block(1.8, 0.05, 0.05, 0.01), pale, 0, high, -0.2);

  // A watchtower of wood with a tiled roof
  const tower = new T.Group();
  add(tower, block(0.8, 0.05, 0.42, 0.01), wood);
  const posts = [];
  for (const x of [-0.33, -0.11, 0.11, 0.33]) for (const z of [-0.16, 0.16]) posts.push(new T.CylinderGeometry(0.02, 0.022, 0.4, 14).translate(x, 0.24, z));
  for (const z of [-0.16, 0.16]) for (const y of [0.17, 0.4]) posts.push(block(0.7, 0.026, 0.022, 0.004).translate(0, y, z));
  for (const x of [-0.33, 0.33]) for (const y of [0.17, 0.4]) posts.push(block(0.022, 0.026, 0.32, 0.004).translate(x, y, 0));
  for (let i = 0; i < 12; i++) for (const z of [-0.16, 0.16]) posts.push(new T.CylinderGeometry(0.007, 0.007, 0.13, 6).translate(-0.3 + i * 0.0545, 0.11, z));
  add(tower, merge(posts), wood);

  // Four slopes that meet in a ridge, and curve up a little at the corners
  const n = full ? 26 : 16, long = 0.56, wide = 0.36, ridge = 0.24, rise = 0.27, slopes = [];
  const point = (side, u, t) => { // u goes along the edge from -1 to 1, t from the ridge to the eaves
    const lift = 0.055 * Math.abs(u) ** 5 * t * t, y = rise * Math.max(0, 1 - t) ** 1.35 + lift;
    return side < 2 ? [u * (ridge + (long - ridge) * t), y, (side ? -1 : 1) * wide * t] : [(side === 2 ? 1 : -1) * (ridge + (long - ridge) * t), y, u * wide * t];
  };
  for (let side = 0; side < 4; side++) {
    const at = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => point(side, a / n * 2 - 1, b / 8));
      for (const k of [0, 1, 2, 0, 2, 3]) at.push(...q[k]);
    }
    const slope = new T.BufferGeometry();
    slope.setAttribute('position', new T.BufferAttribute(new Float32Array(at), 3));
    slope.setAttribute('uv', new T.BufferAttribute(new Float32Array(at.length / 3 * 2), 2));
    slope.computeVertexNormals();
    slopes.push(slope);
    // Rows of round tiles running down the slope
    const rows = side < 2 ? 15 : 9;
    for (let i = 0; i <= rows; i++) {
      const u = i / rows * 2 - 1;
      slopes.push(new T.TubeGeometry(new T.CatmullRomCurve3([0, 0.35, 0.7, 1.02].map(t => new T.Vector3(...point(side, u, t)))), 10, 0.0125, 6));
    }
  }
  const roof = tile.clone();
  roof.side = T.DoubleSide;
  add(tower, merge(slopes), roof, 0, 0.45);
  add(tower, block(ridge * 2 + 0.06, 0.05, 0.05, 0.014), tile, 0, 0.45 + rise - 0.012);
  tower.position.y = high;
  wall.add(tower);

  wall.position.y = 0.12;
  wall.rotation.y = 0.42;
  g.add(wall);
  return g;
}
