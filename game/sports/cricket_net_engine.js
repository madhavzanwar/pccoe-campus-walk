/**
 * Cricket Net Practice — pure-JavaScript physics & gameplay engine.
 *
 * Adapted from `crictrend` (Cricket Arena) by bhushanj71
 * License: MIT (see game/sports/licenses/crictrend-MIT.txt)
 *
 * Zero dependencies — ES module that runs identically in browsers and Node.js.
 *
 * World axes (metres), seen from the batting camera behind the striker:
 *   +z  down the pitch, towards the bowler   (striker's stumps at z = 0)
 *   +x  off side  (screen right in the batting view)
 *   -x  leg side
 *   +y  up
 */

/* ── RNG & math helpers ─────────────────────────────────────────────────── */

/** Seeded RNG (mulberry32). Deterministic from (seed, inputs). */
export function makeRng(seed = Date.now()) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    /** float in [0,1) */
    next,
    /** float in [lo,hi) */
    range: (lo, hi) => lo + next() * (hi - lo),
    /** integer in [lo,hi] */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    /** true with probability p */
    chance: (p) => next() < p,
    /** roughly normal, mean 0, sd 1 (sum of 3 uniforms) */
    normal: () => (next() + next() + next() - 1.5) * 1.4142,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    seed: () => a
  };
}

/** Clamp with NaN/Infinity protection. */
export function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v) {
  return Number.isFinite(v) ? (v < 0 ? 0 : v > 1 ? 1 : v) : 0;
}

/* ── Shared constants ───────────────────────────────────────────────────── */

export const PITCH_LEN = 20.12;       // stump to stump (m)
export const PITCH_HALF_W = 1.525;    // pitch strip half-width (m)
export const CREASE_FRONT = 1.22;     // popping crease ahead of stumps (m)
export const STUMP_HALF_W = 0.1143;   // half of a 9-in wicket (m)
export const STUMP_H = 0.711;         // stump height (m)
export const IMPACT_Z = 1.25;         // where the bat meets the ball (m)
export const RELEASE = { y: 2.12, z: 18.6 };
export const GRAVITY = 9.81;
export const DRAG = 0.010;            // tuned so a well-struck loft carries ~65-75 m

/** Exact practice net cage dimensions: 4.6 m wide x 26.5 m long x 4.5 m high. */
export const NET_DIMS = { halfW: 2.3, backZ: -2.8, frontZ: 23.7, height: 4.5 };

const KEEPER_PACE = -11.5;
const KEEPER_SPIN = -2.4;
const LENGTH_MIN = 0.7;
const LENGTH_MAX = 11.5;
const AIM_RANGE = 96;                 // degrees either side of straight
const DEG = Math.PI / 180;

const DELIVERY_DT = 1 / 240;
const INPLAY_DT = 1 / 90;
const RUN_TIME = 2.9;
const FIELDER_SPEED = 6.6;
const REACTION = 0.32;
const REACH = 1.15;

/** Virtual outfield boundary ellipse centred on the middle of the pitch. */
const FIELD = { cx: 0, cz: PITCH_LEN / 2, rx: 62, rz: 66 };

function outsideBoundary(x, z) {
  const dx = x - FIELD.cx;
  const dz = z - FIELD.cz;
  return (dx * dx) / (FIELD.rx * FIELD.rx) + (dz * dz) / (FIELD.rz * FIELD.rz) >= 1;
}

export const STYLES = {
  pace:   { id: 'pace',   label: 'PACE',   short: 'Pace',   speed: [34, 41], bounce: 0.55, swing: 0.52, turn: 0.10, spin: false },
  slower: { id: 'slower', label: 'SLOWER', short: 'Slower', speed: [25, 30], bounce: 0.48, swing: 0.34, turn: 0.26, spin: false },
  spin:   { id: 'spin',   label: 'SPIN',   short: 'Spin',   speed: [21, 26], bounce: 0.56, swing: 0.10, turn: 0.85, spin: true }
};
export const STYLE_IDS = ['pace', 'slower', 'spin'];

export const POWER_MODES = [
  { id: 'block', label: 'BLOCK', hint: 'safe',             power: 0.14 },
  { id: 'drive', label: 'DRIVE', hint: 'along the ground', power: 0.62 },
  { id: 'loft',  label: 'LOFT',  hint: 'over the top',     power: 0.93 }
];

export const powerOf = (modeId) =>
  (POWER_MODES.find((m) => m.id === modeId) || POWER_MODES[1]).power;

/** Timing windows in seconds of player-perceived time before difficulty scaling. */
export const TIMING = [
  { grade: 'PERFECT', within: 0.055, quality: 1.00, tone: 'perfect' },
  { grade: 'GREAT',   within: 0.105, quality: 0.82, tone: 'great' },
  { grade: 'GOOD',    within: 0.170, quality: 0.60, tone: 'good' },
  { grade: 'EDGE',    within: 0.270, quality: 0.26, tone: 'poor' }
];
export const MISS_WINDOW = 0.27;

/** Practice-tuned difficulties: generous easy, balanced medium, crisp hard. */
export const DIFFICULTY = {
  easy: {
    id: 'easy', label: 'Easy',
    rate: 0.50, window: 1.65,
    aiSkill: 0.42, aiMistake: 0.28, aiAccuracy: 0.84,
    fieldSpeed: 0.80,
    hint: 'Relaxed pace and very generous timing windows.'
  },
  medium: {
    id: 'medium', label: 'Medium',
    rate: 0.66, window: 1.08,
    aiSkill: 0.64, aiMistake: 0.16, aiAccuracy: 0.88,
    fieldSpeed: 0.95,
    hint: 'Balanced practice pace and honest timing windows.'
  },
  hard: {
    id: 'hard', label: 'Hard',
    rate: 0.82, window: 0.76,
    aiSkill: 0.82, aiMistake: 0.07, aiAccuracy: 0.92,
    fieldSpeed: 1.12,
    hint: 'Crisp match pace with sharper timing windows.'
  }
};

