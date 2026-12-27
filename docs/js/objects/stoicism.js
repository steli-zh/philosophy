import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, materials } from './kit.js';

// Stoicism is named after the painted porch, or stoa, where it was first taught.
// Fortune wears the porch down. The brass sphere, what is up to you, stays whole.
export default function (full) {
  const g = new T.Group();
  const marble = materials.marble(full ? 512 : 256);
  const seg = full ? 96 : 48;
  add(g, flatUV(disc(1.12, 0.12, seg)), marble);
  add(g, flatUV(disc(0.98, 0.12, seg), 0.36), marble, 0, 0.12);

  const R = 0.76, H = 1.3, floor = 0.24;
  const column = (height, broken) => {
    const c = new T.Group();
    const flutes = 16;
    const shaft = new T.CylinderGeometry(0.105, 0.105, height, full ? 128 : 64, full ? 24 : 8, broken);
    deform(shaft, v => {
      const r = Math.hypot(v.x, v.z);
      if (r < 1e-4) return;
      const t = (v.y + height / 2) / H;
      const a = Math.atan2(v.z, v.x);
      const flute = 1 - 0.12 * Math.pow(Math.abs(Math.sin(a * flutes / 2)), 0.8);
      const k = flute * (1 - 0.16 * t * t);
      v.x *= k; v.z *= k;
      if (broken && t > 0.4) v.y += (fbm(v.x * 14 + 3, v.z * 14, 1, 3) - 0.62) * 0.5 * (v.y > height / 2 - 0.02 ? 1 : 0.2);
    });
    add(c, shaft, marble, 0, height / 2 + 0.06);
    add(c, disc(0.145, 0.06, 40, 0.02), marble);
    if (broken) {
      const cap = new T.SphereGeometry(0.09, 24, 12);
      deform(cap, v => { v.y = v.y * 0.3 + (fbm(v.x * 22 + 5, v.z * 22, 2, 3) - 0.5) * 0.12; });
      add(c, cap, marble, 0, height + 0.02);
    } else {
      add(c, disc(0.13, 0.05, 40, 0.02), marble, 0, height + 0.05);
      add(c, new T.BoxGeometry(0.29, 0.05, 0.29), marble, 0, height + 0.125);
    }
    return c;
  };

  const angles = [200, 235, 270, 305, 340]; // degrees, curving around the back
  angles.forEach((deg, i) => {
    const a = deg * Math.PI / 180;
    const c = column(i === 4 ? 0.62 : H, i === 4);
    c.position.set(Math.cos(a) * R, floor, Math.sin(a) * R);
    c.rotation.y = -a;
    g.add(c);
  });

  const beam = (r1, r2, from, to, h, y) => {
    const s = new T.Shape();
    const a = -to * Math.PI / 180, b = -from * Math.PI / 180;
    s.absarc(0, 0, r2, a, b, false);
    s.absarc(0, 0, r1, b, a, true);
    const geo = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: full ? 48 : 24 });
    geo.rotateX(-Math.PI / 2);
    add(g, geo, marble, 0, y);
  };
  beam(R - 0.13, R + 0.13, 190, 314, 0.13, floor + H + 0.165);
  beam(R - 0.17, R + 0.17, 188, 311, 0.06, floor + H + 0.32);

  add(g, new T.SphereGeometry(0.27, full ? 64 : 32, full ? 48 : 24), materials.brass(), 0, floor + 0.27, 0.16);
  return g;
}
