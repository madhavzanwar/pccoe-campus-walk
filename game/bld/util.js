// Concrete 3D printing lab, between the Academic building and Mechanical, and the small geotechnical shed at the end of the side road
// SEEN (campus video stills sent by a contributor, 31 December 2026): blue roller shutter towards the main road as high as the hall, blue edge above it, cream ribbed sheets above a row of windows on a cream wall,
//  a white wall with windows and a blue door on the side of Mechanical. Shed: white ribbed sheets, brown rusty roller shutter, four windows on a wall of grey blocks, roof that falls to one side.
// SEEN: grey corrugated sheet roof (Google Maps photo from the Mechanical roof, Jan 2023; Google Earth, 14 Nov 2026).
// GUESS: the exact outline, all heights, the south and the east side.
import { C, GLASS } from '../build.js';
import { INSIDE } from '../campus.js';
import { rise } from '../land.js';
const SHEET = '#e6e1d2',
  FOLD = '#d3cdbc',
  CREAM = '#ead9b4',
  BLUE = '#4a7395',
  FRAME = '#35617f',
  TIN = '#b3b5b1';
export default {
  id: 'util',
  name: 'Concrete 3D printing lab',
  sure: true,
  p: [
    [45.5, -81.2],
    [51.7, -81.9],
    [52.9, -71.2],
    [55.6, -71.5],
    [56.2, -66.4],
    [49.7, -65.6],
    [46.1, -69.7],
  ],
  o: { floors: 1, fh: 5.2, c: SHEET, cap: TIN, blank: true, ownRoof: true },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, p, b, h: H } = kit,
    face = (e, s, t, h, k, d, c, bt = B) =>
      bt.quad([...e.P(s, d), h], [...e.P(t, d), h], [...e.P(t, d), k], [...e.P(s, d), k], [...e.n, 0], c),
    folds = (e, s, t, h, k, c = FOLD, d = 0.05) => {
      for (let q = s + 0.1; q < t - 0.1; q += 0.3) face(e, q, Math.min(t, q + 0.13), h, k, d, c);
    },
    windows = (e, list, h, k, d = 0.06) => {
      G.kind = GLASS.slide;
      for (const [s, t] of list) face(e, s, t, h, k, d, C.frame, G);
      G.kind = 0;
    },
    TOP = H + 0.55;
  // side of the campus road north of it: wall, windows, sheets
  const north = kit.edge(4),
    door = kit.edge(5),
    west = kit.edge(6);
  face(north, 0, north.L, -0.6, 1.25, 0.05, CREAM);
  windows(
    north,
    [0, 1, 2, 3].map((k) => [0.25 + (k * (north.L - 0.5)) / 4, 0.15 + ((k + 1) * (north.L - 0.5)) / 4]),
    1.25,
    2.6,
  );
  folds(north, 0, north.L, 2.6, TOP);
  // roller shutter
  face(door, 0, door.L, -0.6, H - 0.35, 0.05, FRAME);
  for (let h = 0.02; h < H - 0.45; h += 0.24) {
    face(door, 0.32, door.L - 0.32, h, h + 0.2, 0.09, BLUE);
    face(door, 0.32, door.L - 0.32, h + 0.2, h + 0.24, 0.09, '#3b607d');
  }
  B.box(...door.P(door.L / 2, 0.16), H - 0.35, door.u, door.L + 0.1, 0.3, 0.95, '#2f6cc0', true);
  for (const s of [0.16, door.L - 0.16]) B.box(...door.P(s, 0.12), -0.2, door.u, 0.3, 0.22, H - 0.1, FRAME, true);
  // side of Mechanical
  face(west, 0, west.L, -0.6, 1.1, 0.05, CREAM);
  windows(
    west,
    [
      [0.5, 1.7],
      [1.8, 3],
      [4.4, 5.6],
      [7, 8.2],
      [8.4, 9.6],
    ],
    1.1,
    2.6,
  );
  face(west, 3.2, 4.2, 0, 2.3, 0.07, '#4f7ba6');
  folds(west, 0, west.L, 2.6, TOP);
  for (const i of [0, 1, 2, 3]) folds(kit.edge(i), 0, kit.edge(i).L, 1.2, TOP);
  // low wall of sheets and a ribbed roof that falls to the east
  p.forEach((a, i) => {
    const e = kit.edge(i);
    face(e, 0, e.L, H - 0.05, TOP, 0.03, SHEET);
  });
  const u = [0.0995, 0.995],
    v = [0.995, -0.0995],
    at = (s, d, h) => [45.3 + v[0] * s + u[0] * d, -81.3 + v[1] * s + u[1] * d, h],
    N = 18;
  for (const [s0, s1, d0, d1] of [
    [-0.2, 6.6, -0.2, 10.6],
    [0.2, 9.8, 10.6, 15.6],
  ])
    for (let i = 0; i < N; i++) {
      const a = s0 + ((s1 - s0) * i) / N,
        c = s0 + ((s1 - s0) * (i + 1)) / N,
        z = (s, k) => TOP + 0.12 + (6.6 - s) * 0.04 + (k % 2 ? 0.07 : 0);
      B.quad(
        at(a, d0, z(a, i)),
        at(c, d0, z(c, i + 1)),
        at(c, d1, z(c, i + 1)),
        at(a, d1, z(a, i)),
        [0, 0, 1],
        i % 2 ? '#a5a8a5' : '#c3c5c1',
      );
    }

  // ---- geotechnical shed at the end of the side road: s along its front from north to south, d behind the front
  {
    const O = [71.2, -58.2],
      f = [-0.13, -0.9915],
      g = [0.9915, -0.13],
      W = 6.3,
      D = 7.5,
      zero = rise(O[0] + f[0] * 3, O[1] + f[1] * 3) - b.y,
      P = (s, d, h) => [O[0] + f[0] * s + g[0] * d, O[1] + f[1] * s + g[1] * d, zero + h],
      roof = (s) => 3.75 - s * 0.1,
      q = (s, t, h, k, d, c, bt = B) => bt.quad(P(s, d, h), P(t, d, h), P(t, d, k), P(s, d, k), [-g[0], -g[1], 0], c),
      end = (s, dir) =>
        B.quad(P(s, 0, -0.8), P(s, D, -0.8), P(s, D, roof(s)), P(s, 0, roof(s)), [f[0] * dir, f[1] * dir, 0], '#dedbd0');
    end(0, -1);
    end(W, 1);
    B.quad(P(0, 0, -0.8), P(W, 0, -0.8), P(W, 0, roof(W)), P(0, 0, roof(0)), [-g[0], -g[1], 0], '#e4e2da');
    B.quad(P(0, D, -0.8), P(W, D, -0.8), P(W, D, roof(W)), P(0, D, roof(0)), [...g, 0], '#dedbd0');
    for (let s = 0.1; s < W - 0.1; s += 0.3) q(s, s + 0.13, 2.35, roof(s) - 0.04, -0.03, '#cfccc2');
    // rusty shutter, blocks, windows
    q(0.2, 3.5, -0.1, 2.35, -0.05, '#4c3a30');
    for (let h = 0; h < 2.2; h += 0.13)
      q(0.3, 3.4, h, h + 0.11, -0.07, ['#96633f', '#8a5938', '#a16f49'][Math.round(h * 7.7) % 3]);
    q(3.6, W - 0.1, -0.5, 1, -0.05, '#c9c6bd');
    for (const h of [0.25, 0.5, 0.75]) q(3.6, W - 0.1, h, h + 0.02, -0.06, '#a5a299');
    G.kind = GLASS.slide;
    for (const [s, t] of [
      [3.75, 4.85],
      [5.05, 6.15],
    ])
      q(s, t, 1.05, 2.25, -0.06, C.frame, G);
    G.kind = 0;
    q(0.35, 1.05, 2.55, 2.95, -0.08, '#2c5c96');
    q(1.7, 2.6, 2.7, 2.95, -0.08, '#b5554a');
    B.quad(
      P(-0.25, -0.35, roof(0) + 0.06),
      P(W + 0.25, -0.35, roof(W) + 0.06),
      P(W + 0.25, D + 0.2, roof(W) + 0.06),
      P(-0.25, D + 0.2, roof(0) + 0.06),
      [0, 0, 1],
      '#c9cbc8',
    );
    B.quad(
      P(-0.25, -0.35, roof(0) - 0.02),
      P(W + 0.25, -0.35, roof(W) - 0.02),
      P(W + 0.25, -0.35, roof(W) + 0.06),
      P(-0.25, -0.35, roof(0) + 0.06),
      [-g[0], -g[1], 0],
      '#8f9492',
    );
    const c = [P(0, 0, 0), P(W, 0, 0), P(W, D, 0), P(0, D, 0)].map((k) => k.slice(0, 2));
    c.forEach((a, i) => INSIDE.push([a, c[(i + 1) % 4]]));
  }
}
