// Gate 4 road along the lake: both sides of the road, from the west to the bridge in the east
// SEEN (Street View Mar 2026, from (0,188), (-94,167), (-3,188) and (85,209), and the aerial view of 2026):
//  lake side: low wall with pale split stone, white band, square posts with cream roof-shaped caps, black bars. Footpath of red and pale chequered tiles, two white notices on the bars, a warning sign on a striped post.
//  West of the lake: bushes and a pile of dry palm leaves, a white block of flats, blue sheets round the corner plot, a cream wall with a gate, a house with balconies.
//  Campus side west of the gate: grey chequered pavers in the west, plain light tiles near the gate, grey-violet wall with a brick post and a red arched gate, a white wall with a white gate.
//  Water drums at a gate, a red box near the east end of the campus wall. Vehicles park along the road, so the roadside stays open.
// GUESS: number of floors, colours, windows, walls and gates of the houses west of x = -75; what is on the roofs.
import { W } from '../hood.js';
import { line } from '../street.js';
import { GATE, PARK, SIDE } from '../talav_plan.js';

export const AREA = [
  [-168, 158],
  [-168, 172],
  [-154, 177],
  [-120, 186],
  [-95, 190],
  [-62, 198],
  [-34, 203],
  [-28, 190],
  [-70, 172],
  [-76, 150],
  [-100, 138],
  [-150, 128],
];
const ROAD = line([
    [-163.6, 150.9],
    [-94.5, 166.9],
    [-46.9, 178],
    [-22.7, 183.9],
    [-2.9, 188.3],
    [20.6, 193.8],
    [84.8, 208.7],
    [113.9, 215.5],
    [155.3, 225.1],
  ]),
  HALF = 3.25,
  WALL = 5.8,
  sOf = (x) => ROAD.near(x, 188.9 + x * 0.232);

// One entry for a house: at = its middle, o goes to building(), bal = [from, to] parts of the front with balconies
const HOMES = [
  // lake side, from the lake to the west
  {
    at: [-39, 194],
    o: { floors: 4, c: '#dcdad2', box: '#eceae3' },
    bal: [[0.36, 0.64]],
    wall: '#c9c5b9',
  },
  { at: [-62, 190], o: { floors: 3, c: '#cfc7b4', ledge: '#b9b1a0' }, bal: [[0.1, 0.5]], sheets: true },
  { at: [-71, 188], o: { floors: 2, c: '#e3d3ae', ledge: '#a5563b' }, bal: [[0.1, 0.9]], wall: '#d8cba9' },
  {
    at: [-92, 183],
    o: { floors: 3, c: '#e9e1c9', ledge: '#d3c8aa' },
    bal: [[0.08, 0.6]],
    rail: true,
    wall: '#ddd5bf',
  },
  { at: [-106, 181], o: { floors: 2, c: '#d9b48e', ledge: '#f0e8d8' }, bal: [[0.1, 0.9]], wall: '#cdb89a' },
  { at: [-117, 177], o: { floors: 3, c: '#e4e6e2', ledge: '#6f8796' }, bal: [[0.1, 0.9]], rail: true, wall: '#c4c8c6' },
  { at: [-128, 176], o: { floors: 2, c: '#ead9a4', ledge: '#b9772f' }, bal: [[0.1, 0.9]], wall: '#d6c89c' },
  { at: [-140, 173], o: { floors: 3, c: '#d6dcc9', ledge: '#f1efe6' }, bal: [[0.12, 0.88]], wall: '#c2c8b4' },
  {
    at: [-150, 170],
    o: { floors: 2, c: '#efe9dc', ledge: '#9c5a45' },
    bal: [[0.12, 0.88]],
    rail: true,
    wall: '#cfc6b4',
  },
  { at: [-160, 167], o: { floors: 2, c: '#dfc8b8', ledge: '#efe6da' }, bal: [[0.12, 0.88]], wall: '#c9b3a2' },
  // campus side
  {
    at: [-88, 151],
    o: { floors: 4, c: '#dad8cf', box: '#c3c1b8' },
    bal: [[0.3, 0.7]],
    wall: '#b9b5a8',
  },
  { at: [-105, 147], o: { floors: 3, c: '#e7d2b0', ledge: '#c98d4f' }, bal: [[0.1, 0.9]], wall: '#d3c4a6' },
  {
    at: [-117, 143],
    o: { floors: 2, c: '#e8e6dd', ledge: '#7c8f7a' },
    bal: [[0.1, 0.9]],
    rail: true,
    wall: '#c8c9bd',
  },
  { at: [-129, 140], o: { floors: 3, c: '#d8c2b4', ledge: '#f0e9e0' }, bal: [[0.1, 0.55]], wall: '#c5b1a3' },
  { at: [-143, 137], o: { floors: 3, c: '#e6e0c8', ledge: '#b7ab86' }, bal: [[0.1, 0.9]], wall: '#cfc7a8' },
];
// side roads: [place on the road, side (-1 lake, 1 campus), half of the gap]
const LANES = [
  [-163.6, -1, 4.5],
  [-163.6, 1, 4.5],
  [-94.5, -1, 4],
  [-46.9, -1, 4.2],
  [-2.9, 1, 3.4],
].map(([x, side, r]) => [sOf(x), side, r]);

