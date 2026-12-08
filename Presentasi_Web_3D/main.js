import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import {
  createBus,
  createCar,
  createCharacter,
  createCone,
  createLabelSprite,
  createMinibus,
  createMotorcycle,
  createPickupTruck,
  createStreetLamp,
  createTireStack,
  createToolChest,
  createTree,
  createValueSprite,
} from './models.js';
import { STATIONS } from './slides.js';

// ============================================================================
// 1. RENDERERS (WebGL + CSS3D), SCENE & CAMERA
// ============================================================================
const webglCanvas = document.querySelector('#webgl-stage');
const css3dContainer = document.querySelector('#css3d-stage') || (() => {
  const d = document.createElement('div');
  d.id = 'css3d-stage';
  d.style.position = 'fixed';
  d.style.inset = '0';
  d.style.zIndex = '2';
  d.style.pointerEvents = 'none';
  document.body.appendChild(d);
  return d;
})();

const renderer = new THREE.WebGLRenderer({ canvas: webglCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xcfd2d4, 1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.domElement.style.touchAction = 'pan-y'; // di HP, geser vertikal tetap menggulir

const cssRenderer = new CSS3DRenderer();
cssRenderer.setSize(window.innerWidth, window.innerHeight);
cssRenderer.domElement.style.position = 'absolute';
cssRenderer.domElement.style.top = '0';
cssRenderer.domElement.style.left = '0';
css3dContainer.appendChild(cssRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfd2d4);
scene.fog = new THREE.Fog(0xcfd2d4, 20, 52);

const cssScene = new THREE.Scene();

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.3;

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(...STATIONS[0].camera.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enableZoom = false; // roda mouse dipakai untuk pindah bagian
controls.enablePan = false;
renderer.domElement.style.touchAction = 'pan-y';
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(...STATIONS[0].camera.target);

// ============================================================================
// 2. STUDIO DAYLIGHT LIGHTING
// ============================================================================
const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa0a6, 0.9);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.0);
keyLight.position.set(10, 18, 12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 48;
const d = 18;
keyLight.shadow.camera.left = -d;
keyLight.shadow.camera.right = d;
keyLight.shadow.camera.top = d;
keyLight.shadow.camera.bottom = -d;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.02;
keyLight.shadow.radius = 3;
scene.add(keyLight);

// ============================================================================
// 3. ARCHITECTURAL STUDIO FLOOR & ZONE PADS
// ============================================================================
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(34, 64),
  new THREE.MeshStandardMaterial({ color: 0xc4c7c9, roughness: 0.9, metalness: 0 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(42, 42, 0xb3b7ba, 0xbcc0c3);
grid.position.y = 0.004;
scene.add(grid);

function createZonePad(x, z, w, l) {
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.04, l),
    new THREE.MeshStandardMaterial({ color: 0xa3a7ab, roughness: 0.95, metalness: 0 })
  );
  pad.position.set(x, 0.02, z);
  pad.receiveShadow = true;
  scene.add(pad);
  // marka bay parkir kuning
  const paint = new THREE.MeshBasicMaterial({ color: 0xf5c518 });
  [[0, l / 2 - 0.1, w, 0.14], [0, -l / 2 + 0.1, w, 0.14], [w / 2 - 0.1, 0, 0.14, l], [-w / 2 + 0.1, 0, 0.14, l]].forEach(([dx, dz, bw, bl]) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.01, bl), paint);
    line.position.set(x + dx, 0.046, z + dz);
    scene.add(line);
  });
}

// Suasana bengkel: jalan, kerucut, ban, lemari alat, pepohonan
function place(obj, x, z, rotY = 0) {
  obj.position.set(x, 0, z);
  obj.rotation.y = rotY;
  scene.add(obj);
  return obj;
}
const road = new THREE.Mesh(new THREE.PlaneGeometry(68, 3.2), new THREE.MeshStandardMaterial({ color: 0x59626b, roughness: 0.95 }));
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.012, -11.4);
road.receiveShadow = true;
scene.add(road);
for (let x = -33; x <= 33; x += 3) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.01, 0.12), new THREE.MeshBasicMaterial({ color: 0xf5c518 }));
  dash.position.set(x, 0.02, -11.4);
  scene.add(dash);
}
[[-10.9, 0.7], [-2.2, 0.7], [-10.9, -5], [2.6, -0.9], [9.8, -0.9]].forEach(([x, z]) => place(createCone(), x, z));
place(createTireStack(4), -11.8, -5.6);
place(createTireStack(2), -11.0, -6.2, 0.5);
place(createToolChest(), -12.2, -2.4, 1.1);
[[-17, -14, 3.4], [-12, -15, 2.7], [-7, -14, 3], [-1, -16, 3.6], [5, -14.5, 2.8], [10, -15.5, 3.3], [15, -13.5, 2.9], [19, -9, 3.2], [-19, -7, 3]]
  .forEach(([x, z, h]) => place(createTree(h), x, z, x));

