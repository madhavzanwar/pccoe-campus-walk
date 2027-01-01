// Every campus building. Shapes: OpenStreetMap. Looks: read by eye from the college's own photos.
// Each building has its own file in bld/. sure: true = seen in a photo, false = a guess to be corrected
import { BLOCKS } from './bld/central_below.js';
import * as THREE from 'three';
import { Batch, C, building, ccw, edge, inside, rnd, reseed } from './build.js';
import { makeKit } from './kit.js';
import { rise, settle } from './land.js';
import * as office from './bld/office.js';
import * as mech from './bld/mech.js';
import * as academic from './bld/academic.js';
import * as central from './bld/central.js';
import * as long from './bld/long.js';
import * as mid from './bld/mid.js';
import * as poly from './bld/poly.js';
import * as hostel3 from './bld/hostel3.js';
import * as tower from './bld/tower.js';
import * as sbp from './bld/sbp.js';
import * as hostel from './bld/hostel.js';
import * as boys from './bld/boys.js';
import * as sports from './bld/sports.js';
import * as util from './bld/util.js';
export const ROAD = {
  main: [
    [-42.2, -158.7],
    [-38.2, -153.6],
    [24.3, -75.5],
    [33.8, -60],
    [38.7, -51.2],
    [46.3, -13.8],
    [50.3, 15.2],
    [51.8, 40.5],
    [52.2, 53.3],
    [58.6, 74.9],
    [59.4, 84.4],
    [57.6, 94.5],
    // from here to Gate 4 it runs right beside the wall of the sports ground and the end wall of the boys hostel (SEEN, two campus videos)
    [49, 121.2],
    [43.4, 138.5],
    [40.5, 151.5],
    [36.8, 163.4],
    [28.6, 188.1],
    [26.5, 195.15],
  ],
  two: [
    [-99.9, -118.2],
    [-94.2, -112.3],
    [-71.4, -86.2],
    [-60.3, -80.5],
    [-51, -70],
    [-36.6, -52.4],
    [-24.9, -37.1],
    [-8.4, -19],
    [10.4, 2.7],
    [22.5, 17.8],
    [31, 28.2],
    [40.5, 41.5],
    [44.4, 49.4],
    [47.6, 54.5],
    [58.6, 74.9],
  ],
  one: [
    [-114, -105.7],
    [-109.4, -100.7],
    [-31, -6.5],
    [-18.1, 8.3],
    [23.1, 54.3],
    [30, 53.3],
    [40.5, 41.5],
  ],
  sports: [
    [51.8, 40.5],
    [98.4, 34.6],
  ],
};
export const BOUND = [
  [-94.2, -112.3],
  [-109.4, -100.7],
  [32, 62.3],
  [17.4, 100],
  [3.5, 141.4],
  [0.1, 182],
  [28.6, 188.1],
  [109.4, 205.8],
  [102.2, 39.4],
  [86.4, -67.3],
  [62, -67.3],
  [43.3, -211.8],
  [-38.2, -153.6],
];
export const GATES = [
  ['Side gate', -109.4, -100.7],
  ['Gate 1', -94.2, -112.3],
  ['Gate 2', -38.2, -153.6],
  ['Gate 3', 26, -199.5],
  ['Gate 4', 28.6, 188.1],
];
// the asphalt behind the boys hostel
export const HOSTEL_BACK = [
  [41.6, 150.2],
  [40.4, 156.4],
  [48.6, 158.4],
  [100.6, 171.6],
  [101.3, 160.6],
  [99.8, 157],
  [52, 149.2],
  [48.5, 147],
  [42.4, 146.6],
];
// the yard between Gate 4 and the boys hostel
export const HOSTEL_YARD = [
  [32.4, 188.3],
  [34.8, 180.4],
  [35.7, 180.3],
  [37.5, 174.9],
  [38.3, 172.9],
  [39.1, 173.1],
  [95.4, 187.6],
  [107, 190.6],
  [107.6, 204.7],
];
export const FIELD = [
    [-62.2, -96.4],
    [-26.8, -124.6],
    // the side at the raised court of the Architecture college (PLAZA in land.js)
    [23.8, -63.9],
    [-9.7, -35.5],
  ],
  RED = [
    [64.5, 74.2],
    [99, 68.4],
    [102.8, 144.8],
    [99.8, 157],
    [52, 149],
    [47.4, 142.2],
    [47.4, 138.5],
    [65.4, 84.2],
  ];
