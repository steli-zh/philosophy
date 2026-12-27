import * as T from '../../vendor/three.min.js';
import { add, disc, flatUV, hash, materials, texture } from './kit.js';

// A person is a person through other people. In a woven basket, too,
// no strand is strong alone: each one is held by the others.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 120 : 64;
  add(g, flatUV(disc(1.12, 0.12, seg)), materials.mottled('#8a5a45', '#643f34', size, { scale: 6, grain: 0.15, bump: 1.5, roughness: 0.92 }));

  const straw = [205, 165, 104], brown = [96, 50, 36], wine = [140, 48, 42], dark = [44, 32, 34];
  // Coils of grass, wrapped and stitched together. `pattern` picks a colour from the turn (0 to 1) and the row.
  const woven = (outline, rows, stitches, pattern) => {
    const curve = new T.CatmullRomCurve3(outline.map(([r, y]) => new T.Vector3(r, y, 0)), false, 'catmullrom', 0.4);
    const points = [], per = full ? 8 : 5;
    for (let i = 0; i <= rows * per; i++) {
      const t = i / (rows * per), c = curve.getPointAt(t), way = curve.getTangentAt(t);
      const round = 0.017 * Math.abs(Math.sin(t * rows * Math.PI)) ** 0.6;
      points.push(new T.Vector2(Math.max(0, c.x + way.y * round), c.y - way.x * round));
    }
    const paint = shade => (u, v) => {
      const along = (1 - v) * rows, row = Math.min(rows - 1, Math.floor(along)), n = Math.floor(u * stitches + (row % 2) / 2);
      const s = Math.abs(((u * stitches + (row % 2) / 2) % 1) - 0.5) * 2;
      const light = (0.62 + 0.38 * Math.sqrt(1 - s ** 4)) * (0.86 + hash(n, row, 1) * 0.24);
      return shade ? pattern((n / stitches) % 1, row).map(c => c * light) : [light * 230, light * 230, light * 230];
    };
    const px = full ? 1024 : 512;
    return [new T.LatheGeometry(points, seg), new T.MeshStandardMaterial({ map: texture(px, paint(true), { color: true }), bumpMap: texture(px, paint(false)), bumpScale: 1.5, roughness: 0.82, side: T.DoubleSide })];
  };
  // Zigzags that meet and part, like people do
  const zig = (u, count) => Math.abs(((u * count) % 1) - 0.5) * 2;

  const basket = new T.Group();
  add(basket, ...woven([[0, 0.01], [0.3, 0.01], [0.36, 0.04], [0.58, 0.3], [0.68, 0.6], [0.62, 0.88], [0.46, 1.08], [0.4, 1.14]], 34, 132, (u, row) => {
    if (row < 11 || row > 31) return row === 10 || row === 32 ? brown : straw;
    const d = row - 21, z = zig(u, 11) * 9;
    if (Math.abs(Math.abs(d) - z) < 1.15) return dark;
    if (Math.abs(d) < z - 2.6) return wine;
    if (Math.abs(d) > z + 2.4 && Math.abs(d) < 9) return brown;
    return straw;
  }));
  add(basket, ...woven([[0.45, 1.13], [0.43, 1.18], [0.32, 1.27], [0.16, 1.34], [0.07, 1.37], [0.06, 1.42], [0.1, 1.47], [0.07, 1.53], [0, 1.55]], 19, 88, (u, row) => {
    if (row < 1) return brown;
    if (row > 12) return row > 15 ? wine : dark;
    return row - 2 < zig(u, 11) * 7 && row > 1 ? wine : straw;
  }));
  basket.position.set(-0.2, 0.12, -0.16);
  g.add(basket);

  const bowl = new T.Group();
  add(bowl, ...woven([[0, 0.012], [0.12, 0.012], [0.2, 0.05], [0.31, 0.18], [0.345, 0.27]], 13, 72, (u, row) => {
    if (row === 12) return dark;
    const z = zig(u, 9) * 5;
    return row > 4 && Math.abs(row - 4 - z) < 1.3 ? wine : row > 4 && row - 4 < z ? brown : straw;
  }));
  bowl.position.set(0.62, 0.12, 0.46);
  g.add(bowl);
  return g;
}
