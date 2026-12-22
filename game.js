import * as THREE from 'three';

// ---------- SCENE SETUP ----------
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 80, 250);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

// ---------- LIGHTING ----------
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.5);
dirLight.position.set(50, 100, 50);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.left = -100;
dirLight.shadow.camera.right = 100;
dirLight.shadow.camera.top = 100;
dirLight.shadow.camera.bottom = -100;
scene.add(dirLight);

// ---------- GROUND ----------
const groundGeo = new THREE.PlaneGeometry(2000, 2000);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ---------- ROAD (Track) ----------
const ROAD_WIDTH = 14;
const trackLength = 600;

function createStraightRoad(x, z, length, rotationY = 0) {
  const geo = new THREE.PlaneGeometry(ROAD_WIDTH, length);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a,
    roughness: 0.9,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = rotationY;
  mesh.position.set(x, 0.02, z);
  mesh.receiveShadow = true;
  scene.add(mesh);

  // Center dashed lines
  const dashCount = Math.floor(length / 6);
  for (let i = 0; i < dashCount; i++) {
    const dashGeo = new THREE.PlaneGeometry(0.4, 2);
    const dashMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.03, -length / 2 + i * 6 + 3);
    mesh.add(dash);
  }

  // Side lines
  for (const side of [-1, 1]) {
    const lineGeo = new THREE.PlaneGeometry(0.3, length);
    const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(side * (ROAD_WIDTH / 2 - 0.3), 0.03, 0);
    mesh.add(line);
  }
}

// Simple oval-like loop built from 4 straights
createStraightRoad(0, -trackLength / 2, trackLength);       // front straight
createStraightRoad(0, trackLength / 2, trackLength);        // back straight
createStraightRoad(-trackLength / 2 + ROAD_WIDTH / 2, 0, 0); // placeholder

// Better: build a proper loop with 4 segments
// Clear previous and build clean track:
scene.children = scene.children.filter(c => !(c.isMesh && c.geometry?.parameters?.width === ROAD_WIDTH));

function buildTrack() {
  const segLen = 200;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 });

  // 4 straights forming a square loop
  const positions = [
    { x: 0, z: -segLen / 2, rot: 0 },              // north
    { x: segLen / 2, z: 0, rot: Math.PI / 2 },     // east
    { x: 0, z: segLen / 2, rot: 0 },               // south
    { x: -segLen / 2, z: 0, rot: Math.PI / 2 },    // west
  ];

  positions.forEach(p => {
    const geo = new THREE.PlaneGeometry(ROAD_WIDTH, segLen + ROAD_WIDTH);
    const road = new THREE.Mesh(geo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = p.rot;
    road.position.set(p.x, 0.02, p.z);
    road.receiveShadow = true;
    scene.add(road);

    // center line
    const dashCount = Math.floor(segLen / 6);
    for (let i = 0; i < dashCount; i++) {
      const dashGeo = new THREE.PlaneGeometry(0.4, 2.5);
      const dash = new THREE.Mesh(dashGeo, new THREE.MeshStandardMaterial({ color: 0xffffff }));
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.03, -segLen / 2 + i * 6 + 3);
      road.add(dash);
    }
  });

  // Corner circles
  const corners = [
    [-segLen / 2, -segLen / 2],
    [segLen / 2, -segLen / 2],
    [segLen / 2, segLen / 2],
    [-segLen / 2, segLen / 2],
  ];
  corners.forEach(([x, z]) => {
    const geo = new THREE.CircleGeometry(ROAD_WIDTH, 32);
    const c = new THREE.Mesh(geo, roadMat);
    c.rotation.x = -Math.PI / 2;
    c.position.set(x, 0.02, z);
    c.receiveShadow = true;
    scene.add(c);
  });
}
buildTrack();

// ---------- TREES / SCENERY ----------
function createTree(x, z) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.4, 3, 8),
    new THREE.MeshStandardMaterial({ color: 0x5d4037 })
  );
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  group.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.6, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x1b5e20 })
  );
  leaves.position.y = 4.5;
  leaves.castShadow = true;
  group.add(leaves);

  group.position.set(x, 0, z);
  scene.add(group);
}

// Scatter trees outside track
for (let i = 0; i < 120; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 140 + Math.random() * 200;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  createTree(x, z);
}

// Some trees near track edges (inside)
for (let i = 0; i < 40; i++) {
  const x = (Math.random() - 0.5) * 300;
  const z = (Math.random() - 0.5) * 300;
  if (Math.abs(x) > 30 && Math.abs(z) > 30 && Math.abs(x) < 90 && Math.abs(z) < 90) {
    createTree(x, z);
  }
}

