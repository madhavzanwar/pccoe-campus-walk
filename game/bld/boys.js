// Boys hostel
// SEEN, lake side (Street View, Mar 2026): white wall in a grid of floor beams and columns with sliding windows and bars, 11 window columns in groups 2-2-3-2-2.
//  Between the groups tall brown strips: two fins, a recess with pipes and small bathroom windows, a brown cap at the top. Top floor: wide dark windows. Raised brown middle, dark red letters in two lines on a steel frame.
// SEEN, campus side (photo of Jan 2023): same groups, a wide white pier in the raised middle, open ground floor with white pillars. 14 floors with windows and the canteen floor = 15.
// SEEN (a contributor who knows the place, 31 December 2026): the front is level with Gate 4. Car park, canteen and balcony are at the back: boys_back.js. Canopy, doors and rail at the front: boys_front.js.
// SEEN, roof (Google Earth, Nov 2026): a solar field on each wing, two round white tanks on the grey middle part, small tanks at both ends.
// GUESS: both short sides (only a brown and a white part were seen).
import { INSIDE } from '../campus.js';
import { back } from './boys_back.js';
import { front, M0, M1 } from './boys_front.js';
import { Batch, C, GLASS, wall } from '../build.js';
import { rise } from '../land.js';
const FH = 2.95,
  N = 14,
  DARK = '#83746a',
  FIN = '#a39186',
  CAP = '#ae9f93',
  W = '#f4f4f0';
const b = {
  id: 'boys',
  name: 'Boys hostel',
  sure: true,
  p: [
    [39.1, 173.1],
    [95.4, 187.6],
    [99.3, 174.7],
    [43.1, 159.9],
  ],
  o: { floors: 15, fh: FH, c: W, cap: W, roof: '#d6d2c6', ownRoof: true },
  // all four walls are made in more(), group by group
  // gap: cull.js must not hide what stands in the car park
  per: { 0: { floors: 0 }, 1: { floors: 0 }, 2: { floors: 0, gap: [] }, 3: { floors: 0 } },
  noPlinth: [2], // open side of the car park
  // people can walk into the car park below the building (game.js)
  under: (x, y, h) => h < 3 && rise(x, y) < b.y - 2,
};
export default b;
// parts of a wall from left to right: b = brown strip, w = white with n windows of width ww, p = plain white pier
const WING = [
    ['w', 7.1, 2],
    ['b', 3.2],
    ['w', 7.1, 2],
    ['b', 3.2],
  ],
  turn = (q) => [...q].reverse(),
  SIDES = [
    [['b', 2.6], ...WING, ['w', 3.7, 1], ['w', 4.3, 1, 2.8], ['w', 3.7, 1], ...turn(WING), ['b', 2.6]],
    [
      ['p', 1.8],
      ['w', 7, 2],
      ['b', 9],
    ],
    [['b', 2.6], ...WING, ['w', 3.55, 1], ['p', 4.6], ['w', 3.55, 1], ...turn(WING), ['b', 2.6]],
    [
      ['b', 5],
      ['w', 7, 2],
      ['p', 9],
    ],
  ];
