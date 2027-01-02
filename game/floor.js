// The ground inside the campus: paving, roads, courts, lawns, painted lines, kerbs, speed breakers, and the walls and steps round the green ground.
// SEEN: wall of rough grey-brown stone with raised joints, about 1 m, round at the south corner, flat top to sit on, steps with a white rail beside it, yellow-tan pavers in front (Google Maps photo, Nov 2026).
//  Video Qag5AIlTP3w (2026): plain grey court from Gate 1 along the Polytechnic (2:14, 3:38), dark main road with pale yellow dashes and edge lines (5:58), yellow pavers with red-brown bands at Mechanical (8:27, 9:50),
//  faded black and yellow kerb along a hedge (16:36), grey court at the sports complex (16:52). Cream and red-brown path beside the lawn of the Academic Building (photo, Jan 2023). Dry yellow-green grass (360 photo, Nov 2022).
// GUESS: the exact size of the stairs, where the drain covers, manholes and repaired places are, the borders of the grey courts.
import * as THREE from 'three';
import { Batch, ccw, inside } from './build.js';
import { ROAD, BOUND, GATES, FIELD, RED, LIST, HOSTEL_YARD, HOSTEL_BACK } from './campus.js';
import { dist, ribbon, along } from './lay.js';
import { wide } from './hood.js';
import { land, rise, bend, FIELD_Y, WALK_UP, terrace as step, DRIVE, DRIVE_END, eastOf, kerbOf, PLAZA } from './land.js';
import { weather } from './look.js';
import * as parking from './parking.js';
import * as places from './places.js';
export const LAWN = [
  // island where the main road and the lane to Gate 1 part, in front of the sports hall (SEEN, campus video stills, 31 December 2026)
  [
    [47.2, 38.4],
    [44.2, 39.2],
    [36.6, 32.2],
    [40.5, 30.8],
    [46.6, 31.2],
  ],
  [
    [52.2, -49],
    [55.6, -49.5],
    [59, -28],
    [55.9, -27.5],
  ],
  [
    [56.9, -24],
    [60.4, -24.5],
    [62, -6],
    [59.9, -5.5],
  ],
  [
    [61.9, 8.6],
    [63.9, 8.4],
    [66.6, 18.6],
    [67.2, 29],
    [63.7, 29.6],
    [62.6, 14],
  ],
  [
    [33, 126],
    [38, 127.5],
    [30, 149],
    [26, 148],
  ],
];
// side road and bed between the Academic building and the 3D printing lab
const LAB_ROAD = [
  [38.4, -55.4],
  [50, -56.9],
  [70.6, -60],
];
export const LAB_BED = [
  [45.6, -59.4],
  [63, -61.9],
  [62.7, -64.1],
  [45.4, -61.6],
];
// own row of random numbers: the trees and cars of the other files stay where they are
let seed = 5;
const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  },
  pick = (l) => l[(rnd() * l.length) | 0];
// slow changes from place to place, 0 to 1
const hash = (i, j) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  },
  soft = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      f = x - i,
      g = y - j,
      u = f * f * (3 - 2 * f),
      v = g * g * (3 - 2 * g);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
  };
// one side of the green ground: s = metres along it, d = metres outside of it
const between = (a, b) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [u[1], -u[0]];
  return { L, u, n, P: (s, d = 0) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d] };
};
const side = (i) => between(FIELD[i], FIELD[(i + 1) % 4]);
const SW = side(0),
  SE = side(1),
  NW = side(3);
// stairs: side, from, to, width of the stone block on the left and on the right. They stand where rise() is a slope: STEPS in land.js
const STAIRS = [
    [SE, 6.4, 9.6, 0.5, 0.5],
    [SW, SW.L - 23.8, SW.L - 20.6, 0.5, 0.5],
    [SW, -0.9, 2.75, 0.5, 1.4],
  ],
  TOP = 0.9,
  SEAT = 1.2;
// the grey courts: at Gate 1 up to the hedge, and at the sports complex
const COURT = [
  [
    [-93.4, -111.6],
    [-80.4, -114.9],
    [-68.3, -99.6],
    [-65.4, -97.2],
    NW.P(NW.L - 0.4, 2.2),
    NW.P(0, 2.2),
    [-16.5, -25.5],
    [-24, -30.5],
    [-31, -38.4],
    [-64.5, -77.8],
    [-71, -86.2],
    [-90.6, -108.6],
  ],
  [
    [41, 42.4],
    [48.6, 36.5],
    [60.8, 38],
    [61, 62],
    [57.4, 71],
    [51, 57.5],
  ],
  // the strip between the driveway (DRIVE in land.js) and the main road
  [
    [27.6, -61.9],
    [28.9, -61.9],
    [31.3, -58.2],
    [35.9, -49.9],
    [36.3, -48],
    [34, -47.3],
    [33.6, -50.6],
  ],
];
// strip of bare brown soil where the green ground meets the court (SEEN, Google Maps photo, January 2027)
export const SOIL = [
  ...[-10.8, 27].map((a) => PLAZA.at(a, 8.95)),
  ...Array.from({ length: 39 }, (_, i) => PLAZA.at(27 - i * 0.98, 10.6 + 0.3 * Math.sin(i * 0.7) + 0.16 * Math.sin(i * 1.9 + 1))),
];
// extra speed breakers: [one end, the other end]
const HUMPS = [];
// yellow paving with rows of red-brown stones, in front of the corner of the Architecture college (photo, May 2024)
const YARD = [
  PLAZA.at(0.1, 0.2),
  PLAZA.at(0.1, 5.8),
  PLAZA.at(-2.4, 5.8),
  PLAZA.at(-2.4, 8),
  PLAZA.at(0.1, 8),
  PLAZA.at(0.1, 8.6),
  PLAZA.at(-11.2, 8.6),
  [24.3, -64.4],
  [19.2, -70.7],
  [21.5, -73.6],
  [26.4, -66.1],
  [28.9, -61.9],
  [28.4, -61.5],
  [26.6, -57.6],
  [24.6, -53.1],
];

// Rough stones with raised pale joints, and above them plain concrete. The bright joints also serve as height.
const PIC = 2.4,
  PLAIN = 0.8;
