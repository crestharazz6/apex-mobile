// ============================================================
//  TURBO RACER — MOBILE FRIENDLY COMPLETE FILE
// ============================================================
import * as THREE from 'three';

// ---------- RENDERER ----------
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// ---------- SCENE / CAMERA ----------
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x9bc4e0, 0.0018);
const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 2000
);
camera.position.set(0, 10, 20);

// ---------- SKY ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: {
    topColor: { value: new THREE.Color(0x0a4d8c) },
    midColor: { value: new THREE.Color(0x87ceeb) },
    bottomColor: { value: new THREE.Color(0xffe4b5) },
  },
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 midColor;
    uniform vec3 bottomColor;
    varying vec3 vWorldPos;
    void main() {
      float h = normalize(vWorldPos).y;
      vec3 col = mix(bottomColor, midColor, smoothstep(-0.1, 0.3, h));
      col = mix(col, topColor, smoothstep(0.3, 0.8, h));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), skyMat));

// ---------- LIGHTS ----------
scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x3a3a2a, 1.0));
const sun = new THREE.DirectionalLight(0xfff2d0, 3.0);
sun.position.set(120, 200, 80);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -250;
sun.shadow.camera.right = 250;
sun.shadow.camera.top = 250;
sun.shadow.camera.bottom = -250;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 600;
sun.shadow.bias = -0.0005;
scene.add(sun);