// ============================================================================
// 3b. LALU LINTAS: bus, mobil, minibus, pickup, dan motor melintas di jalan
//     (lajur kiri seperti di Indonesia, roda ikut berputar)
// ============================================================================
const ROAD_Z = -11.4;
const ROAD_HALF = 33;            // kendaraan muncul/hilang di tepi kabut
const ROAD_LOOP = ROAD_HALF * 2;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LANES = {
  east: { z: ROAD_Z - 0.8, rotY: Math.PI / 2, dir: 1, speed: 4.2 },   // lajur jauh, ke kanan layar
  west: { z: ROAD_Z + 0.8, rotY: -Math.PI / 2, dir: -1, speed: 3.6 }, // lajur dekat, ke kiri layar
};
const traffic = [];
function addTraffic(model, lane, x) {
  model.position.set(x, 0, lane.z);
  model.rotation.y = lane.rotY;
  scene.add(model);
  traffic.push({ model, lane, wheels: model.userData.wheels ?? [], phase: Math.random() * Math.PI * 2 });
}
// satu lajur memakai kecepatan sama sehingga kendaraan tidak saling menabrak
addTraffic(createBus(0xc84b31), LANES.east, -22);
addTraffic(createMotorcycle(0xd97706), LANES.east, -10);
addTraffic(createCar(0xf5c518, true), LANES.east, 2);
addTraffic(createPickupTruck(0x59626b), LANES.east, 16);
addTraffic(createMinibus(0x2b4c7e), LANES.west, 24);
addTraffic(createCar(0x1d7a6f), LANES.west, 12);
addTraffic(createBus(0x1f3a5f), LANES.west, -2);
addTraffic(createMotorcycle(0xc84b31), LANES.west, -16);

// lampu jalan di sisi dekat
for (let x = -28; x <= 28; x += 8) place(createStreetLamp(), x, ROAD_Z + 2.2);

function updateTraffic(dt, t) {
  if (reduceMotion) return;
  traffic.forEach((v) => {
    const step = v.lane.speed * dt;
    const m = v.model;
    m.position.x += v.lane.dir * step;
    if (m.position.x > ROAD_HALF) m.position.x -= ROAD_LOOP;
    else if (m.position.x < -ROAD_HALF) m.position.x += ROAD_LOOP;
    v.wheels.forEach((w) => { w.obj.rotation[w.axis] += w.sign * (step / w.r); });
    m.position.y = Math.sin(t * 9 + v.phase) * 0.006; // getar halus mesin
  });
}

// ============================================================================
// 4. TEAM MEMBERS (3 WANITA + 1 LAKI-LAKI)
// ============================================================================
const teamConfig = [
  { name: 'Oktya Salsabella', nim: '257006111209', gender: 'female', skinColor: 0xe6b89c, topColor: 0x1f3a5f, hijabColor: 0x1d7a6f, prop: 'clipboard', accentHex: '#1d7a6f', pos: [-2.4, 0, 1.8], rotY: 0.16 },
  { name: 'Anisa Rahmawati', nim: '257006111199', gender: 'female', skinColor: 0xdfac8c, topColor: 0xd97706, hairColor: 0x231712, hasGlasses: true, prop: 'none', accentHex: '#b45309', pos: [-1.2, 0, 2.05], rotY: 0.06 },
  { name: 'Fikka Aliysa P. T.', nim: '257006111203', gender: 'female', skinColor: 0xe8bfa5, topColor: 0x2b4c7e, hairColor: 0x181412, prop: 'wrench', accentHex: '#1f3a5f', pos: [-0.05, 0, 2.05], rotY: -0.05 },
  { name: 'Rizki M. Awaludinsyah', nim: '257006111200', gender: 'male', skinColor: 0xd9a17e, topColor: 0x335c81, hairColor: 0x141414, prop: 'clipboard', accentHex: '#c84b31', pos: [1.1, 0, 1.8], rotY: -0.18 },
];
const characters = teamConfig.map((cfg) => {
  const char = createCharacter(cfg);
  char.group.position.set(...cfg.pos);
  char.group.rotation.y = cfg.rotY;
  scene.add(char.group);
  const lbl = createLabelSprite(cfg.name, cfg.nim, cfg.accentHex);
  lbl.position.set(cfg.pos[0], 2.35, cfg.pos[2]);
  scene.add(lbl);
  return { ...char, baseY: cfg.pos[1], phase: Math.random() * Math.PI * 2 };
});

