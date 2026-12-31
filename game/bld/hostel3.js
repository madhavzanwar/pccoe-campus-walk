// New Computer Science building, beside Gate 2.
// SEEN, Street View March 2026 from the road at Gate 2: white walls, a strong blue corner column, blue parapet edge.
//   Campus road side (wall 9): 5 bays of about 7 m between thin orange fins, deep window bays with two orange-edged slabs on every floor,
//   wide sliding windows, a blue beam above the ground floor on slanted blue struts.
//   Street side (wall 0): narrow blue strips, an orange band at every floor, small windows at the ends, wide windows and AC units in the middle.
//   Floors: 8, worked out from the angles to the beam, the slabs and the roof edge.
// SEEN, campus tour video Qag5AIlTP3w at 6:08 and 6:18: the side to the ground (wall 8) has wide windows between blue columns, a blue beam below them;
//   beside it (wall 4) one column of wide windows with orange edges above the real entrance, a flat porch with blue, orange and white bands and a brown round column.
// SEEN, satellite picture November 2026: bare cream roof without solar panels or tanks, white top on the roof edge, the fins of wall 9 reach up to it.
//   A long stair block stands exactly above wall 4, with a white rim, a cross wall, a raised end and a small box. A higher room stands near the south corner.
//   Five short shafts in two rows, a rack of thin lines beside the south room. The porch of wall 4 is about 10 x 6 m, dark with a light rim and a light line along the middle.
// GUESS: the lane side (same style, simpler), the rest of wall 4, the notch between walls 4 and 8, the porch on the road side, the mast and the doors on the roof,
//   that the rack is pipes. The heights of the two roof blocks (4.6 and 6.5 m) are worked out from their shadows, about 1 m more or less.
import { C, GLASS, wall } from '../build.js';
import { ends } from './parts.js';
const BLUE = '#33689b',
  OR = '#f5a636',
  FH = 3.7,
  N = 8,
  H = N * FH,
  ALU = '#c3c8c8';
