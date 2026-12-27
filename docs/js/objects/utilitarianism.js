import * as T from '../../vendor/three.min.js';
import { add, block, materials, merge, turned } from './kit.js';

// Utilitarians add up what an action does for everyone.
// On this abacus every bead is the same size: each person counts as one, and nobody as more than one.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, sides = full ? 28 : 16;
  const wood = materials.mottled('#7a4a2c', '#4c2c1d', size, { scale: 4, grain: 0.08, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 });
  wood.map.repeat.set(5, 1);
  const wide = 1.62, high = 1.5, bar = 0.1, low = 0.16;

  const frame = [block(wide, bar, 0.13, 0.02).translate(0, low, 0), block(wide, bar, 0.13, 0.02).translate(0, low + high - bar, 0)];
  for (const s of [-1, 1]) {
    frame.push(block(bar, high - bar * 2 + 0.02, 0.115, 0.02).translate(s * (wide / 2 - bar / 2 - 0.02), low + bar - 0.01, 0));
    frame.push(block(0.13, 0.1, 0.72, 0.025).translate(s * (wide / 2 - bar / 2 - 0.02), 0, 0));
    frame.push(block(0.1, 0.1, 0.24, 0.02).translate(s * (wide / 2 - bar / 2 - 0.02), 0.08, 0));
  }
  add(g, merge(frame), wood);

  const brass = materials.brass();
  for (const s of [-1, 1]) for (const y of [low + bar / 2, low + high - bar / 2]) add(g, new T.SphereGeometry(0.024, 16, 12), brass, s * (wide / 2 - 0.07), y, 0.066);

  const glaze = { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 };
  const colours = [['#a8432f', '#83301f'], ['#d8a24a', '#b57f2f'], ['#e4d8c0', '#c9b998'], ['#3f7a70', '#2b5a54'], ['#4a5f9a', '#34457a'], ['#8a6cab', '#6a4f8b']]
    .map(([a, b]) => materials.mottled(a, b, 128, { scale: 3, ...glaze }));
  const bead = turned([[0.016, -0.05], [0.05, -0.05], [0.084, -0.028], [0.094, 0], [0.084, 0.028], [0.05, 0.05], [0.016, 0.05]], sides, 24).rotateZ(Math.PI / 2);
  const inside = wide / 2 - bar - 0.03, each = 0.104, moved = [3, 7, 5, 8, 4, 6], beads = 10;
  moved.forEach((left, row) => {
    const y = low + high - bar - 0.13 - row * 0.208;
    add(g, new T.CylinderGeometry(0.013, 0.013, inside * 2 + 0.05, 12).rotateZ(Math.PI / 2), brass, 0, y);
    const line = [];
    for (let i = 0; i < beads; i++) {
      const x = i < left ? -inside + each * (i + 0.5) : inside - each * (beads - i - 0.5);
      line.push(bead.clone().translate(x, y, 0));
    }
    add(g, merge(line), colours[row]);
  });
  const all = new T.Group();
  g.rotation.y = 0.36;
  all.add(g);
  return all;
}