// ============================================================================
// 5. FLEET VEHICLES (ZONE KIRI)
// ============================================================================
createZonePad(-6.6, -2.2, 8.2, 5.2);

const moto = createMotorcycle(0xd97706);
moto.position.set(-9.1, 0, -1.9);
moto.rotation.y = 0.35;
const motoLbl = createLabelSprite('Sepeda Motor', '100 / 150 / 50 rb', '#b45309');
motoLbl.position.set(0, 1.85, 0);
moto.add(motoLbl);
scene.add(moto);

const minibus = createMinibus(0x1d7a6f);
minibus.position.set(-6.6, 0, -2.3);
minibus.rotation.y = 0.25;
const busLbl = createLabelSprite('Mobil Minibus', '250 / 400 / 150 rb', '#1d7a6f');
busLbl.position.set(0, 2.15, 0);
minibus.add(busLbl);
scene.add(minibus);

const pickup = createPickupTruck(0x1f3a5f);
pickup.position.set(-3.8, 0, -2.4);
pickup.rotation.y = 0.15;
const truckLbl = createLabelSprite('Truk Pickup', '400 / 600 / 250 rb', '#1f3a5f');
truckLbl.position.set(0, 2.2, 0);
pickup.add(truckLbl);
scene.add(pickup);

const extraUnit = createMotorcycle(0xc84b31);
extraUnit.position.set(-10.2, 0, -3.4);
extraUnit.rotation.y = 0.45;
extraUnit.visible = false;
scene.add(extraUnit);

// ============================================================================
// 6. 3D BAR CHART STAGE (ZONE KANAN)
// ============================================================================
createZonePad(6.2, -3.2, 6.8, 4.2);

const chartGroup = new THREE.Group();
chartGroup.position.set(6.2, 0.04, -3.2);
scene.add(chartGroup);

const barSpecs = [
  { label: 'Jasa Servis', x: -2.0 },
  { label: 'Suku Cadang', x: 0 },
  { label: 'Oli & Pelumas', x: 2.0 },
];

const SCALE = 1 / 7200;
const barPairs = barSpecs.map((spec) => {
  const costBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x1b2733, roughness: 0.42, metalness: 0.12 })
  );
  costBar.position.set(spec.x - 0.36, 0.5, 0);
  costBar.castShadow = true;
  costBar.receiveShadow = true;

  const budgetBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1, 0.62),
    new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.48, metalness: 0.1 })
  );
  budgetBar.position.set(spec.x + 0.36, 0.5, 0);
  budgetBar.castShadow = true;
  budgetBar.receiveShadow = true;

  const lbl = createLabelSprite(spec.label, '', '#1f3a5f');
  lbl.scale.set(1.75, 0.48, 1);
  lbl.position.set(spec.x, 0.25, 1.1);

  const costValue = createValueSprite();
  const budgetValue = createValueSprite();
  costValue.position.set(spec.x - 0.44, 3, 0.2);
  budgetValue.position.set(spec.x + 0.44, 3, 0.2);

  chartGroup.add(costBar, budgetBar, lbl, costValue, budgetValue);
  return { costBar, budgetBar, costValue, budgetValue, targetCostH: 2.5, targetBudgetH: 2.5 };
});

const chartTitle = createLabelSprite('Biaya vs Anggaran', 'gelap: biaya, kuning: anggaran', '#1f3a5f');
chartTitle.scale.set(2.6, 0.72, 1);
chartTitle.position.set(0, 5.0, 0);
chartGroup.add(chartTitle);

const DATA_MODES = {
  awal: {
    cost: [19250, 29500, 11500],
    budget: [20000, 29000, 12000],
    showExtra: false,
  },
  skenario: {
    cost: [20450, 31350, 12200],
    budget: [20000, 29000, 12000],
    showExtra: true,
  },
  rekomendasi: {
    cost: [20450, 31350, 12200],
    budget: [21000, 32000, 12500],
    showExtra: true,
  },
};

