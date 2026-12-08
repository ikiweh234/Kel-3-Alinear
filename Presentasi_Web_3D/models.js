import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------- helper
function mat(color, roughness = 0.55, metalness = 0.08, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
const paintMat = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.15 });
const glass = () => mat(0x16242f, 0.08, 0.75);
const lamp = (color, power = 0.6) => mat(color, 0.3, 0, { emissive: color, emissiveIntensity: power });

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (rt, rb, h, seg = 20) => new THREE.CylinderGeometry(rt, rb, h, seg);
const ball = (r, seg = 20) => new THREE.SphereGeometry(r, seg, seg);

// batang silinder dari titik a ke titik b
function rod(parent, a, b, r, material) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const m = add(parent, cyl(r, r, dir.length(), 10), material);
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

function enableShadows(group) {
  group.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  return group;
}

// ---------------------------------------------------------------- label
function roundedLabel(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  const redraw = (...args) => {
    ctx.clearRect(0, 0, width, height);
    draw(ctx, ...args);
    tex.needsUpdate = true;
  };
  return { sprite, redraw };
}

export function createLabelSprite(title, subtitle = '', accent = '#1f3a5f') {
  const { sprite, redraw } = roundedLabel(1024, 288, (ctx) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(16, 16, 992, 256, 28);
    ctx.fillStyle = '#fbfbf9';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = accent;
    ctx.fillRect(16, 16, 40, 256);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1b2733';
    ctx.font = '800 68px Archivo, system-ui, sans-serif';
    ctx.fillText(title, 532, subtitle ? 106 : 144, 900);
    if (subtitle) {
      ctx.fillStyle = '#586573';
      ctx.font = '500 48px "Spline Sans Mono", monospace';
      ctx.fillText(subtitle, 532, 196, 900);
    }
  });
  redraw();
  document.fonts?.ready.then(() => redraw());
  sprite.scale.set(2.1, 0.59, 1);
  return sprite;
}

// angka kecil di atas batang grafik, bisa diperbarui
export function createValueSprite() {
  let last = '';
  const { sprite, redraw } = roundedLabel(256, 96, (ctx, text, bg, fg) => {
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 80, 20);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = '600 44px "Spline Sans Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 50, 224);
  });
  sprite.scale.set(0.82, 0.31, 1);
  sprite.userData.set = (text, bg = '#fbfbf9', fg = '#1b2733') => {
    const key = text + bg;
    if (key === last) return;
    last = key;
    redraw(text, bg, fg);
    document.fonts?.ready.then(() => { if (last === key) redraw(text, bg, fg); });
  };
  return sprite;
}

// ---------------------------------------------------------------- kendaraan
function wheel(parent, x, z, r, w) {
  const g = new THREE.Group();
  g.position.set(x, r, z);
  g.rotation.z = Math.PI / 2;
  parent.add(g);
  const s = new THREE.Group(); // bagian yang berputar saat kendaraan melaju
  g.add(s);
  add(s, new THREE.TorusGeometry(r - w * 0.4, w * 0.4, 14, 32), mat(0x17191c, 0.92, 0)).rotation.x = Math.PI / 2;
  add(s, cyl(r * 0.62, r * 0.62, w * 0.55, 28), mat(0xd5dade, 0.25, 0.9));
  add(s, cyl(r * 0.2, r * 0.2, w * 0.75, 16), mat(0x59636d, 0.35, 0.8));
  for (let i = 0; i < 5; i++) {
    const spoke = add(s, box(r * 0.12, w * 0.62, r * 0.5, 0.01), mat(0x8d969e, 0.3, 0.85));
    const a = (i / 5) * Math.PI * 2;
    spoke.position.set(Math.sin(a) * r * 0.36, 0, Math.cos(a) * r * 0.36);
    spoke.rotation.y = a;
  }
  (parent.userData.wheels ??= []).push({ obj: s, r, axis: 'y', sign: -1 });
}

// bentuk samping (z, y) yang diekstrusi selebar kendaraan
function profile(points, width, bevel = 0.05) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3,
  });
  geo.translate(0, 0, -(width - bevel * 2) / 2);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