/** Fielding presets for virtual run scoring (+x off, -x leg, +z bowler). */
const FIELD_SETS = {
  attacking: [
    { id: 'slip',      x: 2.6,  z: -8.5 },
    { id: 'point',     x: 21,   z: 2 },
    { id: 'cover',     x: 20,   z: 15 },
    { id: 'mid-off',   x: 13,   z: 27 },
    { id: 'mid-on',    x: -13,  z: 27 },
    { id: 'midwicket', x: -20,  z: 14 },
    { id: 'sq leg',    x: -22,  z: 2 },
    { id: 'fine leg',  x: -13,  z: -19 },
    { id: 'third man', x: 15,   z: -21 }
  ],
  practice: [
    { id: 'slip',      x: 3.4,  z: -9.5 },
    { id: 'point',     x: 24,   z: 3 },
    { id: 'cover',     x: 24,   z: 18 },
    { id: 'mid-off',   x: 16,   z: 32 },
    { id: 'mid-on',    x: -16,  z: 32 },
    { id: 'midwicket', x: -24,  z: 16 },
    { id: 'sq leg',    x: -26,  z: 2 },
    { id: 'fine leg',  x: -16,  z: -24 },
    { id: 'third man', x: 18,   z: -26 }
  ],
  spread: [
    { id: 'point',       x: 26,  z: 3 },
    { id: 'cover',       x: 30,  z: 22 },
    { id: 'long-off',    x: 20,  z: 52 },
    { id: 'long-on',     x: -20, z: 52 },
    { id: 'midwicket',   x: -30, z: 20 },
    { id: 'deep sq leg', x: -46, z: 4 },
    { id: 'fine leg',    x: -22, z: -34 },
    { id: 'third man',   x: 24,  z: -36 },
    { id: 'deep cover',  x: 45,  z: 16 }
  ]
};

/* ── Naming & slider conversion helpers ─────────────────────────────────── */

export function lengthName(z) {
  if (z < 2.2) return 'YORKER';
  if (z < 4.6) return 'FULL';
  if (z < 7.4) return 'GOOD LENGTH';
  if (z < 9.8) return 'SHORT';
  return 'BOUNCER';
}

export function lineName(x) {
  if (x > 0.78) return 'WIDE OF OFF';
  if (x > 0.26) return 'OUTSIDE OFF';
  if (x > -0.22) return 'AT THE STUMPS';
  if (x > -0.7) return 'ON THE PADS';
  return 'DOWN LEG';
}

/** Human-readable length band used for shot fit and feedback. */
export function lengthBand(lengthZ) {
  if (lengthZ < 2.2) return 'yorker';
  if (lengthZ < 4.6) return 'full';
  if (lengthZ < 7.4) return 'good';
  return 'short';
}

/** Aim slider 0..1 -> degrees (+ off side, - leg side). */
export const aimToDeg = (v) => (clamp01(v) * 2 - 1) * AIM_RANGE;
export const degToAim = (d) => clamp01((d / AIM_RANGE + 1) / 2);

/** Square shots want it short; driven shots want it full. */
function idealLengthFor(dirDeg) {
  const squareness = clamp(Math.abs(dirDeg) / AIM_RANGE, 0, 1);
  return 3.0 + squareness * 7.4;
}

/** Off-side shots want width; leg-side shots want it straight or at the pads. */
function idealLineFor(dirDeg) {
  return (dirDeg / AIM_RANGE) * 0.80;
}

/** Maps power slider 0..1 into exit-speed multiplier, loft, forgivingness, risk. */
function shotShape(power) {
  const p = clamp(power, 0, 1);
  return {
    powerMul: 0.15 + 0.95 * p,
    loft: clamp((p - 0.64) / 0.36, 0, 1),
    forgiving: 0.60 - 0.54 * p,
    risk: 0.10 + 0.82 * p
  };
}

/** Name of the shot described by direction angle (deg) and power (0..1). */
export function shotName(dirDeg, power) {
  if (power < 0.25) return 'BLOCK';
  const lofted = power > 0.74;
  let base;
  if (dirDeg < -64) base = 'PULL';
  else if (dirDeg < -30) base = 'SWEEP';
  else if (dirDeg < -11) base = 'ON DRIVE';
  else if (dirDeg <= 19) base = 'STRAIGHT DRIVE';
  else if (dirDeg <= 54) base = 'COVER DRIVE';
  else base = 'CUT';
  if (!lofted) return base;
  return base === 'CUT' ? 'UPPER CUT' : base === 'PULL' ? 'HOOK' : 'LOFTED ' + base;
}

/** Is the ball on the stumps as it passes them? */
export function hitsStumps(x, y) {
  return Math.abs(x) < STUMP_HALF_W + 0.036 && y > 0 && y < STUMP_H;
}

/* ── Delivery physics (adapted from crictrend/engine/delivery.js) ───────── */

/** First sample whose z has crossed `targetZ` travelling towards the batter. */
export function sampleAtZ(path, targetZ) {
  if (!Array.isArray(path) || path.length < 2) return null;
  for (let i = 1; i < path.length; i++) {
    if (path[i - 1].z >= targetZ && path[i].z < targetZ) {
      const a = path[i - 1];
      const b = path[i];
      const f = (a.z - targetZ) / Math.max(1e-6, a.z - b.z);
      return {
        t: a.t + (b.t - a.t) * f,
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        z: targetZ,
        bounced: b.bounced
      };
    }
  }
  return null;
}

/** Position at an arbitrary time (linear interpolation between samples). */
export function sampleAtT(path, t) {
  if (!Array.isArray(path) || !path.length) return { x: 0, y: 0, z: 0, bounced: false };
  if (!Number.isFinite(t) || t <= 0) return path[0];
  const i = Math.min(path.length - 1, Math.max(0, Math.floor(t / DELIVERY_DT)));
  const a = path[i];
  const b = path[Math.min(path.length - 1, i + 1)];
  if (!a || !b || b.t === a.t) return b || a;
  const f = clamp((t - a.t) / (b.t - a.t), 0, 1);
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + (b.z - a.z) * f,
    bounced: b.bounced
  };
}