// ---------- GROUND ----------
function makeGrassTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d5a27';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const g = 60 + Math.random() * 90;
    ctx.fillStyle = `rgb(${30 + Math.random() * 20}, ${g}, ${25 + Math.random() * 15})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(120, 120);
  return tex;
}

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(3000, 3000),
  new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 1.0 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ---------- TRACK ----------
const ROAD_WIDTH = 16;
const SEG_LEN = 200;
const TRACK_HALF = SEG_LEN / 2;

function makeAsphaltTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = 30 + Math.random() * 40;
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 20);
  return tex;
}

const roadMat = new THREE.MeshStandardMaterial({
  map: makeAsphaltTexture(),
  roughness: 0.9,
  metalness: 0.05,
});

function buildStraight(x, z, rotY) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(ROAD_WIDTH, SEG_LEN + ROAD_WIDTH),
    roadMat
  );
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = rotY;
  road.position.set(x, 0.02, z);
  road.receiveShadow = true;
  scene.add(road);

  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf5f5dc, roughness: 0.7 });
  for (let i = 0; i < SEG_LEN / 8; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 3), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.031, -SEG_LEN / 2 + i * 8 + 4);
    road.add(dash);
  }
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  for (const side of [-1, 1]) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.4, SEG_LEN + ROAD_WIDTH), edgeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(side * (ROAD_WIDTH / 2 - 0.35), 0.031, 0);
    road.add(line);
  }
}

function buildCorner(x, z) {
  const road = new THREE.Mesh(new THREE.CircleGeometry(ROAD_WIDTH, 40), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.02, z);
  road.receiveShadow = true;
  scene.add(road);
}

buildStraight(0, -TRACK_HALF, 0);
buildStraight(0,  TRACK_HALF, 0);
buildStraight(-TRACK_HALF, 0, Math.PI / 2);
buildStraight( TRACK_HALF, 0, Math.PI / 2);
buildCorner(-TRACK_HALF, -TRACK_HALF);
buildCorner( TRACK_HALF, -TRACK_HALF);
buildCorner( TRACK_HALF,  TRACK_HALF);
buildCorner(-TRACK_HALF,  TRACK_HALF);

// ---------- START LINE ----------
const startGroup = new THREE.Group();
for (let i = 0; i < 20; i++) {
  const sq = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.8),
    new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffffff : 0x111111 })
  );
  sq.rotation.x = -Math.PI / 2;
  sq.position.set(-ROAD_WIDTH / 2 + i * (ROAD_WIDTH / 20) + 0.4, 0.04, 0);
  startGroup.add(sq);
}
startGroup.position.set(0, 0, -TRACK_HALF + 5);
scene.add(startGroup);

// ---------- GUARDRAILS ----------
const railMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.3 });
function buildRail(offset) {
  const segs = [
    { x: offset, z: -TRACK_HALF, rot: 0 },
    { x: -offset, z: -TRACK_HALF, rot: 0 },
    { x: offset, z: TRACK_HALF, rot: 0 },
    { x: -offset, z: TRACK_HALF, rot: 0 },
    { x: -TRACK_HALF, z: offset, rot: Math.PI / 2 },
    { x: -TRACK_HALF, z: -offset, rot: Math.PI / 2 },
    { x: TRACK_HALF, z: offset, rot: Math.PI / 2 },
    { x: TRACK_HALF, z: -offset, rot: Math.PI / 2 },
  ];
  segs.forEach(s => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, SEG_LEN), railMat);
    rail.position.set(s.x, 0.45, s.z);
    rail.rotation.y = s.rot;
    rail.castShadow = true;
    rail.receiveShadow = true;
    scene.add(rail);
  });
}
buildRail(ROAD_WIDTH / 2 + 0.4);

// ---------- TREES ----------
function createTree(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.4, 3, 8),
    new THREE.MeshStandardMaterial({ color: 0x5d4037 })
  );
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  g.add(trunk);
  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(1.8, 4.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x1b5e20 })
  );
  leaves.position.y = 5;
  leaves.castShadow = true;
  g.add(leaves);
  g.position.set(x, 0, z);
  scene.add(g);
}
for (let i = 0; i < 120; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 140 + Math.random() * 400;
  createTree(Math.cos(angle) * radius, Math.sin(angle) * radius);
}

// ---------- CAR ----------
function createCar() {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xd50000, metalness: 0.85, roughness: 0.25,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 4.4), bodyMat);
  body.position.y = 0.75; body.castShadow = true; car.add(body);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.4), bodyMat);
  hood.position.set(0, 0.95, 1.7); hood.castShadow = true; car.add(hood);

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.0), bodyMat);
  trunk.position.set(0, 0.95, -1.9); trunk.castShadow = true; car.add(trunk);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0a1a2a, metalness: 1.0, roughness: 0.05,
  });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.55, 2.0), glassMat);
  cabin.position.set(0, 1.3, -0.1); cabin.castShadow = true; car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.9), bodyMat);
  roof.position.set(0, 1.6, -0.1); car.add(roof);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.35), bodyMat);
  spoiler.position.set(0, 1.35, -2.3); car.add(spoiler);

  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 24);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.3, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xc0c0c0, metalness: 1.0, roughness: 0.2 });

  const wheels = [];
  const frontWheels = [];
  const wheelPos = [
    [-1.05, 0.48, 1.5, true],
    [ 1.05, 0.48, 1.5, true],
    [-1.05, 0.48, -1.5, false],
    [ 1.05, 0.48, -1.5, false],
  ];
  wheelPos.forEach(([x, y, z, steerable]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, y, z);
    w.castShadow = true;
    car.add(w);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    car.add(rim);
    wheels.push(w);
    if (steerable) frontWheels.push(w);
  });

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffffee, emissiveIntensity: 3,
  });
  [-0.65, 0.65].forEach(x => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.08), headMat);
    hl.position.set(x, 0.85, 2.22); car.add(hl);
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 3,
  });
  [-0.65, 0.65].forEach(x => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.08), tailMat);
    tl.position.set(x, 0.85, -2.22); car.add(tl);
  });

  const glow = new THREE.PointLight(0x00e5ff, 0.8, 6);
  glow.position.set(0, 0.3, 0); car.add(glow);

  return { car, wheels, frontWheels };
}

const { car, wheels, frontWheels } = createCar();
scene.add(car);

// ---------- STATE ----------
const state = {
  speed: 0,
  maxSpeed: 35,
  nitroMax: 50,
  accel: 14,
  brakeForce: 35,
  friction: 4,
  rotation: 0,
  steerAngle: 0,
  steerSpeed: 2.2,
  steerReturn: 4.0,
  maxSteer: 0.55,
  keys: {},
  touch: { gas: false, brake: false, left: false, right: false, nitro: false },
  running: false,
  nitro: 100,
  nitroActive: false,
  lap: 1,
  startTime: 0,
  checkpointA: false,
  checkpointB: false,
  cameraShake: 0,
};

// ---------- KEYBOARD INPUT ----------
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  state.keys[k] = true;
  if (k === ' ') e.preventDefault();
  if (k === 'r' && state.running) resetCar();
});
window.addEventListener('keyup', e => {
  state.keys[e.key.toLowerCase()] = false;
});

// ---------- TOUCH CONTROLS ----------
function bindHold(btn, prop) {
  const down = (e) => {
    e.preventDefault();
    state.touch[prop] = true;
    btn.classList.add('pressed');
  };
  const up = (e) => {
    e.preventDefault();
    state.touch[prop] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('touchstart', down, { passive: false });
  btn.addEventListener('touchend', up, { passive: false });
  btn.addEventListener('touchcancel', up, { passive: false });
  btn.addEventListener('mousedown', down);
  btn.addEventListener('mouseup', up);
  btn.addEventListener('mouseleave', up);
  btn.addEventListener('contextmenu', e => e.preventDefault());
}

const btnGas = document.getElementById('btnGas');
const btnBrake = document.getElementById('btnBrake');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnNitro = document.getElementById('btnNitro');

bindHold(btnGas, 'gas');
bindHold(btnBrake, 'brake');
bindHold(btnLeft, 'left');
bindHold(btnRight, 'right');
bindHold(btnNitro, 'nitro');

// Show touch controls if on mobile / touch device
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (isTouch) {
  document.getElementById('touchControls').classList.add('active');
}

function resetCar() {
  car.position.set(-6, 0, -TRACK_HALF + 5);
  car.rotation.set(0, 0, 0);
  state.speed = 0;
  state.rotation = 0;
  state.steerAngle = 0;
}

// ---------- HUD ----------
const speedEl = document.getElementById('speed');
const lapEl = document.getElementById('lap');
const timerEl = document.getElementById('timer');
const nitroBar = document.getElementById('nitroBar');

function updateHUD() {
  speedEl.textContent = Math.round(Math.abs(state.speed) * 3.6);
  lapEl.textContent = `LAP ${state.lap}`;
  if (state.running) {
    const t = (Date.now() - state.startTime) / 1000;
    timerEl.textContent =
      `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  }
  nitroBar.style.width = `${state.nitro}%`;
}

