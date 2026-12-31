// P. C. Polytechnic
// SEEN: video Qag5AIlTP3w 1:41 to 2:08 (2026, from Gate 1), Google Maps photos of the place (front and corner, no date on them), Street View Mar 2026 (end wall), Google Earth 14 Nov 2026 (roof):
//  3 floors. The top floor hangs out over the two below, a smooth white box with one long strip of 8 barred windows. Orange-yellow piers with a blue panel left of them,
//  metal slats over the porch, wide flat blue porch roof without posts in the third bay from the gate, steps with a steel rail, raised plant bed, name in grey letters with a round mark.
//  The end wall at the gate has no porch, and a red admission board beside the corner.
//  Both end walls (gate: Street View Mar 2026, middle block: photo Mar 2022): the top floor is a plain white box over a yellower wall, with one barred window between orange piers right under it.
//  Orange pier up to the corner near the middle block (Mar 2022), pipe beside the porch (front photo).
//  Roof: deep stair room with a blue edge, tank room with a blue front and one black tank on it (Mar 2022, Google Earth).
// GUESS: the back wall, the ground floor of the end near the middle block, the exact places of the end windows, how far the top floor hangs out at the ends, the size of the tank room.
import { GLASS, rnd } from '../build.js';
const W = '#efece3',
  O = '#f39a25',
  BL = '#3d84c2',
  DK = '#22282d',
  CR = '#ecdfba',
  Y = '#d8d2c0';