function calculateDelivery({ style, length, line = 0, accuracy = 0.85, skill = 0.82, rng }) {
  const spec = STYLES[style] || STYLES.pace;
  const err = clamp((1 - accuracy) * (1.25 - skill * 0.45), 0, 1.4);
  const wanted = clamp(length ?? 5.6, LENGTH_MIN, LENGTH_MAX);

  const lengthZ = clamp(wanted + rng.normal() * 2.5 * err, 0.15, 14.5);
  const aimX = clamp(line + rng.normal() * 0.62 * err, -1.7, 1.9);
  const speed = clamp(rng.range(spec.speed[0], spec.speed[1]) * (1 - 0.05 * err), 15, 45);
  const restitution = clamp(spec.bounce + clamp((lengthZ - 6) / 6, 0, 1) * 0.14, 0.3, 0.82);

  const swingDir = rng.chance(0.5) ? 1 : -1;
  const swingAcc = spec.swing * swingDir * (0.9 + rng.next() * 0.9);
  const turnDir = spec.spin ? (rng.chance(0.62) ? 1 : -1) : swingDir;
  const turnVel = spec.turn * turnDir * (1.4 + rng.next() * 1.3);

  const releaseX = clamp(
    aimX * 0.45 + (spec.spin ? 0.28 : 0.42) * (rng.chance(0.5) ? 1 : -1) * 0.4,
    -0.9,
    0.9
  );

  // Phase 1: release -> pitch (ballistic + swing)
  const dz = RELEASE.z - lengthZ;
  const dx = aimX - releaseX;
  const dist = Math.hypot(dx, dz);
  const tPitch = clamp(dist / speed, 0.05, 3);
  const vy0 = (0.5 * GRAVITY * tPitch * tPitch - RELEASE.y) / tPitch;
  const vz0 = -dz / tPitch;
  const vx0 = dx / tPitch - 0.5 * swingAcc * tPitch;

  const path = [];
  const p = { x: releaseX, y: RELEASE.y, z: RELEASE.z };
  const v = { x: vx0, y: vy0, z: vz0 };
  let t = 0;
  let bounced = false;
  let pitchPoint = { x: aimX, z: lengthZ, t: tPitch };

  const MAX_T = 2.4;
  while (t < MAX_T) {
    path.push({ t, x: p.x, y: p.y, z: p.z, bounced });

    if (!bounced) {
      v.x += swingAcc * DELIVERY_DT;
      v.y -= GRAVITY * DELIVERY_DT;
    } else {
      const kd = 0.006 * Math.hypot(v.x, v.y, v.z);
      v.x -= v.x * kd * DELIVERY_DT;
      v.z -= v.z * kd * DELIVERY_DT;
      v.y -= (GRAVITY + v.y * kd) * DELIVERY_DT;
    }
    p.x += v.x * DELIVERY_DT;
    p.y += v.y * DELIVERY_DT;
    p.z += v.z * DELIVERY_DT;
    t += DELIVERY_DT;

    if (!bounced && p.y <= 0) {
      bounced = true;
      pitchPoint = { x: p.x, z: p.z, t };
      p.y = 0.001;
      v.y = Math.abs(v.y) * restitution;
      const carry = spec.spin ? 0.74 : 0.82;
      v.x = v.x * carry + turnVel;
      v.z *= carry;
    }
    if (bounced && p.y <= 0) {
      p.y = 0.001;
      v.y = Math.abs(v.y) * 0.45;
    }
    if (p.z < -13.5) break;
  }

  const impact = sampleAtZ(path, IMPACT_Z) || path[path.length - 1];
  const atStumps = sampleAtZ(path, 0);
  const wouldHitStumps = !!atStumps && hitsStumps(atStumps.x, atStumps.y);

  const impactX = impact ? impact.x : 0;
  const impactY = impact ? impact.y : 0.6;
  const wideOff = impactX > 1.06;
  const wideLeg = impactX < -0.94;
  const wideHigh = impactY > 2.05;
  const noBall = rng.chance(0.028 * (0.4 + err));

  return {
    style: spec.id,
    type: spec.id,
    label: `${lengthName(pitchPoint.z)} · ${spec.short}`,
    lengthLabel: lengthName(pitchPoint.z),
    lineLabel: lineName(pitchPoint.x),
    spin: spec.spin,
    speedKph: Math.round(speed * 3.6),
    speed,
    lengthZ: pitchPoint.z,
    lineX: pitchPoint.x,
    aimX,
    pitchPoint,
    swingAcc,
    turnVel,
    path,
    duration: path.length ? path[path.length - 1].t : 1,
    impactT: impact ? impact.t : 0.6,
    impactX,
    impactY,
    bouncedBeforeImpact: impact ? impact.bounced : true,
    wouldHitStumps,
    pitchedInLine: Math.abs(pitchPoint.x) < 0.42,
    wide: wideOff || wideLeg || wideHigh,
    wideSide: wideOff ? 'off' : wideLeg ? 'leg' : wideHigh ? 'high' : null,
    noBall,
    accuracy,
    err
  };
}

const MIX_CYCLE = ['pace', 'slower', 'pace', 'spin', 'pace', 'spin'];

/**
 * Plans a practice-friendly delivery for the Cricket Nets.
 * @param {object} [o]
 * @param {'mix'|'pace'|'slower'|'spin'} [o.styleFilter='mix']
 * @param {object} [o.rng]
 * @param {'easy'|'medium'|'hard'} [o.difficulty='medium']
 * @param {number} [o.ballNum=0]
 */