function stones() {
  const N = 512,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d'),
    I = g.createImageData(N, N),
    nx = 7,
    ny = 6,
    pt = [];
  for (let j = -1; j <= ny; j++)
    for (let i = 0; i < nx; i++)
      pt.push([
        ((i + 0.5 + (rnd() - 0.5) * 0.8 + (j & 1) * 0.4) / nx) * N,
        ((j + 0.5 + (rnd() - 0.5) * 0.75) / ny) * N * PLAIN,
        0.82 + rnd() * 0.3,
        rnd(),
      ]);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4,
        grain = rnd() * 0.16 + soft(x * 0.12, y * 0.12) * 0.2 + soft(x * 0.03 + 9, y * 0.03) * 0.14,
        up = N - 1 - y;
      let r, m, b;
      if (up >= N * PLAIN) {
        const t = 0.88 + grain * 0.4;
        r = 205 * t;
        m = 200 * t;
        b = 190 * t;
      } else {
        const X = x + (soft(x * 0.05, up * 0.05 + 40) - 0.5) * 22,
          Y = up + (soft(x * 0.05 + 70, up * 0.05) - 0.5) * 22;
        let e = 1e9,
          f = 1e9,
          q;
        for (const p of pt) {
          let dx = Math.abs(X - p[0]);
          dx = Math.min(dx, Math.abs(N - dx));
          const D = Math.hypot(dx, (Y - p[1]) * 1.15);
          if (D < e) {
            f = e;
            e = D;
            q = p;
          } else if (D < f) f = D;
        }
        const w = Math.max(0, Math.min(1, (9 - (f - e)) / 5)),
          edge = Math.max(0, Math.min(1, (17 - (f - e)) / 9)) * (1 - w),
          t = q[2] * (0.74 + grain) * (1 - 0.38 * edge),
          j = 0.86 + grain * 0.5;
        r = (142 + q[3] * 16) * t * (1 - w) + 160 * j * w;
        m = (126 + q[3] * 8) * t * (1 - w) + 146 * j * w;
        b = 106 * t * (1 - w) + 126 * j * w;
      }
      I.data[k] = r;
      I.data[k + 1] = m;
      I.data[k + 2] = b;
      I.data[k + 3] = 255;
    }
  g.putImageData(I, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Walls, steps and rails. Heights here are metres above the smooth land(), so the top of a wall is as high as the terrace behind it.
function terrace(solids, so) {
  const B = new Batch(),
    UP = [0, 0, 1],
    GREY = '#cfc8bb',
    low = (p) => step(...p) - 0.12;
  // stone: the picture stands upright on the wall. Plain concrete: it runs along the longer edge
  const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    quad = (q, n, color, stone) => {
      B.quad(...q, n, color);
      const u = B.u,
        k = u.length - 8,
        l = gap(q[0], q[1]),
        m = gap(q[1], q[2]),
        t = l < m,
        o = q[0][0] * 0.37;
      for (let i = 0; i < 4; i++) {
        const e = i === 1 || i === 2,
          f = i > 1;
        if (stone) {
          u[k + i * 2] /= PIC;
          u[k + i * 2 + 1] = Math.max(0.01, Math.min(PLAIN - 0.01, q[i][2] / PIC + 0.02));
        } else {
          u[k + i * 2] = o + ((t ? f : e) ? Math.max(l, m) / PIC : 0);
          u[k + i * 2 + 1] = (t ? e : f) ? 0.97 : 0.83;
        }
      }
    };
  const flat = (a, b, c, d, h, color) =>
    quad(
      [a, b, c, d].map((p) => [p[0], p[1], h]),
      UP,
      color,
    );
  // upright face from a to b. h0,h1 = lower heights, H0,H1 = upper heights
  const face = (a, b, h0, h1, H0, H1, n, color = '#ffffff', stone = true) =>
    quad(
      [
        [...a, h0],
        [...b, h1],
        [...b, H1],
        [...a, H0],
      ],
      [...n, 0],
      color,
      stone,
    );
  // the flat top that sticks out a little. p = four corners
  const slab = (p, h, t) => {
    const m = [0, 1].map((k) => p.reduce((a, q) => a + q[k] / 4, 0));
    flat(...p, h + t, GREY);
    for (let i = 0; i < 4; i++) {
      const a = p[i],
        b = p[(i + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      if (n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) < 0) n = [-n[0], -n[1]];
      face(a, b, h, h, h + t, h + t, n, GREY, false);
    }
  };
  // straight wall on side f from s to t, i to o metres outside of the edge
  const I = 0.05,
    O = 0.72,
    wall = (f, s, t) => {
      const n = Math.ceil((t - s) / 4),
        tops = [],
        start = f.P(s);

      for (let k = 0; k < n; k++) {
        const a = f.P(s + ((t - s) * k) / n, O),
          b = f.P(s + ((t - s) * (k + 1)) / n, O);
        // the ground behind the wall is lower near the Architecture college, and so is the wall
        const [c, d] = [k, k + 1].map((e) => s + ((t - s) * e) / n),
          [H, K] = [c, d].map((e) => Math.min(SEAT, step(...f.P(e, -1)) + 0.3)),
          back = [-f.n[0], -f.n[1]],
          P = (e, o, h) => [...f.P(e, o), h];
        tops[k] = H + 0.1;
        tops[k + 1] = K + 0.1;
        face(a, b, low(a), low(b), H, K, f.n);
        face(f.P(c, I + 0.05), f.P(d, I + 0.05), H - 0.35, K - 0.35, H, K, back);
        quad([P(c, I, H + 0.1), P(d, I, K + 0.1), P(d, O + 0.07, K + 0.1), P(c, O + 0.07, H + 0.1)], UP, GREY);
        face(f.P(c, I), f.P(d, I), H, K, H + 0.1, K + 0.1, back, GREY, false);
        face(f.P(c, O + 0.07), f.P(d, O + 0.07), H, K, H + 0.1, K + 0.1, f.n, GREY, false);
        for (const [e, v, w] of [
          [c, H, k ? 0 : -1],
          [d, K, k < n - 1 ? 0 : 1],
        ])
          if (w) face(f.P(e, I), f.P(e, O + 0.07), v, v, v + 0.1, v + 0.1, [f.u[0] * w, f.u[1] * w], GREY, false);
      }
      // Only the bare seat caps support feet. Use the same varying heights as the stone above.
      const seat = [f.P(s, 0.38), f.P(t, 0.38)];
      seat.topAt = (x, y) => {
        const along = (x - start[0]) * f.u[0] + (y - start[1]) * f.u[1],
          u = Math.max(0, Math.min(n, (along * n) / (t - s))),
          i = Math.min(n - 1, Math.floor(u));
        return land(x, y) + tops[i] + (tops[i + 1] - tops[i]) * (u - i);
      };
      solids.push(seat);
    };
  const pipe = (a, b, r = 0.024) => {
    const d = [0, 1, 2].map((i) => b[i] - a[i]),
      l = Math.hypot(...d),
      m = Math.hypot(d[0], d[1]),
      x = m < 0.01 ? [1, 0, 0] : [d[1] / m, -d[0] / m, 0],
      z = [(x[1] * d[2] - x[2] * d[1]) / l, (x[2] * d[0] - x[0] * d[2]) / l, (x[0] * d[1] - x[1] * d[0]) / l];
    for (let k = 0; k < 5; k++) {
      const [v, w] = [k, k + 1].map((q) => x.map((e, i) => (e * Math.cos(q * 1.2566) + z[i] * Math.sin(q * 1.2566)) * r)),
        at = (p, e) => p.map((c, i) => c + e[i]);
      quad([at(a, v), at(b, v), at(b, w), at(a, w)], at(v, w), '#f4f4f0');
    }
  };
  // Stairs. The ground below is a slope, so each step stands where the slope has its height, and feet meet the steps. holes = no paving there
  const holes = STAIRS.map(([f, s, t, wl, wr]) => {
    const R = TOP / 6,
      at = (h) => {
        let a = 0.2,
          b = 2.75;
        for (let k = 0; k < 24; k++) {
          const c = (a + b) / 2;
          step(...f.P((s + t) / 2, c)) > h ? (a = c) : (b = c);
        }
        return a;
      };
    let out = 0;
    for (let k = 6; k > 0; k--) {
      const e = at(R * (k - 0.5)),
        h = R * k + (k === 6 ? 0.055 : 0.03);
      flat(f.P(s, out), f.P(t, out), f.P(t, e), f.P(s, e), h, k % 2 ? '#c9c2b4' : '#c2bbad');
      face(f.P(s, e), f.P(t, e), h - R - 0.06, h - R - 0.06, h, h, f.n, '#a39b8c', false);
      out = e;
    }
    for (const [a, b, e] of [
      [s - wl, s, -1],
      [t, t + wr, 1],
    ]) {
      const z = out + 0.25,
        H = SEAT + 0.1,
        h = 0.42,
        [p, q] = [a, b].map((c) => [-0.1, 0.85, z].map((d) => f.P(c, d)));
      for (const [l, k] of [
        [p, -1],
        [q, 1],
      ]) {
        const N = [f.u[0] * k, f.u[1] * k];
        face(l[0], l[1], -0.1, -0.1, H, H, N);
        face(l[1], l[2], -0.1, -0.1, H, h, N);
      }
      face(p[2], q[2], -0.1, -0.1, h, h, f.n);
      face(p[0], q[0], 0.8, 0.8, H, H, [-f.n[0], -f.n[1]]);
      flat(p[0], q[0], q[1], p[1], H + 0.002, GREY);
      quad(
        [
          [...p[1], H],
          [...q[1], H],
          [...q[2], h],
          [...p[2], h],
        ],
        [f.n[0] * 0.4, f.n[1] * 0.4, 0.8],
        GREY,
      );
      // white rail on the stone block
      const m = e < 0 ? b - 0.12 : a + 0.12,
        Q = (d, h) => [...f.P(m, d), h],
        top = [
          [0, H],
          [0.85, H],
          [z - 0.12, h + 0.06],
        ];
      for (const [d, h] of top) pipe(Q(d, h - 0.05), Q(d, h + 0.72));
      for (const r of [0.4, 0.72])
        for (let k = 0; k < 2; k++) pipe(Q(top[k][0], top[k][1] + r), Q(top[k + 1][0], top[k + 1][1] + r));
      solids.push([f.P(m, 0), f.P(m, z - 0.2)]);
    }
    return [f.P(s, 0), f.P(t, 0), f.P(t, out), f.P(s, out)];
  });
  // the round corner to sit on. c = middle, A = radius of the stone face, k = how far the middle lies inside
  const A = 4,
    k = 1.6,
    N = 16,
    c = FIELD[1].map((v, i) => v + SE.u[i] * k - SW.u[i] * k),
    off = Math.sqrt(A * A - (k + O) ** 2),
    ang = (n, u) => Math.atan2(n[1] * (k + O) + u[1] * off, n[0] * (k + O) + u[0] * off),
    t0 = ang(
      SW.n,
      SW.u.map((v) => -v),
    );
  let t1 = ang(SE.n, SE.u);
  if (t1 < t0) t1 += Math.PI * 2;
  const q = (i, r) => {
      const t = t0 + ((t1 - t0) * i) / N;
      return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r];
    },
    h = SEAT + 0.106;
  for (let i = 0; i < N; i++) {
    const a = q(i, A),
      b = q(i + 1, A),
      m = q(i + 0.5, 1).map((v, j) => v - c[j]),
      w = m.map((v) => -v);
    face(a, b, low(a), low(b), SEAT, SEAT, m);
    face(q(i, A - 0.62), q(i + 1, A - 0.62), 0.85, 0.85, SEAT, SEAT, w);
    flat(q(i, A - 0.68), q(i + 1, A - 0.68), q(i + 1, A + 0.08), q(i, A + 0.08), h, GREY);
    face(q(i, A + 0.08), q(i + 1, A + 0.08), SEAT, SEAT, h, h, m, GREY, false);
    face(q(i, A - 0.68), q(i + 1, A - 0.68), SEAT, SEAT, h, h, w, GREY, false);
    flat(c, q(i, A - 0.6), q(i + 1, A - 0.6), c, TOP + 0.03, i % 3 ? '#8d7558' : '#957d60');
    if (i % 2) {
      const seat = [q(i - 1, A - 0.3), q(i + 1, A - 0.3)];
      seat.topAt = (x, y) => land(x, y) + h;
      solids.push(seat);
    }
  }
  const [g, m] = STAIRS;
  wall(SE, k + off - 0.2, g[1] - 0.5);
  wall(SE, g[2] + 0.5, SE.L + 0.4);
  wall(SW, 4.15, m[1] - 0.5);
  wall(SW, m[2] + 0.5, SW.L - k - off + 0.2);
  solids.push([SE.P(0), SE.P(5)], [SW.P(SW.L - 5), SW.P(SW.L)]);
  // the Polytechnic side: the road there is higher than the green ground, beside the small block a little lower. A rail on top, a bed for the hedge behind it
  const a = 0.25,
    b = NW.L - 4,
    n = 19,
    at = (i) => a + ((b - a) * i) / n,
    hi = (s) => Math.max(step(...NW.P(s, -1)) + 0.23, step(...NW.P(s, 2.2))) + 0.12,
    back = [-NW.n[0], -NW.n[1]];
  for (let i = 0; i < n; i++) {
    const s = at(i),
      t = at(i + 1),
      H = hi(s),
      K = hi(t),
      C = (d) => [NW.P(s, d), NW.P(t, d)],
      E = (d, w) => {
        const [p, q] = C(d);
        face(p, q, H, K, H + 0.09, K + 0.09, w, GREY, false);
      };
    face(...C(-0.06), low(NW.P(s, -1)), low(NW.P(t, -1)), H, K, back);
    face(...C(0.6), low(NW.P(s, 0.65)), low(NW.P(t, 0.65)), H, K, NW.n);
    E(-0.13, back);
    E(0.68, NW.n);
    const [p, q] = C(-0.13),
      [v, w] = C(0.68);
    quad(
      [
        [...p, H + 0.09],
        [...q, K + 0.09],
        [...w, K + 0.09],
        [...v, H + 0.09],
      ],
      UP,
      GREY,
    );
    const P = (s, h) => [...NW.P(s, 0.3), hi(s) + h];
    for (const h of [0.34, 0.61]) pipe(P(s, h), P(t, h));
    for (const m of [s, (s + t) / 2]) pipe(P(m, 0.04), P(m, 0.63));
  }
  for (const [s, e] of [
    [a, -1],
    [b, 1],
  ]) {
    const H = hi(s);
    face(NW.P(s, -0.13), NW.P(s, 0.68), 0.6, 0.6, H + 0.09, H + 0.09, [NW.u[0] * e, NW.u[1] * e]);
  }
  solids.push([NW.P(a, 0.25), NW.P(b, 0.25)]);
  const t = stones(),
    mesh = B.mesh(
      weather(new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 3, vertexColors: true, roughness: 0.93 })),
    );
  mesh.name = 'terrace walls';
  // heights here are metres above the smooth land, so the walls follow it and only the terraces are taken off
  const p3 = mesh.geometry.attributes.position;
  for (let i = 0; i < p3.count; i++) p3.setY(i, p3.getY(i) - step(p3.getX(i), -p3.getZ(i)));
  mesh.userData.level = true;
  // the two flights of the court at the Architecture college (archfront.js)
  for (const [[m, w], a, b, f] of [
    [PLAZA.yard, 0.1, -2.4, (s, o) => PLAZA.at(s, o)],
    [PLAZA.grass, 7.3, 8.7, (s, o) => PLAZA.at(o, s)],
  ])
    holes.push([f(a, m - w), f(a, m + w), f(b, m + w), f(b, m - w)]);
  return { mesh, holes };
}

