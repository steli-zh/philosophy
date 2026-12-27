// Loads the 3D objects and holds the studio they are shown in.
// Each object has its own file in objects/, named after the philosophy's id. It returns a THREE.Group
// standing on y = 0, roughly 2 units tall. To add one: write the file, add its id to `finished`,
// then run `npm run stills -- its-id` to make its still image.
import * as T from '../vendor/three.min.js';

const finished = new Set([
  'stoicism', 'epicureanism', 'cynicism', 'platonism', 'aristotelianism', 'pyrrhonism', 'confucianism', 'daoism',
  'buddhist-philosophy', 'zen', 'advaita-vedanta', 'yoga', 'jain-philosophy', 'islamic-philosophy', 'sufism', 'jewish-philosophy',
  'nahua-philosophy',
]);

// `plain` asks for the simple shape, for visitors who choose the cleaner version.
export async function buildObject(id, index = 0, full = true, plain = false) {
  if (finished.has(id) && !plain) return (await import(`./objects/${id}.js`)).default(full);
  return (await import('./objects/stand-in.js')).default(index);
}

/* ---------- studio: camera, light and shadow shared by stills and live view ---------- */

// Large soft panels, seen only as reflections.
function lightBox(renderer) {
  const room = new T.Scene();
  room.background = new T.Color('#0c0b10');
  const panel = (color, power, w, h, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel('#fff1dc', 9, 5, 5, -4, 6, 3);
  panel('#cfc6ff', 3.2, 2, 7, 6, 2, -2);
  panel('#fff6ea', 1.4, 8, 3, 0, 1.5, 7);
  panel('#e6dccc', 2, 3, 6, -7, 1, -3);
  const pmrem = new T.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return map;
}

export function createStudio(canvas, { shadow = 1024 } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;

  const scene = new T.Scene();
  scene.environment = lightBox(renderer);
  scene.environmentIntensity = 0.6;

  const camera = new T.PerspectiveCamera(26, 1, 0.1, 30);
  camera.position.set(0, 2.55, 6.3);
  camera.lookAt(0, 0.86, 0);

  const key = new T.DirectionalLight('#fff0d8', 2.7);
  key.position.set(-2.6, 4.4, 2.8);
  key.castShadow = true;
  key.shadow.mapSize.set(shadow, shadow);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.2, bottom: -2, near: 1, far: 12 });
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.02;
  const rim = new T.DirectionalLight('#b9a8ff', 1.5);
  rim.position.set(3.2, 2.4, -3);
  scene.add(key, rim);

  const ground = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: 0.55 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  let current = null;
  return {
    renderer,
    show(object) {
      if (current) scene.remove(current);
      current = object;
      scene.add(object);
    },
    turn(angle) { if (current) current.rotation.y = angle; },
    size(width, height, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    draw() { renderer.render(scene, camera); },
  };
}