function carDetails(g, { halfW, front, rear, mirrorZ, mirrorY }) {
  for (const s of [-1, 1]) {
    add(g, box(0.22, 0.12, 0.06), lamp(0xfff3c4, 0.8), s * (halfW - 0.2), 0.66, front);
    add(g, box(0.12, 0.2, 0.05), lamp(0xd9391f, 0.55), s * (halfW - 0.12), 0.68, rear);
    rod(g, [s * halfW, mirrorY, mirrorZ], [s * (halfW + 0.13), mirrorY + 0.04, mirrorZ], 0.018, mat(0x1b2733));
    add(g, box(0.07, 0.15, 0.1), mat(0x1b2733, 0.4, 0.3), s * (halfW + 0.15), mirrorY + 0.06, mirrorZ);
  }
  add(g, box(0.5, 0.14, 0.05), mat(0x11181f, 0.6, 0.4), 0, 0.6, front);
  add(g, box(halfW * 2 + 0.06, 0.16, 0.16, 0.06), mat(0x2b343d, 0.65, 0.25), 0, 0.38, front - 0.03);
  add(g, box(halfW * 2 + 0.06, 0.16, 0.16, 0.06), mat(0x2b343d, 0.65, 0.25), 0, 0.38, rear + 0.03);
  for (const z of [front + 0.07, rear - 0.07]) add(g, box(0.36, 0.1, 0.02, 0.005), mat(0xf4f5f2, 0.7, 0), 0, 0.39, z);
}

export function createMotorcycle(color = 0xd97706) {
  const g = new THREE.Group();
  const body = paintMat(color);
  const frame = mat(0x2f3a45, 0.4, 0.75);
  const chrome = mat(0xd5dade, 0.2, 0.95);
  const tire = mat(0x17191c, 0.92, 0);

  for (const z of [-0.62, 0.62]) {
    const wg = new THREE.Group(); // roda berputar
    wg.position.set(0, 0.345, z);
    g.add(wg);
    add(wg, new THREE.TorusGeometry(0.27, 0.075, 14, 32), tire).rotation.y = Math.PI / 2;
    add(wg, new THREE.TorusGeometry(0.2, 0.018, 8, 28), chrome).rotation.y = Math.PI / 2;
    add(wg, cyl(0.055, 0.055, 0.14), frame).rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) add(wg, box(0.02, 0.4, 0.022, 0.005), chrome).rotation.x = (i * Math.PI) / 4;
    (g.userData.wheels ??= []).push({ obj: wg, r: 0.345, axis: 'x', sign: 1 });
    add(g, new THREE.TorusGeometry(0.385, 0.028, 8, 20, Math.PI * 0.55), body, 0, 0.345, z)
      .rotation.set(0, Math.PI / 2, Math.PI * 0.22);
  }

  add(g, box(0.26, 0.26, 0.36, 0.08), mat(0x67717b, 0.35, 0.85), 0, 0.42, 0);
  for (const s of [-0.09, 0.09]) {
    rod(g, [s, 0.35, -0.62], [s, 0.45, -0.05], 0.028, frame);      // lengan ayun
    rod(g, [s, 0.36, -0.58], [s, 0.74, -0.38], 0.022, chrome);     // sokbreker
    rod(g, [s, 0.345, 0.62], [s, 0.96, 0.4], 0.028, chrome);       // garpu depan
  }
  rod(g, [0, 0.46, 0.05], [0, 0.82, 0.42], 0.045, frame);
  rod(g, [0.16, 0.33, -0.12], [0.16, 0.38, -0.82], 0.045, chrome); // knalpot

  add(g, box(0.3, 0.24, 0.46, 0.11), body, 0, 0.72, 0.12);
  add(g, box(0.27, 0.11, 0.56, 0.05), mat(0x14181d, 0.8, 0), 0, 0.74, -0.34);
  add(g, box(0.24, 0.16, 0.34, 0.07), body, 0, 0.64, -0.55);
  add(g, box(0.12, 0.07, 0.04), lamp(0xd9391f, 0.7), 0, 0.66, -0.74);

  rod(g, [-0.3, 1.0, 0.38], [0.3, 1.0, 0.38], 0.022, frame);
  for (const s of [-1, 1]) {
    rod(g, [s * 0.2, 1.0, 0.38], [s * 0.31, 1.0, 0.38], 0.034, tire);
    rod(g, [s * 0.16, 1.0, 0.38], [s * 0.24, 1.14, 0.36], 0.01, frame);
    add(g, box(0.09, 0.05, 0.02), chrome, s * 0.25, 1.15, 0.36);
  }
  add(g, ball(0.13), body, 0, 0.88, 0.47);
  add(g, ball(0.08), lamp(0xfff3c4, 0.8), 0, 0.88, 0.57);

  return enableShadows(g);
}