const ALL = [office, mech, academic, central, long, mid, poly, hostel3, tower, sbp, hostel, boys, sports, util];
export const LIST = ALL.map((m) => m.default);
export const centre = (p) => p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);

// the level a building stands on = the ground at its main door: a place [x, y], or 2 m in front of [wall, part of its length, metres above that ground]
const DOOR = {
    office: [3, 0.5],
    mech: { place: [24, -100] },
    academic: [29, 0.5],
    central: { place: [8, -32] },
    long: { place: [-2, -6] },
    mid: { place: [-46, -58] },
    poly: { place: [-76, -88] },
    hostel3: [9, 0.52],
    tower: [1, 0.5],
    sbp: [2, 0.5],
    hostel: [7, 0.5, 0.5],
    boys: [0, 0.5],
    sports: { place: [80, 50] },
    util: { place: [49, -74] },
  },
  levelOf = (b) => {
    if (DOOR[b.id].place) return rise(...DOOR[b.id].place);
    const [i, f, up = 0] = DOOR[b.id],
      [a, e] = edge(b.p, i),
      l = Math.hypot(e[0] - a[0], e[1] - a[1]);
    return rise(a[0] + (e[0] - a[0]) * f + ((e[1] - a[1]) / l) * 2, a[1] + (e[1] - a[1]) * f - ((e[0] - a[0]) / l) * 2) + up;
  };
for (const m of ALL) m.default.y = levelOf(m.default);
// The building that a thing at x,y belongs to: inside it, or at most `far` metres in front of a wall
const owner = (x, y, far) =>
  LIST.find((b) => {
    if (inside(x, y, b.p)) return true;
    return b.p.some((a, i) => {
      const e = b.p[(i + 1) % b.p.length],
        X = e[0] - a[0],
        Y = e[1] - a[1],
        t = Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y)));
      return Math.hypot(a[0] + X * t - x, a[1] + Y * t - y) < far;
    });
  });
