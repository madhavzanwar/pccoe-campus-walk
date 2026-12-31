// Station road from Gate 3 to the roundabout and round it, and the first part of Agrasen Maharaj Marg
// SEEN (Street View, Feb 2025, from the crossing): paved ground full of scooters; Crown Burgers in a low black front with a black board, yellow bars at the foot and a yellow gate; the corner building with a turquoise
//  ground floor, dark steps with steel rails, white medical board, green Medical light; black posts with red rings, red strip at the kerb, zebra crossing, grass island with a pale kerb and a yellow signal post
//  with a solar panel; round island with a black and yellow wall, long-leaved plants and an iron globe; divider; two hoardings south-east of it; brown flats of 4 floors with a blue board;
//  south side: yellow tiles, blue and brown tin sheds.
// SEEN (Street View, Nov 2024, from the Marg): the corner building P-Square: raised ground floor with a turquoise strip, painted cup and glasses, orange blinds, five dark steps, boards of Cafe CAD Corner and the medical
//  shop, clinic board on a frame, red P, two dark grey floors with a light yellow edge, roof room under a slanted sheet, slatted gates at the side. Google Maps 2026: still there, with Crown Burgers.
// GUESS: the backs, exact widths, plants in the divider, the wall in front of the flats, windows of the flats. The restaurant at the lane and the food places along the Marg are in south_east.js.
import { ccw, inside } from '../build.js';

export const AREA = [
  [44, -212],
  [52, -206],
  [70, -207],
  [80, -203],
  [92, -194],
  [106, -212],
  [160, -172],
  [190, -190],
  [140, -270],
  [60, -290],
  [40, -240],
];

