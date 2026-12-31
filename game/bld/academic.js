// Academic Building: Applied Science, E&TC and Computer
// SEEN on the photo from the Architecture roof (Jan 2023): 6 rows of windows on the south end, recessed between white slabs, a thick orange-yellow frame
// at the corners and the top that gets thinner near the ground, one blue panel in the top band.
// SEEN on the 360 photo from the green ground (Nov 2022): department names on the slabs of the west end, blue round tower with bands of dark glass and a thin
// ring above the top window, plain white wall and roof edge north of the frame, blue porch in the yard between the middle wings, as high as three floors.
// SEEN on Google Earth (14 Nov 2026): solar rows on every roof with a path down the middle, two D-shaped towers (none at the porch), a head room on the north one, a round white tank in the east,
// a square shaft in the corner of the north-east yard, a light grey sheet on the roof between the two southern wings.
// GUESS: the north wall repeats the south wall, the east side is plain, the porch is open at the ground, the shaft starts at the ground and ends just above the roof, the sheet lies 0.3 m high.
import { INSIDE } from '../campus.js';
import { C, Batch } from '../build.js';
import { back } from './academic_back.js';
const FH = 3.4,
  Y = C.yellow,
  BLUE = '#215a94',
  W = '#ebe4d0',
  PALE = '#f1ebda',
  TOP = 5 * FH + 2.4,
  RING = 5 * FH + 2.45;
// a front wall: white slabs between the rows of windows, but not at the ground and not below the top band
const front = { ww: 1.35, margin: 1.3, ac: 0.02, bars: [[2.45, 1.4, 0.6, PALE]], fl: { 0: { bars: null }, 5: { bars: null } } };
const east = { ...front, ww: 1.5, bay: 2.6, margin: 1, bars: [[2.45, 1.25, 0.45, PALE]] },
  side = { bars: [[2.42, 0.12, 0.2, PALE]] },
  bare = { blank: true };