// Moves the points from number `from` on to the level of the building. A foot on the ground stays on the ground where that is lower.
export const toLevel = (P, from, level) => {
  for (let k = from; k < P.length; k += 3) {
    const g = rise(P[k], -P[k + 2]),
      h = P[k + 1];
    P[k + 1] = (h > -0.02 && h < 0.02 ? Math.min(level, g - 0.1) : h > 0 && h < 0.1 ? Math.min(level, g) + h : h + level) - g;
  }
};
const leveled = (P, level) => (toLevel(P, 0, level), P);
// For everything that hangs on a building but is built somewhere else (boards, doors, porches): a Batch that has gone through attach() puts them on the level of the building.
// Low things that stand on the ground, such as pots and bins, stay on the ground, unless `all` is set. Returns a function that ends it.
export function attach(B, all) {
  let busy = false;
  for (const name of ['quad', 'box', 'cyl']) {
    const f = B[name];
    B[name] = function (...q) {
      if (busy) return f.apply(this, q);
      const from = this.p.length;
      busy = true;
      f.apply(this, q);
      busy = false;
      let x = 0,
        y = 0,
        hi = -1e9;
      const P = this.p,
        n = (P.length - from) / 3;
      for (let k = from; k < P.length; k += 3) {
        x += P[k] / n;
        y -= P[k + 2] / n;
        hi = Math.max(hi, P[k + 1]);
      }
      if (x > 1000 || (hi < 2.3 && !all)) return;
      const b = owner(x, y, 4.2);
      if (b) toLevel(P, from, b.y);
    };
  }
  return () => {
    for (const name of ['quad', 'box', 'cyl']) delete B[name];
  };
}
// The level of the building with a wall less than `far` metres from x,y, or undefined
export const wallLevel = (x, y, far = 4.2) => owner(x, y, far)?.y;
// The same for one mesh, such as a sign
export function attachMesh(m) {
  const b = owner(m.position.x, -m.position.z, 4.2);
  if (b) settle(m, b.y, true);
  return m;
}
// a plinth below the walls, for the sides where the ground lies lower than the door
const plinth = (b, B) => {
  const p = ccw(b.p);
  p.forEach((a, i) => {
    const e = p[(i + 1) % p.length],
      [j, k] = [b.p.indexOf(a), b.p.indexOf(e)];
    // number of the wall in b.p, which may run the other way round
    if (b.noPlinth?.includes((j + 1) % p.length === k ? j : k)) return;
    const l = Math.hypot(e[0] - a[0], e[1] - a[1]),
      u = [(e[0] - a[0]) / l, (e[1] - a[1]) / l],
      n = [u[1], -u[0]];
    let low = b.y;
    for (let k = 0; k <= 8; k++) low = Math.min(low, rise(a[0] + (u[0] * l * k) / 8 + n[0], a[1] + (u[1] * l * k) / 8 + n[1]));
    if (b.y - low <= 0.02) return;
    // it leaves out openings that start below the floor of the building
    let from = -0.03;
    const wall = (j + 1) % p.length === k ? j : k,
      cuts = (b.per?.[wall]?.gap || []).filter((g) => g[2] < 0).sort((g, h) => g[0] - h[0]);
    for (const [to, next] of [...cuts, [l + 0.03]]) {
      const m = (from + to) / 2;
      if (to > from)
        B.box(
          a[0] + u[0] * m - n[0] * 0.04,
          a[1] + u[1] * m - n[1] * 0.04,
          low - b.y - 0.3,
          u,
          to - from,
          0.2,
          b.y - low + 0.3,
          '#a49d8e',
        );
      from = next;
    }
  });
};
export function buildCampus(scene, mats) {
  const solar = new Batch(),
    add = (m) => scene.add(m);
  ALL.forEach((m, z) => {
    const b = m.default,
      S = { B: new Batch(), G: new Batch(true) },
      up = b.base || b.lift || 0;
    S.N = S.G.lamp;
    reseed(7 + z * 131);
    const had = scene.children.length,
      suns = solar.p.length;
    b.h = up + b.o.floors * b.o.fh;
    S.B.z0 = S.G.z0 = up;
    building(S, b.p, b.o, b.per || {});
    S.B.z0 = S.G.z0 = 0;
    m.more?.(makeKit(b, S, scene, mats));
    reseed(977 + z * 131);
    // things on the roof
    const p = ccw(b.p),
      c = centre(p),
      free = (x, y, r) =>
        [
          [r, 0],
          [-r, 0],
          [0, r],
          [0, -r],
          [0, 0],
        ].every((d) => inside(x + d[0], y + d[1], p) && !(b.o.court && inside(x + d[0], y + d[1], b.o.court)));
    let L = 0,
      u = [1, 0];
    p.forEach((a, i) => {
      const e = p[(i + 1) % p.length],
        l = Math.hypot(e[0] - a[0], e[1] - a[1]);
      if (l > L) {
        L = l;
        u = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
      }
    });
    const v = [-u[1], u[0]];
    if (!b.o.ownRoof) {
      /* ownRoof: the file in bld/ puts its own things on the roof */ const panels = ['academic', 'hostel3'].includes(b.id);
      if (panels)
        for (let i = -20; i < 20; i++)
          for (let j = -12; j < 12; j++) {
            const x = c[0] + u[0] * i * 3.4 + v[0] * j * 3.1,
              y = c[1] + u[1] * i * 3.4 + v[1] * j * 3.1;
            if (!free(x, y, 2.3) || rnd() < 0.04) continue;
            const z = b.h + 0.5,
              w = 1.55,
              d = 1,
              P = (s, t, h) => [x + s, y + t, h];
            solar.quad(P(-w, -d, z), P(w, -d, z), P(w, d, z + 0.75), P(-w, d, z + 0.75), [0, -0.4, 0.9], '#1b2c4a');
            S.B.quad(P(-w, -d, z - 0.05), P(w, -d, z - 0.05), P(w, d, z + 0.7), P(-w, d, z + 0.7), [0, 0.4, -0.9], C.frame);
            S.B.box(x, y + d, b.h, [1, 0], 2.8, 0.08, 1.2, C.frame);
            S.B.box(x, y - d, b.h, [1, 0], 2.8, 0.08, 0.5, C.frame);
          }
      let k = 0;
      if (b.id !== 'sports')
        for (let t = 0; t < 60 && k < (panels ? 2 : 5); t++) {
          const x = c[0] + (rnd() - 0.5) * L * 0.8,
            y = c[1] + (rnd() - 0.5) * L * 0.8;
          if (!free(x, y, 3.2)) continue;
          k++;
          if (k === 1 && b.id !== 'util') {
            S.B.box(x, y, b.h, u, 5, 4, 3, b.o.c || C.cream);
            S.B.box(x, y, b.h + 3, u, 5.6, 4.6, 0.2, b.o.band ? b.o.band[0] : C.blue);
          } else if (k % 2) {
            S.B.cyl(x, y, b.h + 0.4, 1, 1.7, '#1d1f22', 16);
            S.B.cyl(x, y, b.h + 2.1, 1, 0.3, '#1d1f22', 16, 0.35);
          } else {
            S.B.box(x, y, b.h + 0.3, u, 2.6, 1.1, 1, '#d5d6d3');
            S.B.box(x, y, b.h, u, 2.4, 0.8, 0.3, C.dark);
          }
        }
    }
    if (b.base) {
      deck(b, S.B);
      INSIDE.push(...BLOCKS);
    }
    toLevel(solar.p, suns, b.y);
    plinth(b, S.B);
    // parked vehicles stand on the ground, not on the level of the building
    for (const m of scene.children.slice(had)) if (m.name !== 'vehicles' && !m.userData.ground) settle(m, b.y, true);
    // one mesh of paint and one of glass for each building, so a building behind you is skipped
    const paint = S.B.mesh(mats.paint),
      glass = S.G.mesh(mats.glass, false);
    paint.name = b.id;
    glass.name = b.id + ' glass';
    for (const m of [paint, glass]) {
      m.geometry.attributes.position.array.set(leveled(m === paint ? S.B.p : S.G.p, b.y));
      m.geometry.computeBoundingSphere();
      m.userData.level = true;
      add(m);
    }
  });
  const roofs = solar.mesh(mats.solar);
  roofs.userData.level = true;
  add(roofs);
}

