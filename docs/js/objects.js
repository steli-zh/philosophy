// The 3D objects. Each builder returns a THREE.Group standing on y = 0, roughly 2 units tall.
// To add one: write a builder below, add it to `builders` under the philosophy's id,
// then run `npm run stills` to make its still image.
import * as T from '../vendor/three.min.js';

/* ---------- noise and textures ---------- */

const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

function noise(x, y, z = 0, wrap = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi);
  const m = n => (wrap ? ((n % wrap) + wrap) % wrap : n);
  const h = (i, j, k) => hash(m(xi + i), m(yi + j), zi + k);
  return mix(
    mix(mix(h(0, 0, 0), h(1, 0, 0), u), mix(h(0, 1, 0), h(1, 1, 0), u), v),
    mix(mix(h(0, 0, 1), h(1, 0, 1), u), mix(h(0, 1, 1), h(1, 1, 1), u), v), w);
}

function fbm(x, y, z = 0, octaves = 5, wrap = 0) {
  let sum = 0, amp = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, z, wrap);
    x *= 2; y *= 2; z *= 2; wrap *= 2; amp *= 0.5;
  }
  return sum;
}

function texture(size, paint, { color = false, repeat = [1, 1] } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b] = paint(x / size, y / size);
      image.data.set([r, g, b, 255], (y * size + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(...repeat);
  map.anisotropy = 4;
  if (color) map.colorSpace = T.SRGBColorSpace;
  return map;
}

/* ---------- materials ---------- */

const materials = {
  marble(size) {
    return new T.MeshPhysicalMaterial({
      map: texture(size, (u, v) => {
        const warp = fbm(u * 4, v * 4, 3, 5, 4);
        const vein = Math.abs(fbm(u * 3 + warp * 2.2, v * 3 + warp * 2.2, 7, 5) - 0.5);
        const line = Math.pow(1 - Math.min(1, vein * 9), 3);
        const cloud = 0.93 + 0.12 * (warp - 0.5);
        return [236 * cloud - 78 * line, 228 * cloud - 80 * line, 214 * cloud - 72 * line];
      }, { color: true }),
      roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.35,
    });
  },
  brass() {
    return new T.MeshPhysicalMaterial({ color: '#c79a4b', metalness: 1, roughness: 0.24 });
  },
  riverStone(size) {
    return new T.MeshPhysicalMaterial({
      color: '#4b4852',
      bumpMap: texture(size, (u, v) => { const n = fbm(u * 24, v * 24, 1, 4, 24) * 255; return [n, n, n]; }),
      bumpScale: 1.6, roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.45,
    });
  },
  sand(size) {
    return new T.MeshStandardMaterial({
      color: '#a99c86',
      bumpMap: texture(size, (u, v) => { const n = hash(Math.floor(u * size), Math.floor(v * size), 2) * 255; return [n, n, n]; }, { repeat: [3, 3] }),
      bumpScale: 0.9, roughness: 0.95,
    });
  },
  lacquer() {
    return new T.MeshPhysicalMaterial({ color: '#1a1518', roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  },
  jade(size) {
    return new T.MeshPhysicalMaterial({
      map: texture(size, (u, v) => {
        const n = fbm(u * 5, v * 5, 5, 5, 5);
        const pale = Math.pow(n, 1.6);
        return [38 + 120 * pale, 118 + 110 * pale, 88 + 110 * pale];
      }, { color: true }),
      emissive: '#0d3a2a', emissiveIntensity: 0.55, // fakes light passing through thin stone
      roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.18, side: T.DoubleSide,
    });
  },
  obsidian() {
    return new T.MeshPhysicalMaterial({ color: '#0d0c11', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.22, flatShading: true });
  },
  clay() {
    return new T.MeshStandardMaterial({ color: '#7d7787', roughness: 0.78 });
  },
};

/* ---------- small helpers ---------- */

function add(group, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// Moves every vertex of a geometry, then repairs its lighting.
function deform(geometry, fn) {
  const p = geometry.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// A disc with a softly rounded edge.
function disc(radius, height, segments, bevel = 0.025) {
  const pts = [[0, 0], [radius - bevel, 0]];
  for (let i = 0; i <= 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI / 2;
    pts.push([radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel]);
  }
  for (let i = 0; i <= 5; i++) {
    const a = (i / 5) * Math.PI / 2;
    pts.push([radius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel]);
  }
  pts.push([0, height]);
  return new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), segments);
}

// Lays a texture flat across a round shape, so that no seam shows.
function flatUV(geometry, scale = 0.45) {
  const { position: p, uv } = geometry.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * scale + 0.5 + p.getY(i) * 0.3, p.getZ(i) * scale + 0.5);
  return geometry;
}

/* ---------- finished objects ---------- */

// Stoicism is named after the painted porch, or stoa, where it was first taught.
// Fortune wears the porch down. The brass sphere, what is up to you, stays whole.
function stoicism(full) {
  const g = new T.Group();
  const marble = materials.marble(full ? 512 : 256);
  const seg = full ? 96 : 48;
  add(g, flatUV(disc(1.12, 0.12, seg)), marble);
  add(g, flatUV(disc(0.98, 0.12, seg), 0.36), marble, 0, 0.12);

  const R = 0.76, H = 1.3, floor = 0.24;
  const column = (height, broken) => {
    const c = new T.Group();
    const flutes = 16;
    const shaft = new T.CylinderGeometry(0.105, 0.105, height, full ? 128 : 64, full ? 24 : 8, broken);
    deform(shaft, v => {
      const r = Math.hypot(v.x, v.z);
      if (r < 1e-4) return;
      const t = (v.y + height / 2) / H;
      const a = Math.atan2(v.z, v.x);
      const flute = 1 - 0.12 * Math.pow(Math.abs(Math.sin(a * flutes / 2)), 0.8);
      const k = flute * (1 - 0.16 * t * t);
      v.x *= k; v.z *= k;
      if (broken && t > 0.4) v.y += (fbm(v.x * 14 + 3, v.z * 14, 1, 3) - 0.62) * 0.5 * (v.y > height / 2 - 0.02 ? 1 : 0.2);
    });
    add(c, shaft, marble, 0, height / 2 + 0.06);
    add(c, disc(0.145, 0.06, 40, 0.02), marble);
    if (broken) {
      const cap = new T.SphereGeometry(0.09, 24, 12);
      deform(cap, v => { v.y = v.y * 0.3 + (fbm(v.x * 22 + 5, v.z * 22, 2, 3) - 0.5) * 0.12; });
      add(c, cap, marble, 0, height + 0.02);
    } else {
      add(c, disc(0.13, 0.05, 40, 0.02), marble, 0, height + 0.05);
      add(c, new T.BoxGeometry(0.29, 0.05, 0.29), marble, 0, height + 0.125);
    }
    return c;
  };

  const angles = [200, 235, 270, 305, 340]; // degrees, curving around the back
  angles.forEach((deg, i) => {
    const a = deg * Math.PI / 180;
    const c = column(i === 4 ? 0.62 : H, i === 4);
    c.position.set(Math.cos(a) * R, floor, Math.sin(a) * R);
    c.rotation.y = -a;
    g.add(c);
  });

  const beam = (r1, r2, from, to, h, y) => {
    const s = new T.Shape();
    const a = -to * Math.PI / 180, b = -from * Math.PI / 180;
    s.absarc(0, 0, r2, a, b, false);
    s.absarc(0, 0, r1, b, a, true);
    const geo = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: full ? 48 : 24 });
    geo.rotateX(-Math.PI / 2);
    add(g, geo, marble, 0, y);
  };
  beam(R - 0.13, R + 0.13, 190, 314, 0.13, floor + H + 0.165);
  beam(R - 0.17, R + 0.17, 188, 311, 0.06, floor + H + 0.32);

  add(g, new T.SphereGeometry(0.27, full ? 64 : 32, full ? 48 : 24), materials.brass(), 0, floor + 0.27, 0.16);
  return g;
}

