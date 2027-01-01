// S. B. Patil College of Architecture and Design
// SEEN in the campus tour Qag5AIlTP3w (4:18 to 4:24, 17:24): walls 9 and 0, the corner between them and the narrow end (wall 1). Slabs above and below every row of windows, blank top floor, blue stairs with open cream holes, orange piers.
//  Also SEEN: letters on the top band (Maps photo Apr 2026), wall 8 (Maps photo Jan 2023), open blue frame at the top of wall 1, walls 7 and 5 (college photo sites, no date), roof of light metal sheets (Google Earth, Nov 2026).
// GUESS: walls 2, 3, 4 and 6, the number of piers on wall 0, what stands on the flat part of the roof.
import { C, GLASS } from '../build.js';
import { below, POST } from './central_below.js';
const BLUE = '#3f7dbd',
  ORANGE = '#f39a26',
  CREAM = '#ecdfb8',
  SHADE = '#f8f0da',
  FH = 3.45,
  UP = 3.9,
  TOP = UP + 6 * FH,
  row = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 0.5)) / n);
// Walls drawn here. SHADE = the slabs, washed lighter by rain. on: [from,to] parts with windows, w: middle of each window, ww: width, s: strips [from,to,colour], out: how far the slabs stick out, plain: no slabs and windows up to the top floor
const FACE = {
  9: {
    on: [
      [0, 5.8],
      [13.4, 38.7],
    ],
    w: [1.85, 4.75, 14.5, 17.4, 20.4, 23.8, 26.8, 30.3, 33.3, 36.6],
    ww: 1.95,
    s: [
      [-0.55, 0.8, ORANGE],
      [18.5, 19.3, ORANGE],
      [24.9, 25.7, ORANGE],
      [31.4, 32.2, ORANGE],
      [37.7, 39.3, BLUE],
    ],
  },
  8: {
    w: [2.35, 9, 12.05],
    ww: 1.8,
    s: [
      [0, 1.2, BLUE],
      [10.05, 10.85, ORANGE],
      [13.05, 13.9, BLUE],
    ],
  },
  7: {
    w: [1.85, 5.65],
    ww: 1.6,
    s: [
      [0, 0.9, BLUE],
      [6.6, 7.5, BLUE],
    ],
  },
  6: { w: [2, 5], ww: 1.6, plain: true },
  5: {
    w: [1.5, 3.9, 6.6],
    ww: 1.5,
    plain: true,
    s: [
      [4.85, 5.65, ORANGE],
      [7.7, 8.5, BLUE],
    ],
  },
  4: { w: [2, 5.2], ww: 1.6, plain: true },
  3: {
    w: [2.2, 5.3, 8.4, 13, 16.2, 19.4],
    ww: 1.9,
    s: [
      [0, 1, BLUE],
      [6.45, 7.2, ORANGE],
      [10.1, 11.6, BLUE],
      [14.25, 15, ORANGE],
      [20.7, 21.7, BLUE],
    ],
  },
  2: {
    w: [2.55, 7, 11.4],
    ww: 1.9,
    s: [
      [0, 0.8, ORANGE],
      [4.4, 5.2, ORANGE],
      [8.8, 9.6, ORANGE],
      [13.2, 14, ORANGE],
    ],
  },
  1: {
    w: [2.1, 7.25],
    ww: 1.9,
    open: true,
    s: [
      [0, 1, BLUE],
      [8.3, 9.3, BLUE],
    ],
  },
  0: {
    w: row(0.6, 58.8, 16),
    ww: 1.9,
    out: 0.85,
    s: Array.from({ length: 17 }, (_, k) =>
      k % 4 || k > 15 ? [k * 3.64 + 0.3, Math.min(59.2, k * 3.64 + 0.95), ORANGE] : [k * 3.64, k * 3.64 + 1.1, BLUE],
    ),
  },
};
const none = { floors: 0, bars: [], band: null };
export default {
  id: 'central',
  name: 'S. B. Patil College of Architecture and Design',
  sure: true,
  base: UP,
  p: [
    [-8.6, -25],
    [30, 19.9],
    [37.1, 13.9],
    [39.6, 0.1],
    [25.3, -16.2],
    [30.8, -21],
    [25.2, -27.4],
    [30.5, -32],
    [30, -39.5],
    [20.9, -50],
  ],
  o: { floors: 6, fh: FH, c: CREAM, roof: C.bright, cap: BLUE, ownRoof: true },
  posts: POST,
  noPlinth: [2, 3, 4, 5, 6, 7, 8], // open gaps of the car park
  per: Object.fromEntries(Object.keys(FACE).map((i) => [i, none])),
};

