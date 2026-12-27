import * as T from '../../vendor/three.min.js';
import { add, disc, materials, tube, turned } from './kit.js';

// For every argument, Pyrrhonists looked for an equal one on the other side.
// The two weights couldn't be more different, and the scale stays level.
export default function (full) {
  const g = new T.Group();
  const seg = full ? 72 : 36;
  const brass = materials.brass();
  brass.side = T.DoubleSide;
  add(g, disc(0.62, 0.1, seg), materials.lacquer());
  add(g, turned([[0, 0.1], [0.3, 0.1], [0.32, 0.13], [0.2, 0.18], [0.07, 0.24], [0.045, 0.34], [0.075, 0.42], [0.04, 0.5], [0.032, 1], [0.03, 1.5], [0.065, 1.58], [0.03, 1.66], [0.03, 1.8], [0.07, 1.87], [0.04, 1.95], [0, 1.97]], seg, 120), brass);

  const reach = 0.78, beam = 1.74;
  for (const s of [-1, 1]) {
    add(g, tube([[0, beam, 0], [s * 0.2, beam + 0.05, 0], [s * 0.5, beam + 0.02, 0], [s * 0.7, beam - 0.05, 0], [s * reach, beam - 0.02, 0]], 0.026, 40, 12), brass);
    add(g, new T.SphereGeometry(0.042, 24, 16), brass, s * reach, beam - 0.02, 0);
    const pan = 0.74, r = 0.36;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (s > 0 ? Math.PI / 6 : Math.PI / 2);
      add(g, tube([[s * reach, beam - 0.05, 0], [s * reach + Math.cos(a) * r, pan + 0.07, Math.sin(a) * r]], 0.0075, 2, 6), brass);
    }
    add(g, turned([[0, 0], [0.16, 0.005], [0.3, 0.035], [0.375, 0.085], [0.37, 0.095], [0.295, 0.05], [0.16, 0.02], [0, 0.015]], seg), brass, s * reach, pan, 0);
  }

  const y = 0.755;
  add(g, new T.SphereGeometry(0.19, full ? 64 : 32, full ? 48 : 24), materials.marble(full ? 512 : 256), -reach, y + 0.19, 0);
  const cube = add(g, new T.BoxGeometry(0.29, 0.29, 0.29), new T.MeshPhysicalMaterial({ color: '#35303d', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }), reach, y + 0.155, 0);
  cube.rotation.y = 0.5;
  return g;
}
