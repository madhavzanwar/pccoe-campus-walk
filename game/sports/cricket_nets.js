// 3D Green Cricket Practice Net Cage & playable batting mini-game for PCCOE Campus Walk.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, scoreBoard, stumps as staticStumps, bench, bag, bottle } from './ground_props.js';
import { Y0 } from './ground_move.js';
import {
  PITCH_LEN, PITCH_HALF_W, CREASE_FRONT, STUMP_HALF_W, STUMP_H, IMPACT_Z, RELEASE,
  NET_DIMS, POWER_MODES, STYLE_IDS, STYLES, DIFFICULTY,
  makeRng, clamp, aimToDeg, degToAim, powerOf, shotName, sampleAtT,
  planDelivery, evaluateShot, simulateNetBall, evaluateMiss, createSession
} from './cricket_net_engine.js';

// Exact verified campus placement inside RED polygon (clear of volleyball, east fence, cars, fielders)
const NC = [97.45, 83.75];
const U = [0.04968, 0.99877]; // +lz forward (north along RED[1]->RED[2])
const R = [0.99877, -0.04968]; // +lx right (east)
const YAW = Math.atan2(R[1], R[0]);

const HALF_W = NET_DIMS.halfW;
const Z_MIN = NET_DIMS.backZ;
const Z_MAX = NET_DIMS.frontZ;
const CAGE_H = NET_DIMS.height;
const DOOR_MAX_X = -0.5; // open doorway lx in [-2.3, -0.5] on south wall (1.8 m wide)
const BOWL_Z = PITCH_LEN;
const MAT_HALF_W = PITCH_HALF_W;
const CREASE_Z = CREASE_FRONT;
const STUMP_W = STUMP_HALF_W;
const STUMP_HEIGHT = STUMP_H;
const MAT_Y = 0.036;
const BALL_R = 0.048;

const mapXY = (lx, lz) => [
  NC[0] + R[0] * lx + U[0] * (lz - 10.45),
  NC[1] + R[1] * lx + U[1] * (lz - 10.45),
];
const W3 = (lx, ly, lz) => {
  const [x, y] = mapXY(lx, lz);
  return new THREE.Vector3(x, Y0 + ly, -y);
};
// Engine uses +x = off side, -x = leg side; right-handed batter facing north has off on west (-lx) & leg on east (+lx).
const E3 = (ex, ey, ez) => W3(-ex, ey, ez);

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const CHALLENGE_BALLS = 12;
const CHALLENGE_TARGET = { easy: 18, medium: 24, hard: 30 };

const makeCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};

// Seeded tiny PRNG for deterministic procedural textures
let texSeed = 42;
const trnd = () => { texSeed = (texSeed * 16807) % 2147483647; return texSeed / 2147483647; };

