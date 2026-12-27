import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, hash, materials } from './kit.js';

// The Yoga Sutras compare a still mind to a clear jewel, which takes on the colour of whatever is beside it.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 72 : 36;
  add(g, flatUV(disc(0.98, 0.3, seg, 0.04)), materials.riverStone(size));

  // A silk cloth that hangs over the edge of the stone
  const silk = new T.MeshPhysicalMaterial({ color: '#8f1524', roughness: 0.5, sheen: 0.5, sheenRoughness: 0.4, sheenColor: new T.Color('#d9604f'), side: T.DoubleSide });
  const cells = full ? 150 : 80;
  const cloth = deform(new T.PlaneGeometry(1.96, 1.96, cells, cells).rotateX(-Math.PI / 2).rotateY(0.62), v => {
    const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x);
    const fold = (fbm(v.x * 1.7 + 4, v.z * 1.7 + 4, 0, 3) - 0.45);
    const calm = Math.min(1, Math.max(0, (r - 0.3) / 0.35));
    let y = 0.315 + calm * Math.abs(fold) * 0.26 + calm * 0.014 * Math.sin(v.x * 9 + v.z * 5 + fold * 12);
    // Past the rim the silk bends softly and hangs down
    const rim = 0.93, over = Math.max(0, r - rim);
    if (over > 0) {
      const reach = 0.11 + 0.025 * Math.sin(a * 11 + 1) * Math.min(1, over * 4);
      const k = (rim + reach * (1 - Math.exp(-over / reach))) / r;
      v.x *= k; v.z *= k;
      y -= over - reach * (1 - Math.exp(-over / reach));
    }
    v.y = Math.max(y, 0.02);
  });
  add(g, cloth, silk);

  // The jewel: a ring of facets below, a ring above, and a flat top
  const sides = 10;
  const rows = [[0, 0], [0.4, 0.34], [0.7, 0.66], [0.7, 0.71], [0.56, 0.87], [0.4, 0.96], [0, 0.96]];
  const at = (row, i) => {
    const [r, y] = rows[row], a = ((i + (row % 2) / 2) / sides) * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  const corners = [];
  for (let row = 0; row < rows.length - 1; row++) for (let i = 0; i < sides; i++) {
    const next = row % 2 ? i + 1 : i; // the corner of the next row that sits between these two
    if (rows[row][0]) corners.push(at(row, i), at(row + 1, next), at(row, i + 1));
    if (rows[row + 1][0]) corners.push(at(row, i), at(row + 1, next - 1), at(row + 1, next));
  }
  const cut = () => {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(corners.flat()), 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  // Clear stone is drawn in two layers: the far facets, tinted by the silk below, and the bright near ones.
  const inside = cut(), tint = [], silkRed = new T.Color('#e0263a'), clear = new T.Color('#f3eef2');
  for (let i = 0; i < corners.length; i += 3) {
    const y = (corners[i][1] + corners[i + 1][1] + corners[i + 2][1]) / 3;
    const facet = hash(i, 3, 1);
    corners.slice(i, i + 3).forEach((c, k) => {
      const red = Math.min(1, Math.max(0, 1.15 - y * 1.1 + (facet - 0.5) * 0.9 + (k - 1) * 0.12));
      tint.push(...clear.clone().lerp(silkRed, red).multiplyScalar(0.75 + hash(i, k, 6) * 0.75).toArray());
    });
  }
  inside.setAttribute('color', new T.BufferAttribute(new Float32Array(tint), 3));
  const jewel = new T.Group();
  const far = add(jewel, inside, new T.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.08, envMapIntensity: 2.4, transparent: true, opacity: 0.86, side: T.BackSide }));
  const near = add(jewel, cut(), new T.MeshPhysicalMaterial({ color: '#fff4f4', metalness: 0, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 2.6, transparent: true, opacity: 0.16, depthWrite: false }));
  far.renderOrder = 1;
  near.renderOrder = 2;
  far.receiveShadow = near.receiveShadow = false;
  // It lies on one of its lower facets, with the flat top towards the visitor.
  jewel.rotation.set(0.76, 0.3, 0, 'YXZ');
  jewel.scale.setScalar(1.2);
  jewel.position.set(-0.17, 0.35, -0.5);
  g.add(jewel);
  return g;
}
