import * as T from '../../vendor/three.min.js';
import { add, disc, materials } from './kit.js';

// Plain shapes for philosophies whose object isn't made yet.
const standIns = [
  s => new T.SphereGeometry(0.56, s, s / 2),
  s => new T.TorusGeometry(0.46, 0.16, s / 2, s),
  () => new T.BoxGeometry(0.86, 0.86, 0.86).rotateY(0.6),
  s => new T.ConeGeometry(0.56, 1.15, s),
  () => new T.OctahedronGeometry(0.68),
  s => new T.CylinderGeometry(0.38, 0.38, 1.1, s),
  () => new T.IcosahedronGeometry(0.62),
];
const standInHeight = [0.56, 0.62, 0.43, 0.575, 0.68, 0.55, 0.53];

export default function (index) {
  const g = new T.Group();
  const clay = materials.clay();
  clay.flatShading = [2, 4, 6].includes(index % 7);
  add(g, disc(0.86, 0.14, 64), clay);
  add(g, standIns[index % 7](64), clay, 0, 0.14 + standInHeight[index % 7]);
  return g;
}
