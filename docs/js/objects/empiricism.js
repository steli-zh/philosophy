import * as T from '../../vendor/three.min.js';
import { add, block, deform, disc, materials, tube, turned } from './kit.js';

// If you want to know, go and look. A microscope from the age of the empiricists, with a leaf to study.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  const brass = new T.MeshPhysicalMaterial({ color: '#d5a04e', metalness: 0.92, roughness: 0.28, side: T.DoubleSide });
  const leather = materials.mottled('#20483f', '#153029', size, { scale: 12, grain: 0.2, bump: 2, roughness: 0.55, clearcoat: 0.25 });
  const wood = materials.mottled('#6b3f28', '#42261b', size, { scale: 5, roughness: 0.4, clearcoat: 0.5 });
  wood.map.repeat.set(1, 5);

  add(g, block(1.3, 0.15, 1.05, 0.035), wood);
  add(g, turned([[0, 0.15], [0.3, 0.15], [0.32, 0.17], [0.24, 0.21], [0.09, 0.25], [0.055, 0.32], [0.07, 0.4], [0.05, 0.46], [0.05, 0.56], [0, 0.56]], seg, 80), brass, -0.3);

  // Everything above the joint leans back together
  const top = new T.Group();
  top.position.set(-0.3, 0.6, 0);
  top.rotation.z = 0.24;
  add(top, new T.CylinderGeometry(0.09, 0.09, 0.14, 32).rotateX(Math.PI / 2), brass);
  for (const s of [-1, 1]) add(top, new T.CylinderGeometry(0.055, 0.065, 0.05, 28).rotateX(Math.PI / 2), brass, 0, 0, s * 0.1);
  add(top, block(0.08, 1.02, 0.08, 0.014), brass, 0, -0.16);
  const axis = 0.36; // how far the tube stands from the pillar

  // The stage, the leaf and the mirror that sends light up through it
  add(top, block(0.2, 0.03, 0.09, 0.008), brass, 0.1, 0.03);
  const plate = new T.Shape();
  plate.absarc(0, 0, 0.25, 0, Math.PI * 2, false);
  const hole = new T.Shape();
  hole.absarc(0, 0, 0.07, 0, Math.PI * 2, true);
  plate.holes.push(hole);
  add(top, new T.ExtrudeGeometry(plate, { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 40 }).rotateX(-Math.PI / 2), brass, axis, 0.045);
  const glass = new T.MeshPhysicalMaterial({ color: '#dfeaf2', roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1 });
  add(top, block(0.16, 0.012, 0.44, 0.004), glass, axis, 0.074);
  const leaf = deform(new T.PlaneGeometry(1, 1, 10, 30), v => {
    const t = v.y + 0.5, w = 0.075 * Math.sin(Math.PI * t ** 0.8);
    v.set(v.x * 2 * w, 0.012 * Math.sin(t * 5) + Math.abs(v.x) * 0.03, t * 0.36 - 0.08);
  });
  add(top, leaf, materials.mottled('#8fb552', '#5c8636', 128, { roughness: 0.5, emissive: '#22360d', emissiveIntensity: 0.6, side: T.DoubleSide }), axis, 0.095);
  const mirror = new T.Group();
  add(mirror, new T.TorusGeometry(0.13, 0.016, 12, 48), brass);
  add(mirror, new T.CylinderGeometry(0.128, 0.128, 0.012, 48).rotateX(Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#c9d3e0', metalness: 0.35, roughness: 0.12, clearcoat: 1 }));
  mirror.position.set(axis - 0.02, -0.17, 0);
  mirror.rotation.set(-0.85, 0.35, 0);
  top.add(mirror);
  add(top, tube([[0.02, -0.13, 0], [0.12, -0.16, 0], [axis - 0.14, -0.17, 0]], 0.014, 12, 8), brass);

  // The tube
  const y = 0.2;
  add(top, turned([[0, y - 0.03], [0.028, y - 0.03], [0.034, y], [0.034, y + 0.05], [0.06, y + 0.08], [0.06, y + 0.14], [0.085, y + 0.17], [0.13, y + 0.22], [0.135, y + 0.26]], seg, 70), brass, axis);
  add(top, new T.CylinderGeometry(0.127, 0.127, 0.5, seg), leather, axis, y + 0.5);
  for (const h of [0.26, 0.5, 0.74]) add(top, new T.TorusGeometry(0.128, 0.015, 12, seg).rotateX(Math.PI / 2), brass, axis, y + h);
  add(top, turned([[0.13, y + 0.74], [0.11, y + 0.78], [0.096, y + 0.8], [0.096, y + 0.98], [0.12, y + 1.0], [0.125, y + 1.04], [0.09, y + 1.08], [0.05, y + 1.09], [0.045, y + 1.06], [0, y + 1.055]], seg, 80), brass, axis);
  add(top, block(axis - 0.06, 0.07, 0.07, 0.012), brass, axis / 2 - 0.05, y + 0.46);
  add(top, block(axis - 0.06, 0.07, 0.07, 0.012), brass, axis / 2 - 0.05, y + 0.6);
  for (const s of [-1, 1]) add(top, new T.CylinderGeometry(0.06, 0.06, 0.03, 28).rotateX(Math.PI / 2), brass, 0, y + 0.53, s * 0.075);
  g.add(top);

  // A glass dish and a pebble, waiting for their turn
  add(g, disc(0.13, 0.045, 40, 0.015), glass, 0.42, 0.15, 0.32);
  add(g, new T.SphereGeometry(0.06, 24, 16).scale(1.2, 0.7, 0.9), materials.mottled('#a9563f', '#6e3a35', 128, { roughness: 0.5 }), 0.42, 0.21, 0.32);

  const all = new T.Group();
  g.rotation.y = -0.42;
  g.position.x = -0.03;
  g.scale.setScalar(1.08);
  all.add(g);
  return all;
}