// ---------- CAR ----------
function createCar() {
  const car = new THREE.Group();

  // Body
  const bodyGeo = new THREE.BoxGeometry(2, 0.7, 4.2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xff1744,
    metalness: 0.7,
    roughness: 0.3,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.7;
  body.castShadow = true;
  car.add(body);

  // Cabin
  const cabinGeo = new THREE.BoxGeometry(1.6, 0.6, 2);
  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    metalness: 0.9,
    roughness: 0.1,
  });
  const cabin = new THREE.Mesh(cabinGeo, cabinMat);
  cabin.position.set(0, 1.3, -0.2);
  cabin.castShadow = true;
  car.add(cabin);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.35, 16);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const wheelPositions = [
    [-1.05, 0.45, 1.4],
    [1.05, 0.45, 1.4],
    [-1.05, 0.45, -1.4],
    [1.05, 0.45, -1.4],
  ];
  const wheels = [];
  wheelPositions.forEach(pos => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(...pos);
    w.castShadow = true;
    car.add(w);
    wheels.push(w);
  });

  // Headlights
  const lightGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffcc,
    emissive: 0xffffcc,
    emissiveIntensity: 2,
  });
  [-0.6, 0.6].forEach(x => {
    const l = new THREE.Mesh(lightGeo, lightMat);
    l.position.set(x, 0.7, 2.15);
    car.add(l);
  });

  // Spotlights
  const spot = new THREE.SpotLight(0xffffee, 0, 40, Math.PI / 6, 0.5, 1);
  spot.position.set(0, 0.8, 2);
  spot.target.position.set(0, 0, 10);
  car.add(spot);
  car.add(spot.target);

  return { car, wheels };
}

const { car, wheels } = createCar();
scene.add(car);

// ---------- GAME STATE ----------
const state = {
  speed: 0,
  maxSpeed: 0.6,
  accel: 0.012,
  brake: 0.03,
  friction: 0.008,
  steering: 0,
  maxSteering: 0.035,
  rotation: 0,
  velocity: new THREE.Vector3(),
  keys: {},
  running: false,
  lap: 1,
  startTime: 0,
  passedCheckpoint: false,
};

// ---------- INPUT ----------
window.addEventListener('keydown', e => {
  state.keys[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', e => {
  state.keys[e.key.toLowerCase()] = false;
});

// ---------- HUD ----------
const speedEl = document.getElementById('speed');
const lapEl = document.getElementById('lap');
const timerEl = document.getElementById('timer');

function updateHUD() {
  const kmh = Math.round(Math.abs(state.speed) * 300);
  speedEl.textContent = `${kmh} km/h`;
  lapEl.textContent = `Lap: ${state.lap}`;

  if (state.running) {
    const t = (Date.now() - state.startTime) / 1000;
    const min = Math.floor(t / 60).toString().padStart(2, '0');
    const sec = Math.floor(t % 60).toString().padStart(2, '0');
    timerEl.textContent = `${min}:${sec}`;
  }
}

// ---------- MAIN LOOP ----------
const clock = new THREE.Clock();

function updateCar(delta) {
  const keys = state.keys;
  const forward = keys['w'] || keys['arrowup'];
  const backward = keys['s'] || keys['arrowdown'];
  const left = keys['a'] || keys['arrowleft'];
  const right = keys['d'] || keys['arrowright'];

  // Acceleration
  if (forward) {
    state.speed += state.accel;
  } else if (backward) {
    state.speed -= state.brake;
  } else {
    // friction
    if (state.speed > 0) state.speed = Math.max(0, state.speed - state.friction);
    else if (state.speed < 0) state.speed = Math.min(0, state.speed + state.friction);
  }

  state.speed = THREE.MathUtils.clamp(state.speed, -state.maxSpeed * 0.5, state.maxSpeed);

  // Steering (only when moving)
  if (Math.abs(state.speed) > 0.01) {
    const dir = state.speed > 0 ? 1 : -1;
    if (left) state.rotation += state.maxSteering * dir;
    if (right) state.rotation -= state.maxSteering * dir;
  }

  car.rotation.y = state.rotation;

  // Move car
  const dx = Math.sin(state.rotation) * state.speed;
  const dz = Math.cos(state.rotation) * state.speed;
  car.position.x += dx;
  car.position.z += dz;

  // Wheel spin
  wheels.forEach(w => {
    w.rotation.x -= state.speed * 2;
  });

  // Road boundary clamp (simple)
  const bound = 200;
  car.position.x = THREE.MathUtils.clamp(car.position.x, -bound, bound);
  car.position.z = THREE.MathUtils.clamp(car.position.z, -bound, bound);

  // Lap counter (simple: cross start line at z > 100 while heading north)
  if (car.position.z > 90 && state.passedCheckpoint) {
    state.lap++;
    state.passedCheckpoint = false;
  }
  if (car.position.z < -90) {
    state.passedCheckpoint = true;
  }
}

function updateCamera() {
  // Chase camera
  const offset = new THREE.Vector3(0, 6, -12);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), state.rotation);
  const targetPos = car.position.clone().add(offset);

  camera.position.lerp(targetPos, 0.1);

  const lookAt = car.position.clone();
  lookAt.y += 1.5;
  const lookDir = new THREE.Vector3(0, 0, 5);
  lookDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), state.rotation);
  lookAt.add(lookDir);
  camera.lookAt(lookAt);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (state.running) {
    updateCar(delta);
  }

  updateCamera();
  updateHUD();
  renderer.render(scene, camera);
}

// ---------- START ----------
document.getElementById('startBtn').addEventListener('click', () => {
  document.getElementById('startScreen').style.display = 'none';
  state.running = true;
  state.startTime = Date.now();
  state.speed = 0;
  state.rotation = 0;
  car.position.set(0, 0, -80);
});

// ---------- RESIZE ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();