import * as T from '../../vendor/three.min.js';
import { add, block, materials, texture, tube } from './kit.js';

// An astrolabe, a brass model of the sky that scholars used to tell the time and find the stars.
// Many philosophers of the Islamic world were also astronomers and doctors.
export default function (full) {
  const g = new T.Group();
  const size = full ? 1024 : 512, seg = full ? 128 : 64;
  const walnut = materials.mottled('#5b3a25', '#38221a', 256, { scale: 6, roughness: 0.45, clearcoat: 0.4 });
  walnut.map.repeat.set(1, 6);
  add(g, block(1.3, 0.12, 0.72, 0.03), walnut);
  add(g, block(0.62, 0.17, 0.3, 0.03), walnut, 0, 0.11);

  const brass = new T.MeshPhysicalMaterial({ color: '#e0b365', metalness: 0.82, roughness: 0.36 });
  const dark = new T.MeshPhysicalMaterial({ color: '#f0cc86', metalness: 0.8, roughness: 0.34 });
  const sky = new T.Group();
  const R = 0.8;

  // The engraved plate: circles of height above the horizon, and lines of direction
  const line = (d, w) => Math.max(0, 1 - Math.abs(d) / w);
  const engraved = texture(size, (u, v) => {
    const x = (u - 0.5) * 2, y = (v - 0.5) * 2, r = Math.hypot(x, y);
    let ink = 0;
    if (r < 0.8) {
      for (const c of [0.79, 0.56, 0.36]) ink = Math.max(ink, line(r - c, 0.006));
      ink = Math.max(ink, line(x, 0.005), line(y, 0.005));
      const horizon = Math.hypot(x, y + 0.34) - 0.74;
      ink = Math.max(ink, line(horizon, 0.009));
      if (horizon < 0) {
        for (let i = 1; i < 9; i++) ink = Math.max(ink, line(Math.hypot(x, y + 0.34 - i * 0.022) - (0.74 - i * 0.082), 0.005) * 0.9);
      } else {
        const a = Math.atan2(y - 0.1, x) / (Math.PI / 12);
        ink = Math.max(ink, line((a - Math.round(a)) * (Math.PI / 12) * r, 0.005) * 0.8);
      }
    } else {
      const a = (Math.atan2(y, x) / Math.PI) * 180, near = n => Math.abs(a - Math.round(a / n) * n) * (Math.PI / 180) * r;
      ink = Math.max(line(r - 0.83, 0.005), line(r - 0.9, 0.005), line(r - 0.975, 0.005));
      if (r > 0.9 && r < 0.975) ink = Math.max(ink, line(near(2), 0.005));
      if (r > 0.83 && r < 0.975) ink = Math.max(ink, line(near(10), 0.007));
    }
    const k = 1 - ink * 0.82;
    return [176 * k, 134 * k, 74 * k];
  }, { color: true });
  const face = new T.MeshPhysicalMaterial({ map: engraved, metalness: 0.6, roughness: 0.45 });

  add(sky, new T.CylinderGeometry(R, R, 0.07, seg).rotateX(Math.PI / 2), brass);
  const plate = add(sky, new T.CylinderGeometry(R - 0.004, R - 0.004, 0.004, seg).rotateY(Math.PI / 2).rotateX(Math.PI / 2), face, 0, 0, 0.036);
  plate.castShadow = false;
  for (const [r, w] of [[R - 0.006, 0.013], [R * 0.815, 0.009]]) add(sky, new T.TorusGeometry(r, w, 10, seg), brass, 0, 0, 0.038);

  // The star map that turns above the plate, cut out so that the plate shows through
  const map = new T.Group();
  const flat = (shape, depth = 0.012) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: full ? 64 : 32 });
  const ring = (r1, r2, from = 0, to = Math.PI * 2) => {
    const s = new T.Shape();
    s.absarc(0, 0, r2, from, to, false);
    s.absarc(0, 0, r1, to, from, true);
    return flat(s);
  };
  add(map, ring(0.575, 0.62, 0.0, Math.PI * 2 - 0.001), brass);
  add(map, ring(0.31, 0.36, 0.0, Math.PI * 2 - 0.001), brass, 0, 0.12, 0.002);
  const bar = new T.Shape();
  bar.moveTo(-0.6, -0.016); bar.lineTo(0.6, -0.016); bar.lineTo(0.6, 0.016); bar.lineTo(-0.6, 0.016);
  add(map, flat(bar), brass);
  add(map, flat(bar).rotateZ(Math.PI / 2), brass);
  // Pointers, each one ending at a star
  const pointer = new T.Shape();
  pointer.moveTo(-0.022, 0);
  pointer.bezierCurveTo(-0.06, 0.05, 0.02, 0.09, 0.05, 0.17);
  pointer.bezierCurveTo(0.055, 0.09, 0.05, 0.04, 0.022, 0);
  for (const [x, y, turn, s] of [[-0.55, 0.22, -1.2, 1], [0.55, 0.22, 1.1, -1], [-0.44, -0.4, -0.75, -1], [0.44, -0.4, 0.8, 1], [-0.18, -0.57, -0.1, 1], [0.2, -0.56, 0.15, -1], [-0.22, -0.14, 2.6, -1], [0.22, -0.14, -2.6, 1]]) {
    const m = add(map, flat(pointer), brass, x, y, 0);
    m.rotation.z = turn;
    if (s < 0) { m.rotation.y = Math.PI; m.rotation.z = -turn; m.position.z = 0.012; }
    add(map, new T.SphereGeometry(0.014, 12, 8), brass, x * 0.97, y * 0.97, 0.014);
  }
  map.position.z = 0.05;
  map.rotation.z = 0.35;
  sky.add(map);

  // The rule and the pin
  const rule = new T.Shape();
  rule.moveTo(-0.74, 0); rule.lineTo(-0.66, 0.03); rule.lineTo(-0.08, 0.03); rule.absarc(0, 0, 0.075, Math.PI * 0.87, Math.PI * 0.13, true);
  rule.lineTo(0.66, 0.03); rule.lineTo(0.74, 0); rule.lineTo(0.08, -0.004); rule.absarc(0, 0, 0.075, 0, -Math.PI, true); rule.lineTo(-0.08, -0.004);
  const r = add(sky, flat(rule, 0.014), dark, 0, 0, 0.074);
  r.rotation.z = -0.62;
  add(sky, new T.SphereGeometry(0.04, 24, 16).scale(1, 1, 0.7), brass, 0, 0, 0.1);

  // The throne at the top, with a ring to hang it by
  const throne = new T.Shape();
  throne.moveTo(-0.3, 0.72);
  throne.bezierCurveTo(-0.24, 0.86, -0.17, 0.82, -0.14, 0.9);
  throne.bezierCurveTo(-0.1, 0.99, -0.05, 0.95, 0, 1.03);
  throne.bezierCurveTo(0.05, 0.95, 0.1, 0.99, 0.14, 0.9);
  throne.bezierCurveTo(0.17, 0.82, 0.24, 0.86, 0.3, 0.72);
  const hole = new T.Shape();
  hole.absarc(0, 0.885, 0.032, 0, Math.PI * 2, true);
  throne.holes.push(hole);
  add(sky, flat(throne, 0.04), brass, 0, 0, -0.02);
  add(sky, new T.TorusGeometry(0.04, 0.012, 10, 32).rotateY(Math.PI / 2), brass, 0, 1.045, 0);
  add(sky, new T.TorusGeometry(0.085, 0.014, 12, 48), brass, 0, 1.14, 0.0);

  sky.position.set(0, 0.24 + R, 0);
  sky.rotation.x = -0.1;
  sky.scale.setScalar(0.97);
  const stand = new T.Group();
  stand.add(sky);
  add(stand, tube([[-0.24, 0.26, -0.08], [-0.2, 0.7, -0.2], [-0.12, 0.98, -0.17]], 0.018, 24, 8), dark);
  add(stand, tube([[0.24, 0.26, -0.08], [0.2, 0.7, -0.2], [0.12, 0.98, -0.17]], 0.018, 24, 8), dark);
  g.add(stand);
  g.children.forEach(c => { c.rotation.y = 0.28; });
  return g;
}