// ---------- SOUND ----------
let audioCtx, engineOsc, engineGain, engineFilter;

function initAudio() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = audioCtx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 60;
    engineFilter = audioCtx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 400;
    engineGain = audioCtx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(engineFilter).connect(engineGain).connect(audioCtx.destination);
    engineOsc.start();
  } catch (e) {
    console.warn('Audio init failed', e);
  }
}

function updateEngineSound() {
  if (!audioCtx || !state.running) return;
  const ratio = Math.min(Math.abs(state.speed) / state.maxSpeed, 1.5);
  engineOsc.frequency.setTargetAtTime(60 + ratio * 260, audioCtx.currentTime, 0.05);
  engineFilter.frequency.setTargetAtTime(400 + ratio * 1500, audioCtx.currentTime, 0.05);
  engineGain.gain.setTargetAtTime(0.04 + ratio * 0.1, audioCtx.currentTime, 0.1);
}

// ---------- CAR UPDATE ----------
function updateCar(delta) {
  const k = state.keys;
  const t = state.touch;

  const forward = k['w'] || k['arrowup'] || t.gas;
  const brakeKey = k['s'] || k['arrowdown'] || k[' '] || t.brake;
  const left = k['a'] || k['arrowleft'] || t.left;
  const right = k['d'] || k['arrowright'] || t.right;
  const nitroKey = k['shift'] || t.nitro;

  if (nitroKey && state.nitro > 0 && forward) {
    state.nitroActive = true;
    state.nitro = Math.max(0, state.nitro - 25 * delta);
  } else {
    state.nitroActive = false;
    state.nitro = Math.min(100, state.nitro + 8 * delta);
  }

  const curMax = state.nitroActive ? state.nitroMax : state.maxSpeed;

  if (forward) state.speed += state.accel * (state.nitroActive ? 1.8 : 1) * delta * 30;

  if (brakeKey) {
    if (state.speed > 0) state.speed -= state.brakeForce * delta * 30;
    else state.speed -= state.accel * 0.6 * delta * 30;
  }

  if (!forward && !brakeKey) {
    if (state.speed > 0) state.speed = Math.max(0, state.speed - state.friction * delta * 30);
    if (state.speed < 0) state.speed = Math.min(0, state.speed + state.friction * delta * 30);
  }

  state.speed = THREE.MathUtils.clamp(state.speed, -10, curMax);

  const speedFactor = Math.min(Math.abs(state.speed) / 8, 1);
  const steerInput = (left ? 1 : 0) - (right ? 1 : 0);

  if (steerInput !== 0 && Math.abs(state.speed) > 0.5) {
    state.steerAngle = THREE.MathUtils.lerp(
      state.steerAngle,
      steerInput * state.maxSteer,
      state.steerSpeed * delta * 3
    );
  } else {
    state.steerAngle = THREE.MathUtils.lerp(state.steerAngle, 0, state.steerReturn * delta * 3);
  }

  const dir = state.speed >= 0 ? 1 : -1;
  state.rotation += state.steerAngle * delta * 2.2 * speedFactor * dir;

  const forwardVec = new THREE.Vector3(
    -Math.sin(state.rotation), 0, -Math.cos(state.rotation)
  );
  car.position.addScaledVector(forwardVec, state.speed * delta);
  car.rotation.y = state.rotation;

  frontWheels.forEach(w => { w.rotation.y = state.steerAngle * 0.8; });
  wheels.forEach(w => { w.rotation.x -= state.speed * delta * 2.5; });

  car.rotation.z = THREE.MathUtils.lerp(
    car.rotation.z, -state.steerAngle * 0.15 * speedFactor, 0.15
  );

  const limit = TRACK_HALF + ROAD_WIDTH / 2 + 3;
  if (Math.abs(car.position.x) > limit) {
    car.position.x = Math.sign(car.position.x) * limit;
    state.speed *= 0.7;
  }
  if (Math.abs(car.position.z) > limit) {
    car.position.z = Math.sign(car.position.z) * limit;
    state.speed *= 0.7;
  }

  if (car.position.z < -TRACK_HALF && !state.checkpointA) state.checkpointA = true;
  if (car.position.z > TRACK_HALF && state.checkpointA) state.checkpointB = true;
  if (car.position.z < -TRACK_HALF && state.checkpointB) {
    state.lap++;
    state.startTime = Date.now();
    state.checkpointA = false;
    state.checkpointB = false;
  }

  state.cameraShake = state.nitroActive ? 0.15 : 0;
}