export default {
  id: 'poly',
  name: 'P. C. Polytechnic',
  sure: true,
  p: [
    [-98.8, -94.8],
    [-78.3, -70.9],
    [-68.9, -78.9],
    [-89.4, -102.8],
  ],
  o: { floors: 3, fh: 3.7, c: W, cap: W, ownRoof: true },
  per: {
    0: { bay: 3.6, ww: 2.2, bars: [[2.75, 0.14, 0.4, W]] },
    1: { bay: 4, ww: 1.2, wh: 1.3, c: CR, fl: { 1: { blank: true }, 2: { blank: true } } },
    2: { blank: true },
    3: { blank: true, c: CR },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G } = kit,
    { L, u, n, P } = kit.edge(2),
    nn = [n[0], n[1], 0];
  const q = (s, t, h, k, o, c, b = B) => b.quad([...P(s, o), h], [...P(t, o), h], [...P(t, o), k], [...P(s, o), k], nn, c),
    box = (s, t, h, k, o, c, from = 0) => B.box(...P((s + t) / 2, (o + from) / 2), h, u, t - s, o - from, k - h, c, true);
  const glass = (s, t, h, k, kind, c = '#c9ccca') => {
    G.kind = kind;
    q(s, t, h, k, 0.04, c, kind !== GLASS.louvre && rnd() < 0.4 ? G.lamp : G);
    G.kind = 0;
  };
  // the bays start at s0. OUT = front of the top floor, H1 = its underside
  const s0 = 1.35,
    st = (L - s0 - 1.5) / 8,
    OUT = 0.9,
    H1 = 6.95,
    at = (k) => s0 + k * st,
    e = at(8);
  // top floor
  box(0, L, 9.75, 12.03, OUT, W);
  box(0, L, H1, 8.2, OUT, W);
  box(0, s0, 8.2, 9.75, OUT, W);
  box(e, L, 8.2, 9.75, OUT, W);
  // piers of the two floors below stand back under it
  box(0, 1, 0, H1, 0.5, O);
  box(e, L, 0, H1, 0.45, O);
  // pipe beside the porch
  box(at(2) - 0.48, at(2) - 0.37, 0, H1, 0.56, '#d98618', 0.45);
  // end walls: the top floor over a yellower wall, one window between orange piers
  const end = (i, from, to, a, b, piers) => {
    const w = kit.edge(i),
      bar = (s, t, h, k, o, c) => B.box(...w.P((s + t) / 2, o / 2), h, w.u, t - s, o, k - h, c, true);
    bar(from, w.L + to, H1, 12.03, 0.15, W);
    for (const s of piers) bar(s, s + 0.45, 4.2, H1, 0.12, O);
    G.kind = GLASS.grille;
    G.quad([...w.P(a, 0.04), 4.95], [...w.P(b, 0.04), 4.95], [...w.P(b, 0.04), H1], [...w.P(a, 0.04), H1], [w.n[0], w.n[1], 0], '#c9ccca');
    G.kind = 0;
  };
  end(1, -OUT, 0, 5.05, 7.1, [4.6, 7.1, 10.9]);
  end(3, 0, OUT, 3.05, 5.25, [2.6, 5.25]);
  for (let k = 0; k < 8; k++) {
    const a = at(k),
      b = a + st,
      p = b - 0.48,
      side = k < 2 || k > 5;
    if (k < 7) box(p, b, 8.2, 9.75, 0.6, O);
    if (k < 7) box(p, b, 0, H1, 0.45, O);
    const blue = (h, z, o) => {
      box(a, a + 0.14, h, z, o, BL);
      box(p - 0.5, p, h, z, o, BL);
    };
    blue(8.2, 9.75, 0.3);
    glass(a + 0.14, p - 0.5, 8.2, 9.75, GLASS.grille);
    if (side) {
      blue(5.25, H1, 0.3);
      glass(a + 0.14, p - 0.5, 5.25, H1, GLASS.grille);
      blue(1.4, 3.1, 0.3);
      glass(a + 0.14, p - 0.5, 1.4, 3.1, GLASS.grille);
    } else {
      glass(a, p, 4.85, H1, GLASS.louvre, '#a8a59c');
      if (k !== 2) glass(a + 0.1, p - 0.1, 1.4, 3.1, GLASS.grille, '#8b8f90');
    }
  }
  // white slabs: the first two bays stand out more
  const d = at(2);
  box(1, d - 0.48, 3.1, 5.25, 0.62, W);
  box(1, d - 0.48, 0.5, 1.4, 0.62, W);
  box(d, at(6), 3.1, 4.85, 0.3, W);
  box(at(6), e, 3.1, 5.25, 0.3, W);
  box(at(3), e, 0, 1.4, 0.3, W);
  // door in the third bay: dark hall, steps, steel rail
  q(d, at(3) - 0.48, 0.6, 3.1, 0.05, DK);
  for (let k = 0; k < 4; k++) box(d + 0.05, at(3) - 0.5, k * 0.15, k * 0.15 + 0.15, 1.5 - k * 0.32, Y);
  for (const o of [1.35, 0.5]) {
    const z = ((1.5 - o) / 0.32) * 0.15;
    box(d + 0.1, d + 0.15, z, z + 0.95, o + 0.05, '#c9ced1', o);
  }
  for (const z of [0.5, 0.93]) {
    const a = [...P(d + 0.13, 1.38), z],
      b = [...P(d + 0.13, 0.45), z + 0.45];
    for (const f of [1, -1])
      B.quad(a, b, [b[0], b[1], b[2] + 0.06], [a[0], a[1], a[2] + 0.06], [u[0] * f, u[1] * f, 0], '#c9ced1');
  }
  // porch roof with the letter A of the block
  const c0 = d - 0.2,
    c1 = at(6) - 0.3,
    D = 3.5;
  box(c0, c1, 3.35, 4.15, D, BL);
  B.quad(
    [...P(c0 + 0.15, 0.1), 3.31],
    [...P(c1 - 0.15, 0.1), 3.31],
    [...P(c1 - 0.15, D - 0.15), 3.31],
    [...P(c0 + 0.15, D - 0.15), 3.31],
    [0, 0, -1],
    '#f3ecda',
  );
  {
    const m = c0 + 1.1,
      A = (s, h) => [...P(m + s, D + 0.04), h],
      r = '#c23a2b';
    B.quad(A(-0.3, 3.5), A(-0.17, 3.5), A(0.05, 4), A(-0.05, 4), nn, r);
    B.quad(A(0.3, 3.5), A(0.17, 3.5), A(-0.05, 4), A(0.05, 4), nn, r);
    B.quad(A(-0.15, 3.62), A(0.15, 3.62), A(0.12, 3.72), A(-0.12, 3.72), nn, r);
  }
  // low stone edge of the plant bed
  box(0.2, d - 0.3, 0, 0.3, 1.5, '#6f6a62', 1.3);
  for (const s of [0.2, d - 0.45]) box(s, s + 0.15, 0, 0.3, 1.3, '#6f6a62');
  q(0.35, d - 0.45, 0, 0.5, 0.03, Y);
  B.quad(
    [...P(0.35, 0), 0.24],
    [...P(d - 0.45, 0), 0.24],
    [...P(d - 0.45, 1.3), 0.24],
    [...P(0.35, 1.3), 0.24],
    [0, 0, 1],
    '#5a4431',
  );
  // name with a round toothed mark
  kit.hang(2, 14.1 / L, 10.85, OUT + 0.05, kit.words(10, 1.2, '#4b515b', 'P.C.POLYTECHNIC'));
  const disc = (r, o, c, t = 0) => {
    const v = (k) => {
      const a = (k * Math.PI) / 8,
        R = t && k % 2 ? r - t : r;
      return [...P(8.9 + Math.cos(a) * R, OUT + o), 10.85 + Math.sin(a) * R];
    };
    for (let k = 0; k < 16; k += 2) B.quad([...P(8.9, OUT + o), 10.85], v(k), v(k + 1), v(k + 2), nn, c);
  };
  disc(0.55, 0.04, '#4b515b', 0.1);
  disc(0.33, 0.08, '#d9d6cc');
  disc(0.17, 0.12, '#c2452f');
  // red admission board on the end wall, beside the corner
  {
    const w = kit.edge(3),
      m = w.L - 2.4;
    B.box(...w.P(m, 0.06), 2.7, w.u, 3.6, 0.12, 2.3, '#a8202c', true);
    kit.hang(3, m / w.L, 3.85, 0.16, kit.words(3.4, 2, '#f6f1e6', 'PIMPRI CHINCHWAD', 'UNIVERSITY', 'B.Tech'));
  }
  // roof: stair room with a blue edge, tank room, tanks
  const room = (s, o, w, d, h, c, top, t = 0.2) => {
    B.box(...P(s, o), 11.1, u, w, d, h, c);
    B.box(...P(s, o), 11.1 + h, u, w + 0.5, d + 0.5, t, top, true);
  };
  room(21, -6.3, 4.8, 6.6, 2.3, W, BL, 0.7);
  room(27.5, -8, 3.4, 3.2, 2.6, W, Y);
  B.box(...P(27.5, -8), 13.9, u, 2.8, 2.6, 1.3, W);
  q(26.1, 28.9, 14.15, 15.2, -6.66, '#3a9fc4');
  B.cyl(...P(27.9, -8.2), 15.2, 0.6, 1.1, '#1d1f22', 12);
  B.cyl(...P(27.9, -8.2), 16.3, 0.6, 0.2, '#1d1f22', 12, 0.25);
}
