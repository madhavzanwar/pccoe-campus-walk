// The lane from the station road north along the east wall of the campus: a row of homes, the corner restaurant, and the hall, car shop and cake shop behind.
// SEEN from above (Google Maps, 2026): twelve narrow homes with their short side to the lane, water tanks, solar panels, a blue and a red sheet roof, a red terrace, a long brown shed with a
//  yellow sheet, a hall with a grey roof, dark trees in every gap. Names on that map: Royal Khim Momos, S Square Design, Sharvari, Asha boys hostel, Dharmraj Chaupati food mall, Lions Club hall,
//  Grill Story, Carheads, Shree Bake Cake.
// SEEN in the lane (photo sphere, Jun 2025): new black asphalt that ends in rubble and leaves, white wall with a dark red top, steel gates, a gate of brown boards with olive posts under a
//  tin roof, a white home of three floors with dark red bands and a steel stair, a cream home with a strip of green glass, a peach home with balconies.
// SEEN (Street View, May 2022 and Feb 2025): guard hut with a small pointed roof, three white notice boards on the college wall; corner restaurant of one floor with a dark front, white pattern
//  screens, yellow chairs behind a low white wall with a dark fence, red board, bare concrete frame on the roof; yellow home with a red-edged gable, blue folding grille, stone posts with
//  yellow tops and a black gate with gold points; white home with brown balconies; home with brown stone strips and green gate posts; low cream hall, green net and yellow cloths of the food mall.
// GUESS: the homes that are blurred in Street View (kept plain here), the backs, the rooms, the homes behind the row, the fronts of the hall, the car shop and the cake shop.
import { inside } from '../build.js';
export const AREA = [
  [46, -208],
  [63, -68],
  [87, -66],
  [110, -90],
  [122, -120],
  [160, -170],
  [110, -222],
  [62, -214],
];
// middle line of the lane, s metres from the station road and o metres to the east
const START = [47.2, -220.6],
  U = [0.1172, 0.9931],
  E = [U[1], -U[0]],
  at = (s, o) => [START[0] + U[0] * s + E[0] * o, START[1] + U[1] * s + E[1] * o],
  sOf = ([x, y]) => (x - START[0]) * U[0] + (y - START[1]) * U[1],
  mid = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const DARK = '#25292c',
  STEEL = '#6f777b',
  MAROON = '#7b2b33',
  CONCRETE = '#a7a297',
  WOOD = '#6a4a30',
  GOODS = ['#c8402f', '#e2b53a', '#3f7fb5', '#4d9a57', '#e8e4d8', '#d9772e', '#8a4a8f'];