export function planDelivery({ styleFilter = 'mix', rng, difficulty = 'medium', ballNum = 0 } = {}) {
  const r = rng || makeRng(Date.now() + (ballNum + 1) * 7919);
  const diff = DIFFICULTY[difficulty] || DIFFICULTY.medium;

  let style;
  if (styleFilter === 'pace' || styleFilter === 'slower' || styleFilter === 'spin') {
    style = styleFilter;
  } else {
    const idx = Math.abs(Math.floor(Number(ballNum) || 0)) % MIX_CYCLE.length;
    style = MIX_CYCLE[idx];
  }

  // Mostly playable full/good/short lengths around stumps & outside off,
  // with occasional yorker/bouncer variety for engaging net practice.
  const roll = r.next();
  let length;
  let line;

  if (style === 'spin') {
    if (roll < 0.36) {
      length = r.range(2.6, 4.4);
      line = r.range(-0.28, 0.24);
    } else if (roll < 0.78) {
      length = r.range(4.4, 6.4);
      line = r.range(-0.30, 0.26);
    } else if (roll < 0.90) {
      length = r.range(1.6, 2.6);
      line = r.range(-0.20, 0.20);
    } else {
      length = r.range(6.4, 7.8);
      line = r.range(-0.28, 0.26);
    }
  } else {
    if (roll < 0.30) {
      // Full driving ball
      length = r.range(2.7, 4.6);
      line = r.range(-0.22, 0.42);
    } else if (roll < 0.64) {
      // Good length channel
      length = r.range(4.6, 7.2);
      line = r.range(-0.24, 0.46);
    } else if (roll < 0.82) {
      // Short / cut-pull ball
      length = r.range(7.2, 9.3);
      line = r.range(-0.32, 0.48);
    } else if (roll < 0.92) {
      // Occasional yorker
      length = r.range(1.1, 2.2);
      line = r.range(-0.18, 0.24);
    } else {
      // Occasional bouncer
      length = r.range(9.3, 10.7);
      line = r.range(-0.24, 0.28);
    }
  }

  // Keep net accuracy high so wides are occasional (~<=5%) rather than frustrating.
  const accuracy = clamp(diff.aiAccuracy + r.range(-0.11, 0.06), 0.72, 0.96);
  const skill = clamp(0.76 + (diff.aiSkill * 0.16), 0.76, 0.94);

  return calculateDelivery({ style, length, line, accuracy, skill, rng: r });
}

/* ── Shot evaluation (adapted from crictrend/engine/shot.js) ────────────── */

function calculateShot({ delivery, aim, power, timingError, windowScale = 1, skill = 0.78, rng }) {
  const aimV = clamp(aim, 0, 1);
  const powerV = clamp(power, 0, 1);
  const baseDir = aimToDeg(aimV);
  const shape = shotShape(powerV);
  const isBlock = powerV < 0.25;
  const label = shotName(baseDir, powerV);

  const err = Number.isFinite(timingError) ? timingError : 999;
  const abs = Math.abs(err);
  // Extra forgiveness when playing a watchful block.
  const scale = clamp(windowScale * (isBlock ? 1.25 : 1), 0.5, 2.5);

  let band = null;
  for (const b of TIMING) {
    if (abs <= b.within * scale) {
      band = b;
      break;
    }
  }
  if (!band) {
    return {
      aim: aimV, power: powerV, shotLabel: label, grade: 'MISSED', timingError: err,
      quality: 0, fit: 0, made: false, edge: false, contact: null
    };
  }
  let grade = band.grade;
  if (grade === 'EDGE') grade = err < 0 ? 'EARLY' : 'LATE';

  const idx = TIMING.indexOf(band);
  const lo = idx > 0 ? TIMING[idx - 1].within * scale : 0;
  const span = Math.max(1e-4, band.within * scale - lo);
  const inside = clamp(1 - (abs - lo) / span, 0, 1);
  const nextQ = TIMING[idx + 1]?.quality ?? 0.12;
  const timingQuality = nextQ + (band.quality - nextQ) * (0.45 + 0.55 * inside);

  const lenFit = clamp(1 - Math.abs(delivery.lengthZ - idealLengthFor(baseDir)) / 5.6, 0, 1);
  const lineFit = clamp(1 - Math.abs(delivery.impactX - idealLineFor(baseDir)) / 1.05, 0, 1);
  let fit = 0.56 * lenFit + 0.44 * lineFit;
  if (delivery.spin && baseDir < -22 && baseDir > -66) fit = Math.min(1, fit + 0.16);
  if (delivery.spin && Math.abs(baseDir) > 60) fit *= 0.88;
  fit = clamp(fit * (1 - shape.forgiving) + shape.forgiving, 0, 1);

  let quality = clamp(timingQuality * (0.30 + 0.70 * fit) * (0.74 + 0.26 * skill), 0, 1);

  const mistimed = grade === 'EARLY' || grade === 'LATE';
  let edge;
  if (isBlock && !mistimed) {
    // A timed block reliably meets the middle of the bat for SOLID DEFENCE.
    edge = false;
    quality = Math.max(quality, 0.58);
  } else if (isBlock) {
    edge = rng.chance(clamp(0.10 * (1 - quality), 0, 0.18));
  } else {
    const edgeChance = mistimed
      ? (0.20 + 0.34 * powerV) * (1 - quality)
      : 0.06 * (1 - quality);
    edge = rng.chance(clamp(edgeChance, 0, 0.85));
  }

  const band3 = lengthBand(delivery.lengthZ);

  let exitSpeed;
  let launchDeg;
  let dirDeg;
  if (edge) {
    const behindOff = delivery.impactX > -0.1;
    dirDeg = (behindOff ? 1 : -1) * rng.range(112, 168);
    exitSpeed = rng.range(7, 19) * (0.7 + 0.5 * quality);
    launchDeg = rng.range(3, 26);
  } else {
    exitSpeed = (9 + 33 * quality) * shape.powerMul * (0.9 + 0.2 * skill);
    launchDeg = shape.loft * 33 * (0.62 + 0.5 * quality) + (band3 === 'short' ? 4 : 0);
    if (quality < 0.42) launchDeg += 15 * (0.42 - quality) / 0.42;
    if (isBlock) launchDeg = Math.min(launchDeg, 10);
    launchDeg = clamp(launchDeg + rng.normal() * (isBlock ? 1.8 : 3.5), -4, 74);
    if (!isBlock && shape.loft === 0 && quality > 0.6) {
      launchDeg = clamp(launchDeg, 1.5, 16);
    }

    const spread = (isBlock ? 10 : 16 + 46 * (1 - quality)) * (1 - 0.25 * skill);
    const lineSkew = clamp(delivery.impactX * 14, -18, 18);
    dirDeg = baseDir + lineSkew * (1 - fit) + rng.normal() * spread * 0.5;
  }

  dirDeg = clamp(dirDeg, -178, 178);
  exitSpeed = clamp(exitSpeed, 2, 46);

  return {
    aim: aimV,
    power: powerV,
    shotLabel: label,
    grade,
    timingError: err,
    quality,
    fit,
    made: true,
    edge,
    lengthBand: band3,
    contact: {
      exitSpeed,
      launchDeg,
      dirDeg,
      dirRad: dirDeg * DEG,
      x: delivery.impactX,
      y: clamp(delivery.impactY, 0.12, 2.4),
      z: IMPACT_Z
    }
  };
}

