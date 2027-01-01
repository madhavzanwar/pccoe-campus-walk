// The raised concrete court in front of the Architecture college, the yellow yard below it and the seats at its north end.
// SEEN (Google Maps photo from above, sent by the owner, January 2027; places measured in it): the court, its end wall with five pots and the steps down to the yard, the short steps down to the green ground,
//  the pale box with two lids beside the corner of the college, two-wheelers in the yard, the walled corner with seats below a blue shade, the yellow and red walk beside it.
// GUESS: size and posts of the shade, number of benches, who sits there. The ground is terrace() in land.js, the paving is in floor.js.
import * as THREE from 'three';
import { Batch } from './build.js';
import { bench, benchPaint, benchColour, pot } from './places.js';
import { UNIFORM } from './details.js';
import { Squad } from './athlete.js';
import { dress } from './uniform.js';
import { parkRow } from './vehicles.js';
import { rise, PLAZA } from './land.js';
const AX = [0.652, 0.758],
  AZ = [0.758, -0.652];
// x = metres from the building front (minus = towards the green ground), z = metres along the front from its left end, seen from outside
export const at = (x, z) => [-8.6 + AX[0] * x + AZ[0] * z, -25 + AX[1] * x + AZ[1] * z];
const C = PLAZA.at;
// people walk here: from the lane at the Polytechnic over the court to the steps above the yard
export const LANE = [C(38, 2.4), C(28, 2.5), C(22, 4.9), C(3, 5)];
// the corner with seats: from, to along the front, its two long sides, and the shade above it: middle and half sizes
const SEATING = { from: 27.3, to: 35.3, near: 4.4, far: 8.7 },
  SHADE = { al: 32.3, out: 6.7, a: 2.1, b: 2.5, h: 2.5 };
