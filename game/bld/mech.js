// Mechanical and Civil
// SEEN: green front, entrance and canopy with the 9 (Google Maps panoramas inside the campus, Nov 2022 and Oct 2023); north end with the blue stair strip, its five tall windows and the door below, four small windows, the pipe and the raised box on the roof edge (Maps video, no date shown);
//  dark glass, bright blue posts, black rain stains on the slabs, two canopies (YouTube Qag5AIlTP3w 8:12 to 8:28, the newest);
//  roof of grey concrete with small stubs, stair block with a steel frame and a white sheet (Google Earth, 14 Nov 2026).
// GUESS: the back and the south end, the metres of every bay (measured by eye), the steps at the door in the blue strip, the height of the white sheet.
import { C, sign, rnd, GLASS } from '../build.js';
import { rise } from '../land.js';
import { back } from './mech_back.js';
import { BAYS, inWorkshop } from './mech_workshop.js';
const BLUE = '#2270b4',
  Y = C.yellow,
  FH = 3.8,
  small = { blank: false, bay: 3.6, ww: 1.4, wh: 1.2, sill: 1 };
export default {
  id: 'mech',
  name: 'Mechanical and Civil',
  sure: true,
  p: [
    [49.3, -83.8],
    [41.7, -142.1],
    [37.9, -141.7],
    [37.4, -145.9],
    [25.9, -144.4],
    [26.4, -139.9],
    [19.3, -139],
    [27, -80],
    [31.2, -80.6],
    [31.7, -77],
    [43.8, -78.6],
    [43.2, -83],
  ],
  o: { floors: 5, fh: FH, roof: '#aaa294', cap: '#e4e0d3', blank: true, ownRoof: true },
  noPlinth: [0], // the workshop at the back is open
  under: inWorkshop,
  // walls with floors:0 are drawn in more()
  per: {
    0: {
      gap: BAYS,
      blank: false,
      bay: 3.9,
      ww: 2,
      wh: 1.3,
      sill: 0.9,
      band: [Y, 1.2],
      pil: [
        [0, 1.4, Y],
        [1, 1.4, Y],
      ],
    },
    3: small,
    5: small,
    6: { floors: 0 },
    8: { floors: 0 },
    9: { floors: 0 },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  back(kit);
  const { B, G, h: H } = kit,
    W = -0.15;
  // for wall i: Q a flat piece, X a block. s, t = metres along the wall, h, k = heights, d, e = metres in front of it
  const on = (i) => {
    const e = kit.edge(i),
      { P, u, n } = e,
      Q = (s, t, h, k, d, c, bt = B) => bt.quad([...P(s, d), h], [...P(t, d), h], [...P(t, d), k], [...P(s, d), k], [...n, 0], c);
    return {
      ...e,
      Q,
      X: (s, t, h, k, d, e, c) => B.box(...P((s + t) / 2, (d + e) / 2), h, u, t - s, e - d, k - h, c, true),
      win(s, t, h, k, d, kind = GLASS.grille, frame = C.frame) {
        G.kind = kind;
        Q(s, t, h, k, d, frame, rnd() < 0.42 ? G.lamp : G);
        G.kind = 0;
      },
      // wall with rows of real holes: ys = [low, high] of each row, list = [from, to] of each window
      holes(s, t, h, k, d, c, ys, list, kind) {
        let y = h;
        for (const [a, b] of ys) {
          Q(s, t, y, a, d, c);
          let x = s;
          for (const [l, r] of list) {
            Q(x, l, a, b, d, c);
            x = r;
            const z = d - 0.14,
              q = (o, p, m) => B.quad([...P(...o), o[2]], [...P(...p), p[2]], [...P(p[0], z), p[2]], [...P(o[0], z), o[2]], m, c);
            q([l, d, a], [l, d, b], [...u, 0]);
            q([r, d, a], [r, d, b], [-u[0], -u[1], 0]);
            q([l, d, a], [r, d, a], [0, 0, 1]);
            this.win(l, r, a, b, z, kind);
          }
          Q(x, t, a, b, d, c);
          y = b;
        }
        Q(s, t, y, k, d, c);
      },
    };
  };
  // the green front: yellow frame, white slabs in front of the windows, yellow posts between them, two glass towers
  {
    const f = on(6),
      { L, Q, X, P, n } = f,
      T = [
        [13.2, 18.8],
        [36.5, 42.1],
      ],
      top = 4 * FH + 2.35;
    f.holes(
      0,
      L,
      0,
      H,
      W,
      C.cream,
      [0, 1, 2, 3, 4].map((k) => [k * FH + 0.8, k * FH + 2.3]),
      [
        [2.6, 4.6],
        [7.3, 9.4],
        [10.1, 12.3],
        [19.6, 21.4],
        [22, 24],
        [26.2, 28],
        [28.6, 30.4],
        [32.2, 34],
        [34.4, 36.2],
        [42.7, 44.7],
        [45.6, 47.8],
        [50.4, 52.5],
        [53.6, 55.8],
      ],
    );
    X(0.5, L - 0.5, top, H + 1.45, W, 0.72, Y);
    for (const [s, t, a, b] of [
      [0.5, 1.9, 1.9, 2.5],
      [L - 1.9, L - 0.5, L - 1.9, L - 2.5],
    ]) {
      X(s, t, 0, top, W, 0.72, Y);
      // the foot of the corner post is wider
      const m = Math.sign(b - a),
        { u } = f;
      B.quad([...P(a, 0.72), 0], [...P(b, 0.72), 0], [...P(b, 0.72), 2.5], [...P(a, 0.72), 3.2], [...n, 0], Y);
      B.quad([...P(b, W), 0], [...P(b, 0.72), 0], [...P(b, 0.72), 2.5], [...P(b, W), 2.5], [u[0] * m, u[1] * m, 0], Y);
      B.quad(
        [...P(b, W), 2.5],
        [...P(b, 0.72), 2.5],
        [...P(a, 0.72), 3.2],
        [...P(a, W), 3.2],
        [u[0] * m * 0.7, u[1] * m * 0.7, 0.7],
        Y,
      );
    }
    X(-0.04, 0.5, 0, H + 1.4, W, 0.5, C.cream);
    X(L - 0.5, L + 0.04, 0, H + 1.4, W, 0.5, C.cream);
    for (const [s, t] of [
      [1.9, 13.2],
      [18.8, 36.5],
      [42.1, L - 1.9],
    ])
      for (let k = 0; k < 4; k++) X(s, t, k * FH + 2.4, (k + 1) * FH + 0.7, W, 0.5, '#ebe7da');
    // the tops of the slabs are black from old rain water
    const dirt = (s, t, h, d, e) =>
      B.quad([...P(s, d), h], [...P(t, d), h], [...P(t, e), h], [...P(s, e), h], [0, 0, 1], '#77746b');
    for (const [s, t] of [
      [1.9, 13.2],
      [18.8, 36.5],
      [42.1, L - 1.9],
    ])
      for (let k = 0; k < 4; k++) dirt(s, t, (k + 1) * FH + 0.73, W, 0.44);
    for (const s of [5.4, 24.6, 30.8, 48.5]) {
      X(s, s + 0.95, 0, top, W, 0.2, Y);
      B.cyl(...P(s - 0.13, W + 0.14), 0, 0.09, top, Y, 6, 0.09, false);
    }
    // each glass tower: dark panes between two blue posts
    T.forEach(([s, t], j) => {
      const hi = top + 0.6,
        z = 0.78;
      X(s, s + 0.9, 0, hi, W, 0.92, BLUE);
      X(t - 0.9, t, 0, hi, W, 0.92, BLUE);
      G.kind = GLASS.curtain;
      Q(s + 0.9, t - 0.9, 4, hi, z, '#5d7583', G);
      G.kind = 0;
      // canopy, steps and door
      const o = j ? 3 : 3.5;
      X(s - 0.5, t + 0.5, 2.95, 4.45, 0.96, o, '#dedace');
      X(s + 0.9, t - 0.9, 0, 0.15, W, 1.5, '#a8a294');
      X(s + 0.9, t - 0.9, 0.15, 0.3, W, 1.1, '#a8a294');
      // more steps where the ground lies lower than the door
      const g = rise(...P((s + t) / 2, 2)) - kit.b.y;
      for (let z = -0.03, k = 1; z > g + 0.02; z -= 0.15, k++) X(s + 0.9, t - 0.9, g - 0.1, z, W, 1.5 + 0.35 * k, '#a8a294');
      dirt(s - 0.4, t + 0.4, 4.48, 0.96, o - 0.1);
      f.win(s + 1.6, t - 1.6, 0.3, 2.15, W + 0.04, GLASS.slide);
    });
    // the red 9 on the canopy
    for (const [a, b, h, k] of [
      [0, 0.42, 0.62, 0.72],
      [0, 0.42, 0.3, 0.4],
      [0, 0.42, 0, 0.1],
      [0, 0.1, 0.4, 0.62],
      [0.32, 0.42, 0.1, 0.62],
    ])
      Q(17 + a, 17 + b, 3.35 + h, 3.35 + k, 3.53, '#7c322e');
    const F = (s) => s / L;
    kit.hang(6, F(26.6), 3 * FH + 3.3, 0.54, kit.words(8, 0.95, '#3a4250', 'DEPT. OF CIVIL ENGG.'));
    kit.hang(6, F(27.4), 2 * FH + 3.3, 0.54, kit.words(10.5, 0.95, '#3a4250', 'DEPT. OF MECHANICAL ENGG.'));
    kit.hang(
      6,
      F(16),
      2.55,
      W + 0.05,
      sign('', 3.5, 0.72, {
        bg: '#1f7a4a',
        ink: '#ffffff',
        lines: ['MECHANICAL ENGINEERING - WING A', 'CIVIL ENGINEERING - WING B'],
      }),
    );
  }
  // north end: the stair block stands out, its side to the green is blue and full of stair windows
  const R = H + 1.4;
  {
    const f = on(8),
      l = f.L;
    f.holes(
      -0.04,
      l + 0.04,
      0,
      R,
      0.16,
      BLUE,
      [[0.12, 2.15], ...[1, 2, 3, 4, 5].map((k) => [k * FH - 1.5, k * FH + 0.6])],
      [[0.35, 2]],
      GLASS.slide,
    );
    // the top window reaches above the roof: its glass is in front of the parapet
    f.X(-0.04, l + 0.04, H + 0.9, R, -0.3, 0.15, BLUE);
    // steps from the ground up to the door
    const g = rise(...f.P(1.2, 0.8)) - kit.b.y;
    for (let z = 0.12, k = 0; z > g + 0.02; z -= 0.18, k++) f.X(0.2, 2.15, g - 0.1, z, 0.04, 0.5 + 0.35 * k, '#a8a294');
  }
  {
    const f = on(9),
      l = f.L,
      m = 6.6;
    f.holes(
      -0.04,
      l + 0.16,
      0,
      H,
      0.04,
      C.cream,
      [1, 2, 3, 4].map((k) => [k * FH - 0.3, k * FH + 0.95]),
      [[3.2, 5.4]],
    );
    f.X(-0.04, l + 0.16, H, R, -0.3, 0.04, C.cream);
    for (let k = 1; k < 5; k++) f.X(3, 5.6, k * FH + 1.05, k * FH + 1.13, 0.04, 0.6, BLUE);
    B.cyl(...f.P(8.3, 0.14), 0, 0.06, R, '#d9d5c8', 6, 0.06, false);
    // on the block: steel frame on one half, a raised box with a white sheet on the other
    for (let k = 0; k < 6; k++) f.X(m + 0.6 + k * 0.88, m + 0.7 + k * 0.88, R - 0.3, R - 0.18, -3.2, -0.3, '#6f767a');
    f.X(1.8, 6.4, R, R + 1.2, -3.5, 0.04, C.cream);
    f.X(0.2, m, R + 1.2, R + 1.3, -4, 0.1, '#dfe3e4');
  }
  // roof: stubs of columns in three rows, four low frames, a short wall
  {
    const { P, u } = kit.edge(6),
      L = 59.5,
      D = 22.3,
      at = (a, c) => P(a * L, -c * D);
    for (const [a, ...cs] of [
      [0.12, 0.43, 0.58],
      [0.24, 0.25, 0.44, 0.59],
      [0.32, 0.25, 0.45, 0.59],
      [0.44, 0.45, 0.59],
      [0.56, 0.45, 0.59],
      [0.67, 0.24, 0.44, 0.58],
      [0.74, 0.25, 0.44, 0.59],
      [0.87, 0.44, 0.58],
      [0.96, 0.6, 0.69],
    ])
      for (const c of cs) B.box(...at(a, c), H, u, 0.6, 0.6, 0.55, '#d2ccbe');
    for (const [a, c] of [
      [0.05, 0.78],
      [0.11, 0.77],
      [0.88, 0.16],
      [0.95, 0.16],
    ])
      B.box(...at(a, c), H + 0.2, u, 1.3, 3.2, 0.12, '#3b4043');
    B.box(...at(0.93, 0.42), H, u, 3.4, 0.25, 0.9, '#cfc9ba');
  }
}
