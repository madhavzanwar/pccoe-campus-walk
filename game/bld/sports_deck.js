// Platform round the sports hall: floor with a railing and a blue canopy, round at the corners, steps from the main road.
// SEEN (campus video stills sent by a contributor, 31 December 2026): white railing with thin upright bars on a white concrete edge, blue sheets on white steel frames that go round the corner,
//  the road falls along the front, so the platform stands about 0.5 m above it in the north and a good metre at the corner to the Academic building. There the ground goes further down to the parking below the hall.
//  On the side of the sports ground the floor lies a little above the grass.
// GUESS: 2 m width, the place of the steps, the number of frames, the platform behind the last pillar in the east.
import * as THREE from 'three';
import { COURT_Y, rise } from '../land.js';

export const OUT = 2; // width of the platform
const RAIL = '#e8e6df',
  EDGE = '#dedbd0',
  STEEL = '#e3e7ea',
  // the hall: its corner at the main road and the lane, along the lane, away from the lane
  A = [61.85, 45.18],
  U = [0.98989, -0.14181],
  V = [0.14181, 0.98989],
  L = 35.963,
  D = 20.8,
  DOOR = 10.4, // middle of the steps, metres from the lane
  HALF = 1.6,
  TREAD = 0.32;
// s = metres along the lane wall from the main road, d = metres from that wall into the hall
const at = (s, d) => [A[0] + U[0] * s + V[0] * d, A[1] + U[1] * s + V[1] * d],
  local = (x, y) => [(x - A[0]) * U[0] + (y - A[1]) * U[1], (x - A[0]) * V[0] + (y - A[1]) * V[1]];
let floorY = 0,
  steps = 0;
// height of the platform and its steps above the ground at x, y, for the walker. The strip above the lane is left out: people walk below it
export function deckAt(x, y) {
  const [s, d] = local(x, y);
  if (s < -OUT - 3.2 || s > L || d < -0.05 || d > D + OUT) return 0;
  const top = COURT_Y + floorY - rise(x, y);
  if (d > D ? Math.hypot(Math.min(0, s), d - D) <= OUT : s <= 0 && s >= -OUT) return top;
  if (s < -OUT && Math.abs(d - DOOR) < HALF) return Math.max(0, top * (1 - Math.ceil((-OUT - s) / TREAD) / (steps + 1)));
  return 0;
}
// the edge o metres in front of the walls: from the east end of the lane side round to the east end of the other side
const edge = (o, step) => {
  const q = [],
    line = (a, b) => {
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let i = 0; i < n; i++) q.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    },
    bow = (c, from) => {
      for (let i = 0; i < 6; i++)
        q.push([c[0] + o * Math.cos(from - (i * Math.PI) / 12), c[1] + o * Math.sin(from - (i * Math.PI) / 12)]);
    };
  line([L, -o], [0, -o]);
  bow([0, 0], -Math.PI / 2);
  line([-o, 0], [-o, DOOR - HALF]);
  line([-o, DOOR - HALF], [-o, DOOR + HALF]);
  line([-o, DOOR + HALF], [-o, D]);
  bow([0, D], Math.PI);
  line([0, D + o], [L, D + o]);
  q.push([L, D + o]);
  return q;
};
// what stops the walker: the rail, the ends of the platform and the closed walls of the parking
export function fences() {
  const q = edge(OUT, 6),
    l = [];
  for (let i = 0; i < q.length - 1; i++) {
    const m = (q[i][1] + q[i + 1][1]) / 2;
    if (q[i][1] >= 0 && !(q[i][0] < 0 && Math.abs(m - DOOR) < HALF)) l.push([at(...q[i]), at(...q[i + 1])]);
  }
  for (const [a, b] of [
    [
      [0, 0],
      [-OUT, 0],
    ],
    [
      [0, 0],
      [0, D],
    ],
    [
      [0, D],
      [L, D],
    ],
    [
      [L, D],
      [L, D + OUT],
    ],
  ])
    l.push([at(...a), at(...b)]);
  for (const e of [-1, 1]) l.push([at(-OUT, DOOR + HALF * e), at(-OUT - TREAD * steps, DOOR + HALF * e)]);
  return l;
}

