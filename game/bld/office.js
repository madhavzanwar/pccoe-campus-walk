// Admin and IT building.
// SEEN. Ground side (campus tour Qag5AIlTP3w 20:09; Maps photo Mar 2022): white slabs with windows between them, orange lines, a thick orange frame round the middle floors,
// a band of blue glass on the top floor below a white shade and a blue cap, in the middle a blue slot with a blue tower in front (white sides), department names on the left half,
// a white and orange stair tower above the roof at the Gate 2 end.
// Street side (Street View, Mar 2026; Google Maps photos, Oct 2021 and Dec 2026): the upper floors stand over a long covered walk: office_porch.js. Blue-green blocks at both ends with a dark strip,
// between them three groups of dark glass. Each band of glass stands in a deep white frame with a thin orange edge inside, its top row is darker, some panes are open.
// Gate 1 end (tour 2:12 and 2:17): a big panel of upright grey slats in a blue frame, an orange strip beside it, the porch goes on below. Gate 2 end: a narrow panel of slats (Street View, Mar 2026).
// The top row of windows is lower than the others, with a wide white strip above it, and has an orange edge at the blue slot. The blue tower ends below the slab of that row (photos Oct 2020, Mar 2022).
// Roof (Google Earth, Nov 2026): plain, no room and no tanks. The half to the ground is light, the half to the street is darker, with a low ridge between them.
// GUESS: words of the third name, which panes are open, windows of the Gate 1 end wall, exact height of the window rows on the ground side (up to 0.7 m).
import { C, GLASS } from '../build.js';
import { DEEP, LOW, TEAL, inPorch, porch } from './office_porch.js';
const BL = '#2b6ca3',
  OR = '#f39a22',
  WH = '#efefea',
  THIN = '#f0a437',
  SL = 21.8,
  TW = 26,
  TOP = 12.9,
  slab = [-0.6, 0.98, 0.36, WH],
  line = [2.68, 0.13, 0.2, THIN],
  low = [1.94, 0.13, 0.2, THIN],
  end = { blank: false, bay: 3, ww: 1.3, rib: null, band: [BL, 0.5], bars: [line], fl: { 0: { bars: null } } };
