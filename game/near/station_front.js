// Far side of the station road, opposite the campus: from west of Gate 1, past Gate 2 and Gate 3, to the roundabout.
// SEEN, Street View Mar 2026 (Gate 1, between the gates, Gate 2, west end) and Feb 2025 (from Gate 3 to the west): no shops and no stalls, people park here.
//  Kerb, footpath of small grey-brown blocks with a yellow line, white slanted marks of the parking bays, blue P signs on black and white poles, dry leaves at the kerb,
//  a wall of brown-grey concrete panels with posts, stains and rests of white letters, granite benches, trees in square pits; behind the wall a grey house that is not finished.
//  Only in the west, Mar 2026: steel hoops, a plant bed with a heap of leaves and rubbish, a gate of corrugated sheets.
// GUESS: the wall west of the sheet gate, in front of Gate 3 and round the corner (WALL_END), the back of the grey house, all heights, places to about a metre.
import { foot } from '../street.js';
const ROAD = [
  [-172.6, -51.3],
  [-153.5, -71.8],
  [-135, -89],
  [-114, -105.7],
  [-99.9, -118.2],
  [-80.9, -131.9],
  [-42.2, -158.7],
  [-24.9, -170.7],
  [47.2, -220.6],
  [58.7, -228.5],
];
const hypot = Math.hypot;
// at(s,o): s metres along the road, o metres from its middle line towards the railway. The bends are made round.
const LINE = (() => {
  let q = [],
    r = 0;
  ROAD.slice(1).forEach((b, i) => {
    const a = ROAD[i],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    for (; r < l; r++) q.push([a[0] + ((b[0] - a[0]) * r) / l, a[1] + ((b[1] - a[1]) * r) / l]);
    r -= l;
  });
  q = q.map((_, i) => {
    const w = Math.min(5, i, q.length - 1 - i);
    let x = 0,
      y = 0;
    for (let k = i - w; k <= i + w; k++) [x, y] = [x + q[k][0], y + q[k][1]];
    return [x / (2 * w + 1), y / (2 * w + 1)];
  });
  const dir = (i) => {
      const a = q[Math.max(0, i - 3)],
        b = q[Math.min(q.length - 1, i + 3)],
        l = hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    },
    cell = (s) => Math.max(0, Math.min(q.length - 2, Math.floor(s))),
    u = (s) => {
      const i = cell(s),
        f = s - i,
        a = dir(i),
        b = dir(i + 1),
        x = a[0] + (b[0] - a[0]) * f,
        y = a[1] + (b[1] - a[1]) * f,
        l = hypot(x, y);
      return [x / l, y / l];
    };
  return {
    len: q.length - 1,
    u,
    at(s, o = 0) {
      const i = cell(s),
        f = s - i,
        [x, y] = u(s);
      return [q[i][0] + (q[i + 1][0] - q[i][0]) * f + y * o, q[i][1] + (q[i + 1][1] - q[i][1]) * f - x * o];
    },
    near(x, y) {
      let m = 1e9,
        r = 0;
      q.forEach((p, i) => {
        const d = hypot(p[0] - x, p[1] - y);
        if (d < m) [m, r] = [d, i];
      });
      return r;
    },
  };
})();
const { near } = LINE;
let now = LINE;
const at = (s, o) => now.at(s, o),
  U = (s) => now.u(s),
  KERB = 5.7,
  BACK = 8.75,
  WALL = 8.85;
// the places from which the street was looked at
const A = near(-141, -82),
  G1 = near(-101.8, -115.8),
  M = near(-70, -140),
  G2 = near(-45.1, -157.7),
  P = near(-5, -185.4),
  G3 = near(30, -210),
  // the last place whose kerb and wall belong to this file: there the footpath meets the one of station_east.js, whose kerb starts at (50.4,-229.7)
  CORNER = near(47.2, -220.6) + 6,
  // Street View Feb 2025 at (30,-210) shows the wall ending 11 m before that point. Here it goes on to the roundabout.
  WALL_END = CORNER;