function applyChartMode(modeKey) {
  const mode = DATA_MODES[modeKey] ?? DATA_MODES.awal;
  barPairs.forEach((pair, idx) => {
    pair.targetCostH = mode.cost[idx] * SCALE;
    pair.targetBudgetH = mode.budget[idx] * SCALE;
    const over = mode.cost[idx] > mode.budget[idx];
    pair.costBar.material.color.setHex(over ? 0xd9391f : 0x1b2733);
    pair.costValue.userData.set(mode.cost[idx].toLocaleString('id-ID'), over ? '#d9391f' : '#1b2733', '#ffffff');
    pair.budgetValue.userData.set(mode.budget[idx].toLocaleString('id-ID'), '#f5c518');
  });
  extraUnit.visible = mode.showExtra;
}

// ============================================================================
// 7. SPATIAL 3D BOARDS (CSS3DObject anchored in 3D studio)
// ============================================================================
const BOARD_SCALE = 0.0062;

function createSpatialBoard(pos, rotY, initialHtml) {
  const el = document.createElement('div');
  el.className = 'board-3d';
  el.innerHTML = initialHtml;
  const obj = new CSS3DObject(el);
  obj.position.set(...pos);
  obj.rotation.y = rotY;
  obj.scale.setScalar(BOARD_SCALE);
  cssScene.add(obj);
  return el;
}

const centerBoardEl = createSpatialBoard(STATIONS[0].boardPos, STATIONS[0].boardRotY, STATIONS[0].html);
const vehicleBoardEl = createSpatialBoard(STATIONS[1].boardPos, STATIONS[1].boardRotY, STATIONS[1].html);
const chartBoardEl = createSpatialBoard(STATIONS[2].boardPos, STATIONS[2].boardRotY, STATIONS[2].html);

// Layar sempit atau tegak: kartu ditampilkan sebagai panel bawah, bukan di ruang 3D
const sheetEl = document.querySelector('#board-sheet');
const compact = window.matchMedia('(max-width: 820px), (orientation: portrait)');

// Tombol skenario (kartu 3D maupun panel bawah)
function onSimClick(e) {
  const btn = e.target.closest('.board-btn');
  if (!btn) return;
  btn.parentElement.querySelectorAll('.board-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
  applyChartMode(btn.dataset.sim);
}
chartBoardEl.addEventListener('click', onSimClick);
sheetEl.addEventListener('click', onSimClick);

// ============================================================================
// 7b. MESIN PERKALIAN MATRIKS: P x A = K dihitung sel demi sel
// ============================================================================
const PM = [[10, 5, 5], [15, 10, 5], [5, 10, 15]];
const AM = [[100, 150, 50], [250, 400, 150], [400, 600, 250]];
const KM = PM.map((row) => AM[0].map((_, j) => row.reduce((s, v, k) => s + v * AM[k][j], 0)));
const GREY = 0xb4b8bb, YEL = 0xf5c518, STEEL = 0x1b2733;
const engine = new THREE.Group();
engine.position.set(-1.6, 0, -6.8);
engine.scale.setScalar(1.15);
scene.add(engine);

function makeGrid(M, x, base, tag, sub) {
  const max = Math.max(...M.flat());
  const grp = new THREE.Group();
  grp.position.x = x;
  engine.add(grp);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 2.1), new THREE.MeshStandardMaterial({ color: 0xe4e6e8, roughness: 0.9 }));
  plate.position.y = 0.04;
  plate.receiveShadow = true;
  grp.add(plate);
  const cells = M.map((row, i) => row.map((v, j) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1, 0.52), new THREE.MeshStandardMaterial({ color: base, roughness: 0.8 }));
    c.position.set((j - 1) * 0.68, 0.1, (i - 1) * 0.68);
    c.scale.y = 0.001;
    c.castShadow = true;
    c.receiveShadow = true;
    c.userData.h = Math.max((v / max) * 1.9, 0.08);
    grp.add(c);
    return c;
  }));
  const l = createLabelSprite(tag, sub, '#1b2733');
  l.scale.set(1.5, 0.42, 1);
  l.position.set(0, 0.3, 1.6);
  grp.add(l);
  return cells;
}
const gP = makeGrid(PM, -2.9, GREY, 'P', 'armada');
const gA = makeGrid(AM, 0, GREY, 'A', 'tarif');
const gK = makeGrid(KM, 2.9, STEEL, 'K = P × A', 'biaya');