const side = { glass: GLASS.slide, frame: ALU };
const PARTS = { floors: 0, blank: true, pil: null };
export default {
  id: 'hostel3',
  name: 'New Computer Science building',
  sure: true,
  p: [
    [-30.2, -153.9],
    [-3.2, -172.3],
    [15.6, -146],
    [10.7, -142.6],
    [12.6, -140.1],
    [-1.4, -131.4],
    [-3.9, -135.2],
    [-5.9, -132.8],
    [-2.2, -127.4],
    [-8.7, -123.4],
  ],
  o: {
    floors: N,
    fh: FH,
    c: C.white,
    cap: BLUE,
    roof: '#d6cfbd',
    ownRoof: true,
    bay: 4.6,
    ww: 3.4,
    wh: 1.75,
    sill: 0.92,
    margin: 1.2,
    ac: 0.03,
    pil: ends(BLUE, 0.9),
    ...side,
  },
  per: {
    9: { bay: 7, ww: 4.7, margin: 0.8, depth: 0.12, ac: 0, pil: null, fl: { 0: { wh: 2.1 } } },
    8: { bay: 7, ww: 5.5, margin: 0.3, ac: 0, pil: ends(BLUE, 0.95) },
    5: { blank: true, pil: null },
    6: { bay: 2.4, ww: 1.2, wh: 0.9, sill: 1.5, margin: 0.2, pil: null },
    7: { blank: true, pil: null },
    // floors 0: these walls have different parts, more() builds them
    0: PARTS,
    4: PARTS,
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G } = kit,
    S = { B, G, N: G.lamp };
  // ---- campus road side
  {
    const { L, u, n, P } = kit.edge(9),
      nn = [...n, 0],
      q = (s, o, h) => [...P(s, o), h],
      bx = (s, t, o, e, h, k, c, bt) => B.box(...P((s + t) / 2, (o + e) / 2), h, u, t - s, e - o, k - h, c, bt),
      D = 0.85,
      st = (L - 1.6) / 5,
      r = L - 1.6;
    // a slab that you see from the front and from below: orange edge, white underside
    const slab = (h, k) => {
      B.quad(q(0.5, D, h), q(r, D, h), q(r, D, k), q(0.5, D, k), nn, OR);
      B.quad(q(0.5, 0, h), q(r, 0, h), q(r, D, h), q(0.5, D, h), [0, 0, -1], C.white);
      B.quad(q(0.5, 0, k), q(r, 0, k), q(r, D, k), q(0.5, D, k), [0, 0, 1], C.white);
    };
    for (let f = 1; f < N; f++) {
      slab(f * FH + 2.7, f * FH + 2.82);
      if (f > 1) slab(f * FH - 0.28, f * FH - 0.14);
    }
    bx(0, r, 0, D + 0.05, 3.35, 4.25, BLUE, true);
    bx(0, 0.5, 0, D + 0.05, 4.25, H + 0.95, BLUE);
    bx(r, L + 0.3, -1.4, D + 0.1, 3.35, H + 0.95, BLUE, true);
    bx(r, L + 0.3, -1.4, 0.05, 0, 3.35, BLUE);
    for (let k = 0; k < 5; k++) {
      const s = k ? 0.8 + st * k : 1.0,
        w = k ? 0.22 : 0.12;
      bx(s - w, s + w, 0, D + 0.03, 4.25, H + 0.9, C.white);
      B.quad(q(s - w, D + 0.06, 4.25), q(s + w, D + 0.06, 4.25), q(s + w, D + 0.06, H + 0.9), q(s - w, D + 0.06, H + 0.9), nn, OR);
    }
    // struts lean out from the foot of the wall to the beam; the porch stands where the third one would be
    const strut = (s, t, c) => {
      const y = 3.35,
        a = 0.3,
        b = D;
      B.quad(q(s, a, 0), q(t, a, 0), q(t, b, y), q(s, b, y), [n[0], n[1], -0.16], BLUE);
      for (const [z, m] of [
        [s, -1],
        [t, 1],
      ])
        B.quad(q(z, 0, 0), q(z, a, 0), q(z, b, y), q(z, 0, y), [u[0] * m, u[1] * m, 0], c);
    };
    for (const k of [0, 1, 2, 4]) strut(k ? 0.8 + st * k - 0.25 : 0, k ? 0.8 + st * k + 0.25 : 0.5, C.white);
    strut(r, L + 0.3, BLUE);
  }
  const parts = (e) => (s, t, o) =>
    wall(S, e.P(s), e.P(t), { floors: N, fh: FH, c: C.white, glass: GLASS.slide, frame: ALU, ac: 0, ...o });
  // orange slabs above and below the windows. Not on the ground floor: the parking ramp opens there (wall 1). They end inside the corner columns
  for (const [i, a, b] of [
    [1, 0.4, 0.4],
    [2, 0.4, 0.4],
    [3, 0.4, 0.4],
    [4, 0, 8.9],
    [8, 0.4, 0.4],
  ]) {
    const { L, u, P } = kit.edge(i),
      l = L - a - b;
    for (let f = 1; f < N; f++) for (const h of [0.62, 2.72]) B.box(...P(a + l / 2, 0.15), f * FH + h, u, l, 0.3, 0.11, OR, true);
  }
  // ---- side to the ground: beam of wall 8, window column and entrance on wall 4
  {
    const { L, u, P } = kit.edge(8);
    B.box(...P(L / 2, 0.25), 3.35, u, L, 0.5, 0.85, BLUE, true);
  }
  {
    const e = kit.edge(4),
      { L, u, n, P } = e,
      part = parts(e),
      bx = (s, t, o, z, h, k, c, bt) => B.box(...P((s + t) / 2, (o + z) / 2), h, u, t - s, z - o, k - h, c, bt),
      a = 9.6,
      b = 13.8;
    part(0, 7.8, { ...side, bay: 3.4 });
    part(7.8, L, { bay: 4, ww: 4.1, wh: 1.8, sill: 0.9, margin: (L - 7.8) / 2 - 2.1, fl: { 0: { blank: true } } });
    const m = (7.8 + L) / 2,
      w = 2.2;
    for (const s of [m - w, m + w]) bx(s - 0.08, s + 0.08, 0, 0.22, FH + 0.6, H - 0.3, OR);
    for (let f = 1; f < N; f++) {
      bx(m - w, m + w, 0, 0.35, f * FH + 2.74, f * FH + 2.86, OR, true);
      bx(m - w, m + w, 0, 0.35, f * FH + 0.62, f * FH + 0.74, OR, true);
    }
    bx(6.6, L, 0, 5.9, 3.3, 3.4, '#6d4a3c', true);
    bx(6.63, L - 0.03, 0, 5.87, 3.4, 4.05, C.white);
    bx(6.56, L + 0.04, 0, 5.94, 3.42, 3.56, OR);
    bx(6.56, L + 0.04, 0, 5.94, 3.78, 3.92, OR);
    bx(6.5, L + 0.1, 0, 6, 4.05, 4.5, BLUE);
    // light rim and middle line on top of the porch
    for (const [s, t, o, z] of [
      [6.5, L + 0.1, 5.75, 6],
      [6.5, L + 0.1, 2.9, 3.1],
      [6.5, 6.75, 0, 5.75],
      [L - 0.15, L + 0.1, 0, 5.75],
    ])
      B.quad([...P(s, o), 4.53], [...P(t, o), 4.53], [...P(t, z), 4.53], [...P(s, z), 4.53], [0, 0, 1], '#c3cbd0');
    B.cyl(...P(9.9, 3.9), 0, 0.32, 3.3, '#7a4a3c', 12, 0.32, false);
    G.kind = GLASS.curtain;
    G.quad([...P(a, 0.05), 0.1], [...P(b, 0.05), 0.1], [...P(b, 0.05), 2.7], [...P(a, 0.05), 2.7], [...n, 0], '#8b6a55');
    G.kind = 0;
    bx(9, L, 0, 3.6, 0, 0.1, '#b7b0a0');
  }
  // ---- street side
  {
    const { L, u, n, P } = kit.edge(0),
      nn = [...n, 0],
      bx = (s, t, o, e, h, k, c, bt) => B.box(...P((s + t) / 2, (o + e) / 2), h, u, t - s, e - o, k - h, c, bt);
    const part = parts({ P }),
      small = { bay: 3.2, ww: 1.7, wh: 1.25, sill: 1.15, margin: 0.5 };
    part(0, 5.1, { ...small, ww: 1.9, bay: 3.6, margin: 0.7 });
    part(5.1, 13.4, { ...small, bay: 3.4 });
    part(13.4, 25.4, { bay: 3.8, ww: 3.4, wh: 1.7, sill: 0.9, margin: 0.3 });
    part(25.4, L, { ...small, bay: 3.2, margin: 0.7 });
    for (const s of [5.1, 13.4, 25.4]) bx(s - 0.3, s + 0.3, 0, 0.42, 0, H + 0.05, BLUE);
    bx(L - 1, L + 0.04, 0, 0.42, 0, H + 0.95, BLUE);
    for (let f = 1; f < N; f++) {
      const y = f * FH - 0.3;
      bx(1.1, L - 1, 0, 0.3, y, y + 0.5, OR, true);
      bx(13.7, 25.1, 0.3, 1, y + 0.1, y + 0.3, OR, true);
      // AC units stand on the ledge
      for (let k = 0; k < 4; k++)
        if ((f * 5 + k * 3) % 7 > 2) {
          const s = 15 + k * 2.9;
          bx(s - 0.45, s + 0.45, 0.42, 0.82, y + 0.32, y + 1, '#d5d7d4');
          B.quad(
            [...P(s - 0.36, 0.85), y + 0.4],
            [...P(s + 0.2, 0.85), y + 0.4],
            [...P(s + 0.2, 0.85), y + 0.94],
            [...P(s - 0.36, 0.85), y + 0.94],
            nn,
            '#3a4046',
          );
        }
    }
    for (const h of [0.45, 0.95]) bx(13.7, 25.1, 0.94, 0.98, 7 * FH - 0.0 + h, 7 * FH + h + 0.05, '#7d8388');
  }
  kit.porch(9, 0.52, 9, 2.1, 3.9, BLUE);
  // ---- roof. s along the street side from Gate 2, d into the building
  {
    const { u, n, P } = kit.edge(0),
      bx = (s, t, d, e, h, k, c) => B.box(...P((s + t) / 2, -(d + e) / 2), H + h, u, t - s, e - d, k - h, c);
    bx(21.4, 29.9, 2, 8.6, 0, 6.3, C.white);
    bx(21.2, 30.1, 1.8, 8.8, 6.3, 6.5, C.cream);
    bx(25, 26, 8.6, 8.68, 0.1, 2.1, '#5b6468');
    // rack of pipes beside the south room
    for (const s of [25.3, 26.1, 26.9, 27.7]) bx(s, s + 0.12, 12.5, 18, 0.2, 0.32, '#8a7a68');
    for (const [s, d] of [
      [10.6, 8.5],
      [10.6, 15.7],
      [10.6, 22.8],
      [21.3, 15.2],
      [21.3, 23.1],
    ])
      bx(s, s + 0.7, d, d + 0.7, 0, 0.9, C.cream);
    bx(4, 4.12, 4, 4.12, 0, 4.5, '#8b9094');
  }
  // stair block above wall 4. s along that wall, d into the building
  {
    const { L, u, P } = kit.edge(4),
      bx = (s, t, d, e, h, k, c) => B.box(...P((s + t) / 2, -(d + e) / 2), H + h, u, t - s, e - d, k - h, c),
      a = 0.1,
      b = L - 0.1,
      z = 6.2;
    bx(a, b, 0.1, z, 0, 4, C.white);
    bx(a, b, 0.1, 0.35, 4, 4.6, C.white);
    bx(a, b, z - 0.25, z, 4, 4.6, C.white);
    bx(b - 0.25, b, 0.35, z - 0.25, 4, 4.6, C.white);
    bx(b - 3.2, b - 2.95, 0.35, z - 0.25, 4, 4.6, C.white);
    bx(a, 3.3, 0.35, z - 0.25, 4, 4.58, C.cream);
    bx(4.6, 6.6, 4, z - 0.25, 4, 4.9, C.cream);
    bx(9, 10, z, z + 0.08, 0.1, 2.1, '#5b6468');
  }
  // white top on the roof edge
  kit.p.forEach((_, i) => {
    const { L, u, P } = kit.edge(i);
    B.box(...P(L / 2, -0.12), H + 0.9, u, L, 0.32, 0.1, C.white, true);
  });
}