// The wall that holds the main road and its path above the sports ground (SEEN, sbpatilmba.com photos, Jan 2024), and the low cream wall with a rail beside the drive to Gate 4 (SEEN, video 3xq8RUIQMhA).
// The land goes down in land.js: field(). Heights H here are metres above the street, so rise() is taken off at every corner.
function fieldWall(solids, pr) {
  const A = [65.4, 84.2],
    B = [47.4, 138.5],
    C = [42.6, 159.5],
    quad = (q, n, c) => pr.quad(...q.map(([x, y, H]) => [x, y, H - rise(x, y)]), n, c),
    ruler = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        n = [u[1], -u[0]];
      // s = metres to the north, d = metres into the field
      return { l, u, n, P: (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d] };
    },
    back = (w, k = 1) => [-w.n[0] * k, -w.n[1] * k, 0];
  // straight wall from s to t. high = metres above the path
  const run = (w, s, t, high, color, cap, I = 0.05) => {
    const n = Math.ceil((t - s) / 2),
      top = (s) => rise(...w.P(s, -1.2)) + high,
      foot = (s) => rise(...w.P(s, I + 0.05)) - 0.15,
      seam = color === CREAM ? '#d3c9b2' : '#97887a',
      O = -0.72;
    for (let i = 0; i < n; i++) {
      const a = s + ((t - s) * i) / n,
        b = s + ((t - s) * (i + 1)) / n,
        p = top(a),
        q = top(b),
        E = (d, h, k) => [
          [...w.P(a, d), h],
          [...w.P(b, d), k],
        ],
        up = (d, l, k, h, m, N, c) => {
          const [e, f] = E(d, l, k),
            [g, j] = E(d, h, m);
          quad([e, f, j, g], N, c);
        };
      up(I, foot(a), foot(b), p, q, [...w.n, 0], i % 5 ? color : seam);
      up(O, rise(...w.P(a, O)) - 0.1, rise(...w.P(b, O)) - 0.1, p, q, back(w), color);
      up(I + 0.05, p, q, p + 0.08, q + 0.08, [...w.n, 0], cap);
      up(O - 0.05, p, q, p + 0.08, q + 0.08, back(w), cap);
      const [e, f] = E(I + 0.05, p + 0.08, q + 0.08),
        [g, j] = E(O - 0.05, p + 0.08, q + 0.08);
      quad([e, f, j, g], [0, 0, 1], cap);
    }
    for (const [e, k] of [
      [s, -1],
      [t, 1],
    ])
      quad(
        [
          [...w.P(e, I), foot(e)],
          [...w.P(e, O), foot(e)],
          [...w.P(e, O), top(e) + 0.08],
          [...w.P(e, I), top(e) + 0.08],
        ],
        [w.u[0] * k, w.u[1] * k, 0],
        color,
      );
    solids.push([w.P(s, -0.35), w.P(t, -0.35)]);
    return top;
  };
  // thin bar between two points [x, y, H]
  const CREAM = '#e4dcc8';
  const bar = (a, b, r = 0.025, c = '#8d9498') => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.01) return pr.box(a[0], a[1], a[2] - rise(a[0], a[1]), [1, 0], r * 2, r * 2, b[2] - a[2], c);
    const n = [((b[1] - a[1]) / l) * r, (-(b[0] - a[0]) / l) * r],
      at = (p, k, z) => [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + z * r];
    for (const k of [-1, 1]) quad([at(a, k, -1), at(b, k, -1), at(b, k, 1), at(a, k, 1)], [n[0] * k, n[1] * k, 0], c);
    quad([at(a, -1, 1), at(b, -1, 1), at(b, 1, 1), at(a, 1, 1)], [0, 0, 1], c);
  };
  // the same with a rail of three bars on top
  const railed = (w, s, t, wall = CREAM, cap = '#cfc8bb') => {
    const top = run(w, s, t, 0.4, wall, cap, 0.2),
      n = Math.round((t - s) / 1.9),
      Q = (i, h) => {
        const e = s + 0.12 + ((t - s - 0.24) * i) / n;
        return [...w.P(e, -0.33), top(e) + 0.08 + h];
      };
    for (let i = 0; i <= n; i++) {
      bar(Q(i, 0), Q(i, 0.8));
      if (i < n) for (const h of [0.26, 0.53, 0.8]) bar(Q(i, h), Q(i + 1, h));
    }
  };
  // Brown wall beside the road with a high net on top, right at the edge of the road (SEEN, campus video at the boys hostel). Behind the hostel the wall is open: cars drive in to the car park
  const nets = { p: [], uv: [], ix: [] };
  // net between grey-blue posts, H metres high. It stands on the wall `high` metres above the road
  const net = (w, s, t, high, H = 5.2) => {
    const n = Math.round((t - s) / 4),
      D = -0.33,
      C = '#6d8293',
      Q = (i, h) => {
        const e = s + ((t - s) * i) / n;
        return [...w.P(e, D), rise(...w.P(e, -1.2)) + high + 0.08 + h];
      };
    for (let i = 0; i <= n; i++) {
      bar(Q(i, 0), Q(i, H), 0.045, C);
      const k = nets.p.length / 3;
      for (const h of [0.05, H]) {
        const [x, y, z] = Q(i, h);
        nets.p.push(x, z - rise(x, y), -y);
        nets.uv.push((((t - s) * i) / n) * 2.5, h * 2.5);
      }
      if (i === n) break;
      nets.ix.push(k, k + 2, k + 3, k, k + 3, k + 1);
      for (const [h, r] of [
        [0.05, 0.04],
        [H * 0.52, 0.025],
        [H, 0.035],
      ])
        bar(Q(i, h), Q(i + 1, h), r, C);
    }
  };
  const one = ruler(A, B),
    two = ruler(B, C),
    BROWN = '#8f7867',
    BCAP = '#9c8674',
    mid = 12.72,
    half = 3.3;
  run(one, -4, one.l + 0.1, 0.45, BROWN, BCAP);
  run(two, 0, mid - half - 0.3, 0.45, BROWN, BCAP);
  net(one, 0.2, one.l, 0.45);
  net(two, 0, mid - half - 0.4, 0.45);
  railed(two, mid + half + 0.3, two.l);
  // Gate 4: s = metres down the road from the gate, o = metres east of its middle. See drive() in land.js
  const G = (s, o) => [28.6 + 0.316 * s + 0.949 * o, 188.1 - 0.949 * s + 0.316 * o];
  const W4 = ruler(G(3.4, -4), G(24.5, -4)),
    // low wall in front of the boys hostel at the footpath of the road: the corner, then down the road up to the building
    E4 = ruler(G(10.6, 4.45), G(18.4, 4.45)),
    // its short end, to the wall of the building
    E5 = ruler(G(18.4, 4.45), [39.6, 172.25]),
    // the edge of the level yard on the other side of the building, up to the campus wall
    S5 = ruler([95.6, 186.82], [107.3, 189.9]);
  railed(W4, 0, W4.l);
  railed(E4, 0, E4.l, BROWN, BCAP);
  run(E5, 0, E5.l, 0.4, BROWN, BCAP, 0.2);
  railed(S5, 0, S5.l);
  // below the campus wall beside the sports complex
  const S6 = ruler([102.22, 72], [100.754, 39.7]);
  run(S6, 0, S6.l, 0.05, '#a39384', '#b1a596');
  // low walls left and right of the way in to the car park, as high as the slope between them
  for (const e of [-1, 1]) {
    const m = mid + (half + 0.15) * e,
      n = 5,
      z = (d) => rise(...two.P(mid, d)) + 0.4;
    for (let k = 0; k < n; k++) {
      const p = -0.7 + (k * 9.4) / n,
        q = -0.7 + ((k + 1) * 9.4) / n,
        at = (x, d, h) => [...two.P(m + x, d), h];
      for (const x of [-0.15, 0.15])
        quad(
          [at(x, p, FIELD_Y - 0.15), at(x, q, FIELD_Y - 0.15), at(x, q, z(q)), at(x, p, z(p))],
          [two.u[0] * Math.sign(x), two.u[1] * Math.sign(x), 0],
          BROWN,
        );
      quad([at(-0.18, p, z(p)), at(0.18, p, z(p)), at(0.18, q, z(q)), at(-0.18, q, z(q))], [0, 0, 1], BCAP);
    }
    quad(
      [-1, 1, 1, -1].map((x, i) => [...two.P(m + x * 0.15, 8.7), i < 2 ? FIELD_Y - 0.15 : z(8.7)]),
      [...two.n, 0],
      BROWN,
    );
    solids.push([two.P(m, -0.7), two.P(m, 8.7)]);
  }
  // small goal with black and white posts on the grass beside the net
  {
    const A = [61.8, 101.2],
      Z = [65.3, 102.2];
    for (const [x, y] of [A, Z]) {
      for (let k = 0; k < 8; k++) pr.cyl(x, y, k * 0.27, 0.05, 0.27, k % 2 ? '#1c1d1f' : '#eeeeea', 8);
      solids.push([
        [x - 0.05, y],
        [x + 0.05, y],
      ]);
    }
    const u = [0.9615, 0.2747];
    pr.box((A[0] + Z[0]) / 2, (A[1] + Z[1]) / 2, 2.11, u, 3.74, 0.1, 0.1, '#eeeeea', true);
    for (const [x, y] of [A, Z]) pr.box(x + u[1] * 0.6, y - u[0] * 0.6, 0.02, [u[1], -u[0]], 1.2, 0.05, 0.05, '#dcdcd8');
  }
  // narrow kerb below the wall beside the drive
  for (let i = 0, n = Math.ceil(W4.l / 2); i < n; i++)
    pr.box(...W4.P((W4.l * (i + 0.5)) / n, -0.62), 0, W4.u, W4.l / n, 0.2, 0.12, '#b9b3a6');
  // one mesh for the whole net. Its picture is 0.4 m wide and holds 8 x 8 openings
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const q = c.getContext('2d');
  q.fillStyle = 'rgba(40,58,54,.85)';
  for (let k = 0; k < 8; k++) {
    q.fillRect(k * 8, 0, 1.6, 64);
    q.fillRect(0, k * 8, 64, 1.6);
  }
  const map = new THREE.CanvasTexture(c),
    g = new THREE.BufferGeometry();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  g.setAttribute('position', new THREE.Float32BufferAttribute(nets.p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(nets.uv, 2));
  g.setIndex(nets.ix);
  g.computeVertexNormals();
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }),
  );
  m.renderOrder = 2;
  m.name = 'net of the sports ground';
  return m;
}

