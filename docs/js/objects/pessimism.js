import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, hash, materials, merge } from './kit.js';

// Schopenhauer told of porcupines on a cold day. Too far apart they freeze, and too close they prick each other.
// So they look for the distance at which they can keep one another warm.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(1.18, 0.12, seg)), materials.mottled('#4a4553', '#35313d', size, { scale: 5, bump: 1.5, roughness: 0.9 }));
  const snow = new T.MeshPhysicalMaterial({ color: '#aeb9cd', roughness: 0.85 });
  add(g, deform(new T.SphereGeometry(1.12, full ? 96 : 48, full ? 48 : 24, 0, Math.PI * 2, 0, Math.PI / 2), v => {
    const r = Math.min(1, Math.hypot(v.x, v.z) / 1.12);
    v.y = (1 - r ** 6) * (0.05 + fbm(v.x * 1.6 + 7, v.z * 1.6 + 7, 0, 3) * 0.13);
  }), snow, 0, 0.115);

  const fur = materials.mottled('#5a4436', '#3a2b24', 128, { scale: 8, grain: 0.3, bump: 2, roughness: 0.95 });
  const face = materials.mottled('#8a6c55', '#6d5341', 128, { scale: 6, grain: 0.25, bump: 1.5, roughness: 0.95 });
  const dark = new T.MeshPhysicalMaterial({ color: '#120e0e', roughness: 0.2, clearcoat: 1 });
  const quill = new T.MeshStandardMaterial({ color: '#e9dcc3', roughness: 0.55 });
  const base = new T.MeshStandardMaterial({ color: '#4b382d', roughness: 0.7 });
  const up = new T.Vector3(0, 1, 0);

  // Each one looks along +x
  const porcupine = seed => {
    const one = new T.Group();
    add(one, deform(new T.SphereGeometry(0.4, full ? 48 : 28, full ? 36 : 20), v => {
      const front = Math.max(0, v.x / 0.4);
      v.set(v.x * 1.12, v.y * (0.9 - front * 0.22), v.z * (0.86 - front * 0.2));
    }), fur, 0, 0.38);
    add(one, deform(new T.SphereGeometry(0.2, 32, 24), v => {
      const nose = Math.max(0, v.x / 0.2);
      v.set(v.x * (1 + nose * 0.55), v.y * (1 - nose * 0.42) - nose * 0.035, v.z * (1 - nose * 0.4));
    }), face, 0.44, 0.35);
    add(one, new T.SphereGeometry(0.036, 20, 14), dark, 0.745, 0.325);
    for (const s of [-1, 1]) {
      add(one, new T.SphereGeometry(0.026, 20, 14), dark, 0.57, 0.415, s * 0.115);
      const ear = add(one, new T.SphereGeometry(0.055, 20, 14), face, 0.4, 0.5, s * 0.15);
      ear.scale.set(0.5, 1, 0.9);
      for (const x of [-0.2, 0.24]) add(one, new T.SphereGeometry(0.085, 20, 14), fur, x, 0.075, s * 0.17).scale.set(1.2, 1, 0.9);
    }
    // Quills grow from the back and lean away from the head. Each has a dark root and a pale tip.
    const tips = [], roots = [], count = full ? 620 : 330;
    for (let i = 0; i < count; i++) {
      const y = 1 - (i + 0.5) / count * 1.35, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
      const n = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (n.x > 0.56 || (n.x > 0.25 && n.y < 0.15)) continue;
      const long = (0.2 + hash(i, seed, 1) * 0.12) * (1 - Math.max(0, n.x) * 0.55);
      const way = new T.Vector3(n.x * 0.8 - 0.5, n.y + 0.14, n.z).add(new T.Vector3(hash(i, seed, 2) - 0.5, hash(i, seed, 3) - 0.5, hash(i, seed, 4) - 0.5).multiplyScalar(0.28)).normalize();
      const turn = new T.Group().quaternion.setFromUnitVectors(up, way);
      const at = new T.Vector3(n.x * 0.43, 0.4 + n.y * 0.345, n.z * 0.335);
      roots.push(new T.CylinderGeometry(0.0085, 0.01, long * 0.5, 5, 1, true).translate(0, long * 0.25, 0).applyQuaternion(turn).translate(at.x, at.y, at.z));
      tips.push(new T.ConeGeometry(0.0085, long * 0.5, 5, 1, true).translate(0, long * 0.75, 0).applyQuaternion(turn).translate(at.x, at.y, at.z));
    }
    add(one, merge(roots), base);
    add(one, merge(tips), quill);
    return one;
  };
  const left = porcupine(3), right = porcupine(8);
  left.position.set(-0.6, 0.18, 0.2);
  left.rotation.y = -0.42;
  left.scale.setScalar(1);
  right.position.set(0.66, 0.18, -0.1);
  right.rotation.y = Math.PI + 0.62;
  right.scale.setScalar(0.8);
  g.add(left, right);
  return g;
}