export default {
  id: 'academic',
  name: 'Academic Building',
  sure: true,
  p: [
    [68.3, 32.7],
    [95.8, 29],
    [94.2, 17.4],
    [84.6, 18.7],
    [84, 14.3],
    [93.9, 12.9],
    [91.5, -4],
    [80.6, -2.5],
    [80.2, -5.6],
    [91.5, -7.1],
    [89.6, -20.5],
    [81.2, -19.4],
    [80.8, -21.9],
    [78.2, -21.5],
    [77.8, -24.1],
    [86.5, -25.3],
    [84.4, -41],
    [78.6, -40.2],
    [78, -44.7],
    [85, -45.7],
    [83.4, -57],
    [56.8, -53.3],
    [58.1, -43.8],
    [67.3, -45],
    [68.9, -33.5],
    [60.1, -32.3],
    [62.3, -16],
    [67.1, -16.7],
    [68.5, -6.4],
    [62.5, -5.5],
    [64.8, 11.4],
    [74.8, 10],
    [76.1, 19.5],
    [66.7, 20.8],
  ],
  o: { floors: 6, fh: FH, c: W, bay: 2.9, ww: 1.6, wh: 1.3, sill: 1.05, ownRoof: true },
  per: {
    0: { ...front, bay: 2.4 },
    20: { ...front, bay: 2.4 },
    21: { ...front, bay: 1.8, ww: 1.1, margin: 1.1 },
    25: { ...front, bay: 2.3, margin: 1 },
    29: { ...front, bay: 2.4, margin: 1 },
    33: { ...front, bay: 2.3, margin: 1.1 },
    1: east,
    5: east,
    9: east,
    15: east,
    19: east,
    22: side,
    24: side,
    26: side,
    28: side,
    30: side,
    32: side,
    23: bare,
    31: bare,
    3: bare,
    7: bare,
  },
};
export function more(kit) {
  back(kit);
  const { B, G, h } = kit;
  // strip of the frame on wall i from s to t. e, f: 1 = it goes round the corner at that end. Deep above, thinner near the ground
  const strip = (i, s, t, e = 0, f = 0, c = Y) => {
    const { u, n, P } = kit.edge(i),
      D = 0.74,
      d = 0.44,
      q = (a, b, g, k, m) => B.quad(a, b, g, k, m, c),
      at = (o, z) => [
        [...P(s - e * o, o), z],
        [...P(t + f * o, o), z],
      ];
    const [a, b] = at(d, 0),
      [a1, b1] = at(d, 5.5),
      [a2, b2] = at(D, 6.3),
      [a3, b3] = at(D, TOP),
      N = [...n, 0],
      w = (x, s) => [...P(s, 0), x];
    q(a, b, b1, a1, N);
    q(a1, b1, b2, a2, [n[0] * 0.92, n[1] * 0.92, -0.39]);
    q(a2, b2, b3, a3, N);
    if (!e) {
      const m = [-u[0], -u[1], 0];
      q(w(0, s), a, a1, w(5.5, s), m);
      q(w(5.5, s), a1, a2, w(6.3, s), m);
      q(w(6.3, s), a2, a3, w(TOP, s), m);
    }
    if (!f) {
      const m = [u[0], u[1], 0];
      q(w(0, t), b, b1, w(5.5, t), m);
      q(w(5.5, t), b1, b2, w(6.3, t), m);
      q(w(6.3, t), b2, b3, w(TOP, t), m);
    }
  };
  const slab = (i, s, t, z, k, d, c) => {
      const { u, P } = kit.edge(i);
      B.box(...P((s + t) / 2, d / 2), z, u, t - s, d, k, c, true);
    },
    band = (i, s, t, c = Y, d = 0.74) => slab(i, s, t, TOP, h + 0.93 - TOP, d, c),
    post = (i, s) => slab(i, s - 0.27, s + 0.27, FH + 0.05, TOP - FH - 0.05, 0.5, PALE);
  // the two long ends: frame, blue panel, frame
  for (const i of [20, 0]) {
    const L = kit.edge(i).L,
      st = (L - 2.6) / 10,
      a = 1.3 + 4 * st,
      b = 1.3 + 6 * st;
    strip(i, 0, 1.05, 1, 0);
    strip(i, a - 0.5, a + 0.5);
    strip(i, b - 0.5, b + 0.5);
    strip(i, L - 1.05, L, 0, 1);
    band(i, -0.74, a + 0.5);
    band(i, a + 0.5, b - 0.5, BLUE, 0.66);
    band(i, b - 0.5, L + 0.74);
    post(i, 1.3 + 2 * st);
    post(i, 1.3 + 8 * st);
  }
  strip(19, 0, 1, 1, 0);
  band(19, 0, 1);
  strip(1, kit.edge(1).L - 1, kit.edge(1).L, 0, 1);
  band(1, kit.edge(1).L - 1, kit.edge(1).L);
  // the ends towards the road. s runs from north to south
  for (const [i, s, t, e, f] of [
    [21, 0, 9.59, 0, 1],
    [25, 5.35, 16.45, 0, 0],
    [29, 0, 11.5, 0, 0],
    [33, 0, 12.01, 1, 0],
  ]) {
    strip(i, s, s + 0.95, e, 0);
    strip(i, t - 0.95, t, 0, f);
    band(i, s, t);
    post(i, (s + t) / 2);
  }
  // department names, one on each slab
  const pad = (t) => t.padStart(((34 + t.length) / 2) | 0).padEnd(34);
  kit.hang(
    21,
    0.49,
    3 * FH + 2.97,
    0.64,
    kit.words(
      7,
      3 * FH,
      '#20242a',
      pad('DEPT. OF APPL. SCI & HUMANITIES'),
      pad('DEPT. OF E & TC ENGG.'),
      pad('DEPT. OF COMPUTER ENGG.'),
    ),
  );
  kit.hang(29, 0.5, 4.75, 2.55, kit.words(1, 0.55, '#ffffff', '6'));
  // stair towers: half round towards the road, straight sides back to the wall
  for (const [i, m, r] of [
    [23, 6.15, 3.2],
    [31, 4.8, 3],
  ]) {
    const { P } = kit.edge(i),
      K = 10,
      l = 4.2,
      ring = (o) =>
        [
          [m - r - o, 0],
          ...Array.from({ length: K + 1 }, (_, k) => {
            const a = (Math.PI * k) / K;
            return [m - Math.cos(a) * (r + o), l + Math.sin(a) * (r + o)];
          }),
          [m + r + o, 0],
        ].map((q) => P(...q)),
      p = ring(0),
      g = ring(0.05),
      T = h + 0.9;
    p.forEach((a, k) => {
      const b = p[k + 1];
      if (!b) return;
      INSIDE.push([a, b]);
      /* you cannot walk in */ const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = [(b[1] - a[1]) / w, (a[0] - b[0]) / w, 0],
        v = ring(0.35);
      B.quad([...a, 0], [...b, 0], [...b, T], [...a, T], n, BLUE);
      B.quad([...v[k], RING], [...v[k + 1], RING], [...v[k + 1], RING + 0.15], [...v[k], RING + 0.15], n, BLUE);
      B.quad([...a, RING + 0.15], [...b, RING + 0.15], [...v[k + 1], RING + 0.15], [...v[k], RING + 0.15], [0, 0, 1], BLUE);
      B.quad([...a, RING], [...b, RING], [...v[k + 1], RING], [...v[k], RING], [0, 0, -1], BLUE);
      G.kind = 5;
      for (let f = 0; f < 6; f++) {
        const z = f * FH + 0.85;
        (f * 5 + k * 3) % 7 ? 0 : (G.on = 1);
        G.quad([...g[k], z], [...g[k + 1], z], [...g[k + 1], z + 1.4], [...g[k], z + 1.4], n, '#dfe2e0');
        G.on = 0;
      }
      G.kind = 0;
    });
    B.flat(p, T, C.roof);
    if (i === 31) {
      const { u } = kit.edge(i);
      B.box(...P(m, 2.6), T, u, 4.4, 4.4, 2.5, PALE);
      B.box(...P(m, 2.6), T + 2.5, u, 4.9, 4.9, 0.16, C.cream, true);
    }
  }
  // tall blue porch in front of the yard between the middle wings; you can walk below it
  {
    const { L, u, P } = kit.edge(27);
    B.box(...P(L / 2, 4.7), 3.3, u, L - 0.5, 2.6, 6.7, BLUE, true);
    for (const s of [0.9, L - 0.9]) {
      B.box(...P(s, 4.7), 0, u, 1.1, 1.4, 3.3, BLUE);
      INSIDE.push([P(s, 4.3), P(s, 5.1)]);
    }
    B.box(...P(L / 2, 4.3), 10, u, L - 0.1, 4, 0.14, '#8f979b', true);
  }
  // the roofs. a = metres east, b = metres north of the south-west corner, along the walls
  const o = kit.p[21],
    u = [0.9905, -0.1378],
    R = (a, b) => [o[0] + u[0] * a - u[1] * b, o[1] + u[1] * a + u[0] * b],
    S = new Batch();
  const row = (a, c, b, d, z = h) => {
    const lo = z + 0.75,
      hi = z + 1.6,
      at = (x, y, e = 0) => [...R(x, y), lo + ((hi - lo) * (y - b)) / (d - b) + e],
      m = [-0.03, -0.2, 0.98],
      k = Math.round((c - a) / 1.05),
      line = (x, X, y, Y) => B.quad(at(x, y, 0.035), at(X, y, 0.035), at(X, Y, 0.035), at(x, Y, 0.035), m, '#9aa2ab');
    S.quad(at(a, b), at(c, b), at(c, d), at(a, d), m, '#1f2c44');
    B.quad(at(a, b, -0.05), at(c, b, -0.05), at(c, d, -0.05), at(a, d, -0.05), [0, 0.2, -0.98], '#8d9194');
    for (let j = 0; j <= k; j++) {
      const x = a + ((c - a) * j) / k;
      line(x - 0.03, x + 0.03, b, d);
    }
    for (const y of [b + (d - b) / 3, b + ((d - b) * 2) / 3]) line(a, c, y - 0.03, y + 0.03);
    for (const x of [a + 0.4, (a + c) / 2, c - 0.4]) B.box(...R(x, d - 0.15), z, u, 0.08, 0.08, 1.5, C.frame);
  };
  for (const q of [
    [0.9, 12.5, 0.7, 4.5],
    [0.9, 12.5, 5.2, 9],
    [13.6, 26, 0.7, 4.5],
    [13.6, 26, 6, 9.9],
    [10.2, 12.5, 16.6, 20.2],
    [1.3, 12.5, 22.2, 26.2],
    [1.3, 12.5, 27.4, 31.4],
    [1.3, 12.5, 32.7, 36.7],
    [13.6, 24.7, 16.9, 20.9],
    [13.6, 24.7, 22.1, 26.1],
    [13.6, 24.7, 27.2, 31],
    [6, 11.6, 38.5, 42.4],
    [6, 11.6, 43.7, 47.4],
    [13, 15.8, 38.6, 42],
    [13, 15.8, 45, 48],
    [0, 12.4, 49.1, 53.1],
    [0, 12.4, 54.5, 58.5],
    [0, 12.4, 60, 64],
    [13.6, 26.6, 54.5, 58.5],
    [13.6, 26.6, 59.9, 63.9],
    [13.6, 26.6, 65.4, 69.4],
    [0.5, 12.4, 75.8, 79.8],
    [0.5, 12.4, 81.6, 85.6],
    [13.6, 26.3, 76.2, 80],
    [13.6, 26.3, 81.6, 85.6],
  ])
    row(...q);
  row(4.2, 8.9, 12.7, 17.4, h + 0.5);
  // its own place in the scene is the middle of the building: the ground height there is used for the whole mesh
  const sun = S.mesh(kit.mats.solar, false);
  sun.geometry.translate(-80, 0, -12);
  sun.position.set(80, 0, 12);
  kit.add(sun);
  B.cyl(...R(25.2, 40.6), h, 1.15, 1.7, '#eceae4', 14);
  B.cyl(...R(21, 46.6), h, 0.8, 1.3, '#eceae4', 12);
  // the shaft in the corner of the north-east yard, dark on top with a pale rim
  B.box(...R(18.9, 72), 0, u, 2.7, 2.7, h + 1, PALE);
  B.box(...R(18.9, 72), h + 1, u, 2, 2, 0.04, '#55565a');
  INSIDE.push([R(20.25, 70.65), R(20.25, 73.35)], [R(20.25, 73.35), R(17.55, 73.35)]);
  // light grey sheet on the roof between the two southern wings
  B.box(...R(17.1, 13.7), h, u, 4.8, 3.9, 0.3, '#c3c9cb');
}