// no paving over the car park under the Architecture college: its floor is in bld/central.js. The hole goes to the end of the step in terrace()
// nor in the open workshop behind Mechanical: bld/mech_workshop.js
const WORKSHOP = [
  [33.21, -136.05],
  [42.31, -137.24],
  [48.68, -88.45],
  [39.57, -87.26],
];
const PARK_BELOW = [
  [-8.6, -25],
  [24.4, DRIVE_END + 0.2],
  [eastOf(DRIVE_END) + 0.45, DRIVE_END + 0.2],
  ...LIST.find((b) => b.id === 'central')
    .p.slice(3)
    .map(([x, y]) => [x + 0.45, y]),
];
export function buildFloor({ around, solids }) {
  const gr = new Batch(),
    pv = new Batch(),
    as = new Batch(),
    so = new Batch(),
    ln = new Batch(),
    pr = new Batch(),
    { mesh, holes } = terrace(solids, so);
  const net = fieldWall(solids, pr);
  // like along(), but only inside the campus wall: the roads go on over the public street
  const road = (q, d, f, o) =>
    along(q, d, (x, y, u) => [-1, 1].every((e) => inside(x + u[0] * e, y + u[1] * e, BOUND)) && f(x, y, u), o);
  const taken = (x, y) => LIST.some((b) => inside(x, y, b.p)),
    court = (x, y) => [...COURT, DRIVE].some((c) => inside(x, y, c)),
    others = (k) =>
      Object.entries(ROAD)
        .filter((e) => e[0] !== k)
        .map((e) => e[1]);
  pv.flat(ccw(BOUND), 0.02, '#ffffff', [
    ...parking.holes(),
    ...[ccw(RED), ...holes.map(ccw), ccw(PARK_BELOW), ccw(WORKSHOP)].map((h) => [...h].reverse()),
  ]);
  gr.flat(ccw(FIELD), 0.05, '#ffffff');
  LAWN.forEach((l) => {
    gr.flat(ccw(l), 0.09, '#e8ffe0');
    l.forEach((a, i) => {
      const b = l[(i + 1) % l.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      pr.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L + 0.1, 0.12, 0.15, '#b9b3a6');
    });
  });
  for (const r of around.r) if (!r[2]) ribbon(as, r[3], wide(r), 0.03, '#d8d8d8');
  COURT.forEach((c) => as.flat(ccw(c), 0.03, '#ffffff'));
  // way in and car park behind the boys hostel, up to the red soil of the sports ground (SEEN, campus video)
  as.flat(ccw(HOSTEL_BACK), 0.04, '#dcdad6');
  as.flat(ccw(DRIVE), 0.042, '#f3efe6');
  // the raised court in front of the Architecture college: plain concrete. Beside its seats a walk of yellow and red pavers to the Polytechnic (SEEN, Google Maps photo, January 2027)
  {
    const { at, from, out, to, grass } = PLAZA,
      [m, w] = grass,
      strip = (o, q, c, h = 0.036) => pv.flat(ccw([at(to, o), at(38.4, o), at(38.4, q), at(to, q)]), h, c);
    as.flat(
      ccw([at(from, 0), at(from, out), at(m - w, out), at(m - w, 7.3), at(m + w, 7.3), at(m + w, out), at(to, out), at(to, 0)]),
      0.042,
      '#fffaf0',
    );
    strip(0.3, 0.8, '#d99c8b');
    strip(0.8, 3.2, '#fff0c4');
    strip(3.2, 4.3, '#d99c8b');
    as.flat(ccw([at(to, 4.3), at(35.3, 4.3), at(35.3, out), at(to, out)]), 0.042, '#e9e3d6');
    so.flat(ccw(SOIL), 0.062, '#c99a72');
  }
  // concrete between the IT building and the street wall, from Gate 1 on (SEEN, campus video still, 31 December 2026)
  {
    const P = (s, o) => [-94.2 + 0.8048 * s + 0.5936 * o, -112.3 - 0.5936 * s + 0.8048 * o];
    as.flat(ccw([P(5, 0.4), P(66, 0.4), P(66, 6.9), P(14, 7.1), P(5, 9)]), 0.042, '#efede6');
  }
  // side road between the Academic building and the 3D printing lab, concrete yard in front of the lab, and between them a bed with trees (SEEN, campus video stills, 31 December 2026)
  ribbon(as, LAB_ROAD, 5.6, 0.046, '#dcd9d2');
  as.flat(
    ccw([
      [40.6, -65],
      [45, -61.9],
      [62.4, -64.3],
      [61.9, -67.2],
      [56.4, -67.4],
      [44.6, -76],
      [43.4, -76],
      [38.5, -69],
    ]),
    0.042,
    '#f1ece0',
  );
  so.flat(ccw(LAB_BED), 0.05, '#b9a48c');
  // the bed between the covered channel and the road, beside the Architecture college (SEEN, photos of January 2027)
  for (let y = -49.4; y < DRIVE_END - 1; y += 2) {
    const edge = (y) => {
      let e = 0;
      for (let i = 0; i < ROAD.main.length - 1; i++) {
        const [a, b] = [ROAD.main[i], ROAD.main[i + 1]];
        if (y >= a[1] && y <= b[1]) e = a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
      }
      return e - 2.86;
    };
    so.flat(
      ccw([
        [kerbOf(y) + 1, y],
        [edge(y), y],
        [edge(y + 2), y + 2],
        [kerbOf(y + 2) + 1, y + 2],
      ]),
      0.075,
      '#b9a48c',
    );
  }
  LAB_BED.forEach((a, i) => {
    const b = LAB_BED[(i + 1) % LAB_BED.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.ceil(l / 1.1),
      // the side of the yard is a low wall, the others are kerbs
      low = i === 2;
    for (let k = 0; k < n; k++)
      pr.box(
        a[0] + u[0] * l * ((k + 0.5) / n),
        a[1] + u[1] * l * ((k + 0.5) / n),
        0,
        u,
        l / n - (low ? 0 : 0.02),
        low ? 0.24 : 0.16,
        low ? 0.45 : 0.17,
        low ? '#a69a86' : pick(['#b9b3a6', '#aea89b']),
      );
    if (low) solids.push([a, b]);
  });
  // three low steps from the side road up to the walk in front of the Academic building
  for (let k = 0; k < 3; k++) {
    const u = [0.9897, -0.1435],
      m = [48.4 + 0.1435 * (0.05 + k * 0.34), -52.1 + 0.9897 * (0.05 + k * 0.34)],
      h = rise(48.4, -53) + 0.02 + WALK_UP * ((k + 1) / 3);
    pr.box(...m, h - 0.5 - rise(...m), u, 6.6, 0.36, 0.5, k % 2 ? '#bcb6a8' : '#b1ab9d', true);
  }
  // two heaps of sand and gravel at the shed
  for (const [x, y, w, h, c] of [
    [66.6, -61.2, 1.9, 1.15, '#8b8880'],
    [64.6, -61.6, 1.1, 0.5, '#77756f'],
  ]) {
    pr.cyl(x, y, 0, w, h, c, 11, 0.12);
    solids.push([
      [x - w * 0.6, y],
      [x + w * 0.6, y],
    ]);
  }
  // ---- between Mechanical and Gate 3 (SEEN, campus video still, 31 December 2026): concrete drive, low wall, strip with royal palms
  {
    const [a, b] = [BOUND[11], BOUND[10]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      W = (s, o) => [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o];
    as.flat(ccw([W(13, 7.9), W(67, 7.9), W(67, 15), W(40, 15.4), W(13, 17.5)]), 0.042, '#f6efe0');
    // concrete beside the drain and a concrete walk below the palms (SEEN, Google Maps photo sent by the owner, January 2027). The grating and the low wall are in drain_end.js
    // In pieces of 2 m, so that it follows the slope as closely as the grating
    for (let s = 13; s < 68; s += 2) {
      const t = Math.min(68, s + 2);
      as.flat(ccw([W(s, 0.2), W(t, 0.2), W(t, 6), W(s, 6)]), 0.03, '#f3eee2');
      if (s > 19 && s < 66) as.flat(ccw([W(s, 6), W(t, 6), W(t, 7.75), W(s, 7.75)]), 0.034, '#e9dfcd');
    }
    pr.cyl(...W(55, 7), 0, 0.3, 0.85, '#2160a8', 12);
    // white pipes along the wall
    for (let s = 14; s < 66; s += 2) for (const h of [0.45, 0.85]) pr.box(...W(s + 1, 0.3), h, u, 2, 0.1, 0.1, '#dedfda', true);
  }
  ribbon(as, ROAD.main, 6.4, 0.05, '#d9d9dc');
  ribbon(as, ROAD.two, 5, 0.05, '#e6e3dc');
  // lane between the Polytechnic and the Architecture college: concrete slabs from wall to wall, a joint in the middle, a pale line on the side of the college. Loose gravel in front of the planters at the green ground
  // (SEEN, campus video stills, 31 December 2026)
  {
    const a = [-23.6, -29.8],
      u = [0.644, 0.765],
      P = (s, o) => [a[0] + u[0] * s + u[1] * o, a[1] + u[1] * s - u[0] * o];
    as.flat(ccw([P(7, 0), P(7, 8.7), P(76, 9.2), P(84, 6), P(84, 0)]), 0.053, '#ffffff');
    const strip = (s, t, o, q, w, c, h) => {
      const l = Math.hypot(t - s, q - o),
        d = [u[0] * (t - s) + u[1] * (q - o), u[1] * (t - s) - u[0] * (q - o)].map((v) => v / l),
        m = P((s + t) / 2, (o + q) / 2);
      ln.box(...m, h, d, l, w, 0.003, c);
    };
    for (let s = 7; s < 83; s += 4) {
      strip(s, s + 4, 5.3, 5.3, 0.05, '#77746c', 0.056);
      strip(s, s, 2.3, 8.6, 0.035, '#8d8a81', 0.056);
      if (s < 72) strip(s, s + 4, 7.3, 7.3, 0.1, '#d9c89a', 0.057);
    }
    // pavers at the foot of the covered walk, before the concrete begins, and a speed breaker at the corner of the college (SEEN, photo of the lane, January 2027)
    for (const [s, t, c] of [
      [0.3, 2, '#fff0c4'],
      [2, 3.4, '#d99c8b'],
      [3.4, 7, '#fff0c4'],
    ])
      pv.flat(ccw([P(s, 0.1), P(t, 0.1), P(t, 1.5), P(s, 1.5)]), 0.056, c);
    HUMPS.push([P(14.6, 0.3), P(14.6, 8.2)]);
    ribbon(as, [NW.P(5, 3.2), NW.P((NW.L - 4) / 2, 3.6), NW.P(NW.L - 4, 3.1)], 5, 0.034, '#efe2cb');
  }
  ribbon(as, ROAD.sports, 5, 0.05, '#f0ede6');
  ribbon(as, ROAD.one, 4, 0.05, '#f2f2f2');
  // ---- paint and iron on the road: flat pieces, two triangles each
  const mark = (x, y, u, l, w, h, c, B = ln) => {
    const P = (a, b) => [x + (u[0] * a * l) / 2 + (u[1] * b * w) / 2, y + (u[1] * a * l) / 2 - (u[0] * b * w) / 2, h];
    B.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [0, 0, 1], c);
  };
  // West side of the main road beside the sports ground (SEEN, campus video at the boys hostel): footpath of yellow and red pavers with benches, behind it a narrow second lane, black pots along the buildings
  const side = (o, from, to, step = 2) => {
    const q = [];
    along(ROAD.main, step, (x, y, u) => y > from && y < to && q.push([x, y, u]), o);
    return q;
  };
  ribbon(pv, side(4.5, 90, 162), 2.3, 0.036, '#fff0c4');
  ribbon(as, side(7.15, 95, 160), 2.7, 0.045, '#dcdcde');
  side(4.5, 91, 161, 0.62).forEach(([x, y, u], i) => {
    for (let k = -1; k <= 1; k++)
      if ((i + (k ? 0 : 3)) % 7 < 3)
        mark(x - u[1] * k * 0.76, y + u[0] * k * 0.76, u, 0.62, 0.74, 0.04, i % 2 ? '#d9a898' : '#d2a08e', pv);
  });
  for (const o of [5.72, 8.58])
    side(o, 95, 160, 1.5).forEach(([x, y, u]) => pr.box(x, y, 0, u, 1.52, 0.14, 0.1, pick(['#b9b3a6', '#aea89b', '#c2bcae'])));
  side(4.6, 93, 160, 11).forEach(([x, y, u], i) => {
    const c = ['#e3bd1c', '#9c2537', '#2f6b43'][i % 3],
      w = [-u[1], u[0]], // to the west, the way people sit
      P = (a, b) => [x + u[0] * a + w[0] * b, y + u[1] * a + w[1] * b];
    for (let k = 0; k < 4; k++) pr.box(...P(0, -0.12 + k * 0.13), 0.43, u, 1.6, 0.1, 0.035, c, true);
    for (let k = 0; k < 4; k++) pr.box(...P(0, -0.2 - k * 0.03), 0.52 + k * 0.11, u, 1.6, 0.035, 0.08, c, true);
    for (const e of [-0.72, 0.72]) {
      pr.box(...P(e, 0.1), 0, u, 0.06, 0.5, 0.43, '#34383b', true);
      pr.box(...P(e, -0.27), 0.05, u, 0.06, 0.05, 0.9, '#34383b', true);
    }
    solids.push([P(-0.8, 0), P(0.8, 0)]);
  });
  side(9.05, 100, 158, 2.4).forEach(([x, y], i) => {
    if (i % 9 > 6 || taken(x, y) || LIST.some((b) => dist(x, y, [...b.p, b.p[0]]) < 0.8)) return;
    pr.cyl(x, y, 0, 0.17, 0.36, '#1c1d1f', 9, 0.24);
    pr.cyl(x, y, 0.36, i % 3 ? 0.3 : 0.2, i % 3 ? 0.45 : 0.95, pick(['#3f6b35', '#4a7a3b', '#35602f']), 7, i % 3 ? 0.12 : 0.03);
  });
  // here the concrete in front of the Architecture college meets the road: no line and no kerb on that side
  const mouth = (x, y) => y > -67 && y < -48.5 && x < 40,
    // beside the college the bed with the trees takes half a metre of the road
    beside = (s, x, y, u) => (s > 0 && y > -49 && y < DRIVE_END ? [x + u[1] * 0.5, y - u[0] * 0.5] : [x, y]),
    ZEBRA = [
      [-16.5, -126.5, [0.624, 0.781]],
      [29.5, -67, [0.52, 0.85]],
      [49.4, 8.6, [0.14, 0.99], true],
      [43.2, -56.1, [0.9915, -0.13]],
    ];
  road(ROAD.main, 5, (x, y, u) => mark(x, y, u, 1.6, 0.11, 0.066, pick(['#e2cb8c', '#d9c388', '#cfbb86'])));
  for (const s of [-2.95, 2.95])
    road(
      ROAD.main,
      2.6,
      (x, y, u) => {
        if (
          others('main').some((q) => dist(x, y, q) < 4.6) ||
          (s > 0 && mouth(x, y)) ||
          (s < 0 && y > -62 && y < -54) ||
          rnd() < 0.03
        )
          return;
        const [X, Y] = beside(s, x, y, u);
        mark(X, Y, u, 2.62, 0.09, 0.064, pick(['#d9b872', '#d0b070', '#c2a670']));
      },
      s,
    );
  // zebra crossings: each bar in pieces, some of them worn off
  for (const [x, y, u, white] of ZEBRA)
    for (let k = -3; k <= 3; k++)
      for (let j = -2; j < 3; j++)
        if (
          rnd() > 0.03 &&
          Math.hypot(x - u[1] * k * 0.85 + u[0] * j * 0.52 - 41.9, y + u[0] * k * 0.85 + u[1] * j * 0.52 + 54.4) > 1.8
        )
          mark(
            x - u[1] * k * 0.85 + u[0] * j * 0.52,
            y + u[0] * k * 0.85 + u[1] * j * 0.52,
            u,
            0.53,
            0.42 - rnd() * 0.03,
            0.066,
            pick(white ? ['#e9e7df', '#dedbd2', '#d2cfc6'] : ['#d6b557', '#d0b156', '#c9ae60', '#bfa868']),
          );
  // white dashes on the public roads: none on the roundabout and none on the zebra crossings of station_east.js
  const CLEAR = [
    [[85.8, -256.4], [85.8, -256.4], 24],
    [[75.5, -232], [70.4, -237.6], 4.5],
    [[95.2, -217.4], [100.9, -223.8], 4.5],
    [[105.3, -226.3], [110.3, -232], 4.5],
  ];
  for (const q of around.r)
    if (!q[2] && (q[0] === 'secondary' || q[0] === 'primary'))
      along(q[3], 7, (x, y, u) => {
        if (CLEAR.some(([a, b, r]) => dist(x, y, [a, b]) < r)) return;
        ln.box(x, y, 0.04, u, 2.6, 0.16, 0.004, '#e6e6e0');
      });
  // drain covers at the edge of the road, round manhole covers, repaired places
  for (const s of [2.62, -2.62])
    road(
      ROAD.main,
      17,
      (x, y, u) => {
        if (others('main').some((q) => dist(x, y, q) < 4.4)) return;
        mark(x, y, u, 1.06, 0.56, 0.064, '#8d8a83');
        mark(x, y, u, 0.92, 0.42, 0.068, '#1d1e20');
        for (let k = -4; k <= 4; k++) mark(x + u[0] * k * 0.1, y + u[1] * k * 0.1, u, 0.045, 0.42, 0.072, '#6b6760');
      },
      s,
    );
  const lid = (x, y, u) => {
    mark(x, y, u, 1, 1, 0.064, '#9b978e');
    for (const [r, h, c] of [
      [0.36, 0.068, '#3a3a3b'],
      [0.31, 0.072, '#5a5753'],
      [0.1, 0.076, '#444444'],
    ])
      ln.flat(
        Array.from({ length: 14 }, (_, i) => [x + Math.cos(i * 0.4488) * r, y + Math.sin(i * 0.4488) * r]),
        h,
        c,
      );
  };
  road(ROAD.main, 38, lid, 0.9);
  road(ROAD.two, 31, lid, -0.8);
  lid(-82, -111, [0.79, -0.61]);
  lid(-68, -92.5, [0.6, 0.8]);
  // rectangular concrete lids with a frame and two handles, and a strip of concrete across the road
  for (const [x, y, u] of [
    [29.4, -58.2, [0.52, 0.85]],
    [33.2, -52.2, [0.4, 0.92]],
    [24.9, -57.2, [0.94, 0.34]],
    [38.4, -36, [0.18, 0.98]],
    [43.2, -9.5, [0.18, 0.98]],
  ]) {
    mark(x, y, u, 1.7, 1.1, 0.064, '#6f6a60');
    mark(x, y, u, 1.6, 1, 0.068, '#b3aa98');
    for (const k of [-0.5, 0.5]) mark(x + u[0] * k, y + u[1] * k, u, 0.06, 0.26, 0.072, '#4b4741');
  }
  mark(39.1, -49.2, [0.98, -0.2], 6.3, 0.24, 0.064, '#7f7a70');
  for (const [r, step, o] of [
    [ROAD.main, 23, 1.3],
    [ROAD.main, 41, -1.2],
  ])
    road(
      r,
      step,
      (x, y, u) => mark(x, y, u, 2 + rnd() * 2.6, 1.1 + rnd() * 0.9, 0.058, pick(['#a9a9ac', '#bcbab6', '#efece4']), as),
      o,
    );
  // ---- bands of darker pavers across the paved strips beside the road
  const RB = '#dfae9f',
    edge = (x, y) =>
      [SE, SW].some((f) => {
        const p = f.P(0),
          d = (x - p[0]) * f.n[0] + (y - p[1]) * f.n[1],
          s = (x - p[0]) * f.u[0] + (y - p[1]) * f.u[1];
        return s > -3 && s < f.L + 1 && d < 4.4 && d > -3;
      });
  for (const s of [5.1, -5.1])
    road(
      ROAD.main,
      3,
      (x, y, u) => {
        if (
          others('main').some((q) => dist(x, y, q) < 4.5) ||
          edge(x, y) ||
          taken(x, y) ||
          court(x, y) ||
          inside(x, y, YARD) ||
          inside(x, y, RED) ||
          places.strip(x, y)
        )
          return;
        mark(x, y, u, 0.42, 2.9, 0.034, '#b98d78', pv);
      },
      s,
    );
  // red-brown bands in the car park of Mechanical, in line with the building
  {
    const a = [19.3, -139],
      e = [27, -80],
      L = Math.hypot(e[0] - a[0], e[1] - a[1]),
      u = [(e[0] - a[0]) / L, (e[1] - a[1]) / L],
      put = (s, o, l, w, h) => {
        const x = a[0] + u[0] * s - u[1] * o,
          y = a[1] + u[1] * s + u[0] * o;
        if (dist(x, y, ROAD.main) > 3.9 && !taken(x, y)) mark(x, y, u, l, w, h, RB, pv);
      };
    for (let s = 0.5; s < L; s++) for (const o of [0.9, 6.1, 11.3, 16.5, 21.7]) put(s, o, 1.01, 0.6, 0.034);
    for (let s = 2; s < L; s += 5.4) for (let o = 0.9; o < 26; o++) put(s, o, 0.6, 1.01, 0.038);
  }
  pv.flat(ccw(YARD), 0.032, '#fff0c4');
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 22; j++) {
      const [x, y] = PLAZA.at(-0.5 - i * 0.85, 0.5 + j * 0.9 + (i % 2) * 0.45);
      if (inside(x, y, YARD)) mark(x, y, [-0.646, -0.763], 0.42, 0.2, 0.04, '#c4806a', pv);
    }
  // yard in front of the boys hostel: small grey squares with red patches (SEEN, campus video)
  pv.flat(ccw(HOSTEL_YARD), 0.034, '#dfe2ea');
  for (let k = 0; k < 95; k++) {
    // the patches lie in line with the building
    const u = [0.9684, 0.2494],
      s = -4 + rnd() * 70,
      o = 3.2 + rnd() * 12.5,
      at = (a, b) => [39.1 + u[0] * (s + a) - u[1] * (o + b), 173.1 + u[1] * (s + a) + u[0] * (o + b)];
    for (let j = 0, n = 2 + rnd() * 4; j < n; j++) {
      const [x, y] = at(Math.floor(rnd() * 4) * 0.6, Math.floor(rnd() * 3) * 0.3);
      if (inside(x, y, HOSTEL_YARD)) mark(x, y, u, 0.6, 0.3, 0.038 + j * 0.0006, pick(['#d9a09a', '#d2968f', '#cb928c']), pv);
    }
  }
  // the walk beside the lawn of the Academic Building: yellow with single red-brown stones, low white walls (photo, May 2024)
  {
    let i = 0;
    road(
      ROAD.main.filter((p) => p[1] > -61 && p[1] < 41),
      0.7,
      (x, y, u) => {
        i++;
        const P = (o) => [x + u[1] * o, y - u[0] * o];
        if (i * 0.7 < 11 || i * 0.7 > 93 || taken(...P(0))) return;
        mark(...P(0), u, 0.71, 3, 0.034, '#fff0c4', pv);
        for (const o of i % 2 ? [-1, 0, 1] : [-0.5, 0.5]) mark(...P(o), u, 0.32, 0.2, 0.04, '#c4806a', pv);
      },
      -10.6,
    );
    // [offset, open places: ways between the benches and to the main door, in metres along the walk]
    for (const [o, open] of [
      [9.1, [20.9, 35.2, 47, 58.3, 66, 68, 70, 72, 83.7]],
      [12.05, [38.5, 60, 62, 64, 66, 68, 70, 72]],
    ]) {
      let d = -1;
      road(
        ROAD.main.filter((p) => p[1] > -61 && p[1] < 41),
        2,
        (x, y, u) => {
          d += 2;
          if (d < 11 || d > 92 || open.some((q) => Math.abs(q - d) < 1.3)) return;
          pr.box(x, y, 0, u, 2.03, 0.16, 0.22, '#e6e2d6');
        },
        -o,
      );
    }
  }
  // ---- kerbs: the black and yellow paint is half gone
  const YEL = ['#dba32a', '#cf9e3a', '#bf9a4c', '#d8a43a', '#a99a78'],
    BLK = ['#2e2f30', '#3b3b3a', '#55534e', '#2e2f30', '#6d6a63'];
  let ki = 0;
  const stone = (x, y, u, plain) =>
    pr.box(
      x,
      y,
      0,
      u,
      1.08,
      0.2,
      0.15 + rnd() * 0.02,
      plain ? pick(['#b9b3a6', '#aea89b', '#c2bcae']) : pick(ki++ % 2 ? YEL : BLK),
    );
  for (const [k, w] of [
    ['main', 3.3],
    ['two', 2.6],
  ])
    for (const s of [-w, w])
      road(
        ROAD[k],
        1.1,
        (x, y, u) => {
          if (
            others(k).some((q) => dist(x, y, q) < 4) ||
            taken(x, y) ||
            court(x, y) ||
            (k === 'two' && y > -95 && y < 33) ||
            x < -86 ||
            (x < 34 && x > 27 && y > -62 && y < -50.6)
          )
            return;
          // beside the sports ground: plain stones on the west side, the brown wall on the other one
          if (k === 'main' && y > 88) return s > 0 || y > 161 ? stone(x, y, u, true) : undefined;
          // the road runs right up to the steps of the sports hall
          if (k === 'main' && s < 0 && y > 40 && y < 66) return;
          // plain concrete on the rest of the main road
          if (k === 'main' && y > -62) {
            if ((s > 0 && mouth(x, y)) || (s < 0 && y < -53)) return;
            // painted black and yellow beside the college (SEEN, photo from the road, January 2027)
            const own = s > 0 && y < DRIVE_END;
            return stone(...beside(s, x, y, u), u, !own);
          }
          stone(x, y, u);
        },
        s,
      );
  along([NW.P(5, 2.3), NW.P(NW.L - 4, 2.3)], 1.1, (x, y, u) => {
    if (dist(x, y, ROAD.two) > 2.9) stone(x, y, u);
  });
  // the corner at the side road to the 3D printing lab is round, with a yellow line along its kerb (SEEN, Google Maps photo from above, January 2027)
  {
    const P = (a, r) => [41.9 + Math.cos(a) * r, -54.4 + Math.sin(a) * r];
    so.flat(
      Array.from({ length: 20 }, (_, i) => P(i * 0.314159, 1.08)),
      0.07,
      '#b9a48c',
    );
    for (let i = 0; i < 14; i++) {
      const a = 3.0 + i * 0.25,
        u = [-Math.sin(a), Math.cos(a)];
      pr.box(...P(a, 1.16), 0, u, 0.3, 0.16, 0.16, pick(['#b9b3a6', '#aea89b', '#c2bcae']));
      mark(...P(a, 1.42), u, 0.37, 0.1, 0.066, '#d9b872');
    }
  }
  // speed breakers: narrow, every 26 m, small yellow and black blocks from kerb to kerb
  const hump = (x, y, u, n) => {
    for (let k = -n; k < n; k++) {
      const c = pick(k % 2 ? ['#e0b04a', '#d8a83f', '#cfa858'] : BLK),
        P = (e, t) => [
          x - u[1] * (k + e) * 0.35 + u[0] * t * 0.2,
          y + u[0] * (k + e) * 0.35 + u[1] * t * 0.2,
          0.07 + 0.05 * (1 - t * t),
        ];
      for (let j = -1; j < 1; j++)
        ln.quad(P(0, j), P(1, j), P(1, j + 1), P(0, j + 1), [u[0] * (j + 0.5) * 0.4, u[1] * (j + 0.5) * 0.4, 1], c);
    }
  };
  for (const [a, b] of HUMPS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    hump((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, [(b[1] - a[1]) / l, (a[0] - b[0]) / l], Math.round(l / 0.7));
  }
  let half = 0;
  along(ROAD.main, 0.5, (x, y, u) => {
    const even = half++ % 52 === 39;
    // beside the Architecture college they lie where the photo from above shows them (January 2027)
    if (!(y > -62 && y < 30 ? [-45.3, -19.2, 13.4].some((q) => q - y >= 0 && q - y < 0.5 * u[1]) : even) || !inside(x, y, BOUND))
      return;
    if (GATES.some((q) => Math.hypot(q[1] - x, q[2] - y) < 14) || ZEBRA.some((q) => Math.hypot(q[0] - x, q[1] - y) < 6)) return;
    hump(x, y, u, 9);
  });
  for (const b of [gr, pv, as, so, ln]) bend(b);
  // ---- tones. bend() cuts the ground every 4 m, so each corner can have its own: dust, tyre marks, dry grass
  const tone = (b, f) => {
      for (let i = 0; i < b.p.length; i += 3) {
        const t = f(b.p[i], -b.p[i + 2]);
        if (t) for (let k = 0; k < 3; k++) b.c[i + k] *= t[k];
      }
    },
    dirt = (x, y) => 0.72 + 0.36 * soft(x * 0.13, y * 0.13) + 0.2 * soft(x * 0.41 + 7, y * 0.41),
    part = (v) => Math.max(0, Math.min(1, v));
  // yellow at Mechanical, greyer elsewhere
  tone(pv, (x, y) => {
    // grey pavers: takes the yellow out of the picture
    if (inside(x, y, HOSTEL_YARD)) return [1, 1.13, 1.32].map((v) => v * (0.9 + 0.35 * dirt(x, y)));
    const d = dirt(x, y),
      g = soft(x * 0.05 + 3, y * 0.05 + 8) * 0.5 + 0.6 * part(1.25 - Math.abs(x - 15) / 40) * part((-55 - y) / 18);
    return [d * (0.98 + 0.1 * g), d * (0.95 + 0.02 * g), d * (0.88 - 0.2 * g)];
  });
  tone(as, (x, y) => {
    const d = dirt(x, y);
    return court(x, y) && !Object.values(ROAD).some((q) => dist(x, y, q) < 2.4)
      ? [1.32 * d, 1.27 * d, 1.16 * d]
      : [d * 1.02, d, d * 0.98];
  });
  tone(so, (x, y) => (inside(x, y, SOIL) || dist(x, y, [...SOIL, SOIL[0]]) < 0.05 ? [0.72, 2.5, 4.2] : [0.7, 1.7, 2.3]));
  tone(gr, (x, y) => {
    if (!inside(x, y, FIELD) && dist(x, y, [...FIELD, FIELD[0]]) > 0.05) return [1.3, 0.92, 1];
    /* the lawns get water */ const a = soft(x * 0.11 + 5, y * 0.11),
      k = 0.86 + 0.26 * soft(x * 0.3, y * 0.3 + 4);
    return [(1.65 + 0.6 * a) * k, (0.98 - 0.05 * a) * k, (1.15 - 0.1 * a) * k];
  });
  // game.js makes the meshes out of what comes back: the walls go along with the painted things
  const own = pr.mesh;
  pr.mesh = (m) => {
    const o = own.call(pr, m);
    o.add(mesh, net);
    return o;
  };
  return { gr, pv, as, so, ln, pr };
}
