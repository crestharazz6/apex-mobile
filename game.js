import * as THREE from 'three';

// =====================================================
//  SCENE / RENDERER
// =====================================================
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x9bc4e0, 0.0018);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);

// =====================================================
//  SKY (gradient dome)
// =====================================================
const skyGeo = new THREE.SphereGeometry(1200, 32, 16);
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
scene.add(new THREE.Mesh(skyGeo, skyMat));

// =====================================================
//  LIGHTING
// =====================================================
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

// subtle fill
const fill = new THREE.DirectionalLight(0x88b8ff, 0.5);
fill.position.set(-80, 60, -80);
scene.add(fill);

// =====================================================
//  GROUND (with grass texture)
// =====================================================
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
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

const groundMat = new THREE.MeshStandardMaterial({
  map: makeGrassTexture(),
  roughness: 1.0,
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// =====================================================
//  ROAD / TRACK
// =====================================================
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
  // subtle cracks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 25; i++) {
    ctx.beginPath();
    let x = Math.random() * 512, y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) {
      x += (Math.random() - 0.5) * 40;
      y += (Math.random() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 20);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

const ROAD_WIDTH = 16;
const SEG_LEN = 200; // each straight segment length
const TRACK_HALF = SEG_LEN / 2;

const asphaltTex = makeAsphaltTexture();
const roadMat = new THREE.MeshStandardMaterial({
  map: asphaltTex,
  roughness: 0.9,
  metalness: 0.05,
});

function buildStraight(x, z, rotationY) {
  const geo = new THREE.PlaneGeometry(ROAD_WIDTH, SEG_LEN + ROAD_WIDTH);
  const road = new THREE.Mesh(geo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = rotationY;
  road.position.set(x, 0.02, z);
  road.receiveShadow = true;
  scene.add(road);

  // center dashes
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf5f5dc, roughness: 0.7 });
  for (let i = 0; i < SEG_LEN / 8; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 3), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.031, -SEG_LEN / 2 + i * 8 + 4);
    road.add(dash);
  }
  // edge lines
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  for (const side of [-1, 1]) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.4, SEG_LEN + ROAD_WIDTH), edgeMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(side * (ROAD_WIDTH / 2 - 0.35), 0.031, 0);
    road.add(line);
  }
}

function buildCorner(x, z) {
  const geo = new THREE.CircleGeometry(ROAD_WIDTH, 40);
  const road = new THREE.Mesh(geo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.02, z);
  road.receiveShadow = true;
  scene.add(road);
}

// 4 straights
buildStraight(0, -TRACK_HALF, 0);          // north
buildStraight(0,  TRACK_HALF, 0);          // south
buildStraight(-TRACK_HALF, 0, Math.PI/2);  // west
buildStraight( TRACK_HALF, 0, Math.PI/2);  // east

// 4 corners
buildCorner(-TRACK_HALF, -TRACK_HALF);
buildCorner( TRACK_HALF, -TRACK_HALF);
buildCorner( TRACK_HALF,  TRACK_HALF);
buildCorner(-TRACK_HALF,  TRACK_HALF);

// ---------- Start / Finish line ----------
const startLineMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
const startGroup = new THREE.Group();
for (let i = 0; i < 20; i++) {
  const sq = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.8),
    new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffffff : 0x111111 })
  );
  sq.rotation.x = -Math.PI / 2;
  sq.position.set(-ROAD_WIDTH/2 + i * (ROAD_WIDTH/20) + 0.4, 0.04, 0);
  startGroup.add(sq);
}
startGroup.position.set(0, 0, -TRACK_HALF + 5);
scene.add(startGroup);

// ---------- Guardrails ----------
function buildRail(offset) {
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xdddddd,
    metalness: 0.9,
    roughness: 0.3,
  });
  const segs = [
    { x: offset, z: -TRACK_HALF, len: SEG_LEN, rot: 0 },
    { x: -offset, z: -TRACK_HALF, len: SEG_LEN, rot: 0 },
    { x: offset, z: TRACK_HALF, len: SEG_LEN, rot: 0 },
    { x: -offset, z: TRACK_HALF, len: SEG_LEN, rot: 0 },
    { x: -TRACK_HALF, z: offset, len: SEG_LEN, rot: Math.PI / 2 },
    { x: -TRACK_HALF, z: -offset, len: SEG_LEN, rot: Math.PI / 2 },
    { x: TRACK_HALF, z: offset, len: SEG_LEN, rot: Math.PI / 2 },
    { x: TRACK_HALF, z: -offset, len: SEG_LEN, rot: Math.PI / 2 },
  ];
  segs.forEach(s => {
    const geo = new THREE.BoxGeometry(0.25, 0.9, s.len);
    const rail = new THREE.Mesh(geo, railMat);
    rail.position.set(s.x, 0.45, s.z);
    rail.rotation.y = s.rot;
    rail.castShadow = true;
    rail.receiveShadow = true;
    scene.add(rail);
  });
}
buildRail(ROAD_WIDTH / 2 + 0.4);