/**
 * Evaluates a batter's shot with practice-net defense tuning and coach feedback.
 * @param {object} o
 * @param {object} o.delivery
 * @param {number} [o.aim=0.5]
 * @param {number} [o.power=0.62]
 * @param {number} [o.timingError=0]  seconds; negative = early, positive = late
 * @param {'easy'|'medium'|'hard'} [o.difficulty='medium']
 * @param {object} [o.rng]
 */
export function evaluateShot({ delivery, aim = 0.5, power = 0.62, timingError = 0, difficulty = 'medium', rng } = {}) {
  const r = rng || makeRng(Date.now());
  const diff = DIFFICULTY[difficulty] || DIFFICULTY.medium;
  const err = Number.isFinite(timingError) ? timingError : 0;
  const powerV = clamp(power, 0, 1);

  const shot = calculateShot({
    delivery,
    aim,
    power: powerV,
    timingError: err,
    windowScale: diff.window,
    skill: 0.78,
    rng: r
  });

  const rawMs = Math.round(err * 1000);
  const timingMs = rawMs === 0 ? 0 : rawMs;
  const absMs = Math.abs(timingMs);
  const dir = timingMs < 0 ? 'early' : 'late';
  const defended = Boolean(shot.made && powerV < 0.25 && !shot.edge);

  let feedback;
  if (!shot.made) {
    feedback = `Too ${dir} · ${absMs} ms`;
  } else if (defended) {
    feedback = absMs <= 4 ? 'SOLID DEFENCE' : `SOLID DEFENCE · ${absMs} ms ${dir}`;
  } else if (shot.edge) {
    feedback = 'EDGED!';
  } else if (shot.grade === 'PERFECT') {
    feedback = absMs <= 4 ? `PERFECT ${shot.shotLabel}` : `PERFECT ${shot.shotLabel} · ${absMs} ms ${dir}`;
  } else if (shot.grade === 'GREAT') {
    feedback = `GREAT ${shot.shotLabel} · ${absMs} ms ${dir}`;
  } else if (shot.grade === 'GOOD') {
    feedback = `${absMs} ms ${dir} · ${shot.shotLabel}`;
  } else {
    feedback = `${absMs} ms ${dir}`;
  }

  return {
    ...shot,
    timingMs,
    defended,
    feedback
  };
}

/* ── In-play & net cage physics (adapted from crictrend/engine/inplay.js) ─ */

function buildFielders(setId = 'practice', spin = false, rng = null) {
  const set = FIELD_SETS[setId] || FIELD_SETS.practice;
  const j = rng ? (m) => rng.range(-m, m) : () => 0;
  const out = set.map((f) => ({
    ...f,
    x: f.x + j(2.4),
    z: f.z + j(2.4),
    name: f.id,
    kind: 'field'
  }));
  out.push({ id: 'keeper', name: 'keeper', x: -0.2, z: spin ? KEEPER_SPIN : KEEPER_PACE, kind: 'keeper' });
  // In practice nets the bowler steps aside after release instead of brick-walling straight drives.
  return out;
}

