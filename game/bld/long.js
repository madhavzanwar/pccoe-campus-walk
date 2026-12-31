// Polytechnic long block
// SEEN: photo from the Admin roof (Feb 2021), round picture from the ground (Nov 2022), Google Earth from above (Nov 2026).
//  Three tall floors. Blue band under a low light metal roof with a ridge in the middle and nothing on it. Broad white slabs under the windows.
//  Lane side: thin orange strips, and three parts that stick out with orange piers, a round arch and a blue head, at 1/6, 1/2 and 5/6 of the length.
//  End towards the middle block: two windows on each floor, in the middle. Orange strips and thin cream posts only on the top floor. One tall white panel under the first floor windows.
//  Covered walk on the lane side with round-topped columns and a floor nearly level with the lane (YouTube Qag5AIlTP3w 4:19). Its columns, roof and rail are in details.js.
// GUESS: the side towards the houses, the end towards Gate 4, the small windows in the three parts, the colour of the walk floor, everything the trees hide on the ground floor.
import { C } from '../build.js';
import { INSIDE } from '../campus.js';
const BLUE = '#2673b2',
  ORANGE = '#ee8f2c',
  CREAM = '#efe6d0',
  N = 27,
  HEADS = [4, 13, 22];
// slabs: [height above the floor, height, depth, colour]. The ground floor has only the one above its windows, the top floor only the one below
const LOW = [0.55, 1.35, 0.42, C.white],
  SHADE = [3.9, 0.24, 0.55, C.white],
  strips = (k) => k.map((i) => [i / N, 0.42, ORANGE, 0.2, 0]);
