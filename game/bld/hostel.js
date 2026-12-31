// PCET girls hostel. Private: only its outside, nobody at the windows.
// SEEN (Street View, Mar 2026, lane on the west side and road at Gate 4): six floors, cream-white walls, orange box frames that stand out round every window, strong blue strips that lie
//  back in the wall with two small barred windows and blue drain pipes on every floor, small flat windows and a higher wall near the bend, a dark red pipe in the corner,
//  the sides of the window frames are a deeper orange than their front edge,
//  north end: plain wall, a line of windows with blue fields, a wide blue strip between two orange lines, plain wall.
// SEEN (Earth, Nov 2026): on the roof solar panels in blocks along the west side, stair rooms, grey sheet roofs.
// GUESS: the east side beyond what the gate shows, the entrance and its steps down to the path, the walls next to S. B. Patil Institute.
import { C, Batch, GLASS, rnd } from '../build.js';
import { rise } from '../land.js';
const P = [
  [17.3, 120.5],
  [6.4, 149.7],
  [9.4, 151.9],
  [9, 158.2],
  [7.2, 158.1],
  [6.1, 177.6],
  [19.9, 178.3],
  [20.8, 151.1],
  [28, 134.2],
  [23.3, 132.5],
  [27.2, 121.9],
  [18.6, 121],
];
const FL = 6,
  FH = 3.4,
  W = '#f2ebdb',
  B = '#4585cf',
  BD = '#3a72b4',
  O = '#f5ab60',
  OD = '#e58a4c',
  Y = '#f7b040',
  BAR = '#d8d3c2';