function face({ B, G }, { L, u, n, P }, f) {
  const D = f.out || 0.55,
    N = [...n, 0],
    Q = (s, t, h, k, c, o = 0, b = B) => b.quad([...P(s, o), h], [...P(t, o), h], [...P(t, o), k], [...P(s, o), k], N, c),
    // a box on the wall without the back that nobody sees
    bar = (s, t, h, k, d, c) => {
      const q = (a, b, x, y, m) => B.quad(a, b, x, y, m, c),
        A = (s, h, o = 0) => [...P(s, o), h];
      Q(s, t, h, k, c, d);
      q(A(s, k), A(t, k), A(t, k, d), A(s, k, d), [0, 0, 1]);
      q(A(s, h), A(t, h), A(t, h, d), A(s, h, d), [0, 0, -1]);
      q(A(s, h), A(s, h, d), A(s, k, d), A(s, k), [-u[0], -u[1], 0]);
      q(A(t, h), A(t, h, d), A(t, k, d), A(t, k), [u[0], u[1], 0]);
    };
  for (const [from, to] of f.on || [[0, L]]) {
    const w = f.w.filter((x) => x > from && x < to);
    for (let k = 0; k < 6; k++) {
      const y = UP + k * FH,
        lo = y + 0.95,
        hi = y + 2.4;
      // wall 1: the lowest floor is one wide window with two white panels, and the name stands on a panel above it
      if (f.open && !k) {
        Q(from, to, y, y + 0.3, CREAM);
        G.kind = GLASS.ribbon;
        Q(1, 3.1, y + 0.3, y + 2.3, '#e9e9e6', 0.02, G);
        Q(6.2, 8.3, y + 0.3, y + 2.3, '#e9e9e6', 0.02, G);
        G.kind = 0;
        Q(3.1, 6.2, y + 0.3, y + 2.3, '#d9dad8', 0.02);
        bar(4.61, 4.69, y + 0.3, y + 2.3, 0.07, '#f3f3f0');
        bar(from + 0.02, to - 0.02, y + 2.3, y + FH + 0.5, D, CREAM);
        continue;
      }
      if (!f.plain) bar(from + 0.02, to - 0.02, y + 0.5, y + 0.66, D, SHADE);
      if (k === 5 && f.open) {
        bar(from, to, y, y + 1.3, 0.05, CREAM);
        continue;
      }
      if (k === 5 && !f.plain) {
        Q(from, to, y, y + FH, CREAM);
        continue;
      }
      if (!f.plain) bar(from + 0.02, to - 0.02, hi + 0.06, hi + 0.24, D, SHADE);
      Q(from, to, y, lo, CREAM);
      Q(from, to, hi, y + FH, CREAM);
      let x = from;
      for (const m of w) {
        const l = m - f.ww / 2,
          r = m + f.ww / 2,
          d = -0.24,
          A = (s, h, o = 0) => [...P(s, o), h];
        Q(x, l, lo, hi, CREAM);
        x = r;
        B.quad(A(l, lo), A(l, lo, d), A(l, hi, d), A(l, hi), [u[0], u[1], 0], CREAM);
        B.quad(A(r, lo), A(r, lo, d), A(r, hi, d), A(r, hi), [-u[0], -u[1], 0], CREAM);
        B.quad(A(l, lo), A(r, lo), A(r, lo, d), A(l, lo, d), [0, 0, 1], C.white);
        const g = (k * 7 + Math.round(m * 3)) % 5 < 2 ? G.lamp : G;
        g.kind = G.kind = GLASS.grille;
        Q(l, r, lo, hi, C.frame, d, g);
        g.kind = G.kind = 0;
      }
      Q(x, to, lo, hi, CREAM);
    }
  }
  for (const [s, t, c] of f.s || []) bar(s, t, UP + 0.05, TOP - 0.5, c === BLUE ? D + 0.11 : f.out ? 0.6 : 0.63, c);
  bar(0, L, TOP - 0.5, TOP + 0.9, D + 0.15, BLUE);
  bar(0, L, 2.75, UP + 0.05, 0.205, BLUE);
  return { Q, bar };
}
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  below(kit);
  const { B, G } = kit,
    E = kit.edge;
  let front;
  for (const i in FACE) {
    const d = face(kit, E(+i), FACE[i]);
    if (i === '9') front = d;
  }
  // blue stairs on the side of the green ground, with one open hole for each floor
  {
    const { Q, bar } = front,
      { P, u } = E(9),
      a = 9.9,
      b = 12.2;
    bar(5.8, a, UP + 0.05, TOP - 0.5, 0.6, BLUE);
    bar(b, 13.4, UP + 0.05, TOP - 0.5, 0.6, BLUE);
    Q(a, b, UP, TOP, CREAM, -0.7);
    for (const [s, k] of [
      [a, 1],
      [b, -1],
    ])
      B.quad([...P(s, -0.7), UP], [...P(s, 0.6), UP], [...P(s, 0.6), TOP], [...P(s, -0.7), TOP], [u[0] * k, u[1] * k, 0], CREAM);
    for (let k = 0; k < 6; k++) {
      const y = UP + k * FH;
      B.box(...P((a + b) / 2, -0.06), y - (k ? 0.45 : 0), u, b - a, 1.3, k ? 0.9 : 0.45, BLUE, true);
      G.kind = GLASS.slide;
      Q(b - 0.62, b - 0.2, y + 0.9, y + 2.7, C.frame, -0.66, G);
      G.kind = 0;
    }
    // a red heart between the two words on the beam
    const s = 34.36,
      H = (x, h) => [...P(s + x, 0.235), 3.34 + h];
    for (const k of [-1, 1]) B.quad(H(0, -0.25), H(k * 0.29, 0.06), H(k * 0.15, 0.24), H(0, 0.12), [...E(9).n, 0], '#d8232a');
  }
  kit.hang(
    9,
    9.9 / 38.7,
    TOP + 0.2,
    0.74,
    kit.words(18.4, 0.95, '#ffffff', 'PCET’s S. B. PATIL COLLEGE OF ARCHITECTURE & DESIGN'),
  );
  kit.hang(9, 35 / 38.7, 3.36, 0.24, kit.words(4.6, 0.62, '#ffffff', 'WE        PCCOE'));
  kit.hang(1, 0.5, 7.55, 0.58, kit.words(7.1, 1.1, '#a92a1f', 'PCET’s', 'S. B. PATIL COLLEGE OF ARCHITECTURE & DESIGN'));
  // the slabs run round the orange corner between walls 9 and 0
  for (let k = 0; k < 6; k++)
    for (const [h, t] of [
      [0.5, 0.16],
      [2.46, 0.18],
    ])
      if (k < 5 || h < 1) {
        const y = UP + k * FH + h;
        front.bar(-0.86, 0.95, y, y + t, 0.7, SHADE);
      }
  // air conditioners that stand on the slabs next to the stairs
  for (const [s, k] of [
    [3.3, 3],
    [15.9, 2],
    [16.8, 2],
    [28.5, 4],
  ])
    front.bar(s - 0.42, s + 0.42, UP + k * FH + 0.68, UP + k * FH + 1.3, 0.42, '#dcdcd8');
  // roof: long metal sheets with a low ridge. s runs along wall 0, o goes into the building
  {
    const { P, n } = E(0),
      R = (s, o, h) => [...P(s, o), TOP + h],
      sheet = (from, to, o1, h1, o2, h2) => {
        const c = Math.max(1, Math.round((to - from) / 4)),
          w = (to - from) / c,
          k = h1 < h2 ? 1 : -1;
        for (let i = 0; i < c; i++)
          B.quad(
            R(from + i * w, o1, h1),
            R(from + i * w + w, o1, h1),
            R(from + i * w + w, o2, h2),
            R(from + i * w, o2, h2),
            [n[0] * 0.12 * k, n[1] * 0.12 * k, 1],
            i % 2 ? '#d3d5d1' : '#dfe0dc',
          );
      };
    sheet(1, 58, -1, 0.35, -10, 1.4);
    sheet(9.5, 58, -10, 1.4, -19, 0.35);
    sheet(46, 58, -20, 0.35, -28.5, 1.35);
    sheet(46, 58, -28.5, 1.35, -37, 0.35);
    const u = E(0).u;
    B.box(...P(35, -23.6), TOP, u, 4.6, 3.6, 2.5, CREAM);
    B.box(...P(35, -23.6), TOP + 2.5, u, 5.2, 4.2, 0.18, BLUE);
    for (const s of [40.6, 43.2]) {
      B.cyl(...P(s, -23), TOP + 0.3, 0.95, 1.6, '#1d1f22', 14);
      B.cyl(...P(s, -23), TOP + 1.9, 0.95, 0.28, '#1d1f22', 14, 0.35);
    }
  }
}
