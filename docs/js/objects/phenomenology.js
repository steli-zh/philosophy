import * as T from '../../vendor/three.min.js';
import { add, block, disc, flatUV, materials, tube, turned } from './kit.js';

// Look at a cup. You only ever see one side of it, and yet you meet a whole cup, warm and ready to be picked up.
// Phenomenologists start with ordinary moments like this one.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 96 : 48;
  const wood = materials.mottled('#8a5f41', '#64422d', size, { scale: 4, grain: 0.1, bump: 1, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 });
  add(g, flatUV(disc(1.16, 0.13, seg), 0.4), wood);

  const glaze = materials.mottled('#dfe6e4', '#c3d0d0', size, { scale: 5, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15, side: T.DoubleSide });
  const blue = new T.MeshPhysicalMaterial({ color: '#2f5673', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const set = new T.Group();
  // Saucer and cup, each drawn as one line that goes up the outside and back down the inside
  add(set, turned([[0, 0.02], [0.4, 0.02], [0.44, 0], [0.5, 0.025], [0.8, 0.13], [0.835, 0.15], [0.82, 0.165], [0.5, 0.07], [0.38, 0.055], [0, 0.055]], seg, 90), glaze);
  add(set, new T.TorusGeometry(0.822, 0.013, 10, seg).rotateX(Math.PI / 2), blue, 0, 0.157);
  add(set, turned([[0, 0.06], [0.27, 0.06], [0.29, 0.09], [0.3, 0.13], [0.45, 0.3], [0.54, 0.6], [0.565, 0.88], [0.575, 0.91], [0.555, 0.915], [0.535, 0.88], [0.51, 0.6], [0.41, 0.32], [0.24, 0.17], [0, 0.16]], seg, 120), glaze);
  add(set, new T.TorusGeometry(0.565, 0.014, 10, seg).rotateX(Math.PI / 2), blue, 0, 0.912);
  add(set, tube([[0.53, 0.76, 0], [0.7, 0.8, 0], [0.83, 0.68, 0], [0.8, 0.47, 0], [0.64, 0.34, 0], [0.47, 0.33, 0]], 0.043, 60, 16), glaze);

  // Coffee, with a pale ring of foam at the edge
  add(set, new T.CylinderGeometry(0.532, 0.532, 0.01, seg), new T.MeshPhysicalMaterial({ color: '#2b1409', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), 0, 0.795);
  add(set, new T.TorusGeometry(0.518, 0.014, 8, seg).rotateX(Math.PI / 2).scale(1, 0.5, 1), new T.MeshStandardMaterial({ color: '#b07a45', roughness: 0.8 }), 0, 0.802);

  // A spoon and a lump of sugar on the saucer
  const silver = new T.MeshPhysicalMaterial({ color: '#d9d6d2', metalness: 1, roughness: 0.2, side: T.DoubleSide });
  const spoon = new T.Group();
  add(spoon, new T.SphereGeometry(0.1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.35, 0.42, 0.92), silver);
  add(spoon, tube([[0.125, 0, 0], [0.24, 0.045, 0], [0.5, 0.075, 0], [0.74, 0.07, 0]], 0.0145, 40, 10), silver);
  add(spoon, new T.SphereGeometry(0.04, 20, 12).scale(1.5, 0.45, 0.9), silver, 0.76, 0.07);
  spoon.position.set(-0.4, 0.145, 0.555);
  spoon.rotation.y = 0.16;
  set.add(spoon);
  const sugar = materials.mottled('#fbf6ec', '#efe6d6', 128, { scale: 10, grain: 0.12, bump: 2, roughness: 0.95 });
  add(set, block(0.12, 0.12, 0.12, 0.012), sugar, -0.6, 0.1, 0.18).rotation.set(0, 0.5, -0.24);
  set.position.y = 0.13;
  set.rotation.y = 0.3;
  set.scale.setScalar(1.1);
  g.add(set);
  return g;
}