// a straight piece of wall from a to b, for the corner at the tin sheds of station_east.js
const straight = (a, b) => {
  const len = hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  return { len, u: () => u, at: (s, o = 0) => [a[0] + u[0] * s + u[1] * (o - WALL), a[1] + u[1] * s - u[0] * (o - WALL)] };
};
const SEEN = [
  [A + 1.3, 7.8],
  [A + 17, 7.8],
  [G1 - 6, 7.7],
  [G1 + 6.3, 6.9],
  [M + 9.9, 7.6],
  [M + 19, 7.9],
  [G2 - 2.2, 7.8],
  [P + 1, 7.8],
  [P + 13, 7.2],
  [G3 - 7.3, 7.2],
  [G3 + 8.3, 7.8],
];
// between the trees that were seen one by one: a tree every 8 to 12 m
const PITS = SEEN.flatMap((p, i) => {
  const next = SEEN[i + 1],
    n = next ? Math.max(1, Math.round((next[0] - p[0]) / 10)) : 1;
  return [p, ...Array.from({ length: n - 1 }, (_, k) => [p[0] + ((next[0] - p[0]) * (k + 1)) / n, 7.6])];
});
// map points of the tree pits, for trees.js
export const TREES = PITS.map((p) => at(...p));
export function build(kit) {
  const { B, sign, solids, rnd, scene } = kit;
  const pick = (l) => l[(rnd() * l.length) | 0],
    // the way from the road to the railway
    n3 = (s) => {
      const [x, y] = U(s);
      return [y, -x, 0];
    },
    neg = (v) => v.map((x) => -x),
    p = (s, o, h) => [...at(s, o), h],
    line = (a, b, o) => solids.push([at(a, o), at(b, o)]),
    box = (s, o, h, L, D, H, c, bottom) => B.box(...at(s, o), h, U(s), L, D, H, c, bottom),
    // flat on the ground, from s to t and from o to e
    lay = (s, t, o, e, h, c) => B.quad(p(s, o, h), p(t, o, h), p(t, e, h), p(s, e, h), [0, 0, 1], c),
    // upright, seen from the road. low = colour of its lower edge
    face = (s, t, o, h, k, c, low) => {
      B.quad(p(s, o, h), p(t, o, h), p(t, o, k), p(s, o, k), neg(n3((s + t) / 2)), c);
      if (low) foot(B, low);
    };
  // ---- footpath: the same blocks as on the campus side
  const tiles = scene.getObjectByName('street floor')?.material,
    F = new B.constructor(),
    strip = (s, t, o, e, h, c) => {
      F.quad(p(s, o, h), p(t, o, h), p(t, e, h), p(s, e, h), [0, 0, 1], c);
      F.u.splice(-8, 8, ...[s, o, t, o, t, e, s, e].map((v) => v / 1.2));
    };
  // plain paint on the asphalt
  const paint = (a, b, c, d, color) => {
    F.quad(a, b, c, d, [0, 0, 1], color);
    F.u.splice(-8, 8, ...Array(4).fill([0.061, 0.03]).flat());
  };
  const way = (s) => s > A - 9.4 && s < A - 3.5;
  let edge = 0.4;
  for (let s = 0; s < CORNER; s += 2) {
    const t = Math.min(CORNER, s + 2),
      drive = way(s + 1);
    strip(s, t, KERB + 0.15, BACK + 0.15, 0.1, pick(['#aaa195', '#a79d90', '#aea598', '#a2998d']));
    if (!drive) strip(s, t, 7.05, 7.35, 0.108, '#b89a5a');
    // dust that lies on the edge of the asphalt, with an uneven border
    const w = edge;
    edge = 0.25 + rnd() * 0.55;
    paint(
      p(s, KERB, 0.05),
      p(t, KERB, 0.05),
      p(t, KERB - edge, 0.05),
      p(s, KERB - w, 0.05),
      pick(['#857b6d', '#81776a', '#897f70']),
    );
    if (drive) {
      B.quad(
        p(s, KERB - 0.5, 0.03),
        p(t, KERB - 0.5, 0.03),
        p(t, KERB + 0.2, 0.11),
        p(s, KERB + 0.2, 0.11),
        [0, 0, 1],
        '#9b968c',
      );
      continue;
    }
    for (const k of [0, 1]) {
      const a = s + k,
        b = Math.min(CORNER, s + k + 1),
        h = rnd() < 0.05 ? 0.12 : 0.18 + rnd() * 0.015,
        c = pick(['#b3aea3', '#aaa59a', '#bab4a8', '#a19c91']);
      if (b <= a) continue;
      face(a, b, KERB, 0, h, c, '#857d71');
      lay(a, b, KERB, KERB + 0.17, h, c);
    }
  }
  // worn slanted lines of the parking bays
  for (let a = G1 - 15; a < CORNER - 3; a += 17)
    for (let s = a; s < Math.min(a + 11, CORNER - 1); s += 1.1) {
      if (rnd() < 0.12) continue;
      paint(
        p(s, 5.1, 0.055),
        p(s + 0.12, 5.1, 0.055),
        p(s + 1.32, 3.7, 0.055),
        p(s + 1.2, 3.7, 0.055),
        pick(['#c4c0b5', '#b3aea3', '#a9a499']),
      );
    }
  // the last piece: its kerb goes on to (50.4,-229.7), its back edge ends at the corner of the wall
  {
    const e = [50.4, -229.7],
      f = [47.4, -229.7],
      a = at(CORNER, KERB),
      b = at(CORNER, BACK + 0.15),
      k = at(CORNER, KERB + 0.17);
    F.quad([...a, 0.1], [...e, 0.1], [...f, 0.1], [...b, 0.1], [0, 0, 1], '#a79d90');
    F.u.splice(-8, 8, ...[a, e, f, b].flat().map((v) => v / 1.2));
    B.quad([...a, 0], [...e, 0], [...e, 0.185], [...a, 0.185], neg(n3(CORNER)), '#aaa59a');
    B.quad([...a, 0.185], [...e, 0.185], [e[0] - 0.1, e[1] - 0.14, 0.185], [...k, 0.185], [0, 0, 1], '#b3aea3');
  }
  if (tiles) {
    const m = F.mesh(tiles, false);
    m.name = 'near stationFront floor';
    scene.add(m);
  }
  // ---- the concrete wall
  const WALLS = ['#aaa092', '#a59b8c', '#b1a696', '#9f9688', '#ada293'];
  const wall = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / 3.1)),
      w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const s = a + i * w,
        t = s + w,
        H = 2.28 + rnd() * 0.07,
        c = pick(WALLS),
        out = n3((s + t) / 2);
      face(s + 0.03, t - 0.03, WALL, 0, 0.55, c, '#7a7062');
      face(s + 0.03, t - 0.03, WALL, 0.55, H, c);
      B.quad(p(s, WALL + 0.16, 0), p(t, WALL + 0.16, 0), p(t, WALL + 0.16, H), p(s, WALL + 0.16, H), out, c);
      lay(s, t, WALL, WALL + 0.16, H, '#b5ab9b');
      face(s - 0.12, s + 0.12, WALL + 0.03, 0, H - 0.01, '#655d52');
      box(s, WALL + 0.02, 0, 0.17, 0.12, H + 0.03, '#989082');
      // dark water marks from the top
      for (let k = 0; k < 3; k++) {
        const x = s + 0.3 + rnd() * (w - 0.7),
          d = 0.4 + rnd() * 1.1;
        B.quad(
          p(x + 0.05, WALL - 0.012, H - d),
          p(x + 0.12, WALL - 0.012, H - d),
          p(x + 0.12 + rnd() * 0.2, WALL - 0.012, H),
          p(x, WALL - 0.012, H),
          neg(out),
          '#8d8375',
        );
        foot(B, c);
      }
    }
    const k = Math.ceil((b - a) / 8);
    for (let i = 0; i < k; i++) line(a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k, WALL);
  };
  wall(0, A - 9.3);
  wall(A - 3.6, WALL_END);
  {
    const q = [at(CORNER, WALL), [47.25, -231.4], [47.85, -240.1], [55.4, -245.9]];
    q.slice(1).forEach((b, i) => {
      now = straight(q[i], b);
      wall(0, now.len);
    });
    now = LINE;
  }
  // rests of white letters: strokes that spell nothing
  [G1 + 9, M - 6, M + 4, G2 - 9, G2 + 6, P - 8].forEach((s, i) =>
    sign(
      ...at(s, WALL - 0.03),
      1,
      U(s).map((v) => -v),
      1.7,
      0.6,
      {
        bg: '#9b9183',
        dots: 90,
        lines: [],
        id: i, // near.js keeps one picture for each set of values
        draw(g, W, H) {
          g.strokeStyle = 'rgba(232,214,200,.6)';
          g.lineWidth = H * 0.1;
          g.lineCap = 'round';
          for (let k = 0; k < 4; k++) {
            const x = W * (0.12 + k * 0.22),
              y = () => H * (0.15 + rnd() * 0.7);
            g.beginPath();
            g.moveTo(x, y());
            g.lineTo(x + W * 0.07, y());
            g.lineTo(x + W * 0.14, y());
            g.stroke();
          }
          g.fillStyle = 'rgba(155,145,131,.7)';
          for (let k = 0; k < 60; k++) g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 14, 1 + rnd() * 3);
        },
      },
    ),
  );
  // ---- gate of corrugated sheets
  for (const [a, b] of [
    [A - 9.15, A - 6.5],
    [A - 6.4, A - 3.75],
  ]) {
    const n = 19,
      w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      face(a + i * w, a + (i + 0.5) * w, WALL + 0.02, 0.12, 2.4, pick(['#6d6a66', '#74706a', '#67645f', '#7b6a5c']), '#5c4a3d');
      face(a + (i + 0.5) * w, a + (i + 1) * w, WALL + 0.07, 0.12, 2.4, '#504d49', '#46392f');
    }
    B.quad(p(a, WALL + 0.09, 0.12), p(b, WALL + 0.09, 0.12), p(b, WALL + 0.09, 2.4), p(a, WALL + 0.09, 2.4), n3(a), '#5d5955');
    for (const h of [0.35, 2.05]) box((a + b) / 2, WALL - 0.01, h, b - a, 0.04, 0.05, '#4b423b', true);
  }
  for (const s of [A - 9.25, A - 3.65]) box(s, WALL + 0.05, 0, 0.14, 0.14, 2.5, '#3f3b38');
  line(A - 9.3, A - 3.6, WALL);
  // ---- benches of rough granite
  for (const s of [G1 - 15, G1 - 0.8, G1 + 2.8, P - 1.3, P + 3.5]) {
    box(s, 8.35, 0.52, 1.6, 0.42, 0.1, pick(['#8f8375', '#988c7e', '#877b6e']), true);
    for (const e of [-0.68, 0.68]) {
      const [x, y] = at(s, 8.35),
        u = U(s);
      B.box(x + u[0] * e, y + u[1] * e, 0.1, u, 0.18, 0.4, 0.52, '#7f7467');
    }
    line(s - 0.8, s + 0.8, 8.35);
  }
  // ---- square pits for the trees
  for (const [s, o] of PITS) {
    lay(s - 0.65, s + 0.65, o - 0.65, o + 0.65, 0.125, '#5b4838');
    for (const e of [-0.68, 0.68]) {
      box(s + e, o, 0.08, 0.1, 1.46, 0.09, '#8d887e');
      box(s, o + e, 0.08, 1.3, 0.1, 0.09, '#8d887e');
    }
  }
  // ---- black and white poles. P = with a blue parking sign, seen from both directions of the road
  const PARK = {
    bg: '#1f4f9c',
    dots: 110,
    draw(g, W, H) {
      g.strokeStyle = g.fillStyle = '#f2f4f6';
      g.lineWidth = W * 0.04;
      g.strokeRect(W * 0.06, H * 0.06, W * 0.88, H * 0.88);
      g.font = `bold ${H * 0.66}px Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('P', W / 2, H * 0.53);
    },
  };
  for (const [s, park] of [
    [A + 5.6, false],
    [A + 21, false],
    [M - 1.5, true],
    [M + 29, true],
    [P + 10, true],
  ]) {
    const q = at(s, KERB + 0.4),
      u = U(s),
      n = n3(s);
    for (let i = 0; i < 6; i++) B.cyl(...q, 0.08 + i * 0.4, 0.045, 0.4, i % 2 ? '#e8e6df' : '#26282a', 6, 0.045, i === 5);
    B.box(...q, 1.95, n, 0.56, 0.04, 0.6, '#5f6467', true);
    if (park)
      for (const e of [-1, 1])
        sign(q[0] + u[0] * 0.03 * e, q[1] + u[1] * 0.03 * e, 1.97, [-n[0] * e, -n[1] * e], 0.52, 0.56, PARK);
    line(s - 0.06, s + 0.06, KERB + 0.4);
  }
  // ---- steel hoops for bicycles
  for (let i = 0; i < 5; i++) {
    const s = A + 14.2 + i * 1.5;
    for (const o of [7.5, 8.3]) box(s, o, 0.08, 0.05, 0.05, 0.75, '#a9adae');
    box(s, 7.9, 0.83, 0.05, 0.85, 0.05, '#b4b8b9', true);
  }
  for (const o of [7.5, 8.3]) line(A + 14.2, A + 20.2, o);
  // ---- leaves: small quads that look up, so that the light on them is soft
  const GREEN = ['#4d6a2c', '#5b7a33', '#42602a', '#6b8638', '#3a5526'];
  const clump = (x, y, r, h, k = 12, z = 0.05, colors = GREEN) => {
    for (let i = 0; i < k; i++) {
      const a = rnd() * 6.283,
        d = r * Math.sqrt(rnd()),
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d,
        H = z + h * (1 - (d / r) * 0.75) * (0.35 + rnd() * 0.65),
        b = rnd() * 6.283,
        l = 0.09 + rnd() * 0.12,
        c = Math.cos(b) * l,
        e = Math.sin(b) * l,
        t = (rnd() - 0.5) * 0.16;
      B.quad(
        [X - c, Y - e, H - t],
        [X + e, Y - c, H - 0.04],
        [X + c, Y + e, H + t],
        [X - e, Y + c, H + 0.05],
        [0, 0, 1],
        pick(colors),
      );
    }
  };
  // the plant bed and the heap of dry leaves beside it
  {
    const s = A + 6.1,
      heap = at(s - 2.6, KERB - 0.1);
    lay(s - 1.5, s + 1.3, KERB + 0.2, KERB + 1.7, 0.125, '#4d3b2d');
    for (let i = 0; i < 9; i++) clump(...at(s - 1.3 + rnd() * 2.4, KERB + 0.4 + rnd() * 1.1), 0.3, 0.55, 11, 0.12);
    for (const [r, h, k] of [
      [0.95, 0, 0.16],
      [0.7, 0.16, 0.14],
      [0.4, 0.3, 0.1],
    ])
      B.cyl(...heap, h, r, k, '#6d5b45', 9, r * 0.72);
    clump(...heap, 1.1, 0.5, 70, 0.06, ['#8a7350', '#a08a5c', '#6f5a3e', '#b7a377', '#d8d5cb', '#5877a0']);
  }
  // leaves swept together at the kerb
  for (const s of [P + 11.5, G2 - 16])
    clump(...at(s, KERB - 0.55), 0.8, 0.3, 60, 0.05, ['#a98f4c', '#8f7740', '#bda45c', '#7b6538']);
  // dry leaves on the footpath, weeds at the foot of the wall and bushes behind it
  for (let i = 0; i < 375; i++) {
    const road = i % 5 < 2,
      z = road ? 0.06 : 0.13,
      [x, y] = at(rnd() * CORNER, road ? KERB - 0.05 - rnd() ** 2 * 1.6 : KERB + 0.3 + rnd() * 2.7),
      a = rnd() * 6.283,
      l = 0.045 + rnd() * 0.05,
      c = Math.cos(a) * l,
      e = Math.sin(a) * l;
    B.quad(
      [x - c, y - e, z],
      [x + e, y - c, z],
      [x + c, y + e, z + 0.015],
      [x - e, y + c, z],
      [0, 0, 1],
      pick(['#b39a4e', '#9c8443', '#c2ab5c', '#7d6a3c']),
    );
  }
  for (let s = 1; s < WALL_END; s += 1.6 + rnd() * 4) if (!way(s)) clump(...at(s, WALL - 0.15), 0.3, 0.3, 7, 0.1);
  for (let s = 2; s < WALL_END; s += 4 + rnd() * 6) clump(...at(s, WALL + 1.2 + rnd() * 1.6), 0.9, 1.1 + rnd() * 1.5, 16);
  // ---- the house of grey blocks behind the wall, not finished
  {
    const s0 = M + 15,
      mid = at(s0, 19),
      u = U(s0),
      n = [u[1], -u[0]],
      L = 10.5,
      D = 7,
      Q = (a, b) => [mid[0] + u[0] * a + n[0] * b, mid[1] + u[1] * a + n[1] * b],
      put = (a, b, h, l, d, k, c) => B.box(...Q(a, b), h, u, l, d, k, c, true),
      posts = [-L / 2, -L / 6, L / 6, L / 2];
    kit.level(mid, () => {
      put(0, 0, -2, L, D, 9.1, '#8b8982');
      for (const h of [0, 3.45, 7]) put(0, 0, h, L + 0.16, D + 0.16, 0.28, '#a19d93');
      for (const e of [-1, 1]) {
        for (const a of posts) {
          put(a, (e * D) / 2, 0, 0.34, 0.24, 7.1, '#9a968c');
          // steel bars that stick out of the roof
          for (const d of [-0.08, 0.08]) put(a * 0.96 + d, e * (D / 2 - 0.15), 7.2, 0.025, 0.025, 0.7, '#6b3f2c');
        }
        for (const f of [0, 1])
          for (const k of [-1, 0, 1]) {
            const a = (k * L) / 3,
              b = e * (D / 2 + 0.02),
              h = f * 3.5 + 1.2;
            put(a, b, h, 1.25, 0.05, 1.25, '#1f1e1c');
            put(a, b, h - 0.1, 1.5, 0.16, 0.1, '#a5a197');
            put(a, b, h + 1.25, 1.6, 0.12, 0.18, '#a5a197');
          }
        // some blocks in other greys
        for (let i = 0; i < 26; i++)
          put(
            -L / 2 + 0.6 + rnd() * (L - 1.2),
            e * (D / 2 + 0.005),
            Math.floor(rnd() * 32) * 0.2 + 0.3,
            0.8,
            0.02,
            0.19,
            pick(['#7d7b75', '#96938b', '#84817a']),
          );
      }
      // boards of the last pour
      for (let i = 0; i < 9; i++) put(-L / 2 + 0.6 + i * 1.15, -D / 2 - 0.14, 6.96, 0.9, 0.05, 0.3, '#8a5a3c');
    });
    const c = [Q(-L / 2, -D / 2), Q(L / 2, -D / 2), Q(L / 2, D / 2), Q(-L / 2, D / 2)];
    c.forEach((a, i) => solids.push([a, c[(i + 1) % 4]]));
  }
}