function simulateInPlay({ contact, fielders, fieldSpeed = 0.95, rng, skill = 0.78 }) {
  const rad = contact.dirRad;
  const lp = contact.launchDeg * DEG;
  const sp = contact.exitSpeed;

  const p = { x: contact.x, y: Math.max(0.15, contact.y), z: contact.z };
  const v = {
    x: sp * Math.cos(lp) * Math.sin(rad),
    y: sp * Math.sin(lp),
    z: sp * Math.cos(lp) * Math.cos(rad)
  };

  const traj = [];
  let t = 0;
  let bounces = 0;
  let rolling = false;
  let crossed = null;

  for (let i = 0; i < 900; i++) {
    traj.push({ t, x: p.x, y: p.y, z: p.z, bounces, speed: Math.hypot(v.x, v.y, v.z) });

    if (!crossed && outsideBoundary(p.x, p.z)) {
      crossed = { t, x: p.x, y: p.y, z: p.z, bounces, index: traj.length - 1 };
    }

    if (rolling) {
      const s = Math.hypot(v.x, v.z);
      if (s < 0.25) {
        v.x = 0;
        v.z = 0;
        t += INPLAY_DT;
        break;
      }
      const f = Math.min(1, (1.35 * INPLAY_DT) / s);
      v.x -= v.x * f;
      v.z -= v.z * f;
      p.x += v.x * INPLAY_DT;
      p.z += v.z * INPLAY_DT;
      p.y = 0.036;
    } else {
      const s = Math.hypot(v.x, v.y, v.z);
      const kd = DRAG * s;
      v.x -= v.x * kd * INPLAY_DT;
      v.z -= v.z * kd * INPLAY_DT;
      v.y -= (GRAVITY + v.y * kd) * INPLAY_DT;
      p.x += v.x * INPLAY_DT;
      p.y += v.y * INPLAY_DT;
      p.z += v.z * INPLAY_DT;
      if (p.y <= 0.036) {
        p.y = 0.036;
        bounces++;
        v.y = Math.abs(v.y) * 0.40;
        v.x *= 0.72;
        v.z *= 0.72;
        if (v.y < 1.1) {
          rolling = true;
          v.y = 0;
        }
      }
    }
    t += INPLAY_DT;
    if (t > 9.5) break;
  }

  const firstBounceIdx = traj.findIndex((s) => s.bounces > 0);
  const airborneUntil = firstBounceIdx < 0 ? traj.length : firstBounceIdx;

  const speed = FIELDER_SPEED * clamp(fieldSpeed, 0.5, 1.6);
  let catchOpp = null;
  let stopOpp = null;

  for (let fi = 0; fi < fielders.length; fi++) {
    const f = fielders[fi];
    for (let i = 1; i < traj.length; i++) {
      const s = traj[i];
      if (s.y > 2.35) continue;
      const d = Math.hypot(s.x - f.x, s.z - f.z);
      const airborne = i < airborneUntil && s.y >= 0.30;

      if (airborne) {
        const reach = 0.8 + clamp(s.t * 0.22, 0, 0.9);
        const need = REACTION + Math.max(0, d - reach) / speed;
        const spareNeeded = clamp(0.06 + (s.speed - 13) * 0.022, 0.06, 0.7);
        if (need + spareNeeded <= s.t) {
          const cand = { fielderIdx: fi, fielder: f, t: s.t, index: i, x: s.x, z: s.z, y: s.y, spare: s.t - need, ballSpeed: s.speed };
          if (!catchOpp || cand.t < catchOpp.t) catchOpp = cand;
        }
      }

      const need2 = REACTION + Math.max(0, d - REACH) / speed;
      if (need2 <= s.t) {
        const cand = { fielderIdx: fi, fielder: f, t: s.t, index: i, x: s.x, z: s.z, y: s.y, spare: s.t - need2, ballSpeed: s.speed };
        if (!stopOpp || cand.t < stopOpp.t) stopOpp = cand;
        break;
      }
    }
  }

  const best = (catchOpp && (!stopOpp || catchOpp.t <= stopOpp.t + 0.25)) ? catchOpp : stopOpp;
  const bestIsCatch = best === catchOpp && !!catchOpp;

  if (crossed && (!best || best.t >= crossed.t)) {
    const six = crossed.bounces === 0 && crossed.y > 0.4;
    return {
      trajectory: traj,
      outcome: six ? 'six' : 'four',
      runs: six ? 6 : 4,
      boundary: six ? 6 : 4,
      chase: null,
      crossed,
      airborneUntil
    };
  }

  if (!best) {
    return { trajectory: traj, outcome: 'fielded', runs: 2, boundary: 0, chase: null, airborneUntil };
  }

  if (bestIsCatch) {
    const pCatch = clamp(
      0.58 + best.spare * 0.42 - Math.max(0, best.ballSpeed - 14) * 0.020
      + skill * 0.16 - (best.y > 1.9 ? 0.16 : 0),
      0.10,
      0.94
    );
    if (rng.chance(pCatch)) {
      return {
        trajectory: traj.slice(0, best.index + 1),
        outcome: 'caught',
        runs: 0,
        boundary: 0,
        chase: { ...best, caught: true, dropped: false },
        airborneUntil
      };
    }
    best.dropped = true;
    best.t += 0.65;
  }

  const toStumps = Math.min(
    Math.hypot(best.x, best.z),
    Math.hypot(best.x, best.z - PITCH_LEN)
  );
  const returnT = best.t + 0.34 + toStumps / 26;
  let runs = clamp(Math.floor((returnT + 0.5) / RUN_TIME), 0, 3);

  let runOut = false;
  if (runs >= 2) {
    const margin = returnT + 0.5 - runs * RUN_TIME;
    const risk = clamp((0.6 - margin) / 0.6, 0, 1) * 0.34;
    if (rng.chance(risk)) {
      runs -= 1;
      runOut = true;
    }
  }

  return {
    trajectory: traj.slice(0, Math.min(traj.length, best.index + 30)),
    outcome: runOut ? 'runout' : 'fielded',
    runs,
    boundary: 0,
    chase: { ...best, caught: false, dropped: !!best.dropped, returnT },
    airborneUntil
  };
}

/** Integrate the struck ball inside the 3D practice net cage with damped mesh rebounds. */
function integrateNetPath(contact) {
  const minX = -NET_DIMS.halfW + 0.05;
  const maxX = NET_DIMS.halfW - 0.05;
  const minY = 0.036;
  const maxY = NET_DIMS.height - 0.05;
  const minZ = NET_DIMS.backZ + 0.05;
  const maxZ = NET_DIMS.frontZ - 0.05;

  const rad = Number.isFinite(contact.dirRad) ? contact.dirRad : 0;
  const lp = (Number.isFinite(contact.launchDeg) ? contact.launchDeg : 8) * DEG;
  const sp = clamp(contact.exitSpeed, 0.5, 48);

  let x = clamp(contact.x, minX, maxX);
  let y = clamp(contact.y, minY, maxY);
  let z = clamp(contact.z, minZ, maxZ);

  let vx = sp * Math.cos(lp) * Math.sin(rad);
  let vy = sp * Math.sin(lp);
  let vz = sp * Math.cos(lp) * Math.cos(rad);

  const netPath = [];
  let t = 0;
  let rolling = false;
  let firstWallHit = null;
  const maxSteps = Math.round(2.8 / INPLAY_DT); // 2.8 s ceiling at 90 Hz

  for (let i = 0; i <= maxSteps; i++) {
    let hitWall = null;

    if (i > 0) {
      if (rolling) {
        const s = Math.hypot(vx, vz);
        if (s > 0.001) {
          const decel = Math.min(1, (1.45 * INPLAY_DT) / s);
          vx -= vx * decel;
          vz -= vz * decel;
        }
        x += vx * INPLAY_DT;
        z += vz * INPLAY_DT;
        y = minY;
      } else {
        const s = Math.hypot(vx, vy, vz);
        const kd = DRAG * s;
        vx -= vx * kd * INPLAY_DT;
        vz -= vz * kd * INPLAY_DT;
        vy -= (GRAVITY + vy * kd) * INPLAY_DT;
        x += vx * INPLAY_DT;
        y += vy * INPLAY_DT;
        z += vz * INPLAY_DT;
      }

      // Soft damped rebounds off the green mesh walls and roof
      if (x < minX) {
        x = minX;
        vx = Math.abs(vx) * 0.25;
        vy *= 0.72;
        vz *= 0.65;
        hitWall = 'west';
      } else if (x > maxX) {
        x = maxX;
        vx = -Math.abs(vx) * 0.25;
        vy *= 0.72;
        vz *= 0.65;
        hitWall = 'east';
      }

      if (z < minZ) {
        z = minZ;
        vz = Math.abs(vz) * 0.24;
        vx *= 0.65;
        vy *= 0.72;
        if (!hitWall) hitWall = 'south';
      } else if (z > maxZ) {
        z = maxZ;
        vz = -Math.abs(vz) * 0.24;
        vx *= 0.65;
        vy *= 0.72;
        if (!hitWall) hitWall = 'north';
      }

      if (y > maxY) {
        y = maxY;
        vy = -Math.abs(vy) * 0.24;
        vx *= 0.72;
        vz *= 0.72;
        if (!hitWall) hitWall = 'roof';
      } else if (y <= minY) {
        y = minY;
        if (!rolling) {
          vy = Math.abs(vy) * 0.42;
          vx *= 0.74;
          vz *= 0.74;
          if (vy < 0.85) {
            rolling = true;
            vy = 0;
          }
        } else {
          vy = 0;
        }
      }

      // Final hard clamp for safety against numerical overshoot
      x = clamp(x, minX, maxX);
      y = clamp(y, minY, maxY);
      z = clamp(z, minZ, maxZ);

      if (hitWall && !firstWallHit) firstWallHit = hitWall;
    }

    netPath.push({ t, x, y, z, hitWall });
    t += INPLAY_DT;

    if (rolling && i >= 10 && Math.hypot(vx, vz) < 0.18) break;
  }

  return { netPath, wallHit: firstWallHit };
}