export const SEATS = [-1.25, 1.25].flatMap((a) =>
  [-1.1, 1.1].map((b) => ({ p: C(SHADE.al + a, SHADE.out + b), u: a > 0 ? [-0.646, -0.763] : [0.646, 0.763] })),
);
SEATS.forEach((b, i) => {
  b.c = benchColour(i);
});
export function build(ctx) {
  const { scene, std, solids, M, PP } = ctx,
    W = new Batch(),
    B = new Batch(),
    K = new Batch(),
    T = new Batch(),
    WALL = '#e6d9ba',
    CAP = '#d9d2c0',
    STEP = '#ded8c9',
    RISER = '#8f887a',
    UP = [0, 0, 1],
    DIR = [-0.763, 0.646], // along the front
    OUT = [-0.646, -0.763],
    // heights in W are metres above the street, rise() is taken off at every corner
    Z = (p, h) => [p[0], p[1], h - rise(...p)],
    q4 = (a, b, c, d, n, col) => W.quad(Z(...a), Z(...b), Z(...c), Z(...d), n, col),
    // a straight wall from a to b (along, out), w wide. lo, hi = height at a and at b
    wall = (a, b, w, lo, hi, color = WALL, cap = CAP) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        P = (e, k) => {
          const m = e ? b : a;
          return C(m[0] - u[1] * k * (w / 2), m[1] + u[0] * k * (w / 2));
        },
        dir = (s, t) => [DIR[0] * s + OUT[0] * t, DIR[1] * s + OUT[1] * t, 0];
      for (const k of [-1, 1])
        q4([P(0, k), lo[0]], [P(1, k), lo[1]], [P(1, k), hi[1]], [P(0, k), hi[0]], dir(-u[1] * k, u[0] * k), color);
      for (const e of [0, 1])
        q4(
          [P(e, -1), lo[e]],
          [P(e, 1), lo[e]],
          [P(e, 1), hi[e]],
          [P(e, -1), hi[e]],
          dir(u[0] * (e ? 1 : -1), u[1] * (e ? 1 : -1)),
          color,
        );
      q4([P(0, -1), hi[0]], [P(1, -1), hi[1]], [P(1, 1), hi[1]], [P(0, 1), hi[0]], UP, cap);
    },
    block = (a, b) => solids.push([C(...a), C(...b)]),
    top = (al, out) => rise(...C(al, out)),
    YARD = top(-3, 4);
  // ---- the end wall above the yard, with the steps in it
  const [mid, half] = PLAZA.yard,
    END = 0.15;
  for (const [s, t, over] of [
    [-0.1, mid - half, 0.13],
    [mid + half, 9.05, 0.02],
  ]) {
    wall([END, s], [END, t], 0.44, [YARD - 0.3, YARD - 0.3], [top(0.6, Math.max(0.3, s)) + over, top(0.6, 8.2) + over]);
    block([END, s], [END, t]);
  }
  // steps: the ground below is an even slope. Each step lies with its middle on it, so feet meet the steps
  const flight = (from, to, n, hi, lo, P, n0, width) => {
    const r = (hi - lo) / n,
      w = (to - from) / n;
    for (let k = 0; k < n; k++) {
      const a = from + w * k,
        b = a + w,
        h = hi - r * (k + (k ? 0.5 : 0)),
        next = k === n - 1 ? lo - 0.05 : hi - r * (k + 1.5);
      q4([P(a, -width), h], [P(a, width), h], [P(b, width), h], [P(b, -width), h], UP, STEP);
      q4([P(b, -width), next], [P(b, width), next], [P(b, width), h], [P(b, -width), h], n0, RISER);
    }
  };
  {
    const hi = top(0.6, mid) + 0.045,
      lo = top(-2.7, mid) + 0.035;
    flight(-0.1, 2.4, 8, hi, lo, (s, k) => C(-s, mid + k), [-DIR[0], -DIR[1], 0], half);
    for (const k of [-1, 1]) {
      const o = mid + k * (half + 0.06);
      wall([0.1, o], [-2.5, o], 0.12, [YARD - 0.3, YARD - 0.3], [hi + 0.16, lo + 0.16], '#ece7da', '#f1ede2');
      block([0, o], [-2.4, o]);
    }
  }
  // ---- the edge above the green ground, with four steps down
  const [cut, wide] = PLAZA.grass,
    EDGE = 8.86,
    low = (al) => top(al, 9.4) - 0.3;
  for (const [s, t] of [
    [0.36, cut - wide - 0.25],
    [cut + wide + 0.25, 27.2],
    [27.2, 32.5],
  ]) {
    wall([s, EDGE], [t, EDGE], 0.42, [low(s), low(t)], [top(s, 8.3) + 0.035, top(t, 8.3) + 0.035]);
    block([s, EDGE], [t, EDGE]);
  }
  {
    const hi = top(cut, 7) + 0.045;
    flight(7.3, 8.7, 4, hi, top(cut, 9) + 0.055, (s, k) => C(cut + k, s), [...OUT, 0], wide);
    for (const k of [-1, 1]) {
      const a = cut + k * (wide + 0.13);
      wall([a, 7.15], [a, 9.07], 0.27, [low(a), low(a)], [hi + 0.01, hi + 0.01]);
      block([a, 7.3], [a, 9]);
    }
  }
  // the yard ends at a low wall beside the green ground. It has a gap with a short ramp, wide enough for a scooter:
  // without it the corner of the green ground beside the main road is a dead end (the gap is a GUESS)
  const GAP = [-6.74, -8.97];
  for (const [s, t, n] of [
    [-0.05, GAP[0], 3],
    [GAP[1], -11.2, 1],
  ]) {
    for (let k = 0; k < n; k++) {
      const a = s + ((t - s) * k) / n,
        b = s + ((t - s) * (k + 1)) / n - (k < n - 1 ? 0.02 : 0);
      wall([a, 8.56], [b, 8.56], 0.36, [YARD - 0.4, YARD - 0.4], [top(a, 9.4) + 0.2, top(b, 9.4) + 0.2]);
    }
    block([s, 8.56], [t, 8.56]);
  }
  {
    const [a, b] = GAP,
      near = (al) => top(al, 8.3) + 0.045,
      far = (al) => top(al, 8.9) + 0.045;
    q4([C(a, 8.3), near(a)], [C(b, 8.3), near(b)], [C(b, 8.74), far(b)], [C(a, 8.74), far(a)], UP, STEP);
    q4([C(a, 8.74), far(a)], [C(b, 8.74), far(b)], [C(b, 8.95), far(b)], [C(a, 8.95), far(a)], UP, STEP);
  }
  // pale box with two lids, between the yard and the driveway
  {
    const h = YARD + 0.52;
    wall([-0.3, 0.75], [-4.3, 0.75], 1.2, [YARD - 0.5, YARD - 0.5], [h, h], '#ebe3cd', '#efe9d9');
    for (const a of [-1.6, -3])
      wall([a + 0.36, 0.75], [a - 0.36, 0.75], 0.72, [h - 0.02, h - 0.02], [h + 0.05, h + 0.05], '#a99a7c', '#c4b28e');
    for (const o of [0.25, 1.25]) block([-0.3, o], [-4.3, o]);
  }
  // pots on the court, right behind the end wall
  for (const o of [5.45, 4.5, 3.6, 1.6, 0.6]) pot(K, solids, C(0.7, o));
  // low pale kerb in front of the entrance of the canteen
  for (let a = 12; a < 27; a += 3)
    wall(
      [a, 0.95],
      [a + 3, 0.95],
      0.2,
      [top(a, 1) - 0.1, top(a + 3, 1) - 0.1],
      [top(a, 1) + 0.11, top(a + 3, 1) + 0.11],
      '#ece7da',
      '#f1ede2',
    );
  // ---- the corner with seats: low walls round it, open towards the walk
  {
    const { from, to, near, far } = SEATING,
      round = [
        [
          [from, far],
          [from, near],
        ],
        [
          [from, near],
          [30.4, near],
        ],
        [
          [32.6, near],
          [to, near],
        ],
        [
          [to, near],
          [to, far],
        ],
        [
          [to, far],
          [32.4, far],
        ],
      ];
    for (const [a, b] of round) {
      const h = [top(...a), top(...b)];
      wall(a, b, 0.26, [h[0] - 0.6, h[1] - 0.6], [h[0] + 0.42, h[1] + 0.42], '#ece7da', '#f1ede2');
      block(a, b);
    }
    // blue drum at its corner (SEEN, photo of the lane from the same message)
    const d = C(to + 0.55, near - 0.1);
    K.cyl(...d, 0, 0.25, 0.8, '#1f5fb0', 14, 0.25);
    for (const h of [0.25, 0.52]) K.cyl(...d, h, 0.27, 0.05, '#1a529a', 14);
    solids.push([
      [d[0] - 0.1, d[1]],
      [d[0] + 0.1, d[1]],
    ]);
  }
  SEATS.forEach((b) => bench(B, solids, b));
  {
    const { al, out, a, b, h } = SHADE,
      up = 0.75,
      P = (s, t, z) => [...C(al + s * (a + 0.25), out + t * (b + 0.25)), z];
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const q = C(al + s * a, out + t * b);
        K.cyl(...q, 0, 0.045, h, '#8d979c', 10, 0.045);
        solids.push([
          [q[0] - 0.05, q[1]],
          [q[0] + 0.05, q[1]],
        ]);
      }
    for (const [s, t] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = [DIR[0] * s + OUT[0] * t, DIR[1] * s + OUT[1] * t],
        e = (k, m, z) => (s ? P(s * m, k * m, z) : P(k * m, t * m, z));
      T.quad(e(-1, 1, h), e(1, 1, h), e(1, 0, h + up), e(-1, 0, h + up), [n[0] * 0.3, n[1] * 0.3, 1], s ? '#86c3de' : '#92cbe3');
      T.quad(e(-1, 1, h - 0.16), e(1, 1, h - 0.16), e(1, 1, h), e(-1, 1, h), [...n, 0], '#c9803a');
    }
  }
  const cloth = std({ roughness: 0.75, side: THREE.DoubleSide }),
    parts = [
      [W.mesh(M.paint), 'court at Architecture'],
      [T.mesh(cloth), 'blue shade'],
      [B.mesh(benchPaint(std)), 'benches at Architecture'],
      [K.mesh(std({ roughness: 0.6, side: THREE.DoubleSide })), 'pots and posts'],
    ];
  for (const [m, name] of parts) {
    m.name = name;
    scene.add(m);
  }
  parts[0][0].userData.level = true;
  // two-wheelers in the yard, and a row at the edge of the concrete beside the trees
  for (const [from, to, seed, face] of [
    [C(-1.1, 3.9), C(-5.6, 3.9), 61, Math.atan2(OUT[1], OUT[0])],
    [C(-0.9, 2.1), C(-1.7, 2.1), 62, Math.atan2(-OUT[1], -OUT[0])],
    [[28.6, -57.4], [29.9, -59.8], 63, 0.52],
  ])
    solids.push(...parkRow(scene, { from, to, seed, face, h: 0.04, kinds: { motorbike: 4, scooter: 2 } }).walls);
  // students below the shade: 6 sit, 2 stand
  const g = new THREE.Group(),
    dir = (v) => Math.atan2(v[1], v[0]),
    sit = ([i, s], k) => {
      const b = SEATS[i],
        v = [-b.u[1], b.u[0]];
      return {
        k: [3, 6, 4, 6][k % 4],
        clip: 'sit',
        x: b.p[0] + b.u[0] * s + v[0] * 0.1,
        y: b.p[1] + b.u[1] * s + v[1] * 0.1,
        f: dir([-v[0], -v[1]]),
        h: 0,
        t: k * 1.7,
        tone: 0.6,
        ...UNIFORM[k % UNIFORM.length],
      };
    },
    stand = (p, q, k) => ({
      k,
      clip: k === 4 ? 'talk' : 'idle',
      x: p[0],
      y: p[1],
      f: Math.atan2(q[1] - p[1], q[0] - p[0]),
      h: 0.02,
      t: k * 2.3,
      tone: 0.6,
      ...UNIFORM[k % UNIFORM.length],
    }),
    people = [
      [0, -0.4],
      [0, 0.4],
      [1, 0.35],
      [2, -0.4],
      [3, -0.35],
      [3, 0.4],
    ].map(sit);
  people.push(stand(C(29.2, 6.2), C(29.1, 7.1), 4), stand(C(29.1, 7.1), C(29.2, 6.2), 3));
  const sq = new Squad(PP, dress(people, 'benches'));
  g.add(sq.g);
  scene.add(g);
  sq.a.forEach((a, i) => {
    a.s0 = i * 1.9;
  });
  const c = C(SHADE.al, SHADE.out),
    { cam, me } = ctx;
  let t = 0,
    n = 0;
  return {
    always: true,
    c,
    update(dt) {
      g.visible = me.x < 600 && cam.position.y < 120 && Math.hypot(cam.position.x - c[0], -cam.position.z - c[1]) < 85;
      if (!g.visible) return;
      t += dt;
      n += dt;
      if (t < 0.1) return;
      // they look at each other and nod now and then
      for (const a of sq.a) {
        a.look = 0.4 * Math.sin(n * 0.37 + a.s0) + 0.12 * Math.sin(n * 1.1 + a.s0 * 2);
        a.pitch = 0.05 + 0.1 * Math.max(0, Math.sin(n * 0.6 + a.s0 * 3));
      }
      sq.update(t);
      t = 0;
    },
  };
}
