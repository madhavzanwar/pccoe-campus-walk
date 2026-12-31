// Polytechnic middle block
// SEEN: Google Maps photo of the place, Dec 2026 (front from below) and Mar 2022 (whole front over the green ground), Google Earth 14 Nov 2026 (roof):
//  3 floors, cream walls, a slab line over every row of windows, narrow barred windows in groups of 4 between orange piers, thin cream fins between them,
//  one wide stair window in the middle, half arches under a deep blue parapet whose paint is washed out in streaks, brick red letters on a dark steel frame.
//  The end wall at Gate 1 is plain: cream with the slab lines and an orange pier at the front corner (Google Maps photo from Gate 1, no date).
//  The roof is bare apart from the stair room with its blue edge. The rooms and the turquoise tank above the parapet in the photo of 2022 belong to houses behind.
// GUESS: the back wall, the end at the long block, the ground floor behind the trees, the size of the stair room.
import { GLASS, rnd } from '../build.js';
import { INSIDE } from '../campus.js';
const W = '#f5ead2',
  PAN = '#f8f3e6',
  O = '#f39728',
  BL = '#3d84c2',
  SH = '#cabd9f',
  ST = '#262c33';
export default {
  id: 'mid',
  name: 'Polytechnic middle block',
  sure: true,
  p: [
    [-42.6, -27],
    [-31.6, -36.2],
    [-62.4, -72.8],
    [-73.5, -63.5],
  ],
  o: { floors: 3, fh: 3.6, c: W, cap: BL, blank: true, ownRoof: true },
};
// F = from one slab line to the next, S = thickness of the slab, TOP = under the blue parapet
const F = 3.23,
  S = 0.45,
  WH = 1.45,
  TOP = 10.46;
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G } = kit;
  // groups: how many windows between two orange piers, 0 = the stair. No groups = a plain wall
  const face = (i, groups, front) => {
    const { L, u, n, P } = kit.edge(i),
      nn = [n[0], n[1], 0],
      q = (s, t, h, k, o, c, b = B) => b.quad([...P(s, o), h], [...P(t, o), h], [...P(t, o), k], [...P(s, o), k], nn, c),
      slab = (h, k, o, c) => B.box(...P(L / 2, o / 2), h, u, L, o, k - h, c, true);
    const fin = (s, w, o, c, top = TOP) => {
      q(s - w / 2, s + w / 2, 0, top, o, c);
      for (const e of [-1, 1])
        B.quad(
          [...P(s + (e * w) / 2, 0), 0],
          [...P(s + (e * w) / 2, o), 0],
          [...P(s + (e * w) / 2, o), top],
          [...P(s + (e * w) / 2, 0), top],
          [u[0] * e, u[1] * e, 0],
          c,
        );
    };
    const glass = (s, t, h, k, kind) => {
      G.kind = kind;
      q(s, t, h, k, 0.03, '#5b5a55', rnd() < 0.4 ? G.lamp : G);
      G.kind = 0;
    };
    const N = groups.reduce((a, g) => a + (g || 2), 0),
      w = L / N;
    let x = 0;
    if (!groups.length) fin(0.28, 0.56, 0.42, O);
    groups.forEach((g, j) => {
      const e = x + (g || 2) * w;
      fin(j ? x : 0.28, 0.56, 0.42, O);
      for (let f = 0; f < 3; f++) {
        const top = (f + 1) * F - S,
          // behind the building the ground rises to 1.5 m at the Gate 1 end: the last ground floor windows there start higher
          low = top - (!front && !f && j > 6 ? 0.85 : WH);
        if (!g) {
          if (f || !front) glass(x + 0.28, e - 0.28, f ? low - 0.45 : low, top, GLASS.grille);
          continue;
        }
        for (let k = 0; k < g; k++) {
          const a = x + k * w + 0.16,
            b = a + w - 0.32;
          glass(a, b, low, top, GLASS.grille);
          if (front) {
            q(a, b, f * F, low, 0.14, PAN);
            B.quad([...P(a, 0), low], [...P(b, 0), low], [...P(b, 0.14), low], [...P(a, 0.14), low], [0, 0, 1], PAN);
          }
        }
      }
      for (let k = 1; k < g; k++) fin(x + k * w, 0.34, 0.3, W);
      if (front && g)
        for (let k = 0; k < g; k += 2) {
          const c = x + (k + 1) * w,
            r = w * 0.86,
            z = 0.72 / r;
          for (let m = 0; m < 8; m++) {
            const A = (m / 8) * Math.PI,
              D = A + Math.PI / 8,
              p = (t, r) => [...P(c - Math.cos(t) * r, 0.05), 3 * F + Math.sin(t) * r * z];
            B.quad(p(A, r), p(D, r), p(D, r - 0.1), p(A, r - 0.1), nn, SH);
          }
        }
      x = e;
    });
    fin(L - 0.28, 0.56, 0.42, O);
    for (let f = 1; f < 4; f++) slab(f * F - S, f * F, 0.55, W);
    slab(TOP, 11.74, 0.66, BL);
    // paint washed off by the rain
    for (let s = 0.2; s < L - 0.5; s += 0.15 + rnd() * (front ? 0.8 : 4)) {
      const b = 0.04 + rnd() * 0.13,
        d = 0.3 + rnd() * 0.9;
      q(s, s + b, 11.74 - d, 11.74, 0.69, ['#5a96c8', '#7aa6c9', '#9bbace'][(rnd() * 3) | 0]);
    }
  };
  face(1, [2, 4, 4, 4, 0, 4, 4, 4, 2], true);
  face(3, [2, 4, 4, 4, 0, 4, 4, 4, 2]);
  face(0, [3, 3]);
  face(2, []);
  const { L, u, n, P } = kit.edge(1),
    nn = [n[0], n[1], 0],
    M = L / 2;
  // door under a wide flat porch roof: blue edge with a white rim, cream below, square columns near the building, two-wheelers under it (SEEN, campus video still, 31 December 2026)
  B.box(...P(M, 2.6), 3.3, u, 9.6, 5.2, 0.95, BL, true);
  B.box(...P(M, 2.6), 4.25, u, 9.75, 5.35, 0.14, '#e9e4d6', true);
  B.box(...P(M, 2.6), 3.24, u, 9.5, 5.1, 0.07, '#efe6d0', true);
  for (const s of [-4.2, -1.9, 1.9, 4.2]) {
    B.box(...P(M + s, 1.9), -0.5, u, 0.5, 0.5, 3.8, '#efe6d0');
    B.box(...P(M + s, 1.9), 2.95, u, 0.66, 0.66, 0.3, '#efe6d0', true);
    INSIDE.push([P(M + s - 0.25, 1.9), P(M + s + 0.25, 1.9)]);
  }
  G.kind = GLASS.curtain;
  G.quad(
    [...P(M - 1.25, 0.06), 0.32],
    [...P(M + 1.25, 0.06), 0.32],
    [...P(M + 1.25, 0.06), 2.75],
    [...P(M - 1.25, 0.06), 2.75],
    nn,
    '#5d4a3a',
  );
  G.kind = 0;
  for (let k = 0; k < 2; k++) B.box(...P(M, 0.65 - k * 0.2), k * 0.16, u, 3.6, 1.3 - k * 0.4, 0.16, '#a8a294');
  // letters on a steel frame. The dark copy behind makes them look thick
  const Z = 11.74,
    T = ["PCET'S", 'P.C.POLYTECHNIC'];
  kit.hang(1, 0.5, Z + 2.95, 0.12, kit.words(10, 3.5, '#bb4537', ...T));
  kit.hang(1, 0.5, Z + 2.95, -0.06, kit.words(10, 3.5, '#6b2a26', ...T));
  const bar = (a, b) => {
    const d = [0, 0, 0.07];
    for (const e of [1, -1]) B.quad(a, b, [b[0], b[1], b[2] + d[2]], [a[0], a[1], a[2] + d[2]], [u[0] * e, u[1] * e, 0], ST);
  };
  for (const s of [-4.8, -2.7, 0, 2.7, 4.8]) {
    const h = Math.abs(s) > 4 ? 2.7 : 4.6,
      a = (o) => P(M + s, o);
    for (const o of [-0.2, -1.2]) B.box(...a(o), 10.8, u, 0.06, 0.06, h + Z - 10.8, ST);
    for (let z = 0; z < h - 0.6; z += 1.1) {
      bar([...a(-0.2), Z + z], [...a(-1.2), Z + z + 1]);
      bar([...a(-0.2), Z + z + 1.05], [...a(-1.2), Z + z + 1.05]);
    }
  }
  for (const [z, w] of [
    [1.35, 9.8],
    [2.65, 9.8],
    [4.4, 5.6],
  ])
    for (const o of [-0.2, -1.2]) B.box(...P(M, o), Z + z, u, w, 0.06, 0.06, ST, true);
  // roof: only the stair room with a deep blue edge
  B.box(...P(M, -4.6), 10.8, u, 5.6, 5, 1.7, W);
  B.box(...P(M, -4.6), 12.5, u, 6.1, 5.5, 0.7, BL, true);
}
