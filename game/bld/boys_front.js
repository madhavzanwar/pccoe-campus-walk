// Front of the boys hostel, towards Gate 4: brown canopy with two doors, a strip of plants behind a low wall with a rail, a raised bed with a tree.
// SEEN (campus video, picture sent by a contributor, 31 December 2026): green boards "Boys Hostel" and "Boys Mess" on the canopy, cream steel doors with glass and bars, red hose box,
//  penguin dustbin, red barrier, beige rails with three bars, grey pavers with red patches, bed with a granite edge, grass and a temple tree, low white shed at the far end.
// SEEN (second picture): the wall with the rail ends at the footpath of the road, three black posts with red bands stand there.
// GUESS: all sizes, the room behind the doors, kinds of the small plants.
import { INSIDE } from '../campus.js';
import { rise } from '../land.js';

const W = '#f1f1ed',
  BROWN = '#a48976',
  LOW = '#a08a79',
  RAIL = '#b7a08d',
  CREAM = '#ece7d6',
  GREEN = '#2c7a4c',
  RED = '#b8231f';
// the middle part of the wall, in metres from the west end: canopy and doors
export const M0 = 23.2,
  M1 = 34.9;

export function front(kit, wall) {
  // s runs from the west end (at the road) to the east, the wall itself the other way
  const { b, B } = kit,
    { L, n } = wall,
    u = wall.u.map((v) => -v),
    P = (s, o) => wall.P(L - s, o),
    out = [...n, 0],
    UP = [0, 0, 1],
    at = (s, o, h) => [...P(s, o), h],
    ground = (s, o) => rise(...P(s, o)) - b.y,
    box = (s, o, h, l, d, k, c) => B.box(...P(s, o), h, u, l, d, k, c, true),
    face = (s, t, o, h, k, c, dir = out) => B.quad(at(s, o, h), at(t, o, h), at(t, o, k), at(s, o, k), dir, c),
    side = (s, o, q, h, k, dir, c) => B.quad(at(s, o, h), at(s, q, h), at(s, q, k), at(s, o, k), [u[0] * dir, u[1] * dir, 0], c),
    flat = (s, t, o, q, h, c, up = 1) => B.quad(at(s, o, h), at(t, o, h), at(t, q, h), at(s, q, h), [0, 0, up], c),
    stop = (s, o, t, q) => INSIDE.push([P(s, o), P(t, q)]),
    // thin bar with three sides from [s, o, h] to [s, o, h]
    bar = (a, z, r, c) => {
      const d = [z[0] - a[0], z[1] - a[1], z[2] - a[2]],
        l = Math.hypot(...d),
        w = Math.hypot(d[0], d[1]) < 0.1 * l ? [1, 0, 0] : [0, 0, 1],
        x = [d[1] * w[2] - d[2] * w[1], d[2] * w[0] - d[0] * w[2], d[0] * w[1] - d[1] * w[0]],
        X = Math.hypot(...x),
        i = x.map((v) => v / X),
        j = [(d[1] * i[2] - d[2] * i[1]) / l, (d[2] * i[0] - d[0] * i[2]) / l, (d[0] * i[1] - d[1] * i[0]) / l],
        p = (q, k, f) => {
          const g = (k * Math.PI * 2) / 3,
            v = [0, 1, 2].map((m) => q[m] + (i[m] * Math.cos(g) + j[m] * Math.sin(g)) * r * f);
          return at(...v);
        };
      for (let k = 0; k < 3; k++) {
        const g = ((k + 0.5) * Math.PI * 2) / 3,
          v = [0, 1, 2].map((m) => i[m] * Math.cos(g) + j[m] * Math.sin(g));
        B.quad(
          p(a, k, 1),
          p(a, k + 1, 1),
          p(z, k + 1, 0.7),
          p(z, k, 0.7),
          [u[0] * v[0] + n[0] * v[1], u[1] * v[0] + n[1] * v[1], v[2]],
          c,
        );
      }
    },
    // leaf with two sides: root a, length l in direction f, w wide, tip rises by up
    leaf = (s, o, h, f, l, w, up, c) => {
      const d = [Math.cos(f), Math.sin(f)],
        q = (k, v, z) => at(s + d[0] * l * k - d[1] * w * v, o + d[1] * l * k + d[0] * w * v, h + z),
        g = [q(0, 0, 0), q(0.55, -0.5, up * 0.75), q(1, 0, up), q(0.55, 0.5, up * 0.75)];
      B.quad(...g, UP, c);
      B.quad(...[...g].reverse(), [0, 0, -1], c);
    },
    tuft = (s, o, h, size, c, m = 9) => {
      for (let k = 0; k < m; k++)
        leaf(
          s,
          o,
          h,
          k * 2.4 + s,
          size * (0.75 + 0.25 * ((k * 7) % 3)),
          size * 0.24,
          size * (0.25 + 0.3 * (k % 3)),
          c[k % c.length],
        );
    },
    LEAF = ['#4d7a35', '#3e6a2f', '#5f8a3d'];

  // ---- white wall behind the canopy instead of windows
  face(M0, M1, 0.03, ground(29, 0) - 0.1, 2.98, W);

  // ---- canopy
  const OUT = 2.5,
    H = 2.72,
    TOP = 3.86,
    m = (M0 + M1) / 2,
    g0 = ground(m, 1.5);
  box(m, OUT / 2, H, M1 - M0, OUT, TOP - H, BROWN);
  box(m, OUT / 2, TOP, M1 - M0 + 0.08, OUT + 0.08, 0.06, '#b59c8a');
  flat(M0 + 0.05, M1 - 0.05, 0, OUT - 0.05, H - 0.006, '#e9e8e2', -1);
  const posts = [M0 + 0.2, M0 + 4.1, M0 + 8.05, M1 - 0.2];
  for (const s of posts) {
    box(s, OUT - 0.35, g0, 0.34, 0.34, H - g0, W);
    stop(s - 0.17, OUT - 0.35, s + 0.17, OUT - 0.35);
  }
  // step of concrete below both doors, it slopes out to the pavers
  for (const [s, t] of [
    [posts[0], posts[1]],
    [posts[2], posts[3]],
  ]) {
    flat(s, t, 0, OUT, g0 + 0.07, '#a7a39a');
    B.quad(
      at(s, OUT, g0 + 0.07),
      at(t, OUT, g0 + 0.07),
      at(t, OUT + 1.3, g0 + 0.035),
      at(s, OUT + 1.3, g0 + 0.035),
      UP,
      '#aba79e',
    );
  }

  // ---- a door: cream frame with glass and bars, one leaf stands open. a, z = left and right end, d = metres in front of the wall
  const door = (a, z, d, openAt, leaves) => {
    const w = (z - a) / leaves,
      base = g0 + 0.07,
      top = 2.42;
    // dark room behind it
    face(a, z, 0.05, base, H, '#5d574c');
    for (const [s, k] of [
      [a, 1],
      [z, -1],
    ]) {
      side(s, 0.04, d, base, H, k, '#7d766a');
      side(s, 0.04, d, base, H, -k, W);
      stop(s, 0, s, d);
    }
    box((a + z) / 2, d, top, z - a, 0.14, H - top, W);
    box((a + z) / 2, 0.45, 2.52, 1.2, 0.1, 0.05, '#fffbe8');
    box((a + z) / 2 + 0.3, 0.35, base, 1.3, 0.45, 0.78, '#8c6b48');
    // one leaf from s in direction [x, y] of the wall
    const wing = (s, o, x, y) => {
      const v = [u[0] * x + n[0] * y, u[1] * x + n[1] * y],
        N = [v[1], -v[0]],
        q = (k, h) => [s + x * k * w, o + y * k * w, h],
        put = (k, h, l, t, c, r = 0.05) => B.box(...P(s + x * k * w, o + y * k * w), h, v, l, r, t, c, true);
      for (const k of [0.04, 0.96]) put(k, base, 0.07, top - base, CREAM);
      for (const h of [0.02, 1.05, 2.25]) put(0.5, base + h, w - 0.08, 0.09, CREAM);
      for (const k of [1, -1])
        B.quad(
          at(...q(0.05, base + 0.08)),
          at(...q(0.95, base + 0.08)),
          at(...q(0.95, top - 0.05)),
          at(...q(0.05, top - 0.05)),
          [N[0] * k, N[1] * k, 0],
          '#39424a',
        );
      for (let h = 0.24; h < 2.2; h += 0.17) put(0.5, base + h, w - 0.1, 0.022, CREAM, 0.045);
    };
    for (let k = 0; k < leaves; k++) {
      if (k === openAt) wing(a + k * w, d, 0.24, 0.97);
      else if (k !== openAt + 1) wing(a + k * w, d, 1, 0);
    }
    // nobody walks through the glass: the door is used with the key E
    stop(a, d, z, d);
  };
  door(posts[0] + 0.2, posts[1] - 0.17, 1.55, 0, 4);
  door(posts[2] + 0.17, posts[3] - 0.2, 1.55, 1, 3);
  // red box with the hose, plate above it, blue notice, small coloured squares beside the hostel door
  box(M0 + 4.75, 0.14, 0.95, 0.82, 0.22, 0.62, RED);
  face(M0 + 4.42, M0 + 5.08, 0.262, 1.02, 1.5, '#7e1512');
  B.cyl(...P(M0 + 4.85, 0.24), 1.05, 0.17, 0.4, '#e9e6da', 10);
  face(M0 + 4.55, M0 + 4.85, 0.06, 1.9, 2.15, RED);
  face(M0 + 4.32, M0 + 4.68, 0.06, 1.3, 1.95, '#e8ecef');
  box(M1 - 0.1, OUT + 0.02, 1.98, 1.05, 0.05, 0.72, '#23262b');
  const SPOT = [
    '#d9483b',
    '#d9a63a',
    '#4b9a4c',
    '#c22f3c',
    '#e2582f',
    '#3aa9cc',
    '#e0b52c',
    '#8f2f4f',
    '#dd7a33',
    '#c8317c',
    '#dc9a35',
    '#b2862f',
    '#4a7a4c',
    '#2f86c0',
    '#5aa54a',
  ];
  SPOT.forEach((c, k) =>
    face(
      M1 - 0.57 + (k % 5) * 0.195,
      M1 - 0.4 + (k % 5) * 0.195,
      OUT + 0.05,
      2.5 - ((k / 5) | 0) * 0.23,
      2.67 - ((k / 5) | 0) * 0.23,
      c,
    ),
  );
  face(posts[0] - 0.17, posts[0] + 0.17, OUT - 0.17, 1.95, 2.2, '#24386e');
  // boards
  for (const [s, w, h, z, t] of [
    [M0 + 2.6, 3, 0.95, H + 0.57, 'Boys Mess'],
    [M1 - 1.55, 2.7, 0.82, H + 0.55, 'Boys Hostel'],
  ]) {
    box(s, OUT + 0.02, z - h / 2 - 0.03, w + 0.06, 0.05, h + 0.06, '#cfd8cf');
    kit.hang(0, 1 - s / L, z, OUT + 0.05, kit.board(w, h, GREEN, '#f7f8f4', t));
  }

  // ---- low wall with a rail and plants behind it, on both sides of the doors
  const O = 2.62,
    strip = (a, z) => {
      const N = Math.max(1, Math.round((z - a) / 1.7));
      for (let i = 0; i < N; i++) {
        const s = a + ((z - a) * i) / N,
          t = a + ((z - a) * (i + 1)) / N,
          h = ground(s, O) + 0.32,
          k = ground(t, O) + 0.32,
          lo = Math.min(h, k) - 0.6;
        for (const [o, dir] of [
          [O + 0.1, out],
          [O - 0.1, [-n[0], -n[1], 0]],
        ])
          B.quad(at(s, o, lo), at(t, o, lo), at(t, o, k), at(s, o, h), dir, LOW);
        B.quad(at(s, O + 0.13, h), at(t, O + 0.13, k), at(t, O - 0.13, k), at(s, O - 0.13, h), UP, '#ab9786');
        flat(s, t, 0.05, O - 0.1, (h + k) / 2 - 0.14, '#5b4c38');
        for (const z of [0.32, 0.6, 0.88]) bar([s, O, h + z], [t, O, k + z], 0.03, RAIL);
        bar([s, O, h], [s, O, h + 0.9], 0.032, RAIL);
        const q = (i * 37) % 10;
        tuft(
          s + 0.35 + q * 0.03,
          1.2 + q * 0.06,
          (h + k) / 2 - 0.14,
          0.45 + q * 0.035,
          i % 4 === 3 ? ['#6d3048', '#7e3b4f'] : LEAF,
        );
        tuft(s + 1.1, 0.75 + ((q * 3) % 10) * 0.12, (h + k) / 2 - 0.14, 0.38, i % 3 ? LEAF : ['#8fae5c', '#a5bd6e']);
      }
      bar([z, O, ground(z, O) + 0.32], [z, O, ground(z, O) + 1.22], 0.032, RAIL);
      stop(a, O, z, O);
      stop(a, 0, a, O);
      stop(z, 0, z, O);
    };
  strip(0.1, posts[0] - 0.5);
  strip(posts[1] + 0.3, posts[2] - 0.3);
  strip(posts[3] + 0.8, L - 0.3);

  // ---- penguin dustbin and red barrier beside the hostel door
  {
    const s = posts[2] - 0.75,
      o = O + 0.75,
      [x, y] = P(s, o),
      h = ground(s, o);
    B.cyl(x, y, h, 0.3, 0.12, '#e9ebeb', 12);
    B.cyl(x, y, h + 0.12, 0.27, 0.35, '#17191d', 12, 0.3);
    B.cyl(x, y, h + 0.47, 0.3, 0.32, '#17191d', 12, 0.2);
    B.cyl(x, y, h + 0.79, 0.2, 0.1, '#17191d', 12, 0.21);
    B.cyl(x, y, h + 0.89, 0.21, 0.2, '#17191d', 12, 0.09);
    B.box(...P(s, o + 0.24), h + 0.16, u, 0.3, 0.1, 0.52, '#f2f3f1', true);
    B.box(...P(s, o + 0.24), h + 0.86, u, 0.09, 0.14, 0.07, '#e08a2a', true);
    stop(s - 0.25, o, s + 0.25, o);
    const t = s - 1.55;
    box(t, o, h, 1.3, 0.44, 0.24, '#c22527');
    box(t, o, h + 0.24, 1.24, 0.3, 0.62, '#cf2c2c');
    for (const k of [-0.36, 0, 0.36]) face(t + k - 0.1, t + k + 0.1, o + 0.156, h + 0.42, h + 0.6, '#7d1414');
    for (let k = 0; k < 6; k++) box(t - 0.55 + k * 0.22, o + 0.03, h + 0.78, 0.11, 0.32, 0.08, '#eeece6');
    stop(t - 0.6, o, t + 0.6, o);
  }

  // ---- raised bed with round ends, a dark granite edge, grass and a temple tree
  {
    const c = M0 + 5.6,
      o = 11,
      A = 3.6,
      D = 1.5,
      K = 24,
      h = ground(c, o),
      ring = (r, k) => {
        const f = (k / K) * Math.PI * 2,
          x = Math.cos(f),
          y = Math.sin(f);
        return [c + Math.sign(x) * (A - D) * (Math.abs(x) > 1e-6 ? 1 : 0) + x * D * r, o + y * D * r];
      };
    for (let k = 0; k < K; k++) {
      const a = ring(1, k),
        z = ring(1, k + 1),
        i = ring(0.86, k),
        j = ring(0.86, k + 1),
        f = ((k + 0.5) / K) * Math.PI * 2,
        N = [u[0] * Math.cos(f) + n[0] * Math.sin(f), u[1] * Math.cos(f) + n[1] * Math.sin(f), 0];
      B.quad(at(...a, h - 0.1), at(...z, h - 0.1), at(...z, h + 0.46), at(...a, h + 0.46), N, '#e3dfcf');
      B.quad(at(...a, h + 0.46), at(...z, h + 0.46), at(...z, h + 0.53), at(...a, h + 0.53), N, '#34373c');
      B.quad(at(...a, h + 0.53), at(...z, h + 0.53), at(...j, h + 0.53), at(...i, h + 0.53), UP, '#3d4147');
      // grass, higher in the middle
      let [p, q, H0] = [i, j, h + 0.5];
      for (const [r, up] of [
        [0.55, 0.72],
        [0.25, 0.86],
        [0, 0.9],
      ]) {
        const v = ring(r, k),
          w = ring(r, k + 1);
        B.quad(
          at(...p, H0),
          at(...q, H0),
          at(...w, h + up),
          at(...v, h + up),
          [N[0] * 0.35, N[1] * 0.35, 1],
          k % 2 ? '#5f8436' : '#57792f',
        );
        [p, q, H0] = [v, w, h + up];
      }
      stop(...a, ...z);
    }
    const T = '#8d8478',
      LIGHT = ['#8ba23a', '#a3b548', '#74902f'],
      grow = (p, d, l, r, n) => {
        const z = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l];
        bar(p, z, r, T);
        if (!n) {
          tuft(z[0], z[1], z[2] - 0.05, 0.62, LIGHT, 13);
          tuft(z[0], z[1], z[2] + 0.06, 0.4, LIGHT, 7);
          return;
        }
        for (let k = 0; k < 3; k++) {
          const f = k * 2.1 + n * 1.3 + p[0],
            s = 0.62;
          grow(z, [Math.cos(f) * s + d[0] * 0.3, Math.sin(f) * s + d[1] * 0.3, 0.72], l * 0.72, r * 0.62, n - 1);
        }
      };
    grow([c + 1.4, o, h + 0.75], [0.1, 0.05, 1], 0.95, 0.09, 2);
    tuft(c - 1.6, o + 0.2, h + 0.72, 0.6, LEAF, 12);
  }

  // ---- three black posts with red bands where the footpath of the road starts
  for (const [s, o] of [
    [-1.1, 3.6],
    [-2.1, 4.1],
    [-2.25, 3.2],
  ]) {
    const [x, y] = P(s, o),
      h = ground(s, o);
    B.cyl(x, y, h, 0.1, 0.95, '#1b1c1f', 8, 0.085);
    for (const k of [0.52, 0.74]) B.cyl(x, y, h + k, 0.115, 0.07, '#a4262a', 8);
    B.cyl(x, y, h + 0.95, 0.1, 0.08, '#1b1c1f', 8, 0.05);
    stop(s - 0.1, o, s + 0.1, o);
  }

  // ---- low white shed with a grey roof and dark steps at the far end of the yard
  {
    const s = L + 5.6,
      o = 9.5,
      h = ground(s, o);
    box(s, o, h - 0.4, 4.4, 8, 2.8, '#e9e9e4');
    B.quad(
      at(s - 2.7, o - 4.3, h + 2.45),
      at(s - 2.7, o + 4.3, h + 2.45),
      at(s + 2.4, o + 4.3, h + 3.1),
      at(s + 2.4, o - 4.3, h + 3.1),
      UP,
      '#b9bcbc',
    );
    B.quad(
      at(s - 2.7, o - 4.3, h + 2.44),
      at(s + 2.4, o - 4.3, h + 3.09),
      at(s + 2.4, o + 4.3, h + 3.09),
      at(s - 2.7, o + 4.3, h + 2.44),
      [0, 0, -1],
      '#8d9090',
    );
    const left = (a, z, lo, hi, c) =>
      B.quad(
        at(s - 2.215, a, h + lo),
        at(s - 2.215, z, h + lo),
        at(s - 2.215, z, h + hi),
        at(s - 2.215, a, h + hi),
        [-u[0], -u[1], 0],
        c,
      );
    left(o - 3.4, o - 0.6, 0.95, 2.15, '#3a3f43');
    left(o + 0.3, o + 1.2, 0.3, 2.2, '#a63a34');
    left(o + 1.5, o + 2.6, 0.95, 2.15, '#3a3f43');
    left(o - 3.4, o - 2.5, 0.3, 0.95, '#7fa6bf');
    for (let k = 0; k < 2; k++) box(s - 2.5 - k * 0.35, o, h - 0.1, 0.4, 8, 0.36 - k * 0.16, '#3a3b3e');
    for (const [a, c, x, y] of [
      [s - 2.2, o - 4, s - 2.2, o + 4],
      [s - 2.2, o - 4, s + 2.2, o - 4],
      [s - 2.2, o + 4, s + 2.2, o + 4],
    ])
      stop(a, c, x, y);
  }
}
