import * as T from '../../vendor/three.min.js';
import { add, disc, flatUV, materials, merge, tube, turned } from './kit.js';

// Kant looked for a rule that is the same for everyone.
// A plumb line hangs straight wherever you set it up, and whoever is holding it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.1, 0.12, seg)), materials.marble(size));

  // A brass ring with four marks, to show the point below the line
  const brass = materials.brass();
  add(g, new T.TorusGeometry(0.3, 0.012, 12, seg).rotateX(Math.PI / 2), brass, 0, 0.122);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    add(g, new T.BoxGeometry(0.2, 0.012, 0.014), brass, Math.cos(a) * 0.3, 0.123, Math.sin(a) * 0.3).rotation.y = -a;
  }

  // Three legs of oak that meet at the top
  const wood = materials.mottled('#a87547', '#7a5030', size, { scale: 4, grain: 0.12, bump: 1, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  wood.map.repeat.set(1, 5);
  const top = 1.86, foot = 0.86, up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + Math.PI / 2 + Math.PI + 0.42;
    const from = new T.Vector3(Math.cos(a) * foot, 0.12, Math.sin(a) * foot), to = new T.Vector3(Math.cos(a) * 0.075, top, Math.sin(a) * 0.075);
    const way = to.clone().sub(from), long = way.length();
    const lean = new T.Group().quaternion.setFromUnitVectors(up, way.clone().normalize());
    const leg = add(g, turned([[0.022, 0], [0.032, 0.12], [0.044, 0.7], [0.042, long - 0.2], [0.034, long]], 20, 40), wood, ...from.toArray());
    leg.quaternion.copy(lean);
    const shoe = add(g, turned([[0, 0], [0.024, 0.02], [0.036, 0.12], [0.036, 0.15], [0.03, 0.16]], 20, 20), brass, ...from.toArray());
    shoe.quaternion.copy(lean);
  }
  add(g, disc(0.15, 0.07, seg, 0.02), brass, 0, top - 0.03);
  add(g, new T.SphereGeometry(0.045, 24, 16), brass, 0, top + 0.07);

  // The line, and the weight that pulls it straight
  add(g, new T.CylinderGeometry(0.0085, 0.0085, 1.16, 8), new T.MeshStandardMaterial({ color: '#efe4cc', roughness: 0.9 }), 0, top - 0.6);
  add(g, merge([tube([[-0.035, 0, 0], [0, 0.05, 0], [0.035, 0, 0]], 0.009, 20, 8)]), brass, 0, 0.705);
  add(g, turned([[0, 0], [0.012, 0.03], [0.105, 0.27], [0.135, 0.38], [0.13, 0.44], [0.075, 0.485], [0.05, 0.5], [0.05, 0.53], [0.065, 0.55], [0.045, 0.58], [0, 0.585]], seg, 80), brass, 0, 0.14);
  return g;
}