// Zen: a dry garden. Nothing in it but stone, gravel and the attention of whoever raked it.
function zen(full) {
  const g = new T.Group();
  const seg = full ? 128 : 64;
  const tray = new T.LatheGeometry(
    [[0, 0], [1.14, 0], [1.2, 0.03], [1.22, 0.2], [1.2, 0.225], [1.165, 0.225], [1.15, 0.2], [1.15, 0.1], [0, 0.1]]
      .map(p => new T.Vector2(...p)), seg);
  add(g, tray, materials.lacquer());

  const stones = [
    { x: -0.2, z: -0.18, r: 0.42, s: [0.8, 1.75, 0.68], seed: 4, lean: 0.07 },
    { x: 0.42, z: 0.12, r: 0.3, s: [1.2, 0.72, 0.9], seed: 11, lean: 0 },
    { x: -0.52, z: 0.36, r: 0.16, s: [1.25, 0.72, 1], seed: 23, lean: 0 },
  ];

  const rings = full ? 200 : 90, spokes = full ? 256 : 128;
  const pos = [], uv = [], index = [];
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j <= spokes; j++) {
      const r = (i / rings) * 1.15, a = (j / spokes) * Math.PI * 2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      let d = Infinity;
      for (const s of stones) d = Math.min(d, Math.hypot((x - s.x) / s.s[0], (z - s.z) / s.s[2]) - s.r);
      const around = Math.cos(d * 78), straight = Math.cos(z * 78);
      const t = smooth(Math.min(1, Math.max(0, (d - 0.27) / 0.05)));
      const edge = smooth(Math.min(1, (1.15 - r) / 0.06));
      pos.push(x, 0.165 + 0.019 * mix(around, straight, t) * edge, z);
      uv.push(x, z);
      if (i < rings && j < spokes) {
        const p = i * (spokes + 1) + j, q = p + spokes + 1;
        index.push(p, p + 1, q, q, p + 1, q + 1);
      }
    }
  }
  const bed = new T.BufferGeometry();
  bed.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  bed.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
  bed.setIndex(index);
  bed.computeVertexNormals();
  add(g, bed, materials.sand(full ? 512 : 256));

  const rock = materials.riverStone(full ? 512 : 256);
  for (const s of stones) {
    const geo = new T.SphereGeometry(s.r, full ? 96 : 40, full ? 72 : 30);
    deform(geo, v => {
      const n = v.clone().normalize();
      const big = noise(n.x * 1.5 + s.seed, n.y * 1.5, n.z * 1.5 + s.seed) - 0.5;
      const small = fbm(n.x * 4 + s.seed, n.y * 4, n.z * 4, 4) - 0.47;
      v.multiplyScalar(1 + big * 0.55 + small * 0.2);
      v.set(v.x * s.s[0], v.y * s.s[1], v.z * s.s[2]);
    });
    const m = add(g, geo, rock, s.x, 0.14 + s.r * s.s[1] * 0.62, s.z);
    m.rotation.z = s.lean;
  }
  return g;
}