/**
 * Simulates both virtual run scoring and real 3D ball rebounds inside the net cage.
 * @param {object} o
 * @param {object} o.shot      result of evaluateShot()
 * @param {object} [o.delivery]
 * @param {object} [o.rng]
 * @param {number} [o.fieldSpeed=0.95]
 */
export function simulateNetBall({ shot, delivery, rng, fieldSpeed = 0.95 } = {}) {
  const r = rng || makeRng(Date.now());
  if (!shot || !shot.made || !shot.contact) {
    return {
      runs: 0,
      boundary: 0,
      outcome: 'missed',
      netPath: [],
      summary: 'Swing and a miss',
      wallHit: null,
      maxDist: 0,
      maxHeight: 0
    };
  }

  const spin = Boolean(delivery && delivery.spin);
  const fielders = buildFielders('practice', spin, r);
  const inplay = simulateInPlay({
    contact: shot.contact,
    fielders,
    fieldSpeed,
    rng: r,
    skill: 0.78
  });

  // Measure virtual outfield distance & peak height from unconstrained flight
  let maxDist = 0;
  let maxHeight = 0;
  const cx = shot.contact.x;
  const cz = shot.contact.z;
  for (let i = 0; i < inplay.trajectory.length; i++) {
    const pt = inplay.trajectory[i];
    const d = Math.hypot(pt.x - cx, pt.z - cz);
    if (Number.isFinite(d) && d > maxDist) maxDist = d;
    if (Number.isFinite(pt.y) && pt.y > maxHeight) maxHeight = pt.y;
  }
  maxDist = Math.round(maxDist * 10) / 10;
  maxHeight = Math.round(maxHeight * 10) / 10;

  let runs = clamp(Math.round(inplay.runs), 0, 6);
  let boundary = inplay.boundary === 6 ? 6 : inplay.boundary === 4 ? 4 : 0;
  let outcome = inplay.outcome;

  if (shot.defended) {
    runs = r.chance(0.2) ? 1 : 0;
    boundary = 0;
    outcome = runs ? 'single' : 'defended';
  } else if (
    outcome === 'caught' &&
    shot.quality >= 0.72 &&
    !shot.edge &&
    !shot.defended &&
    shot.power >= 0.45 &&
    shot.power < 0.78
  ) {
    // Protect well-timed grounded drives from frustrating close-in catches.
    runs = r.chance(0.35) ? 4 : (r.chance(0.55) ? 2 : 3);
    boundary = runs === 4 ? 4 : 0;
    outcome = runs === 4 ? 'four' : 'fielded';
  } else if (outcome === 'fielded' && runs === 1) {
    outcome = 'single';
  } else if (outcome === 'fielded' && runs === 0) {
    outcome = 'dot';
  }

  const { netPath, wallHit } = integrateNetPath(shot.contact);

  let summary;
  if (shot.defended) {
    summary = runs ? 'Defended softly into a gap · 1 run' : 'Solid defence, dead near the crease';
  } else if (outcome === 'six') {
    summary = wallHit === 'roof'
      ? `SIX! Into the roof net · ${Math.round(maxDist)} m`
      : `SIX! Cleared the ropes · ${Math.round(maxDist)} m`;
  } else if (outcome === 'four') {
    summary = `FOUR! Cracked past the field · ${Math.round(maxDist)} m`;
  } else if (outcome === 'caught') {
    summary = 'Mistimed and caught out!';
  } else if (runs === 0) {
    summary = shot.edge ? 'Edged straight to the fielder' : 'Fielded cleanly · dot ball';
  } else {
    summary = `${shot.shotLabel || 'Good shot'} · ${runs} run${runs === 1 ? '' : 's'}`;
  }

  return {
    runs,
    boundary,
    outcome,
    netPath,
    summary,
    wallHit,
    maxDist,
    maxHeight
  };
}

/* ── Wicket evaluation on miss (adapted from crictrend/engine/inplay.js) ── */

