// S. B. Patil Institute of Management
// SEEN: the long front in Google Maps photos of Dec 2026 (south corner, entrance): 6 floors, orange strip with one deep window on each floor, cream walls with
//  one long barred window from the strip to the blue frame, white sills in the blue frame, red and white name board above a door with slatted sides, grey steps.
//  The whole width (second strip, north door) from a photo of Apr 2023, when it had 5 floors and open corridors. Its big red letters under the roof are not to be seen in the Dec 2026 photo, so they are left out.
//  South end: photo in the PCCOE gallery (no date) and one from Jan 2023: blank, a band on every floor, three strips, blue board on top of floor 5, a tin shed. Floor 6 starts 4 m further back.
//  The tin shed stands on short blocks with dark gaps, a poster and a low MBA board hang beside it (same gallery photo).
//  Short thin rods stick out of the wall above each window band, 3 low steps at the door, one white tank (photos on sbpatilmba.com, Jan 2024).
//  Roof: satellite picture of Nov 2026, with a blue sheet at both stair rooms.
// GUESS: the back (west) side, all sizes in metres, the depth of the shed, the number of rods and that they are still there with floor 6. The door in the middle is the way into seminar hall 403 in the game; the real one is the one with the name board.
import { C, GLASS, rnd, sign } from '../build.js';
const P = [
  [27.2, 121.9],
  [33.2, 124.1],
  [34.4, 119.7],
  [52, 74.8],
  [33.8, 68],
  [31.2, 75.1],
  [33.4, 75.9],
  [31.3, 81.3],
  [29.1, 80.5],
  [19.8, 104.9],
  [22.1, 105.8],
  [20.3, 110.6],
  [18, 109.7],
  [15.1, 117.2],
  [19.5, 118.8],
  [18.6, 121],
];
const F = 3.5,
  N = 6,
  H = F * N,
  ORANGE = '#f29c42',
  BAR = '#b8b09f',
  LO = 1.05,
  HI = 2.65,
  HIGH = { sill: 1.5, wh: 1 };