export function deck(kit, UP) {
  const { B, b } = kit,
    foot = (s, d) => rise(...at(s, d)) - b.y,
    P = (s, d, h) => [...at(s, d), h],
    turn = (x, y) => [U[0] * x + V[0] * y, U[1] * x + V[1] * y],
    away = (p, q, k = 1) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [...turn(((p[1] - q[1]) / l) * -k, ((q[0] - p[0]) / l) * -k), 0];
    },
    box = (s, d, h, l, w, t, c, dir = [1, 0]) => B.box(...at(s, d), h, turn(...dir), l, w, t, c, true);
  floorY = UP;
  steps = Math.max(2, Math.round((UP - foot(-OUT - 2, DOOR)) / 0.17));
  const run = (o, step) => edge(o, step).slice(),
    rim = run(OUT, 1.9),
    wall = ([s, d]) => [Math.max(0, Math.min(L, s)), Math.max(0, Math.min(D, d))],
    isDoor = (p, q) => p[0] < 0 && Math.abs((p[1] + q[1]) / 2 - DOOR) < HALF;

  // ---- floor, edge, underside, wall down to the ground
  for (let i = 0; i < rim.length - 1; i++) {
    const [p, q] = [rim[i], rim[i + 1]],
      [v, w] = [wall(p), wall(q)],
      n = away(p, q),
      // the round corner at the main road is closed, the open part starts at the first pillar
      lane = p[1] < 0 && q[0] > -0.01,
      // only a beam above the lane, a closed wall on the other sides
      low = (z) => (lane ? UP - 0.62 : foot(...z) - 0.3);
    B.quad(P(...p, UP), P(...q, UP), P(...w, UP), P(...v, UP), [0, 0, 1], i % 2 ? '#c9c5ba' : '#cdc9be');
    B.quad(P(...p, UP - 0.34), P(...q, UP - 0.34), P(...q, UP + 0.1), P(...p, UP + 0.1), n, EDGE);
    B.quad(
      P(...p, low(p)),
      P(...q, low(q)),
      P(...q, UP - 0.34),
      P(...p, UP - 0.34),
      n,
      lane ? EDGE : i % 3 ? '#b9b4a7' : '#b2ad9f',
    );
    if (lane) {
      const r = (z) => [z[0], Math.min(0, z[1] + 0.18)];
      B.quad(P(...p, UP - 0.62), P(...q, UP - 0.62), P(...r(q), UP - 0.62), P(...r(p), UP - 0.62), [0, 0, -1], '#c9c6bc');
      B.quad(
        P(...r(p), UP - 0.62),
        P(...r(q), UP - 0.62),
        P(...r(q), UP - 0.2),
        P(...r(p), UP - 0.2),
        n.map((k) => -k),
        '#c9c6bc',
      );
      B.quad(P(...p, UP - 0.2), P(...q, UP - 0.2), P(...w, UP - 0.2), P(...v, UP - 0.2), [0, 0, -1], '#d5d2c8');
    }
  }
  // the parking is closed in the west and in the north
  box(0.1, -OUT / 2, -0.2, 0.2, OUT - 0.1, UP - 0.1, '#cfcbbf');
  box(0.1, D / 2, 0, 0.2, D, UP - 0.4, '#cfcbbf');
  box(L / 2, D - 0.1, 0, L, 0.2, UP - 0.4, '#cfcbbf');
  for (const d of [-OUT / 2, D + OUT / 2]) box(L - 0.06, d, UP - 0.34, 0.12, OUT, 0.44, EDGE);

  // ---- railing
  const bars = (p, q) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      dir = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
      m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    for (const [h, t] of [
      [0.2, 0.045],
      [1.02, 0.06],
    ])
      box(...m, UP + h, l + 0.02, 0.05, t, RAIL, dir);
    box(...p, UP + 0.08, 0.06, 0.06, 1, RAIL, dir);
    const n = Math.round(l / 0.17),
      out = away(p, q);
    for (let k = 1; k < n; k++) {
      const [s, d] = [p[0] + dir[0] * ((l * k) / n), p[1] + dir[1] * ((l * k) / n)],
        c = [dir[0] * 0.013, dir[1] * 0.013];
      for (const e of [1, -1])
        B.quad(
          P(s - c[0], d - c[1], UP + 0.22),
          P(s + c[0], d + c[1], UP + 0.22),
          P(s + c[0], d + c[1], UP + 1.03),
          P(s - c[0], d - c[1], UP + 1.03),
          out.map((v) => v * e),
          RAIL,
        );
    }
  };
  const R = run(OUT - 0.08, 1.9);
  for (let i = 0; i < R.length - 1; i++) if (!isDoor(R[i], R[i + 1])) bars(R[i], R[i + 1]);
  for (const [p, q] of [
    [
      [L - 0.06, -OUT + 0.08],
      [L - 0.06, 0],
    ],
    [
      [L - 0.06, D],
      [L - 0.06, D + OUT - 0.08],
    ],
    [
      [-OUT + 0.08, 0.02],
      [0, 0.02],
    ],
  ])
    bars(p, q);

  // ---- steps to the main road
  for (let k = 1; k <= steps; k++) {
    const s = -OUT - TREAD * (k - 0.5),
      g = foot(s, DOOR),
      h = UP - ((UP - foot(-OUT - TREAD * steps, DOOR)) * k) / (steps + 1);
    box(s, DOOR, g - 0.1, TREAD, HALF * 2, h - g + 0.1, k % 2 ? '#bdb8ab' : '#b3aea1');
  }
  for (const e of [-1, 1]) {
    const d = DOOR + HALF * e,
      s = -OUT - TREAD * steps,
      g = foot(s, d);
    for (const h of [0.5, 0.95])
      for (const k of [-1, 1])
        B.quad(
          P(-OUT, d, UP + h - 0.02),
          P(s, d, g + h - 0.02),
          P(s, d, g + h + 0.03),
          P(-OUT, d, UP + h + 0.03),
          [V[0] * k, V[1] * k, 0],
          RAIL,
        );
    box(s, d, g, 0.05, 0.05, 0.98, RAIL);
  }

  // ---- canopy: blue sheets that bend down at the edge, on white frames
  const form = [
      [0.02, 2.98],
      [1.1, 3.06],
      [1.85, 2.96],
      [2.4, 2.7],
      [2.58, 2.42],
    ],
    sheet = new B.constructor(),
    lines = form.map(([o]) => run(o, 1.9));
  for (let j = 0; j < form.length - 1; j++)
    for (let i = 0; i < lines[j].length - 1; i++) {
      const [h, k] = [UP + form[j][1], UP + form[j + 1][1]],
        n = away(rim[i], rim[i + 1]),
        a = (k - h) / (form[j + 1][0] - form[j][0]);
      sheet.quad(
        P(...lines[j][i], h),
        P(...lines[j][i + 1], h),
        P(...lines[j + 1][i + 1], k),
        P(...lines[j + 1][i], k),
        [n[0] * -a, n[1] * -a, 1],
        '#ffffff',
      );
    }
  const mesh = sheet.mesh(
    new THREE.MeshStandardMaterial({
      color: '#1c57c4',
      emissive: '#0c3fae',
      emissiveIntensity: 0.4,
      roughness: 0.45,
      side: THREE.DoubleSide,
    }),
  );
  mesh.name = 'canopy of the sports hall';
  kit.add(mesh);
  const rod = (p, q, t = 0.05) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = away(p, q);
    for (const k of [1, -1])
      B.quad(
        P(p[0], p[1], p[2] - t / 2),
        P(q[0], q[1], q[2] - t / 2),
        P(q[0], q[1], q[2] + t / 2),
        P(p[0], p[1], p[2] + t / 2),
        n.map((v) => v * k),
        STEEL,
      );
    return l;
  };
  const inner = run(0.04, 1.9),
    tip = run(2.42, 1.9);
  for (let i = 0; i < R.length; i++) {
    const [v, p, q] = [inner[i], R[i], tip[i]];
    rod([...v, UP + 2.62], [...p, UP + 2.72], 0.06);
    rod([...p, UP + 2.72], [...q, UP + 2.6], 0.05);
    rod([...v, UP + 2.2], [(v[0] + p[0]) / 2, (v[1] + p[1]) / 2, UP + 2.66], 0.045);
    if (i % 2 === 0 || i === R.length - 1) box(...p, UP + 0.08, 0.07, 0.07, 2.72, STEEL);
    if (i)
      for (const o of [R, tip]) rod([...o[i - 1], UP + (o === R ? 2.78 : 2.56)], [...o[i], UP + (o === R ? 2.78 : 2.56)], 0.05);
  }
}
