import * as T from '../../vendor/three.min.js';
import { add, disc, plane, texture, turned } from './kit.js';

// Rationalists wanted knowledge as solid as geometry. The drawing is the first proof in Euclid's Elements:
// two circles are enough to make a perfect triangle.
export default function (full) {
  const g = new T.Group();
  const seg = full ? 96 : 48, high = 0.13, wide = 1.12, span = 0.62;
  add(g, disc(wide, high, seg), new T.MeshPhysicalMaterial({ color: '#2b2f3a', roughness: 0.6, clearcoat: 0.2 }));

  const line = (d, w) => Math.max(0, 1 - Math.abs(d) / w);
  const side = (x, z, ax, az, bx, bz) => {
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
  };
  const h = span / 2, peak = -span * Math.sqrt(3) / 2;
  const cloud = plane(1, { octaves: 3, reach: 9 }), grain = plane(2, { octaves: 2, reach: 90 });
  const drawing = texture(full ? 1024 : 512, (u, v) => {
    const x = (u - 0.5) * 2 * wide, z = (v - 0.5) * 2 * wide;
    const circles = Math.max(line(Math.hypot(x + h, z) - span, 0.011), line(Math.hypot(x - h, z) - span, 0.011) * 0.75);
    const triangle = line(Math.min(side(x, z, -h, 0, h, 0), side(x, z, -h, 0, 0, peak), side(x, z, h, 0, 0, peak)), 0.017);
    const dust = cloud(u * 9, v * 9), chalk = 0.7 + 0.5 * grain(u * 90, v * 90);
    const base = [46, 50, 62].map(c => c * (0.75 + dust * 0.5));
    const white = Math.min(1, circles * chalk), gold = Math.min(1, triangle * chalk * 1.2);
    return base.map((c, i) => { const k = c + (226 - c) * white; return k + ([240, 190, 104][i] - k) * gold; });
  }, { color: true });
  // The texture is laid flat on the slate, seen from above
  const top = new T.CylinderGeometry(wide - 0.03, wide - 0.03, 0.002, seg);
  const { position: p, uv } = top.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * wide) + 0.5, 0.5 - p.getZ(i) / (2 * wide));
  add(g, top, new T.MeshStandardMaterial({ map: drawing, roughness: 0.85 }), 0, high + 0.001).castShadow = false;

  // The compass: its needle stands on the centre, and its chalk on the circle
  const steel = new T.MeshPhysicalMaterial({ color: '#cfd2dc', metalness: 0.9, roughness: 0.28 });
  const brass = new T.MeshPhysicalMaterial({ color: '#d9a552', metalness: 0.9, roughness: 0.3 });
  const chalk = new T.MeshStandardMaterial({ color: '#f1ece0', roughness: 0.95 });
  const angle = 0.72; // where on the circle the chalk is now
  const needle = new T.Vector3(-h, high, 0);
  const mark = new T.Vector3(-h + Math.cos(angle) * span, high, Math.sin(angle) * span);
  const hinge = needle.clone().lerp(mark, 0.5).add(new T.Vector3(0, 1.42, 0));
  const up = new T.Vector3(0, 1, 0);
  const long = hinge.distanceTo(needle);
  [needle, mark].forEach((foot, i) => {
    const leg = new T.Group();
    add(leg, turned([[0.02, 0.26], [0.034, 0.3], [0.03, 0.4], [0.036, 0.75], [0.044, long - 0.14], [0.03, long - 0.04]], 24, 50), steel);
    add(leg, turned([[0, 0.24], [0.034, 0.24], [0.046, 0.27], [0.046, 0.33], [0.034, 0.36], [0, 0.36]], 24, 40), brass);
    if (i) add(leg, turned([[0, 0], [0.012, 0.005], [0.024, 0.05], [0.024, 0.25], [0, 0.25]], 18, 30), chalk);
    else add(leg, new T.ConeGeometry(0.017, 0.26, 18).rotateX(Math.PI), steel, 0, 0.13);
    const screw = add(leg, new T.CylinderGeometry(0.02, 0.02, 0.13, 16).rotateX(Math.PI / 2), brass, 0, 0.3, 0);
    screw.rotation.y = -angle;
    leg.position.copy(foot);
    leg.quaternion.setFromUnitVectors(up, hinge.clone().sub(foot).normalize());
    g.add(leg);
  });
  const joint = new T.Group();
  add(joint, new T.CylinderGeometry(0.105, 0.105, 0.075, 40).rotateX(Math.PI / 2), brass);
  add(joint, new T.CylinderGeometry(0.05, 0.05, 0.11, 28).rotateX(Math.PI / 2), steel);
  add(joint, turned([[0, 0.08], [0.035, 0.09], [0.028, 0.13], [0.036, 0.15], [0.036, 0.3], [0.026, 0.32], [0, 0.32]], 24, 40), brass);
  joint.position.copy(hinge);
  joint.rotation.y = -angle;
  g.add(joint);
  return g;
}