export function createMinibus(color = 0x1d7a6f) {
  const g = new THREE.Group();
  const body = paintMat(color);

  add(g, profile([[-1.18, 0.34], [1.2, 0.34], [1.22, 0.72], [0.98, 0.84], [0.62, 1.38], [-1.1, 1.42], [-1.2, 1.24]], 1.2, 0.07), body);
  // kaca samping, depan, belakang
  add(g, profile([[-0.98, 0.9], [0.8, 0.9], [0.54, 1.29], [-0.98, 1.31]], 1.225, 0.008), glass());
  for (const z of [-0.48, 0.16]) add(g, box(1.235, 0.44, 0.07, 0.005), body, 0, 1.1, z);
  const ws = add(g, box(0.98, 0.52, 0.03, 0.01), glass(), 0, 1.15, 0.865);
  ws.rotation.x = -0.59;
  add(g, box(0.94, 0.34, 0.03, 0.01), glass(), 0, 1.07, -1.268);
  add(g, box(1.215, 0.05, 2.3, 0.01), mat(0xf5c518, 0.4, 0.2), 0, 0.74, 0);

  const rack = mat(0x3d4751, 0.4, 0.75);
  for (const s of [-0.42, 0.42]) rod(g, [s, 1.54, -0.95], [s, 1.54, 0.35], 0.022, rack);
  for (const z of [-0.85, -0.3, 0.25]) {
    rod(g, [-0.42, 1.54, z], [0.42, 1.54, z], 0.018, rack);
    for (const s of [-0.42, 0.42]) rod(g, [s, 1.46, z], [s, 1.54, z], 0.018, rack);
  }

  carDetails(g, { halfW: 0.6, front: 1.27, rear: -1.26, mirrorZ: 0.8, mirrorY: 0.92 });
  for (const x of [-0.6, 0.6]) {
    for (const z of [-0.76, 0.76]) {
      add(g, cyl(0.34, 0.34, 0.05, 28), mat(0x11181f, 0.9, 0), x, 0.28, z).rotation.z = Math.PI / 2;
      wheel(g, x * 1.07, z, 0.27, 0.18);
    }
  }
  return enableShadows(g);
}

export function createPickupTruck(color = 0x1f3a5f) {
  const g = new THREE.Group();
  const body = paintMat(color);
  const liner = mat(0x1a2027, 0.85, 0.2);

  add(g, box(1.28, 0.4, 2.7, 0.1), body, 0, 0.56, 0);
  add(g, profile([[-0.02, 0.72], [1.32, 0.72], [1.3, 0.92], [0.96, 0.98], [0.68, 1.5], [0.02, 1.52]], 1.24, 0.06), body);
  add(g, profile([[0.1, 1.04], [0.84, 1.04], [0.62, 1.41], [0.1, 1.42]], 1.265, 0.008), glass());
  const ws = add(g, box(1.04, 0.5, 0.03, 0.01), glass(), 0, 1.25, 0.87);
  ws.rotation.x = -0.49;

  add(g, box(1.14, 0.04, 1.26, 0.01), liner, 0, 0.77, -0.7);
  for (const s of [-0.6, 0.6]) add(g, box(0.09, 0.32, 1.32, 0.03), body, s, 0.9, -0.7);
  add(g, box(1.28, 0.32, 0.09, 0.03), body, 0, 0.9, -1.32);
  rod(g, [-0.55, 1.0, -0.1], [-0.55, 1.58, -0.1], 0.03, liner);
  rod(g, [0.55, 1.0, -0.1], [0.55, 1.58, -0.1], 0.03, liner);
  rod(g, [-0.55, 1.58, -0.1], [0.55, 1.58, -0.1], 0.03, liner);

  // muatan: peti suku cadang dan drum oli
  add(g, box(0.46, 0.34, 0.5, 0.03), mat(0xc58b4e, 0.8, 0), -0.24, 0.96, -0.82);
  add(g, box(0.47, 0.05, 0.51, 0.01), mat(0x8a5a2b, 0.8, 0), -0.24, 0.97, -0.82);
  for (const z of [-0.95, -0.52]) {
    add(g, cyl(0.17, 0.17, 0.42), mat(0xd9391f, 0.4, 0.45), 0.27, 1.0, z);
    for (const y of [0.88, 1.12]) add(g, new THREE.TorusGeometry(0.172, 0.012, 8, 24), liner, 0.27, y, z).rotation.x = Math.PI / 2;
  }

  carDetails(g, { halfW: 0.64, front: 1.37, rear: -1.37, mirrorZ: 0.84, mirrorY: 1.0 });
  for (const x of [-0.65, 0.65]) {
    for (const z of [-0.84, 0.86]) {
      add(g, new THREE.TorusGeometry(0.35, 0.045, 8, 24, Math.PI), liner, x, 0.32, z).rotation.y = Math.PI / 2;
      wheel(g, x * 1.06, z, 0.31, 0.21);
    }
  }
  return enableShadows(g);
}