// Nahua: "flower and song" was a name for poetry, the truest thing people can make.
// The flower is jade and gold, and one petal has already fallen.
function nahua(full) {
  const g = new T.Group();
  const jade = materials.jade(full ? 512 : 256);
  const gold = materials.brass();
  gold.color.set('#d9a440');

  // A knapped block of obsidian. Rounding first keeps shared corners together.
  const base = new T.IcosahedronGeometry(0.84, 2);
  deform(base, v => {
    const k = [v.x, v.y, v.z].map(n => Math.round(n * 50));
    v.multiplyScalar(0.94 + hash(...k) * 0.13);
    v.y = Math.max(0, Math.min(0.24, v.y * 0.62 + 0.02));
  });
  add(g, base, materials.obsidian());

  // Two strands twisted into one stem.
  const steps = full ? 90 : 40;
  const sway = t => new T.Vector3(0.1 * Math.sin(t * Math.PI), 0.2 + t * 1.12, 0.12 * t * t);
  for (const [phase, mat] of [[0, jade], [Math.PI, gold]]) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = t * Math.PI * 7 + phase, r = 0.042;
      pts.push(sway(t).add(new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)));
    }
    add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), steps * 2, 0.04, full ? 14 : 8), mat);
  }

  const petal = (length, width, cup) => {
    const geo = new T.PlaneGeometry(1, 1, full ? 18 : 8, full ? 26 : 12);
    return deform(geo, v => {
      const t = v.y + 0.5, side = v.x * 2;
      const w = width * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.94 + 0.03, 0.72)), 0.75);
      const crease = 0.05 * (1 - Math.abs(side)) * Math.sin(t * Math.PI);
      const lift = cup * Math.sin(t * Math.PI * 0.62) - 0.22 * length * Math.pow(t, 4);
      v.set(side * w, lift + side * side * w * 0.42 - crease, t * length);
    });
  };

  const bloom = new T.Group();
  bloom.position.copy(sway(1));
  bloom.rotation.x = 0.8;
  const layers = [
    { n: 8, length: 0.8, width: 0.25, cup: 0.14, tilt: -0.08, y: 0 },
    { n: 8, length: 0.6, width: 0.2, cup: 0.15, tilt: -0.3, y: 0.04 },
    { n: 6, length: 0.36, width: 0.13, cup: 0.08, tilt: -0.5, y: 0.07 },
  ];
  layers.forEach((l, k) => {
    const geo = petal(l.length, l.width, l.cup);
    for (let i = 0; i < l.n; i++) {
      if (k === 0 && i === 1) continue; // the one that fell
      const arm = new T.Group();
      arm.rotation.y = ((i + (k % 2) / 2) / l.n) * Math.PI * 2;
      const m = add(arm, geo, jade, 0, l.y, 0.06);
      m.rotation.x = l.tilt;
      bloom.add(arm);
    }
  });
  add(bloom, new T.SphereGeometry(0.13, 24, 16), gold, 0, 0.09);
  const bead = new T.SphereGeometry(0.03, full ? 14 : 8, full ? 10 : 6);
  for (let i = 0; i < 44; i++) {
    const a = i * 2.39996, r = 0.15 * Math.sqrt(i / 44);
    add(bloom, bead, gold, Math.cos(a) * r, 0.13 + Math.sqrt(Math.max(0, 0.026 - r * r)) * 0.8, Math.sin(a) * r);
  }
  g.add(bloom);

  const fallen = add(g, petal(0.62, 0.22, 0.1), jade, 0.5, 0.03, 0.55);
  fallen.rotation.set(0.04, 0.9, 0.12);
  return g;
}

/* ---------- stand-ins ---------- */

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

function standIn(index) {
  const g = new T.Group();
  const clay = materials.clay();
  clay.flatShading = [2, 4, 6].includes(index % 7);
  add(g, disc(0.86, 0.14, 64), clay);
  add(g, standIns[index % 7](64), clay, 0, 0.14 + standInHeight[index % 7]);
  return g;
}

const builders = { stoicism, zen, 'nahua-philosophy': nahua };

export const hasObject = id => id in builders;
export const buildObject = (id, index = 0, full = true) => (hasObject(id) ? builders[id](full) : standIn(index));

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