const eqText = document.querySelector('#eq-text');
let lastStep = -1;
function grow(c, target, k) {
  c.scale.y += (target - c.scale.y) * k;
  c.position.y = 0.08 + c.scale.y * 0.5;
}
function updateEngine(t, dt) {
  const step = Math.floor(t / 1.3) % 10; // 0..8 menghitung, 9 jeda
  const i = Math.floor(Math.min(step, 8) / 3);
  const j = Math.min(step, 8) % 3;
  const k = 1 - Math.exp(-dt * 7);
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const p = gP[a][b], q = gA[a][b], r = gK[a][b];
      p.material.color.setHex(step < 9 && a === i ? YEL : GREY);
      q.material.color.setHex(step < 9 && b === j ? YEL : GREY);
      grow(p, p.userData.h, k);
      grow(q, q.userData.h, k);
      const idx = a * 3 + b;
      r.material.color.setHex(idx === step ? YEL : STEEL);
      grow(r, idx <= step ? r.userData.h : 0.001, k);
    }
  }
  if (step !== lastStep) {
    lastStep = step;
    eqText.textContent = step < 9
      ? `K[${i + 1},${j + 1}] = ${[0, 1, 2].map((q) => PM[i][q] + '×' + AM[q][j]).join(' + ')} = ${KM[i][j].toLocaleString('id-ID')}`
      : 'Semua 9 sel K sudah terhitung';
  }
}

const sway = new THREE.Vector3();
const swayPos = new THREE.Vector3();
let mx = 0, my = 0;
window.addEventListener('pointermove', (e) => {
  mx = e.clientX / window.innerWidth - 0.5;
  my = e.clientY / window.innerHeight - 0.5;
});

// ============================================================================
// 8. SCROLL TRACK & STATION BAR NAVIGATION
// ============================================================================
const scrollTrack = document.querySelector('#scroll-track');
const stationListEl = document.querySelector('#station-list');
const btnPrev = document.querySelector('#btn-prev');
const btnNext = document.querySelector('#btn-next');
const btnReset = document.querySelector('#btn-reset');

STATIONS.forEach((st, idx) => {
  const step = document.createElement('div');
  step.className = 'track-step';
  scrollTrack.appendChild(step);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bar-btn';
  btn.textContent = st.shortLabel;
  btn.addEventListener('click', () => scrollToStation(idx));
  stationListEl.appendChild(btn);
});

let activeStation = 0;
let userOrbited = false;
const camTargetPos = new THREE.Vector3(...STATIONS[0].camera.pos);
const camTargetLook = new THREE.Vector3(...STATIONS[0].camera.target);
const tmpPosA = new THREE.Vector3();
const tmpPosB = new THREE.Vector3();
const tmpLookA = new THREE.Vector3();
const tmpLookB = new THREE.Vector3();

function setStationState(idx) {
  activeStation = idx;
  document.querySelector('#progress-fill').style.width = ((idx + 1) / STATIONS.length) * 100 + '%';
  document.querySelector('#hud-count').textContent = String(idx + 1) + ' / ' + STATIONS.length;
  document.querySelector('#eq').classList.toggle('is-on', idx === 0 || idx === 4);
  [...stationListEl.children].forEach((b, i) => b.classList.toggle('is-active', i === idx));
  btnPrev.disabled = idx === 0;
  btnNext.disabled = idx === STATIONS.length - 1;

  // Swap board content cleanly for shared studio walls
  if (idx === 0) {
    centerBoardEl.innerHTML = STATIONS[0].html;
  } else if (idx === 4) {
    centerBoardEl.innerHTML = STATIONS[4].html;
  }

  if (idx === 2) {
    chartBoardEl.innerHTML = STATIONS[2].html;
  } else if (idx === 3) {
    chartBoardEl.innerHTML = STATIONS[3].html;
  }

  sheetEl.innerHTML = STATIONS[idx].html;
  sheetEl.scrollTop = 0;

  applyChartMode(STATIONS[idx].sceneMode);
}

function scrollToStation(idx) {
  const clamped = Math.max(0, Math.min(STATIONS.length - 1, idx));
  userOrbited = false;
  window.scrollTo({ top: clamped * window.innerHeight, behavior: 'smooth' });
}