export function createBus(color = 0xc84b31) {
  const g = new THREE.Group();
  const body = paintMat(color);

  add(g, profile([[-2.5, 0.4], [2.5, 0.4], [2.54, 0.82], [2.42, 1.9], [2.2, 1.96], [-2.4, 1.96], [-2.56, 1.78]], 1.5, 0.06), body);
  add(g, profile([[-2.4, 1.05], [2.3, 1.05], [2.3, 1.72], [-2.4, 1.72]], 1.525, 0.008), glass());
  for (const z of [-1.7, -0.9, -0.1, 0.7, 1.5]) add(g, box(1.535, 0.67, 0.07, 0.005), body, 0, 1.385, z);
  add(g, box(1.53, 1.0, 0.55, 0.01), mat(0x16242f, 0.15, 0.6), 0, 1.25, 2.1);   // pintu naik
  const ws = add(g, box(1.3, 0.8, 0.03, 0.01), glass(), 0, 1.4, 2.55);
  ws.rotation.x = -0.11;
  add(g, box(1.2, 0.5, 0.03, 0.01), glass(), 0, 1.45, -2.615);
  add(g, box(1.515, 0.14, 4.6, 0.01), mat(0xf5c518, 0.4, 0.2), 0, 0.82, -0.05);  // pita warna
  add(g, box(0.9, 0.1, 0.04, 0.01), lamp(0xffb000, 0.9), 0, 1.86, 2.49);          // papan tujuan
  add(g, box(0.9, 0.14, 1.5, 0.05), mat(0xe4e6e8, 0.5, 0.2), 0, 2.08, -0.4);      // AC atap

  carDetails(g, { halfW: 0.75, front: 2.6, rear: -2.6, mirrorZ: 2.3, mirrorY: 1.3 });
  for (const x of [-0.75, 0.75]) {
    for (const z of [-1.55, 1.75]) {
      add(g, cyl(0.4, 0.4, 0.05, 28), mat(0x11181f, 0.9, 0), x, 0.36, z).rotation.z = Math.PI / 2;
      wheel(g, x * 1.04, z, 0.34, 0.24);
    }
  }
  return enableShadows(g);
}

export function createCar(color = 0xf5c518, taxi = false) {
  const g = new THREE.Group();
  const body = paintMat(color);

  add(g, profile([[-1.38, 0.34], [1.38, 0.34], [1.4, 0.62], [1.14, 0.74], [-1.14, 0.76], [-1.4, 0.66]], 1.25, 0.06), body);
  add(g, profile([[-0.8, 0.8], [0.5, 0.8], [0.26, 1.14], [-0.6, 1.14]], 1.2, 0.05), body);               // kabin
  add(g, profile([[-0.7, 0.86], [0.4, 0.86], [0.24, 1.1], [-0.52, 1.1]], 1.225, 0.008), glass());          // kaca samping
  add(g, box(1.235, 0.26, 0.07, 0.005), body, 0, 0.98, -0.1);                                                // tiang tengah
  const ws = add(g, box(1.0, 0.42, 0.03, 0.01), glass(), 0, 1.007, 0.433);
  ws.rotation.x = -0.615;
  const rw = add(g, box(0.98, 0.4, 0.03, 0.01), glass(), 0, 1.003, -0.756);
  rw.rotation.x = 0.532;
  if (taxi) {
    add(g, box(0.42, 0.1, 0.16, 0.03), mat(0xfbfbf9, 0.4, 0.1), 0, 1.25, -0.05);
    add(g, box(0.34, 0.05, 0.17, 0.01), lamp(0xffb000, 0.9), 0, 1.25, -0.05);
  }

  carDetails(g, { halfW: 0.62, front: 1.44, rear: -1.44, mirrorZ: 0.5, mirrorY: 0.92 });
  for (const x of [-0.62, 0.62]) {
    for (const z of [-0.88, 0.92]) {
      add(g, cyl(0.31, 0.31, 0.05, 28), mat(0x11181f, 0.9, 0), x, 0.28, z).rotation.z = Math.PI / 2;
      wheel(g, x * 1.06, z, 0.27, 0.18);
    }
  }
  return enableShadows(g);
}