// Open level under the Architecture college: only the shell is here. Everything inside is in canteen.js.
export const INSIDE = [];
function deck(b, B) {
  const p = b.p,
    H = b.base;
  B.flat(ccw(p), 0.12, '#7d8a87');
  B.flat(ccw(p), H, '#e8e5da', [], true);
  let z = 0;
  p.forEach((a, i) => {
    const e = p[(i + 1) % p.length],
      l = Math.hypot(e[0] - a[0], e[1] - a[1]),
      w = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
    B.box((a[0] + e[0]) / 2, (a[1] + e[1]) / 2, H - 0.7, w, l, 0.35, 0.75, '#3f7dbd', true);
    const n = Math.max(1, Math.round(l / 5.6));
    for (let k = 0; k < n; k++) {
      const x = a[0] + (w[0] * l * k) / n,
        y = a[1] + (w[1] * l * k) / n;
      const c = z++ % 2 ? '#3f7dbd' : '#f39a26';
      // pale posts end below the blue beam
      B.box(x, y, 0, w, 0.6, 0.6, H - (b.posts?.[i] ? 1.16 : 0.6), b.posts?.[i] || c);
      INSIDE.push([
        [x - 0.3, y],
        [x + 0.3, y],
      ]);
    }
  });
}
export const CAN = [3.5, -33.3];

// guided tour: [building, side to look at, words, distance]
export const TOUR = [
  ['office', 3, 'Admin and IT building, just inside Gate 1. Admission and office work happens here.', 46],
  ['ground', [-20, -83], 'The green ground, the heart of the campus. Students play football here.', 70],
  ['mech', 6, 'Mechanical and Civil. Two dark glass towers and a long orange band.', 50],
  ['hostel3', 9, 'The new Computer Science building. Eight floors, the newest on campus.', 56],
  ['central', 9, 'S. B. Patil College of Architecture and Design. The canteen is under it. You can walk in!', 58],
  ['academic', 25, 'Academic Building: Applied Science, E&TC and Computer. Look for the round blue stair towers.', 46],
  ['long', 2, 'The Polytechnic long block.', 50],
  ['mid', 1, 'Polytechnic middle block, with its red name board on the roof.', 44],
  ['sports', 3, 'Central sports complex, with a curved striped roof.', 46],
  ['sbp', 2, 'S. B. Patil Institute of Management, facing the sports ground.', 58],
  ['hostel', 7, 'PCET girls hostel, with orange frames around the windows.', 50],
  ['boys', 2, 'Boys hostel, the tallest building on campus.', 78],
];