function onScroll() {
  const vh = window.innerHeight || 1;
  const progress = THREE.MathUtils.clamp(window.scrollY / vh, 0, STATIONS.length - 1);
  const nearest = Math.round(progress);
  if (nearest !== activeStation) {
    setStationState(nearest);
  }

  userOrbited = false;
  const i0 = Math.floor(progress);
  const i1 = Math.min(STATIONS.length - 1, i0 + 1);
  const alpha = progress - i0;

  tmpPosA.set(...STATIONS[i0].camera.pos);
  tmpPosB.set(...STATIONS[i1].camera.pos);
  camTargetPos.lerpVectors(tmpPosA, tmpPosB, alpha);

  tmpLookA.set(...STATIONS[i0].camera.target);
  tmpLookB.set(...STATIONS[i1].camera.target);
  camTargetLook.lerpVectors(tmpLookA, tmpLookB, alpha);
}

window.addEventListener('scroll', onScroll, { passive: true });
controls.addEventListener('start', () => {
  userOrbited = true;
});

btnPrev.addEventListener('click', () => scrollToStation(activeStation - 1));
btnNext.addEventListener('click', () => scrollToStation(activeStation + 1));
btnReset.addEventListener('click', () => {
  userOrbited = false;
  onScroll();
});

const btnFull = document.querySelector('#btn-full');
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}
btnFull.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
  btnFull.textContent = document.fullscreenElement ? 'Keluar layar penuh' : 'Layar penuh';
});

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'f' || e.key === 'F') {
    toggleFullscreen();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault();
    scrollToStation(activeStation + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault();
    scrollToStation(activeStation - 1);
  }
});

setStationState(0);
onScroll();

// ============================================================================
// 9. ANIMATION LOOP (THREE.Timer r187) & RESIZE
// ============================================================================
const timer = new THREE.Timer();
timer.connect(document);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  if (compact.matches) {
    camera.fov = 62;
    camera.setViewOffset(w, h, 0, h * 0.22, w, h); // adegan naik di atas panel
  } else {
    // layar yang lebih sempit dari 16:9 diperlebar sudutnya agar kartu tidak terpotong
    camera.fov = THREE.MathUtils.clamp(46 * Math.max(1, (16 / 9) / (w / h)), 46, 60);
    camera.clearViewOffset();
  }
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  cssRenderer.setSize(w, h);
  document.body.classList.toggle('is-compact', compact.matches);
}
window.addEventListener('resize', () => { resize(); onScroll(); });
resize();

renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1);
  const t = timer.getElapsed();

  // Idle animation for team members
  characters.forEach((c, idx) => {
    const phase = t * 1.5 + c.phase + idx * 0.2;
    c.group.position.y = c.baseY + Math.sin(phase) * 0.015;
    c.head.rotation.y = Math.sin(phase * 0.55) * 0.08;
    c.leftArm.rotation.z = -0.14 - Math.sin(phase * 0.8) * 0.03;
    c.rightArm.rotation.z = 0.14 + Math.sin(phase * 0.8) * 0.03;
  });


  // Smoothly animate 3D bar chart heights
  const barLerp = 1 - Math.exp(-dt * 6);
  barPairs.forEach((pair) => {
    const nextCostH = THREE.MathUtils.lerp(pair.costBar.scale.y, pair.targetCostH, barLerp);
    pair.costBar.scale.y = nextCostH;
    pair.costBar.position.y = nextCostH * 0.5;

    const nextBudH = THREE.MathUtils.lerp(pair.budgetBar.scale.y, pair.targetBudgetH, barLerp);
    pair.budgetBar.scale.y = nextBudH;
    pair.budgetBar.position.y = nextBudH * 0.5;
    pair.costValue.position.y = nextCostH + 0.24;
    // angka anggaran digeser ke atas agar tidak menimpa angka biaya
    pair.budgetValue.position.y = Math.max(nextBudH + 0.24, nextCostH + 0.58);
  });

  if (!userOrbited) {
    const camLerp = 1 - Math.exp(-dt * 5.5);
    sway.set(mx * 0.9 + Math.sin(t * 0.25) * 0.25, -my * 0.4, 0);
    camera.position.lerp(swayPos.copy(camTargetPos).add(sway), camLerp);
    controls.target.lerp(camTargetLook, camLerp);
  }

  updateEngine(t, dt);
  updateTraffic(dt, t);

  controls.update();
  renderer.render(scene, camera);
  cssRenderer.render(cssScene, camera);
});
