// Houses and lanes beside the Architecture college, the long block and the girls hostel
// SEEN from above (Google Earth 14 Nov 2026, Google Maps 2026): a quiet housing colony without a street of shops. Lanes 1 to 3 run from the lane at the campus wall between the houses.
//  A long double row of flats with grey roofs, a dark gap in the middle and five stair rooms. Beside it a row of small houses with brown roofs, blue sheets and a red-tiled one.
//  Two more rows with white and brown roofs, solar panels and big blue-grey sheets. Cream flat roofs with stair rooms near the campus wall. Three blocks of flats with a yard in the north.
// SEEN (Street View Mar 2026, from the lane at -70,33 to the north-east): row houses A-12, A-13 and the next one. White walls with black stains, upper floor that stands out over the ground floor,
//  windows in red-brown frames with grilles, a red-brown band under each floor, roof rooms, air conditioners and dishes on the parapet, solar panels. In front a cream wall 1 m high with a red-brown top,
//  black fence with gold tips or a green net with bushes, two narrow black and gold gates side by side, a tiled ramp, a strip for parking with motorbikes, one under a cover.
// SEEN (photo of Nov 2021, open ground beside the college wall): stone wall of 1 m, small white guard room with steps, frame of rusty posts with insulators. GUESS: their exact place.
// SEEN (Street View Nov 2024, at -18,49): dirty cream walls of 2 floors, brown bands over barred windows, a porch of dark sheet on thin steel posts, low yard walls, plants.
// GUESS: the number of floors, balconies, doors and gates of the other houses.
import { ccw, inside } from '../build.js';
import { centre } from '../campus.js';
import { wide } from '../hood.js';
import { dist, seg } from '../lay.js';

export const AREA = [
  [-30, -5],
  [32, 63],
  [17, 100],
  [3, 141],
  [0, 182],
  [-60, 172],
  [-100, 60],
  [-97, 25],
  [-62, 24],
];
const CREAM = '#ddd6c6',
  WHITE = '#dfdedb',
  GREY = '#c3beb2',
  SAND = '#dacdb2',
  PINK = '#dfd2c6',
  GREEN = '#d8dad0',
  BLUE = '#d3d8db',
  BROWN = '#74493f',
  STEEL = '#8f9599',
  DARK = '#24282b',
  SHEET = '#8096b4',
  TILE = '#a5573f',
  SLAB = '#b5ab99',
  EARTH = '#a08c70',
  IRON = '#1d1f21',
  GOLD = '#c9a13b',
  LEAF = ['#3f5a2a', '#4f6b31', '#35502b', '#5b7436'];
// Single houses: middle on the map, then what is special. top: things on the roof
const HOUSES = [
  [18, 62, { floors: 2, c: CREAM, band: BROWN, top: 'stair tank', car: 1 }],
  [11, 55, { floors: 3, c: SAND, band: WHITE, top: 'stair tank tank', bike: 1 }],
  [11, 76, { floors: 3, c: WHITE, band: '#7c7482', top: 'stair tank shade', sheet: '#7d7295', bike: 1 }],
  [4, 70, { floors: 2, c: GREEN, band: BROWN, top: 'tank' }],
  [-2, 62, { floors: 3, c: WHITE, band: BROWN, top: 'stair tank', roof: '#cfcabd' }],
  [5, 47, { floors: 1, c: PINK, band: BROWN, top: 'tank', bike: 1 }],
  [-16, 51, { floors: 2, c: CREAM, band: BROWN, top: 'solar tile', roof: '#cfcabd', bike: 1, car: 1 }],
  [-10, 34, { floors: 2, c: CREAM, band: '#5d7a8e', top: 'solar solar tank', bike: 1 }],
  [-24, 37, { floors: 2, c: PINK, band: BROWN, top: 'tin', sheet: SHEET }],
  [-28, 13, { floors: 2, c: SAND, band: BROWN, top: 'stair tile tank', car: 1 }],
  [-7, 72, { floors: 2, c: CREAM, band: BROWN, top: 'stair tank', roof: '#a58a72' }],
  [-24, 77, { floors: 2, c: WHITE, band: BROWN, top: 'stair tank' }],
  [-18, 85, { floors: 3, c: SAND, band: BROWN, top: 'stair tank tank' }],
  [-12, 92, { floors: 2, c: WHITE, band: '#6f8272', top: 'stair tank' }],
  [-6, 98, { floors: 3, c: PINK, band: BROWN, top: 'stair tile tank' }],
  [0, 105, { floors: 2, c: CREAM, band: BROWN, top: 'stair tank', car: 1 }],
  [-3, 121, { floors: 2, c: SAND, band: BROWN, top: 'stair tile tank', bike: 1 }],
  [-9, 112, { floors: 2, c: WHITE, band: '#5d7a8e', top: 'tin', sheet: '#a3b1c4' }],
  [-15, 105, { floors: 2, c: BLUE, band: WHITE, top: 'tin solar', sheet: SHEET }],
  [-21, 98, { floors: 3, c: CREAM, band: BROWN, top: 'stair tank' }],
  [-29, 89, { floors: 2, c: WHITE, band: BROWN, top: 'stair tank tank', roof: '#d2cdc0' }],
  [-43, 98, { floors: 3, c: WHITE, band: BROWN, top: 'shade tank', sheet: '#4f7fc0', roof: '#d2cdc0' }],
  [-32, 108, { floors: 3, c: CREAM, band: BROWN, top: 'stair tank' }],
  // blue sheet roof between lane 1 and the north lane
  [-16, 135, { floors: 2, c: WHITE, band: BROWN, top: 'tin', sheet: '#6f93c4' }],
  [-20, 122, { floors: 3, c: SAND, band: BROWN, top: 'stair tank tank' }],
];