// ---------- CAMERA ----------
function updateCamera() {
  const off = new THREE.Vector3(0, 7, 14);
  off.applyAxisAngle(new THREE.Vector3(0, 1, 0), state.rotation);
  const desired = car.position.clone().add(off);
  camera.position.lerp(desired, 0.12);

  if (state.cameraShake > 0) {
    camera.position.x += (Math.random() - 0.5) * state.cameraShake;
    camera.position.y += (Math.random() - 0.5) * state.cameraShake;
  }

  const look = car.position.clone();
  look.y += 2;
  const fwd = new THREE.Vector3(0, 0, -8);
  fwd.applyAxisAngle(new THREE.Vector3(0, 1, 0), state.rotation);
  look.add(fwd);
  camera.lookAt(look);
}

// ---------- COUNTDOWN ----------
const countdownEl = document.getElementById('countdown');

function startCountdown() {
  const steps = ['3', '2', '1', 'GO!'];
  let i = 0;
  countdownEl.classList.add('show');
  const show = () => {
    if (i >= steps.length) {
      countdownEl.classList.remove('show', 'go');
      state.running = true;
      state.startTime = Date.now();
      state.lap = 1;
      return;
    }
    countdownEl.textContent = steps[i];
    countdownEl.classList.toggle('go', steps[i] === 'GO!');
    i++;
    setTimeout(show, 900);
  };
  show();
}

// ---------- MAIN LOOP ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  if (state.running) updateCar(delta);
  updateCamera();
  updateHUD();
  updateEngineSound();
  renderer.render(scene, camera);
}

// ---------- START BUTTON ----------
function handleStart(e) {
  if (e) e.preventDefault();
  document.getElementById('startScreen').style.display = 'none';
  if (!audioCtx) initAudio();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  resetCar();
  startCountdown();
}
const startBtn = document.getElementById('startBtn');
startBtn.addEventListener('click', handleStart);
startBtn.addEventListener('touchend', handleStart, { passive: false });

// ---------- RESIZE ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- INIT ----------
resetCar();
animate();