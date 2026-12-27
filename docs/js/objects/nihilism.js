import * as T from '../../vendor/three.min.js';
import { add, block, disc, flatUV, materials, merge } from './kit.js';

// Nihilists say that life comes without a picture already painted in it.
// This frame is empty, and you can still look through it and see the room, the light and each other.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.06, 0.12, seg)), materials.mottled('#8c7f8f', '#6c6172', size, { scale: 5, bump: 1.2, roughness: 0.85 }));

  const wood = materials.mottled('#8b5e3b', '#63402a', size, { scale: 4, grain: 0.12, bump: 1, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const easel = new T.Group();
  const beam = (from, to, w, d) => {
    const a = new T.Vector3(...from), way = new T.Vector3(...to).sub(a);
    const m = add(easel, block(w, way.length(), d, 0.01), wood, ...from);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), way.normalize());
  };
  beam([-0.6, 0, 0.3], [-0.09, 1.98, -0.17], 0.065, 0.045);
  beam([0.6, 0, 0.3], [0.09, 1.98, -0.17], 0.065, 0.045);
  beam([0, 0, -0.72], [0, 1.93, -0.21], 0.06, 0.045);
  add(easel, block(1.16, 0.05, 0.15, 0.01), wood, 0, 0.44, 0.27);
  add(easel, block(1.16, 0.045, 0.03, 0.01), wood, 0, 0.48, 0.335);
  add(easel, block(0.36, 0.06, 0.05, 0.01), wood, 0, 1.76, -0.115);
  const brass = materials.brass();
  add(easel, new T.CylinderGeometry(0.032, 0.032, 0.44, 20).rotateZ(Math.PI / 2), brass, 0, 1.9, -0.16);

  // The frame: four mitred sides, made of steps from the outer edge to the opening
  const gold = new T.MeshPhysicalMaterial({ color: '#e0b25c', metalness: 0.85, roughness: 0.42, side: T.DoubleSide });
  const w = 0.56, h = 0.62;
  const steps = [[0, 0], [0, 0.07], [0.02, 0.092], [0.045, 0.092], [0.06, 0.07], [0.085, 0.062], [0.115, 0.068], [0.14, 0.05], [0.15, 0.03], [0.162, 0.036], [0.176, 0.03], [0.176, 0]];
  const sides = [];
  const corner = (inset, i) => [[-w + inset, -h + inset], [w - inset, -h + inset], [w - inset, h - inset], [-w + inset, h - inset]][i % 4];
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < steps.length; k++) {
      const [a, za] = steps[k], [b, zb] = steps[(k + 1) % steps.length];
      const p = [[...corner(a, i), za], [...corner(a, i + 1), za], [...corner(b, i + 1), zb], [...corner(b, i), zb]];
      const side = new T.BufferGeometry();
      side.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 1, 2, 0, 2, 3].flatMap(j => p[j])), 3));
      side.setAttribute('uv', new T.BufferAttribute(new Float32Array(12), 2));
      side.computeVertexNormals();
      sides.push(side);
    }
  }
  const frame = new T.Group();
  add(frame, merge(sides), gold);
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    add(frame, new T.SphereGeometry(0.05, 24, 16), gold, x * (w - 0.062), y * (h - 0.062), 0.07).scale.z = 0.7;
  }
  frame.position.set(0, 0.49 + h * 0.973, 0.12);
  frame.rotation.x = -0.23;
  easel.add(frame);
  easel.position.y = 0.12;
  easel.rotation.y = 0.32;
  g.add(easel);
  return g;
}