export default {
  id: 'hostel',
  name: 'PCET girls hostel',
  sure: true,
  p: P,
  o: { floors: FL, fh: FH, c: W, cap: W, blank: true, ownRoof: true },
};
// Each wall from its left end seen from outside: [what, width in m]. w framed window, b blue strip, f small flat window, n narrow window, v window with blue fields, e the same over the entrance, o orange line, s plain
const T = (t) => t.split(' ').map((q) => [q[0], +q.slice(1)]);
const WALLS = {
  4: T('w3.1 b2.1 w3.3 w3.3 b2.1 w2.7 f1.6 f1.6'),
  0: T('w2.7 b2.1 w2.7 w2.7 b2.1 w2.7 w2.7 b2.1 w2.7 w2.7 b2.1 w2.7'),
  5: T('s3.6 v2.1 o.35 b3.4 o.35 s3.9'),
  6: T('s2.6 w2.8 b2.1 w2.8 w2.8 b2.1 w2.8 w2.8 b2.1 w2.8'),
  7: T('w2.5 b1.8 w2.5 e4.8 w2.5 b1.8 w2.5'),
  8: T('s1.5 w2.6 s.9'),
  9: T('w2.8 b2.1 w2.8 s.6 w2.8 s.9'),
  1: T('s2.4 n1.3'),
  2: T('s1'),
  3: T('s1'),
};
const D = 0.3; // the white parts stand this far in front of the blue ones
export function more(kit) {
  const { B: p, G, edge, h: H } = kit,
    up = H + 0.9,
    LIT = () => (rnd() < 0.42 ? G.lamp : G);
  for (const i in WALLS) {
    const e = edge(+i),
      { L, u, n } = e,
      nn = [n[0], n[1], 0],
      Q = (s, o, h) => [...e.P(s, o), h];
    const face = (s, t, h, k, d, c, g = p) => g.quad(Q(s, d, h), Q(t, d, h), Q(t, d, k), Q(s, d, k), nn, c);
    const side = (s, h, k, d, f, c, q) => p.quad(Q(s, d, h), Q(s, f, h), Q(s, f, k), Q(s, d, k), [u[0] * q, u[1] * q, 0], c);
    const lie = (s, t, h, d, f, c, q) => p.quad(Q(s, d, h), Q(t, d, h), Q(t, f, h), Q(s, f, h), [0, 0, q], c);
    const glass = (s, t, h, k, d, kind = GLASS.grille, c = BAR) => {
      G.kind = kind;
      face(s, t, h, k, d, c, LIT());
      G.kind = 0;
    };
    // pipe with three sides
    const pipe = (s, d, h, k, c, r = 0.06) => {
      face(s - r, s + r, h, k, d + 2 * r, c);
      side(s - r, h, k, d, d + 2 * r, c, -1);
      side(s + r, h, k, d, d + 2 * r, c, 1);
    };
    // frame that stands out from the wall: one ring with depth, not four boxes
    const frame = (m, y) => {
      const a = m - 0.95,
        b = m + 0.95,
        h = y + 1,
        k = y + 2.2,
        r = 0.16,
        d = D + 0.34;
      face(a - r, b + r, k, k + r, d, O);
      face(a - r, b + r, h - r, h, d, O);
      face(a - r, a, h, k, d, O);
      face(b, b + r, h, k, d, O);
      lie(a - r, b + r, k + r, D, d, OD, 1);
      lie(a - r, b + r, h - r, D, d, OD, -1);
      side(a - r, h - r, k + r, D, d, OD, -1);
      side(b + r, h - r, k + r, D, d, OD, 1);
      lie(a, b, h, D, d, OD, 1);
      lie(a, b, k, D, d, OD, -1);
      side(a, h, k, D, d, OD, 1);
      side(b, h, k, D, d, OD, -1);
      glass(a, b, h, k, D + 0.03);
    };
    // white parts end in a mitre where two walls meet, so that corners are closed
    const mit = (j, q) => {
      if (!WALLS[j]) return 0;
      const v = edge(j).u,
        c = q > 0 ? u : v,
        f = q > 0 ? v : u;
      return D * Math.tan(Math.atan2(c[0] * f[1] - c[1] * f[0], c[0] * f[0] + c[1] * f[1]) / 2);
    };
    const N = kit.p.length,
      sum = WALLS[i].reduce((a, q) => a + q[1], 0);
    let s = 0,
      run = null;
    const close = (t, end) => {
      if (run === null) return;
      const a = run ? run : -mit((+i + 1) % N, -1),
        b = end ? L + mit((+i + N - 1) % N, 1) : t;
      face(a, b, 0, up, D, W);
      lie(a, b, up, 0, D, W, 1);
      if (run || !WALLS[(+i + 1) % N]) side(a, 0, up, 0, D, W, -1);
      if (!end || !WALLS[(+i + N - 1) % N]) side(b, 0, up, 0, D, W, 1);
      run = null;
    };
    for (const [k, w0] of WALLS[i]) {
      const w = (w0 / sum) * L,
        t = s + w,
        m = s + w / 2,
        deep = 'bveo'.includes(k);
      if (deep) close(s, false);
      else if (run === null) run = s;
      if (k === 'o') {
        face(s, t, 0, up, D + 0.2, Y);
        side(s, 0, up, 0, D + 0.2, Y, -1);
        side(t, 0, up, 0, D + 0.2, Y, 1);
      }
      if (k === 'b') {
        face(s, t, 0, up, 0.04, B);
        pipe(m + 0.05, 0.04, 0, up, BD);
        pipe(s + 0.12, 0.04, 0, up, BD);
        pipe(t - 0.12, 0.04, 0, up, BD);
        // drain pipes that come out of the wall and run down to the pipes at the sides
        for (let f = 0; f < FL; f++) {
          const y = f * FH;
          glass(s + w * 0.18, s + w * 0.18 + 0.52, y + 1.2, y + 2.05, 0.08);
          glass(t - w * 0.18 - 0.52, t - w * 0.18, y + 1.2, y + 2.05, 0.08);
          for (const [a, b] of [
            [s + 0.12, s + 0.55],
            [t - 0.12, t - 0.55],
          ])
            p.quad(Q(a, 0.17, y + 0.32), Q(b, 0.17, y + 0.68), Q(b, 0.17, y + 0.8), Q(a, 0.17, y + 0.44), nn, BD);
          face(m - 0.13, m + 0.23, y + 0.6, y + 0.7, 0.19, BD);
        }
        if (i !== '5') pipe(t + 0.14, D, 0, H + 0.2, '#ded7c6', 0.045);
      }
      for (let f = 0; f < FL; f++) {
        const y = f * FH;
        if (k === 'w' && !(i === '7' && !f && Math.abs(m - L / 2) < 4.5)) frame(m, y);
        if (k === 'f') {
          face(m - 0.72, m + 0.72, y + 1.2, y + 2.04, D + 0.04, O);
          glass(m - 0.62, m + 0.62, y + 1.3, y + 1.94, D + 0.08);
        }
        if (k === 'n') glass(m - 0.27, m + 0.27, y + 1.1, y + 2.1, D + 0.04);
        if (k === 'v' || (k === 'e' && f)) {
          face(s, t, y + 2.3, y + 3.45, 0.05, B);
          glass(
            k === 'v' ? s + 0.1 : m - 1.2,
            k === 'v' ? s + 1.5 : m + 1.2,
            y + (k === 'e' && f === 1 ? 1.4 : 1.05),
            y + 2.3,
            0.05,
            GLASS.grille,
          );
        }
      }
      if (k === 'v') face(s + 0.02, s + 0.1, 0, up, 0.09, Y);
      s = t;
    }
    close(L, true);
    if (i === '0') pipe(0.1, D, 0, up, '#7d3a34', 0.06);
    // the wall is higher over the small flat windows
    if (i === '4') p.box(...e.P(L - 1.95, D - 0.14), up - 0.01, u, 3.9, 0.3, 1.3, W);
  }
  roof(kit, H);
  kit.hang(7, 0.5, 4.3, 0.95, kit.board(4, 0.7, '#e9ece6', '#a87d18', 'PCET GIRLS HOSTEL'));
  kit.porch(7, 0.5, 4.6, 0.9, 3.6, B);
  // the building stands higher than the path: a landing below the porch and steps down to the ground
  const e = kit.edge(7),
    low = kit.b.y - rise(...e.P(e.L / 2, 2));
  if (low > 0.05)
    for (let k = 0; k < 3; k++) {
      const d = 1.55 + k * 0.3;
      p.box(...e.P(e.L / 2, d / 2), -low - 0.1, e.u, 4.6, d, low * (1 - k / 3) + 0.1, '#a8a294');
    }
}
function roof(kit, H) {
  const p = kit.B,
    S = new Batch(),
    A = kit.edge(4),
    E = kit.edge(0),
    room = (e, s, o, l, d, h, c, top) => {
      p.box(...e.P(s, o), H, e.u, l, d, h, c);
      p.box(...e.P(s, o), H + h, e.u, l + 0.5, d + 0.5, 0.18, top);
    };
  // tables of solar panels, tilted to the south
  const table = ([x, y], w) => {
    const q = (a, b, h) => [x + a, y + b, H + h],
      r = w / 2;
    S.quad(q(-r, -1, 0.5), q(r, -1, 0.5), q(r, 1, 1.15), q(-r, 1, 1.15), [0, -0.31, 0.95], '#1b2c4a');
    p.quad(q(-r, -1, 0.45), q(r, -1, 0.45), q(r, 1, 1.1), q(-r, 1, 1.1), [0, 0.31, -0.95], C.frame);
    p.box(x, y + 0.9, H, [1, 0], w - 0.4, 0.07, 1.08, C.frame);
    p.box(x, y - 0.9, H, [1, 0], w - 0.4, 0.07, 0.5, C.frame);
  };
  for (const s of [2.2, 5, 8.2, 11]) for (const o of [-3.4, -10.2]) table(A.P(s, o), 3.6);
  for (const s of [2.2, 4.7, 7.2, 9.7, 15, 17.5, 20, 22.5, 25, 27.5]) table(E.P(s, -3.6), 3.8);
  room(A, A.L - 0.2, -5.6, 5.4, 5.6, 2.9, W, '#cfc6b4');
  room(E, 12.6, -11, 5, 4.6, 2.9, W, '#cfc6b4');
  // grey sheet roofs on low walls
  room(E, 20.6, -8.3, 3.4, 3.6, 2.3, '#cfcabd', '#6f767c');
  room(E, 26.6, -7.9, 5.4, 3, 2.3, '#cfcabd', '#a5a8a8');
  kit.add(S.mesh(kit.mats.solar));
}