export default {
  id: 'sbp',
  name: 'S. B. Patil Institute of Management',
  sure: true,
  p: P,
  o: { floors: N, fh: F, band: [C.cream, 0.5], ledge: C.white, bay: 3.2, ww: 1.8, frame: BAR, ownRoof: true, roof: C.bright },
  per: {
    2: { blank: true, band: null, ledge: null },
    3: { blank: true, band: null, ledge: null },
    // back: the ground lies up to 0.95 m above the floor here, so the windows of the ground floor start higher
    8: { fl: { 0: HIGH } },
    10: { fl: { 0: HIGH } },
    12: { fl: { 0: HIGH } },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G } = kit;
  // a box and a window on a wall: from s to t along it, from h to k up, d metres in front
  const on = (i) => {
    const e = kit.edge(i),
      n = [...e.n, 0];
    return {
      ...e,
      box: (s, t, h, k, d, c, from = 0) => B.box(...e.P((s + t) / 2, from + d / 2), h, e.u, t - s, d, k - h, c, true),
      glass(s, t, h, k, d, kind, c = BAR) {
        const g = rnd() < 0.3 ? G.lamp : G,
          q = (a, z) => [...e.P(a, d), z];
        G.kind = kind;
        g.quad(q(s, h), q(t, h), q(t, k), q(s, k), n, c);
        G.kind = 0;
      },
    };
  };
  const f = on(2),
    L = f.L;
  // orange strips: posts and sills in front, the window lies deep between them
  for (const s of [1.7, L - 6]) {
    const e = s + 4.3,
      a = s + 1.1,
      b = e - 1.1;
    f.box(s, a, 0, H + 1.2, 0.55, ORANGE);
    f.box(b, e, 0, H + 1.2, 0.55, ORANGE);
    for (let i = 0; i <= N; i++) f.box(a, b, i ? i * F - 0.75 : 0, i < N ? i * F + 0.35 : H + 1.2, 0.55, ORANGE);
    for (let i = 0; i < N; i++) {
      f.box(a, b, i * F + 0.35, i * F + 1, 0.3, C.cream);
      f.glass(a, b, i * F + 1, i * F + F - 0.75, 0.08, GLASS.grille);
    }
  }
  // blue frame in the middle
  const m = L / 2,
    p = 3.4,
    q = 2.45;
  for (const [s, e] of [
    [m - p, m - q],
    [m + q, m + p],
  ])
    f.box(s, e, 0, H + 1.5, 0.65, C.blue);
  f.box(m - q, m + q, H - F + HI, H + 1.5, 0.65, C.blue);
  for (let i = 0; i < N; i++) {
    if (i) {
      f.box(m - q, m + q, i * F - 0.85, i * F - 0.25, 0.65, C.blue);
      f.box(m - q, m + q, i * F - 0.25, i * F + LO, 0.36, C.cream);
      f.glass(m - q, m, i * F + LO, i * F + HI, 0.08, GLASS.grille);
      f.glass(m, m + q, i * F + LO, i * F + HI, 0.08, GLASS.grille);
    }
  }
  f.box(m - q, m + q, 0, HI, 0.06, '#2b3a44');
  // the two fields between strip and frame. x counts from the strip towards the middle
  for (const [o, w] of [
    [6, 1],
    [L - 6, -1],
  ]) {
    const W = m - p - 6,
      X = (a, b) => (w > 0 ? [o + a, o + b] : [o - b, o - a]),
      D = 0.34,
      box = (a, b, ...r) => f.box(...X(a, b), ...r),
      glass = (a, b, ...r) => f.glass(...X(a, b), ...r);
    box(0, 1, 2.95, H + 0.9, D, C.cream);
    for (let i = 1; i <= N; i++) box(1, W, i > 1 ? (i - 1) * F + HI : 2.95, i < N ? i * F + LO : H + 0.9, D, C.cream);
    for (let i = 1; i < N; i++)
      for (let k = 0; k < 4; k++)
        glass(1 + ((W - 1) * k) / 4, 1 + ((W - 1) * (k + 1)) / 4, i * F + LO, i * F + HI, 0.08, GLASS.grille);
    // thin rods above each band
    for (let i = 1; i < N; i++)
      for (let k = 0; k < 4; k++) {
        const s = X(1 + ((W - 1) * (k + 0.5)) / 4, 0)[w > 0 ? 0 : 1],
          h = i * F + HI + 0.25,
          r = 0.025,
          q = (a, d, z) => [...f.P(s + a, d), h + z],
          rod = (a, b, c, d, n) => B.quad(a, b, c, d, n, '#77736a');
        rod(q(-r, D, -r), q(r, D, -r), q(r, 0.85, -r), q(-r, 0.85, -r), [0, 0, -1]);
        rod(q(-r, D, -r), q(-r, 0.85, -r), q(-r, 0.85, r), q(-r, D, r), [-f.u[0], -f.u[1], 0]);
        rod(q(r, D, -r), q(r, 0.85, -r), q(r, 0.85, r), q(r, D, r), [...f.u, 0]);
        rod(q(-r, 0.85, -r), q(r, 0.85, -r), q(r, 0.85, r), q(-r, 0.85, r), [...f.n, 0]);
      }
    // ground floor: door with slatted sides, then the long window
    box(0, 1.3, 0, 2.95, D, C.cream);
    box(4.9, 6, 0, 2.95, D, C.cream);
    box(6, W, 0, 0.9, D, C.cream);
    for (let k = 0; k < 3; k++) glass(6 + ((W - 6) * k) / 3, 6 + ((W - 6) * (k + 1)) / 3, 0.9, 2.95, 0.08, GLASS.grille);
    box(1.3, 4.9, 0, 0.3, D, '#a7a69f');
    box(2.35, 3.85, 0.3, 2.95, 0.08, '#1f2326');
    glass(1.3, 2.3, 0.3, 2.95, 0.12, GLASS.louvre, '#eceae2');
    glass(3.9, 4.9, 0.3, 2.95, 0.12, GLASS.louvre, '#eceae2');
    for (const x of [2.3, 3.85]) box(x, x + 0.08, 0.3, 2.95, 0.2, '#eceae2');
    // the ground at both doors is 0.1 to 0.3 m lower than the building stands
    for (let k = 0; k < 3; k++) box(0.9, 5.3, -0.5, k * 0.17 - 0.04, 1.35 - k * 0.34, '#8d8c86', D);
  }
  // in the game you go in here: a thin roof over the steps
  f.box(m - 3.7, m + 3.7, 3.45, 3.7, 2.2, C.blue);
  for (let k = 0; k < 3; k++) f.box(m - 3.7, m + 3.7, k * 0.15, k * 0.15 + 0.15, 3.5 - k * 0.35, '#a8a294', 0.02);
  kit.hang(
    2,
    8.95 / L + 0.004,
    3.5,
    0.42,
    sign('', 4.6, 0.75, { bg: '#eef0ee', ink: '#b52a2a', lines: ['S. B. PATIL INSTITUTE OF MANAGEMENT'] }),
  );
  // south end: bands, strips, blue board
  const e = on(3),
    T = 5 * F,
    E = e.L;
  for (let i = 1; i <= 5; i++) if (i < 5) e.box(0, E, i * F - 0.75, i * F, 0.1, C.cream);
  for (const s of [0.05, E * 0.4, E * 0.76]) e.box(s, s + 1.1, 0, T + 1.2, 0.5, ORANGE);
  e.box(0, E * 0.76 + 0.5, T - 0.9, T + 0.95, 0.22, C.blue);
  kit.hang(
    3,
    (E * 0.58 + 0.55) / E,
    T + 0.025,
    0.27,
    sign('', E * 0.36 - 1.16, 1.8, { bg: C.blue, ink: '#eceeec', lines: ["P.C.E.T.'s", 'S.B.P.I.M.'] }),
  );
  kit.hang(
    3,
    0.61,
    4.6,
    0.16,
    sign('', 3.6, 1.7, { bg: '#f2f3f1', ink: '#b52a2a', lines: ['S. B. PATIL', 'INSTITUTE OF MANAGEMENT'] }),
  );
  // poster and low board, without letters
  e.box(10.3, 13.2, 0.5, 2.6, 0.06, '#e9ebec', 0.02);
  e.box(10.3, 13.2, 2.25, 2.6, 0.02, '#2a5aa8', 0.08);
  e.box(16.2, 18.7, 0.25, 1.5, 0.06, '#eceded', 0.02);
  e.box(16.2, 18.7, 0.85, 1, 0.02, '#b52a2a', 0.08);
  // tin shed at the west half of the end, on two blocks. The ground is 0.55 m lower here than the building stands
  e.box(0.2, E * 0.4 - 0.1, -0.05, 2.62, 1, '#9b9e9d', 0.1);
  e.box(0, E * 0.4 + 0.1, 2.62, 2.74, 1.35, '#6f7473', 0.02);
  for (let s = 0.4; s < E * 0.4 - 0.2; s += 0.6) e.box(s, s + 0.1, -0.05, 2.62, 0.05, '#b4b7b5', 1.1);
  for (const s of [3.2, 5.6]) e.box(s, s + 1.4, -0.8, -0.05, 0.9, '#c9a660', 0.1);
  // roof: edge of floor 6 above the south end, two stair rooms, blue tin roofs, a tank
  const R = (s, o) => f.P(s, -o);
  B.box(...R(4, 8.6), H, f.n, 17, 0.2, 0.9, C.cream);
  for (const [s, o, l, w] of [
    [11, 6, 5.5, 5.5],
    [42, 7.5, 6, 5],
  ]) {
    B.box(...R(s, o), H, f.u, l, w, 2.7, C.cream);
    B.box(...R(s, o), H + 2.7, f.u, l + 0.5, w + 0.5, 0.18, C.white);
  }
  B.box(...R(10.8, 12.2), H, f.u, 5, 4.8, 2.2, C.cream);
  B.box(...R(10.8, 12.2), H + 2.2, f.u, 5.4, 5.4, 0.12, '#3f6fb0');
  B.box(...R(42, 9.3), H + 2.88, f.u, 5.4, 1.6, 0.1, '#3f6fb0');
  B.cyl(...R(42, 7.3), H + 2.88, 0.85, 1.4, '#e4e5e2', 12);
}