export function build(kit) {
  const { B, G, GLASS, houses, solids, rnd, sign, house, scene, THREE } = kit;
  const pick = (l) => l[(rnd() * l.length) | 0],
    at = (s, o) => ROAD.at(s, o),
    open = (s, side, r = 0) => LANES.some(([m, d, w]) => d === side && Math.abs(s - m) < w + r);
  // flat strip between s0 and s1, o0 and o1
  const strip = (s0, s1, o0, o1, h, c) =>
    B.quad([...at(s0, o0), h], [...at(s1, o0), h], [...at(s1, o1), h], [...at(s0, o1), h], [0, 0, 1], c);
  // box along the road
  const along = (s0, s1, o, h, D, H, c) => B.box(...at((s0 + s1) / 2, o), h, ROAD.u((s0 + s1) / 2), s1 - s0, D, H, c, h > 1.7);
  // thin upright bar: only its two wide faces
  const upright = (s, o, h, H, c) => {
    const u = ROAD.u(s);
    for (const f of [1, -1])
      B.quad(
        [...at(s, o), h],
        [...at(s + 0.03, o), h],
        [...at(s + 0.03, o), h + H],
        [...at(s, o), h + H],
        [u[1] * f, -u[0] * f, 0],
        c,
      );
  };
  // roof-shaped cap of a post
  const cap = (x, y, h, u, w, H, c) => {
    const P = (a, b) => [x + (u[0] * a + u[1] * b) * w, y + (u[1] * a - u[0] * b) * w, h],
      q = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)],
      top = [x, y, h + H];
    q.forEach((a, i) => {
      const b = q[(i + 1) % 4];
      B.quad(a, b, top, top, [(a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 0.5], c);
    });
  };
  // bush: n leaf cards that stand and lean outwards, r wide, H high
  const leaf = { p: [], n: [], u: [], c: [], i: [] };
  const bush = (x, y, r, H, n = 7) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + rnd() * 0.6,
        d = r * (0.15 + 0.45 * rnd()),
        h = H * (0.65 + 0.35 * rnd()),
        w = h * (0.42 + rnd() * 0.12) + r * 0.2,
        lean = r * (0.1 + rnd() * 0.5),
        t = a + 1.57 + (rnd() - 0.5) * 1.4,
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d,
        e = [Math.cos(t) * w, Math.sin(t) * w],
        f = [Math.cos(a) * lean, Math.sin(a) * lean],
        k = leaf.p.length / 3,
        c = 0.62 + rnd() * 0.4;
      for (const [q, v] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        leaf.p.push(X + e[0] * q + f[0] * v, -0.08 * H + h * v, -(Y + e[1] * q + f[1] * v));
        leaf.n.push(Math.cos(a) * 0.55, 0.8, -Math.sin(a) * 0.55);
        leaf.u.push((q + 1) / 2, v);
        leaf.c.push(c * 1.02, c, c * 0.8);
      }
      leaf.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  };
  // pile of dry palm leaves: long thin strips
  const pile = (x, y, r) => {
    for (let i = 0; i < 60; i++) {
      const a = rnd() * 6.283,
        d = rnd() * r,
        l = 0.5 + rnd() * 0.5,
        w = 0.03 + rnd() * 0.05,
        h = 0.06 + 0.5 * (1 - d / r) * rnd(),
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d,
        t = rnd() * 6.283,
        [m, q] = [Math.cos(t), Math.sin(t)];
      B.quad(
        [X - m * l - q * w, Y - q * l + m * w, 0.05],
        [X - m * l + q * w, Y - q * l - m * w, 0.05],
        [X + m * l + q * w, Y + q * l - m * w, h + 0.1],
        [X + m * l - q * w, Y + q * l + m * w, h + 0.1],
        [0, 0, 1],
        pick(['#a98f5c', '#bda36c', '#8d7749', '#c9b483']),
      );
    }
  };
  // pavers in two colours with a kerb at the road
  const pavers = (s0, s1, o0, o1, side, c) => {
    const n = Math.round((s1 - s0) / 0.8),
      m = Math.round(Math.abs(o1 - o0) / 0.8);
    for (let i = 0; i < n; i++) {
      const a = s0 + ((s1 - s0) * i) / n,
        b = s0 + ((s1 - s0) * (i + 1)) / n;
      if (open((a + b) / 2, side)) continue;
      for (let j = 0; j < m; j++)
        if (rnd() > 0.025) strip(a, b, o0 + ((o1 - o0) * j) / m, o0 + ((o1 - o0) * (j + 1)) / m, 0.1, c[(i + j) % 2]);
    }
    for (let s = s0; s < s1 - 0.5; s += 4) {
      const e = Math.min(s1, s + 3.96);
      if (!open((s + e) / 2, side, 1)) along(s, e, o0 - side * 0.09, 0, 0.16, 0.14, pick(['#b4afa2', '#a6a194']));
    }
  };

  // dust over the edge of the asphalt
  for (const side of [-1, 1]) {
    let w = 0.2;
    for (let s = 0.5; s < ROAD.len - 3; s += 2.6) {
      const v = 0.08 + rnd() * 0.5,
        o = side * (HALF + 0.12);
      if (!open(s, side))
        B.quad(
          [...at(s, o), 0.045],
          [...at(s + 2.6, o), 0.045],
          [...at(s + 2.6, side * (HALF - v)), 0.045],
          [...at(s, side * (HALF - w)), 0.045],
          [0, 0, 1],
          pick(['#a99a80', '#b3a58b']),
        );
      w = v;
    }
  }

  // footpaths
  pavers(sOf(-18), sOf(105) - 5, -HALF - 0.1, -5.8, -1, ['#c9b9a6', '#b27e6f']);
  pavers(sOf(-90), sOf(-54), HALF + 0.2, 5.6, 1, ['#a7a7a2', '#7d7f7d']);
  pavers(sOf(-54), sOf(-3) - 3.6, HALF + 0.2, 5.6, 1, ['#bdb5a8', '#b3ab9e']);

  // lake fence: the pale wall goes round the wall that talav.js draws, the posts stand where its rail posts are
  for (let i = 0; i < 2; i++) {
    const a = PARK[i],
      b = PARK[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.max(1, Math.round(l / 3)),
      st = l / n;
    for (let k = 0; k < n; k++) {
      const P = (s, d = 0) => [a[0] + u[0] * (k * st + s) + u[1] * d, a[1] + u[1] * (k * st + s) - u[0] * d],
        [x, y] = P(st / 2),
        [px, py] = P(0);
      if (Math.hypot(x - GATE[0], y - GATE[1]) < 5.2 || Math.hypot(x - SIDE[0], y - SIDE[1]) < 2.4) continue;
      B.box(x, y, -0.1, u, st + 0.02, 0.56, 0.98, '#b9b09d');
      B.box(x, y, 0.88, u, st + 0.02, 0.64, 0.12, '#d9cfbd');
      // courses of split stone, pieces of different length
      for (let c = 0; c < 4; c++)
        for (let t = 0.28; t < st - 0.4; ) {
          const e = Math.min(st - 0.28, t + 0.8 + rnd()),
            h = 0.06 + c * 0.2;
          B.quad(
            [...P(t, 0.29), h],
            [...P(e - 0.03, 0.29), h],
            [...P(e - 0.03, 0.29), h + 0.18],
            [...P(t, 0.29), h + 0.18],
            [u[1], -u[0], 0],
            pick(['#b5ab97', '#a59b87', '#c4baa6', '#968d7b']),
          );
          t = e;
        }
      B.box(px, py, 0, u, 0.5, 0.66, 1.95, '#d6cebd');
      B.box(...P(0, 0.335), 0.15, u, 0.3, 0.02, 1.6, '#a79d8a');
      B.box(px, py, 1.95, u, 0.66, 0.78, 0.08, '#cdb688');
      cap(px, py, 2.03, u, 0.36, 0.26, '#c3a468');
      for (const h of [1.18, 1.63]) B.box(x, y, h, u, st, 0.08, 0.09, '#202326', true);
      for (let s = 0.4; s < st - 0.3; s += 0.3)
        for (const f of [1, -1])
          B.quad(
            [...P(s - 0.014), 1],
            [...P(s + 0.014), 1],
            [...P(s + 0.014), 1.85],
            [...P(s - 0.014), 1.85],
            [u[1] * f, -u[0] * f, 0],
            '#202326',
          );
    }
  }

  // steel lamp posts on the lake side. wires.js hangs the glass and the cables on them: the same five places
  for (const x of [-32, -4, 30, 64, 98]) {
    const s = sOf(x),
      [X, Y] = at(s, -3.75),
      u = ROAD.u(s),
      v = [u[1], -u[0]];
    B.box(X, Y, 0, u, 0.4, 0.4, 0.3, '#a9a498');
    B.cyl(X, Y, 0.3, 0.08, 7.4, '#8f9698', 7, 0.05, false);
    B.box(X + v[0] * 0.7, Y + v[1] * 0.7, 7.6, v, 1.5, 0.06, 0.06, '#8f9698', true);
    B.box(X + v[0] * 1.6, Y + v[1] * 1.6, 7.55, v, 0.6, 0.22, 0.1, '#d9dcda', true);
  }
  // two white notices on the bars of the lake fence. The words cannot be read, so there are only coloured lines
  for (const [x, w, H] of [
    [36, 1.1, 0.62],
    [46, 0.55, 0.6],
  ]) {
    const [a, b] = [PARK[1], PARK[2]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      t = (x - a[0]) / u[0],
      p = [a[0] + u[0] * t + u[1] * 0.08, a[1] + u[1] * t - u[0] * 0.08];
    sign(...p, 1.08, u, w, H, {
      bg: '#f0eee8',
      draw: (g, W, h) => {
        ['#b8432f', '#d98a3a', '#4a5f96', '#b8432f', '#6d6a66'].forEach((c, i) => {
          g.fillStyle = c;
          g.fillRect(W * (0.12 + (i % 2) * 0.08), h * (0.14 + i * 0.16), W * (0.76 - (i % 2) * 0.16), h * 0.07);
        });
      },
    });
  }
  // warning sign on a striped post, for people who come from the west
  {
    const s = sOf(89),
      [x, y] = at(s, -3.8),
      u = ROAD.u(s),
      w = [u[1], -u[0]],
      nn = [-u[0], -u[1], 0];
    for (let k = 0; k < 7; k++) B.cyl(x, y, k * 0.33, 0.045, 0.33, k % 2 ? '#e6e4dd' : '#26282a', 6, 0.045, false);
    const T = (a, h, d) => [x + w[0] * a - u[0] * d, y + w[1] * a - u[1] * d, h],
      tri = (r, d, c, n = nn) =>
        B.quad(T(-r, 2.62 - r * 0.58, d), T(r, 2.62 - r * 0.58, d), T(0, 2.62 + r * 1.15, d), T(0, 2.62 + r * 1.15, d), n, c),
      bar = (a, b, h, k) => B.quad(T(a, h, 0.09), T(b, h, 0.09), T(b, k, 0.09), T(a, k, 0.09), nn, '#1d1d1d');
    tri(0.48, 0.06, '#c0281f');
    tri(0.31, 0.075, '#f1efe8');
    tri(0.48, 0.05, '#8b8f90', u.concat(0));
    bar(-0.03, 0.03, 2.48, 2.8);
    bar(-0.15, 0, 2.6, 2.66);
    // low striped kerb block beside it
    for (let k = 0; k < 4; k++) along(s - 3 + k * 0.6, s - 2.4 + k * 0.6, -4.3, 0.1, 0.5, 0.28, k % 2 ? '#e2dfd6' : '#2f3133');
  }

  // wall beside the road with stains and posts. gaps = openings [s0, s1]
  const wall = (s0, s1, side, c, H = 1.5, gaps = []) => {
    let s = s0;
    for (const g of [...gaps].sort((a, b) => a[0] - b[0]).concat([[s1, s1]])) {
      if (g[0] - s > 0.2) {
        const n = Math.max(1, Math.round((g[0] - s) / 4)),
          d = (g[0] - s) / n;
        for (let k = 0; k < n; k++) {
          const a = s + k * d,
            b = a + d,
            w = 0.6 + rnd() * 1.6,
            p = (t) => at(t, side * (WALL - 0.11)),
            u = ROAD.u(a),
            nn = [-side * u[1], side * u[0], 0];
          along(a, b, side * WALL, -0.3, 0.2, H + 0.3, c);
          along(a, b, side * WALL, H, 0.32, 0.07, '#b0aa9c');
          along(a, a + 0.28, side * WALL, -0.3, 0.3, H + 0.42, c);
          B.quad(
            [...p(a + 0.3), 0.02],
            [...p(b), 0.02],
            [...p(b), 0.2 + rnd() * 0.25],
            [...p(a + 0.3), 0.2 + rnd() * 0.25],
            nn,
            '#8f897b',
          );
          if (d > w + 0.6)
            B.quad(
              [...p(a + 0.4), H * 0.55],
              [...p(a + 0.4 + w), H * 0.7],
              [...p(a + 0.4 + w), H],
              [...p(a + 0.4), H],
              nn,
              '#a29c8e',
            );
        }
        solids.push([at(s, side * WALL), at(g[0], side * WALL)]);
      }
      s = g[1];
    }
  };
  // metal gate with two leaves between two posts
  const gate = (s0, s1, side, c, post, H = 1.6) => {
    const o = side * WALL,
      m = (s0 + s1) / 2;
    for (const s of [s0, s1]) {
      along(s - 0.2, s + 0.2, o, -0.3, 0.42, 2.35, post);
      along(s - 0.27, s + 0.27, o, 2.05, 0.56, 0.1, '#d8d3c6');
    }
    for (const [a, b] of [
      [s0 + 0.22, m - 0.03],
      [m + 0.03, s1 - 0.22],
    ]) {
      along(a, b, o, 0.12, 0.05, H * 0.62, c);
      for (const h of [H * 0.62 + 0.3, H]) along(a, b, o, h, 0.05, 0.05, c);
      for (let s = a + 0.05; s < b; s += 0.22) upright(s, o, H * 0.62, H * 0.38, c);
    }
    solids.push([at(s0, o), at(s1, o)]);
  };

  // The open map lets two houses stand in the side road to the north: their wall at the road moves back.
  // How far depends on the width of that road: as a footway (path) they stay on their map shapes.
  // The points are changed in place, so the walls that stop people move too
  {
    const a = [-94.5, 166.9],
      b = [-110.2, 206.6],
      lane = kit.roads.find((r) => [a, b].every((e) => r[3].some((q) => q[0] === e[0] && q[1] === e[1]))),
      free = (lane ? W[lane[0]] : 2) / 2 + 0.5,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    for (const p of houses) {
      if (!p.some((q) => q[1] > 172)) continue;
      const away = (q) => (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1],
        side = Math.sign(p.reduce((t, q) => t + away(q), 0));
      for (const q of p) {
        const d = free - side * away(q);
        if (d > 0) [0, 1].forEach((i) => (q[i] += n[i] * side * d));
      }
    }
  }

  // houses
  for (const e of HOMES) {
    const p = houses.find((q) => {
      const m = [0, 1].map((i) => q.reduce((t, v) => t + v[i], 0) / q.length);
      return Math.hypot(m[0] - e.at[0], m[1] - e.at[1]) < 4;
    });
    if (!p) {
      console.warn('north.js: no house at', e.at);
      continue;
    }
    const side = e.at[1] > 188.9 + e.at[0] * 0.232 ? -1 : 1,
      road = ROAD.u(ROAD.near(...e.at)),
      toRoad = [-side * road[1], side * road[0]];
    let front = 0,
      best = -9;
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        d = ((b[1] - a[1]) * toRoad[0] - (b[0] - a[0]) * toRoad[1]) / L + Math.min(L, 8) * 0.04;
      if (d > best) [best, front] = [d, i];
    });
    const per = Object.fromEntries(p.map((_, i) => [i, i === front ? {} : { box: null, bay: 7.5, ww: 1.2 }])),
      base = { fh: 3, bay: 3.3, ww: 1.5, wh: 1.35, sill: 0.95, margin: 0.5, cap: e.o.c, foot: '#8f897c', ac: 0.08 },
      h = house(p, { ...base, ...e.o }, per),
      { L, u, P } = h.edge(front),
      H = h.h,
      nn = [P(0, 1)[0] - P(0)[0], P(0, 1)[1] - P(0)[1], 0],
      room =
        Math.min(
          ...[0, L].map((s) => {
            const q = P(s),
              r = at(ROAD.near(...q), 0);
            return Math.hypot(q[0] - r[0], q[1] - r[1]);
          }),
        ) - WALL,
      deepest = Math.max(0.5, Math.min(1.25, room - 0.3));
    h.level(() => {
      const face = (s, t, a, b, o, c, b0 = B) =>
          b0.quad([...P(s, o), a], [...P(t, o), a], [...P(t, o), b], [...P(s, o), b], nn, c),
        box = (s, t, a, b, o, c, from = 0) => B.box(...P((s + t) / 2, (o + from) / 2), a, u, t - s, o - from, b - a, c, true);
      // ground floor: dark parking place under flats, or a door with steps
      if (e.o.floors > 3) {
        face(L * 0.3, L * 0.7, 0.1, 2.5, 0.03, '#25282a');
        for (const k of [0.3, 0.5, 0.7]) box(L * k - 0.18, L * k + 0.18, 0, 2.86, 0.3, '#c8c4b8');
      } else {
        const d = L / 2;
        face(d - 0.6, d + 0.6, 0.3, 2.45, 0.03, '#5a3a26');
        for (const s of [d - 0.72, d + 0.6]) box(s, s + 0.12, 0.3, 2.57, 0.06, '#d9cfb8');
        box(d - 1.1, d + 1.1, 0, 0.28, deepest * 0.75, '#a8a296');
        box(d - 1.1, d + 1.1, 0, 0.14, deepest, '#b3ada0');
      }
      // balconies
      for (let f = 1; f < e.o.floors; f++)
        for (const [a, b] of e.bal) {
          const s = L * a,
            t = L * b,
            m = (s + t) / 2,
            y = f * 3,
            D = deepest,
            c = e.o.box || e.o.ledge;
          box(s, t, y - 0.14, y, D, c);
          G.kind = GLASS.slide;
          face(m - 0.9, m + 0.9, y + 0.05, y + 2.2, 0.03, '#8d8f8c', G);
          G.kind = 0;
          if (e.rail) {
            for (const z of [0.4, 0.7, 0.98]) box(s, t, y + z, y + z + 0.04, D, '#3d4245', D - 0.04);
            for (const x of [s, m, t - 0.05]) box(x, x + 0.05, y, y + 1, D, '#3d4245', D - 0.05);
            for (const x of [s, t - 0.04]) box(x, x + 0.04, y + 0.95, y + 1.02, D, '#3d4245');
          } else {
            box(s, t, y, y + 0.95, D, e.o.c, D - 0.12);
            for (const x of [s, t - 0.12]) box(x, x + 0.12, y, y + 0.95, D - 0.12, e.o.c);
            box(s - 0.04, t + 0.04, y + 0.95, y + 1.02, D + 0.04, c, D - 0.16);
          }
        }
      // rain pipe, dark streaks under the edge of the roof
      B.cyl(...P(L - 0.25, 0.09), 0, 0.055, H + 0.2, '#8d8a80', 5, 0.055, false);
      for (let k = 0; k < 4; k++) {
        const s = 0.4 + rnd() * (L - 1.4);
        face(s, s + 0.15 + rnd() * 0.3, H + 0.1 - rnd() * 0.05, H + 0.88, 0.02, '#aaa596');
      }
      // roof: stair room, water tank on a stand, solar water heater
      const deep = -3.4,
        tank = pick(['#1f2224', '#1f2224', '#dcdcd6']);
      B.box(...P(L * 0.32, deep), H, u, 2.8, 3, 2.4, e.o.c);
      B.box(...P(L * 0.32, deep), H + 2.4, u, 3.4, 3.6, 0.14, '#c9c4b6', true);
      B.box(...P(L * 0.74, deep), H, u, 1.3, 1.3, 0.5, '#a9a497');
      B.cyl(...P(L * 0.74, deep), H + 0.5, 0.62, 1.15, tank, 9, 0.62, false);
      B.cyl(...P(L * 0.74, deep), H + 1.65, 0.62, 0.22, tank, 9, 0.2);
      if (rnd() < 0.6) {
        const lo = (s) => [...P(L * 0.74 + s, -0.6), H + 0.4],
          hi = (s) => [...P(L * 0.74 + s, -2.1), H + 1.4];
        for (const f of [1, -1])
          B.quad(
            lo(-0.9),
            lo(0.9),
            hi(0.9),
            hi(-0.9),
            [nn[0] * 0.5 * f, nn[1] * 0.5 * f, 0.8 * f],
            f > 0 ? '#1b2740' : '#6d7173',
          );
      }
    });
    // plot: wall and gate at the road
    const S = p.map((q) => ROAD.near(...q));
    let s0 = Math.min(...S) - 0.3,
      s1 = Math.max(...S) + 0.3;
    for (const [m, d, r] of LANES)
      if (d === side) {
        if (m < (s0 + s1) / 2) s0 = Math.max(s0, m + r);
        else s1 = Math.min(s1, m - r);
      }
    if (e.sheets) {
      // blue sheets on poles round the plot
      for (let s = s0; s < s1 - 0.5; s += 1.5) {
        const z = 2.7 + rnd() * 0.35;
        along(s, Math.min(s1, s + 1.5), side * WALL, 0.05, 0.06, z, pick(['#2766a8', '#2f74b8', '#235a96']));
        along(s, s + 0.07, side * (WALL - 0.08), 0, 0.07, z + 0.35, '#7a5b3c');
      }
      solids.push([at(s0, side * WALL), at(s1, side * WALL)]);
      continue;
    }
    const g = s0 + (s1 - s0) * pick([0.3, 0.68]);
    wall(s0, s1, side, e.wall, 1.35 + rnd() * 0.35, [[g - 1.55, g + 1.55]]);
    gate(g - 1.55, g + 1.55, side, pick(['#4a3a30', '#5c6468', '#7a3b2a', '#2f4a45']), e.wall);
    // drive from the gate to the road
    strip(g - 1.4, g + 1.4, side * (HALF + 0.1), side * (WALL - 0.1), 0.06, '#a39d90');
    // plants behind the wall
    for (let s = s0 + 0.8; s < s1 - 0.6 && room > 2.3; s += 2.6 + rnd() * 1.6) {
      if (Math.abs(s - g) < 2.1) continue;
      bush(...at(s, side * (WALL + 1.45)), 0.75, 2.1 + rnd() * 0.6);
    }
  }

  // campus side between the flats and Gate 4: grey wall with a brick-red arch, then a white wall with a white gate
  {
    const a = sOf(-76),
      b = sOf(-3) - 4.6,
      arch = sOf(-14),
      white = sOf(-33),
      brown = sOf(-46),
      flats = sOf(-64),
      half = sOf(-24);
    wall(half, b, 1, '#8b858b', 1.15, [[arch - 0.75, arch + 0.75]]);
    wall(sOf(-40), half, 1, '#dedcd3', 1.6, [[white - 2, white + 2]]);
    wall(sOf(-54), sOf(-40), 1, '#c4b7a0', 1.4, [[brown - 1.6, brown + 1.6]]);
    wall(a, sOf(-54), 1, '#aaa79c', 1.15, [[flats - 1.8, flats + 1.8]]);
    gate(white - 2, white + 2, 1, '#e6e6e1', '#dedcd3');
    gate(brown - 1.6, brown + 1.6, 1, '#5a3b2c', '#c4b7a0');
    gate(flats - 1.8, flats + 1.8, 1, '#3f4447', '#aaa79c');
    for (const g of [white, brown, flats]) strip(g - 1.5, g + 1.5, HALF + 0.1, WALL - 0.1, 0.115, '#a39d90');
    // brick post at the end of the wall, with torn white paper on it
    along(b - 0.05, b + 0.6, WALL, -0.3, 0.6, 1.75, '#7e4a3e');
    along(b - 0.1, b + 0.65, WALL, 1.45, 0.7, 0.08, '#8f5a4c');
    for (const [d, h, w, H] of [
      [0.05, 0.95, 0.24, 0.32],
      [0.3, 0.9, 0.22, 0.3],
      [0.08, 0.5, 0.26, 0.36],
      [0.35, 0.45, 0.18, 0.34],
    ])
      B.quad(
        [...at(b + d, WALL - 0.31), h],
        [...at(b + d + w, WALL - 0.31), h],
        [...at(b + d + w, WALL - 0.31), h + H],
        [...at(b + d, WALL - 0.31), h + H],
        [-ROAD.u(b)[1], ROAD.u(b)[0], 0],
        '#d9d6cd',
      );
    // the arch: two posts and eight parts of a half circle
    const R = '#a5452f',
      u = ROAD.u(arch);
    for (const s of [-0.75, 0.75]) along(arch + s - 0.15, arch + s + 0.15, WALL, -0.3, 0.42, 1.8, R);
    for (let k = 0; k < 8; k++) {
      const e = [k, k + 1].map((i) => (i / 8) * Math.PI),
        m = (e[0] + e[1]) / 2,
        V = (r, t, o) => [...at(arch - Math.cos(t) * r, WALL + o), 1.5 + Math.sin(t) * r],
        out = [-Math.cos(m) * u[0], -Math.cos(m) * u[1], Math.sin(m)];
      for (const o of [-0.21, 0.21])
        B.quad(
          V(0.6, e[0], o),
          V(0.6, e[1], o),
          V(0.9, e[1], o),
          V(0.9, e[0], o),
          [Math.sign(o) * u[1], -Math.sign(o) * u[0], 0],
          R,
        );
      B.quad(V(0.9, e[0], -0.21), V(0.9, e[1], -0.21), V(0.9, e[1], 0.21), V(0.9, e[0], 0.21), out, R);
      B.quad(
        V(0.6, e[0], -0.21),
        V(0.6, e[1], -0.21),
        V(0.6, e[1], 0.21),
        V(0.6, e[0], 0.21),
        out.map((v) => -v),
        '#7f3425',
      );
    }
    for (let s = -0.55; s < 0.6; s += 0.16) upright(arch + s, WALL, 0.1, 1.75, '#2b2e30');
    for (const h of [0.15, 0.9, 1.6]) along(arch - 0.6, arch + 0.6, WALL, h, 0.05, 0.05, '#2b2e30');
    solids.push([at(arch - 0.8, WALL), at(arch + 0.8, WALL)]);
    for (let s = a + 1; s < b - 1; s += 2.6 + rnd() * 2.4)
      if ([arch, white, brown, flats].every((g) => Math.abs(s - g) > 2.4)) bush(...at(s, WALL + 1.5), 0.8, 2.1 + rnd() * 0.7);
    // water drums and a sack beside the gate of the flats
    B.cyl(...at(flats + 2.6, WALL + 0.6), 0, 0.29, 1.35, '#2b6fb0', 9);
    B.cyl(...at(flats + 3.3, WALL + 0.6), 0, 0.29, 1.35, '#c23a2b', 9);
    along(flats - 3.1, flats - 2.4, WALL - 0.45, 0.1, 0.4, 0.55, '#c9c1ad');
  }

  // lake side between the flats and the park: bushes, dry palm leaves
  for (const [x, o, r, h] of [
    [-27.5, 5.2, 1.1, 1.9],
    [-25, 5.6, 1.3, 2.3],
    [-22.8, 5, 1, 1.6],
    [-20.4, 4.9, 1, 1.5],
  ])
    bush(...at(sOf(x), -o), r, h, 11);
  pile(...at(sOf(-9.2), -4.7), 0.9);

  // east of the campus wall: red box beside the road, bushes behind the open roadside
  {
    const s0 = sOf(110);
    along(s0 - 0.7, s0 + 0.7, 5.3, 0, 0.7, 0.25, '#a9a498');
    along(s0 - 0.6, s0 + 0.6, 5.3, 0.25, 0.6, 1.35, '#a8322a');
    for (let s = s0 + 5; s < ROAD.len - 8; s += 3 + rnd()) bush(...at(s, 8 + rnd()), 1, 1.4 + rnd() * 1.2, 8);
  }

  // all bushes are one mesh with the leaf picture of the trees
  const geo = new THREE.BufferGeometry(),
    map = new THREE.TextureLoader().load('leaf_a.webp');
  map.colorSpace = THREE.SRGBColorSpace;
  for (const [k, l, n] of [
    ['position', leaf.p, 3],
    ['normal', leaf.n, 3],
    ['uv', leaf.u, 2],
    ['color', leaf.c, 3],
  ])
    geo.setAttribute(k, new THREE.Float32BufferAttribute(l, n));
  geo.setIndex(leaf.i);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }),
  );
  m.name = 'near north bushes';
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}
