import * as T from '../../vendor/three.min.js';
import { add, deform, fbm, materials, turned } from './kit.js';

// Water is soft, yet it shapes stone. This rock is hollowed out by water,
// like the ones kept in Chinese gardens, and it stands in the water that made it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 96 : 48;

  const glaze = materials.mottled('#a9c4b4', '#7fa093', size, { scale: 4, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.12, side: T.DoubleSide });
  add(g, turned([[0, 0], [0.62, 0], [0.66, 0.04], [0.95, 0.14], [1.12, 0.34], [1.08, 0.35], [0.92, 0.19], [0.6, 0.1], [0, 0.1]], seg, 90), glaze);

  const rings = full ? 110 : 50;
  const water = new T.PlaneGeometry(1, 1, seg * 2, rings);
  deform(water, v => {
    const r = (v.y + 0.5) * 1.055, a = (v.x + 0.5) * Math.PI * 2;
    const near = Math.hypot(Math.cos(a) * r / 1.25, Math.sin(a) * r);
    v.set(Math.cos(a) * r, 0.27 + Math.cos((near - 0.3) * 46) * 0.007 * Math.exp(-near * 1.5), -Math.sin(a) * r);
  });
  add(g, water, new T.MeshPhysicalMaterial({ color: '#2c6a69', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, side: T.DoubleSide }));

  add(g, carve(rock, [-0.75, 0.05, -0.5], [0.75, 2.05, 0.5], full ? 0.026 : 0.045),
    new T.MeshPhysicalMaterial({ color: '#7f8488', roughness: 0.62, clearcoat: 0.3, clearcoatRoughness: 0.5 }));
  return g;
}

/* ---------- the rock ---------- */

const holes = [[-0.02, 1.26, 0.19], [0.27, 0.78, 0.07], [-0.13, 0.58, 0.085], [0.34, 1.6, 0.06]];

// Negative inside the rock, positive outside.
function rock(x, y, z) {
  const middle = 0.2 * Math.sin(y * 2.7 + 0.2) - 0.06;
  const r = 0.29 + 0.2 * Math.exp(-(((y - 1.35) / 0.5) ** 2)) + 0.12 * Math.exp(-(((y - 0.2) / 0.22) ** 2));
  let d = Math.hypot(x - middle, z / 0.62) - r;
  d = Math.max(d, Math.hypot(x - middle, (y - 1) * 0.95, z) - 0.86, 0.1 - y);
  for (const [hx, hy, hr] of holes) {
    const h = hr - Math.hypot(x - hx - z * 0.25, (y - hy) * 0.85);
    d = Math.log(Math.exp(d * 14) + Math.exp(h * 14)) / 14; // cuts with a rounded edge
  }
  return d + (fbm(x * 4.2 + 3, y * 1.5, z * 4.2 + 5, 4) - 0.47) * 0.42;
}

// Turns a function like `rock` into a mesh, one small cell at a time ("surface nets").
function carve(field, min, max, cell) {
  const n = min.map((m, i) => Math.ceil((max[i] - m) / cell) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const values = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    values[at(i, j, k)] = field(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
  }
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, (c >> 1) & 1, c >> 2]);
  const edges = [];
  for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) edges.push([a, a | bit]);
  const points = [], index = [], id = new Int32Array(values.length).fill(-1);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const v = corners.map(([a, b, c]) => values[at(i + a, j + b, k + c)]);
    const p = [0, 0, 0];
    let hits = 0;
    for (const [a, b] of edges) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]);
      for (let x = 0; x < 3; x++) p[x] += corners[a][x] + (corners[b][x] - corners[a][x]) * t;
      hits++;
    }
    if (!hits) continue;
    id[at(i, j, k)] = points.length / 3;
    points.push(min[0] + (i + p[0] / hits) * cell, min[1] + (j + p[1] / hits) * cell, min[2] + (k + p[2] / hits) * cell);
  }
  const quad = (a, b, c, d, flip) => {
    if (Math.min(a, b, c, d) < 0) return;
    index.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
  };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const inside = values[at(i, j, k)] < 0;
    if (inside !== values[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !inside);
    if (inside !== values[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !inside);
    if (inside !== values[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !inside);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(points), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