export default {
  id: 'office',
  name: 'Admin and IT building',
  sure: true,
  p: [
    [-78.4, -115.1],
    [-66.8, -100.9],
    [-28.3, -132],
    [-39.9, -146.2],
  ],
  o: { floors: 6, fh: 3.4, c: WH, cap: BL, roof: C.bright, band: [BL, 0.5], ownRoof: true },
  noPlinth: [3],
  // the walk below the street side is open at the front and at both ends
  under: (x, y, h) => h < LOW - 0.4 && inPorch(x, y),
  per: {
    0: {
      ...end,
      gap: [
        [18.28 - DEEP, 18.4, 0, LOW],
        [8.8, 18.2, 4.2, 20.4],
      ],
    },
    2: {
      ...end,
      gap: [
        [-0.1, 4.25, -1, LOW],
        [0.1, 4.25, 4.2, 20.4],
        [4.25, 9.55, 0, 20.4],
      ],
    },
    3: { blank: true, band: null, fl: { 0: { c: WH } }, gap: [[-1, 60, 0, LOW]] },
    1: {
      bay: 2.5,
      ww: 1.78,
      wh: 1.45,
      sill: 0.45,
      margin: 0.7,
      bars: [slab, low],
      pil: [
        [0, 0.7, OR, 0.55, -3.6],
        [1, 0.7, OR, 0.55, -3.6],
      ],
      fl: {
        0: { sill: 1, wh: 0.95, bars: [[2.1, 0.45, 0.4, OR]] },
        4: { sill: 0.8, wh: 1.1, bars: [slab, low, [2.75, 0.45, 0.42, OR]] },
        5: { blank: true, bars: [[2, 0.9, 0.6, WH]] },
      },
      // no windows where the blue slot and the blue tower stand in front of the wall
      gap: [
        [SL - 0.6, TW + 0.6, 0, TOP],
        [SL + 0.05, TW - 0.05, TOP, 20.4],
      ],
    },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, h: H } = kit,
    box = (e, s, t, o, q, h, k, c, under = true) =>
      B.box(...e.P((s + t) / 2, (o + q) / 2), h, e.u, t - s, q - o, k - h, c, under),
    up = (a, b, h, k, n, c) => B.quad([...a, h], [...b, h], [...b, k], [...a, k], [...n, 0], c),
    pane = (e, s, t, h, k, o, kind, frame, lit) => {
      G.kind = kind;
      (lit ? G.lamp : G).quad([...e.P(s, o), h], [...e.P(t, o), h], [...e.P(t, o), k], [...e.P(s, o), k], [...e.n, 0], frame);
      G.kind = 0;
    };
  // one sign for the three names, one name on the slab of each floor
  kit.hang(
    1,
    0.22,
    6.86,
    0.4,
    kit.words(
      8.6,
      10.2,
      '#20242a',
      'DEPT. OF INFORMATION TECHNOLOGY',
      'DEPT. OF COMP SCI & ENGG (AI & ML)',
      'DEPT. OF COMPUTER APPLICATIONS (MCA)',
    ),
  );
  kit.hang(3, 0.065, 5.3, 0.2, kit.words(1, 0.7, '#ffffff', '5'));
  // ground side: blue tower with white sides in front of the slot, small windows with white frames
  {
    const e = kit.edge(1);
    box(e, SL, TW, 0, 0.7, TOP - 0.05, H - 0.5, BL, false);
    box(e, SL - 0.7, TW + 0.7, 0, 2.8, 0, TOP, WH, false);
    box(e, SL - 0.7, TW + 0.7, 2.8, 2.84, 0, TOP, BL, false);
    for (const s of [SL - 0.15, TW]) box(e, s, s + 0.15, 0, 0.2, 13.98, 16.35, THIN, false);
    for (const [s, h, o] of [
      [TW - 1, 9.8, 2.84],
      [TW - 1, 6.4, 2.84],
      [TW - 1, 3, 2.84],
      [TW - 1.4, 13.1, 0.7],
    ]) {
      box(e, s - 0.75, s + 0.75, o, o + 0.08, h - 0.12, h + 1.4, WH);
      pane(e, s - 0.6, s + 0.6, h, h + 1.28, o + 0.12, GLASS.slide, C.frame);
    }
    for (const [s, t] of [
      [2, SL - 0.1],
      [TW + 0.1, e.L - 2],
    ])
      pane(e, s, t, 16.88, 18.98, 0.05, GLASS.curtain, '#4468ac', s > 9);
  }
  const e = kit.edge(3),
    L = e.L,
    T = H + 0.9;
  // street side, above the walk
  box(e, 5.9, L - 5.9, -0.3, 0.02, LOW + 0.3, T, WH, false);
  for (const [s, t, a, b] of [
    [0, 6, 6, 6.45],
    [L - 6, L, L - 6.45, L - 6],
  ]) {
    box(e, s, t, -0.3, 0.17, LOW + 0.3, T + 0.5, TEAL);
    box(e, a, b, -0.3, 0.12, LOW + 0.3, T + 0.3, '#173f57');
  }
  box(e, 0, L, -0.3, 0.24, LOW, LOW + 0.32, '#4a2c20');
  for (const [s, t] of [
    [7.5, 17.2],
    [18.4, L - 18.4],
    [L - 17.2, L - 7.5],
  ])
    for (let f = 0; f < 5; f++) {
      const y = LOW + 0.98 + f * 3.35,
        z = y + 2.2,
        frame = (q, w, out, c) => {
          for (const [a, b, h, k] of [
            [s - q - w, t + q + w, y - q - w, y - q],
            [s - q - w, t + q + w, z + q, z + q + w],
            [s - q - w, s - q, y - q, z + q],
            [t + q, t + q + w, y - q, z + q],
          ])
            box(e, a, b, 0, out, h, k, c);
        };
      pane(e, s, t, y, z, 0.05, GLASS.ribbon, '#2c3238', (f + (s | 0)) % 3 === 0);
      frame(0, 0.1, 0.4, OR);
      frame(0.1, 0.27, 0.46, WH);
      // the darker top row of the glass, and the thin line between two bands
      box(e, s, t, 0.04, 0.08, z - 0.45, z, '#3d4448');
      if (f < 4) box(e, s - 0.3, t + 0.3, 0, 0.1, z + 0.5, z + 0.58, OR);
      // panes that are open at the foot
      const n = Math.round((t - s) / 1.05),
        w = (t - s) / n;
      for (const k of [(f * 3 + (s | 0)) % n, (f * 5 + 2 + (s | 0)) % n]) {
        const [a, b] = [s + k * w + 0.06, s + (k + 1) * w - 0.06],
          [h, j] = [z - 1.5, z - 0.5];
        up(e.P(a, 0.09), e.P(b, 0.09), h, j, e.n, '#14191d');
        G.kind = GLASS.plain;
        G.quad(
          [...e.P(a, 0.4), h + 0.06],
          [...e.P(b, 0.4), h + 0.06],
          [...e.P(b, 0.1), j],
          [...e.P(a, 0.1), j],
          [e.n[0], e.n[1], 0.3],
          '#2c3238',
        );
        G.kind = 0;
        up(e.P(a, 0.405), e.P(b, 0.405), h + 0.02, h + 0.07, e.n, '#2c3238');
      }
    }
  // both ends: upright grey slats in a blue frame, an orange strip beside them. w = how far the panel goes along the end wall
  for (const [i, w] of [
    [0, 9],
    [2, 2.9],
  ]) {
    const g = kit.edge(i),
      q = i ? 1 : -1,
      x0 = i ? 0 : g.L,
      X = (a, b, o, q2, h, z, c) => box(g, Math.min(x0 + q * a, x0 + q * b), Math.max(x0 + q * a, x0 + q * b), o, q2, h, z, c);
    X(0, w + 0.6, 0.02, 0.35, LOW + 0.3, T + 0.5, TEAL);
    const n = Math.round((w - 0.5) / 0.44);
    for (let k = 0; k < n; k++)
      for (const [j, c] of [
        [0, '#d0d2d0'],
        [1, '#85898a'],
      ]) {
        const a = x0 + q * (0.5 + (k + j * 0.5) * 0.44),
          b = a + q * 0.22;
        up(g.P(a, 0.38), g.P(b, 0.38), LOW + 1.1, T - 0.2, g.n, c);
      }
    X(0, w + 0.6, 0.02, 0.26, LOW, LOW + 0.32, '#4a2c20');
    X(w + 0.6, w + 1.3, 0.02, 0.5, 0, T, OR);
  }
  // stair tower at the Gate 2 end, white to the ground and orange on the other sides, with a railing on top
  {
    const g = kit.edge(2),
      h = T + 3.2;
    box(g, 4.2, 9.6, -2.6, 1.5, 0, h, OR, false);
    box(g, 9.6, 9.64, -2.6, 1.5, 0, h, WH, false);
    box(g, 4.35, 9.45, -2.45, 1.35, h, h + 0.04, C.bright, false);
    for (let f = 0; f < 7; f++) {
      pane(g, 6.2, 7.4, 1.4 + f * 3.4, 2.6 + f * 3.4, 1.54, GLASS.grille, C.frame);
      const a = g.P(9.68, -0.2),
        b = g.P(9.68, 1);
      G.kind = GLASS.grille;
      G.quad([...a, 1.4 + f * 3.4], [...b, 1.4 + f * 3.4], [...b, 2.6 + f * 3.4], [...a, 2.6 + f * 3.4], [...g.u, 0], C.frame);
      G.kind = 0;
    }
    for (const z of [0.45, 0.9]) {
      box(g, 4.2, 9.6, 1.4, 1.45, h + z, h + z + 0.05, '#9aa3a8');
      box(g, 9.55, 9.6, -2.6, 1.4, h + z, h + z + 0.05, '#9aa3a8');
    }
    for (const [a, o] of [
      [4.2, 1.4],
      [6.9, 1.4],
      [9.55, 1.4],
      [9.55, -0.6],
      [9.55, -2.6],
    ])
      box(g, a, a + 0.05, o, o + 0.05, h, h + 0.95, '#9aa3a8', false);
  }
  porch(kit);
  // roof: a low ridge along the middle, the half to the street is darker
  {
    const g = kit.edge(1),
      z = H + 0.05;
    box(g, 3, g.L - 3, -9.1, -9, H, H + 0.25, '#c9c6bd', false);
    B.quad(
      [...g.P(0.3, -18), z],
      [...g.P(g.L - 0.3, -18), z],
      [...g.P(g.L - 0.3, -9.1), z],
      [...g.P(0.3, -9.1), z],
      [0, 0, 1],
      '#c4b8a4',
    );
  }
}