// Big old trees on the paved ground, for trees[6] in trees.js: x, y, size, direction to the road. SEEN (Street View, Nov 2024 and Feb 2025): big trees here. GUESS: the exact places
export const BIG = [
  [60.5, -218.9, 1.15, -1.6],
  [67, -218.6, 1.05, -2],
  [77.9, -217.6, 1.1, -2.3],
  [92.4, -215.2, 1.2, -0.85],
  [79.4, -225.2, 1.05, -2.3],
];
export function build(kit) {
  const { B, sign, solids, rnd, around } = kit,
    pick = (l) => l[(rnd() * l.length) | 0],
    // flat things on the asphalt. The asphalt is drawn in front of what lies on it, so they need the material of the painted lines
    R = new B.constructor(),
    UP = [0, 0, 1],
    BLACK = '#26262a',
    YELLOW = '#d9a520',
    LEAF = ['#4f7a2e', '#5f8c35', '#6f9a3f', '#416a2a', '#7da048'];

  // ---- lines on the map
  // a softly rounded line, cut in pieces of about `step` metres: [x, y, normal to the left]
  const run = (q, step, round = 2) => {
    for (let k = 0; k < round; k++)
      q = q.flatMap((p, i) => {
        const r = q[i + 1];
        if (!r) return [p];
        const cut = (t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
        return i ? [cut(0.25), cut(0.75)] : [p, cut(0.75)];
      });
    const at = [0];
    q.forEach((p, i) => i && at.push(at[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1])));
    const all = at.at(-1),
      n = Math.round(all / step),
      place = (s) => {
        let i = 1;
        while (i < q.length - 1 && at[i] < s) i++;
        const t = (s - at[i - 1]) / (at[i] - at[i - 1] || 1);
        return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t];
      };
    return Array.from({ length: n + 1 }, (_, i) => {
      const s = (all * i) / n,
        a = place(Math.max(0, s - 0.6)),
        b = place(Math.min(all, s + 0.6)),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [...place(s), -(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    });
  };
  const off = (p, d, h) => [p[0] + p[2] * d, p[1] + p[3] * d, h],
    spot = (p, d) => off(p, d).slice(0, 2),
    tone = (c, i) => (typeof c === 'function' ? c(i) : c);
  // a lying strip between two offsets of a line
  const strip = (l, a, b, h, c, to = B) =>
    l.slice(1).forEach((q, i) => {
      const col = tone(c, i);
      if (col) to.quad(off(l[i], a, h), off(q, a, h), off(q, b, h), off(l[i], b, h), UP, col);
    });
  // a standing face on a line. side 1 = looks to the left
  const face = (l, d, h, k, side, c) =>
    l.slice(1).forEach((q, i) => {
      const p = l[i];
      B.quad(off(p, d, h), off(q, d, h), off(q, d, k), off(p, d, k), [p[2] * side, p[3] * side, 0], tone(c, i));
    });
  // no trees on this line. 1 = "inside", so nobody takes it for a street
  const keepFree = (q, kind = 'path') => around.r.push([kind, '', 1, q]);

  // ---- footpaths. The line is the edge of the road. side 1 = the path lies left of it
  const footpath = (q, s, w, tones, { red, tactile = '#c0a05c' } = {}) => {
    const l = run(q, 2),
      kerb = (i) => (i % 2 ? '#a3a19a' : '#8f8d86');
    face(l, 0, 0, 0.17, -s, kerb);
    strip(l, 0, s * 0.17, 0.17, kerb);
    for (let k = 0, n = Math.ceil((w - 0.17) / 1.4); k < n; k++)
      strip(l, s * (0.17 + ((w - 0.17) * k) / n), s * (0.17 + ((w - 0.17) * (k + 1)) / n), 0.15, () => pick(tones));
    face(l, s * w, 0, 0.15, s, '#8d877b');
    // old concrete under the edge of the asphalt: the roads of the open map leave holes there
    strip(l, 0, -s * 3.2, 0.005, '#6f6b65');
    strip(l, s * w * 0.55, s * (w * 0.55 + 0.32), 0.158, tactile);
    if (red) strip(l, -s * 0.34, -s * 1.4, 0.1, () => (rnd() < 0.1 ? null : pick(['#9c6a64', '#a06f69', '#936a62'])), R);
    // dust in the gutter
    strip(l, 0, -s * 0.2, 0.1, () => (rnd() < 0.7 ? pick(['#857a69', '#7d7364', '#8f836f']) : null), R);
    keepFree(l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map((p) => spot(p, s * w * 0.5)));
    return l;
  };
  const GREY = ['#a9a59d', '#a39f96', '#b0aca3', '#9c988f'],
    SAND = ['#c2ab7a', '#b9a273', '#c9b384', '#b39d70'];
  const north = footpath(
    [
      [52.3, -217.4],
      [57, -219.9],
      [65.5, -221.9],
      [68.5, -223.8],
      [81.3, -235.4],
      [83.2, -227.4],
      [93.9, -216.2],
      [146.3, -169.9],
    ],
    1,
    3.6,
    GREY,
    { red: true },
  );
  footpath(
    [
      [50.4, -229.7],
      [50.9, -238.4],
      [66.2, -249],
      [66, -255],
      [63, -265.8],
      [54.5, -278.5],
    ],
    -1,
    3,
    SAND,
    { red: true, tactile: '#d3b04c' },
  );
  footpath(
    [
      [124.5, -283.1],
      [105.5, -267.8],
      [105.6, -256],
      [103.2, -246.3],
      [104.4, -241.2],
      [111.1, -232.9],
      [148.5, -200.8],
    ],
    -1,
    2.6,
    GREY,
  );
  footpath(
    [
      [78.5, -291.6],
      [90.4, -276.4],
      [94.6, -273.4],
      [98.4, -276.4],
      [117, -291.2],
    ],
    -1,
    2.6,
    GREY,
  );

  // ---- paved ground between the footpath and the shops
  const PLAZA = [
    [60, -217.4],
    [69, -212.5],
    [75.4, -217],
    [78.5, -210.5],
    [89.5, -216.8],
    [94.3, -206.5],
    [99, -210],
    [85.2, -223.8],
    [81.8, -232.6],
    [66.6, -219.9],
    [60, -218],
  ];
  for (let x = 52; x < 102; x += 1.25)
    for (let y = -232; y < -205; y += 1.25)
      if (inside(x + 0.6, y + 0.6, PLAZA))
        B.quad([x, y, 0.13], [x + 1.25, y, 0.13], [x + 1.25, y + 1.25, 0.13], [x, y + 1.25, 0.13], UP, pick(GREY));
  keepFree([
    [54, -216],
    [66, -219.5],
    [80, -226],
    [92, -214],
  ]);
  keepFree([
    [70, -217],
    [80, -222],
    [84, -216],
  ]);
  keepFree(
    [
      [82, -224],
      [87, -219],
    ],
    'living_street',
  );

  // ---- posts, lamps, signs on posts
  const post = (x, y, h, r, H, c, seg = 6) => B.cyl(x, y, h, r, H, c, seg, r, false);
  const bollard = (x, y) => {
    B.cyl(x, y, 0.1, 0.085, 0.75, BLACK, 6, 0.075);
    for (const h of [0.5, 0.68]) post(x, y, h, 0.092, 0.08, '#a5322c');
  };
  north.forEach((p, i) => {
    const [x, y] = spot(p, 0.45);
    if ((x > 71 && x < 99) || (x < 58 && i % 2)) bollard(x, y);
  });
  for (let k = 0; k < 4; k++) bollard(96.6 + k * 1.8, -276.6 - k * 1.4);
  // yellow signal post with a small solar panel
  const signal = (x, y) => {
    B.box(x, y, 0, [1, 0], 0.5, 0.5, 0.45, '#c9c4b6');
    post(x, y, 0.45, 0.09, 4, '#d99a1e', 8);
    B.box(x, y, 3.35, [0.7, 0.7], 0.34, 0.3, 0.62, '#d99a1e', true);
    for (const [f, d, c] of [
      [1, 0, '#27364a'],
      [-1, 0.02, '#c9ccca'],
    ])
      B.quad(
        [x - 0.5, y - 0.4, 4.4 - d],
        [x + 0.5, y - 0.4, 4.4 - d],
        [x + 0.5, y + 0.4, 4.7 - d],
        [x - 0.5, y + 0.4, 4.7 - d],
        [0, -0.35 * f, 0.94 * f],
        c,
      );
  };
  // a board on two posts. u = left to right for the reader
  const board = (x, y, h, u, w, H, o, c = '#6d7276') =>
    kit.level([x, y], () => {
      const n = [u[1], -u[0]];
      for (const s of [-w * 0.4, w * 0.4]) post(x + u[0] * s, y + u[1] * s, -0.4, 0.05, h + H + 0.4, c, 5);
      B.box(x, y, h, u, w, 0.08, H, c, true);
      sign(x + n[0] * 0.07, y + n[1] * 0.07, h, u, w, H, o);
    });

  // ---- plants: long leaves that bend outwards
  const tuft = (x, y, h, n, c = pick(LEAF), from = 0) => {
    const a0 = rnd() * 6.28;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k * 6.28) / n + rnd() * 0.5,
        r = h * (0.35 + rnd() * 0.45),
        w = 0.05 + h * 0.07,
        X = Math.cos(a),
        Y = Math.sin(a),
        P = (d, s, z) => [x + X * d - Y * s, y + Y * d + X * s, from + z];
      for (const f of [1, -1])
        B.quad(P(0, -w, 0), P(0, w, 0), P(r, w * 0.5, h), P(r, -w * 0.5, h), [-X * f * 0.5, -Y * f * 0.5, f * 0.85], c);
    }
  };

  // ---- the island of the roundabout
  {
    const [cx, cy, R, N] = [85.8, -256.4, 5.7, 28],
      P = (i, r, h) => [cx + Math.cos((i / N) * 6.2832) * r, cy + Math.sin((i / N) * 6.2832) * r, h];
    for (let i = 0; i < N; i++) {
      const c = i % 2 ? BLACK : YELLOW,
        a = ((i + 0.5) / N) * 6.2832,
        ring = (r, h, q, k, col) => B.quad(P(i, r, h), P(i + 1, r, h), P(i + 1, q, k), P(i, q, k), UP, col);
      ring(R + 0.5, 0.06, R, 0.09, '#9b978d');
      B.quad(P(i, R, 0), P(i + 1, R, 0), P(i + 1, R, 0.72), P(i, R, 0.72), [Math.cos(a), Math.sin(a), 0], c);
      ring(R, 0.72, R - 0.28, 0.72, c);
      ring(R - 0.28, 0.6, 0, 0.75, '#5b4a33');
      solids.push([P(i, R).slice(0, 2), P(i + 1, R).slice(0, 2)]);
    }
    for (let k = 0; k < 90; k++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * (R - 0.6);
      tuft(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.55 + rnd() * 0.5 + (1 - r / R) * 0.5, 5, pick(LEAF), 0.62);
    }
    // iron globe on a round foot
    B.cyl(cx, cy, 0.6, 0.6, 1, '#8f8a80', 10, 0.45);
    post(cx, cy, 1.6, 0.07, 0.5, '#4b3a33');
    const at = (a, b) => [cx + Math.cos(a) * Math.cos(b) * 0.95, cy + Math.sin(a) * Math.cos(b) * 0.95, 3 + Math.sin(b) * 0.95];
    const rod = (a, b) => {
      const w = 0.03;
      for (const f of [1, -1])
        B.quad(
          [a[0], a[1], a[2] - w],
          [b[0], b[1], b[2] - w],
          [b[0], b[1], b[2] + w],
          [a[0], a[1], a[2] + w],
          [f, 0.2, 0],
          '#4b3a33',
        );
      B.quad(
        [a[0] - w, a[1] - w, a[2]],
        [b[0] - w, b[1] - w, b[2]],
        [b[0] + w, b[1] + w, b[2]],
        [a[0] + w, a[1] + w, a[2]],
        UP,
        '#5a463c',
      );
    };
    for (let k = 0; k < 6; k++) for (let i = 0; i < 10; i++) rod(at(k * 1.0472, -1.5 + i * 0.3), at(k * 1.0472, -1.2 + i * 0.3));
    for (const b of [-0.8, 0, 0.8]) for (let i = 0; i < 12; i++) rod(at(i * 0.5236, b), at((i + 1) * 0.5236, b));
    keepFree(
      [
        [84.8, -256.4],
        [86.8, -256.4],
      ],
      'primary',
    );
  }

  // ---- small islands with grass between the lanes
  const islet = (q) => {
    const p = ccw(q);
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        n = Math.max(1, Math.round(L / 1.1));
      for (let k = 0; k < n; k++)
        B.box(
          a[0] + (u[0] * L * (k + 0.5)) / n,
          a[1] + (u[1] * L * (k + 0.5)) / n,
          0,
          u,
          L / n,
          0.2,
          0.26,
          k % 2 ? '#a79d8a' : '#b8ae9a',
        );
    });
    R.flat(p, 0.2, '#7d7446');
    const xs = p.map((a) => a[0]),
      ys = p.map((a) => a[1]),
      some = (l) => Math.min(...l) + rnd() * (Math.max(...l) - Math.min(...l));
    for (let k = 0; k < 48; k++) {
      const x = some(xs),
        y = some(ys);
      if (inside(x, y, p)) tuft(x, y, 0.16 + rnd() * 0.22, 4, pick(['#6f7f38', '#7f8a45', '#8d8a4c', '#5d7a33']), 0.19);
    }
  };
  islet([
    [62.6, -235],
    [64, -233.6],
    [73.4, -242],
    [71.6, -244.2],
  ]);
  signal(68.6, -238.6);
  signal(97.6, -278.6);

  // ---- zebra crossings: worn bars, side by side from (x,y) in the direction n
  const zebra = (x, y, n, count, l) => {
    const u = [n[1], -n[0]];
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++) {
        const P = (a, b) => [
          x + n[0] * (i * 0.95 + b) + u[0] * (a - l / 2),
          y + n[1] * (i * 0.95 + b) + u[1] * (a - l / 2),
          0.085,
        ];
        if (rnd() > 0.06)
          R.quad(
            P((l * k) / 3, 0),
            P((l * (k + 1)) / 3, 0),
            P((l * (k + 1)) / 3, 0.48),
            P((l * k) / 3, 0.48),
            UP,
            pick(['#b9b3a8', '#aca69b', '#c4beb3']),
          );
      }
  };
  zebra(75.5, -232, [-0.676, -0.736], 8, 4.6);
  zebra(95.2, -217.4, [0.662, -0.749], 9, 3.6);
  zebra(105.3, -226.3, [0.662, -0.749], 8, 3.6);

  // ---- divider of the Marg
  {
    const l = run(
        [
          [103.5, -223.8],
          [157, -176.8],
        ],
        1.5,
        0,
      ),
      c = (i) => (i % 2 ? '#5b554c' : '#a8893f');
    for (const s of [1, -1]) {
      face(l, s * 0.75, 0, 0.32, s, c);
      strip(l, s * 0.75, s * 0.57, 0.32, c);
    }
    strip(l, 0.57, -0.57, 0.27, () => pick(['#6a573d', '#75623f', '#6c6a3a']), R);
    B.cyl(...spot(l[0], 0), 0, 0.75, 0.32, '#c9a23a', 10);
    l.forEach((p, i) => {
      if (i < 2 || rnd() < 0.55) return;
      tuft(...spot(p, (rnd() - 0.5) * 0.4), 0.3 + rnd() * 0.4, 5, pick(LEAF), 0.25);
    });
    solids.push([spot(l[0], 0), spot(l.at(-1), 0)]);
    signal(...spot(l[1], 0));
  }

  // ---- shops: rooms behind the holes in the front wall of a house. gap = [from, to, floor, top]
  const GOODS = ['#b5432f', '#d9b13b', '#3f6f9c', '#e3ddcf', '#4f7d4a', '#8b4a6b', '#d77a2c', '#7aa3b8'];
  const room = (E, [s, t, h, k], { deep = 2.8, wall = '#8a8171', goods = GOODS, counter = '#7a5a3a' } = {}) => {
    const { P, u, n } = E,
      p = (x, d, z) => [...P(x, -d), z],
      nn = [n[0], n[1], 0];
    B.quad(p(s, 0, h), p(t, 0, h), p(t, deep, h), p(s, deep, h), UP, '#8e877a');
    B.quad(p(s, 0, k), p(t, 0, k), p(t, deep, k), p(s, deep, k), [0, 0, -1], '#5f594e');
    B.quad(p(s, deep, h), p(t, deep, h), p(t, deep, k), p(s, deep, k), nn, wall);
    B.quad(p(s, 0, h), p(s, deep, h), p(s, deep, k), p(s, 0, k), [u[0], u[1], 0], wall);
    B.quad(p(t, 0, h), p(t, deep, h), p(t, deep, k), p(t, 0, k), [-u[0], -u[1], 0], wall);
    for (let z = h + 0.9; z < k - 0.4; z += 0.48) {
      B.quad(p(s, deep - 0.3, z - 0.04), p(t, deep - 0.3, z - 0.04), p(t, deep - 0.3, z), p(s, deep - 0.3, z), nn, '#4a4034');
      for (let x = s + 0.08; x < t - 0.25; ) {
        const w = 0.14 + rnd() * 0.24,
          H = z + 0.2 + rnd() * 0.16;
        B.quad(p(x, deep - 0.28, z), p(x + w, deep - 0.28, z), p(x + w, deep - 0.28, H), p(x, deep - 0.28, H), nn, pick(goods));
        x += w + 0.04;
      }
    }
    kit.shop(P(s), P(t), h, k);
    if (!counter) return;
    B.box(...P((s + t) / 2 - 0.35, -0.55), h, u, t - s - 0.9, 0.55, 0.92, counter);
    for (let x = s + 0.35; x < t - 1.1; x += 0.34) B.cyl(...P(x, -0.55), h + 0.92, 0.1, 0.24, pick(goods), 6);
  };
  const nameBoard = (E, s, t, h, H, o, d = 0.12) => {
    B.box(...E.P((s + t) / 2, d / 2), h, E.u, t - s, d, H, '#5c5a55', true);
    sign(...E.P((s + t) / 2, d + 0.015), h, E.u, t - s, H, o);
  };
  const tank = (x, y, h, c = '#1d1f22') => {
    B.cyl(x, y, h, 0.6, 1, c, 10, 0.6, false);
    B.cyl(x, y, h + 1, 0.6, 0.2, c, 10, 0.25);
  };
  // these houses are not on the open map. In the list they are solid, no tree grows in them and the camera stays outside
  const own = (a, b, d) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(-(b[1] - a[1]) / L) * d, ((b[0] - a[0]) / L) * d],
      p = [a, b, [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]];
    around.b.push([...p, 1]);
    return p;
  };

  // ---- Crown Burgers: one low black room, open to the front, behind yellow bars. Street View (Feb 2025) shows it left of the corner building, with a gap between them
  const BLK = '#1d1e20';
  {
    const h = kit.house(
        own([70.4, -213.1], [75.2, -217.5], 3.6),
        { floors: 1, fh: 3, c: BLK, cap: BLK, roof: '#2b2c2e', at: [71.6, -217.4], blank: true },
        { 0: { gap: [[0.3, 6.2, 0.12, 2.35]], bars: [] } },
      ),
      E = h.edge(0),
      u = E.u;
    h.level(() => {
      room(E, [0.3, 6.2, 0.12, 2.35], {
        deep: 2.8,
        wall: '#4a3a30',
        goods: ['#e3ddcf', '#b5432f', '#d9b13b', '#5b3d2a'],
        counter: '#3a2c24',
      });
      // flat dark roof on thin posts
      B.box(...E.P(3.25, 0.9), 2.62, u, 6.9, 2, 0.12, BLK, true);
      for (const s of [0, 2.2, 4.3, 6.5]) post(...E.P(s, 1.8), -0.3, 0.04, 2.95, BLK, 5);
      B.box(...E.P(3.25, 1.86), 2.3, u, 6.7, 0.08, 0.75, BLK, true);
      sign(...E.P(3.25, 1.91), 2.36, u, 5.2, 0.6, { bg: BLK, ink: '#f2f0ea', lines: ["SK'S CROWN BURGERS"] });
      // black bars above, yellow and black boards at the foot, yellow gate in the middle
      for (let k = 0; k <= 26; k++) {
        const s = k * 0.25,
          gate = s > 2.3 && s < 4.2;
        if (gate) B.box(...E.P(s, 1.8), 0.1, u, 0.05, 0.05, 1.3, '#dcae1c');
        else {
          B.box(...E.P(s, 1.8), -0.2, u, 0.16, 0.05, 1.1, k % 2 ? BLK : '#dcae1c');
          if (k % 2) B.box(...E.P(s, 1.8), 0.9, u, 0.03, 0.03, 1.4, BLK);
        }
      }
      for (const [s, w, z, c] of [
        [1.15, 2.3, 0.9, BLK],
        [5.35, 2.3, 0.9, BLK],
        [3.25, 1.9, 1.36, '#dcae1c'],
        [3.25, 1.9, 0.2, '#dcae1c'],
      ])
        B.box(...E.P(s, 1.8), z, u, w, 0.06, 0.06, c, true);
    });
    solids.push([E.P(0, 1.8), E.P(6.5, 1.8)]);
  }

  // ---- the corner building P-Square: Cafe CAD Corner, medical shop, clinic
  // The open map has it square to north with one corner on the road. From above (2026) it is turned by about 25 degrees, so its shape in the shared list is corrected here.
  // It still stands about 5 m too far north-west: the Marg of the game is wider than the real one.
  const isCorner = (p) => Math.hypot(...[89, -212].map((v, k) => p.reduce((s, q) => s + q[k], 0) / p.length - v)) < 8;
  {
    const q = [
        [79.1, -212.3],
        [89.5, -217.2],
        [94.6, -206.3],
        [84.2, -201.5],
      ],
      old = around.b.find((b) => isCorner(b.slice(0, -1)));
    if (old) old.splice(0, old.length - 1, ...q);
    else around.b.push([...q, 3]);
    const TEAL = '#1f8a7c',
      DARK = '#54575c',
      FH = 4.2,
      UP0 = 4.4, // the two upper floors begin here, right of the door
      at = [80.8, -215.8],
      door = [2.1, 3.9, 1, 3.2],
      gates = [
        [1.4, 4, 0, 3.1],
        [4.6, 7.6, 0, 3.1],
      ],
      h = kit.house(
        q,
        { floors: 1, fh: FH, c: '#8d8f8e', cap: '#4b4d51', roof: '#8f8d86', at, blank: true },
        { 0: { gap: [door], bars: [] }, 1: { gap: gates, bars: [], c: DARK } },
      ),
      F = h.edge(0),
      E = h.edge(1),
      L = F.L,
      D = E.L,
      // s along the front, d behind it
      on = (s, d) => F.P(s, -d);
    // two dark grey floors above, with a light yellow edge
    const top = FH + 6.6;
    B.z0 = kit.G.z0 = FH;
    kit.house(
      [on(UP0, 0.5), on(L - 0.15, 0.5), on(L - 0.15, D - 0.15), on(UP0, D - 0.15)],
      {
        floors: 2,
        fh: 3.3,
        c: DARK,
        foot: DARK,
        cap: '#efe5a4',
        band: ['#efe5a4', 0.35],
        roof: '#a39e93',
        at,
        bay: 4.4,
        ww: 1.2,
        wh: 1.5,
        ac: 0,
      },
      { 2: { blank: true } },
    );
    B.z0 = kit.G.z0 = 0;
    h.level(() => {
      const pane = (s, t, z, k) => {
        // window with an orange-brown blind and a white cross bar
        B.quad(
          [...F.P(s, 0.03), z],
          [...F.P(t, 0.03), z],
          [...F.P(t, 0.03), k],
          [...F.P(s, 0.03), k],
          [F.n[0], F.n[1], 0],
          '#a8742c',
        );
        for (let x = z + 0.12; x < k; x += 0.16) B.box(...F.P((s + t) / 2, 0.03), x, F.u, t - s, 0.03, 0.03, '#8a5c22');
        B.box(...F.P((s + t) / 2, 0.05), (z + k) / 2, F.u, t - s, 0.05, 0.06, '#dcdcd6');
        for (const x of [s, (s + t) / 2, t]) B.box(...F.P(x, 0.05), z, F.u, 0.06, 0.05, k - z, '#dcdcd6');
      };
      pane(0.3, 1.7, 2.5, 3.2);
      pane(5, 6.7, 2.5, 3.4);
      pane(8, 9.8, 2.5, 3.4);
      // turquoise strip along the front and a little round the corner
      for (const [W, s, t] of [
        [F, 0, 1.95],
        [F, 4.1, L + 0.05],
        [E, 0, 1.2],
      ])
        B.box(...W.P((s + t) / 2, 0.03), 1.35, W.u, t - s, 0.08, 1.15, TEAL);
      // painted cup and glass
      const paint = (s, w, H, draw) => sign(...F.P(s, 0.085), 1.4, F.u, w, H, { bg: TEAL, draw });
      const cup = (g, W, H) => {
        g.fillStyle = g.strokeStyle = '#d8dcd6';
        g.lineWidth = W * 0.07;
        g.fillRect(W * 0.2, H * 0.12, W * 0.42, H * 0.62);
        g.fillRect(W * 0.3, H * 0.74, W * 0.22, H * 0.18);
        g.beginPath();
        g.arc(W * 0.66, H * 0.42, W * 0.16, -1.5, 1.5);
        g.stroke();
        g.fillStyle = '#7b5237';
        g.fillRect(W * 0.26, H * 0.2, W * 0.3, H * 0.4);
      };
      const glass = (c) => (g, W, H) => {
        g.fillStyle = '#e8d9b4';
        g.fillRect(W * 0.2, H * 0.06, W * 0.6, H * 0.88);
        g.fillStyle = c;
        g.fillRect(W * 0.28, H * 0.18, W * 0.44, H * 0.7);
      };
      paint(5.1, 0.8, 1.05, cup);
      paint(7, 0.55, 1.05, glass('#a5683a'));
      paint(0.7, 0.45, 1.05, glass('#d9852c'));
      // door, five dark steps, steel rails
      room(F, door, { wall: '#c9c48c', goods: ['#5b7fa6', '#dfe3e2'], counter: null, deep: 3 });
      for (let s = door[0] + 0.05; s < door[0] + 0.85; s += 0.13)
        B.box(...F.P(s, 0.03), door[2], F.u, 0.05, 0.05, 2.2, '#9ba0a4');
      const m = (door[0] + door[1]) / 2;
      for (let k = 0; k < 5; k++)
        B.box(
          ...F.P(m, 1.1 - k * 0.2),
          k ? k * 0.2 : -0.4,
          F.u,
          2.2,
          2.2 - k * 0.4,
          k ? 0.2 : 0.6,
          k % 2 ? '#4a4b4d' : '#57595c',
        );
      for (const s of [m - 1.05, m + 1.05]) {
        for (const o of [0.25, 1.15, 2.05]) post(...F.P(s, o), 1 - o * 0.45, 0.03, 0.95, '#d3d6d6', 5);
        for (const z of [0.5, 0.95])
          for (const d of [1, -1])
            B.quad(
              [...F.P(s, 0.1), 1 + z],
              [...F.P(s, 2.15), 0.05 + z],
              [...F.P(s, 2.15), 0.11 + z],
              [...F.P(s, 0.1), 1.06 + z],
              [F.u[0] * d, F.u[1] * d, 0],
              '#d3d6d6',
            );
      }
      for (let k = 0; k < 7; k++)
        tuft(...F.P(4.4 + k * 0.45, 0.4 + rnd() * 0.3), 0.5 + rnd() * 0.5, 5, pick(['#7d8f3a', '#5f8c35', '#a39a45']));
      // boards
      nameBoard(
        F,
        -0.1,
        2,
        3.25,
        1.1,
        {
          bg: '#1b1a1a',
          ink: ['#f2efe6', '#e8a02c'],
          lines: ['Cafe CAD', 'CORNER'],
          draw: (g, W, H) => {
            g.fillStyle = '#c5281f';
            g.fillRect(W * 0.86, 0, W * 0.14, H);
          },
        },
        0.4,
      );
      nameBoard(F, 2.05, 4.2, 3.35, 1.15, { bg: '#7d2322', ink: '#f6f1e6', lines: ['कॅफे कॅड', 'कॉर्नर'] }, 0.4);
      nameBoard(
        F,
        4.25,
        7.3,
        3.45,
        1.25,
        { bg: '#e6eee8', ink: ['#c02a2a', '#2f6f9c'], lines: ['P-SQUARE MEDICAL', 'GENERAL COSMETIC STORE'] },
        0.5,
      );
      nameBoard(F, 7.35, 8.7, 2.75, 0.55, { bg: '#0f1a12', ink: '#3fe07a', lines: ['Medical'] }, 0.45);
      // clinic board on a steel frame over the low roof
      B.box(...F.P(3, 0.1), 6.1, F.u, 5, 0.12, 1.45, '#6b6a68', true);
      sign(...F.P(3, 0.175), 6.12, F.u, 4.9, 1.4, {
        bg: '#6b6a68',
        ink: ['#4f9ad0', '#eceded'],
        lines: ['FACE N DENTAL', 'INTERNATIONAL CLINIC'],
      });
      for (const s of [0.8, 3, 5.2]) post(...F.P(s, 0), FH, 0.05, 3.3, '#4b4d51', 5);
      // red P on a frame
      sign(...F.P(7.6, 0.62), 5.1, F.u, 1.3, 1.5, { bg: '#8a8b8c', ink: '#c02a2a', lines: ['P'] });
      B.box(...F.P(7.6, 0.55), 5.05, F.u, 1.4, 0.1, 1.6, '#4b4d51', true);
      post(...F.P(7.6, 0.5), FH - 0.3, 0.04, 1.2, '#4b4d51', 5);
      // open parking behind gates of steel slats
      for (const [g0, g1, , z] of gates) {
        B.quad(
          [...E.P(g0, -0.7), 0],
          [...E.P(g1, -0.7), 0],
          [...E.P(g1, -0.7), z],
          [...E.P(g0, -0.7), z],
          [E.n[0], E.n[1], 0],
          '#26282a',
        );
        for (let s = g0 + 0.08; s < g1; s += 0.2) B.box(...E.P(s, -0.05), 0.08, E.u, 0.09, 0.05, z - 0.1, '#8b8f92');
        for (const k of [0.1, 1.5, z - 0.15]) B.box(...E.P((g0 + g1) / 2, -0.02), k, E.u, g1 - g0, 0.04, 0.08, '#8b8f92', true);
      }
      // dark ledge over the ground floor
      B.box(...F.P((UP0 + L) / 2, 0.1), FH + 0.02, F.u, L - UP0, 0.5, 0.14, '#3f4145', true);
      // roof room, open on all sides, under a slanted sheet
      const W = L - UP0;
      for (const s of [UP0 + 0.4, UP0 + W / 2, L - 0.5])
        for (const d of [0.9, D / 2, D - 0.6]) post(...on(s, d), top, 0.07, 3.55 - (d * 1.1) / D, '#4b4d51', 6);
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = UP0 - 0.4 + ((W + 0.8) * i) / n,
          b = a + (W + 0.8) / n;
        B.quad(
          [...on(a, -0.2), top + 3.6],
          [...on(b, -0.2), top + 3.6],
          [...on(b, D + 0.2), top + 2.5],
          [...on(a, D + 0.2), top + 2.5],
          UP,
          i % 2 ? '#8f969b' : '#a4abaf',
        );
      }
      B.quad(
        [...on(UP0 - 0.4, -0.2), top + 3.55],
        [...on(L + 0.4, -0.2), top + 3.55],
        [...on(L + 0.4, D + 0.2), top + 2.45],
        [...on(UP0 - 0.4, D + 0.2), top + 2.45],
        [0, 0, -1],
        '#4f5358',
      );
      B.box(...on(UP0 + 2, D - 2.4), top, F.u, 3, 3, 2.1, '#efe5a4');
      tank(...on(L - 1.4, D - 1.8), top + 0.05);
      // aerials
      for (const s of [UP0 + 0.8, UP0 + 2]) {
        const [x, y] = on(s, D * 0.6);
        post(x, y, top, 0.06, 6, '#c9ccca');
        for (const a of [0, 2.1, 4.2])
          B.box(
            x + Math.cos(a) * 0.22,
            y + Math.sin(a) * 0.22,
            top + 4.4,
            [-Math.sin(a), Math.cos(a)],
            0.2,
            0.1,
            1.6,
            '#e4e5e2',
            true,
          );
      }
    });
  }

  // ---- signs beside the roads
  const roundSign = (x, y, u, h, w, H, draw) => {
    post(x, y, 0, 0.04, h + H, '#a9a9a2');
    sign(x + u[1] * 0.06, y - u[0] * 0.06, h, u, w, H, { bg: '#e8e6e0', draw });
  };
  roundSign(53.3, -216.2, [0.88, -0.47], 2, 0.6, 0.6, (g, W, H) => {
    for (const [r, f] of [
      [0.48, '#c0271f'],
      [0.36, '#f2f0ea'],
    ]) {
      g.fillStyle = f;
      g.beginPath();
      g.arc(W / 2, H / 2, r * W, 0, 7);
      g.fill();
    }
    g.fillStyle = '#222222';
    g.font = `bold ${H * 0.6}px Arial`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('P', W / 2, H * 0.54);
    g.strokeStyle = '#c0271f';
    g.lineWidth = W * 0.08;
    g.beginPath();
    g.moveTo(W * 0.22, H * 0.22);
    g.lineTo(W * 0.78, H * 0.78);
    g.stroke();
  });
  // people crossing
  roundSign(88.4, -221.4, [0.9, -0.43], 2.35, 0.8, 0.75, (g, W, H) => {
    for (const [k, f] of [
      [0.02, '#c0271f'],
      [0.16, '#f5f3ee'],
    ]) {
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(W / 2, H * k * 1.5);
      g.lineTo(W * (1 - k), H * (1 - k * 0.7));
      g.lineTo(W * k, H * (1 - k * 0.7));
      g.fill();
    }
    g.fillStyle = '#1d1d1d';
    g.fillRect(W * 0.46, H * 0.42, W * 0.08, H * 0.3);
    g.fillRect(W * 0.38, H * 0.7, W * 0.24, H * 0.08);
  });
  const MARG = [0.752, 0.659];
  board(98, -209.6, 1.1, MARG, 2.2, 1, { bg: '#1f62ad', ink: '#ffffff', lines: ['P-SQUARE'] });
  // two hoardings south-east of the island
  // coloured panels without words
  const poster = (c, bars) => (g, W, H) => {
    for (const [x, y, w, h, k] of bars) {
      g.fillStyle = k;
      g.fillRect(x * W, y * H, w * W, h * H);
    }
    g.strokeStyle = c;
    g.lineWidth = H * 0.05;
    g.strokeRect(0, 0, W, H);
  };
  board(99.6, -283.6, 1.2, [-0.78, -0.62], 3.2, 2.3, {
    bg: '#5b2a78',
    draw: poster('#4a2163', [
      [0.1, 0.14, 0.5, 0.1, '#e9dff0'],
      [0.1, 0.32, 0.38, 0.07, '#b99acb'],
      [0.56, 0.42, 0.34, 0.44, '#8450a3'],
      [0.1, 0.74, 0.36, 0.1, '#e9dff0'],
    ]),
  });
  board(95.8, -286.6, 1.2, [-0.78, -0.62], 3.8, 2.5, {
    bg: '#e4eaee',
    draw: poster('#c4ced6', [
      [0.06, 0.1, 0.56, 0.12, '#c23a4a'],
      [0.06, 0.3, 0.44, 0.07, '#5b7fa6'],
      [0.66, 0.24, 0.28, 0.5, '#b7cbdc'],
      [0, 0.84, 1, 0.16, '#3f6f9c'],
    ]),
  });
  solids.push(
    [
      [98.3, -284.6],
      [100.9, -282.6],
    ],
    [
      [94.3, -287.8],
      [97.3, -285.4],
    ],
  );

  // ---- south side of the station road
  {
    // a brown and a blue tin shed, closed
    for (const [a, b, c, cap] of [
      [[61, -250.4], [58.5, -248.4], '#7d5a42', '#5f4636'],
      [[58.4, -248.3], [55.6, -246.1], '#2f6ea6', '#295f90'],
    ]) {
      const h = kit.house(own(a, b, 3.2), { floors: 1, fh: 2.4, c, cap, roof: '#6d7f8c', blank: true }),
        E = h.edge(0);
      h.level(() => {
        for (let s = 0.12; s < E.L; s += 0.24) B.box(...E.P(s, 0.02), 0.05, E.u, 0.06, 0.05, 2.3, cap);
      });
    }
  }

  // ---- walls along the Marg
  const wall = (a, b, c, cap, H, bars) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = Math.max(1, Math.round(L / 3));
    for (let k = 0; k < n; k++) {
      const at = (t, d = 0) => [a[0] + (u[0] * L * (k + t)) / n + u[0] * d, a[1] + (u[1] * L * (k + t)) / n + u[1] * d];
      B.box(...at(0.5), -0.4, u, L / n, 0.2, H + 0.4, pick(c));
      B.box(...at(0.5), -0.4, u, L / n, 0.24, 0.75, '#857b6c');
      B.box(...at(0), -0.4, u, 0.32, 0.32, H + (bars ? 1.15 : 0.55), cap);
      B.box(...at(0.5), H, u, L / n, 0.28, 0.07, cap);
      if (bars)
        for (let s = 0.12; s < 0.99; s += 0.15)
          for (const f of [1, -1])
            B.quad(
              [...at(s, -0.02), H],
              [...at(s, 0.02), H],
              [...at(s, 0.02), H + 0.62],
              [...at(s, -0.02), H + 0.62],
              [u[1] * f, -u[0] * f, 0],
              '#4c5054',
            );
    }
    solids.push([a, b]);
  };
  const CREAM = ['#cbbd9f', '#c4b697', '#d0c3a6'];
  // the wall of the government flats
  const inner = [
    [122.4, -277],
    [109.4, -266.2],
    [108.7, -256],
    [106.3, -246.7],
    [114.1, -236.3],
    [146.5, -208.5],
  ];
  inner.slice(1).forEach((b, i) => wall(inner[i], b, CREAM, '#8f6f55', 1.25, true));
  board(126.2, -225.5, 1.5, [-MARG[0], -MARG[1]], 3.4, 1.3, {
    bg: '#1f5a9c',
    ink: '#ffffff',
  });
  // ---- the government flats
  for (const p of kit.houses) {
    if (isCorner(p)) continue;
    const per = {};
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // simple walls where nobody stands: away from the Marg
      const away = (b[1] - a[1]) * MARG[1] + (b[0] - a[0]) * MARG[0] > 0.3 * L;
      per[i] =
        L < 2.6
          ? { blank: true, c: '#cbb999' }
          : away
            ? { bay: 5, ww: 1.4 }
            : L > 5
              ? { bay: 2.9, ww: 1.5, ledge: '#cbb999' }
              : { ww: 1.2, wh: 1.3 };
    });
    const h = kit.house(
        p,
        { floors: 4, fh: 3.1, c: '#9c8068', cap: '#cbb999', roof: '#a8a196', bay: 3, margin: 0.4, depth: 0.2, ac: 0.08 },
        per,
      ),
      mid = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length);
    h.level(() => {
      const [x, y] = mid;
      B.box(x, y, h.h, MARG, 4.4, 3, 2.4, '#9c8068');
      B.box(x, y, h.h + 2.4, MARG, 4.8, 3.4, 0.15, '#cbb999', true);
      for (const [a, b] of [
        [3.6, 0.6],
        [3.6, 2.1],
        [-3.7, 0.4],
      ])
        if (inside(x + a, y + b, p)) tank(x + a, y + b, h.h + 0.05);
    });
  }

  const flat = R.mesh(kit.mats.line, false);
  flat.name = 'near stationEast road';
  kit.scene.add(flat);
}
