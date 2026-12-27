import * as T from '../../vendor/three.min.js';
import { add, block, deform, disc, flatUV, hash, materials, merge, texture, turned } from './kit.js';

// Two chairs, one table and more than one book: thinking is something you do with a partner.
// Learning in pairs, by question and answer, is an old habit in Jewish study.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.18, 0.1, seg)), materials.mottled('#8f8396', '#6c6276', size, { scale: 5, bump: 0.8, roughness: 0.8 }));
  const floor = 0.1;

  const grain = (a, b, x, y) => {
    const m = materials.mottled(a, b, size, { scale: 4, grain: 0.08, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    m.map.repeat.set(x, y);
    return m;
  };
  const oak = grain('#9a6a3e', '#6b4427', 1, 7), walnut = grain('#6a4229', '#40271b', 6, 1);

  // The table
  const legs = [];
  for (const x of [-0.36, 0.36]) for (const z of [-0.3, 0.3]) {
    legs.push(turned([[0, 0], [0.026, 0], [0.034, 0.05], [0.026, 0.12], [0.045, 0.3], [0.03, 0.46], [0.045, 0.52], [0.045, 0.72], [0, 0.72]], 20, 50).translate(x, 0, z));
  }
  add(g, merge(legs), walnut, 0, floor);
  add(g, block(0.8, 0.08, 0.68, 0.008), walnut, 0, floor + 0.64);
  add(g, block(0.96, 0.05, 0.86, 0.018), oak, 0, floor + 0.72);
  const top = floor + 0.77;

  // Two chairs that face each other
  for (const side of [-1, 1]) {
    const chair = new T.Group(), sticks = [];
    const leg = (x, z, h, lean = 0) => {
      const s = new T.CylinderGeometry(0.02, 0.024, h, 12).translate(0, h / 2, 0);
      sticks.push(deform(s, v => { v.x += x + lean * Math.max(0, v.y - 0.42); v.z += z; }));
    };
    for (const z of [-0.17, 0.17]) { leg(-0.16, z, 0.44); leg(0.17, z, 1.08, 0.2); }
    for (const z of [-0.17, 0.17]) sticks.push(new T.CylinderGeometry(0.012, 0.012, 0.33, 8).rotateZ(Math.PI / 2).translate(0, 0.2, z));
    sticks.push(new T.CylinderGeometry(0.012, 0.012, 0.34, 8).rotateX(Math.PI / 2).translate(-0.16, 0.26, 0));
    for (const y of [0.62, 0.77, 0.93]) sticks.push(deform(block(0.018, 0.085, 0.33, 0.006), v => { v.x += 0.17 + 0.2 * (y - 0.4) + 0.02 - 0.7 * v.z * v.z; v.y += y; }));
    add(chair, merge(sticks), walnut);
    // A seat of woven rush
    const rush = materials.mottled('#c6a768', '#94783f', 256, { scale: 6, grain: 0.15, roughness: 0.85 });
    const weave = [];
    for (let i = 0; i < 17; i++) weave.push(new T.CapsuleGeometry(0.0125, 0.36, 4, 8).rotateX(Math.PI / 2).translate(-0.18 + i * 0.0225, 0.44 + 0.006 * hash(i, 1, 1), 0));
    add(chair, merge(weave), rush);
    chair.position.set(side * 0.74, floor, side * -0.02);
    chair.rotation.y = side > 0 ? 0.12 : Math.PI + 0.12;
    chair.scale.setScalar(1.12);
    g.add(chair);
  }

  // Books
  const lines = texture(full ? 256 : 128, (u, v) => {
    const row = Math.floor(v * 22), inRow = (v * 22) % 1, end = 0.88 - hash(row, 1, 3) * (row % 5 === 4 ? 0.45 : 0.06);
    const word = hash(row, Math.floor(u * 34), 2) > 0.16;
    const ink = v > 0.09 && v < 0.91 && u > 0.12 && u < end && inRow > 0.35 && inRow < 0.65 && word;
    return ink ? [138, 122, 108] : [238, 226, 202];
  }, { color: true });
  const page = new T.MeshStandardMaterial({ map: lines, roughness: 0.9 });
  const paper = new T.MeshStandardMaterial({ color: '#e4d7bb', roughness: 0.95 });
  const leather = c => new T.MeshPhysicalMaterial({ color: c, roughness: 0.55, clearcoat: 0.2 });

  const open = (cover, x, z, turn, s = 1) => {
    const b = new T.Group();
    add(b, block(0.5, 0.014, 0.34, 0.005), leather(cover));
    for (const side of [-1, 1]) {
      const rise = t => 0.034 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7 * (1 - t * 0.55) + 0.012 * (1 - t);
      const leaf = deform(new T.BoxGeometry(0.232, 0.02, 0.31, 24, 1, 1), v => {
        const t = side > 0 ? v.x / 0.232 + 0.5 : 0.5 - v.x / 0.232;
        v.y = v.y > 0 ? 0.03 + rise(t) : 0.012;
        v.x += side * 0.117;
      });
      add(b, leaf, [paper, paper, page, paper, paper, paper]);
    }
    b.position.set(x, top, z);
    b.rotation.y = turn;
    b.scale.setScalar(s);
    g.add(b);
  };
  open('#5b2430', -0.2, 0.13, -Math.PI / 2 + 0.14, 0.95);
  open('#24405a', 0.22, 0.05, Math.PI / 2 + 0.1, 0.95);

  let y = top;
  for (const [w, h, d, c, turn] of [[0.34, 0.075, 0.25, '#2f4a3a', 0.12], [0.31, 0.06, 0.23, '#7a3b22', -0.14], [0.27, 0.07, 0.2, '#3b2f56', 0.25]]) {
    const b = new T.Group(), skin = leather(c);
    add(b, block(w, 0.01, d, 0.004), skin);
    add(b, block(w, 0.01, d, 0.004), skin, 0, h - 0.01);
    add(b, block(w - 0.02, h - 0.018, d - 0.024, 0.002), paper, 0, 0.009, -0.004);
    add(b, block(w, h, 0.014, 0.005), skin, 0, 0, d / 2 - 0.007);
    b.position.set(0.02, y, -0.3);
    b.rotation.y = turn;
    g.add(b);
    y += h;
  }
  // Turned a little, so that both chairs and both books can be seen
  g.rotation.y = -0.32;
  const all = new T.Group();
  all.add(g);
  return all;
}