export function createStreetLamp() {
  const g = new THREE.Group();
  const metal = mat(0x4a545e, 0.5, 0.6);
  add(g, cyl(0.12, 0.14, 0.06, 12), metal, 0, 0.03, 0);
  add(g, cyl(0.05, 0.07, 3.4, 10), metal, 0, 1.7, 0);
  rod(g, [0, 3.34, 0], [0, 3.56, -0.9], 0.04, metal);                 // lengan menjorok ke jalan
  add(g, box(0.34, 0.08, 0.16, 0.03), metal, 0, 3.56, -0.95);
  add(g, box(0.28, 0.04, 0.11, 0.01), lamp(0xfff3c4, 0.9), 0, 3.5, -0.95);
  return enableShadows(g);
}

// ---------------------------------------------------------------- karakter
export function createCharacter(cfg = {}) {
  const {
    gender = 'female', skinColor = 0xe6b89c, topColor = 0x1f3a5f, pantsColor = 0x2d3846,
    hairColor = 0x2b1d16, hijabColor = null, hasGlasses = false, prop = 'none',
  } = cfg;

  const g = new THREE.Group();
  const skin = mat(skinColor, 0.6, 0);
  const top = mat(topColor, 0.75, 0);
  const pants = mat(pantsColor, 0.85, 0);
  const dark = mat(0x20262e, 0.6, 0.1);
  const male = gender === 'male';

  for (const x of [-0.11, 0.11]) {
    add(g, new THREE.CapsuleGeometry(0.08, 0.56, 6, 14), pants, x, 0.43, 0);
    add(g, box(0.17, 0.11, 0.29, 0.05), dark, x, 0.055, 0.04);
  }

  const torso = add(g, new THREE.CapsuleGeometry(0.19, male ? 0.32 : 0.28, 8, 24), top, 0, 1.03, 0);
  torso.scale.set(male ? 1.14 : 1.02, 1, 0.74);
  add(g, new THREE.TorusGeometry(0.095, 0.022, 8, 24), mat(0xf4f5f2, 0.7, 0), 0, 1.33, 0.01).rotation.x = Math.PI / 2;
  add(g, box(0.11, 0.075, 0.015, 0.006), mat(0xffffff, 0.5, 0), 0.09, 1.14, 0.142);

  // lengan berporos di bahu
  const arm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (male ? 0.25 : 0.22), 1.22, 0);
    pivot.rotation.z = side * 0.14;
    add(pivot, new THREE.CapsuleGeometry(0.056, 0.38, 6, 12), top, 0, -0.21, 0);
    add(pivot, ball(0.058, 14), skin, 0, -0.48, 0);
    g.add(pivot);
    return pivot;
  };
  const leftArm = arm(-1);
  const rightArm = arm(1);

  add(g, cyl(0.065, 0.075, 0.12, 14), skin, 0, 1.38, 0);

  // kepala: seluruh wajah ikut menoleh
  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  g.add(head);
  add(head, ball(0.2, 32), skin);
  for (const x of [-0.068, 0.068]) {
    add(head, ball(0.024, 12), dark, x, 0.025, 0.188).scale.set(1, 1.25, 0.6);
    add(head, ball(0.007, 8), lamp(0xffffff, 0.6), x + 0.008, 0.036, 0.205);
    add(head, box(0.058, 0.012, 0.012, 0.004), dark, x, 0.074, 0.19);
    add(head, ball(0.03, 10), mat(0xd98276, 0.8, 0), x * 1.55, -0.035, 0.165).scale.set(1, 0.6, 0.35);
  }
  add(head, ball(0.022, 10), skin, 0, -0.012, 0.2);
  add(head, new THREE.TorusGeometry(0.045, 0.008, 8, 16, Math.PI * 0.8), mat(0x8b3f35, 0.6, 0), 0, -0.04, 0.19)
    .rotation.z = Math.PI * 1.1;

  // selubung bola dengan bukaan wajah
  const shell = (r, opening, tilt, color) => {
    const geo = new THREE.SphereGeometry(r, 36, 28, 0, Math.PI * 2, opening, Math.PI - opening);
    geo.rotateX(Math.PI / 2 + tilt);
    return add(head, geo, mat(color, 0.88, 0, { side: THREE.DoubleSide }));
  };

  if (hijabColor != null) {
    shell(0.228, 0.86, 0.06, hijabColor);
    const cloth = mat(hijabColor, 0.88, 0, { side: THREE.DoubleSide });
    add(g, cyl(0.15, 0.29, 0.28, 28), cloth, 0, 1.31, -0.005).scale.z = 0.76;
  } else {
    shell(0.216, male ? 1.3 : 1.18, male ? 0.42 : 0.3, hairColor);
    const hair = mat(hairColor, 0.88, 0);
    if (male) {
      add(head, box(0.27, 0.075, 0.17, 0.035), hair, 0.015, 0.19, 0.055).rotation.z = -0.1;
    } else {
      add(head, new THREE.CapsuleGeometry(0.135, 0.2, 8, 20), hair, 0, -0.12, -0.09).scale.set(1.35, 1, 0.65);
    }
  }

  if (hasGlasses) {
    const frame = mat(0x1b2733, 0.25, 0.65);
    for (const x of [-0.07, 0.07]) add(head, new THREE.TorusGeometry(0.048, 0.007, 8, 24), frame, x, 0.025, 0.214);
    add(head, box(0.045, 0.008, 0.008, 0.002), frame, 0, 0.033, 0.216);
  }

  if (prop === 'clipboard') {
    const clip = new THREE.Group();
    clip.position.set(0.02, -0.47, 0.09);
    clip.rotation.x = -0.2;
    add(clip, box(0.22, 0.29, 0.025, 0.01), mat(0xb87d4b, 0.75, 0));
    add(clip, box(0.18, 0.23, 0.008, 0.002), mat(0xf8fafc, 0.85, 0), 0, -0.012, 0.016);
    add(clip, box(0.09, 0.035, 0.025, 0.006), mat(0x94a3b8, 0.3, 0.8), 0, 0.135, 0.015);
    rightArm.add(clip);
  } else if (prop === 'wrench') {
    const tool = new THREE.Group();
    tool.position.set(0.02, -0.5, 0.07);
    tool.rotation.z = -0.4;
    const steel = mat(0xaeb7c0, 0.25, 0.9);
    add(tool, box(0.045, 0.32, 0.025, 0.012), steel, 0, 0.06, 0);
    add(tool, new THREE.TorusGeometry(0.055, 0.022, 8, 20, Math.PI * 1.5), steel, 0, 0.25, 0).rotation.z = Math.PI * 0.75;
    rightArm.add(tool);
  }

  enableShadows(g);
  return { group: g, head, leftArm, rightArm };
}

