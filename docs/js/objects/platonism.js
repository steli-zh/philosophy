import * as T from '../../vendor/three.min.js';
import { add, arcBlock, deform, disc, fbm, flatUV, materials } from './kit.js';

// Plato described love as a climb, from one beautiful thing towards beauty itself.
// The steps go from rough rock to polished marble, and the light waits at the top.
export default function (full) {
  const g = new T.Group();
  const size = full ? 512 : 256;
  const dark = materials.mottled('#5b5560', '#35313b', size, { scale: 6, bump: 4, roughness: 0.95 });
  add(g, flatUV(disc(1.12, 0.1, full ? 96 : 48)), dark);

  const steps = 11, sweep = 22, start = 78; // degrees
  const marble = materials.marble(size);
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const height = 0.12 + t * 1.18;
    const from = start + i * sweep;
    const block = arcBlock(0.2, 0.96 - t * 0.12, from + 0.6, from + sweep - 0.6, height, full ? 14 : 8);
    const rough = Math.max(0, 1 - t * 2.4);
    let material = marble;
    if (t < 0.85) {
      material = marble.clone();
      material.color.set('#4a4450').lerp(new T.Color('#ffffff'), Math.min(1, t * 1.15));
      material.roughness = 0.95 - t * 0.55;
      material.clearcoat = 0.25 * t;
      if (rough) {
        material.bumpMap = dark.bumpMap;
        material.bumpScale = 5 * rough;
        deform(block, v => { v.y += (fbm(v.x * 5, v.z * 5, i, 3) - 0.45) * 0.09 * rough * (v.y > height / 2 ? 1 : 0); });
      }
    }
    add(g, flatUV(block, 0.5), material, 0, 0.1);
  }

  const top = (start + (steps - 0.5) * sweep) * Math.PI / 180;
  const at = [Math.cos(top) * 0.54, 1.83, Math.sin(top) * 0.54];
  const light = add(g, new T.SphereGeometry(0.21, full ? 64 : 32, full ? 48 : 24), new T.MeshPhysicalMaterial({
    color: '#ffe2b0', emissive: '#ffb850', emissiveIntensity: 0.7, roughness: 0.25, clearcoat: 1,
  }), ...at);
  light.receiveShadow = false;
  const glow = new T.PointLight('#ffd9a0', 3.2, 3, 1.5);
  glow.position.set(...at);
  g.add(glow);
  return g;
}