// ---------- Procedural Canvas Textures ----------
function shadeNetTexture(roof = false) {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = roof ? 'rgba(26, 112, 58, 0.34)' : 'rgba(22, 102, 54, 0.58)';
  g.fillRect(0, 0, 128, 128);
  // Knitted HDPE shade-net weave threads
  for (let i = 0; i < 32; i++) {
    const gr = roof ? 104 + trnd() * 32 : 88 + trnd() * 38;
    const rd = 16 + trnd() * 20;
    const bl = 42 + trnd() * 22;
    g.fillStyle = `rgba(${rd | 0},${gr | 0},${bl | 0},${roof ? 0.65 : 0.88})`;
    g.fillRect(i * 4, 0, roof ? 1.5 : 2.1, 128);
    g.fillRect(0, i * 4, 128, roof ? 1.4 : 1.9);
  }
  // Faint diagonal reinforcement filament
  g.strokeStyle = roof ? 'rgba(18, 72, 38, 0.28)' : 'rgba(12, 58, 30, 0.32)';
  g.lineWidth = 1;
  for (let i = -128; i < 256; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function coirMatTexture() {
  const W = 256, H = 1024;
  const [c, g] = makeCanvas(W, H);
  // Rich natural green-brown coir matting base
  g.fillStyle = '#5c6e44';
  g.fillRect(0, 0, W, H);
  // Woven coir ribbing
  for (let y = 0; y < H; y += 4) {
    const shade = (y / 4) % 2 === 0 ? 0.10 : -0.06;
    g.fillStyle = shade > 0 ? `rgba(195,180,122,${shade})` : `rgba(38,48,26,${-shade})`;
    g.fillRect(0, y, W, 2);
  }
  for (let x = 0; x < W; x += 6) {
    g.fillStyle = x % 12 === 0 ? 'rgba(165,148,96,0.08)' : 'rgba(30,42,20,0.07)';
    g.fillRect(x, 0, 2, H);
  }
  // Organic fiber speckles
  for (let i = 0; i < 9000; i++) {
    const x = trnd() * W, y = trnd() * H;
    g.fillStyle = trnd() < 0.5 ? `rgba(182,162,102,${0.06 + trnd() * 0.12})` : `rgba(42,56,28,${0.05 + trnd() * 0.12})`;
    g.fillRect(x, y, 1 + trnd() * 2.5, 1 + trnd() * 2.5);
  }
  // Subtle worn tan patches around popping creases & good-length landing zone
  const wear = (px, py, rx, ry, a) => {
    const grad = g.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry));
    grad.addColorStop(0, `rgba(154,128,84,${a})`);
    grad.addColorStop(1, 'rgba(154,128,84,0)');
    g.save();
    g.translate(px, py);
    g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    g.fillStyle = grad;
    g.beginPath(); g.arc(0, 0, Math.max(rx, ry), 0, TAU); g.fill();
    g.restore();
  };
  wear(W * 0.5, H * 0.11, 56, 36, 0.42); // Striker footmarks
  wear(W * 0.5, H * 0.89, 54, 40, 0.36); // Bowler follow-through
  wear(W * 0.5, H * 0.31, 48, 72, 0.24); // Good length landing patch
  wear(W * 0.42, H * 0.26, 26, 40, 0.18);
  wear(W * 0.58, H * 0.29, 26, 40, 0.16);
  // Stitched canvas border strips along left & right edges
  g.fillStyle = '#2e3c28';
  g.fillRect(0, 0, 10, H);
  g.fillRect(W - 10, 0, 10, H);
  g.fillStyle = 'rgba(232,226,204,0.45)';
  for (let y = 8; y < H; y += 14) { g.fillRect(4, y, 2, 7); g.fillRect(W - 6, y, 2, 7); }
  // Crisp white painted creases mapped from mat lz in [-1.24, 21.36] (len = 22.6 m)
  const zMin = -1.24, zLen = 22.6;
  const toV = lz => (1 - (lz - zMin) / zLen) * H;
  const toX = lx => ((lx + MAT_HALF_W) / (MAT_HALF_W * 2)) * W;
  g.strokeStyle = 'rgba(246, 244, 236, 0.94)';
  g.lineWidth = 4.2;
  const drawEndCreases = (stumpZ, dir) => {
    const popZ = stumpZ + dir * CREASE_Z;
    // Bowling crease
    g.beginPath(); g.moveTo(toX(-1.32), toV(stumpZ)); g.lineTo(toX(1.32), toV(stumpZ)); g.stroke();
    // Popping crease (extended full width of mat for crisp look)
    g.beginPath(); g.moveTo(toX(-1.46), toV(popZ)); g.lineTo(toX(1.46), toV(popZ)); g.stroke();
    // Return creases
    for (const sx of [-1.32, 1.32]) {
      g.beginPath(); g.moveTo(toX(sx), toV(popZ)); g.lineTo(toX(sx), toV(stumpZ - dir * 1.15)); g.stroke();
    }
    // Stump dot guides
    g.fillStyle = 'rgba(255,255,255,0.65)';
    for (const sx of [-STUMP_W, 0, STUMP_W]) {
      g.beginPath(); g.arc(toX(sx), toV(stumpZ), 2.5, 0, TAU); g.fill();
    }
  };
  drawEndCreases(0, 1);
  drawEndCreases(BOWL_Z, -1);
  // Subtle length guide stripes for practice feel (faint chalk dashes at 4m, 6m, 8m)
  g.strokeStyle = 'rgba(255,248,215,0.28)';
  g.lineWidth = 2;
  g.setLineDash([8, 10]);
  for (const lz of [4, 6, 8]) {
    g.beginPath(); g.moveTo(toX(-1.15), toV(lz)); g.lineTo(toX(1.15), toV(lz)); g.stroke();
  }
  g.setLineDash([]);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function ballTexture() {
  const [c, g] = makeCanvas(128, 64);
  g.fillStyle = '#9e1920';
  g.fillRect(0, 0, 128, 64);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = trnd() < 0.5 ? 'rgba(220,60,60,0.12)' : 'rgba(60,6,10,0.18)';
    g.fillRect(trnd() * 128, trnd() * 64, 2, 2);
  }
  // White stitched cricket seam band
  g.fillStyle = '#c4a67c';
  g.fillRect(0, 29, 128, 6);
  g.strokeStyle = '#f8f4ea';
  g.lineWidth = 2;
  g.setLineDash([4, 3]);
  g.beginPath(); g.moveTo(0, 28); g.lineTo(128, 28); g.stroke();
  g.beginPath(); g.moveTo(0, 36); g.lineTo(128, 36); g.stroke();
  g.setLineDash([]);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function bannerTexture(text, sub = '', fg = 'rgba(255,255,255,0.88)', accent = 'rgba(250,204,21,0.75)') {
  const [c, g] = makeCanvas(512, 256);
  g.clearRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(14, 58, 32, 0.24)';
  g.fillRect(10, 10, 492, 236);
  g.strokeStyle = accent;
  g.lineWidth = 6;
  g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = sub ? '800 108px Inter, Arial, sans-serif' : '800 120px Inter, Arial, sans-serif';
  g.fillText(text, 256, sub ? 112 : 128);
  if (sub) {
    g.fillStyle = accent;
    g.font = '700 42px Inter, Arial, sans-serif';
    g.fillText(sub, 256, 194);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function signTexture(title, sub) {
  const [c, g] = makeCanvas(512, 192);
  g.fillStyle = '#154c2e';
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#f2ede0';
  g.lineWidth = 10;
  g.strokeRect(10, 10, 492, 172);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '800 52px Inter, Arial, sans-serif';
  g.fillText(title, 256, 76);
  g.fillStyle = '#fde68a';
  g.font = '700 26px Inter, Arial, sans-serif';
  g.fillText(sub, 256, 134);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Build a subtly sagging quad-strip net wall between W3(a) and W3(b)
function makeNetWall(ax, az, bx, bz, h0, h1, bays, mat, sagTop = 0.06, bowMid = 0.04) {
  const len = Math.hypot(bx - ax, bz - az);
  const segs = Math.max(4, bays * 5);
  const nx = -(bz - az) / (len || 1), nz = (bx - ax) / (len || 1);
  const p = [], uv = [], ix = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const bayPhase = (t * bays) % 1;
    const sag = sagTop * Math.sin(bayPhase * Math.PI);
    const bow = bowMid * Math.sin(bayPhase * Math.PI);
    const lx = ax + (bx - ax) * t + nx * bow * 0.5;
    const lz = az + (bz - az) * t + nz * bow * 0.5;
    const xBottom = ax + (bx - ax) * t;
    const zBottom = az + (bz - az) * t;
    const wB = W3(xBottom, h0, zBottom);
    const wM = W3(lx, (h0 + h1 - sag) * 0.5, lz);
    const wT = W3(xBottom, h1 - sag, zBottom);
    p.push(wB.x, wB.y, wB.z, wM.x, wM.y, wM.z, wT.x, wT.y, wT.z);
    uv.push(t * len * 1.4, 0, t * len * 1.4, (h1 - h0) * 0.7, t * len * 1.4, (h1 - h0) * 1.4);
    if (i < segs) {
      const k = i * 3;
      ix.push(k, k + 3, k + 4, k, k + 4, k + 1);
      ix.push(k + 1, k + 4, k + 5, k + 1, k + 5, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  m.renderOrder = 2;
  return m;
}

function makeRoofNet(mat) {
  const segX = 8, segZ = 24;
  const p = [], uv = [], ix = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const tz = iz / segZ;
    const lz = Z_MIN + (Z_MAX - Z_MIN) * tz;
    const bayPhase = (tz * 6) % 1;
    const sagZ = 0.08 * Math.sin(bayPhase * Math.PI);
    for (let ix0 = 0; ix0 <= segX; ix0++) {
      const tx = ix0 / segX;
      const lx = -HALF_W + HALF_W * 2 * tx;
      const sagX = 0.14 * Math.sin(tx * Math.PI);
      const v = W3(lx, CAGE_H - sagX - sagZ, lz);
      p.push(v.x, v.y, v.z);
      uv.push(tx * HALF_W * 2 * 1.2, tz * (Z_MAX - Z_MIN) * 1.2);
    }
  }
  const row = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix0 = 0; ix0 < segX; ix0++) {
      const a = iz * row + ix0;
      ix.push(a, a + 1, a + row + 1, a, a + row + 1, a + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 2;
  return m;
}

// ---------- Articulated Procedural Bowler ----------
function makeBowlerRig() {
  const root = new THREE.Group();
  const mSkin = new THREE.MeshStandardMaterial({ color: '#a8704b', roughness: 0.72 });
  const mKit = new THREE.MeshStandardMaterial({ color: '#eef3f7', roughness: 0.78 });
  const mAccent = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.6 });
  const mShoe = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
  const mHair = new THREE.MeshStandardMaterial({ color: '#1f1b18', roughness: 0.9 });
  const mBall = new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.42 });

  const addPart = (parent, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  const hips = new THREE.Group();
  hips.position.y = 0.96;
  root.add(hips);

  // Pelvis & torso
  addPart(hips, new RoundedBoxGeometry(0.32, 0.16, 0.20, 3, 0.05), mKit, 0, 0, 0);
  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);
  addPart(torso, new RoundedBoxGeometry(0.36, 0.48, 0.22, 3, 0.06), mKit, 0, 0.24, 0);
  // College blue shoulder stripes
  addPart(torso, new THREE.BoxGeometry(0.37, 0.06, 0.23), mAccent, 0, 0.42, 0);
  addPart(torso, new THREE.BoxGeometry(0.18, 0.10, 0.015), mAccent, 0, 0.31, 0.115);

  // Head + cap/hair
  const head = new THREE.Group();
  head.position.y = 0.56;
  torso.add(head);
  addPart(head, new THREE.CylinderGeometry(0.055, 0.062, 0.09, 10), mSkin, 0, -0.02, 0);
  addPart(head, new THREE.SphereGeometry(0.115, 16, 12), mSkin, 0, 0.11, 0);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.121, 16, 10, 0, TAU, 0, Math.PI * 0.58), mHair);
  hair.position.set(0, 0.12, -0.01);
  hair.castShadow = true;
  head.add(hair);

  // Legs (pivot at hip)
  const mkLeg = sx => {
    const g = new THREE.Group();
    g.position.set(sx * 0.105, -0.04, 0);
    hips.add(g);
    addPart(g, new THREE.CapsuleGeometry(0.072, 0.30, 6, 10), mKit, 0, -0.22, 0);
    const shin = new THREE.Group();
    shin.position.set(0, -0.44, 0);
    g.add(shin);
    addPart(shin, new THREE.CapsuleGeometry(0.060, 0.30, 6, 10), mKit, 0, -0.22, 0);
    const shoe = addPart(shin, new RoundedBoxGeometry(0.105, 0.075, 0.24, 2, 0.025), mShoe, 0, -0.43, 0.045);
    addPart(shin, new THREE.BoxGeometry(0.108, 0.024, 0.08), mAccent, 0, -0.43, 0.02);
    void shoe;
    return { hip: g, knee: shin };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // Arms (pivot at shoulder)
  const mkArm = sx => {
    const g = new THREE.Group();
    g.position.set(sx * 0.23, 0.42, 0);
    torso.add(g);
    addPart(g, new THREE.CapsuleGeometry(0.052, 0.22, 5, 10), mKit, 0, -0.10, 0);
    const fore = new THREE.Group();
    fore.position.set(0, -0.26, 0);
    g.add(fore);
    addPart(fore, new THREE.CapsuleGeometry(0.042, 0.22, 5, 10), mSkin, 0, -0.13, 0);
    addPart(fore, new THREE.SphereGeometry(0.042, 10, 8), mSkin, 0, -0.28, 0);
    return { sh: g, el: fore };
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // Red ball held in right bowling hand until release
  const heldBall = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 14, 12), mBall);
  heldBall.position.set(0, -0.32, 0.02);
  armR.el.add(heldBall);

  // Bowler faces local +Z; rotate so local +Z points toward striker (along -U)
  const faceStriker = () => { root.rotation.y = YAW + Math.PI; };
  faceStriker();

  const setIdle = t => {
    hips.position.y = 0.96 + Math.sin(t * 2.2) * 0.012;
    torso.rotation.set(0.06, 0, 0);
    legL.hip.rotation.x = -0.06; legL.knee.rotation.x = 0.1;
    legR.hip.rotation.x = 0.06; legR.knee.rotation.x = 0.08;
    armL.sh.rotation.set(0.18 + Math.sin(t * 2.2) * 0.04, 0, -0.12);
    armL.el.rotation.x = -0.35;
    armR.sh.rotation.set(0.28 + Math.sin(t * 2.2) * 0.05, 0, 0.14);
    armR.el.rotation.x = -0.75;
    heldBall.visible = true;
  };

  const setRunup = (u, cycle) => {
    // u in [0, 1] across runup; release happens near u = 0.88
    const stride = Math.sin(cycle * TAU);
    hips.position.y = 0.94 + Math.abs(Math.cos(cycle * TAU)) * 0.08;
    if (u < 0.72) {
      torso.rotation.set(0.24, Math.sin(cycle * TAU) * 0.12, 0);
      legL.hip.rotation.x = stride * 0.65;
      legL.knee.rotation.x = Math.max(0, -stride) * 0.85 + 0.15;
      legR.hip.rotation.x = -stride * 0.65;
      legR.knee.rotation.x = Math.max(0, stride) * 0.85 + 0.15;
      armL.sh.rotation.set(-stride * 0.55, 0, -0.15);
      armL.el.rotation.x = -1.1;
      armR.sh.rotation.set(stride * 0.55, 0, 0.15);
      armR.el.rotation.x = -1.15;
      heldBall.visible = true;
    } else {
      // Classic over-arm gather & release action
      const p = clamp((u - 0.72) / 0.28, 0, 1);
      const jump = Math.sin(p * Math.PI) * 0.16;
      hips.position.y = 0.95 + jump;
      torso.rotation.set(0.10 + p * 0.48, (1 - p) * -0.55 + p * 0.35, -0.12 * Math.sin(p * Math.PI));
      legL.hip.rotation.x = -0.45 * Math.sin(p * Math.PI) - 0.15;
      legL.knee.rotation.x = 0.22;
      legR.hip.rotation.x = 0.55 * (1 - p) - 0.35 * p;
      legR.knee.rotation.x = 0.45;
      // Non-bowling arm drives high then pulls down
      armL.sh.rotation.set(-2.35 + p * 2.1, 0, -0.2);
      armL.el.rotation.x = -0.4;
      // Bowling arm wheels backward & over the top
      armR.sh.rotation.set(-p * Math.PI * 1.65 - 0.35, 0, 0.08);
      armR.el.rotation.x = -0.12;
      heldBall.visible = p < 0.76;
    }
  };

  const setFollowThrough = u => {
    const p = clamp(u, 0, 1);
    hips.position.y = 0.94 - Math.sin(p * Math.PI) * 0.04;
    torso.rotation.set(0.58 * (1 - p) + 0.08 * p, 0.35 * (1 - p), 0);
    armR.sh.rotation.set(-Math.PI * 1.85 * (1 - p) + 0.25 * p, 0, 0.16);
    armR.el.rotation.x = -0.45;
    armL.sh.rotation.set(-0.2 + 0.35 * p, 0, -0.14);
    legL.hip.rotation.x = -0.22 * (1 - p);
    legR.hip.rotation.x = 0.28 * (1 - p);
    heldBall.visible = false;
  };

  return { root, faceStriker, setIdle, setRunup, setFollowThrough, ballMaterial: mBall };
}