// ---------------------------------------------------------------- properti bengkel
export function createCone() {
  const g = new THREE.Group();
  const orange = mat(0xe8590c, 0.6, 0);
  add(g, box(0.36, 0.05, 0.36, 0.015), orange, 0, 0.025, 0);
  add(g, cyl(0.035, 0.13, 0.5), orange, 0, 0.3, 0);
  add(g, cyl(0.066, 0.089, 0.12), mat(0xffffff, 0.4, 0.1), 0, 0.33, 0);
  return enableShadows(g);
}

export function createTireStack(count = 3) {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    add(g, new THREE.TorusGeometry(0.34, 0.13, 14, 32), mat(0x1d2024, 0.92, 0), (i % 2) * 0.05, 0.13 + i * 0.25, 0).rotation.x = Math.PI / 2;
  }
  return enableShadows(g);
}

export function createToolChest() {
  const g = new THREE.Group();
  add(g, box(1.4, 1.15, 0.62, 0.06), paintMat(0xc0341d), 0, 0.73, 0);
  for (const y of [0.4, 0.66, 0.92, 1.18]) add(g, box(1.18, 0.045, 0.04, 0.015), mat(0xdfe3e6, 0.2, 0.9), 0, y, 0.32);
  for (const x of [-0.58, 0.58]) add(g, ball(0.09, 14), mat(0x1d2024, 0.8, 0), x, 0.09, 0.18);
  return enableShadows(g);
}

export function createTree(height = 2.6) {
  const g = new THREE.Group();
  add(g, cyl(0.09, 0.14, height * 0.45, 10), mat(0x7a5a40, 0.9, 0), 0, height * 0.22, 0);
  const leaf = mat(0x4f7d62, 0.9, 0, { flatShading: true });
  [[0, 0.62, 0, 0.28], [0.17, 0.52, 0.08, 0.2], [-0.16, 0.5, -0.05, 0.19], [0.02, 0.8, 0, 0.19]].forEach(([x, y, z, r]) => {
    add(g, new THREE.IcosahedronGeometry(r * height, 1), leaf, x * height, y * height, z * height);
  });
  return enableShadows(g);
}
