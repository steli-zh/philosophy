import * as T from '../../vendor/three.min.js';
import { add, deform, disc, fbm, flatUV, materials, tube, turned } from './kit.js';

// Diogenes is said to have lived in a large storage jar in Athens,
// and to have carried a lit lamp in daylight, looking for an honest person.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256, seg = full ? 96 : 48;

  const ground = disc(1.14, 0.12, seg);
  add(g, flatUV(ground, 0.8), materials.mottled('#8d8478', '#5f574f', size, { scale: 7, grain: 0.2, bump: 3, roughness: 0.95 }));

  const clay = materials.mottled('#a4694a', '#6f3f2b', size, { scale: 5, grain: 0.12, bump: 1.2, roughness: 0.82, side: T.DoubleSide });
  const profile = [[0, 0], [0.16, 0.01], [0.3, 0.12], [0.52, 0.5], [0.6, 0.86], [0.56, 1.18], [0.4, 1.42], [0.36, 1.5], [0.43, 1.56], [0.43, 1.63], [0.33, 1.64], [0.31, 1.58]];
  const inside = turned([[0.31, 1.59], [0.33, 1.42], [0.48, 1.15], [0.5, 0.86], [0.4, 0.5], [0, 0.2]], seg);
  const jar = turned(profile, seg, 140);
  deform(jar, v => {
    const k = 1 + (fbm(v.x * 2 + 5, v.y * 2, v.z * 2, 3) - 0.45) * 0.07;
    v.x *= k; v.z *= k;
  });
  const body = new T.Group();
  add(body, jar, clay, 0, -0.8);
  add(body, inside, new T.MeshStandardMaterial({ color: '#1c0f0a', roughness: 1, envMapIntensity: 0.2, side: T.DoubleSide }), 0, -0.8);
  for (const [r, y] of [[0.594, -0.02], [0.575, 0.3], [0.475, -0.42]]) add(body, new T.TorusGeometry(r, 0.022, 10, seg).rotateX(Math.PI / 2), clay, 0, y);
  body.rotation.order = 'YXZ';
  body.rotation.set(Math.PI / 2 - 0.08, 0.72, 0);
  body.position.set(-0.14, 0.12 + 0.6, -0.12);
  g.add(body);

  const wood = materials.mottled('#5a3d27', '#33211a', 256, { scale: 8, roughness: 0.75 });
  add(g, tube([[-0.98, 0.1, 0.4], [-0.9, 0.7, 0.18], [-0.79, 1.3, -0.06], [-0.74, 1.72, -0.2]], 0.03, 40, 10), wood);

  // The lamp
  const bronze = new T.MeshPhysicalMaterial({ color: '#a8713a', metalness: 1, roughness: 0.34 });
  const lamp = new T.Group();
  add(lamp, turned([[0, 0], [0.1, 0], [0.09, 0.03], [0.17, 0.09], [0.18, 0.14], [0.1, 0.19], [0.04, 0.2], [0, 0.2]], 40, 40), bronze);
  add(lamp, new T.CapsuleGeometry(0.05, 0.16, 8, 20).rotateZ(Math.PI / 2 - 0.25), bronze, 0.19, 0.13);
  add(lamp, new T.TorusGeometry(0.075, 0.018, 12, 32), bronze, -0.21, 0.15);
  const fire = turned([[0, 0], [0.035, 0.03], [0.04, 0.07], [0.02, 0.14], [0, 0.21]], 20, 24);
  const flame = add(lamp, fire, new T.MeshBasicMaterial({ color: new T.Color('#ff9a2e').multiplyScalar(1.5) }), 0.29, 0.16);
  flame.castShadow = flame.receiveShadow = false;
  const glow = new T.PointLight('#ff9a3c', 1.5, 2.4, 1.6);
  glow.position.set(0.3, 0.34, 0.06);
  lamp.add(glow);
  lamp.position.set(0.62, 0.12, 0.6);
  lamp.rotation.y = 0.5;
  g.add(lamp);
  return g;
}