const END = {
  margin: 5.9,
  bay: 1.95,
  ww: 1.35,
  pil: [
    [0, 0.5, ORANGE, 0.14, 0],
    [1, 0.5, ORANGE, 0.14, 0],
  ],
};
export default {
  id: 'long',
  name: 'Polytechnic long block',
  sure: true,
  p: [
    [-35.8, -19.7],
    [20.8, 47.4],
    [32.9, 37.3],
    [-23.6, -29.8],
  ],
  o: {
    floors: 3,
    fh: (3.4 * 4) / 3,
    c: CREAM,
    roof: C.bright,
    cap: BLUE,
    band: [BLUE, 0.4],
    margin: 0,
    bay: 3.24,
    ww: 1.75,
    sill: 2.1,
    wh: 1.65,
    ac: 0.04,
    ownRoof: true,
    bars: [LOW],
    fl: { 0: { sill: 1.4, bars: [SHADE] }, 1: { bars: [LOW, SHADE] } },
  },
  per: {
    0: { pil: strips([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]) },
    1: { ...END, fl: { 0: { blank: true, bars: [SHADE] }, 1: { bars: [LOW, SHADE] } } },
    3: { ...END, fl: { 0: { sill: 1.4, bars: [] }, 1: { bars: [[-0.4, 2.3, 0.42, C.white], SHADE] } } },
    2: {
      pil: strips([2, 7, 9, 11, 16, 18, 20, 25]),
      towers: HEADS.map((i) => ({ at: (i + 0.5) / N, w: 4, d: 1.15, from: 3.58, up: -0.3, c: CREAM, plain: true })),
    },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, h } = kit,
    W = kit.edge(2),
    { L, u, n, P } = W,
    D = kit.edge(1).L;
  // covered walk on the lane side: cream columns with brackets, broad brown-orange edge, cream rail with three bars, open at every fifth place (SEEN, campus video still, 31 December 2026)
  {
    const n2 = Math.floor((L - 4) / 3.3),
      st = (L - 4) / n2,
      O = 2.15,
      Q = (s, o, z) => [...P(s, o), z],
      EDGE = ['#cf9257', '#c98a4f', '#d2985f'],
      RAIL = '#e6dec8';
    B.box(...P(L / 2, 1.15), 3.15, u, L - 3.4, 2.3, 0.2, CREAM, true);
    for (let k = 0; k <= n2; k++) {
      const s = 2 + k * st;
      B.cyl(...P(s, O), -0.6, 0.19, 3.5, CREAM, 12);
      B.cyl(...P(s, O), 0, 0.25, 0.16, '#dccfae', 12);
      B.cyl(...P(s, O), 2.3, 0.23, 0.08, '#dccfae', 12);
      // brackets below the beam
      for (const e of [-1, 1])
        for (const o of [O - 0.17, O + 0.17])
          for (const f of [-1, 1])
            B.quad(
              Q(s + e * 0.17, o, 2.45),
              Q(s + e * 0.5, o, 2.85),
              Q(s + e * 0.5, o, 2.9),
              Q(s + e * 0.17, o, 2.9),
              [n[0] * f, n[1] * f, 0],
              CREAM,
            );
      if (k === n2) break;
      B.box(...P(s + st / 2, O), 2.86, u, st, 0.34, 0.3, CREAM, true);
      B.box(...P(s + st / 2, O + 0.16), 3.12, u, st, 0.24, 0.92, EDGE[k % 3], true);
      B.box(...P(s + st / 2, 1.2), 4.0, u, st, 2.3, 0.05, '#b8ab90', true);
      INSIDE.push([P(s - 0.18, O), P(s + 0.18, O)]);
      if (k % 5 === 2) continue;
      for (const h of [0.34, 0.66, 0.98]) B.box(...P(s + st / 2, O), h, u, st - 0.36, 0.045, 0.05, RAIL, true);
      B.box(...P(s + st / 2, O), 0, u, 0.055, 0.055, 1, RAIL);
      INSIDE.push([P(s, O), P(s + st, O)]);
    }
  }
  // floor of the covered walk: it follows the lane
  for (let k = 0, m = 26, t = (L - 3.6) / m; k < m; k++) {
    const s = 1.8 + k * t,
      F = '#b9b3a6';
    B.quad([...P(s, 0), 0.05], [...P(s + t, 0), 0.05], [...P(s + t, 2.3), 0.05], [...P(s, 2.3), 0.05], [0, 0, 1], F);
    B.quad([...P(s, 2.3), 0], [...P(s + t, 2.3), 0], [...P(s + t, 2.3), 0.05], [...P(s, 2.3), 0.05], [...n, 0], F);
  }
  // top floor of both ends: two orange strips, thin cream posts between them
  for (const i of [1, 3]) {
    const e = kit.edge(i),
      y = (2 * h) / 3 + 1.88;
    for (let k = 1; k < 6; k++) {
      const [w, d, c] = k % 2 ? [0.18, 0.1, '#f7f0de'] : [0.3, 0.14, ORANGE];
      B.box(...e.P((e.L * k) / 6, d / 2), y, e.u, w, d, h - 0.38 - y, c);
    }
  }
  // the three parts that stick out: they stand on the roof of the covered walk (details.js)
  for (const i of HEADS) {
    const m = ((i + 0.5) / N) * L;
    for (const s of [-2.15, 2.15]) B.box(...P(m + s, 0.8), 3.58, u, 0.6, 1.6, h - 4.4, ORANGE);
    B.box(...P(m, 0.95), h - 0.85, u, 5.2, 1.9, 1.7, BLUE, true);
    const z = 11.35,
      o = 1.19,
      A = (a, r) => [...P(m + Math.cos(a) * r, o), z + Math.sin(a) * r];
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 10,
        b = a + Math.PI / 10;
      B.quad(A(a, 1.1), A(b, 1.1), A(b, 1.32), A(a, 1.32), [...n, 0], ORANGE);
    }
    for (const s of [-1.21, 1.21])
      B.quad(
        [...P(m + s - 0.11, o), 9.7],
        [...P(m + s + 0.11, o), 9.7],
        [...P(m + s + 0.11, o), z],
        [...P(m + s - 0.11, o), z],
        [...n, 0],
        ORANGE,
      );
  }
  // the slabs and the blue band go round the corners
  for (const p of kit.p)
    for (const [y, H, d, c] of [
      [h - 0.4, 1.27, 0.29, BLUE],
      [(2 * h) / 3 + 0.58, 1.29, 0.39, C.white],
      [h / 3 + 0.58, 1.29, 0.39, C.white],
      [h / 3 + 3.93, 0.18, 0.52, C.white],
      [3.93, 0.18, 0.52, C.white],
    ])
      B.box(...p, y, u, 2 * d, 2 * d, H, c, true);
  // rain pipes
  for (const [i, f] of [
    [0, 3],
    [0, 9],
    [0, 15],
    [0, 21],
    [2, 3],
    [2, 8],
    [2, 17],
    [2, 24],
  ]) {
    const w = kit.edge(i),
      y = i ? 3.58 : 0;
    B.box(...w.P((w.L * f) / N + 0.5, 0.6), y, w.u, 0.11, 0.11, h - 0.4 - y, '#b9b8b0');
  }
  // low metal roof: fine stripes for the ribs, ridge cap, gutters
  const e = 0.42,
    lo = h + 0.94,
    hi = h + 2.05,
    Q = (s, o, z) => [...P(s, o), z],
    K = 60,
    S = (L + 2 * e) / K,
    w = D / 2 + e;
  for (const [a, g] of [
    [e, 1],
    [-D - e, -1],
  ])
    for (let k = 0; k < K; k++) {
      const s = -e + k * S;
      B.quad(
        Q(s, a, lo),
        Q(s + S, a, lo),
        Q(s + S, -D / 2, hi),
        Q(s, -D / 2, hi),
        [(n[0] * g * (hi - lo)) / w, (n[1] * g * (hi - lo)) / w, 0.99],
        k % 2 ? '#cdcbc3' : k % 8 ? '#dedcd4' : '#d5d2c8',
      );
    }
  B.box(...P(L / 2, -D / 2), hi - 0.04, u, L + 2 * e, 0.5, 0.09, '#cfcdc6');
  for (const o of [e, -D - e]) B.box(...P(L / 2, o), lo - 0.12, u, L + 2 * e, 0.16, 0.14, '#c9c9c4', true);
  for (const [s, g] of [
    [-0.3, -1],
    [L + 0.3, 1],
  ])
    B.quad(
      Q(s, e, lo - 0.05),
      Q(s, -D - e, lo - 0.05),
      Q(s, -D / 2, hi - 0.02),
      Q(s, -D / 2, hi - 0.02),
      [u[0] * g, u[1] * g, 0],
      '#d9d7cf',
    );
}
