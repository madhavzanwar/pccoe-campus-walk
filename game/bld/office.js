// Admin and IT building.
// SEEN. Ground side (campus tour Qag5AIlTP3w 20:09; Maps photo Mar 2022): white slabs with windows between them, orange lines, a thick orange frame round the middle floors,
// a band of blue glass on the top floor below a white shade and a blue cap, in the middle a blue slot with a blue tower in front (white sides), department names on the left half,
// a white and orange stair tower above the roof at the Gate 2 end.
// Street side (Street View, Mar 2026): the upper floors stand over a long porch. Blue blocks at both ends, three groups of dark glass with orange frames between them.
// Gate 1 end (tour 2:12 and 2:17): a big panel of upright grey slats in a blue frame, an orange strip beside it, the porch goes on below. Gate 2 end: a narrow panel of slats (Street View, Mar 2026).
// Porch (tour 2:23, Maps photos): brown plank ceiling with round lights, white fluted columns (orange near the ends), striped square pillars, railing with red pots, rows of light and dark stone.
// The top row of windows is lower than the others, with a wide white strip above it, and has an orange edge at the blue slot. The blue tower ends below the slab of that row (photos Oct 2020, Mar 2022).
// Roof (Google Earth, Nov 2026): plain, no room and no tanks. The half to the ground is light, the half to the street is darker, with a low ridge between them.
// GUESS: number of columns, words of the third name, windows of the Gate 1 end wall, exact height of the window rows on the ground side (up to 0.7 m).
import { C, GLASS } from '../build.js';
import { rise } from '../land.js';
const BL = '#2b6ca3',
  OR = '#f39a22',
  WH = '#efefea',
  THIN = '#f0a437',
  D = 3.6,
  LOW = 3.85,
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
  per: {
    0: { ...end, gap: [[12.4, 18.2, 4.2, 20.4]] },
    2: { ...end, gap: [[4.25, 9.55, 0, 20.4]] },
    3: { blank: true, band: null },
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
  kit.hang(3, 0.065, 5.3, D + 0.2, kit.words(1, 0.7, '#ffffff', '5'));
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
    m = L / 2,
    T = H + 0.9;
  // street side: the upper floors stand D metres in front of the wall below
  box(e, 5.9, L - 5.9, 0, D, LOW + 0.3, T, WH, false);
  for (const [s, t] of [
    [0, 6],
    [L - 6, L],
  ])
    box(e, s, t, 0, D + 0.15, LOW + 0.3, T + 0.5, BL, false);
  box(e, 0, L, D - 0.2, D + 0.24, LOW, LOW + 0.32, '#4a2c20');
  for (const [s, t] of [
    [7.3, 17.3],
    [18.3, L - 18.3],
    [L - 17.3, L - 7.3],
  ])
    for (let f = 0; f < 5; f++) {
      const y = LOW + 1.05 + f * 3.35,
        z = y + 1.9;
      pane(e, s, t, y, z, D + 0.05, GLASS.ribbon, '#2c3238', (f + (s | 0)) % 3 === 0);
      for (const [a, b, h, k] of [
        [s - 0.2, t + 0.2, y - 0.2, y],
        [s - 0.2, t + 0.2, z, z + 0.2],
        [s - 0.2, s, y, z],
        [t, t + 0.2, y, z],
      ])
        box(e, a, b, D, D + 0.3, h, k, OR, b - a > 1);
    }
  // both ends: upright grey slats in a blue frame, an orange strip beside them. w = how far the panel goes along the end wall
  for (const [i, w] of [
    [0, 6],
    [2, 2.6],
  ]) {
    const g = kit.edge(i),
      q = i ? 1 : -1,
      x0 = i ? 0 : g.L,
      X = (a, b, o, q2, h, z, c) => box(g, Math.min(x0 + q * a, x0 + q * b), Math.max(x0 + q * a, x0 + q * b), o, q2, h, z, c);
    X(-D, w + 0.6, 0.02, 0.3, LOW + 0.3, T + 0.4, BL);
    const n = Math.round((D + w - 0.5) / 0.44);
    for (let k = 0; k < n; k++)
      for (const [j, c] of [
        [0, '#d0d2d0'],
        [1, '#85898a'],
      ]) {
        const a = x0 + q * (-D + 0.5 + (k + j * 0.5) * 0.44),
          b = a + q * 0.22;
        up(g.P(a, 0.33), g.P(b, 0.33), LOW + 1.1, T - 0.2, g.n, c);
      }
    X(-D, w + 0.6, 0.02, 0.26, LOW, LOW + 0.32, '#4a2c20');
    X(w + 0.6, w + 1.3, 0.02, 0.5, 0, T, OR);
    if (!i) pane(g, x0 - w, x0 - 0.3, 0.9, 3.4, 0.05, GLASS.curtain, '#5b6468');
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
  // porch: ceiling of planks with round lights, dark glass and a low white wall behind
  const Q = (s, t, o, q, h, n, c, k = h) =>
    B.quad([...e.P(s, o), h], [...e.P(t, o), k], [...e.P(t, q), k], [...e.P(s, q), h], [0, 0, n], c);
  // towards Gate 1 the ground is higher than the building: the stones and the feet of the columns go up with it
  const lift = (s, h) => Math.max(h, rise(...e.P(s, 2.9)) - kit.b.y + 0.06);
  for (let k = 0; k < 8; k++) Q(0, L, k * 0.425, k * 0.425 + 0.425, LOW, -1, k % 2 ? '#7d4a33' : '#70412c');
  for (let k = 0; k < 9; k++)
    for (const o of [0.9, 2.3]) {
      const c = e.P(m + (k - 4) * 5.2, o);
      B.flat(
        [0, 1, 2, 3, 4, 5].map((i) => [c[0] + Math.cos(i * 1.047) * 0.17, c[1] + Math.sin(i * 1.047) * 0.17]),
        LOW - 0.03,
        '#ffffff',
        [],
        true,
      );
    }
  for (const [s, t] of [
    [1, m - 4],
    [m + 4, L - 1],
  ]) {
    pane(e, s, t, 1, 3.3, 0.05, GLASS.curtain, '#5b6468');
    box(e, s, t, 0, 1.35, 0, 0.34, '#8a4a38', false);
    box(e, s, t, 1.35, 1.5, 0, 0.42, WH, false);
    for (const h of [0.75, 1.1]) box(e, s, t, 1.4, 1.45, h, h + 0.05, '#eee6d2');
    for (let d = s; d <= t + 0.1; d += (t - s) / 9) box(e, d - 0.03, d + 0.03, 1.39, 1.46, 0.42, 1.13, '#eee6d2', false);
    // striped square pillars, red pots with palms between them
    for (let k = 0; k < 7; k++) {
      const x = s + 0.9 + (k * (t - s - 1.8)) / 6;
      box(e, x - 0.4, x + 0.4, 0, 0.75, 0.34, LOW, WH, false);
      for (let i = 0; i < 4; i++) up(e.P(x - 0.34 + i * 0.2, 0.765), e.P(x - 0.24 + i * 0.2, 0.765), 0.34, LOW, e.n, OR);
      for (const d of [-1, 1])
        for (let i = 0; i < 3; i++)
          up(e.P(x + d * 0.415, 0.12 + i * 0.22), e.P(x + d * 0.415, 0.23 + i * 0.22), 0.34, LOW, [e.u[0] * d, e.u[1] * d], OR);
      if (k < 6) {
        const q = e.P(x + (t - s - 1.8) / 12, 1);
        B.cyl(...q, 0.34, 0.2, 0.42, '#c2452c', 7, 0.28, false);
        for (let i = 0; i < 6; i++) {
          const a = i * 2.4 + k;
          B.quad(
            [...q, 0.7],
            [q[0] + Math.cos(a - 0.18) * 0.36, q[1] + Math.sin(a - 0.18) * 0.36, 1.45 + i * 0.08],
            [q[0] + Math.cos(a) * 0.62, q[1] + Math.sin(a) * 0.62, 1.2 + i * 0.07],
            [q[0] + Math.cos(a + 0.18) * 0.36, q[1] + Math.sin(a + 0.18) * 0.36, 1.45 + i * 0.08],
            [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.9],
            i % 2 ? '#4f7f38' : '#3d6b2e',
          );
        }
      }
    }
  }
  // floor: rows of dark and light stone across the way. The middle is one low step up, where the door is
  box(e, m - 9, m + 9, 0, 5.2, 0, 0.27, '#b9b2a4', false);
  box(e, m - 9.35, m + 9.35, 0, 5.5, 0, 0.14, '#a39c8e', false);
  box(e, 0, m - 9.35, 1.5, 4.3, 0, 0.115, '#8f8a80', false);
  box(e, m + 9.35, L - 2.6, 1.5, 4.3, 0, 0.115, '#8f8a80', false);
  for (let s = 0.3, k = 0; s < L - 3; s += 0.86, k++) {
    const t = s + 0.84;
    if ((s < m - 9 && t > m - 9.4) || (s < m + 9.4 && t > m + 9)) continue;
    const up = s > m - 9 && t < m + 9,
      h = up ? 0.3 : lift(s, 0.15),
      h2 = up ? 0.3 : lift(t, 0.15);
    // plain concrete where vehicles pass, stones only at the door (SEEN, campus video still, 31 December 2026)
    if (!up) Q(s, t, 1.5, 4.3, h, 1, k % 5 ? '#a8a69e' : '#a19f97', h2);
    else if (k % 3 === 0) Q(s, t, 1.5, 4.3, h, 1, '#55585c', h2);
    else
      for (let i = 0; i < 4; i++) Q(s, t, 1.5 + i * 0.7, 2.18 + i * 0.7, h, 1, (k * 7 + i * 5) % 3 ? '#b3b4b0' : '#c9b894', h2);
  }
  // round fluted columns with a scroll capital, blue foot. White with thin orange flutes and an orange ring near the ends (SEEN, campus video still, 31 December 2026)
  for (let k = 0; k < 12; k++) {
    const c = e.P(m + (k - 5.5) * 3.9, 3.1),
      far = k < 3 || k > 8,
      n = 20,
      ring = (i) => {
        const a = (i / n) * 6.2832;
        return [c[0] + Math.cos(a) * 0.42, c[1] + Math.sin(a) * 0.42];
      };
    const z = k > 3 && k < 8 ? 0.29 : lift(m + (k - 5.5) * 3.9, 0.15) - 0.05;
    B.cyl(...c, z, 0.56, 0.14, '#1f6d9c', 10, 0.56, false);
    B.cyl(...c, z + 0.14, 0.56, 0.17, '#ffffff', 10, 0.5, false);
    B.cyl(...c, z + 0.31, 0.5, 0.1, '#ffffff', 10, 0.42, false);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 6.2832;
      const [p, q] = [ring(i + (i % 2 ? 0.25 : -0.25)), ring(i + (i % 2 ? 0.75 : 1.25))];
      up(p, q, 0.6, 3.4, [Math.cos(a), Math.sin(a)], i % 2 ? (far ? OR : '#bdb9ae') : '#ffffff');
    }
    if (far) B.cyl(...c, 0.62, 0.435, 0.2, OR, 14, 0.435, false);
    B.box(...c, 3.66, e.u, 1.2, 1.1, 0.19, '#ffffff', true);
    for (const d of [-0.42, 0.42]) B.box(c[0] + e.u[0] * d, c[1] + e.u[1] * d, 3.36, e.u, 0.3, 1, 0.3, '#ffffff', true);
  }
  // dark glass front behind the door
  box(e, m - 3.5, m + 3.5, 0, 1.85, 0.3, 3.3, '#24333d');
  for (let k = 0; k <= 6; k++) box(e, m - 3.54 + (k * 7) / 6, m - 3.46 + (k * 7) / 6, 1.85, 1.93, 0.3, 3.3, C.frame, false);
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