export function build(kit) {
  const { B, G, GLASS, rnd, solids, level, sign } = kit;
  const pick = (l) => l[(rnd() * l.length) | 0];
  const shapes = [...kit.houses];
  const outside = kit.roads.filter((r) => !r[2]).map((r) => ({ q: r[3], w: wide(r) / 2 }));
  // free metres from a point to the edge of the nearest road
  const gapTo = (x, y) => Math.min(...outside.map((r) => dist(x, y, r.q) - r.w));
  const free = (x, y, own) => gapTo(x, y) > 0.12 && !shapes.some((p) => p !== own && inside(x, y, p));
  // Some houses of the open map reach up to 1.8 m into a lane. Their walls move back until they stand beside the asphalt.
  // The points are changed in place: game.js makes the solid walls from the same points later, so people do not run into air.
  const clear = (p, room = 0.35) => {
    for (let go = 0; go < 8; go++) {
      let low = room - 0.01,
        at;
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length];
        for (let t = 0; t < 1; t += 0.04) {
          const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
            g = gapTo(...q);
          if (g < low) [low, at] = [g, q];
        }
      });
      if (!at) break;
      let to,
        far = 1e9;
      for (const { q, w } of outside)
        for (let i = 0; i < q.length - 1; i++) {
          const s = seg(...at, q[i], q[i + 1]),
            d = Math.hypot(s[0] - at[0], s[1] - at[1]);
          if (d - w < far) [far, to] = [d - w, [(s[0] - at[0]) / d, (s[1] - at[1]) / d]];
        }
      // the wall that looks at the lane most
      const walls = p.map((a, i) => {
          const b = p[(i + 1) % p.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
          return { a, b, n, f: n[0] * to[0] + n[1] * to[1] };
        }),
        w = walls.reduce((m, w) => (w.f > m.f ? w : m)),
        d = (room - low) / w.f;
      for (const q of [w.a, w.b]) {
        q[0] -= w.n[0] * d;
        q[1] -= w.n[1] * d;
      }
    }
    return p;
  };
  // the row at the lane in the south-west has a strip for parking in front
  for (const p of shapes) if (p.length < 7) clear(p, Math.hypot(centre(p)[0] + 53, centre(p)[1] - 33) < 3 ? 1.9 : 0.4);
  const near = (x, y) => shapes.find((p) => Math.hypot(centre(p)[0] - x, centre(p)[1] - y) < 4);

  // a colour made darker
  const dark = (c, f) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(c.slice(i, i + 2), 16) * f)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  // a thin plate that is seen from both sides: along the wall from s to t, or away from it from o to o2
  const plate = (e, s, t, h, k, o, c, o2 = o) => {
    const q = [
      [...e.P(s, o), h],
      [...e.P(t, o2), h],
      [...e.P(t, o2), k],
      [...e.P(s, o), k],
    ];
    const m = o === o2 ? e.n : e.u;
    B.quad(...q, [...m, 0], c);
    B.quad(...q, [-m[0], -m[1], 0], c);
  };

  // windows without a hole in the wall, for walls that are only seen from far away
  const farWindows = (e, floors, fh, bay, from = 0, w = 1.5) => {
    const n = Math.floor((e.L - 1.6) / bay) || (e.L > 4 ? 1 : 0),
      lit = [G, G, G.lamp];
    G.kind = GLASS.grille;
    for (let f = from; f < floors; f++)
      for (let i = 0; i < n; i++) {
        const s = 0.8 + ((e.L - 1.6) / n) * (i + 0.5),
          h = f * fh + 1;
        pick(lit).quad(
          [...e.P(s - w / 2, 0.03), h],
          [...e.P(s + w / 2, 0.03), h],
          [...e.P(s + w / 2, 0.03), h + 1.3],
          [...e.P(s - w / 2, 0.03), h + 1.3],
          [...e.n, 0],
          '#c5c4bc',
        );
      }
    G.kind = 0;
  };

  // ---- small things ----
  const bush = (x, y, h, r) => {
    const c = pick(LEAF);
    B.cyl(x, y, h, r * 0.6, r * 0.6, c, 5, r, false);
    B.cyl(x, y, h + r * 0.6, r, r * 0.55, c, 5, r * 0.3, false);
  };
  const weed = (x, y) => {
    for (let k = 0; k < 3; k++) {
      const a = rnd() * 6.28,
        [u, v] = [Math.cos(a), Math.sin(a)],
        r = 0.12 + rnd() * 0.16,
        q = [
          [x, y, 0],
          [x + u * 0.05, y + v * 0.05, 0],
          [x + u * r + v * 0.05, y + v * r - u * 0.05, 0.2 + rnd() * 0.2],
          [x + u * r - v * 0.05, y + v * r + u * 0.05, 0.2 + rnd() * 0.2],
        ],
        c = pick(LEAF);
      B.quad(...q, [-u, -v, 0.8], c);
      B.quad(...q, [u, v, -0.8], c);
    }
  };
  const oleander = (x, y, h, z) => {
    bush(x, y, h, z);
    const c = pick(['#d9668c', '#d9668c', '#e7e2dc']);
    for (let k = 0; k < 6; k++) {
      const a = rnd() * 6.28,
        w = 0.06,
        X = x + Math.cos(a) * z,
        Y = y + Math.sin(a) * z,
        q = h + z * (0.65 + rnd() * 0.5),
        [u, v] = [-Math.sin(a) * w, Math.cos(a) * w];
      B.quad(
        [X - u, Y - v, q],
        [X + u, Y + v, q],
        [X + u, Y + v, q + 0.1],
        [X - u, Y - v, q + 0.1],
        [Math.cos(a), Math.sin(a), 0.3],
        c,
      );
    }
  };
  // a motorbike under a dark cover
  const covered = (x, y, u) => {
    const line = [
        [-0.98, 0.1],
        [-0.9, 0.72],
        [-0.3, 0.84],
        [0.3, 0.82],
        [0.52, 1.12],
        [0.72, 1.02],
        [1, 0.1],
      ],
      P = (s, o, h) => [x + u[0] * s + u[1] * o, y + u[1] * s - u[0] * o, h],
      c = '#2f3348';
    for (let k = 0; k < line.length - 1; k++) {
      const [[s, h], [t, z]] = [line[k], line[k + 1]];
      B.quad(P(s, -0.14, h), P(t, -0.14, z), P(t, 0.14, z), P(s, 0.14, h), [u[0] * (h - z), u[1] * (h - z), Math.abs(t - s)], c);
      for (const f of [1, -1])
        B.quad(P(s, 0.34 * f, 0.08), P(t, 0.34 * f, 0.08), P(t, 0.14 * f, z), P(s, 0.14 * f, h), [u[1] * f, -u[0] * f, 0.3], c);
    }
  };
  const dish = (P, s, o, h) => {
    const [x, y] = P(s, o);
    B.box(x, y, h, [1, 0], 0.05, 0.05, 0.5, STEEL);
    for (let k = 0; k < 6; k += 2) {
      const v = (i) => {
        const a = (i * Math.PI) / 3;
        return [x + Math.cos(a) * 0.34, y - 0.12 - Math.sin(a) * 0.12, h + 0.65 + Math.sin(a) * 0.32];
      };
      for (const f of [1, -1]) B.quad([x, y, h + 0.65], v(k), v(k + 1), v(k + 2), [0, -0.9 * f, 0.4 * f], '#c9c9c4');
    }
  };
  // a barred window in a frame that stands out from the wall. o = how far the wall itself stands in front of e
  const framed = (e, s, h, w, H, o, c = BROWN) => {
    const d = o + 0.14,
      b = 0.13,
      q = (l, m, z, y, k, f, cc) =>
        B.quad(
          [...e.P(l, f), z],
          [...e.P(m, k), z],
          [...e.P(m, k), y],
          [...e.P(l, f), y],
          l === m ? [...e.u, 0] : [...e.n, 0],
          cc,
        );
    G.kind = GLASS.grille;
    pick([G, G, G.lamp]).quad(
      [...e.P(s - w / 2, o + 0.1), h],
      [...e.P(s + w / 2, o + 0.1), h],
      [...e.P(s + w / 2, o + 0.1), h + H],
      [...e.P(s - w / 2, o + 0.1), h + H],
      [...e.n, 0],
      '#4a4644',
    );
    G.kind = 0;
    q(s - w / 2 - b, s + w / 2 + b, h - b, h, d, d, c);
    q(s - w / 2 - b, s + w / 2 + b, h + H, h + H + b, d, d, c);
    q(s - w / 2 - b, s - w / 2, h, h + H, d, d, c);
    q(s + w / 2, s + w / 2 + b, h, h + H, d, d, c);
    for (const k of [-1, 1]) plate(e, s + k * (w / 2 + b), s + k * (w / 2 + b), h - b, h + H + b, o, c, d);
    for (const [z, up] of [
      [h - b, -1],
      [h, 1],
      [h + H, -1],
      [h + H + b, 1],
    ])
      B.quad(
        [...e.P(s - w / 2 - b, o), z],
        [...e.P(s + w / 2 + b, o), z],
        [...e.P(s + w / 2 + b, d), z],
        [...e.P(s - w / 2 - b, d), z],
        [0, 0, up],
        c,
      );
  };
  const pot = (x, y, h) => {
    B.cyl(x, y, h, 0.12, 0.26, '#9c5638', 5, 0.17, false);
    bush(x, y, h + 0.24, 0.24);
  };
  const bike = (x, y, u) => {
    const at = (s) => [x + u[0] * s, y + u[1] * s],
      c = pick(['#7d2421', '#24282d', '#2d4a74', '#5c6064']);
    for (const s of [-0.62, 0.62]) B.box(...at(s), 0.02, u, 0.54, 0.1, 0.54, '#1b1c1e');
    B.box(...at(0), 0.32, u, 0.75, 0.24, 0.36, '#3a3d40', true);
    B.box(...at(0.2), 0.66, u, 0.55, 0.26, 0.2, c, true);
    B.box(...at(-0.38), 0.72, u, 0.7, 0.24, 0.1, '#17181a', true);
    B.box(...at(0.56), 0.5, u, 0.08, 0.1, 0.5, STEEL);
    B.box(...at(0.5), 0.98, u, 0.06, 0.62, 0.05, '#1b1c1e', true);
  };
  // a car under a grey cover
  const car = (x, y, u) => {
    const c = pick(['#8b9095', '#6f7c86', '#a39d90']);
    B.box(x, y, 0.16, u, 3.7, 1.56, 0.66, c, true);
    B.box(x - u[0] * 0.2, y - u[1] * 0.2, 0.82, u, 1.9, 1.4, 0.55, c);
    for (const s of [-1.15, 1.15]) B.box(x + u[0] * s, y + u[1] * s, 0, u, 0.56, 1.6, 0.3, '#1b1c1e');
    solids.push([
      [x - u[0] * 1.9, y - u[1] * 1.9],
      [x + u[0] * 1.9, y + u[1] * 1.9],
    ]);
  };
  const sheet = (P, s, t, o, e, lo, hi, c) => {
    const q = [
      [...P(s, o), lo],
      [...P(t, o), lo],
      [...P(t, e), hi],
      [...P(s, e), hi],
    ];
    B.quad(...q, [0, 0, 1], c);
    B.quad(...q.map((v) => [v[0], v[1], v[2] - 0.05]), [0, 0, -1], '#6d7378');
    const n = Math.floor(Math.abs(t - s) / 1.1); // raised joints of the sheet
    for (let k = 1; k < n; k++) {
      const m = s + ((t - s) * k) / n;
      B.quad(
        [...P(m - 0.04, o), lo + 0.03],
        [...P(m + 0.04, o), lo + 0.03],
        [...P(m + 0.04, e), hi + 0.03],
        [...P(m - 0.04, e), hi + 0.03],
        [0, 0, 1],
        '#5f6f86',
      );
    }
  };
  // things on a flat roof. e = front wall, D = depth of the house
  const roofTop = (e, D, h, words, tin = SHEET) => {
    const { L, u, P } = e;
    let side = 0.3;
    for (const w of words.split(' ')) {
      if (w === 'stair') {
        const l = Math.min(3.4, L * 0.42),
          d = Math.min(3, D * 0.4);
        B.box(...P(L * 0.72, -D * 0.6), h, u, l, d, 2.3, WHITE);
        if (rnd() < 0.5) dish(P, L * 0.72 + l * 0.3, -D * 0.6 + d * 0.3, h + 2.4);
        B.box(...P(L * 0.72, -D * 0.6), h + 2.3, u, l + 0.24, d + 0.24, 0.14, BROWN);
        B.box(...P(L * 0.72 - l * 0.2, -D * 0.6 + d / 2), h, u, 0.85, 0.08, 1.95, '#4d5b52');
      } else if (w === 'tank') {
        const [x, y] = P(L * side, -D * 0.78),
          c = rnd() < 0.7 ? '#1c1e20' : '#d6d6cf';
        B.cyl(x, y, h, 0.6, 1.25, c, 8, 0.56, false);
        B.cyl(x, y, h + 1.25, 0.56, 0.18, c, 8, 0.15, false);
        side -= 0.16;
      } else if (w === 'solar') {
        for (let k = 0; k < 2; k++) {
          const o = -D * (0.22 + k * 0.24),
            a = L * 0.12,
            b = L * 0.58;
          const q = [
            [...P(a, o), h + 0.95],
            [...P(b, o), h + 0.95],
            [...P(b, o - 1.5), h + 1.5],
            [...P(a, o - 1.5), h + 1.5],
          ];
          B.quad(...q, [0, 0, 1], '#1d2940');
          B.quad(...q.map((v) => [v[0], v[1], v[2] - 0.05]), [0, 0, -1], '#b9bdbf');
          for (const s of [a + 0.15, b - 0.15]) B.box(...P(s, o - 0.75), h, u, 0.07, 1.2, 1.12, STEEL);
        }
      } else if (w === 'tin' || w === 'shade' || w === 'tile') {
        const part = w !== 'tin',
          s = part ? L * 0.05 : 0.15,
          t = part ? L * 0.48 : L - 0.15,
          o = -0.25,
          back = part ? -D * 0.45 : -D + 0.2,
          c = w === 'tile' ? TILE : tin;
        sheet(P, s, t, o, back, h + 2.25, h + 2.75, c);
        for (const a of [s + 0.15, (s + t) / 2, t - 0.15])
          for (const [z, H] of [
            [o - 0.15, 2.2],
            [back + 0.15, 2.65],
          ])
            B.box(...P(a, z), h, u, 0.08, 0.08, H, STEEL);
      }
    }
  };
  // dark water marks below the roof
  const stains = (e, h, c) => {
    const n = Math.floor(e.L / 2.6);
    for (let k = 0; k < n; k++) {
      const s = 0.3 + rnd() * (e.L - 0.8),
        w = 0.07 + rnd() * 0.14,
        H = 0.35 + rnd() * 0.5,
        q = (x, z) => [...e.P(s + x, 0.02), h + z];
      B.quad(q(w * 0.2, 0.89 - H), q(w * 0.75, 0.89 - H), q(w, 0.89), q(0, 0.89), [...e.n, 0], c);
    }
  };
  // middle of window i in a wall, the same sum as in wall() of build.js
  const bayAt = (L, bay, i) => {
    const n = Math.max(1, Math.floor((L - 1.6) / bay));
    return 0.8 + ((L - 1.6) / n) * ((i % n) + 0.5);
  };
  // a door with a narrow window beside it. It covers one window of the wall
  const door = (e, s, h, c = pick(['#5a3420', '#6a4327', '#3f4a4c'])) => {
    const q = (a, b, z, y, o, k) =>
      B.quad(
        [...e.P(s + a, o), h + z],
        [...e.P(s + b, o), h + z],
        [...e.P(s + b, o), h + y],
        [...e.P(s + a, o), h + y],
        [...e.n, 0],
        k,
      );
    q(-0.86, 0.86, 0, 2.42, 0.03, WHITE);
    q(-0.73, 0.25, 0.05, 2.2, 0.06, c);
    q(0.34, 0.76, 1, 2.2, 0.06, DARK);
  };
  const balcony = (e, s, w, h, d, c, solid) => {
    B.box(...e.P(s, d / 2), h - 0.14, e.u, w, d, 0.16, SLAB, true);
    if (solid) {
      B.box(...e.P(s, d - 0.05), h, e.u, w, 0.1, 0.9, c);
      for (const k of [-1, 1]) plate(e, s + k * (w / 2 - 0.02), s + k * (w / 2 - 0.02), h, h + 0.9, 0, c, d - 0.1);
    } else {
      for (const z of [0.12, 0.5, 0.88]) plate(e, s - w / 2, s + w / 2, h + z, h + z + 0.06, d - 0.04, STEEL);
      for (const k of [-1, 1])
        for (const z of [0.4, 0.88]) plate(e, s + (k * w) / 2, s + (k * w) / 2, h + z, h + z + 0.06, 0, STEEL, d - 0.04);
      for (let k = 0; k <= 3; k++) {
        const x = s - w / 2 + 0.03 + ((w - 0.06) * k) / 3;
        plate(e, x - 0.03, x + 0.03, h, h + 0.92, d - 0.05, STEEL);
      }
    }
  };

  // ---- yard: a wall of 1 m on the plot line, with a narrow black and gold gate ----
  // only the side to the lane is drawn, nobody can stand behind the fence
  const skin = (e, s, t, h, k, o, c) =>
    B.quad([...e.P(s, o), h], [...e.P(t, o), h], [...e.P(t, o), k], [...e.P(s, o), k], [...e.n, 0], c);
  const iron = (e, s, t, o, h, H) => {
    const n = Math.max(2, Math.round((t - s) / 0.3));
    for (const z of [0.1, H - 0.12]) skin(e, s, t, h + z, h + z + 0.05, o, IRON);
    for (let k = 0; k <= n; k++) {
      const x = s + ((t - s) * k) / n;
      skin(e, x - 0.018, x + 0.018, h, h + H, o, IRON);
      skin(e, x - 0.03, x + 0.03, h + H, h + H + 0.1, o, GOLD);
    }
  };
  // e = edge of the plot or of the house, at = place of the gate (null = no gate). set = the house stands that far behind e; without it the wall stands in front of e where there is room
  const yard = (own, e, at, col, { plants = 3, set = 0, fence = '', right = true } = {}) => {
    const g = Math.min(...[0.03, 0.3, 0.5, 0.7, 0.97].map((f) => gapTo(...e.P(e.L * f, 0))));
    const o = set ? -0.09 : Math.min(3, g > 2.4 ? g - 1 : g - 0.4),
      room = set ? g + 0.09 : g - o; // from the wall to the asphalt
    if (!set && o < 0.9) return 0;
    const wall = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (l < 0.2) return;
      B.box(...m, -0.4, u, l, 0.16, 1.4, col);
      B.box(...m, 1, u, l + 0.02, 0.22, 0.08, BROWN);
      solids.push([a, b]);
    };
    const line = (s, t, P, top) => {
      const n = Math.max(1, Math.round((t - s) / 1.2)),
        at = (k) => P(s + ((t - s) * k) / n);
      for (let k = 0, from = 0; k <= n; k++) {
        if (k < n && free(...at(k), own) && free(...at(k + 1), own)) continue;
        if (k > from) {
          wall(at(from), at(k));
          if (top) top(s + ((t - s) * from) / n, s + ((t - s) * k) / n);
        }
        from = k + 1;
      }
    };
    const top = (s, t) => {
      if (fence === 'iron') iron(e, s + 0.1, t - 0.1, o, 1.08, 0.62);
      if (fence === 'net') plate(e, s + 0.1, t - 0.1, 1.08, 1.55, o, '#2f5d49');
      if (fence)
        for (let x = s + 0.5; x < t - 0.3; x += 1.1 + rnd())
          if (rnd() < (fence === 'net' ? 0.85 : 0.35)) oleander(...e.P(x, o - 0.6), 0.55, 0.5 + rnd() * 0.25);
    };
    const front = (s) => e.P(s, o),
      half = 0.6;
    if (at === null) line(0, e.L, front, top);
    else {
      line(0, at - half - 0.1, front, top);
      line(at + half + 0.1, e.L, front, top);
    }
    for (const s of right ? [0.08, e.L - 0.08] : [0.08]) line(-set, o, (z) => e.P(s, z));
    if (at !== null && free(...e.P(at, o), own)) {
      for (const k of [-1, 1]) B.box(...e.P(at + k * (half + 0.08), o), -0.4, e.u, 0.16, 0.2, 1.75, col);
      // sheet below, bars above, gold tips and knobs
      skin(e, at - half, at + half, 0.14, 0.62, o, '#3a3d40');
      iron(e, at - half, at + half, o, 0.14, 1.36);
      for (const z of [0.95])
        for (const x of [-0.32, 0, 0.32]) skin(e, at + x - 0.05, at + x + 0.05, z, z + 0.1, o + 0.012, GOLD);
      solids.push([e.P(at - half, o), e.P(at + half, o)]);
      // ramp of small tiles down to the lane
      const d = Math.min(1, room - 0.05);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const [a, b] = [at - half + (i * half) / 2, at - half + ((i + 1) * half) / 2],
            [y, z] = [o + (d * j) / 2, o + (d * (j + 1)) / 2],
            H = (v) => 0.14 - ((v - o) / d) * 0.04;
          B.quad(
            [...e.P(a, y), H(y)],
            [...e.P(b, y), H(y)],
            [...e.P(b, z), H(z)],
            [...e.P(a, z), H(z)],
            [0, 0, 1],
            pick(['#8f8d86', '#a2927c', '#75777a', '#b3a68f']),
          );
        }
    }
    // tiles in the yard
    B.quad(
      [...e.P(0.1, -set), 0.06],
      [...e.P(e.L - 0.1, -set), 0.06],
      [...e.P(e.L - 0.1, o - 0.1), 0.06],
      [...e.P(0.1, o - 0.1), 0.06],
      [0, 0, 1],
      pick(['#9d9484', '#94796a', '#a19a8c']),
    );
    for (let k = 0; k < plants; k++) {
      const s = 0.6 + rnd() * (e.L - 1.2);
      if (at !== null && Math.abs(s - at) < 1) continue;
      if (rnd() < 0.55) bush(...e.P(s, o - 0.6), 0.05, 0.4 + rnd() * 0.25);
      else pot(...e.P(s, o - 0.45), 0.06);
    }
    return o + set;
  };

  const edgeOf = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [u[1], -u[0]];
    return { a, b, L, u, n, P: (s, f = 0) => [a[0] + u[0] * s + n[0] * f, a[1] + u[1] * s + n[1] * f] };
  };
  // the wall nearest to a lane, and the free metres before every wall
  const frontOf = (p) => {
    const mids = p.map((a, i) => {
        const b = p[(i + 1) % p.length];
        return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1])];
      }),
      gap = mids.map((m) => gapTo(m[0], m[1])),
      i = mids.reduce((b, m, i) => (m[2] > 4 && (b < 0 || gap[i] < gap[b]) ? i : b), -1);
    return { i, gap, at: mids[i].slice(0, 2) };
  };
  // walls that look at the next house, not at a lane: fewer windows, no shade
  const plain = (p, gap) =>
    Object.fromEntries(p.map((_, i) => [i, gap[i] > 3.4 ? { blank: true, ledge: null, line: null } : {}]));

  // ---- a house of its own ----
  const BAY = 3.3;
  const bungalow = (p, o) => {
    // little room to the lane: the house stands back on its plot, the yard wall is on the plot line
    const f = frontOf(p),
      e0 = edgeOf(p[f.i], p[(f.i + 1) % p.length]),
      deep = Math.max(...p.map((q) => -((q[0] - e0.a[0]) * e0.n[0] + (q[1] - e0.a[1]) * e0.n[1]))),
      set = p.length === 4 && deep > 8 && f.gap[f.i] < 1.5 ? 1.9 : 0,
      body = p.map((q, i) => (set && (i === f.i || i === (f.i + 1) % 4) ? [q[0] - e0.n[0] * set, q[1] - e0.n[1] * set] : q)),
      h = kit.house(
        body,
        {
          at: f.at,
          floors: o.floors,
          fh: 3,
          c: o.c,
          bay: BAY,
          ww: 1.55,
          wh: 1.3,
          ledge: o.band,
          line: null,
          cap: o.c,
          roof: o.roof || pick(['#a89f90', '#b3a996', '#9c8f7e']),
          glass: pick([GLASS.grille, GLASS.grille, GLASS.slide]),
          frame: pick([BROWN, BROWN, '#cfd2d1']),
          depth: 0.2,
          ac: 0.03,
        },
        plain(p, f.gap),
      ),
      edges = h.p.map((_, i) => h.edge(i)),
      { gap, i: first } = f,
      e = edges[first],
      back = Math.max(...h.p.map((q) => -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]))),
      at = bayAt(e.L, BAY, rnd() < 0.5 ? 0 : 1),
      open = set + Math.min(...[0.02, 0.25, 0.5, 0.75, 0.98].map((k) => gapTo(...e0.P(e0.L * k)))),
      other = bayAt(e.L, BAY, 2) === at ? bayAt(e.L, BAY, 1) : bayAt(e.L, BAY, 2);
    h.level(() => {
      door(e, at, 0.02);
      const step = Math.min(0.7, open - 0.04);
      B.box(...e.P(at, step / 2), -0.6, e.u, 2, step, 0.72, SLAB);
      const d = Math.min(1.15, open + 0.25);
      for (let k = 1; k < o.floors; k++) {
        const s = Math.min(e.L - 1.7, Math.max(1.7, k % 2 ? at : other));
        door(e, k % 2 ? at : other, k * 3 + 0.02, '#5a4030');
        balcony(e, s, 3, k * 3, d, o.c, rnd() < 0.5);
      }
      // porch: dark sheet on thin posts
      if (open > 1.9) {
        const w = Math.min(e.L - 0.4, 5.5),
          D = Math.min(2.5, open - 0.5),
          m = Math.min(e.L - w / 2 - 0.1, Math.max(w / 2 + 0.1, at));
        sheet(e.P, m - w / 2, m + w / 2, D, 0.05, 2.5, 2.8, pick(['#4c5357', '#5b6166', SHEET]));
        for (const s of [-w / 2 + 0.1, 0, w / 2 - 0.1]) B.box(...e.P(m + s, D - 0.1), -0.8, e.u, 0.07, 0.07, 3.28, '#3c4144');
      }
      edges.forEach((q, i) => {
        stains(q, h.h, dark(o.c, 0.86));
        if (gap[i] > 3.4) farWindows(q, o.floors, 3, 4.2);
      });
      // rain pipe at the corner
      B.box(...e.P(0.25, 0.08), 0, e.u, 0.1, 0.1, h.h + 0.4, '#a9a59a');
      roofTop(e, back, h.h + 0.03, o.top, o.sheet);
    });
    h.p.forEach((_, i) => {
      const q = i === first ? e0 : edgeOf(p[i], p[(i + 1) % p.length]);
      if (q.L < 3 || gap[i] > 7) return;
      const col = rnd() < 0.7 ? CREAM : GREY,
        main = i === first,
        depth = yard(p, q, main ? at : null, col, {
          plants: main ? 3 : 1,
          set: main ? set : 0,
          fence: main ? pick(['iron', 'net', '', '']) : '',
        });
      if (!main || !depth) return;
      const s = at < q.L / 2 ? q.L - 2.2 : 2.2,
        z = depth / 2 - set;
      if (o.car && depth > 2.1 && q.L > 8) car(...q.P(s, z), q.u);
      else if (o.bike && depth > 1.1) bike(...q.P(s, z), q.u);
    });
  };

  // ---- a row of small houses that share their side walls. a to b = front of the plots, the lane is on the right of it. D = depth ----
  const row = (own, a, b, D, units, numbers = {}) => {
    const all = edgeOf(a, b),
      { L, P: Q } = all,
      w = L / units.length,
      set = Math.min(gapTo(...a), gapTo(...b), gapTo(...Q(L / 2))) < 2.2 ? 2 : 0,
      room = Math.min(gapTo(...a), gapTo(...Q(L / 2)), gapTo(...b));
    units.forEach((o, i) => {
      const s = i * w,
        r = (o.in || 0) + set,
        floors = o.floors || 2,
        fh = 2.95,
        bay = w < 6.4 ? 1.7 : 2.5,
        n = Math.max(1, Math.floor((w - 1.6) / bay)),
        party = (j) => (units[j] ? { blank: true, ledge: null } : { bay: 3.6 }),
        high = { blank: true, ledge: null },
        h = kit.house(
          [Q(s, -r), Q(s + w, -r), Q(s + w, -D), Q(s, -D)],
          {
            floors,
            fh,
            c: o.c,
            ww: 1.2,
            wh: 1.25,
            ledge: BROWN,
            cap: o.c,
            roof: o.roof || '#96765f',
            frame: BROWN,
            depth: 0.18,
            ac: 0,
            at: Q(s + w / 2, 0),
          },
          {
            0: { bay, ledge: null, fl: { 1: high, 2: high } },
            1: party(i + 1),
            2: { blank: true, ledge: null },
            3: party(i - 1),
          },
        ),
        e = h.edge(0),
        at = bayAt(w, bay, i % 2 ? n - 1 : 0),
        out = 0.55, // the upper floors stand out over the ground floor
        low = 2.75,
        top = h.h + 0.9;
      h.level(() => {
        door(e, at, 0.02, '#3f322c');
        B.box(...e.P(at, 0.3), -0.6, e.u, 1.5, 0.6, 0.7, SLAB);
        B.box(...e.P(w / 2, out / 2), low, e.u, w, out, top - low, o.c, true);
        const front = { ...e, P: (s, f = 0) => e.P(s, f + out) };
        for (const z of [low, h.h - 0.12]) B.box(...e.P(w / 2, out + 0.05), z, e.u, w, 0.14, 0.16, BROWN, true);
        for (let f = 1; f < floors; f++)
          for (const k of w > 4 ? [0.27, 0.73] : [0.5]) {
            framed(e, w * k, f * fh + 0.95, 1.35, 1.2, out);
            if (rnd() < 0.3) sheet(front.P, w * k - 0.9, w * k + 0.9, 0.55, 0.02, f * fh + 2.3, f * fh + 2.5, '#4a4f52');
          }
        // black water marks, an air conditioner on the parapet, a number
        for (let k = 0; k < 2; k++) stains(front, h.h, dark(o.c, 0.84));
        if (rnd() < 0.6) B.box(...e.P(w * 0.72, out - 0.3), top, e.u, 0.85, 0.36, 0.58, '#d9d9d4');
        if (rnd() < 0.5) dish(e.P, w * 0.3, 0.1, top);
        if (numbers[i]) sign(...front.P(w / 2, 0.02), 3.2, e.u, 0.62, 0.34, { bg: o.c, ink: '#4d5a78', lines: [numbers[i]] });
        farWindows(h.edge(2), floors, fh, 4);
        roofTop(e, D - r, h.h + 0.03, o.top || 'tank', o.sheet);
      });
      const plot = set ? edgeOf(Q(s, 0), Q(s + w, 0)) : e;
      yard(own, plot, at, CREAM, { plants: 1, set: set ? r : 0, right: !units[i + 1], fence: i % 2 ? 'iron' : 'net' });
      if (set && room > 1.5) {
        if (o.bike) bike(...Q(s + w * 0.35, 0.75), all.u);
        if (o.cover) covered(...Q(s + w * 0.5, 0.75), all.u);
      }
    });
  };

  // ---- blocks of flats ----
  const flats = (p, o) => {
    const front = frontOf(p),
      h = kit.house(
        p,
        {
          at: front.at,
          floors: o.floors,
          fh: 3,
          c: o.c,
          bay: 4.4,
          ww: 1.6,
          wh: 1.3,
          ledge: o.band,
          line: SLAB,
          cap: o.c,
          roof: '#9c9488',
          glass: GLASS.slide,
          depth: 0.18,
          ac: 0.05,
        },
        plain(p, front.gap),
      ),
      m = centre(h.p),
      f = h.edge(front.i),
      long = h.p
        .map((_, i) => h.edge(i))
        .filter((e) => e.L > 5)
        .sort((a, b) => gapTo(...a.P(a.L / 2)) - gapTo(...b.P(b.L / 2)))
        .slice(0, 2),
      u = f.u;
    h.level(() => {
      front.gap.forEach((g, i) => g > 3.4 && farWindows(h.edge(i), o.floors, 3, 4.4));
      for (const e of long) {
        stains(e, h.h, dark(o.c, 0.86));
        for (let k = 1; k < o.floors; k++) {
          const s = bayAt(e.L, 4.4, 0);
          door(e, s, k * 3 + 0.02, '#5a4030');
          balcony(e, Math.max(1.5, s), 2.8, k * 3, Math.min(1.05, gapTo(...e.P(s)) + 0.25), o.c, k % 2);
        }
      }
      // stair room and tanks
      B.box(...m, h.h, u, 4.6, 3.2, 2.5, o.c);
      B.box(...m, h.h + 2.5, u, 5, 3.6, 0.15, SLAB, true);
      for (const s of [-1.1, 1.1]) B.cyl(m[0] + u[0] * s, m[1] + u[1] * s, h.h + 2.65, 0.75, 1.3, '#1c1e20', 10);
      const s = f.L / 2;
      B.box(...f.P(s, 0.05), 0, u, 2, 0.14, 2.5, DARK);
      B.box(...f.P(s, 0.7), 2.55, u, 3, 1.4, 0.16, SLAB, true);
    });
  };
  // the long double row: grey, a dark gap in the middle, stair rooms in the gap. The land falls along it, so it stands in three steps
  const longRow = (p) => {
    const F = 4,
      fh = 2.95,
      C1 = '#cbbfa8',
      i = p.findIndex((a, i) => Math.hypot(p[(i + 1) % 4][0] - a[0], p[(i + 1) % 4][1] - a[1]) > 40),
      [a, b, c, d] = [0, 1, 2, 3].map((k) => p[(i + k) % 4]),
      mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let part = 0; part < 3; part++) {
      const [s, t] = [part / 3, (part + 1) / 3],
        q = [mix(a, b, s), mix(a, b, t), mix(d, c, t), mix(d, c, s)],
        lane = [0, 2].map((k) => gapTo(...mix(q[k], q[k + 1], 0.5)) < 5),
        end = (on) => (on ? { bay: 4.5 } : { blank: true, ledge: null }),
        high = { blank: true },
        back = { blank: true, ledge: null },
        h = kit.house(
          q,
          {
            floors: F,
            fh,
            c: C1,
            bay: 4.2,
            ww: 1.7,
            wh: 1.25,
            ledge: '#a4937b',
            cap: '#bdb19b',
            roof: '#a59b8c',
            glass: GLASS.grille,
            depth: 0.18,
            ac: 0.03,
            at: mix(...(lane[0] ? [q[0], q[1]] : [q[2], q[3]]), 0.5),
          },
          {
            0: lane[0] ? { fl: { 2: high, 3: high } } : back,
            1: end(part === 2),
            2: lane[1] ? { fl: { 2: high, 3: high } } : back,
            3: end(part === 0),
          },
        );
      h.level(() => {
        const [m, n] = [mix(q[0], q[3], 0.5), mix(q[1], q[2], 0.5)],
          L = Math.hypot(n[0] - m[0], n[1] - m[1]),
          u = [(n[0] - m[0]) / L, (n[1] - m[1]) / L];
        B.box(...mix(m, n, 0.5), h.h, u, L - 0.6, 1.5, 0.06, '#3a3835');
        for (const f of part === 1 ? [0.5] : [0.28, 0.75]) {
          const z = mix(m, n, f);
          B.box(...z, h.h, u, 4.4, 4.2, 2.2, '#8f8779');
          B.box(...z, h.h + 2.2, u, 4.8, 4.6, 0.15, '#77706a');
          for (const w of [-0.9, 0.9]) B.cyl(z[0] + u[0] * w, z[1] + u[1] * w, h.h + 2.35, 0.6, 1.05, '#1c1e20', 8);
        }
        for (const k of [0, 2]) {
          const e = h.edge(k),
            w = e.L / 3;
          farWindows(e, F, fh, 4.2, lane[k / 2] ? 2 : 0, 1.7);
          stains(e, h.h, '#b3a792');
          for (let j = 0; j < 3; j++) {
            const s = w * (j + 0.5);
            // low walls between the roofs of the flats, a pipe, balconies
            B.box(...e.P(w * j + 0.15, -3), h.h, e.u, 0.2, 5.6, 0.75, '#bdb19b');
            B.box(...e.P(w * j + 0.3, 0.07), 0, e.u, 0.11, 0.11, h.h, '#8d877b');
            if (!lane[k / 2]) continue;
            for (let f = 1; f < F; f++) balcony(e, s, 3.1, f * fh, 0.6, j ? C1 : '#b9a78a', true);
            if (j === 1) {
              B.box(...e.P(s, 0.04), 0, e.u, 1.8, 0.12, 2.4, DARK);
              B.box(...e.P(s, 0.22), 2.62, e.u, 2.4, 0.44, 0.12, SLAB, true);
            }
          }
        }
      });
    }
  };

  // ---- what stands where ----
  const done = new Set();
  const take = (x, y) => {
    const p = near(x, y);
    if (p) done.add(p);
    return p;
  };
  for (const [x, y, o] of HOUSES) {
    const p = take(x, y);
    if (p) bungalow(p, o);
  }
  let p;
  if ((p = take(-58, 102))) longRow(p);
  if ((p = take(-61, 66)))
    row(p, [-73.3, 48.9], [-46, 81.9], 11, [
      { c: CREAM, roof: '#8d6c57', bike: 1 },
      { c: SAND, roof: '#96705a', in: 1.7, top: 'tank tile' },
      { c: WHITE, roof: '#cfcabd', top: 'solar tank' },
      { c: BLUE, top: 'tin', in: 1.7, sheet: '#7f9ccb' },
      { c: CREAM, roof: '#8d6c57', floors: 3, top: 'stair tank', bike: 1 },
      { c: PINK, roof: '#a07a62', in: 1.7, top: 'tile' },
    ]);
  // a row on the map shape of a block with four corners. The front is the long side nearest to a lane
  const rowOn = (x, y, units, numbers) => {
    const q = take(x, y);
    if (!q) return;
    const len = (k) => Math.hypot(q[(k + 1) % 4][0] - q[k % 4][0], q[(k + 1) % 4][1] - q[k % 4][1]),
      i = [0, 1, 2, 3].filter((i) => len(i) > len(i + 1)),
      mid = (k) => gapTo((q[k][0] + q[(k + 1) % 4][0]) / 2, (q[k][1] + q[(k + 1) % 4][1]) / 2),
      f = i.length < 2 || mid(i[0]) < mid(i[1]) ? i[0] || 0 : i[1];
    row(q, q[f], q[(f + 1) % 4], len(f + 1), units, numbers);
  };
  rowOn(
    -53,
    33,
    [
      { c: WHITE, roof: '#cfcabd', top: 'stair solar', floors: 2 },
      { c: WHITE, roof: '#cfcabd', top: 'stair solar' },
      { c: WHITE, roof: '#8d6c57', top: 'stair' },
      { c: WHITE, roof: '#cfcabd', top: 'stair tank', in: 0.9, cover: 1 },
      { c: CREAM, roof: '#8d6c57', top: 'tank', in: 0.9, bike: 1 },
      { c: WHITE, roof: '#96705a', top: 'stair tank' },
      { c: WHITE, roof: '#8d6c57', top: 'solar', bike: 1 },
    ],
    { 1: 'A-12', 2: 'A-13' },
  );
  rowOn(-92.8, 27.3, [
    { c: CREAM, roof: '#a58a72', top: 'stair tank' },
    { c: WHITE, roof: '#b08468', top: 'tank' },
    { c: CREAM, roof: '#a58a72', top: 'stair' },
  ]);
  rowOn(-40, 46, [
    { c: WHITE, top: 'tin', sheet: '#8fa3bd' },
    { c: CREAM, top: 'tin', sheet: '#7f93ae', bike: 1 },
    { c: GREEN, top: 'solar tank', roof: '#cfcabd' },
  ]);
  rowOn(-52, 55, [
    { c: WHITE, roof: '#8d6c57', top: 'stair tank' },
    { c: CREAM, roof: '#cfcabd', top: 'tank', bike: 1 },
  ]);
  rowOn(-28, 59, [
    { c: CREAM, roof: '#8d5a48', top: 'tile tank', bike: 1 },
    { c: WHITE, top: 'tin', sheet: SHEET },
  ]);
  rowOn(-41, 68, [
    { c: WHITE, top: 'tin', sheet: '#9aabc0' },
    { c: SAND, roof: '#cfcabd', top: 'stair tank' },
  ]);
  for (const [x, y, o] of [
    [
      -63,
      154,
      {
        floors: 3,
        c: GREY,
        band: '#8c7a66',
        p: ccw([
          [-75.8, 162.5],
          [-56.8, 167.4],
          [-51.3, 146.1],
          [-70.3, 141.3],
        ]),
      },
    ],
    [
      -45,
      162,
      {
        floors: 3,
        c: CREAM,
        band: BROWN,
        p: ccw([
          [-53, 166.9],
          [-36.2, 170.5],
          [-33.8, 152.7],
          [-48.3, 149.2],
        ]),
      },
    ],
    [
      -22,
      161,
      {
        floors: 3,
        c: '#cabfa9',
        band: '#8c7a66',
        p: ccw([
          [-35.2, 169.9],
          [-16.2, 174.8],
          [-10.7, 153.6],
          [-29.6, 148.7],
        ]),
      },
    ],
  ]) {
    const q = take(x, y);
    if (!q) continue;
    // four corners are enough: the map shape has many small steps
    const box = clear(o.p);
    box.forEach((a, i) => solids.push([a, box[(i + 1) % 4]]));
    flats(box, o);
  }
  // a house of the open map that has no line above
  for (const q of shapes) if (!done.has(q)) bungalow(q, { floors: 2, c: CREAM, band: BROWN, top: 'stair tank' });

  // the point s metres along a > b and o metres to its left
  const along = (a, b, s, o) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { u, q: [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o] };
  };
  const L1 = [
      [1.9, 138.4],
      [-38.3, 87.3],
    ],
    L2 = [
      [14.8, 104.3],
      [-18.7, 68.1],
    ],
    L3 = [
      [23.7, 81],
      [-0.4, 54],
    ];
  // ---- open ground between the end of the lane and the college wall: stone wall, guard room, frame of rusty posts ----
  {
    const e = edgeOf([-31, -10.3], [-31 + 6.55, -10.3 + 7.55]),
      P = (s, o) => e.P(s, -o), // s along the college wall, o away from it
      { u } = e;
    level(P(9.5, 4.5), () => {
      // stones of different grey in the side to the lane
      B.box(...P(9.5, 4.5), -0.8, u, 9, 0.4, 1.7, '#77756e');
      B.box(...P(9.5, 4.5), 0.9, u, 9.05, 0.5, 0.1, '#a9a69c');
      for (let i = 0; i < 18; i++)
        for (let j = 0; j < 3; j++) {
          const s = 5.05 + i * 0.495 + (j % 2) * 0.12,
            h = 0.03 + j * 0.29,
            q = (x, z) => [...P(Math.min(13.95, s + x), 4.72), h + z];
          B.quad(
            q(0.03 + rnd() * 0.08, 0),
            q(0.38 + rnd() * 0.08, 0.02),
            q(0.44, 0.17 + rnd() * 0.09),
            q(0.02, 0.2 + rnd() * 0.06),
            [-e.n[0], -e.n[1], 0],
            pick(['#8f8d86', '#84827c', '#9a978d', '#6c6b67']),
          );
        }
      solids.push([P(5, 4.5), P(14, 4.5)]);
    });
    level(P(17, 3.2), () => {
      const c = P(17, 3.2),
        w = 1.65,
        d = 1.35;
      B.box(...c, -0.8, u, 2 * w, 2 * d, 3.3, '#d5d0c4');
      B.box(...c, 2.5, u, 2 * w + 0.4, 2 * d + 0.4, 0.13, '#8f897d', true);
      for (let k = 0; k < 2; k++) B.box(...P(16.6, 3.2 + d + 0.2 + k * 0.28), -0.5, u, 1.3, 0.4, 0.8 - k * 0.15, '#9d978b');
      const door = (a, b, h, k, o, c) =>
        B.quad([...P(a, o), h], [...P(b, o), h], [...P(b, o), k], [...P(a, o), k], [-e.n[0], -e.n[1], 0], c);
      door(16.1, 17.05, 0.3, 2.2, 3.2 + d + 0.02, '#b9b4a6');
      door(17.5, 18.2, 1.2, 1.9, 3.2 + d + 0.02, DARK);
      const q = [P(17 - w, 3.2 - d), P(17 + w, 3.2 - d), P(17 + w, 3.2 + d), P(17 - w, 3.2 + d)];
      q.forEach((a, i) => solids.push([a, q[(i + 1) % 4]]));
    });
    level(P(1.8, 4.2), () => {
      const RUST = '#6e4133';
      for (const s of [0.6, 3]) {
        B.box(...P(s, 4.2), -0.8, u, 0.16, 0.16, 7.6, RUST);
        solids.push([P(s - 0.1, 4.2), P(s + 0.1, 4.2)]);
      }
      for (const h of [3.6, 5, 6.6]) B.box(...P(1.8, 4.2), h, u, h > 6 ? 3.2 : 2.5, 0.12, 0.12, RUST, true);
      for (const s of [1.1, 1.8, 2.5])
        for (const h of [4.62, 6.2]) {
          B.box(...P(s, 4.2), h, u, 0.1, 0.1, 0.38, '#cfccc2', true);
          B.box(...P(s, 4.2), h - 1, u, 0.02, 0.02, 1, '#55585a');
        }
    });
  }

  // ---- the edge of the lanes: dust over the asphalt, dry leaves, weeds ----
  const lanes = kit.roads.filter(
    (r) => !r[2] && r[0] === 'service' && r[3].every((q) => q[0] > -103 && q[0] < 33 && q[1] > -3 && q[1] < 156),
  );
  for (const r of lanes) {
    const half = wide(r) / 2,
      pts = r[3];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 3) continue;
      const n = Math.round(l / 4.2);
      for (const side of [1, -1]) {
        let lo = 0.35;
        const P = (s, o) => along(a, b, s, side * o).q;
        for (let k = 0; k < n; k++) {
          const s = (l * k) / n,
            t = (l * (k + 1)) / n,
            hi = 0.1 + rnd() * 0.6,
            shut = (o) => shapes.some((p) => [s + 0.1, (s + t) / 2, t - 0.1].some((k) => inside(...P(k, half + o), p))),
            out = shut(0.5) ? 0.3 : 0.55,
            mid = P((s + t) / 2, half + 0.5);
          if (!(out < 0.5 && shut(0.25)) && !outside.some((x) => x.q !== pts && dist(...mid, x.q) < x.w + 0.6)) {
            B.quad(
              [...P(s, half - lo), 0.085],
              [...P(t, half - hi), 0.085],
              [...P(t, half + out), 0.085],
              [...P(s, half + out), 0.085],
              [0, 0, 1],
              pick([EARTH, '#a59176', '#9b886d']),
            );
            const x = rnd();
            if (x < 0.12 && out > 0.5) weed(...P(s + 1, half + 0.45));
            else if (x < 0.24) {
              const [cx, cy] = P(s + 1.4, half + 0.05);
              for (let j = 0; j < 4; j++) {
                const X = cx + rnd() * 1.2 - 0.6,
                  Y = cy + rnd() * 0.8 - 0.4,
                  w = 0.05 + rnd() * 0.06;
                B.quad(
                  [X, Y, 0.1],
                  [X + w, Y + 0.02, 0.1],
                  [X + w, Y + w, 0.115],
                  [X, Y + w, 0.1],
                  [0, 0, 1],
                  pick(['#a98f3c', '#7a5a2c', '#8f7a35']),
                );
              }
            }
          }
          lo = hi;
        }
      }
    }
  }
}