// ---------- Procedural Willow Bat & Batter Silhouette ----------
function makeBatterRig() {
  const root = new THREE.Group();
  const mKit = new THREE.MeshStandardMaterial({ color: '#f3f6f8', roughness: 0.78 });
  const mPad = new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: 0.6 });
  const mHelm = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.42, metalness: 0.25 });
  const mGrille = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.75 });
  const mSkin = new THREE.MeshStandardMaterial({ color: '#b57b52', roughness: 0.72 });
  const mGlove = new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.6 });
  const mWillow = new THREE.MeshStandardMaterial({ color: '#d7b47c', roughness: 0.62 });
  const mGrip = new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.85 });

  // Body (shown clearly in Side/Wide net view; hidden in Behind-Batter view so view is unobstructed)
  const body = new THREE.Group();
  root.add(body);
  const addP = (p, g, m, x, y, z) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = true; p.add(mesh); return mesh; };
  // Batting stance: sideways, chest facing west (-lx), left shoulder toward north (+lz)
  addP(body, new RoundedBoxGeometry(0.18, 0.46, 0.30, 3, 0.05), mPad, -0.05, 0.26, -0.14);
  addP(body, new RoundedBoxGeometry(0.18, 0.46, 0.30, 3, 0.05), mPad, 0.05, 0.26, 0.14);
  addP(body, new RoundedBoxGeometry(0.24, 0.38, 0.34, 3, 0.06), mKit, 0, 0.72, 0);
  const torso = new THREE.Group();
  torso.position.set(0, 0.90, 0);
  body.add(torso);
  addP(torso, new RoundedBoxGeometry(0.23, 0.48, 0.36, 3, 0.06), mKit, 0, 0.24, 0);
  // Helmet
  const helm = new THREE.Group();
  helm.position.set(-0.02, 0.62, -0.06);
  torso.add(helm);
  addP(helm, new THREE.SphereGeometry(0.11, 14, 10), mSkin, 0, 0, 0);
  addP(helm, new THREE.SphereGeometry(0.132, 16, 12), mHelm, 0, 0.02, 0);
  addP(helm, new THREE.BoxGeometry(0.08, 0.018, 0.16), mHelm, -0.03, 0.04, -0.13);
  addP(helm, new THREE.BoxGeometry(0.12, 0.075, 0.03), mGrille, 0.0, -0.03, -0.13);

  // Pivoting Bat Rig (always visible in BOTH views!)
  const batPivot = new THREE.Group();
  batPivot.position.set(-0.18, 0.96, 0.16);
  root.add(batPivot);
  // Handle
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.29, 10), mGrip);
  handle.position.set(0, -0.14, 0);
  handle.castShadow = true;
  batPivot.add(handle);
  // Gloves gripping handle
  addP(batPivot, new THREE.SphereGeometry(0.048, 10, 8), mGlove, 0, -0.06, 0);
  addP(batPivot, new THREE.SphereGeometry(0.046, 10, 8), mGlove, 0, -0.16, 0);
  // English willow blade
  const blade = new THREE.Mesh(new RoundedBoxGeometry(0.108, 0.56, 0.044, 2, 0.008), mWillow);
  blade.position.set(0, -0.54, 0);
  blade.castShadow = true;
  batPivot.add(blade);
  // Subtle brand sticker stripe
  const sticker = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.16, 0.048), mGrip);
  sticker.position.set(0, -0.44, 0);
  batPivot.add(sticker);

  root.rotation.y = YAW;

  const setStance = (t, backlift = 0, aim = 0) => {
    const breath = Math.sin(t * 2.4) * 0.018;
    body.position.y = breath;
    torso.rotation.set(0, aim * 0.18, 0.12);
    batPivot.position.set(-0.34, 0.92 + breath, -0.05 + backlift * 0.10);
    batPivot.rotation.set(0.32 + backlift * 0.65, -0.18 + aim * 0.45, -0.12 + aim * 0.15);
  };

  const setSwing = (u, mode = 'drive', aim = 0) => {
    // u in [0, 1] from contact -> follow-through
    const p = clamp(u, 0, 1);
    const e = 1 - Math.pow(1 - p, 2.2);
    if (mode === 'block') {
      batPivot.position.set(-0.22 + aim * 0.25, 0.88, -0.28 - Math.sin(p * Math.PI) * 0.22);
      batPivot.rotation.set(0.18 - Math.sin(p * Math.PI) * 0.42, aim * 0.6, aim * 0.1);
      torso.rotation.set(0, aim * 0.12, 0.16);
    } else if (mode === 'loft') {
      batPivot.position.set(-0.18 + aim * 0.34 * e, 0.92 + e * 0.36, -0.32 - Math.sin(p * Math.PI) * 0.28);
      batPivot.rotation.set(-0.25 - e * 2.15, aim * 0.85, aim * 0.28);
      torso.rotation.set(-0.15 * e, aim * 0.45 * e, 0.05);
    } else {
      batPivot.position.set(-0.20 + aim * 0.32 * e, 0.90 + e * 0.20, -0.30 - Math.sin(p * Math.PI) * 0.28);
      batPivot.rotation.set(-0.15 - e * 1.45, aim * 0.72, aim * 0.22);
      torso.rotation.set(0, aim * 0.35 * e, 0.10);
    }
  };

  return { root, body, batPivot, setStance, setSwing };
}

// ---------- Dynamic Wooden Stumps (fly & tumble when bowled!) ----------
function makeDynamicStumps(lz) {
  const mStump = new THREE.MeshStandardMaterial({ color: '#dfb76c', roughness: 0.62 });
  const mBail = new THREE.MeshStandardMaterial({ color: '#c79a4e', roughness: 0.6 });
  const pieces = [];
  const basePos = [
    { lx: -STUMP_W, ly: STUMP_HEIGHT / 2, lz, r: 0.018, h: STUMP_HEIGHT, kind: 'stump' },
    { lx: 0, ly: STUMP_HEIGHT / 2, lz, r: 0.018, h: STUMP_HEIGHT, kind: 'stump' },
    { lx: STUMP_W, ly: STUMP_HEIGHT / 2, lz, r: 0.018, h: STUMP_HEIGHT, kind: 'stump' },
    { lx: -STUMP_W / 2, ly: STUMP_HEIGHT + 0.012, lz, r: 0.010, h: 0.102, kind: 'bail' },
    { lx: STUMP_W / 2, ly: STUMP_HEIGHT + 0.012, lz, r: 0.010, h: 0.102, kind: 'bail' },
  ];
  const meshes = basePos.map(b => {
    const geo = new THREE.CylinderGeometry(b.r, b.r, b.h, 10);
    const mesh = new THREE.Mesh(geo, b.kind === 'stump' ? mStump : mBail);
    mesh.castShadow = true;
    const p = W3(b.lx, b.ly, b.lz);
    const rot = new THREE.Euler(0, YAW, b.kind === 'bail' ? Math.PI / 2 : 0);
    mesh.position.copy(p);
    mesh.rotation.copy(rot);
    const piece = { mesh, baseP: p.clone(), baseR: rot.clone(), v: V(), w: V(), active: false, kind: b.kind };
    pieces.push(piece);
    return piece;
  });

  const reset = () => {
    for (const p of pieces) {
      p.mesh.position.copy(p.baseP);
      p.mesh.rotation.copy(p.baseR);
      p.v.set(0, 0, 0);
      p.w.set(0, 0, 0);
      p.active = false;
    }
  };
  const shatter = (impactX = 0) => {
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      p.active = true;
      const spread = (i % 3 - 1) * 0.9 + (Math.random() - 0.5) * 0.8 + impactX * 1.4;
      const backX = -U[0], backZ = U[1]; // flying south (-U in map -> +Z in world)
      const sideX = R[0], sideZ = -R[1];
      const spd = p.kind === 'bail' ? 4.2 + Math.random() * 2.5 : 2.6 + Math.random() * 2.0;
      p.v.set(
        backX * spd + sideX * spread,
        p.kind === 'bail' ? 3.2 + Math.random() * 1.8 : 1.7 + Math.random() * 1.2,
        backZ * spd + sideZ * spread
      );
      p.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 16);
    }
  };
  const step = dt => {
    for (const p of pieces) {
      if (!p.active) continue;
      p.v.y -= 9.81 * dt;
      p.mesh.position.addScaledVector(p.v, dt);
      p.mesh.rotation.x += p.w.x * dt;
      p.mesh.rotation.y += p.w.y * dt;
      p.mesh.rotation.z += p.w.z * dt;
      const floorY = Y0 + MAT_Y + (p.kind === 'bail' ? 0.015 : 0.03);
      if (p.mesh.position.y < floorY) {
        p.mesh.position.y = floorY;
        p.v.y = -p.v.y * 0.32;
        p.v.x *= 0.65;
        p.v.z *= 0.65;
        p.w.multiplyScalar(0.6);
      }
    }
  };
  return { meshes: meshes.map(p => p.mesh), reset, shatter, step };
}

// ---------- CSS for crisp Campus-matched Overlay HUD ----------
const CSS = `
.cn-ui{position:absolute;inset:0;pointer-events:none;font:14px/1.35 Inter,system-ui,sans-serif;color:#f8fafc;user-select:none;-webkit-user-select:none}
.cn-head{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;max-width:calc(100% - 20px);pointer-events:none;z-index:3}
.cn-top{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;pointer-events:auto}
.cn-pill{background:rgba(15,23,42,.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);border-radius:10px;padding:6px 11px;display:flex;align-items:center;gap:8px;box-shadow:0 4px 16px rgba(0,0,0,.25);white-space:nowrap}
.cn-stat{display:flex;flex-direction:column;align-items:center;line-height:1.1;min-width:38px}
.cn-stat small{font-size:9.5px;letter-spacing:.06em;color:#cbd5e1;font-weight:700;text-transform:uppercase}
.cn-stat b{font-size:17px;font-weight:800;font-variant-numeric:tabular-nums;color:#fff}
.cn-stat.hi b{color:#fde047}
.cn-chip{background:rgba(255,255,255,.12);color:#e2e8f0;border:1px solid rgba(255,255,255,.16);border-radius:7px;padding:4px 9px;font:700 11.5px Inter,system-ui,sans-serif;cursor:pointer;min-height:0;transition:background .15s,color .15s}
.cn-chip:hover{background:rgba(255,255,255,.22)}
.cn-chip.on{background:#2563EB;border-color:#60a5fa;color:#fff}
.cn-sel{background:rgba(15,23,42,.88);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:7px;padding:4px 7px;font:700 11.5px Inter,system-ui,sans-serif;cursor:pointer}
.cn-style{background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:4px 12px;font-weight:800;font-size:11.5px;letter-spacing:.08em;color:#93c5fd;text-transform:uppercase;display:flex;align-items:center;gap:6px;transition:opacity .2s;white-space:nowrap}
.cn-style i{width:7px;height:7px;border-radius:50%;background:#38bdf8;display:inline-block}
.cn-toast{margin-top:2px;transform:scale(.92);text-align:center;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none}
.cn-toast.show{opacity:1;transform:scale(1)}
.cn-toast .big{font-size:clamp(30px,5.2vw,46px);font-weight:900;line-height:1;letter-spacing:-.02em;text-shadow:0 4px 18px rgba(0,0,0,.65)}
.cn-toast .sub{display:inline-block;margin-top:4px;background:rgba(15,23,42,.82);border:1px solid rgba(255,255,255,.18);padding:3px 11px;border-radius:999px;font-weight:700;font-size:12.5px;color:#e2e8f0}
.cn-toast .coach{margin-top:3px;font-weight:700;font-size:11.5px;color:#fde68a;text-shadow:0 2px 8px rgba(0,0,0,.75)}
.cn-ring-wrap{position:absolute;right:20px;top:50%;transform:translateY(-50%);width:98px;height:98px;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .16s;pointer-events:none}
.cn-ring-wrap.on{opacity:1}
.cn-ring-lbl{position:absolute;bottom:-18px;font-size:10px;font-weight:800;letter-spacing:.08em;color:#fde047;text-shadow:0 1px 6px #000}
.cn-bot{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);width:min(680px,calc(100% - 20px));background:rgba(15,23,42,.80);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:9px 12px 10px;pointer-events:auto;box-shadow:0 8px 26px rgba(0,0,0,.32);display:flex;flex-direction:column;gap:8px}
.cn-aim-row{display:flex;align-items:center;gap:10px}
.cn-aim-lbl{font-size:11px;font-weight:800;letter-spacing:.06em;color:#93c5fd;min-width:118px;text-align:center;background:rgba(37,99,235,.22);border:1px solid rgba(96,165,250,.32);border-radius:7px;padding:3px 7px;white-space:nowrap}
.cn-slider{flex:1;accent-color:#3b82f6;height:6px;cursor:pointer}
.cn-edge{font-size:10px;font-weight:800;letter-spacing:.06em;color:#cbd5e1}
.cn-btns{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:8px}
.cn-btn{border:0;border-radius:10px;padding:10px 8px;color:#fff;font:800 13.5px Inter,system-ui,sans-serif;cursor:pointer;min-height:42px;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 3px 12px rgba(0,0,0,.28);touch-action:manipulation;transition:transform .08s,filter .12s}
.cn-btn:active{transform:scale(.96);filter:brightness(1.12)}
.cn-btn small{opacity:.82;font-weight:700;font-size:10.5px;background:rgba(0,0,0,.22);border-radius:4px;padding:1px 5px}
.cn-btn.def{background:linear-gradient(135deg,#059669,#047857)}
.cn-btn.drv{background:linear-gradient(135deg,#2563EB,#1d4ed8)}
.cn-btn.lft{background:linear-gradient(135deg,#d97706,#b45309)}
.cn-last{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:#cbd5e1}
.cn-balls{display:flex;gap:5px;align-items:center;flex-wrap:nowrap}
.cn-dot{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800;background:rgba(255,255,255,.14);color:#e2e8f0}
.cn-dot.r4{background:#2563EB;color:#fff}
.cn-dot.r6{background:#d97706;color:#fff}
.cn-dot.rd{background:#059669;color:#fff}
.cn-dot.rw{background:#dc2626;color:#fff}
.cn-modal{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(360px,calc(100% - 28px));background:rgba(15,23,42,.92);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:22px;text-align:center;pointer-events:auto;box-shadow:0 14px 44px rgba(0,0,0,.5);z-index:5}
.cn-modal h2{margin:0 0 6px;font-size:24px;font-weight:900}
.cn-modal p{margin:0 0 14px;color:#cbd5e1;font-size:14px}
.cn-modal .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.cn-modal button{flex:1 1 120px;border:0;border-radius:10px;padding:10px 14px;font:800 13.5px Inter,system-ui,sans-serif;cursor:pointer;background:#334155;color:#fff}
.cn-modal button.go{background:#2563EB}
@media(max-width:620px){
  .cn-head{top:62px;gap:4px}
  .cn-pill{padding:4px 8px;gap:6px}
  .cn-stat b{font-size:15px}
  .cn-ring-wrap{right:10px;width:74px;height:74px}
  .cn-bot{bottom:8px;padding:7px 9px 8px}
  .cn-aim-lbl{min-width:96px;font-size:10px}
  .cn-btn{font-size:12.5px;min-height:40px;padding:8px 4px}
  .cn-btn small{display:none}
}
`;