export function build(kit) {
  const { B, G, GLASS, rnd, solids, sign } = kit,
    pick = (a) => a[Math.floor(rnd() * a.length)],
    // the house of the open map that is nearest to a place
    near = (x, y) =>
      kit.houses.reduce((a, b) => (Math.hypot(mid(a)[0] - x, mid(a)[1] - y) < Math.hypot(mid(b)[0] - x, mid(b)[1] - y) ? a : b)),
    // number of the wall that looks most towards a direction
    facing = (p, d) => {
      let best = 0,
        m = -9;
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          v = (((b[1] - a[1]) * d[0] - (b[0] - a[0]) * d[1]) / L) * Math.min(1, L / 5);
        if (v > m) [m, best] = [v, i];
      });
      return best;
    };
  const WEST = [-E[0], -E[1]];
  // ---- parts on a wall w = edge(i): s along it, o in front of it
  const slab = (w, s, t, h, k, o, c, from = 0) =>
      B.box(...w.P((s + t) / 2, (o + from) / 2), h, w.u, t - s, o - from, k - h, c, h > 0.3),
    face = (w, s, t, h, k, o, c, b = B) =>
      b.quad([...w.P(s, o), h], [...w.P(t, o), h], [...w.P(t, o), k], [...w.P(s, o), k], [w.n[0], w.n[1], 0], c),
    glass = (w, s, t, h, k, o, kind, c = '#c9ccca', lit = rnd() < 0.4) => {
      const b = lit ? G.lamp : G,
        old = b.kind,
        k0 = G.kind;
      b.kind = G.kind = kind;
      face(w, s, t, h, k, o, c, b);
      b.kind = old;
      G.kind = k0;
    },
    board = (w, s, h, width, high, o, look) => {
      slab(w, s - width / 2 - 0.05, s + width / 2 + 0.05, h - 0.05, h + high + 0.05, o, look.edge || DARK, o - 0.1);
      sign(...w.P(s, o + 0.02), h, w.u, width, high, look);
    };
  const rail = (w, s, t, h, o, c = DARK, high = 0.9, step = 0.22) => {
    for (const z of [0.05, high]) slab(w, s, t, h + z, h + z + 0.05, o + 0.03, c, o - 0.03);
    for (let x = s; x <= t + 0.01; x += step) face(w, x - 0.012, x + 0.012, h + 0.05, h + high, o + 0.01, c);
  };
  const balcony = (w, s, t, h, d, wall, kind) => {
    slab(w, s, t, h - 0.14, h, d, '#dcd8cc');
    if (kind === 'steel') rail(w, s + 0.05, t - 0.05, h, d - 0.08, STEEL, 0.95, 0.16);
    else {
      slab(w, s, t, h, h + 0.85, d, wall, d - 0.12);
      slab(w, s - 0.04, t + 0.04, h + 0.85, h + 0.93, d + 0.04, '#efece4', d - 0.16);
    }
    for (const x of [s + 0.05, t - 0.05]) slab(w, x - 0.06, x + 0.06, h, h + 0.85, d - 0.1, wall);
    face(w, (s + t) / 2 - 0.5, (s + t) / 2 + 0.5, h, h + 2.1, 0.03, WOOD);
    glass(w, (s + t) / 2 + 0.7, (s + t) / 2 + 1.6, h + 0.9, h + 2.1, 0.03, GLASS.grille);
    slab(w, s, t, h + 2.35, h + 2.45, d * 0.7, '#dcd8cc');
  };
  const door = (w, s, c = WOOD) => {
    slab(w, s - 0.62, s + 0.62, 0, 2.3, 0.08, '#d8d3c6');
    face(w, s - 0.5, s + 0.5, 0.3, 2.2, 0.1, c);
    slab(w, s - 0.8, s + 0.8, 0, 0.15, 0.95, CONCRETE);
    slab(w, s - 0.7, s + 0.7, 0.15, 0.3, 0.55, CONCRETE);
    slab(w, s - 1, s + 1, 2.45, 2.55, 0.9, '#dcd8cc');
  };
  // rain marks below the edge of the roof and below windows
  const stains = (w, h, n = 5) => {
    for (let k = 0; k < n; k++) {
      const s = 0.3 + rnd() * (w.L - 0.9),
        l = 0.6 + rnd() * 1.3;
      face(w, s, s + 0.12 + rnd() * 0.3, h + 0.75 - l, h + 0.75, 0.025, pick(['#b9b2a2', '#aaa497', '#c4bba6']));
    }
  };
  const pipe = (w, s, h) => slab(w, s, s + 0.1, 0.2, h, 0.16, '#c9c6bc', 0.04);
  // ---- on a roof. m = middle, u = direction of the house
  const tank = (x, y, h, c = '#1d1f22', r = 0.55) => {
    B.box(x, y, h, U, 1.3, 1.3, 0.35, CONCRETE);
    B.cyl(x, y, h + 0.35, r, 1, c, 9, r, false);
    B.cyl(x, y, h + 1.35, r, 0.24, c, 9, 0.02, false);
  };
  const roofThings = (p, h, o) => {
    const w = p.w,
      Q = (a, b) => w.P(w.L * a, -p.D * b);
    if (o.stair !== false) {
      const [x, y] = Q(0.5, 0.78),
        rw = w.L * 0.5;
      B.box(x, y, h, w.u, rw, 3, 2.3, o.c);
      B.box(x, y, h + 2.3, w.u, rw + 0.5, 3.5, 0.14, '#cfcabd', true);
      B.box(x + w.n[0] * 1.52, y + w.n[1] * 1.52, h + 0.05, w.u, 0.85, 0.05, 1.95, '#5b6a70');
      if (o.tanks) tank(x, y, h + 2.44, o.tanks);
    }
    if (o.tanks && o.stair === false) for (const a of [0.3, 0.6]) tank(...Q(a, 0.3), h, o.tanks);
    if (o.solar)
      for (let i = 0; i < 3; i++) {
        const a = Q(0.12, 0.2 + i * 0.15),
          b = Q(0.88, 0.2 + i * 0.15),
          d = p.D * 0.13,
          n = [w.n[0] * d, w.n[1] * d];
        B.quad(
          [...a, h + 1.35],
          [...b, h + 1.35],
          [b[0] + n[0], b[1] + n[1], h + 0.95],
          [a[0] + n[0], a[1] + n[1], h + 0.95],
          [0, 0, 1],
          '#1d2a45',
        );
        for (const q of [a, b]) B.box(q[0], q[1], h, w.u, 0.06, 0.06, 1.35, STEEL);
      }
    if (o.sheet)
      o.sheet.forEach(([c, from, to]) => {
        for (let k = 0; k < 10; k++) {
          const s0 = -0.03 + (k * 1.06) / 10,
            s1 = s0 + 0.106,
            z = (s) => h + 2.7 - Math.abs(s - 0.5) * 1.1;
          const q = [Q(s0, from), Q(s1, from), Q(s1, to), Q(s0, to)];
          const t = k % 2 ? c : o.sheet2?.[c] || c;
          B.quad([...q[0], z(s0)], [...q[1], z(s1)], [...q[2], z(s1)], [...q[3], z(s0)], [0, 0, 1], t);
          B.quad(
            [...q[0], z(s0) - 0.03],
            [...q[1], z(s1) - 0.03],
            [...q[2], z(s1) - 0.03],
            [...q[3], z(s0) - 0.03],
            [0, 0, -1],
            '#8b8e8c',
          );
        }
        for (const a of [0.03, 0.97])
          for (const b of [from + 0.02, to - 0.02]) B.box(...Q(a, b), h, w.u, 0.08, 0.08, 2.15, STEEL);
      });
    if (o.pots)
      for (let k = 0; k < 6; k++) {
        const [x, y] = Q(0.1 + k * 0.16, 0.06);
        B.box(x, y, h + 0.9, w.u, 0.3, 0.3, 0.26, '#9c4f34');
        tuft(x, y, h + 1.1, 0.3, 5);
      }
  };
  // ---- plants: a handful of leaves, seen from both sides
  const LEAF = ['#4b6b2c', '#3d5c27', '#5f7d35', '#6d8a3a'];
  const leaf = (a, b, c, d, color) => {
    const n = [
      (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]),
      (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]),
      0.6,
    ];
    B.quad(a, b, c, d, n, color);
    B.quad(a, b, c, d, [-n[0], -n[1], -0.6], color);
  };
  function tuft(x, y, h, r, n) {
    for (let k = 0; k < n; k++) {
      const a = rnd() * 6.28,
        l = r * (0.7 + rnd() * 0.6),
        up = r * (0.7 + rnd() * 1.3),
        w = r * 0.28,
        c = [Math.cos(a), Math.sin(a)],
        P = (d, e, z) => [x + c[0] * d - c[1] * e, y + c[1] * d + c[0] * e, h + z];
      leaf(P(0, 0, 0), P(l * 0.55, -w, up * 0.75), P(l, 0, up), P(l * 0.55, w, up * 0.8), pick(LEAF));
    }
  }
  const bush = (x, y, r = 0.55) => {
    tuft(x, y, 0, r, 8);
    tuft(x + r * 0.3, y, r * 0.6, r * 0.8, 4);
  };
  // yellow-green garden palm: a few thin stems with bent leaves
  const areca = (x, y, high = 2.4) => {
    for (let k = 0; k < 3; k++) {
      const X = x + (rnd() - 0.5) * 0.7,
        Y = y + (rnd() - 0.5) * 0.7,
        H = high * (0.55 + rnd() * 0.3);
      B.box(X, Y, 0, U, 0.07, 0.07, H, '#93934f');
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + rnd(),
          l = 0.9 + rnd() * 0.5,
          c = [Math.cos(a), Math.sin(a)],
          P = (d, e, z) => [X + c[0] * d - c[1] * e, Y + c[1] * d + c[0] * e, H + z],
          col = pick(['#7d8f35', '#64802f', '#8b9a3f']);
        leaf(P(0, 0.03, 0), P(0, -0.03, 0), P(l * 0.5, -0.17, l * 0.65), P(l * 0.5, 0.17, l * 0.65), col);
        leaf(
          P(l * 0.5, 0.17, l * 0.65),
          P(l * 0.5, -0.17, l * 0.65),
          P(l * 1.15, -0.04, l * 0.4),
          P(l * 1.15, 0.04, l * 0.4),
          col,
        );
      }
    }
  };

  // ---- shops: a real room behind the wall. The wall needs a gap there
  const room = (w, s, t, h, d, wall, lit = true) => {
    const c = [...w.P((s + t) / 2, -d)],
      q = (a, b, x, y, n, col) => B.quad(a, b, x, y, n, col),
      p = (x, o, z) => [...w.P(x, o), z];
    q(p(s, -d, 0.15), p(t, -d, 0.15), p(t, -d, h), p(s, -d, h), [w.n[0], w.n[1], 0], wall);
    q(p(s, 0, 0.15), p(s, -d, 0.15), p(s, -d, h), p(s, 0, h), [w.u[0], w.u[1], 0], wall);
    q(p(t, 0, 0.15), p(t, -d, 0.15), p(t, -d, h), p(t, 0, h), [-w.u[0], -w.u[1], 0], wall);
    q(p(s, 0, 0.15), p(t, 0, 0.15), p(t, -d, 0.15), p(s, -d, 0.15), [0, 0, 1], '#8f877a');
    q(p(s, 0, h), p(t, 0, h), p(t, -d, h), p(s, -d, h), [0, 0, -1], '#b9b3a6');
    slab(w, s, t, 0, 0.15, 0.5, CONCRETE);
    if (lit)
      G.lamp.quad(
        p((s + t) / 2 - 0.6, -d + 0.05, h - 0.35),
        p((s + t) / 2 + 0.6, -d + 0.05, h - 0.35),
        p((s + t) / 2 + 0.6, -d + 0.05, h - 0.27),
        p((s + t) / 2 - 0.6, -d + 0.05, h - 0.27),
        [w.n[0], w.n[1], 0],
        '#f4f2e6',
      );
    if (lit) kit.shop(w.P(s, 0), w.P(t, 0), 0.15, h);
    return c;
  };
  const shelves = (w, s, t, d) => {
    for (const z of [0.95, 1.4, 1.85]) {
      slab(w, s + 0.1, t - 0.1, z, z + 0.04, -d + 0.35, '#8a6a48', -d);
      for (let x = s + 0.2; x < t - 0.35; x += 0.3)
        if (rnd() < 0.85) face(w, x, x + 0.2 + rnd() * 0.08, z + 0.04, z + 0.2 + rnd() * 0.18, -d + 0.3, pick(GOODS));
    }
  };
  const counter = (w, s, t, o, c) => {
    slab(w, s, t, 0.15, 1.05, o, c, o - 0.5);
    slab(w, s - 0.05, t + 0.05, 1.05, 1.11, o + 0.05, '#c9c6bd', o - 0.55);
    for (let x = s + 0.25; x < t - 0.2; x += 0.42) slab(w, x, x + 0.18, 1.11, 1.3 + rnd() * 0.12, o - 0.1, pick(GOODS), o - 0.3);
  };
  const shutter = (w, s, t, h, c, down = 0.05) => {
    for (let z = Math.max(0.15, down), k = 0; z < h - 0.3; z += 0.24, k++)
      face(w, s, t, z, Math.min(h, z + 0.24), 0.03 + (k % 2) * 0.012, k % 2 ? c[0] : c[1]);
    slab(w, s, t, h - 0.34, h, 0.24, c[1]);
    for (const x of [s, t]) slab(w, x - 0.05, x + 0.05, 0.1, h, 0.08, STEEL);
  };
  const awning = (w, s, t, h, d, a, b, drop = 0.55) => {
    const n = Math.max(4, Math.round((t - s) / 0.5));
    for (let k = 0; k < n; k++) {
      const x = s + ((t - s) * k) / n,
        y = s + ((t - s) * (k + 1)) / n,
        c = k % 2 ? a : b,
        q = [
          [...w.P(x, 0), h],
          [...w.P(y, 0), h],
          [...w.P(y, d), h - drop],
          [...w.P(x, d), h - drop],
        ];
      B.quad(...q, [w.n[0] * 0.4, w.n[1] * 0.4, 0.9], c);
      B.quad(...q.map((v) => [v[0], v[1], v[2] - 0.02]), [0, 0, -1], '#77756e');
    }
    for (const x of [s + 0.05, t - 0.05]) slab(w, x - 0.03, x + 0.03, 0, h - drop, d, STEEL, d - 0.06);
  };
  const stool = (x, y, c) => {
    B.box(x, y, 0.4, U, 0.32, 0.32, 0.05, c, true);
    for (const i of [-0.12, 0.12]) B.box(x + i, y, 0, U, 0.03, 0.26, 0.4, STEEL);
  };
  const chair = (x, y, u, c) => {
    stool(x, y, c);
    B.box(x + u[1] * 0.15, y - u[0] * 0.15, 0.45, u, 0.34, 0.04, 0.42, c);
  };
  const table = (x, y, c = '#d9d5ca') => {
    B.box(x, y, 0.7, U, 0.8, 0.8, 0.04, c, true);
    B.box(x, y, 0, U, 0.08, 0.08, 0.7, STEEL);
  };
  const can = (x, y) => {
    B.cyl(x, y, 0, 0.14, 0.4, '#5f9fc9', 8);
    B.cyl(x, y, 0.4, 0.06, 0.1, '#3f7fb5', 6);
  };
  // shops in a row on one wall: [word, colour of the board, ink, open]
  const shops = (w, list, h, from, to, cols) => {
    const st = (to - from) / list.length;
    list.forEach(([word, bg, ink, open], k) => {
      const s = from + st * k + 0.15,
        t = from + st * (k + 1) - 0.15;
      if (open) {
        room(w, s, t, h, 2.6, cols[0]);
        shelves(w, s, t, 2.6);
        counter(w, s + 0.15, t - (st > 3 ? 1.1 : 0.7), 0.05, pick(['#8a5a3a', '#4c6d86', '#a8402f']));
        slab(w, s, t, h - 0.3, h, 0.24, '#7d8688');
        can(...w.P(t - 0.3, 0.7));
      } else shutter(w, s, t, h, cols[1]);
      if (word) board(w, (s + t) / 2, h + 0.12, t - s, 0.72, 0.32, { bg, ink, lines: word });
    });
  };
  const gaps = (n, h, from, to, open) => {
    const st = (to - from) / n;
    return open.map((k) => [from + st * k + 0.15, from + st * (k + 1) - 0.15, 0, h]);
  };

  // a wall from p to q that looks to the right of its direction, and a turned rectangle
  const free = (p, q) => ({
      a: p,
      b: q,
      L: Math.hypot(q[0] - p[0], q[1] - p[1]),
      u: [(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1])],
    }),
    line = (p, q) => {
      const w = free(p, q);
      w.n = [w.u[1], -w.u[0]];
      w.P = (s, o = 0) => [p[0] + w.u[0] * s + w.n[0] * o, p[1] + w.u[1] * s + w.n[1] * o];
      return w;
    };
  const rect = (x, y, u, L, D) => {
    const n = [u[1], -u[0]],
      P = (a, b) => [x + u[0] * a + n[0] * b, y + u[1] * a + n[1] * b];
    return [P(-L / 2, D / 2), P(L / 2, D / 2), P(L / 2, -D / 2), P(-L / 2, -D / 2)];
  };

  // ---- the row along the lane, from the station road to the north
  const SHUT = [
    ['#7f8b92', '#8e9aa0'],
    ['#5e7f9b', '#6d8da8'],
  ];
  const ROW = [
    // yellow home with the gable
    { y: -200, gable: true, floors: 3, wall: ['#a39d92', '#8f897d'], posts: 'stone', gate: 'gold' },
    // white home with brown balconies, plants on the roof
    {
      y: -188,
      floors: 3,
      fh: 3.1,
      c: '#ece7da',
      frame: '#6a4a36',
      ledge: '#7a5a44',
      low: '#a9a59b',
      balcony: 'wall',
      bc: '#a08457',
      roof: '#b5b0a4',
      tanks: '#1d1f22',
      pots: true,
      wall: ['#a8a196', '#928c80'],
      gate: 'bars',
    },
    // brown stone strips, green gate posts, dark glass bay
    {
      y: -177,
      floors: 3,
      fh: 3.1,
      c: '#c9ae84',
      strips: true,
      frame: '#eceae2',
      ledge: '#e9e4d6',
      bay: true,
      roof: '#cfcabd',
      tanks: '#1d1f22',
      wall: ['#8f8c82', '#6e6c65'],
      posts: '#3f7a4c',
      gate: 'bars',
      board: [['S SQUARE DESIGN'], '#23313a', '#f2efe6'],
      palms: 1,
    },
    {
      y: -164,
      floors: 2,
      fh: 3.1,
      c: '#cbbfa8',
      roof: '#d3cec2',
      tanks: '#e8e6df',
      wall: ['#b9b3a5', '#9b9588'],
      gate: 'sheet',
      plain: true,
      palms: 2,
    },
    {
      y: -152,
      floors: 2,
      fh: 3.2,
      c: '#e0c99c',
      ledge: '#8c5a40',
      roof: '#8a6a55',
      solar: true,
      tanks: '#e8e6df',
      balcony: 'steel',
      wall: ['#e0d6bb', '#8c5a40'],
      gate: 'bars',
      palms: 1,
      board: [['SHARVARI', 'BEAUTY SALON'], '#b8326b', '#ffffff'],
    },
    {
      y: -142,
      floors: 2,
      fh: 3.1,
      c: '#d9dcc2',
      ledge: '#dcd3b8',
      roof: '#d9d2ba',
      pots: true,
      tanks: '#e8e6df',
      balcony: 'wall',
      bc: '#6f8a55',
      wall: ['#e5e0d0', '#6f8a55'],
      gate: 'bars',
      palms: 2,
    },
    // blue and red sheet roof
    {
      y: -130,
      floors: 2,
      fh: 3.1,
      c: '#e6d3a4',
      band: ['#b9605a', 0.2],
      roof: '#c8b9a6',
      stair: false,
      tanks: '#1d1f22',
      sheet: [
        ['#7f97b0', 0.08, 0.56],
        ['#b5503d', 0.56, 0.98],
      ],
      balcony: 'steel',
      wall: ['#d8c9a0', '#b9605a'],
      gate: 'gold',
      posts: 'stone',
      palms: 1,
    },
    // peach home with a white strip and balconies
    {
      y: -120,
      floors: 3,
      fh: 3,
      c: '#e8a878',
      side: '#f0ebe0',
      band: ['#c9603f', 0.2],
      frame: '#f0ede5',
      roof: '#c8b9a6',
      stair: false,
      tanks: '#1d1f22',
      balcony: 'steel',
      wall: ['#e6cdb0', '#c9603f'],
      gate: 'gold',
    },
    // cream home with a strip of green glass
    {
      y: -108,
      floors: 3,
      fh: 3,
      c: '#ebe3cc',
      green: true,
      ledge: '#d9d0b6',
      roof: '#c9c3b4',
      tanks: '#1d1f22',
      wall: ['#d8cda9', '#8f9a6b'],
      gate: 'bars',
      palms: 1,
    },
    // white home with dark red bands, open ground floor on posts, steel stair at the side
    {
      y: -97,
      floors: 3,
      fh: 3.1,
      c: '#efeeea',
      band: [MAROON, 0.3],
      line: MAROON,
      porch: true,
      steps: true,
      frame: '#e4e2da',
      roof: '#c7c3b8',
      tanks: '#1d1f22',
      wall: ['#e9e7e0', MAROON],
      gate: 'bars',
    },
    // yellow and orange, tin roof over the gate of brown boards
    {
      y: -84,
      floors: 3,
      fh: 3,
      c: '#eccf86',
      side: '#e08a45',
      ledge: '#dc8b48',
      frame: '#e8e2d0',
      roof: '#b8ad98',
      stair: false,
      tanks: '#1d1f22',
      sheet: [['#a8483a', 0.3, 0.95]],
      balcony: 'wall',
      bc: '#e08a45',
      wall: ['#d9c58c', '#8a8a35'],
      posts: '#83852f',
      gate: 'slat',
      canopy: true,
    },
    {
      y: -74,
      floors: 2,
      fh: 3.1,
      c: '#dfd7c6',
      ledge: '#8f5b45',
      roof: '#bdb6a6',
      solar: true,
      tanks: '#1d1f22',
      balcony: 'steel',
      wall: ['#d6cfbe', '#8f5b45'],
      gate: 'sheet',
      palms: 1,
      board: [['ASHA', 'BOYS HOSTEL'], '#f3efe2', '#1f4f8c'],
    },
  ];
  const plots = ROW.map((o) => {
    const p = near(64 + (o.y + 160) * 0.1, o.y);
    return { o, p, s: sOf(mid(p)) };
  });
  const WALL = 4.05; // the garden walls stand this far from the middle of the lane

  const wallLine = (s, t, o, h, c, top) => {
    const n = Math.max(1, Math.round((t - s) / 6));
    for (let k = 0; k < n; k++) {
      const a = s + ((t - s) * k) / n,
        b = s + ((t - s) * (k + 1)) / n,
        [x, y] = at((a + b) / 2, o);
      B.box(x, y, -0.4, U, b - a, 0.2, h + 0.4, c);
      B.box(x, y, h, U, b - a, 0.32, 0.1, top, true);
      // wet dark foot
      const f = (z, d, col) =>
        B.quad(
          [...at(a, o - d), -0.05],
          [...at(b, o - d), -0.05],
          [...at(b, o - d), z],
          [...at(a, o - d), z],
          [WEST[0], WEST[1], 0],
          col,
        );
      f(0.16 + rnd() * 0.16, 0.115, '#857c6c');
    }
    solids.push([at(s, o), at(t, o)]);
  };
  const gate = (s, width, o, look) => {
    const g = at(s, o);
    kit.level(g, () => {
      const stone = look.posts === 'stone',
        post = stone ? '#9a9994' : look.posts || look.wall[0];
      for (const k of [-1, 1]) {
        const [x, y] = at(s + k * (width / 2 + 0.2), o);
        B.box(x, y, -0.4, U, 0.42, 0.42, 2.25, post);
        B.box(x, y, 1.85, U, 0.54, 0.54, 0.12, stone ? '#dfae3c' : look.posts ? '#d8d3c6' : look.wall[1], true);
        // white joints between the stones
        if (stone)
          for (let z = 0.1, i = 0; z < 1.8; z += 0.24, i++) {
            const J = (a, b, h, t) =>
                B.quad(
                  [...at(a, o - 0.215), h],
                  [...at(b, o - 0.215), h],
                  [...at(b, o - 0.215), t],
                  [...at(a, o - 0.215), t],
                  [WEST[0], WEST[1], 0],
                  '#dedbd2',
                ),
              c = s + k * (width / 2 + 0.2);
            J(c - 0.21, c + 0.21, z, z + 0.03);
            J(c + (i % 2 ? 0.04 : -0.09), c + (i % 2 ? 0.07 : -0.06), z, z + 0.24);
          }
      }
      const w = { u: [-U[0], -U[1]], n: WEST, P: (a, d) => at(s + width / 2 - a, o - d) };
      if (look.gate === 'bars' || look.gate === 'gold') {
        for (const z of [0.1, 0.85, 1.5]) slab(w, 0, width, z, z + 0.05, 0.03, DARK, -0.03);
        for (let x = 0.06; x < width; x += 0.15) {
          face(w, x, x + 0.03, 0.1, 1.55 + 0.12 * Math.sin((x / width) * Math.PI), 0.02, '#33383c');
          B.quad(
            [...w.P(x, 0), 0.1],
            [...w.P(x + 0.03, 0), 0.1],
            [...w.P(x + 0.03, 0), 1.6],
            [...w.P(x, 0), 1.6],
            [E[0], E[1], 0],
            '#33383c',
          );
        }
        slab(w, width / 2 - 0.05, width / 2 + 0.05, 0.05, 1.6, 0.04, DARK, -0.04);
        if (look.gate === 'gold')
          // gold points on the bars and gold rings
          for (let x = 0.075, k = 0; x < width; x += 0.15, k++) {
            const z = 1.55 + 0.12 * Math.sin((x / width) * Math.PI);
            B.quad(
              [...w.P(x, 0.03), z],
              [...w.P(x + 0.045, 0.03), z + 0.07],
              [...w.P(x, 0.03), z + 0.2],
              [...w.P(x - 0.045, 0.03), z + 0.07],
              [WEST[0], WEST[1], 0],
              '#d9a636',
            );
            if (k % 2) face(w, x - 0.05, x + 0.05, 0.93, 1.03, 0.035, '#d9a636');
            if (k % 3 === 0) face(w, x - 0.04, x + 0.04, 0.5, 0.58, 0.035, '#d9a636');
          }
      } else if (look.gate === 'slat') {
        slab(w, 0, width, 0.08, 1.7, 0, '#3b2226', -0.05);
        for (let z = 0.16; z < 1.6; z += 0.24)
          slab(w, 0.08, width / 2 - 0.08, z, z + 0.17, 0.04, pick(['#a87843', '#b5854d', '#9a6c3b']));
        for (let z = 0.16; z < 1.6; z += 0.24)
          slab(w, width / 2 + 0.08, width - 0.08, z, z + 0.17, 0.04, pick(['#a87843', '#b5854d', '#9a6c3b']));
      } else {
        slab(w, 0, width, 0.08, 1.7, 0.02, '#4e5f6b', -0.03);
        for (const x of [0.04, width / 2, width - 0.04]) slab(w, x - 0.04, x + 0.04, 0.08, 1.7, 0.06, '#3f4d57');
        slab(w, 0, width, 1.2, 1.26, 0.05, '#3f4d57');
      }
      if (look.canopy) {
        // tin roof over the gate
        for (let k = 0; k < 14; k++) {
          const a = s - 2.6 + k * 0.37,
            q = [at(a, o - 0.55), at(a + 0.37, o - 0.55), at(a + 0.37, o + 2.6), at(a, o + 2.6)],
            c = k % 2 ? '#7b7f80' : '#5f6466';
          B.quad([...q[0], 2.5], [...q[1], 2.5], [...q[2], 2.95], [...q[3], 2.95], [0, 0, 1], c);
          B.quad([...q[0], 2.47], [...q[1], 2.47], [...q[2], 2.92], [...q[3], 2.92], [0, 0, -1], '#4d5153');
        }
        for (const a of [-2.4, 2.4]) for (const d of [0.1, 2.4]) B.box(...at(s + a, o + d), 0, U, 0.09, 0.09, 2.6, DARK);
      }
      if (look.board) {
        const [lines, bg, ink] = look.board,
          left = { u: [-U[0], -U[1]], n: WEST, P: (a, d) => at(s - a, o - d) };
        if (look.canopy) board(left, 0, 2.62, 3.2, 0.9, 0.62, { bg, ink, lines });
        else board(left, width / 2 + 1.45, 0.72, 1.9, 0.85, 0.24, { bg, ink, lines });
      }
    });
    // ramp of cement from the asphalt to the gate
    const q = (a, d) => [...at(s + a, d), 0.07];
    B.quad(q(-width / 2, 3.1), q(width / 2, 3.1), q(width / 2, o), q(-width / 2, o), [0, 0, 1], '#a39d90');
  };

  plots.forEach(({ o, p }, i) => {
    const f = facing(p, WEST),
      s0 = i ? (plots[i - 1].s + plots[i].s) / 2 : 8,
      s1 = i < plots.length - 1 ? (plots[i].s + plots[i + 1].s) / 2 : plots[i].s + 5.5;

    if (o.gable) gableHome(p, f);
    else {
      const main = {
          floors: o.floors,
          fh: o.fh,
          c: o.c,
          cap: o.band ? o.band[0] : o.c,
          line: o.line,
          ledge: o.ledge || '#d6d1c4',
          ww: 1.3,
          wh: 1.25,
          bay: 4.3,
          margin: 0.7,
          depth: 0.18,
          ac: 0.08,
          glass: o.glass ?? GLASS.slide,
          frame: o.frame,
          roof: o.roof,
        },
        n = p.length,
        per = {};
      // the wall to the lane is made by hand, the back wall is plain
      if (o.low) for (let k = 0; k < n; k++) if (k !== f) per[k] = { fl: { 0: { c: o.low, ww: 1.1 } } };
      per[f] = { blank: true, c: o.side && !o.canopy ? o.side : o.c };
      const h = kit.house(p, main, per),
        w = h.edge(f),
        D = Math.max(h.edge((f + 1) % n).L, 9);
      h.w = w;
      h.D = D;
      h.level(() => {
        const L = w.L,
          F = o.fh;
        if (o.band) for (let k = 0; k < n; k++) slab(h.edge(k), 0, h.edge(k).L, h.h - o.band[1], h.h + 0.1, 0.1, o.band[0]);
        const win = (s, t, z, k = GLASS.slide) => {
          glass(w, s, t, z + 0.95, z + 2.25, 0.03, k, o.frame || '#d9dad5');
          slab(w, s - 0.15, t + 0.15, z + 2.33, z + 2.42, 0.5, o.ledge || '#dcd8cc');
          slab(w, s - 0.08, t + 0.08, z + 0.86, z + 0.95, 0.12, '#dcd8cc');
        };
        for (let k = 0; k < o.floors; k++) {
          const z = k * F;
          if (!k) {
            if (o.porch) {
              // open ground floor: dark wall far behind white posts
              face(w, 0.3, L - 0.3, 0.1, F - 0.35, 0.02, '#8d8a83');
              for (const s of [0.15, L / 2, L - 0.4]) slab(w, s, s + 0.28, 0, F, 1.7, o.c, 1.42);
              slab(w, 0, L, F - 0.35, F, 1.75, o.c);
              slab(w, 0, L, F - 0.05, F + 0.1, 1.82, MAROON);
              face(w, L * 0.62, L * 0.62 + 1, 0.15, 2.2, 0.05, '#4a3026');
              glass(w, 0.8, 2.3, 1, 2.1, 0.05, GLASS.grille);
              slab(w, 0, L, 0, 0.15, 1.7, CONCRETE);
              continue;
            }
            door(w, L * 0.72, o.plain ? '#5a5148' : WOOD);
            win(L * 0.12, L * 0.12 + 1.5, 0, GLASS.grille);
            continue;
          }
          if (o.green) {
            // a strip of green glass round the corner
            glass(w, 0.35, L - 0.35, z + 0.75, z + 2.3, 0.05, GLASS.ribbon, '#5c8a72', false);
            slab(w, 0.1, L - 0.1, z + 2.35, z + 2.47, 0.55, '#e9e3d0');
            slab(w, 0.1, L - 0.1, z + 0.55, z + 0.75, 0.2, '#7f9a86');
          } else if (o.bay) {
            slab(w, 0.3, 2.3, z + 0.1, z + 2.7, 0.6, '#2d3437');
            glass(w, 0.4, 2.2, z + 0.3, z + 2.5, 0.63, GLASS.curtain, '#4d585c', false);
            win(L - 2.1, L - 0.7, z);
          } else if (o.balcony) {
            if (o.side) slab(w, 0, 0.9, z, z + F, 0.25, '#efeae0');
            balcony(w, o.side ? 1.1 : 0.4, L - 0.3, z, 1.15, o.bc || o.c, o.balcony);
          } else {
            win(L * 0.1, L * 0.1 + 1.6, z, o.cages ? GLASS.grille : GLASS.slide);
            win(L * 0.58, L * 0.58 + 1.5, z, o.cages ? GLASS.grille : GLASS.slide);
            if (o.cages)
              for (const s of [L * 0.1, L * 0.58]) {
                // cage of thin bars in front of the window
                for (let x = s; x < s + 1.62; x += 0.4) slab(w, x, x + 0.025, z + 0.9, z + 2.3, 0.36, '#5a3b32', 0.335);
                for (const y of [0.9, 1.35, 1.8, 2.28]) slab(w, s - 0.05, s + 1.65, z + y, z + y + 0.03, 0.37, '#5a3b32', 0.02);
              }
          }
        }
        if (o.strips)
          // thin stone strips on the front
          for (let z = 0.35; z < h.h; z += 0.31) face(w, 2.4, L, z, z + 0.05, 0.012, '#b0966c');
        if (o.steps) {
          // steel stair along the side that looks to the north
          const v = h.edge((f + n - 1) % n).L > 5 ? h.edge((f + n - 1) % n) : h.edge((f + 1) % n),
            S = 14;
          for (let k = 0; k < S; k++) {
            const s = v.L - 0.6 - k * 0.3;
            slab(v, s - 0.3, s, k * 0.235 + 0.15, k * 0.235 + 0.19, 0.95, STEEL, 0.1);
            if (k % 2 === 0) slab(v, s - 0.17, s - 0.13, k * 0.235 + 0.19, k * 0.235 + 1.1, 0.95, '#4d565b', 0.91);
          }
          const a = [...v.P(v.L - 0.7, 0.93), 1.2],
            b = [...v.P(v.L - 0.7 - S * 0.3, 0.93), 1.2 + S * 0.235];
          B.quad(a, b, [b[0], b[1], b[2] + 0.06], [a[0], a[1], a[2] + 0.06], [v.n[0], v.n[1], 0], '#4d565b');
          slab(v, v.L - 0.9 - S * 0.3 - 0.9, v.L - 0.6 - S * 0.3, S * 0.235 + 0.1, S * 0.235 + 0.19, 0.95, STEEL);
        }
        for (let k = 0; k < n; k++) if (h.edge(k).L > 4) stains(h.edge(k), h.h, 3);
        pipe(h.edge((f + 1) % n), 0.7, h.h);
        pipe(h.edge((f + n - 1) % n), h.edge((f + n - 1) % n).L - 0.9, h.h);
        roofThings(h, h.h, o);
      });
    }
    // garden wall with the gate, one for each plot
    const c = plots[i].s,
      gs = o.canopy ? c + 0.6 : c - 0.6,
      gw = o.gate === 'sheet' ? 2.6 : 3,
      high = o.porch ? 1.45 : 1.15 + rnd() * 0.35;
    wallLine(s0 + 0.12, gs - gw / 2 - 0.4, WALL, high, ...o.wall);
    wallLine(gs + gw / 2 + 0.4, s1 - 0.12, WALL, high, ...o.wall);
    solids.push([at(gs - gw / 2 - 0.4, WALL), at(gs + gw / 2 + 0.4, WALL)]);
    gate(gs, gw, WALL, o);
    // the wall between two plots
    if (i < plots.length - 1) {
      const a = at(s1, WALL),
        b = at(s1, 21);
      const v = E,
        L = 17;
      for (let k = 0; k < 3; k++) {
        const m = at(s1, WALL + (L * (k + 0.5)) / 3);
        B.box(...m, -0.4, v, L / 3, 0.15, 1.7, '#b1aa9c');
      }
      solids.push([a, b]);
    }
    // plants behind and in front of the wall
    for (const s of [s0 + 1, s1 - 1]) if (rnd() < 0.8) bush(...at(s, WALL + 0.75), 0.5 + rnd() * 0.25);
    for (let k = 0; k < (o.palms || 0); k++) areca(...at(s1 - 0.8 - k * 0.9, WALL + 0.9 + rnd() * 0.5), 2.2 + rnd());
  });

  // ---- yellow home with the gable: two floors in front with a red terrace on top, three floors behind
  function gableHome(p, f) {
    const n = p.length,
      Q = (k) => p[(f + k) % n],
      mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      c = '#e9cf98',
      red = '#a2555a',
      m = [mix(Q(1), Q(2), 0.36), mix(Q(0), Q(3), 0.36)],
      o = {
        fh: 3.2,
        c,
        cap: c,
        line: red,
        ledge: red,
        ww: 1.2,
        wh: 1.25,
        bay: 4.3,
        depth: 0.18,
        glass: GLASS.grille,
        frame: '#6a4236',
        at: mix(m[0], m[1], 0.5),
      },
      back = kit.house([m[1], m[0], Q(2), Q(3)], { ...o, floors: 3, roof: '#cbbd9f' }),
      h = kit.house([Q(0), Q(1), ...m], { ...o, floors: 2, roof: '#a2534a' }, { 0: { blank: true }, 2: { blank: true } }),
      w = h.edge(0),
      L = w.L,
      N = [w.n[0], w.n[1], 0],
      R = (a, d, z) => [...w.P(a, d), z];
    h.level(() => {
      // fine lines in the plaster
      for (let z = 3.6; z < 6.3; z += 0.42) face(w, 0, L, z, z + 0.03, 0.012, '#d3b67e');
      // ground floor: dark porch behind a blue folding grille
      face(w, 0.5, 5.6, 0.1, 2.75, 0.02, '#3a3431');
      for (let x = 0.55, k = 0; x < 5.6; x += 0.25, k++) {
        const y = Math.min(5.6, x + 0.25);
        face(w, x, x + 0.03, 0.1, 2.7, 0.06, '#3f62a0');
        for (const z of [0.3, 1.1, 1.9])
          B.quad(
            R(x, 0.05, z),
            R(x, 0.05, z + 0.04),
            R(y, 0.05, z + (k % 2 ? -0.16 : 0.24)),
            R(y, 0.05, z + (k % 2 ? -0.2 : 0.2)),
            N,
            '#4a6fae',
          );
      }
      slab(w, 0, L, 2.95, 3.3, 0.45, red);
      slab(w, 0, L, 2.75, 2.95, 0.3, c);
      // blue tin sheet over the parking place
      for (let k = 0; k < 8; k++) {
        const x = 5.7 + k * 0.38,
          t = k % 2 ? '#8fa6bd' : '#7d95ae';
        B.quad(R(x, 0.4, 2.9), R(x + 0.38, 0.4, 2.9), R(x + 0.38, 2.3, 2.5), R(x, 2.3, 2.5), [0, 0, 1], t);
        B.quad(R(x, 0.4, 2.88), R(x + 0.38, 0.4, 2.88), R(x + 0.38, 2.3, 2.48), R(x, 2.3, 2.48), [0, 0, -1], '#6d7f92');
      }
      door(w, 7);
      // the part with the gable stands out, with a big brown window with a pattern
      const a = 2,
        b = 6.1,
        c0 = (a + b) / 2,
        top = 5.5,
        peak = 6.75,
        D = 0.4;
      slab(w, a, b, 3.3, top, D, c);
      B.quad(R(a, D, top), R(b, D, top), R(c0, D, peak), R(c0, D, peak), N, c);
      for (const k of [-1, 1]) {
        const e = c0 + k * 2.35,
          z = 5.42;
        B.quad(R(e, 0, z + 0.2), R(c0, 0, peak + 0.2), R(c0, 0.85, peak + 0.2), R(e, 0.85, z + 0.2), [0, 0, 1], red);
        B.quad(R(e, 0, z), R(c0, 0, peak), R(c0, 0.85, peak), R(e, 0.85, z), [0, 0, -1], '#7f4347');
        B.quad(R(e, 0.85, z), R(c0, 0.85, peak), R(c0, 0.85, peak + 0.2), R(e, 0.85, z + 0.2), N, red);
      }
      const lattice = (s, t, z, k, d) => {
        slab(w, s - 0.07, t + 0.07, z - 0.07, k + 0.07, d, '#d9bd84', d - 0.08);
        face(w, s, t, z, k, d + 0.01, '#4a2f2a');
        for (let x = s + 0.18; x < t; x += 0.36)
          for (let y = z + 0.18; y < k; y += 0.36)
            B.quad(
              R(x, d + 0.02, y - 0.12),
              R(x + 0.12, d + 0.02, y),
              R(x, d + 0.02, y + 0.12),
              R(x - 0.12, d + 0.02, y),
              N,
              '#80605a',
            );
      };
      lattice(2.75, 5.35, 3.6, 5.3, D);
      lattice(0.6, 1.25, 3.7, 4.8, 0.08);
      slab(w, 0.4, 1.45, 4.88, 5.02, 0.4, red);
      // balcony with white posts at the right
      face(w, 6.4, L - 0.15, 3.35, 5.6, 0.02, '#5b3a36');
      slab(w, 6.2, L, 3.3, 3.42, 1, c);
      slab(w, 6.2, L, 4.2, 4.28, 1, '#f0ece2', 0.9);
      for (let x = 6.3; x < L; x += 0.24) face(w, x, x + 0.08, 3.42, 4.2, 0.97, '#f0ece2');
      slab(w, 6.2, L, 5.7, 5.85, 1.1, red);
      for (const k of [1, 3]) stains(h.edge(k), 6.4, 2);
      // third floor, behind the terrace
      const v = back.edge(0);
      glass(v, 1, 2.8, 7.2, 8.6, 0.03, GLASS.slide);
      face(v, 5, 5.9, 6.5, 8.5, 0.03, WOOD);
      for (const s of [1.4, 2.9]) tank(...w.P(s, -1.6), 6.42, '#e8e6df', 0.5);
      tank(...v.P(3, -4), 9.62);
    });
  }

  // ---- corner restaurant: one floor with a dark front, bare frame and red board on the roof, yellow chairs behind a low wall
  {
    const A = [54.6, -210.6],
      F = [67.7, -214.05],
      p = [A, F, [69.1, -208.45], [55.9, -205.4]];
    kit.around.b.push([...p, 1]); // solid, and no tree grows in it
    const L = Math.hypot(F[0] - A[0], F[1] - A[1]),
      open = [
        [0.5, 3.6, 0, 2.6],
        [4.2, 8.6, 0, 2.6],
        [9.2, L - 0.5, 0, 2.6],
      ],
      h = kit.house(
        p,
        { floors: 1, fh: 3.1, c: '#8f8b83', cap: '#6d6b67', roof: '#a7a297', blank: true, fl: {} },
        { 0: { c: '#4b4e50', gap: open } },
      ),
      w = h.edge(0),
      d = 3.4;
    h.level(() => {
      room(w, 0.5, 3.6, 2.6, 3, '#5d6062');
      room(w, 4.2, 8.6, 2.6, 3, '#6c6f70');
      room(w, 9.2, L - 0.5, 2.6, 3, '#6c6f70');
      // steel cooking place on the left, red picture on the back wall
      slab(w, 0.8, 3, 0.15, 1, -1.2, '#8d9396', -2);
      slab(w, 0.7, 3.1, 1.9, 2.4, -1, '#5b6063', -2.1);
      slab(w, 9.6, 11.6, 0.15, 1.05, -1.6, '#4a4d4f', -2.1);
      face(w, 5.4, 7.2, 1.3, 2.1, -2.96, '#a3271f');
      const jali = {
        bg: '#eceae3',
        dots: 48,
        draw: (c, W, H) => {
          c.fillStyle = '#4a4d4f';
          const a = W / 4;
          for (let y = a / 2; y < H; y += a)
            for (let x = a / 2; x < W; x += a) {
              c.beginPath();
              c.moveTo(x, y - a * 0.38);
              c.lineTo(x + a * 0.38, y);
              c.lineTo(x, y + a * 0.38);
              c.lineTo(x - a * 0.38, y);
              c.fill();
            }
        },
      };
      for (const s of [3.9, 8.9, L - 0.25]) {
        slab(w, s - 0.25, s + 0.25, 0, 2.7, 0.25, '#eceae3');
        sign(...w.P(s, 0.27), 0.1, w.u, 0.5, 2.5, jali);
      }
      slab(w, 0, L, 2.7, 2.85, 1.3, '#3a3d3f');
      // open roof terrace: concrete posts, slab over the left part, dark roof wall, red board
      for (const s of [0.4, 4.8, 9.2, L - 0.3])
        for (const o of [0.35, 5]) B.box(...w.P(s, -o), 3.1, w.u, 0.35, 0.35, 2.7, CONCRETE);
      B.box(...w.P(4.6, -2.6), 5.8, w.u, 9.6, 5.4, 0.25, '#a39c8f', true);
      B.box(...w.P(L / 2, -4.9), 5.8, w.u, L, 0.35, 0.25, '#a39c8f', true);
      slab(w, 0, 9.2, 3.1, 4.1, 0.05, '#4a4543', -0.1);
      board(w, 11.3, 3.25, 3.6, 2, 0.35, {
        bg: '#b01f1f',
        ink: ['#ffe14d', '#ffffff'],
        lines: ['ROYAL KHIM', 'MOMOS'],
        edge: '#7a1414',
      });
      const side = h.edge(3);
      stains(side, 3.1, 5);
      slab(side, 0, side.L, 0, 0.3, 0.05, '#857c6c');
    });
    // terrace with dark tiles
    const T = (s, o) => w.P(s, o);
    for (let k = 0; k < 8; k++) {
      const s = (L * k) / 8,
        e = (L * (k + 1)) / 8;
      B.quad(
        [...T(s, 0.05), 0.2],
        [...T(e, 0.05), 0.2],
        [...T(e, d), 0.2],
        [...T(s, d), 0.2],
        [0, 0, 1],
        pick(['#6f6c67', '#777470', '#696661']),
      );
    }
    const low = (p, q, gapAt) => {
      const W = line(p, q);
      for (const [s, t] of gapAt
        ? [
            [0, gapAt[0]],
            [gapAt[1], W.L],
          ]
        : [[0, W.L]]) {
        slab(W, s, t, -0.4, 0.75, 0.1, '#e8e6de', -0.1);
        rail(W, s, t, 0.75, 0, DARK, 0.85, 0.2);
        solids.push([W.P(s), W.P(t)]);
      }
      return W;
    };
    low(T(0, 0.1), T(0, d));
    const south = low(T(0, d), T(L, d), [L - 2, L - 0.4]);
    low(T(L, d), T(L, 0.1));
    low(at(7.7, 4.05), T(0, d)); // closes the gap to the garden wall at the lane
    // pavement in front, up to the footpath
    for (let k = 0; k < 6; k++)
      for (const o of [d + 0.1, d + 1.4]) {
        const a = k * 1.3 - 0.6;
        B.quad(
          [...T(a, o), 0.1],
          [...T(a + 1.3, o), 0.1],
          [...T(a + 1.3, o + 1.3), 0.1],
          [...T(a, o + 1.3), 0.1],
          [0, 0, 1],
          pick(['#a39d92', '#9b958a', '#aaa498']),
        );
      }
    kit.level(south.P(L - 3.4), () => {
      // red and white strip on the fence
      slab(south, L - 4.4, L - 2.4, 0.85, 1.45, 0.08, '#c4202a', 0.03);
      face(south, L - 4.4, L - 2.4, 0.95, 1.05, 0.09, '#f3f1ea');
    });
    kit.level(south.P(L - 1.2), () => {
      for (const s of [L - 2, L - 0.4]) slab(south, s - 0.08, s + 0.08, 0, 1.7, 0.1, '#e0b92d', -0.1);
    });
    for (const s of [2.4, 5, 7.6])
      kit.level(T(s, 1.9), () => {
        B.z0 = 0.2;
        table(...T(s, 1.9));
        chair(...T(s - 0.7, 1.9), w.n, '#e0b92d');
        chair(...T(s + 0.7, 1.9), w.n, '#e0b92d');
        B.z0 = 0;
        solids.push([T(s - 0.4, 1.9), T(s + 0.4, 1.9)]);
      });
  }

  // ---- entrance of the lane: guard hut with a pointed roof, gate leaf that stands open
  {
    const s = 15,
      o = -4,
      [x, y] = at(s, o);
    kit.level([x, y], () => {
      B.box(x, y, -0.4, U, 1.5, 1.2, 0.5, '#8d877b');
      B.box(x, y, 0.1, U, 1.4, 1.15, 2.2, '#cdb98f');
      const r = [at(s - 1, o - 0.62), at(s - 1, o + 0.85), at(s + 1, o + 0.85), at(s + 1, o - 0.62)];
      B.box(...at(s, o + 0.1), 2.3, U, 2, 1.45, 0.12, '#7a5646', true);
      r.forEach((a, i) => {
        const b = r[(i + 1) % 4];
        B.quad(
          [...a, 2.42],
          [...b, 2.42],
          [x, y, 2.95],
          [x, y, 2.95],
          [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 1],
          '#8a6250',
        );
      });
      for (const w of [
        line(at(s + 0.7, o + 0.575), at(s - 0.7, o + 0.575)),
        line(at(s - 0.7, o + 0.575), at(s - 0.7, o - 0.575)),
      ])
        glass(w, w.L / 2 - 0.35, w.L / 2 + 0.35, 1.15, 2, 0.02, GLASS.slide, '#e4e1d6');
      // the gate stands open along the wall
      const g = line(at(s - 1, o + 0.4), at(s - 4, o + 0.4));
      slab(g, 0, 3, 0.1, 1.9, 0.02, '#c9b98c', -0.02);
      for (const x of [0.05, 1.5, 2.95]) slab(g, x - 0.04, x + 0.04, 0.1, 1.95, 0.05, '#a8976a', -0.05);
      slab(g, 3.05, 3.3, -0.3, 2.1, 0.15, '#5d6064', -0.15);
      solids.push([g.a, g.b]);
    });
    solids.push(
      [at(s - 0.7, o + 0.6), at(s + 0.7, o + 0.6)],
      [at(s - 0.7, o + 0.6), at(s - 0.7, o - 0.6)],
      [at(s + 0.7, o + 0.6), at(s + 0.7, o - 0.6)],
    );
    // the ATM room and the notice boards on the college wall are in gates.js
  }

  // ---- hall and food places behind the main road
  const roadU = [0.749, 0.662]; // direction of the main road here
  {
    // hall of the Lions Club with the food mall, grey sheet roof
    const p = rect(113.8, -182.3, roadU, 17, 11),
      w = line(p[0], p[1]);
    kit.around.b.push([...p, 1]); // solid, and no tree grows in it
    kit.level(w.P(8.5), () => {
      for (const q of [line(p[1], p[2]), line(p[2], p[3]), line(p[3], p[0])]) slab(q, 0, q.L, -1, 3.4, 0, '#cfc7b4', -0.2);
      const none = (open) => [null, 0, 0, open];
      shops(w, [none(true), none(true), none(false)], 2.7, 0.2, w.L - 0.2, ['#8f8a7c', SHUT[0]]);
      slab(w, 0, w.L, 2.7, 3.7, 0.1, '#cfc7b4', -0.1);
      for (const s of [0.1, 5.7, 11.3, 16.9]) slab(w, s - 0.15, s + 0.15, 0, 3.6, 0.3, '#b9b1a0');
      board(w, 5.4, 2.8, 8, 0.85, 0.45, { bg: '#c5321f', ink: '#ffffff', lines: ['DHARMRAJ CHAUPATI FOOD MALL'] });
      board(w, 14.1, 2.85, 4.4, 0.75, 0.45, { bg: '#f1efe8', ink: '#24408a', lines: ['LIONS CLUB OF', 'POONA NIGDI HALL'] });
      awning({ ...w, P: (s, o) => w.P(s, o + 0.5) }, 0.2, 11.2, 2.75, 1.1, '#3f8a62', '#4c9a70', 0.35);
      const R = (s, o, h) => [...w.P(s, o), h];
      for (let k = 0; k < 16; k++) {
        const s = -0.5 + k * 1.125,
          t = s + 1.125,
          c = k % 2 ? '#a9adad' : '#979c9d';
        B.quad(R(s, 0.8, 3.75), R(t, 0.8, 3.75), R(t, -5.5, 5), R(s, -5.5, 5), [0, 0, 1], c);
        B.quad(R(s, -5.5, 5), R(t, -5.5, 5), R(t, -11.4, 3.5), R(s, -11.4, 3.5), [0, 0, 1], c);
        B.quad(R(s, 0.8, 3.72), R(t, 0.8, 3.72), R(t, 0, 3.86), R(s, 0, 3.86), [0, 0, -1], '#6f7271');
      }
      for (const x of [0, 17])
        B.quad(
          R(x, 0, 3.4),
          R(x, -12, 3.4),
          R(x, -6, 5.05),
          R(x, 0, 3.8),
          [w.u[0] * (x ? 1 : -1), w.u[1] * (x ? 1 : -1), 0],
          '#bdb5a4',
        );
    });
  }
  {
    // Grill Story: a small place left of the hall
    const p = rect(98.8, -184, roadU, 6, 3.4),
      w = line(p[0], p[1]);
    kit.around.b.push([...p, 1]);
    kit.level(w.P(3), () => {
      for (const q of [line(p[1], p[2]), line(p[2], p[3]), line(p[3], p[0])]) slab(q, 0, q.L, -1, 2.7, 0, '#8d8579', -0.15);
      room(w, 0.15, 5.85, 2.5, 2.9, '#5a5450');
      slab(w, 0.4, 4.6, 0.15, 1.05, 0, '#3a3d3f', -0.5);
      board(w, 3, 2.5, 4.4, 0.7, 0.4, { bg: '#1c1d1f', ink: '#f08a24', lines: ['GRILL STORY'] });
      B.box(...w.P(3, -1.4), 2.7, w.u, 6.6, 4.6, 0.1, '#8b9092', true);
    });
  }

  {
    // second part of the food mall: a low roof on posts with a green net, between the hall and the wall of the main road
    const p = rect(105.5, -193.5, roadU, 7, 5),
      w = line(p[0], p[1]);
    kit.around.b.push([...p, 1]);
    kit.level(w.P(3.5), () => {
      for (const s of [0.1, 3.5, 6.9]) for (const o of [-0.1, -4.9]) B.box(...w.P(s, o), 0, w.u, 0.1, 0.1, 2.7, STEEL);
      B.box(...w.P(3.5, -2.5), 2.7, w.u, 7.3, 5.3, 0.06, '#4c8a66', true);
      slab(w, -0.1, 7.1, 2.2, 2.7, 0.12, '#3f8a62', 0.08);
      slab(w, 0, 7, 0, 2.7, -4.95, '#b3aa98', -5.1);
      slab(w, 0.6, 6.4, 0, 1.05, -3.6, '#7d5a40', -4.1);
      for (const s of [1.8, 5]) {
        table(...w.P(s, -1.7), '#c9402f');
        chair(...w.P(s - 0.7, -1.7), w.n, '#e8e4d8');
        chair(...w.P(s + 0.7, -1.7), w.n, '#e8e4d8');
      }
      board(w, 3.5, 2.75, 4.4, 0.6, 0.12, { bg: '#c5321f', ink: '#ffffff', lines: ['DHARMRAJ CHAUPATI 2'] });
    });
  }

  // ---- the houses behind the row
  const behind = (x, y, o, per = {}, more) => {
    const p = near(x, y);
    // nobody comes to the side that looks to the row
    if (!o.shed) per[facing(p, WEST)] ??= { blank: true };
    const h = kit.house(
      p,
      { fh: 3.1, ww: 1.4, wh: 1.25, bay: 6, depth: 0.18, glass: GLASS.slide, ledge: '#d6d1c4', roof: '#c4beb0', ...o },
      per,
    );
    const k = h.p.reduce((m, _, i) => (h.edge(i).L < h.edge(m).L && h.edge(i).L > 5 ? i : m), facing(p, [0.3, -1]));
    h.w = h.edge(k);
    h.D = 9;
    h.level(() => {
      for (let i = 0; i < p.length; i++) if (h.edge(i).L > 5 && !o.shed) stains(h.edge(i), h.h, 2);
      if (!o.shed) roofThings(h, h.h, { c: o.c, tanks: '#1d1f22', ...o });
      more?.(h);
    });
    return h;
  };
  behind(101, -133, { floors: 2, c: '#cfdccf', cap: '#6f927f', roof: '#7f9a8c', stair: false });
  behind(102, -117, { floors: 3, c: '#eadfca', band: ['#b8684a', 0.25], solar: true });
  behind(108, -108, { floors: 2, c: '#e7d6b5', roof: '#a86a52' });
  behind(111, -141, { floors: 3, c: '#e4cdb8', tanks: '#e8e6df' });
  behind(118, -152, { floors: 1, c: '#d9a79a', roof: '#b9665a', stair: false });
  behind(133, -150, { floors: 3, c: '#efe9da', line: '#c78f52' });
  {
    // white flats with the cake shop below, at the bend of the main road. The south corner stays plain, the road is close there
    const q = near(148, -159),
      f = facing(q, [0.89, -0.45]),
      L = Math.hypot(q[(f + 1) % 4][0] - q[f][0], q[(f + 1) % 4][1] - q[f][1]);
    behind(
      148,
      -159,
      { floors: 4, c: '#eceae4', band: ['#4b5a66', 0.3], line: '#4b5a66', solar: true, ww: 1.8 },
      { [f]: { fl: { 0: { blank: true } }, gap: gaps(4, 2.45, 0.4, L - 0.4, [2]) } },
      (h) => {
        const w = h.edge(f);
        shops(
          w,
          [
            [['SHREE BAKE CAKE'], '#d65a86', '#ffffff', true],
            [null, 0, 0, false],
          ],
          2.45,
          0.4 + (L - 0.8) / 2,
          L - 0.4,
          ['#cfc9ba', SHUT[1]],
        );
        for (let k = 1; k < 4; k++) balcony(w, L * 0.6, L * 0.86, k * 3.1 + 0.25, 0.9, '#dcdad2', 'steel');
      },
    );
  }
  {
    // long brown shed. The car shop is at its end near the main road. Old sheets on the roof, yellow sheet in front
    const q = near(103, -159),
      side = (k) => Math.hypot(q[(k + 1) % q.length][0] - q[k][0], q[(k + 1) % q.length][1] - q[k][1]),
      f = facing(q, [-0.49, -0.87]),
      e = facing(q, [0.87, -0.49]),
      L = side(f),
      M = side(e);
    behind(
      103,
      -159,
      { floors: 1, fh: 3.7, c: '#b7a78c', cap: '#8a7a66', roof: '#8a7a66', shed: true, bay: 4.4 },
      { [f]: { blank: true }, [e]: { blank: true, fl: {}, gap: gaps(2, 2.8, 0.4, M - 0.4, [0]) } },
      (h) => {
        const w = h.edge(f),
          v = h.edge(e),
          none = [null, 0, 0, false];
        shops(v, [[null, 0, 0, true], none], 2.8, 0.4, M - 0.4, ['#7f786a', SHUT[0]]);
        board(v, M / 2, 2.92, M - 1, 0.75, 0.32, { bg: '#c5321f', ink: '#ffffff', lines: ['CARHEADS CAR ACCESSORIES'] });
        shops(w, [none, none, none, none], 2.8, 0.4, L * 0.7, ['#7f786a', SHUT[0]]);
        awning({ ...w, P: (s, o) => w.P(s, o + 0.4) }, L * 0.4, L * 0.72, 3.65, 2, '#e6c63c', '#dcba30', 0.8);
        // rust on the old roof sheets
        for (let k = 0; k < 14; k++) {
          const s = 1 + rnd() * (L - 3),
            o = -1 - rnd() * 4.5;
          B.quad(
            [...w.P(s, o), 3.75],
            [...w.P(s + 1.4, o), 3.75],
            [...w.P(s + 1.4, o - 1.6), 3.75],
            [...w.P(s, o - 1.6), 3.75],
            [0, 0, 1],
            pick(['#7a6652', '#94826b', '#6f5a48']),
          );
        }
      },
    );
  }

  // ---- both edges of the lane: dust, broken asphalt, dry leaves, rubble
  const END = 151,
    blocked = (x, y) => kit.houses.some((p) => inside(x, y, p));
  for (const k of [1, -1]) {
    let w0 = 2.95;
    for (let s = k > 0 ? 6 : 13; s < END; s += 2.2) {
      const t = Math.min(END, s + 2.2),
        w1 = 2.8 + rnd() * 0.45,
        far = k > 0 ? WALL - 0.05 : 3.75,
        q = (a, o, h) => [...at(a, o * k), h];
      B.quad(
        q(s, w0, 0.045),
        q(t, w1, 0.045),
        q(t, far, 0.06),
        q(s, far, 0.06),
        [0, 0, 1],
        pick(['#8d7f69', '#968770', '#857862']),
      );
      // grey broken pieces between the dust and the black
      if (rnd() < 0.6)
        B.quad(
          q(s + 0.3, w0 - 0.18, 0.05),
          q(s + 1.5, w1 - 0.14, 0.05),
          q(s + 1.3, w1 + 0.2, 0.055),
          q(s + 0.4, w0 + 0.22, 0.055),
          [0, 0, 1],
          pick(['#5d5a55', '#6b675f']),
        );
      for (let i = 0; i < 1; i++) {
        const a = s + rnd() * 2,
          o = 3 + rnd() * (far - 3.2),
          r = 0.05 + rnd() * 0.05;
        B.quad(
          q(a, o, 0.07),
          q(a + r, o + r, 0.075),
          q(a, o + 2 * r, 0.07),
          q(a - r, o + r, 0.08),
          [0, 0, 1],
          pick(['#b08d3e', '#8b6b32', '#9a7d3c']),
        );
      }
      if (rnd() < 0.3) tuft(...at(s + rnd() * 2, k * (far - 0.2)), 0.02, 0.2 + rnd() * 0.12, 6);
      if (rnd() < 0.14) {
        const m = at(s + 1, k * (far - 0.28));
        for (let i = 0; i < 5; i++)
          B.box(
            m[0] + (rnd() - 0.5) * 0.7,
            m[1] + (rnd() - 0.5) * 0.9,
            0,
            rnd() < 0.5 ? U : E,
            0.12 + rnd() * 0.14,
            0.12,
            0.06 + rnd() * 0.1,
            pick(['#9c5a43', '#a39d90', '#7f7a70']),
          );
      }
      w0 = w1;
    }
  }
  // round drain covers and one long open drain in front of the first plots
  for (const s of [34, 79, 118]) B.cyl(...at(s, 2.2), 0.035, 0.38, 0.015, '#4a4b4a', 12);
  // plants in the gaps behind the row, where nobody walks
  for (let k = 0; k < 10; k++) {
    const [x, y] = at(16 + rnd() * 134, 19 + rnd() * 5);
    if (!blocked(x, y)) bush(x, y, 0.6 + rnd() * 0.4);
  }
}
