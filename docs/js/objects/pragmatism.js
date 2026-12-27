import * as T from '../../vendor/three.min.js';
import { add, block, disc, flatUV, materials, merge, turned } from './kit.js';

// Pragmatists treat ideas as tools: pick one up, try it, and keep what works.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36, floor = 0.11;
  add(g, flatUV(disc(1.14, floor, seg)), materials.mottled('#6f7480', '#4f535f', size, { scale: 5, bump: 1, roughness: 0.8 }));
  const wood = (a, b, x = 5, y = 1) => { const m = materials.mottled(a, b, size, { scale: 4, grain: 0.12, roughness: 0.6, clearcoat: 0.15 }); m.map.repeat.set(x, y); return m; };
  const pine = wood('#b98d57', '#8d6438', 1, 6), ash = wood('#c9a066', '#a0763f', 4, 1);
  const steel = new T.MeshPhysicalMaterial({ color: '#b9bec9', metalness: 0.9, roughness: 0.32 });
  const iron = new T.MeshPhysicalMaterial({ color: '#5b5f6b', metalness: 0.85, roughness: 0.42 });

  // The box
  const box = new T.Group(), long = 1.5, deep = 0.62, wall = 0.045;
  add(box, block(long, wall, deep, 0.008), pine);
  for (const s of [-1, 1]) {
    add(box, block(long, 0.36, wall, 0.008), pine, 0, 0, s * (deep / 2 - wall / 2));
    const end = new T.Shape(), d = deep / 2 + 0.012;
    end.moveTo(-d, 0); end.lineTo(d, 0); end.lineTo(d, 0.38);
    end.bezierCurveTo(d, 0.55, 0.1, 0.6, 0.09, 0.86);
    end.bezierCurveTo(0.08, 0.95, -0.08, 0.95, -0.09, 0.86);
    end.bezierCurveTo(-0.1, 0.6, -d, 0.55, -d, 0.38);
    end.lineTo(-d, 0);
    add(box, new T.ExtrudeGeometry(end, { depth: 0.036, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 2, curveSegments: 20 }).rotateY(Math.PI / 2), pine, s * (long / 2) - 0.018, 0, 0);
    for (const x of [-1, 1]) for (const y of [0.09, 0.27]) add(box, new T.SphereGeometry(0.014, 12, 8), iron, x * (long / 2), y, s * (deep / 2 + 0.008));
  }
  add(box, new T.CylinderGeometry(0.034, 0.034, long + 0.12, 24).rotateZ(Math.PI / 2), ash, 0, 0.82);

  const hammer = () => {
    const h = new T.Group();
    add(h, turned([[0, 0], [0.036, 0.005], [0.042, 0.06], [0.032, 0.3], [0.024, 0.55], [0.028, 0.86], [0, 0.87]], 24, 50).scale(1, 1, 0.75), ash);
    add(h, new T.CylinderGeometry(0.052, 0.052, 0.13, 28).rotateZ(Math.PI / 2), steel, 0.13, 0.82);
    add(h, new T.CylinderGeometry(0.066, 0.066, 0.045, 28).rotateZ(Math.PI / 2), steel, 0.21, 0.82);
    add(h, block(0.13, 0.095, 0.085, 0.014), steel, 0, 0.772);
    for (const s of [-1, 1]) {
      const claw = new T.Shape();
      claw.moveTo(0, 0.045); claw.bezierCurveTo(-0.1, 0.05, -0.19, 0.02, -0.25, -0.07);
      claw.bezierCurveTo(-0.17, -0.03, -0.09, -0.03, 0, -0.045); claw.lineTo(0, 0.045);
      const c = add(h, new T.ExtrudeGeometry(claw, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), steel, -0.05, 0.82, s * 0.022 - 0.011);
      c.rotation.y = s * 0.1;
    }
    return h;
  };
  const put = (tool, x, y, z, rx, ry, rz) => { tool.position.set(x, y, z); tool.rotation.set(rx, ry, rz); return tool; };
  box.add(put(hammer(), -0.42, 0.07, 0.08, 0.06, 0.25, 0.16));

  // Screwdrivers, handles up
  [['#a83a2c', 0.02, 0.1, -0.1], ['#d39a35', 0.2, 0.16, 0.12]].forEach(([colour, x, z, lean]) => {
    const s = new T.Group();
    add(s, new T.CylinderGeometry(0.014, 0.014, 0.42, 14), steel, 0, 0.21);
    add(s, turned([[0, 0.4], [0.026, 0.4], [0.03, 0.44], [0.05, 0.5], [0.053, 0.62], [0.045, 0.72], [0.025, 0.76], [0, 0.765]], 10, 40), new T.MeshPhysicalMaterial({ color: colour, roughness: 0.3, clearcoat: 0.8 }));
    box.add(put(s, x, 0.05, z, 0.08, 0, lean));
  });

  // A wrench
  const jaw = new T.Shape();
  jaw.moveTo(-0.032, 0); jaw.lineTo(0.032, 0); jaw.lineTo(0.028, 0.56);
  jaw.bezierCurveTo(0.1, 0.6, 0.1, 0.7, 0.07, 0.76); jaw.lineTo(0.04, 0.75); jaw.lineTo(0.036, 0.655); jaw.lineTo(-0.036, 0.655);
  jaw.lineTo(-0.04, 0.75); jaw.lineTo(-0.07, 0.76); jaw.bezierCurveTo(-0.1, 0.7, -0.1, 0.6, -0.028, 0.56); jaw.lineTo(-0.032, 0);
  const wrench = new T.Group();
  add(wrench, new T.ExtrudeGeometry(jaw, { depth: 0.028, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }), iron);
  box.add(put(wrench, 0.5, 0.06, 0.1, 0.05, -0.15, -0.2));

  // A folding ruler and a pencil in front, beside the work in progress
  const ruler = new T.Group(), yellow = new T.MeshPhysicalMaterial({ color: '#dcb04c', roughness: 0.5, clearcoat: 0.3 });
  for (let i = 0; i < 2; i++) {
    const part = new T.Group();
    add(part, block(0.44, 0.016, 0.05, 0.004), yellow, 0.2);
    const marks = [];
    for (let k = 0; k < 17; k++) marks.push(new T.BoxGeometry(0.003, 0.001, k % 4 ? 0.014 : 0.026).translate(0.01 + k * 0.024, 0.0168, 0.024 - (k % 4 ? 0.007 : 0.013)));
    add(part, merge(marks), new T.MeshBasicMaterial({ color: '#2a211a' })).castShadow = false;
    add(part, new T.CylinderGeometry(0.014, 0.014, 0.022, 16), steel, 0, 0.012);
    part.position.set(i * 0.36, i * 0.017, i * 0.12);
    part.rotation.y = i ? 2.25 : -0.32;
    ruler.add(part);
  }
  ruler.position.set(-0.52, floor, 0.56);
  g.add(ruler);
  const pencil = new T.Group();
  add(pencil, new T.CylinderGeometry(0.02, 0.02, 0.36, 6).rotateZ(Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#8a2f3a', roughness: 0.4, clearcoat: 0.5 }));
  add(pencil, new T.ConeGeometry(0.02, 0.07, 6).rotateZ(-Math.PI / 2), ash, 0.215);
  add(pencil, new T.ConeGeometry(0.007, 0.024, 8).rotateZ(-Math.PI / 2), iron, 0.24);
  pencil.position.set(0.4, floor + 0.02, 0.66);
  pencil.rotation.y = 0.5;
  g.add(pencil);

  box.position.set(0, floor, -0.12);
  g.add(box);
  const all = new T.Group();
  g.rotation.y = 0.35;
  g.scale.setScalar(1.05);
  all.add(g);
  return all;
}