// Normalize engine option/return shapes cleanly
const safeStyleIds = () => STYLE_IDS;
const styleLabel = id => STYLES[id]?.label || String(id).toUpperCase();
const diffLabel = id => DIFFICULTY[id]?.label || (id[0].toUpperCase() + id.slice(1));
const modeLabel = id => POWER_MODES.find(m => m.id === id)?.label || id.toUpperCase();
// Convert UI slider [0..1] (0 = OFF/west, 0.5 = STRAIGHT, 1 = ON/east) <-> engine aim [0..1] (1 = OFF/+x, 0 = ON/-x)
const sliderToEngAim = s => clamp(1 - s, 0, 1);
const safeShotName = (engAim, mode) => shotName(aimToDeg(engAim), powerOf(mode));

export async function build(ctx) {
  const fixed = new THREE.Group();
  const live = new THREE.Group();
  fixed.name = 'cricket_nets_fixed';
  live.name = 'cricket_nets_live';
  ctx.scene.add(fixed, live);

  const solids = ctx.solids;
  const steelKit = new Kit();
  const woodKit = new Kit();

  // ---- 1. Grounded worn earth/grass base strip + coir practice mat ----
  const baseGeo = new THREE.PlaneGeometry(HALF_W * 2 + 0.3, Z_MAX - Z_MIN + 0.4);
  baseGeo.rotateX(-Math.PI / 2);
  const baseMat = new THREE.MeshStandardMaterial({ color: '#6b6a48', roughness: 0.98 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  const baseC = W3(0, 0.003, (Z_MIN + Z_MAX) / 2);
  baseMesh.position.copy(baseC);
  baseMesh.rotation.y = YAW;
  baseMesh.receiveShadow = true;
  fixed.add(baseMesh);

  const matGeo = new THREE.BoxGeometry(MAT_HALF_W * 2, 0.024, 22.6);
  const matMat = new THREE.MeshStandardMaterial({ map: coirMatTexture(), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const coirMat = new THREE.Mesh(matGeo, matMat);
  const matC = W3(0, MAT_Y - 0.012, 10.06);
  coirMat.position.copy(matC);
  coirMat.rotation.y = YAW;
  coirMat.receiveShadow = true;
  fixed.add(coirMat);

  // ---- 2. Tall dark-green HDPE shade-net cage (4.6 m x 26.5 m x 4.5 m) ----
  const wallTex = shadeNetTexture(false);
  const roofTex = shadeNetTexture(true);
  const mkNetMat = (tex, op = 1) => new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    opacity: op,
    side: THREE.DoubleSide,
    roughness: 0.94,
    depthWrite: false,
  });
  const eastNet = makeNetWall(HALF_W, Z_MIN, HALF_W, Z_MAX, 0.08, CAGE_H, 6, mkNetMat(wallTex), 0.07, 0.04);
  const westNet = makeNetWall(-HALF_W, Z_MIN, -HALF_W, Z_MAX, 0.08, CAGE_H, 6, mkNetMat(wallTex), 0.07, -0.04);
  const northNet = makeNetWall(-HALF_W, Z_MAX, HALF_W, Z_MAX, 0.08, CAGE_H, 2, mkNetMat(wallTex), 0.05, 0.03);
  const southNet = makeNetWall(DOOR_MAX_X, Z_MIN, HALF_W, Z_MIN, 0.08, CAGE_H, 1, mkNetMat(wallTex), 0.05, -0.02);
  const roofNet = makeRoofNet(mkNetMat(roofTex, 0.85));
  fixed.add(eastNet, westNet, northNet, southNet, roofNet);

  // Rolled-up green curtain flap neatly bundled above the 1.8m entrance doorway
  const flapC = W3((-HALF_W + DOOR_MAX_X) / 2, 2.38, Z_MIN);
  const flapRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, DOOR_MAX_X - (-HALF_W), 12),
    new THREE.MeshStandardMaterial({ color: '#1b6e3a', roughness: 0.92 })
  );
  flapRoll.rotation.order = 'YXZ';
  flapRoll.rotation.set(0, YAW, Math.PI / 2);
  flapRoll.position.copy(flapC);
  flapRoll.castShadow = true;
  fixed.add(flapRoll);
  // Small header net panel above the doorway (2.4m .. 4.5m)
  const doorHeader = makeNetWall(-HALF_W, Z_MIN, DOOR_MAX_X, Z_MIN, 2.40, CAGE_H, 1, mkNetMat(wallTex), 0.04, 0);
  fixed.add(doorHeader);

  // Dark green braided edge border strips along cage top perimeter
  const edgeCol = '#114d28';
  const zPoles = [Z_MIN, 1.62, 6.03, 10.45, 14.87, 19.28, Z_MAX];
  for (const lz of zPoles) {
    for (const lx of [-HALF_W, HALF_W]) {
      steelKit.rod(W3(lx, 0, lz), W3(lx, CAGE_H + 0.08, lz), 0.048, '#5a6e60', 10);
      // Concrete base footing collar
      steelKit.add(new THREE.CylinderGeometry(0.14, 0.16, 0.10, 10), '#9ca39b', ...(() => { const p = W3(lx, 0.05, lz); return [p.x, -p.z, p.y]; })());
    }
    // Overhead roof crossbar
    steelKit.rod(W3(-HALF_W, CAGE_H, lz), W3(HALF_W, CAGE_H, lz), 0.036, '#5a6e60', 8);
  }
  // Doorway post & north wall stiffener posts
  steelKit.rod(W3(DOOR_MAX_X, 0, Z_MIN), W3(DOOR_MAX_X, CAGE_H, Z_MIN), 0.042, '#5a6e60', 10);
  steelKit.rod(W3(-HALF_W, 2.38, Z_MIN), W3(DOOR_MAX_X, 2.38, Z_MIN), 0.030, '#5a6e60', 8);
  for (const lx of [-0.78, 0.78]) {
    steelKit.rod(W3(lx, 0, Z_MAX), W3(lx, CAGE_H, Z_MAX), 0.038, '#5a6e60', 8);
  }
  // Top longitudinal side rails & mid-height tension cables
  for (const lx of [-HALF_W, HALF_W]) {
    steelKit.rod(W3(lx, CAGE_H, Z_MIN), W3(lx, CAGE_H, Z_MAX), 0.038, '#5a6e60', 8);
    steelKit.rod(W3(lx, 2.25, Z_MIN), W3(lx, 2.25, Z_MAX), 0.011, '#2f3f36', 6);
    steelKit.rod(W3(lx, 0.12, Z_MIN), W3(lx, 0.12, Z_MAX), 0.014, edgeCol, 6);
  }
  // Roof cross tension cables
  for (const lx of [-1.15, 0, 1.15]) {
    steelKit.rod(W3(lx, CAGE_H - 0.06, Z_MIN), W3(lx, CAGE_H - 0.06, Z_MAX), 0.009, '#394b40', 5);
  }
  // Diagonal corner braces at all 4 corners
  for (const [lx, s] of [[-HALF_W, 1], [HALF_W, -1]]) {
    steelKit.rod(W3(lx, CAGE_H - 0.9, Z_MIN), W3(lx, CAGE_H, Z_MIN + 1.1), 0.022, '#506456', 6);
    steelKit.rod(W3(lx, CAGE_H - 0.9, Z_MAX), W3(lx, CAGE_H, Z_MAX - 1.1), 0.022, '#506456', 6);
    steelKit.rod(W3(lx, CAGE_H - 0.75, Z_MAX), W3(lx + s * 0.9, CAGE_H, Z_MAX), 0.022, '#506456', 6);
  }
  fixed.add(steelKit.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.52 })));

  // ---- 3. Subtle translucent sight-screen & zone target banners inside the net ----
  const addBanner = (lx, ly, lz, w, h, ry, tex, op = 0.86) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })
    );
    m.position.copy(W3(lx, ly, lz));
    m.rotation.y = YAW + ry;
    m.renderOrder = 3;
    fixed.add(m);
    return m;
  };
  // Clean off-white practice sight strip directly behind the bowler (tracks red ball super clearly!)
  const sightMat = new THREE.MeshStandardMaterial({ color: '#e8eee7', roughness: 0.95, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const sight = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.3), sightMat);
  sight.position.copy(W3(0, 1.95, Z_MAX - 0.14));
  sight.rotation.y = YAW + Math.PI;
  fixed.add(sight);
  // Zone banners on north wall & side walls
  addBanner(0, 3.65, Z_MAX - 0.11, 2.6, 1.1, 0, bannerTexture('6', 'STRAIGHT', 'rgba(255,255,255,0.92)', 'rgba(250,204,21,0.88)'), 0.86);
  addBanner(-1.68, 2.15, Z_MAX - 0.11, 1.05, 1.5, 0, bannerTexture('4', 'OFF', 'rgba(255,255,255,0.9)', 'rgba(96,165,250,0.82)'), 0.76);
  addBanner(1.68, 2.15, Z_MAX - 0.11, 1.05, 1.5, 0, bannerTexture('4', 'ON', 'rgba(255,255,255,0.9)', 'rgba(96,165,250,0.82)'), 0.76);
  // Side wall zone labels (facing inward)
  addBanner(-HALF_W + 0.08, 2.35, 11.5, 3.6, 1.5, Math.PI / 2, bannerTexture('COVER', '4 RUNS', 'rgba(255,255,255,0.72)', 'rgba(147,197,253,0.55)'), 0.62);
  addBanner(HALF_W - 0.08, 2.35, 11.5, 3.6, 1.5, -Math.PI / 2, bannerTexture('ON SIDE', '4 RUNS', 'rgba(255,255,255,0.72)', 'rgba(147,197,253,0.55)'), 0.62);

  // ---- 4. Wooden stumps (dynamic at striker's end, static at bowler's end) ----
  const strikerStumps = makeDynamicStumps(0);
  for (const m of strikerStumps.meshes) live.add(m);
  const bowlerStumpPos = mapXY(0, BOWL_Z);
  staticStumps(woodKit, bowlerStumpPos[0], bowlerStumpPos[1], R);

  // ---- 5. Exterior Props outside south entrance ----
  // Live scoreboard at mapXY(-3.2, -3.5) facing south-southwest toward passersby
  const sbPos = mapXY(-3.2, -3.5);
  const sbFace = Math.atan2(-U[1] * 0.88 - R[1] * 0.45, -U[0] * 0.88 - R[0] * 0.45);
  const drawScoreboard = scoreBoard(fixed, woodKit, sbPos[0], sbPos[1], sbFace, 'CRICKET NETS', ['RUNS', 'BALLS'], 1.55, 0.98);
  drawScoreboard('0', '0', 'PRESS E TO BAT');

  // Side wooden sign post reading "CRICKET NETS"
  const signPos = mapXY(-0.15, -3.35);
  woodKit.rod(W3(-0.55, 0, -3.35), W3(-0.55, 1.68, -3.35), 0.032, '#4a3d2d', 8);
  woodKit.rod(W3(0.25, 0, -3.35), W3(0.25, 1.68, -3.35), 0.032, '#4a3d2d', 8);
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.40, 0.045),
    new THREE.MeshStandardMaterial({ map: signTexture('CRICKET NETS', 'WALK IN · PRESS E'), roughness: 0.72 })
  );
  signMesh.position.set(signPos[0], Y0 + 1.50, -signPos[1]);
  signMesh.rotation.y = YAW + Math.PI;
  signMesh.castShadow = true;
  fixed.add(signMesh);

  // Bench, cricket kit bag, water bottles, leaning spare bat, basket of red balls
  const benchP = mapXY(1.55, -4.15);
  bench(woodKit, benchP[0], benchP[1], YAW, 1.9);
  const bagP = mapXY(0.45, -3.72);
  bag(woodKit, bagP[0], bagP[1], YAW + 0.5, '#1e3a8a', '#dc2626');
  bag(woodKit, ...mapXY(2.35, -3.95), YAW - 0.6, '#2f4538', '#d97706');
  bottle(woodKit, ...mapXY(1.15, -3.75), '#7ec4e8', 0.24);
  bottle(woodKit, ...mapXY(1.32, -3.72), '#e8e6e0', 0.21);
  // Spare bat leaning against south bench
  woodKit.rod(W3(2.05, 0.02, -3.98), W3(2.0, 0.85, -4.08), 0.022, '#d9b574', 8);
  woodKit.box(0.11, 0.54, 0.042, '#d9b574', ...(() => { const p = W3(2.03, 0.28, -4.01); return [p.x, -p.z, p.y]; })(), YAW + 0.2, { rx: -0.14 });
  // Spare red balls basket
  const bskP = W3(0.12, 0.11, -3.75);
  woodKit.add(new THREE.CylinderGeometry(0.19, 0.14, 0.22, 12, 1, false), '#3b5242', bskP.x, -bskP.z, bskP.y);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    const bp = W3(0.12 + Math.cos(a) * 0.09, 0.23, -3.75 + Math.sin(a) * 0.09);
    woodKit.add(new THREE.SphereGeometry(0.036, 10, 8), '#a31b22', bp.x, -bp.z, bp.y);
  }
  fixed.add(woodKit.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })));

  // ---- 6. Solids (walls closed, doorway lx = -2.3..-0.5 completely clear!) ----
  const seg = (ax, az, bx, bz) => [mapXY(ax, az), mapXY(bx, bz)];
  solids.push(
    seg(HALF_W, Z_MIN, HALF_W, Z_MAX),         // east wall
    seg(-HALF_W, Z_MIN, -HALF_W, Z_MAX),       // west wall
    seg(-HALF_W, Z_MAX, HALF_W, Z_MAX),        // north back wall
    seg(DOOR_MAX_X, Z_MIN, HALF_W, Z_MIN),     // south partial wall (leaves -2.3..-0.5 open!)
    seg(0.8, -4.3, 2.3, -4.0)                  // bench collider
  );

  // ---- 7. Dynamic Entities: Bowler, Batter, Ball, Trail, Bounce Ring, Aim Arc, Net Ripple ----
  const bowler = makeBowlerRig();
  bowler.root.position.copy(W3(0, 0, BOWL_Z + 1.4));
  live.add(bowler.root);

  const batter = makeBatterRig();
  batter.root.position.copy(W3(-0.38, MAT_Y, 0.65));
  batter.setStance(0, 0, 0);
  live.add(batter.root);

  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_R, 16, 14),
    bowler.ballMaterial
  );
  ballMesh.castShadow = true;
  ballMesh.visible = false;
  live.add(ballMesh);

  // Ball ground shadow dot
  const ballShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.085, 16),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.34, depthWrite: false })
  );
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.visible = false;
  live.add(ballShadow);

  // Glowing 3D shot trajectory trail
  const TRAIL_N = 32;
  const trailPts = Array.from({ length: TRAIL_N }, () => V());
  const trailPos = new Float32Array(TRAIL_N * 6);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailCols = new Float32Array(TRAIL_N * 6);
  for (let i = 0; i < TRAIL_N; i++) {
    const k = Math.pow(1 - i / (TRAIL_N - 1), 1.45);
    trailCols.fill(k, i * 6, i * 6 + 6);
  }
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCols, 3));
  const trailIdx = [];
  for (let i = 1; i < TRAIL_N; i++) {
    const a = i * 2;
    trailIdx.push(a - 2, a - 1, a, a, a - 1, a + 1);
  }
  trailGeo.setIndex(trailIdx);
  const trailMat = new THREE.MeshBasicMaterial({
    vertexColors: true, color: '#fde047', transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false
  });
  const trailMesh = new THREE.Mesh(trailGeo, trailMat);
  trailMesh.frustumCulled = false;
  trailMesh.visible = false;
  trailMesh.renderOrder = 4;
  live.add(trailMesh);

  // Pitch bounce target ring
  const bounceRing = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.22, 32),
    new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.82, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  bounceRing.rotation.x = -Math.PI / 2;
  bounceRing.visible = false;
  bounceRing.renderOrder = 3;
  live.add(bounceRing);

  // 3D closing timing ring positioned near impact crease during ball flight
  const timeRing3D = new THREE.Mesh(
    new THREE.RingGeometry(0.84, 1.0, 40),
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  timeRing3D.visible = false;
  timeRing3D.renderOrder = 5;
  live.add(timeRing3D);

  // Live Aim Arrow on the coir pitch mat
  const aimGroup = new THREE.Group();
  const aimMat = new THREE.MeshBasicMaterial({ color: '#3b82f6', transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const aimShaft = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 3.2), aimMat);
  aimShaft.rotation.x = -Math.PI / 2;
  aimShaft.position.set(0, 0, -1.6);
  const aimHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 3), aimMat);
  aimHead.rotation.x = -Math.PI / 2;
  aimHead.position.set(0, 0, -3.45);
  aimGroup.add(aimShaft, aimHead);
  aimGroup.position.copy(W3(0, MAT_Y + 0.02, 1.25));
  aimGroup.visible = false;
  live.add(aimGroup);

  // Net impact ripple ring (flashes where struck ball slams into wall/roof)
  const netRipple = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.30, 32),
    new THREE.MeshBasicMaterial({ color: '#a7f3d0', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  netRipple.visible = false;
  netRipple.renderOrder = 5;
  live.add(netRipple);

  // ---- 8. Sounds (using ctx.beep cleanly) ----
  const sfx = (kind, mag = 1) => {
    const b = (...a) => ctx.beep?.(...a);
    if (kind === 'bat') {
      const f = 380 + mag * 190;
      b(f, 0, 0.075, 0.24 * Math.max(0.5, mag), 'triangle', 150);
      b(980 + mag * 320, 0, 0.035, 0.12 * mag, 'square', 420);
    } else if (kind === 'edge') {
      b(740, 0, 0.04, 0.12, 'triangle', 320);
    } else if (kind === 'net') {
      b(150, 0, 0.10, 0.18, 'sine', 68);
    } else if (kind === 'bounce') {
      b(185, 0, 0.055, 0.08, 'sine', 95);
    } else if (kind === 'stump') {
      b(1480, 0, 0.09, 0.22, 'triangle', 680);
      b(920, 0.05, 0.11, 0.18, 'triangle', 420);
      b(1220, 0.11, 0.08, 0.13, 'triangle', 540);
    } else if (kind === 'cheer') {
      for (let i = 0; i < 6; i++) b(350 + Math.random() * 280, Math.random() * 0.28, 0.26, 0.08, 'sawtooth', 320 + Math.random() * 260);
    } else if (kind === 'win') {
      [523, 659, 784, 1046].forEach((f, i) => b(f, i * 0.09, 0.24, 0.16, 'triangle'));
    }
  };

  // ---- 9. Playable Game State ----
  const spot = mapXY(-1.2, -4.1);
  let active = false;
  let prevFov = 68;
  let camMode = 0; // 0 = Behind Batter, 1 = Side/Wide Net
  let gameMode = 'endless'; // 'endless' | 'challenge'
  let difficulty = 'medium';
  let styleFilter = 'mix'; // 'mix' | 'pace' | 'slower' | 'spin'
  let sliderAim = 0.5; // UI slider [0..1]: 0 = OFF/COVER (west/-lx), 0.5 = STRAIGHT, 1 = ON (east/+lx)
  let selectedMode = 'drive'; // 'block' | 'drive' | 'loft'
  let phase = 'ready'; // 'ready' | 'runup' | 'flight' | 'result' | 'over'
  let phaseT = 0;
  let flightT = 0;
  let resultT = 0;
  let animT = 0;
  let ballNum = 0;
  let rng = makeRng(Date.now() & 0x7fffffff);
  let session = null;
  let delivery = null;
  let result = null;
  let netPath = null;
  let hitDone = false;
  let bounced = false;
  let rippleTriggered = false;
  let rippleT = 0;
  let swingAnim = -1;
  let swingMode = 'drive';
  let swingEngAim = 0.5;
  let trailHistory = [];
  let toastTimer = 0;
  let listeners = [];
  let uiEls = {};
  let ambientT = 0;
  const camPos = V(), camLook = V();
  let camSnap = true;

  const getRate = () => DIFFICULTY[difficulty]?.rate || 0.66;
  const getFieldSpeed = () => DIFFICULTY[difficulty]?.fieldSpeed || 0.95;

  const sampleNetPath = (arr, t) => {
    if (!arr || !arr.length) return null;
    if (t <= 0) return arr[0];
    const last = arr[arr.length - 1];
    if (t >= last.t) return last;
    let lo = 0, hi = arr.length - 1;
    while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (arr[mid].t <= t) lo = mid; else hi = mid; }
    const a = arr[lo], b = arr[hi];
    const f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
    return { t, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, hitWall: a.hitWall || b.hitWall };
  };
  const clampToCageLocal = (lx, ly, lz) => ({
    lx: clamp(lx, -HALF_W + 0.08, HALF_W - 0.08),
    ly: clamp(ly, BALL_R + MAT_Y, CAGE_H - 0.08),
    lz: clamp(lz, Z_MIN + 0.08, Z_MAX - 0.08),
  });

  const makeNewSession = () => {
    session = createSession({
      mode: gameMode === 'challenge' ? 'challenge' : 'nets',
      difficulty,
      target: CHALLENGE_TARGET[difficulty],
      maxBalls: CHALLENGE_BALLS,
    });
  };

  const resetStats = () => {
    ballNum = 0;
    makeNewSession();
    updateScoreUI();
  };

  const updateScoreUI = (extra = '') => {
    if (!session) makeNewSession();
    const s = session;
    const status = extra || (s.lastBalls.length ? `LAST ${s.lastBalls.slice(-4).join(' ')}` : (gameMode === 'challenge' ? `TARGET ${s.target}` : 'NET PRACTICE'));
    drawScoreboard(`${s.runs}/${s.wickets}`, `${s.balls}`, status);
    if (!active || !uiEls.runs) return;
    uiEls.runs.textContent = `${s.runs}/${s.wickets}`;
    uiEls.balls.textContent = gameMode === 'challenge' ? `${s.balls}/${s.maxBalls}` : `${s.balls}`;
    uiEls.bounds.textContent = `${s.fours}/${s.sixes}`;
    uiEls.streak.textContent = `${s.streak}`;
    if (uiEls.targetWrap) {
      uiEls.targetWrap.hidden = gameMode !== 'challenge';
      if (gameMode === 'challenge') uiEls.target.textContent = `${s.target}`;
    }
    if (uiEls.lastBalls) {
      uiEls.lastBalls.innerHTML = s.lastBalls.slice(-6).map(v => {
        const cls = v === '6' ? 'r6' : v === '4' ? 'r4' : v === 'D' ? 'rd' : v === 'W' ? 'rw' : '';
        return `<span class="cn-dot ${cls}">${v}</span>`;
      }).join('');
    }
  };

  const updateAimUI = () => {
    const engAim = sliderToEngAim(sliderAim);
    if (active && uiEls.aimLbl) {
      uiEls.aimLbl.textContent = safeShotName(engAim, selectedMode);
      if (uiEls.slider && Math.abs(parseFloat(uiEls.slider.value) - sliderAim) > 0.005) {
        uiEls.slider.value = sliderAim.toFixed(2);
      }
    }
    // Update 3D aim arrow on pitch mat (engine +deg = off side = west/-lx)
    aimGroup.visible = active && (phase === 'ready' || phase === 'runup' || phase === 'flight');
    const deg = aimToDeg(engAim);
    const rad = clamp(deg, -72, 72) * Math.PI / 180;
    aimGroup.position.copy(W3(0, MAT_Y + 0.02, IMPACT_Z));
    // Local -Z rotated by +rad around Y points (-sin(rad), 0, -cos(rad)) -> W3(-sin, 0, +cos)
    aimGroup.rotation.y = YAW + rad;
    const col = selectedMode === 'block' ? '#10b981' : selectedMode === 'loft' ? '#f59e0b' : '#3b82f6';
    aimMat.color.set(col);
  };

  const showToast = (big, sub, coach = '', color = '#ffffff', dur = 2.0) => {
    if (!active || !uiEls.toast) return;
    uiEls.toastBig.textContent = big;
    uiEls.toastBig.style.color = color;
    uiEls.toastSub.textContent = sub;
    uiEls.toastCoach.textContent = coach;
    uiEls.toastCoach.hidden = !coach;
    uiEls.toast.classList.add('show');
    toastTimer = dur;
  };

  const hideModal = () => { if (uiEls.modal) uiEls.modal.hidden = true; };

  const showOverModal = () => {
    const s = session;
    const won = s.won || s.runs >= s.target;
    if (won) {
      window.dispatchEvent(new CustomEvent('campus', { detail: 'match-won' }));
      sfx('win');
    }
    if (!uiEls.modal) return;
    uiEls.modal.innerHTML = `
      <h2>${won ? 'Challenge Won! 🎉' : 'Innings Complete'}</h2>
      <p>${diffLabel(difficulty)} · <b>${s.runs}/${s.wickets}</b> in ${s.balls} balls (target ${s.target}).<br>${s.fours} fours · ${s.sixes} sixes · Best streak ${s.bestStreak}</p>
      <div class="row">
        <button class="go" data-act="again">Play Again</button>
        <button data-act="endless">Endless Nets</button>
      </div>`;
    uiEls.modal.hidden = false;
    uiEls.modal.querySelector('[data-act="again"]').onclick = () => { hideModal(); resetStats(); queueNextBall(0.7); };
    uiEls.modal.querySelector('[data-act="endless"]').onclick = () => {
      gameMode = 'endless';
      if (uiEls.modeBtn) {
        uiEls.modeBtn.textContent = 'Endless Nets';
        uiEls.modeBtn.classList.add('on');
      }
      hideModal();
      resetStats();
      queueNextBall(0.7);
    };
  };

  const queueNextBall = (readyDur = 1.2) => {
    if (session && session.finished) {
      phase = 'over';
      showOverModal();
      return;
    }
    strikerStumps.reset();
    trailHistory = [];
    trailMesh.visible = false;
    bounceRing.visible = false;
    netRipple.visible = false;
    rippleTriggered = false;
    hitDone = false;
    bounced = false;
    result = null;
    netPath = null;
    swingAnim = -1;
    phase = 'ready';
    phaseT = readyDur;
    flightT = 0;
    delivery = planDelivery({ styleFilter, rng, difficulty, ballNum });
    ballNum++;

    // Show incoming bowler style badge & exact bounce marker on the coir mat
    const dStyle = delivery.style || 'pace';
    if (uiEls.styleBadge) {
      uiEls.styleBadge.style.opacity = '1';
      uiEls.styleText.textContent = `${delivery.label || styleLabel(dStyle)} · ${delivery.speedKph || ''} KPH`;
      const dotCol = delivery.spin ? '#a78bfa' : dStyle === 'slower' ? '#34d399' : '#38bdf8';
      uiEls.styleDot.style.background = dotCol;
    }
    if (delivery.pitchPoint) {
      bounceRing.position.copy(E3(delivery.pitchPoint.x, MAT_Y + 0.015, delivery.pitchPoint.z));
      bounceRing.material.color.set(delivery.spin ? '#a78bfa' : dStyle === 'slower' ? '#34d399' : '#38bdf8');
      bounceRing.visible = true;
    }
    bowler.root.position.copy(E3(0.28, 0, BOWL_Z + 1.55));
    bowler.setIdle(animT);
    ballMesh.visible = false;
    ballShadow.visible = false;
    updateAimUI();
  };

  const triggerNetRipple = (lx, ly, lz, col = '#a7f3d0') => {
    netRipple.position.copy(W3(lx, ly, lz));
    netRipple.material.color.set(col);
    if (ly > CAGE_H - 0.35) {
      netRipple.rotation.set(-Math.PI / 2, 0, 0);
    } else if (lz > Z_MAX - 0.35) {
      netRipple.rotation.set(0, YAW + Math.PI, 0);
    } else if (lz < Z_MIN + 0.35) {
      netRipple.rotation.set(0, YAW, 0);
    } else if (lx > HALF_W - 0.35) {
      netRipple.rotation.set(0, YAW - Math.PI / 2, 0);
    } else {
      netRipple.rotation.set(0, YAW + Math.PI / 2, 0);
    }
    netRipple.scale.setScalar(0.35);
    netRipple.material.opacity = 0.92;
    netRipple.visible = true;
    rippleT = 0;
  };

  const performSwing = (mode = selectedMode, forceErr = null) => {
    selectedMode = mode;
    updateAimUI();
    if (phase === 'ready') {
      // Quick-start bowler run-up
      phase = 'runup';
      phaseT = 0.62;
      return;
    }
    if (phase !== 'flight' || hitDone || !delivery) return;
    hitDone = true;
    const engAim = sliderToEngAim(sliderAim);
    swingAnim = 0;
    swingMode = mode;
    swingEngAim = engAim;

    const rate = getRate();
    const timingError = forceErr != null ? forceErr : (flightT - delivery.impactT) / rate;
    const shot = evaluateShot({
      delivery,
      aim: engAim,
      power: powerOf(mode),
      timingError,
      difficulty,
      rng,
    });

    if (!shot.made) {
      // Swung too early or too late — treat as missed delivery
      handleMiss(shot);
      return;
    }

    const sim = simulateNetBall({
      shot,
      delivery,
      rng,
      fieldSpeed: getFieldSpeed(),
    });
    netPath = sim.netPath;

    const wicket = sim.outcome === 'caught';
    const isDefend = Boolean(shot.defended) && !wicket;
    const runs = wicket ? 0 : sim.runs;

    // Audio & trail color accents
    const mag = runs === 6 ? 1.3 : runs === 4 ? 1.0 : isDefend ? 0.45 : shot.edge ? 0.5 : 0.85;
    sfx(shot.edge ? 'edge' : 'bat', mag);
    if (runs === 6 || runs === 4) sfx('cheer');
    trailMat.color.set(wicket ? '#f87171' : runs === 6 ? '#fbbf24' : runs === 4 ? '#38bdf8' : isDefend ? '#34d399' : '#e2e8f0');

    const bigTxt = wicket ? 'OUT!' : runs === 6 ? '6!' : runs === 4 ? '4!' : isDefend ? (runs ? '1 RUN' : 'DEFEND') : runs === 1 ? '1 RUN' : runs > 1 ? `${runs} RUNS` : 'DOT BALL';
    const bigCol = wicket ? '#f87171' : runs === 6 ? '#fbbf24' : runs === 4 ? '#60a5fa' : isDefend ? '#34d399' : '#ffffff';
    const subTxt = wicket ? 'CAUGHT OUT' : (shot.shotLabel || safeShotName(engAim, mode));
    const coachTxt = shot.feedback || `${shot.grade} · ${Math.abs(shot.timingMs)} ms`;

    session.recordBall({
      runs,
      out: wicket,
      defended: isDefend,
      grade: shot.grade,
      shotLabel: shot.shotLabel,
      outcome: sim.outcome,
      boundary: sim.boundary,
      timingMs: shot.timingMs,
      how: wicket ? 'caught' : null,
    });

    result = { runs, wicket, isDefend, bigTxt, subTxt, coachTxt, bigCol, sim, shot };
    updateScoreUI(`${bigTxt} ${subTxt}`);
    showToast(bigTxt, subTxt, coachTxt, bigCol, 2.1);
    phase = 'result';
    resultT = 0;
    bounceRing.visible = false;
    timeRing3D.visible = false;
    if (uiEls.ringWrap) uiEls.ringWrap.classList.remove('on');
    if (uiEls.styleBadge) uiEls.styleBadge.style.opacity = '0.35';
  };

  const handleMiss = (missedShot = null) => {
    if (hitDone && !missedShot) return;
    hitDone = true;
    const miss = evaluateMiss({ delivery, shot: missedShot, rng });
    const bowled = miss.out && miss.how === 'bowled';
    if (bowled) {
      strikerStumps.shatter(-delivery.impactX);
      sfx('stump');
    }
    const bigTxt = miss.label || (miss.out ? `${miss.how.toUpperCase()}!` : 'DOT BALL');
    const bigCol = miss.out ? '#f87171' : '#e2e8f0';
    const subTxt = miss.out ? miss.how.toUpperCase() : (missedShot ? 'SWING & MISS' : 'LEFT ALONE');
    const coachTxt = missedShot ? missedShot.feedback : (miss.out ? 'Protect your stumps!' : 'Swing when the ring turns green');

    session.recordBall({
      runs: miss.byes || 0,
      out: miss.out,
      defended: false,
      grade: missedShot?.grade || '',
      shotLabel: missedShot?.shotLabel || '',
      outcome: miss.out ? miss.how : 'missed',
      boundary: 0,
      timingMs: missedShot?.timingMs || 0,
      how: miss.how,
    });

    result = { runs: miss.byes || 0, wicket: miss.out, isDefend: false, bigTxt, subTxt, coachTxt, bigCol };
    updateScoreUI(bigTxt);
    showToast(bigTxt, subTxt, coachTxt, bigCol, 2.2);
    phase = 'result';
    resultT = 0;
    bounceRing.visible = false;
    timeRing3D.visible = false;
    if (uiEls.ringWrap) uiEls.ringWrap.classList.remove('on');
    if (uiEls.styleBadge) uiEls.styleBadge.style.opacity = '0.35';
  };

  const updateTrail = (wp) => {
    trailHistory.unshift(wp.clone());
    if (trailHistory.length > TRAIL_N) trailHistory.pop();
    if (trailHistory.length < 2) { trailMesh.visible = false; return; }
    trailMesh.visible = true;
    const posAttr = trailGeo.attributes.position;
    const tmpA = V(), side = V(), toCam = V();
    const last = trailHistory.length - 1;
    for (let i = 0; i < TRAIL_N; i++) {
      const idx = Math.min(i, last);
      const pt = trailHistory[idx];
      const prev = trailHistory[Math.max(0, idx - 1)];
      const next = trailHistory[Math.min(last, idx + 1)];
      tmpA.subVectors(prev, next);
      toCam.subVectors(ctx.cam.position, pt);
      side.crossVectors(tmpA, toCam);
      if (side.lengthSq() > 1e-8) side.normalize();
      side.multiplyScalar(0.055 * (1 - i / TRAIL_N));
      posAttr.setXYZ(i * 2, pt.x + side.x, pt.y + side.y, pt.z + side.z);
      posAttr.setXYZ(i * 2 + 1, pt.x - side.x, pt.y - side.y, pt.z - side.z);
    }
    posAttr.needsUpdate = true;
  };

  // ---- 10. UI Builder ----
  const buildUI = () => {
    const ui = ctx.ui;
    const styleOpts = ['<option value="mix">Mix</option>']
      .concat(safeStyleIds().map(id => `<option value="${id}">${styleLabel(id)}</option>`))
      .join('');
    ui.innerHTML = `<style>${CSS}</style>
      <div class="cn-ui">
        <div class="cn-head">
        <div class="cn-top">
          <div class="cn-pill">
            <div class="cn-stat"><small>Runs/W</small><b data-runs>0/0</b></div>
            <div class="cn-stat"><small>Balls</small><b data-balls>0</b></div>
            <div class="cn-stat"><small>4s/6s</small><b data-bounds>0/0</b></div>
            <div class="cn-stat hi"><small>Streak</small><b data-streak>0</b></div>
            <div class="cn-stat" data-target-wrap hidden><small>Target</small><b data-target>24</b></div>
          </div>
          <div class="cn-pill" style="gap:5px">
            <button type="button" class="cn-chip on" data-mode="endless">Endless Nets</button>
            <select class="cn-sel" data-diff aria-label="Difficulty">
              <option value="easy">Easy</option>
              <option value="medium" selected>Medium</option>
              <option value="hard">Hard</option>
            </select>
            <select class="cn-sel" data-style aria-label="Bowler style">${styleOpts}</select>
            <button type="button" class="cn-chip" data-cam>Cam (V)</button>
            <button type="button" class="cn-chip" data-reset>Reset (R)</button>
          </div>
        </div>
        <div class="cn-style" data-style-badge><i></i><span data-style-text>READY</span></div>
        <div class="cn-toast" data-toast>
          <div class="big" data-toast-big></div>
          <div class="sub" data-toast-sub></div><br>
          <div class="coach" data-toast-coach></div>
        </div>
        </div>
        <div class="cn-ring-wrap" data-ring-wrap>
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            <circle cx="50" cy="50" r="22" fill="rgba(15,23,42,.55)" stroke="rgba(52,211,153,.9)" stroke-width="5"/>
            <circle cx="50" cy="50" r="44" fill="none" stroke="#fde047" stroke-width="4.5" data-ring-outer/>
          </svg>
          <span class="cn-ring-lbl">TIMING</span>
        </div>
        <div class="cn-bot">
          <div class="cn-aim-row">
            <span class="cn-edge">OFF</span>
            <input type="range" class="cn-slider" min="0" max="1" step="0.01" value="0.5" data-aim aria-label="Shot direction"/>
            <span class="cn-edge">ON</span>
            <span class="cn-aim-lbl" data-aim-lbl>STRAIGHT DRIVE</span>
          </div>
          <div class="cn-btns">
            <button type="button" class="cn-btn def" data-shot="block">DEFEND <small>Z</small></button>
            <button type="button" class="cn-btn drv" data-shot="drive">${modeLabel('drive')} <small>Space</small></button>
            <button type="button" class="cn-btn lft" data-shot="loft">${modeLabel('loft')} <small>E</small></button>
          </div>
          <div class="cn-last">
            <span>Aim: A/D or ←/→ · Swing on the green ring · Esc to exit</span>
            <div class="cn-balls" data-last-balls></div>
          </div>
        </div>
        <div class="cn-modal" data-modal hidden></div>
      </div>`;

    const q = s => ui.querySelector(s);
    uiEls = {
      runs: q('[data-runs]'),
      balls: q('[data-balls]'),
      bounds: q('[data-bounds]'),
      streak: q('[data-streak]'),
      targetWrap: q('[data-target-wrap]'),
      target: q('[data-target]'),
      modeBtn: q('[data-mode]'),
      diffSel: q('[data-diff]'),
      styleSel: q('[data-style]'),
      camBtn: q('[data-cam]'),
      resetBtn: q('[data-reset]'),
      styleBadge: q('[data-style-badge]'),
      styleText: q('[data-style-text]'),
      styleDot: q('[data-style-badge] i'),
      toast: q('[data-toast]'),
      toastBig: q('[data-toast-big]'),
      toastSub: q('[data-toast-sub]'),
      toastCoach: q('[data-toast-coach]'),
      ringWrap: q('[data-ring-wrap]'),
      ringOuter: q('[data-ring-outer]'),
      slider: q('[data-aim]'),
      aimLbl: q('[data-aim-lbl]'),
      lastBalls: q('[data-last-balls]'),
      modal: q('[data-modal]'),
    };

    const on = (t, e, f, o) => { t.addEventListener(e, f, o); listeners.push([t, e, f, o]); };
    on(uiEls.slider, 'input', () => { sliderAim = clamp(parseFloat(uiEls.slider.value) || 0.5, 0, 1); updateAimUI(); });
    on(uiEls.modeBtn, 'click', () => {
      gameMode = gameMode === 'endless' ? 'challenge' : 'endless';
      uiEls.modeBtn.textContent = gameMode === 'endless' ? 'Endless Nets' : '12-Ball';
      hideModal();
      resetStats();
      queueNextBall(0.8);
      ctx.cv.focus();
    });
    on(uiEls.diffSel, 'change', () => {
      difficulty = uiEls.diffSel.value;
      if (session) { session.difficulty = difficulty; session.target = CHALLENGE_TARGET[difficulty]; }
      updateScoreUI();
      ctx.cv.focus();
    });
    on(uiEls.styleSel, 'change', () => { styleFilter = uiEls.styleSel.value; ctx.cv.focus(); });
    on(uiEls.camBtn, 'click', () => { camMode = camMode ^ 1; camSnap = true; ctx.cv.focus(); });
    on(uiEls.resetBtn, 'click', () => { hideModal(); resetStats(); queueNextBall(0.6); ctx.cv.focus(); });
    ui.querySelectorAll('[data-shot]').forEach(btn => {
      on(btn, 'pointerdown', e => {
        e.preventDefault();
        performSwing(btn.dataset.shot);
        ctx.cv.focus();
      });
    });
    on(ctx.cv, 'pointerdown', e => {
      if (e.target !== ctx.cv || phase === 'over') return;
      performSwing(e.shiftKey ? 'loft' : 'drive');
    });
    on(window, 'keydown', e => {
      if (!active || e.repeat) return;
      const c = e.code;
      if (c === 'Space') { e.preventDefault(); performSwing(e.shiftKey ? 'loft' : 'drive'); }
      else if (c === 'KeyW') { e.preventDefault(); performSwing('drive'); }
      else if (c === 'KeyZ' || c === 'KeyS') { e.preventDefault(); performSwing('block'); }
      else if (c === 'KeyE') { e.preventDefault(); performSwing('loft'); }
      else if (c === 'KeyV') { camMode = camMode ^ 1; camSnap = true; }
      else if (c === 'KeyR') { hideModal(); resetStats(); queueNextBall(0.6); }
    });
  };

  // ---- 11. Play Lifecycle (start / update / stop) ----
  const start = () => {
    active = true;
    prevFov = ctx.cam.fov;
    camMode = 0;
    camSnap = true;
    sliderAim = 0.5;
    ctx.cam.fov = 56;
    ctx.cam.updateProjectionMatrix();
    listeners = [];
    buildUI();
    resetStats();
    queueNextBall(1.0);
  };

  const stop = () => {
    active = false;
    for (const [t, e, f, o] of listeners) t.removeEventListener(e, f, o);
    listeners = [];
    ctx.ui.innerHTML = '';
    ctx.cam.fov = prevFov;
    ctx.cam.updateProjectionMatrix();
    strikerStumps.reset();
    ballMesh.visible = false;
    ballShadow.visible = false;
    trailMesh.visible = false;
    bounceRing.visible = false;
    timeRing3D.visible = false;
    aimGroup.visible = false;
    netRipple.visible = false;
    batter.body.visible = true;
    batter.setStance(0, 0, 0);
    bowler.root.position.copy(E3(0.25, 0, BOWL_Z + 1.4));
    bowler.setIdle(0);
    if (ctx.me) {
      ctx.me.x = spot[0];
      ctx.me.y = spot[1];
      ctx.me.yaw = YAW;
    }
    const s = session || { runs: 0, wickets: 0, balls: 0 };
    drawScoreboard(`${s.runs}/${s.wickets}`, `${s.balls}`, 'PRESS E TO BAT');
  };

  const updatePlay = (dt) => {
    if (!active) return;
    dt = clamp(dt, 0, 0.05);
    animT += dt;

    // Smooth aim adjustment via A/D or ArrowLeft/ArrowRight
    const k = ctx.key || {};
    const steer = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    if (steer) {
      sliderAim = clamp(sliderAim + steer * dt * 0.72, 0, 1);
      updateAimUI();
    }

    // Toast fade timer
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0 && uiEls.toast) uiEls.toast.classList.remove('show');
    }

    // Ripple ring expansion
    if (netRipple.visible) {
      rippleT += dt;
      netRipple.scale.setScalar(0.35 + rippleT * 3.4);
      netRipple.material.opacity = Math.max(0, 0.92 - rippleT * 1.8);
      if (rippleT > 0.52) netRipple.visible = false;
    }

    // Dynamic stumps tumbling physics
    strikerStumps.step(dt);

    // Batter stance/swing animation (local swing aim: -1 off/west, +1 on/east)
    const visualAim = (sliderAim - 0.5) * 2;
    if (swingAnim >= 0) {
      swingAnim += dt;
      batter.setSwing(swingAnim / 0.34, swingMode, (0.5 - swingEngAim) * 2);
      if (swingAnim > 0.65) swingAnim = -1;
    } else {
      const backlift = phase === 'runup' ? 0.55 : phase === 'flight' ? 0.95 : 0.15;
      batter.setStance(animT, backlift, visualAim);
    }

    // Phase state machine
    if (phase === 'ready') {
      phaseT -= dt;
      bowler.setIdle(animT);
      if (phaseT <= 0) { phase = 'runup'; phaseT = 0.78; }
    } else if (phase === 'runup') {
      const total = 0.78;
      phaseT -= dt;
      const u = clamp(1 - phaseT / total, 0, 1);
      const rz = BOWL_Z + 1.65 - u * (BOWL_Z + 1.65 - RELEASE.z);
      bowler.root.position.copy(E3(0.28, 0, rz));
      bowler.setRunup(u, u * 2.2);
      if (phaseT <= 0) {
        phase = 'flight';
        flightT = 0;
        ballMesh.visible = true;
        ballShadow.visible = true;
        if (uiEls.ringWrap) uiEls.ringWrap.classList.add('on');
      }
    } else if (phase === 'flight' && delivery) {
      const rate = getRate();
      flightT += dt * rate;
      bowler.setFollowThrough(flightT * 1.4);
      const impT = delivery.impactT;
      const p = sampleAtT(delivery.path, flightT);
      if (p) {
        const cz = Math.max(Z_MIN + 0.08, p.z);
        const cx = clamp(p.x, -HALF_W + 0.08, HALF_W - 0.08);
        const wp = E3(cx, Math.max(BALL_R + MAT_Y, p.y), cz);
        ballMesh.position.copy(wp);
        ballMesh.rotation.x -= dt * 22;
        ballShadow.position.copy(E3(p.x, MAT_Y + 0.008, p.z));
        ballShadow.scale.setScalar(clamp(1.1 - p.y * 0.22, 0.45, 1.0));
        if (!bounced && p.y <= BALL_R + MAT_Y + 0.06 && p.z < 12) {
          bounced = true;
          sfx('bounce');
        }
        // Update 3D + HUD closing timing rings
        const left = (impT - flightT) / rate;
        const ratio = clamp(left / Math.max(0.35, (impT * 0.85) / rate), 0, 1);
        const good = Math.abs(left) < 0.095 * (DIFFICULTY[difficulty]?.window || 1);
        if (uiEls.ringOuter) {
          uiEls.ringOuter.setAttribute('r', String(22 + ratio * 24));
          uiEls.ringOuter.setAttribute('stroke', good ? '#4ade80' : '#fde047');
        }
        timeRing3D.visible = true;
        timeRing3D.position.copy(E3(p.x, clamp(p.y, 0.35, 1.45), IMPACT_Z));
        timeRing3D.quaternion.copy(ctx.cam.quaternion);
        timeRing3D.scale.setScalar(0.18 + ratio * 0.42);
        timeRing3D.material.color.set(good ? '#4ade80' : '#fde047');
      }
      if ((flightT - impT) / rate > 0.28) {
        handleMiss(null);
      }
    } else if (phase === 'result') {
      resultT += dt;
      bowler.setIdle(animT);
      if (netPath && netPath.length) {
        const raw = sampleNetPath(netPath, resultT);
        if (raw) {
          const cl = clampToCageLocal(-raw.x, raw.y, raw.z);
          if (raw.hitWall && !rippleTriggered) {
            rippleTriggered = true;
            sfx('net');
            triggerNetRipple(cl.lx, cl.ly, cl.lz, result?.runs === 6 ? '#fde047' : result?.runs === 4 ? '#7dd3fc' : '#a7f3d0');
          }
          const wp = W3(cl.lx, cl.ly, cl.lz);
          ballMesh.position.copy(wp);
          ballMesh.rotation.z += dt * 16;
          ballShadow.position.copy(W3(cl.lx, MAT_Y + 0.008, cl.lz));
          updateTrail(wp);
        }
      }
      if (resultT > 1.95) queueNextBall(0.95);
    }

    // Camera choreography: Behind-Batter inside the cage OR Side/Wide Net overview
    const targetFov = camMode === 0 ? 56 : 52;
    if (Math.abs(ctx.cam.fov - targetFov) > 0.1) {
      ctx.cam.fov = targetFov;
      ctx.cam.updateProjectionMatrix();
    }
    const desiredP = camMode === 0 ? W3(-0.32, 2.18, -2.05) : W3(-1.92, 2.25, -2.35);
    const desiredL = camMode === 0 ? W3(visualAim * 0.45, 1.05, 14.2) : W3(0.18, 0.98, 9.8);
    batter.body.visible = camMode === 1;
    if (camSnap) {
      camSnap = false;
      camPos.copy(desiredP);
      camLook.copy(desiredL);
    } else {
      const kCam = 1 - Math.exp(-dt * 8);
      camPos.lerp(desiredP, kCam);
      camLook.lerp(desiredL, kCam);
    }
    ctx.cam.position.copy(camPos);
    ctx.cam.lookAt(camLook);
  };

  const updateAmbient = (dt) => {
    if (active) return;
    ambientT += dt;
    bowler.setIdle(ambientT);
    batter.setStance(ambientT, 0.15, Math.sin(ambientT * 0.6) * 0.25);
  };

  return {
    c: NC,
    range: 145,
    live,
    play: [{ x: spot[0], y: spot[1], r: 4.2, label: 'Practice cricket nets', start, update: updatePlay, stop }],
    update: updateAmbient,
    test: {
      NC,
      mapXY,
      W3,
      E3,
      state: () => ({
        active,
        phase,
        camMode,
        gameMode,
        difficulty,
        sliderAim,
        engAim: sliderToEngAim(sliderAim),
        stats: session ? {
          runs: session.runs,
          balls: session.balls,
          wickets: session.wickets,
          fours: session.fours,
          sixes: session.sixes,
          streak: session.streak,
          bestStreak: session.bestStreak,
          last: [...session.lastBalls],
          finished: session.finished,
          won: session.won,
        } : null,
        ballInCage: !ballMesh.visible ? true : (() => {
          const d = ballMesh.position;
          const mx = d.x - NC[0], my = -d.z - NC[1];
          const lx = mx * R[0] + my * R[1];
          const lz = mx * U[0] + my * U[1] + 10.45;
          const ly = d.y - Y0;
          return lx >= -HALF_W - 0.1 && lx <= HALF_W + 0.1 && lz >= Z_MIN - 0.1 && lz <= Z_MAX + 0.1 && ly >= -0.05 && ly <= CAGE_H + 0.1;
        })(),
      }),
      triggerBall: () => {
        if (!active) return;
        queueNextBall(0.01);
        phase = 'flight';
        flightT = Math.max(0.05, delivery.impactT - 0.01);
        ballMesh.visible = true;
        ballShadow.visible = true;
      },
      swingNow: (mode = 'drive', targetSliderAim) => {
        if (targetSliderAim !== undefined) {
          sliderAim = clamp(targetSliderAim, 0, 1);
        }
        performSwing(mode, 0.01);
      },
      setAimDeg: deg => { sliderAim = clamp(1 - degToAim(deg), 0, 1); updateAimUI(); },
      setCamMode: m => { camMode = m ? 1 : 0; camSnap = true; },
    },
  };
}