export function more(kit) {
  const { B, G, h: H } = kit,
    S = { B, G, N: G.lamp },
    box = (e, s, o, h, l, d, k, c) => B.box(...e.P(s, o + d / 2), h, e.u, l, d, k, c, true),
    face = (e, a, b, o, h, k, c, K = B) =>
      K.quad([...e.P(a, o), h], [...e.P(b, o), h], [...e.P(b, o), k], [...e.P(a, o), k], [...e.n, 0], c);
  SIDES.forEach((q, i) => {
    const e = kit.edge(i),
      long = i % 2 === 0,
      // the front has rooms down to the ground, the back starts above the canteen
      z0 = i === 0 ? 0 : FH,
      z = z0,
      floors = i === 0 ? N + 1 : N;
    let s = 0;
    q.forEach(([kind, w, n, ww], j) => {
      const a = s,
        b = j === q.length - 1 ? e.L : Math.min(e.L, s + w),
        m = (a + b) / 2;
      s = b;
      if (b - a < 0.1) return;
      if (kind === 'w') {
        // behind the canopy the windows start one floor higher
        const z = i === 0 && m > M0 && m < M1 ? FH : z0,
          floors = z ? N : N + 1;
        B.z0 = G.z0 = z;
        wall(S, e.P(a), e.P(b), {
          floors,
          fh: FH,
          c: W,
          margin: 0.25,
          bay: (b - a - 0.5) / n - 0.01,
          ww: ww || 1.95,
          wh: 1.3,
          sill: 1.2,
          frame: '#eceeec',
          ac: 0,
          bars: [[FH - 0.28, 0.28, 0.38, W]],
          fl: { [floors - 1]: { ww: 3.1, wh: 1.75, sill: 0.75, glass: GLASS.slide, frame: '#8d9294', bars: [] } },
        });
        B.z0 = G.z0 = 0;
        for (let k = 0; k <= n; k++)
          box(e, k === 0 ? a + 0.17 : k === n ? b - 0.17 : a + ((b - a) * k) / n, 0, z, k % n ? 0.42 : 0.34, 0.44, H - z, W);
      } else if (kind === 'p') {
        face(e, a, b, 0.03, z, H, W);
        if (long) box(e, m, 0, z, b - a, 0.5, H + 2.4 - z, W);
      } else if (!long) {
        face(e, a, b, 0.03, z, H, FIN);
        box(e, a + 0.25, 0, z, 0.5, 0.3, H + 0.4 - z, CAP);
        box(e, b - 0.25, 0, z, 0.5, 0.3, H + 0.4 - z, CAP);
      } else {
        // brown strip: dark recess, fins, pipes, small windows, cap
        const end = j === 0 || j === q.length - 1,
          f = 0.42;
        face(e, a, b, 0.03, z, H, DARK);
        for (const x of [a + f / 2, b - f / 2]) box(e, x, 0, z, f, 0.7, H - z, FIN);
        if (!end) box(e, m, 0, z, 0.6, 0.5, H - z, FIN);
        box(e, m, 0, H - 2.3, b - a + 0.06, 0.78, 2.75, CAP);
        for (const x of end ? [m] : [(a + f + m - 0.3) / 2, (b - f + m + 0.3) / 2]) {
          box(e, x + 0.3, 0.05, z, 0.13, 0.14, H - 2.3 - z, x < m || end ? '#7f8b92' : DARK);
          box(e, x - 0.32, 0.05, z, 0.1, 0.1, H - 2.3 - z, FIN);
          if (i === 0) {
            G.kind = GLASS.louvre;
            for (let k = 0; k < floors - 1; k++) face(e, x - 0.2, x + 0.18, 0.06, z + k * FH + 1.5, z + k * FH + 2.1, C.frame, G);
            G.kind = 0;
          }
        }
      }
    });
    // brown line over the top windows, below the white coping
    box(e, e.L / 2, 0, H - 0.38, e.L - 0.02, 0.33, 0.75, long ? CAP : W);
    if (i !== 2) INSIDE.push([e.a, e.b]);
    if (i === 0) front(kit, e);
    if (!long) face(e, 0, e.L, 0, 0, z, i === 3 ? FIN : W);
    if (i === 2) {
      box(e, e.L / 2, 0, z + 0.12, e.L, 0.5, 0.2, CAP);
      back(kit, e);
    }
  });
  // roof: f = part of the length from the west end, g = metres from the middle line towards the lake
  const e = kit.edge(2),
    R = (f, g) => e.P(e.L * f, -6.75 - g),
    mid = (e.L - 11.7) / 2 - 1.6,
    L0 = mid / e.L,
    L1 = 1 - L0,
    bx = (f, g, h, l, d, k, c) => B.box(...R(f, g), h, e.u, l, d, k, c, true);
  // raised middle: brown walls round a grey terrace
  for (const g of [-6.75, 6.75]) bx(0.5, g - Math.sign(g) * 0.1, H + 0.05, (L1 - L0) * e.L, 0.5, 3.05, CAP);
  for (const f of [L0, L1]) bx(f, 0, H + 0.05, 0.3, 13.2, 3.05, CAP);
  for (const g of [-6.75, 6.75]) bx(0.5, g - Math.sign(g) * 0.1, H + 3.1, (L1 - L0) * e.L + 0.2, 0.62, 0.16, W);
  bx(0.5, 0, H + 0.04, (L1 - L0) * e.L - 0.4, 12.8, 1.6, '#8b8378');
  for (const f of [0.46, 0.54]) {
    const q = R(f, 1.4);
    B.cyl(...q, H + 1.64, 1.15, 2, '#eceae2', 14);
    B.cyl(...q, H + 3.64, 1.15, 0.35, '#eceae2', 14, 0.3);
  }
  for (let k = 0; k < 5; k++) bx(0.44 + k * 0.03, -3.2, H + 1.64, 1.1, 1.6, 0.7, k % 2 ? '#8fa0ab' : '#6e7f8c');
  // solar fields on low steel tables
  const sun = new Batch(),
    T = (f0, f1, rows, n) => {
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < n; k++) {
          const w = (f1 - f0) / n,
            a = f0 + k * w + 0.0025,
            b = f0 + (k + 1) * w - 0.0025,
            d = 10.4 / rows,
            g = -5.2 + r * d + 0.25,
            g1 = g + d - 0.5,
            P = (f, g, h) => [...R(f, g), h];
          sun.quad(P(a, g, H + 1), P(b, g, H + 1), P(b, g1, H + 1.5), P(a, g1, H + 1.5), [0, 0, 1], '#22334d');
          B.quad(P(a, g, H + 0.97), P(b, g, H + 0.97), P(b, g1, H + 1.47), P(a, g1, H + 1.47), [0, 0, -1], C.frame);
          for (const f of [a + 0.004, b - 0.004]) bx(f, (g + g1) / 2, H, 0.08, 0.08, 1.2, C.frame);
        }
    };
  T(0.07, L0 - 0.045, 3, 5);
  T(L1 + 0.045, 0.9, 2, 6);
  if (kit.mats.solar) kit.add(sun.mesh(kit.mats.solar));
  for (const g of [-4, -1.2, 1.8, 4.4]) {
    bx(0.03, g, H, 1.5, 1.9, 1.1, '#dedbd0');
    bx(0.955, g, H, 2, 2, g > 3 ? 2.5 : 1.2, g > 3 ? W : '#cfcbbf');
  }
  for (const f of [L0 - 0.022, L1 + 0.022]) bx(f, 2.5, H, 1.7, 4.6, 2.6, W);
  // name on a steel frame, readable from the lake and from the campus
  for (const i of [0, 2]) {
    const q = kit.edge(i),
      n = 11,
      w = 13;
    for (let k = 0; k <= n; k++) box(q, q.L / 2 - w / 2 + (w * k) / n, -0.3, H + 3.2, 0.07, 0.07, 3.7, '#8b8f90');
    for (const h of [3.5, 5.1, 6.8]) box(q, q.L / 2, -0.32, H + h, w, 0.05, 0.06, '#8b8f90');
    kit.hang(i, 0.5, H + 5.05, 0.02, kit.words(12.8, 3.5, '#c4281c', 'P C E T', 'INSTITUTES'));
  }
}