function calculateWicket({ delivery, shot, rng, spinKeeperUp }) {
  if (delivery.noBall) return { out: false, how: null, byes: 0 };

  const y = delivery.impactY;
  const x = delivery.impactX;
  const padHeight = y < 0.92;
  const padLine = x > -0.62 && x < 0.30;
  const struckPad = padHeight && padLine && rng.chance(0.78);

  if (struckPad) {
    const wouldHit = delivery.wouldHitStumps;
    const inLine = delivery.pitchedInLine || delivery.lineX < 0.42;
    if (wouldHit && inLine) {
      if (rng.chance(0.42)) return { out: true, how: 'bowled', byes: 0 };
      if (rng.chance(0.74)) return { out: true, how: 'lbw', byes: 0 };
    }
    return { out: false, how: null, byes: 0 };
  }

  if (delivery.wouldHitStumps) return { out: true, how: 'bowled', byes: 0 };

  const advanced = shot && shot.power > 0.55;
  if (spinKeeperUp && advanced && rng.chance(0.34)) return { out: true, how: 'stumped', byes: 0 };

  const byes = rng.chance(0.07) ? (rng.chance(0.8) ? 1 : 2) : 0;
  return { out: false, how: null, byes };
}

/**
 * Resolves a missed/left delivery into bowled, lbw, stumped, byes, or dot ball.
 * @param {object} o
 * @param {object} o.delivery
 * @param {object} [o.shot]
 * @param {object} [o.rng]
 */
export function evaluateMiss({ delivery, shot, rng } = {}) {
  const r = rng || makeRng(Date.now());
  const w = calculateWicket({
    delivery,
    shot,
    rng: r,
    spinKeeperUp: Boolean(delivery && delivery.spin)
  });

  let label;
  if (w.out && w.how === 'bowled') label = 'BOWLED!';
  else if (w.out && w.how === 'lbw') label = 'LBW!';
  else if (w.out && w.how === 'stumped') label = 'STUMPED!';
  else if (w.byes > 0) label = `${w.byes} BYE${w.byes > 1 ? 'S' : ''}`;
  else label = 'DOT BALL';

  return {
    out: Boolean(w.out),
    how: w.how || null,
    byes: w.byes || 0,
    label
  };
}

/* ── Session / scorecard tracker ────────────────────────────────────────── */

/**
 * Creates a practice (`'nets'`) or target-chase (`'challenge'`) session tracker.
 * @param {object} [o]
 * @param {'nets'|'challenge'} [o.mode='nets']
 * @param {'easy'|'medium'|'hard'} [o.difficulty='medium']
 * @param {number} [o.target=24]
 * @param {number} [o.maxBalls=12]
 */
export function createSession({ mode = 'nets', difficulty = 'medium', target = 24, maxBalls = 12 } = {}) {
  const session = {
    mode: mode === 'challenge' ? 'challenge' : 'nets',
    difficulty: DIFFICULTY[difficulty] ? difficulty : 'medium',
    target: Math.max(1, Math.round(Number(target) || 24)),
    maxBalls: Math.max(1, Math.round(Number(maxBalls) || 12)),
    runs: 0,
    balls: 0,
    wickets: 0,
    fours: 0,
    sixes: 0,
    streak: 0,
    bestStreak: 0,
    defended: 0,
    perfects: 0,
    lastBalls: [],
    finished: false,
    won: false,
    summary: '',

    /**
     * Records a completed delivery and updates running totals & win/loss status.
     */
    recordBall({
      runs = 0,
      out = false,
      defended = false,
      grade = '',
      shotLabel = '',
      outcome = '',
      boundary = 0,
      timingMs = 0,
      how = null
    } = {}) {
      const r = clamp(Math.round(Number(runs) || 0), 0, 6);
      session.balls += 1;

      if (out) {
        session.wickets += 1;
        session.streak = 0;
        session.lastBalls.push('W');
      } else {
        session.runs += r;
        if (boundary === 4 || r === 4) session.fours += 1;
        if (boundary === 6 || r === 6) session.sixes += 1;
        if (defended) session.defended += 1;
        if (grade === 'PERFECT') session.perfects += 1;

        if (r > 0 || defended) {
          session.streak += 1;
          if (session.streak > session.bestStreak) session.bestStreak = session.streak;
        } else {
          session.streak = 0;
        }

        const token = defended && r === 0 ? 'D' : String(r);
        session.lastBalls.push(token);
      }

      if (session.lastBalls.length > 6) {
        session.lastBalls.splice(0, session.lastBalls.length - 6);
      }

      if (session.mode === 'nets') {
        session.finished = false;
        session.won = false;
        if (out) {
          session.summary = `${how ? how.toUpperCase() : 'OUT'}! Reset guard & keep batting`;
        } else if (r === 6) {
          session.summary = `SIX! ${session.runs} runs off ${session.balls} balls`;
        } else if (r === 4) {
          session.summary = `FOUR! ${session.runs} runs off ${session.balls} balls`;
        } else if (defended) {
          session.summary = `Solid defence (${session.defended} blocked)`;
        } else {
          session.summary = `${shotLabel || outcome || 'Ball'} · ${session.runs} runs (${session.balls} balls)`;
        }
      } else {
        const won = session.runs >= session.target;
        const finished = won || session.balls >= session.maxBalls || session.wickets >= 3;
        session.won = won;
        session.finished = finished;

        if (won) {
          session.summary = `Target chased! ${session.runs}/${session.wickets} in ${session.balls} balls`;
        } else if (session.wickets >= 3) {
          session.summary = `All out! Scored ${session.runs}/${session.target} in ${session.balls} balls`;
        } else if (session.balls >= session.maxBalls) {
          const shortBy = Math.max(0, session.target - session.runs);
          session.summary = `Over! Scored ${session.runs}/${session.target} (${shortBy} short)`;
        } else {
          const need = Math.max(0, session.target - session.runs);
          const left = Math.max(0, session.maxBalls - session.balls);
          session.summary = `Need ${need} from ${left} ball${left === 1 ? '' : 's'}`;
        }
      }

      // Silence unused parameter lint note if someone inspects timingMs
      void timingMs;

      return {
        finished: session.finished,
        won: session.won,
        summary: session.summary
      };
    }
  };

  return session;
}
