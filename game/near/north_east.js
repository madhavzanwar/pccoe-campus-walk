// Houses and lanes east of the boys hostel and the sports ground
// SEEN: Street View March 2026 at (137,177) to the south, (129,88) to the north and north-east, (141,111) to both sides, (152,122) to the south-east, (162,129) to the north-west; Google Earth 14 Nov 2026 (roofs).
//  Corner bungalow: white with red bands, white wall with red stripes, yellow top and a rubble stone seat, areca palms. Beside it a pale grey modern house behind a slatted fence, then a beige one.
//  North of them: white and cream house with dark glass bays, grey-blue wall with white posts and an iron railing, black gate with a striped cover, rows of flower pots, red electricity box at the corner.
//  Lane to the north: twin bungalow, white with brown edges, iron balconies, white wall with a blue stripe, paved strip. Then a raw concrete building site behind rusty tin sheets with a blue cover and a brick stack.
//  Then flats: 7 floors, dark grey and white, open ground floor, white gate wall. At the bend a cream house with round balconies and a round wall with grooves (it is not on the open map, its place comes from the picture).
//  Across the lane: big trees, dry leaves, cement sacks, an empty concrete hut, a low brick store with wood, an old double pole.
// GUESS: every other house, all back walls, floors of the houses that no picture shows. The two boards were seen, their words were not readable, so they have none.
export const AREA = [
  [106, 45],
  [112, 205],
  [180, 205],
  [200, 95],
  [178, 32],
  [128, 83],
];
const W = '#ece9e0',
  CR = '#e6dcc4',
  RED = '#b5322b',
  YEL = '#d8a928',
  BR = '#7a4a30',
  IRON = '#24272a',
  DK = '#23272a',
  SAND = ['#b9a382', '#ac9778', '#c2ad8c'],
  LEAF = ['#8a6a3c', '#a58148', '#6f5532', '#97743f'],
  GREEN = ['#3f6b2c', '#527f36', '#2f5626', '#648f40'];

export function build(kit) {
  const { B, G, GLASS, rnd, rise, solids, houses } = kit,
    pick = (l) => l[Math.floor(rnd() * l.length)],
    hyp = Math.hypot;
  // a line from a to b: P(s,o) is s metres along it and o metres to its right
  const frame = (a, b) => {
    const L = hyp(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n = [u[1], -u[0]];
    return {
      L,
      u,
      n,
      P: (s, o = 0) => [a[0] + u[0] * s + n[0] * o, a[1] + u[1] * s + n[1] * o],
    };
  };
  // the lanes, always with the houses on the right
  const A = frame([119, 91], [163, 129]),
    BEND = frame([126, 83], [119, 91]),
    SOUTH = frame([174, 35], [126, 83]),
    N1 = frame([163, 129], [135, 161]),
    N2 = frame([188, 101], [163, 129]),
    S2 = frame([163, 129], [188, 101]),
    TOP = frame([172, 205], [137, 177]),
    UNDER = frame([137, 177], [172, 205]);
  const HALF = 3.25;

  // ---- small parts
  const box = (F, s, t, o, q, h, k, c, bottom) =>
    B.box(...F.P((s + t) / 2, (o + q) / 2), h, F.u, t - s, Math.abs(q - o), k - h, c, bottom);
  const both = (a, b, c, d, n, color) => {
    B.quad(a, b, c, d, n, color);
    B.quad(a, b, c, d, [-n[0], -n[1], -n[2]], color);
  };
  // iron bars on a line
  const bars = (F, s, t, o, h, k, c, step = 0.3) => {
    box(F, s, t, o - 0.025, o + 0.025, k - 0.05, k, c, true);
    box(F, s, t, o - 0.02, o + 0.02, h + 0.08, h + 0.12, c, true);
    const m = Math.max(1, Math.round((t - s) / step));
    for (let i = 0; i <= m; i++) {
      const x = s + ((t - s) * i) / m;
      both(
        [...F.P(x - 0.012, o), h],
        [...F.P(x + 0.012, o), h],
        [...F.P(x + 0.012, o), k],
        [...F.P(x - 0.012, o), k],
        [...F.n, 0],
        c,
      );
    }
  };
  // compound wall in pieces that follow the ground. st: {h, c, cop, post, stripe, line, groove, rail, step}
  const wall = (F, o, s, t, st) => {
    const m = Math.max(1, Math.round((t - s) / (st.step || 3))),
      d = (t - s) / m,
      { h = 1.6 } = st;
    for (let i = 0; i < m; i++) {
      const a = s + d * i,
        b = a + d;
      box(F, a, b, o - 0.1, o + 0.1, -0.5, h, st.c);
      box(F, a, b, o - 0.15, o + 0.15, h, h + 0.07, st.cop || st.c, true);
      if (st.post) box(F, a - 0.12, a + 0.12, o - 0.16, o + 0.16, -0.5, h + 0.1, st.post);
      if (st.stripe) box(F, a + d / 2 - 0.16, a + d / 2 + 0.16, o - 0.12, o + 0.12, 0.05, h - 0.12, st.stripe);
      if (st.line) box(F, a, b, o - 0.115, o + 0.115, h - 0.42, h - 0.26, st.line);
      if (st.groove) for (let z = 0.25; z < h - 0.1; z += 0.28) box(F, a, b, o - 0.108, o + 0.108, z, z + 0.035, st.groove);
      if (st.rail) {
        bars(F, a, b, o, h + 0.07, h + 0.75, st.rail);
        box(F, a - 0.03, a + 0.03, o - 0.03, o + 0.03, h, h + 0.85, st.rail);
      }
    }
    solids.push([F.P(s, o), F.P(t, o)]);
  };
  // gate between two posts. kind: bars, plate (black sheet with yellow bands), slats
  const gate = (F, o, s, t, { h = 1.7, c = IRON, post = W, kind = 'bars', awning } = {}) => {
    for (const x of [s, t]) {
      box(F, x - 0.2, x + 0.2, o - 0.2, o + 0.2, -0.4, h + 0.2, post);
      box(F, x - 0.25, x + 0.25, o - 0.25, o + 0.25, h + 0.2, h + 0.28, post, true);
    }
    const a = s + 0.22,
      b = t - 0.22,
      m = (a + b) / 2,
      leaves =
        b - a > 1.8
          ? [
              [a, m - 0.03],
              [m + 0.03, b],
            ]
          : [[a, b]];
    for (const [x, y] of leaves) {
      if (kind === 'plate') {
        box(F, x, y, o - 0.03, o + 0.03, 0.1, h, c, true);
        for (const z of [0.55, 0.75, h - 0.15]) box(F, x, y, o - 0.045, o + 0.045, z, z + 0.05, '#a88a3e', true);
      } else if (kind === 'slats') {
        for (let z = 0.15; z < h - 0.05; z += 0.17) box(F, x, y, o - 0.02, o + 0.02, z, z + 0.11, c, true);
        for (const w of [x, y - 0.06]) box(F, w, w + 0.06, o - 0.035, o + 0.035, 0.1, h, c);
      } else {
        bars(F, x, y, o, 0.12, h, c, 0.24);
        box(F, x, y, o - 0.02, o + 0.02, h * 0.5, h * 0.5 + 0.05, c, true);
      }
    }
    if (awning)
      for (let i = 0, w = (t - s) / 14; i < 14; i++) {
        const x = s + i * w;
        both(
          [...F.P(x, o - 0.9), h + 0.42],
          [...F.P(x + w, o - 0.9), h + 0.42],
          [...F.P(x + w, o + 0.5), h + 0.75],
          [...F.P(x, o + 0.5), h + 0.75],
          [0, 0, 1],
          i % 2 ? awning : '#e8e2d2',
        );
      }
    solids.push([F.P(s, o), F.P(t, o)]);
  };
  // leaves: a loose heap of small faces
  const bush = (x, y, h, r, n = 16, size = 0.3, colors = GREEN) => {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28,
        e = Math.acos(rnd()),
        R = r * (0.65 + rnd() * 0.35),
        c = [x + Math.cos(a) * Math.sin(e) * R, y + Math.sin(a) * Math.sin(e) * R, h + Math.cos(e) * R],
        t = rnd() * 6.28,
        w = size * (0.6 + rnd() * 0.7),
        U = [Math.cos(t) * w, Math.sin(t) * w, (rnd() - 0.3) * w],
        V = [-Math.sin(t) * w * 0.5, Math.cos(t) * w * 0.5, (rnd() - 0.2) * w * 0.8],
        at = (p, q) => [0, 1, 2].map((k) => c[k] + U[k] * p + V[k] * q);
      B.quad(at(-1, 0), at(0, -1), at(1, 0), at(0, 1), [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.75], pick(colors));
    }
  };
  const pot = (x, y, r = 0.2, h = 0.34) => {
    B.cyl(x, y, 0, r * 0.7, h, '#a9552f', 7, r);
    bush(x, y, h, r * 1.7, 7, 0.17);
  };
  // areca palm clump: thin stems and arching fronds with leaflets
  const areca = (x, y, H, n = 8) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + rnd(),
        d = [Math.cos(a), Math.sin(a)],
        side = [-d[1], d[0]],
        top = H * (0.55 + rnd() * 0.35),
        len = H * 0.42,
        x0 = x + d[0] * 0.25,
        y0 = y + d[1] * 0.25,
        at = (t) => [x0 + d[0] * len * t, y0 + d[1] * len * t, top + len * (1.1 * t - 1.05 * t * t)];
      both(
        [x0, y0, 0],
        [x0 + side[0] * 0.07, y0 + side[1] * 0.07, 0],
        [x0 + side[0] * 0.05, y0 + side[1] * 0.05, top],
        [x0, y0, top],
        [...d, 0],
        '#8c9150',
      );
      for (let k = 0; k < 7; k++) {
        const p = at(k / 7),
          q = at((k + 0.55) / 7),
          l = (0.62 - Math.abs(k - 3) * 0.09) * (H / 5);
        for (const s of [1, -1]) {
          const e = [p[0] + side[0] * l * s + d[0] * 0.3, p[1] + side[1] * l * s + d[1] * 0.3, p[2] - 0.22];
          B.quad(p, q, e, e, [0, 0, 1], GREEN[(k + i) % 4]);
          B.quad(p, q, e, e, [0, 0, -1], GREEN[2]);
        }
      }
    }
  };
  // dust over the edge of the asphalt, o = side of the lane (1 right, -1 left), and dry leaves on it
  const edgeOf = (F, o, s, t, leaves = 1, deep = 0.6) => {
    let j = 0.2;
    for (let x = s; x < t; x += 1.5) {
      const k = 0.05 + rnd() * deep,
        e = Math.min(t, x + 1.5),
        z = 0.055;
      B.quad(
        [...F.P(x, o * (HALF - j)), z],
        [...F.P(e, o * (HALF - k)), z],
        [...F.P(e, o * (HALF + 0.75)), z],
        [...F.P(x, o * (HALF + 0.75)), z],
        [0, 0, 1],
        pick(SAND),
      );
      j = k;
      for (let i = 0; i < 2 * leaves; i++) {
        const [a, b] = F.P(x + rnd() * 1.5, o * (HALF - 0.4 + rnd() * rnd() * 4)),
          r = 0.05 + rnd() * 0.07,
          w = rnd() * 6;
        B.quad(
          [a + Math.cos(w) * r, b + Math.sin(w) * r, 0.075],
          [a + Math.cos(w + 1.4) * r, b + Math.sin(w + 1.4) * r, 0.08],
          [a - Math.cos(w) * r, b - Math.sin(w) * r, 0.075],
          [a - Math.cos(w + 1.4) * r, b - Math.sin(w + 1.4) * r, 0.085],
          [0, 0, 1],
          pick(LEAF),
        );
      }
    }
  };

  // ---- parts of a house, used inside h.level()
  const win = (e, s, t, h, k, o, kind, c = '#4b4f52') => {
    G.kind = kind;
    G.quad([...e.P(s, o), h], [...e.P(t, o), h], [...e.P(t, o), k], [...e.P(s, o), k], [...e.n, 0], c);
    G.kind = 0;
  };
  const balcony = (e, s, t, z, d, c, rail) => {
    box(e, s, t, 0, d, z - 0.16, z, c, true);
    win(e, (s + t) / 2 - 0.9, (s + t) / 2 + 0.9, z, z + 2.15, 0.03, GLASS.slide, '#5b4030');
    if (rail) {
      bars(e, s, t, d - 0.05, z, z + 0.95, rail, 0.27);
      for (const x of [s + 0.03, t - 0.03]) bars(frame(e.P(x, 0), e.P(x, d)), 0, d, 0, z, z + 0.95, rail, 0.4);
    } else {
      box(e, s, t, d - 0.12, d, z, z + 0.9, c);
      for (const x of [s, t - 0.12]) box(e, x, x + 0.12, 0, d, z, z + 0.9, c);
    }
  };
  // half round balcony
  const round = (e, m, z, r, c, line) => {
    const v = (k, q) => e.P(m - Math.cos((k * Math.PI) / 8) * q * 1.35, Math.sin((k * Math.PI) / 8) * q),
      o = e.P(m, 0);
    for (let k = 0; k < 8; k++) {
      const a = v(k, r),
        b = v(k + 1, r),
        w = v(k + 0.5, 1),
        n = [w[0] - o[0], w[1] - o[1], 0],
        i = [v(k, r - 0.12), v(k + 1, r - 0.12)];
      B.quad([...a, z - 0.2], [...b, z - 0.2], [...b, z + 0.9], [...a, z + 0.9], n, c);
      B.quad([...i[0], z], [...i[1], z], [...i[1], z + 0.9], [...i[0], z + 0.9], [-n[0], -n[1], 0], c);
      B.quad([...a, z + 0.9], [...b, z + 0.9], [...i[1], z + 0.9], [...i[0], z + 0.9], [0, 0, 1], line);
      B.quad([...o, z], [...a, z], [...b, z], [...o, z], [0, 0, 1], c);
      B.quad([...o, z - 0.2], [...a, z - 0.2], [...b, z - 0.2], [...o, z - 0.2], [0, 0, -1], c);
    }
    win(e, m - 0.9, m + 0.9, z, z + 2.15, 0.03, GLASS.slide, '#5b4030');
  };
  const pipe = (e, s, h, c = '#c9c5b8') => box(e, s, s + 0.1, 0, 0.1, 0, h, c);
  // rain marks below the roof
  const marks = (e, H, n = 4) => {
    for (let i = 0; i < n; i++) {
      const s = 0.4 + rnd() * (e.L - 1.2),
        w = 0.15 + rnd() * 0.4,
        d = 0.5 + rnd() * 0.9,
        q = (x, z) => [...e.P(s + w * x, 0.012), H + z];
      B.quad(q(0.3, 0.9 - d), q(0.7, 0.9 - d), q(1, 0.88), q(0, 0.88), [...e.n, 0], '#bdb7a8');
    }
  };
  // floor = height of the ground that the house stands on, low() = the ground at a point, measured from there
  let floor = 0;
  const low = (e, s, o) => rise(...e.P(s, o)) - floor;
  // front door: the sill is above the ground, steps lead down to it
  const door = (e, s, sill = 0.45, c = BR) => {
    const g = low(e, s, 1.6),
      step = Math.max(sill, Math.max(g, low(e, s, 0.2)) + 0.15),
      n = Math.max(1, Math.round((step - g) / 0.17) - 1);
    box(e, s - 0.75, s + 0.75, 0, 0.08, step, step + 2.25, '#d9d2c2');
    box(e, s - 0.6, s + 0.6, 0, 0.12, step, step + 2.1, c);
    box(e, s - 1.1, s + 1.1, 0, 0.95, Math.min(g, 0) - 0.5, step, '#8f8a80');
    for (let i = 1; i <= n; i++)
      box(e, s - 1.1, s + 1.1, 0.95 + (i - 1) * 0.28, 0.95 + i * 0.28, g - 0.5, step - ((step - g) * i) / (n + 1), '#8f8a80');
    box(e, s - 1.3, s + 1.3, 0, 1.3, step + 2.35, step + 2.47, '#d9d2c2', true);
  };
  // open parking under the house: dark back wall, and columns that go down to the ground
  const stilt = (e, s, t, h, c) => {
    const z = Math.min(0, low(e, s, 0.3), low(e, t, 0.3)) - 0.2;
    B.quad([...e.P(s, 0.07), z], [...e.P(t, 0.07), z], [...e.P(t, 0.07), h], [...e.P(s, 0.07), h], [...e.n, 0], DK);
    const m = Math.max(1, Math.round((t - s) / 3.2));
    for (let i = 0; i <= m; i++) {
      const x = s + ((t - s) * i) / m;
      box(e, x - 0.18, x + 0.18, 0, 0.35, Math.min(0, low(e, x, 0.2)) - 0.3, h, c);
    }
  };
  // things on the roof: e front wall, D depth of the house. tin = [colour, from, to, height]
  const roof = (e, D, H, { stair = W, tanks = 1, solar, tin, at = 0.7 }) => {
    const s = e.L * at;
    if (stair) {
      const w = Math.min(3, e.L * 0.3);
      box(e, s - w / 2, s + w / 2, -D + 0.6, -D + 3.4, H, H + 2.3, stair);
      box(e, s - w / 2 - 0.25, s + w / 2 + 0.25, -D + 0.4, -D + 3.8, H + 2.3, H + 2.42, '#cfc9bb', true);
      box(e, s - 0.45, s + 0.45, -D + 3.4, -D + 3.45, H + 0.05, H + 2, BR);
      for (let i = 0; i < tanks; i++)
        B.cyl(...e.P(s - 0.6 + i * 1.25, -D + 1.9), H + 2.45, 0.52, 1, i % 2 ? '#d8d4c8' : '#1e2124', 9);
    }
    if (solar) {
      const n = Math.floor((e.L - 1.6) / 1.15);
      for (let r = 0; r < solar; r++) {
        const o = -1.6 - r * 2.1;
        if (-o + 1.4 > D - (stair ? 3.6 : 0.4)) break;
        for (let i = 0; i < n; i++) {
          const q = (x, y) => [...e.P(0.8 + i * 1.15 + x, o - y), H + 1 + y * 0.28];
          both(q(0, 0), q(1.05, 0), q(1.05, 1.65), q(0, 1.65), [0, 0, 1], i % 2 ? '#1d2b45' : '#203152');
        }
        for (const x of [1, e.L / 2, e.L - 1]) box(e, x - 0.03, x + 0.03, o - 0.9, o - 0.84, H, H + 1.2, '#a9adb0');
      }
    }
    if (tin) {
      const [c, a, to, h = 2.5] = tin,
        b = Math.min(to, e.L - 0.3),
        d = Math.min(D - 0.6, 5.5),
        m = Math.round((b - a) / 0.9),
        w = (b - a) / m;
      for (let i = 0; i < m; i++) {
        const q = (x, o, z) => [...e.P(a + (i + x) * w, o), H + h + z];
        both(q(0, 0.3, -0.3), q(0.88, 0.3, -0.3), q(0.88, -d, 0.3), q(0, -d, 0.3), [0, 0, 1], c);
        both(q(0.88, 0.3, -0.27), q(1, 0.3, -0.27), q(1, -d, 0.33), q(0.88, -d, 0.33), [0, 0, 1], '#9a9ea0');
      }
      for (const x of [a + 0.1, (a + b) / 2, b - 0.1])
        for (const o of [-0.15, -d + 0.2]) box(e, x - 0.04, x + 0.04, o - 0.04, o + 0.04, H, H + h, '#8f9294');
    }
  };

  // ---- houses. The open map puts some of them on the asphalt, the pictures show a small yard with a wall in front of each.
  // Such a house moves back, in the map data too, so that people can walk past. Where another house is in the way it gets shorter.
  const pull = (p, i, d) => {
    const a = p[i],
      b = p[(i + 1) % p.length],
      { n } = frame(a, b);
    for (const q of [a, b]) {
      q[0] -= n[0] * d;
      q[1] -= n[1] * d;
    }
  };
  // is there room for this shape: 1.5 m to the other houses, 1.2 m to the asphalt
  const gapTo = (q, a, b) => {
    const { L, u } = frame(a, b),
      t = Math.max(0, Math.min(L, (q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]));
    return hyp(q[0] - a[0] - u[0] * t, q[1] - a[1] - u[1] * t);
  };
  const lanes = [A, BEND, SOUTH, N1, N2, TOP].map((F) => [F.P(0), F.P(F.L)]);
  const free = (Q, self) => {
    const sides = Q.map((a, i) => [a, Q[(i + 1) % Q.length]]);
    if (
      sides.some(([a, b]) =>
        lanes.some(([c, d]) => Math.min(gapTo(a, c, d), gapTo(b, c, d), gapTo(c, a, b), gapTo(d, a, b)) < HALF + 1.2),
      )
    )
      return false;
    return kit.around.b.every((h) => {
      const o = h.slice(0, -1);
      if (hyp(o[0][0] - Q[0][0], o[0][1] - Q[0][1]) > 60 || o.includes(self[0])) return true;
      return o.every((c, i) => {
        const d = o[(i + 1) % o.length];
        return sides.every(([a, b]) => Math.min(gapTo(a, c, d), gapTo(b, c, d), gapTo(c, a, b), gapTo(d, a, b)) > 1.5);
      });
    });
  };
  const mid = (p) => [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length);
  const left = new Set(houses);
  // the house nearest to x,y with its front turned to lane F, at least `gap` metres from the middle of the lane
  const take = (x, y, F, gap, more = []) => {
    const far = (p) => hyp(mid(p)[0] - x, mid(p)[1] - y),
      p = [...left].sort((a, b) => far(a) - far(b))[0];
    if (!p || far(p) > 6) return null;
    left.delete(p);
    const facing = (Q) => {
      let best = 0,
        v = -2;
      p.forEach((a, i) => {
        const e = frame(a, p[(i + 1) % p.length]),
          k = -(e.n[0] * Q.n[0] + e.n[1] * Q.n[1]) * (e.L > 4 ? 1 : 0.5);
        if (k > v + 0.01) [best, v] = [i, k];
      });
      return best;
    };
    for (const [Q, g] of [[F, gap], ...more]) {
      const i = facing(Q),
        z = Q.P(0),
        o = (q) => (q[0] - z[0]) * Q.n[0] + (q[1] - z[1]) * Q.n[1],
        d = g - Math.min(o(p[i]), o(p[(i + 1) % p.length]));
      if (d <= 0) continue;
      const n = frame(p[i], p[(i + 1) % p.length]).n,
        back = (k) => p.map((q) => [q[0] - n[0] * k, q[1] - n[1] * k]);
      let k = d;
      while (k > 0 && !free(back(k), p)) k -= 0.2;
      k = Math.max(0, k);
      back(k).forEach((q, j) => ([p[j][0], p[j][1]] = q));
      pull(p, i, d - k);
    }
    const f = facing(F),
      n = p.length;
    return { p, f, r: (f + 1) % n, b: (f + 2) % n, l: (f + n - 1) % n };
  };
  const put = (q, o, per, more) => {
    // the land climbs to the east: a house stands at the height of the ground in front of its door
    const F = frame(q.p[q.f], q.p[(q.f + 1) % q.p.length]),
      at = F.P(F.L / 2, 0.8),
      h = kit.house(q.p, { ac: 0.12, cap: o.c, at, ...o }, per);
    floor = rise(...at);
    h.level(() => more(h.edge(q.f), h.edge(q.r), h, h.edge(q.l)));
  };
  const shade = (c, d = 0.5) => [[2.5, 0.1, d, c]];

  // white corner bungalow with red bands, on open parking
  {
    const q = take(133, 94, A, 5.6, [[BEND, 5.6]]);
    if (q)
      put(
        q,
        {
          floors: 3,
          fh: 3,
          c: W,
          ww: 1.6,
          wh: 1.4,
          bay: 3.8,
          frame: '#5a5d5f',
          cap: RED,
          bars: shade(W, 0.4),
          fl: { 0: { blank: true, bars: null } },
        },
        { [q.b]: { blank: true, bars: null } },
        (e, r, h, l) => {
          for (const w of [e, l]) {
            stilt(w, 0.3, w.L - 0.3, 2.5, W);
            box(w, -0.1, w.L + 0.1, 0, 0.16, 5.75, 6.05, RED);
            box(w, -0.1, w.L + 0.1, 0, 0.16, 2.7, 2.95, RED);
            marks(w, h.h);
          }
          // the pointed red band on the wall at the bend
          const m = l.L / 2,
            P = (s, z) => [...l.P(s, 0.45), z];
          for (const s of [-1, 1]) B.quad(P(m, 9.3), P(m, 9.75), P(m + s * 2.6, 8.5), P(m + s * 2.6, 8.05), [...l.n, 0], RED);
          // red frame and yellow field towards the garden gate
          const s = e.L - 4.6,
            y = (x, z) => [...e.P(x, 0.03), z];
          box(e, s, s + 0.4, 0, 0.55, 3, 9.6, RED);
          box(e, e.L - 0.4, e.L, 0, 0.55, 3, 9.6, RED);
          box(e, s, e.L, 0, 0.55, 9.2, 9.6, RED, true);
          B.quad(y(s + 0.4, 6.1), y(e.L - 0.4, 6.1), y(e.L - 0.4, 6.95), y(s + 0.4, 6.95), [...e.n, 0], YEL);
          balcony(e, 2, 5.4, 3.1, 1.1, W, IRON);
          roof(e, r.L, h.h, { tanks: 1, solar: 2, at: 0.25 });
        },
      );
    const st = { h: 1.75, c: W, cop: YEL, stripe: RED, step: 2.7 };
    wall(A, 4.3, 5, 28.4, st);
    wall(BEND, 4.3, 1.8, 7, st);
    const c = frame(BEND.P(7, 4.3), A.P(5, 4.3));
    wall(c, 0, 0, c.L, { ...st, step: 1.6 });
    // rubble stone seat along the foot of the wall
    for (let s = 1.8; s < 6.2; s += 0.42)
      for (let z = 0; z < 3; z++)
        box(
          BEND,
          s + (z % 2) * 0.2,
          s + 0.39 + (z % 2) * 0.2,
          3.72 + rnd() * 0.05,
          4.2,
          z * 0.17,
          z * 0.17 + 0.16,
          pick(['#7d7466', '#6b6358', '#8d8474']),
        );
    box(BEND, 1.7, 6.7, 3.68, 4.2, 0.51, 0.57, '#a79d8b');
    for (const [s, o, H] of [
      [2.8, 5.1, 5.4],
      [5, 5.2, 6],
      [7.5, 5.6, 5],
    ])
      areca(...BEND.P(s, o), H);
    areca(...A.P(9, 5.1), 5.2);
    areca(...A.P(14, 5.1), 4.6);
    bush(...A.P(24.5, 4.6), 1.5, 1, 34, 0.36);
    bush(...A.P(26.3, 4.5), 1.3, 0.8, 26, 0.36);
    // small iron gate to the garden path
    gate(A, 4.3, 28.6, 31.2, { post: RED, h: 1.6 });
  }

  // white and cream house with dark glass bays
  {
    const q = take(155, 111, A, 5.7, [[S2, 5.7]]);
    if (q)
      put(
        q,
        {
          floors: 3,
          fh: 3.1,
          c: W,
          ww: 1.5,
          wh: 1.45,
          bay: 3.6,
          frame: '#4b4f52',
          bars: shade('#d5cfc0', 0.55),
          fl: { 0: { c: CR } },
        },
        { [q.b]: { blank: true, bars: null } },
        (e, r, h) => {
          for (const f of [0, 1, 2]) {
            const z = f * 3.1 + 0.75;
            box(e, 1, 3.5, 0, 0.85, z - 0.12, z, W, true);
            box(e, 1, 3.5, 0, 0.8, z, z + 1.75, '#181b1e');
            win(e, 1.02, 3.48, z + 0.04, z + 1.7, 0.83, GLASS.ribbon, '#15181a');
            box(e, 1, 3.5, 0, 0.9, z + 1.75, z + 1.85, W, true);
          }
          for (const z of [3.15, 6.25]) balcony(r, r.L * 0.5 - 1.7, r.L * 0.5 + 1.7, z, 1.2, W, IRON);
          pipe(e, 4, h.h);
          pipe(e, 4.3, h.h, '#b8a98d');
          pipe(e, e.L - 0.3, h.h);
          door(r, 2.2);
          // lean-to roof
          const s = e.L - 4.5,
            v = (x, o, z) => [...e.P(s + x, o), z];
          both(v(0, 0, 2.75), v(4, 0, 2.75), v(4, 1.4, 2.35), v(0, 1.4, 2.35), [0, 0, 1], '#5d6a5c');
          marks(e, h.h, 5);
          marks(r, h.h);
          roof(e, r.L, h.h, {
            stair: '#e3cbb0',
            tanks: 2,
            solar: 1,
            tin: ['#a5452f', 0.3, 4.2, 2.3],
          });
        },
      );
    const st = {
      h: 1.45,
      c: '#8d979e',
      cop: W,
      post: W,
      rail: IRON,
      step: 2.2,
    };
    wall(A, 4.3, 31.4, 33.4, st);
    gate(A, 4.3, 33.6, 37.6, {
      kind: 'plate',
      h: 2,
      awning: '#8a4a38',
      post: '#8d979e',
    });
    wall(A, 4.3, 37.8, 53, st);
    wall(S2, 4.3, 5.3, 20, st);
    // flower pots on wooden stands
    for (let i = 0; i < 9; i++) {
      const s = 41.5 + i * 0.62;
      pot(...A.P(s, 3.95), 0.17, 0.3);
      if (i % 3 === 0) box(A, s - 0.2, s + 1.4, 3.45, 3.72, 0.12, 0.17, '#7b5a3a', true);
      if (i % 2) pot(...A.P(s, 3.6), 0.15, 0.27);
    }
    pot(...A.P(32.4, 3.75), 0.3, 0.5);
    box(A, 38.4, 39.5, 3.6, 4, 0, 0.3, '#a9552f');
    bush(...A.P(38.95, 3.8), 0.25, 0.45, 14, 0.2);
    // red electricity box
    box(A, 50.6, 51.9, 3.55, 4.05, 0.15, 1.55, '#a8322c');
    box(A, 50.7, 51.22, 3.52, 3.55, 0.3, 1.45, '#bb4038');
    box(A, 51.28, 51.8, 3.52, 3.55, 0.3, 1.45, '#bb4038');
    solids.push([A.P(50.6, 3.75), A.P(51.9, 3.75)]);
  }

  // an ordinary house of the colony
  const plain = (x, y, F, gap, c, trim, floors, extra = {}) => {
    const q = take(x, y, F, gap);
    if (!q) return;
    put(
      q,
      {
        floors,
        fh: 3,
        c,
        ww: 1.5,
        wh: 1.35,
        bay: 3.7,
        frame: extra.frame || '#6a5a4c',
        cap: extra.cap || c,
        bars: shade(trim, 0.45),
      },
      {
        [q.b]: { blank: true, bars: null },
        [q.r]: { bars: null },
        [q.l]: { bars: null },
      },
      (e, r, h) => {
        door(e, e.L * 0.28);
        for (let f = 1; f < floors; f++) balcony(e, e.L * 0.52, e.L - 0.5, f * 3 + 0.05, 1.2, extra.bal || c, extra.rail);
        pipe(e, 0.2, h.h);
        marks(e, h.h);
        marks(r, h.h, 3);
        roof(e, r.L, h.h, { stair: c, ...extra.roof });
      },
    );
  };
  plain(162, 102, S2, 7, W, '#d9d4c6', 3, {
    rail: IRON,
    roof: { tanks: 2, at: 0.3 },
  });
  plain(171, 93, S2, 7, CR, '#b8583f', 2, {
    roof: { tin: ['#a3402f', 0.4, 6], at: 0.8 },
  });
  plain(180, 84, S2, 7, '#e4e2da', '#8f9aa0', 2, {
    rail: IRON,
    frame: '#4d5356',
    roof: { tanks: 2, solar: 1 },
  });
  wall(S2, 4.4, 20.3, 23.6, { h: 1.5, c: W, cop: '#b9b2a2' });
  gate(S2, 4.4, 23.9, 27.3);
  wall(S2, 4.4, 27.6, 36, { h: 1.5, c: CR, cop: '#b8583f' });

  // pale grey house with a blue-grey panel, slatted fence
  {
    const q = take(140, 86, SOUTH, 5.7),
      BG = '#8fa0a8';
    if (q)
      put(
        q,
        {
          floors: 3,
          fh: 3.1,
          c: '#dfe1de',
          ww: 1.7,
          wh: 1.5,
          bay: 3.6,
          frame: '#54402f',
          cap: '#cfd2cf',
          bars: [[2.75, 0.25, 0.3, W]],
        },
        { [q.b]: { blank: true, bars: null } },
        (e, r, h, l) => {
          box(e, 3.9, 6.1, 0, 0.35, 0, h.h + 1.3, BG);
          for (const z of [3.9, 7]) win(e, 4.3, 5.7, z, z + 1.6, 0.38, GLASS.grille);
          for (const z of [3.15, 6.25]) round(e, 1.9, z, 1.25, W, BG);
          door(e, e.L - 1.8);
          box(l, l.L - 3.4, l.L - 3, 0, 0.35, 0, h.h + 1.1, BG);
          marks(l, h.h);
          roof(e, r.L, h.h, { stair: '#dfe1de', tanks: 2, solar: 1 });
        },
      );
    wall(SOUTH, 4.4, 60.6, 65.2, { h: 0.5, c: '#77716b' });
    for (let s = 60.6; s < 65.1; s += 0.3) box(SOUTH, s, s + 0.2, 4.36, 4.44, 0.5, 1.75, '#7a6f66', true);
    gate(SOUTH, 4.4, 56.4, 60.3, {
      kind: 'slats',
      c: '#b3b8ba',
      post: '#5d5854',
      h: 1.8,
    });
    wall(SOUTH, 4.4, 52, 56, { h: 1.5, c: '#77716b', cop: '#5d5854' });
    bush(...SOUTH.P(61.5, 5.1), 1.1, 0.9, 30, 0.36);
    bush(...SOUTH.P(54, 5.1), 1, 0.7, 20, 0.34);
  }
  // beige house with a brown band, and the next one
  plain(152, 76, SOUTH, 5.7, '#dcc6a0', BR, 2, { cap: BR });
  wall(SOUTH, 4.4, 45.6, 51.7, { h: 1.5, c: '#dcc6a0', cop: BR, post: BR });
  gate(SOUTH, 4.4, 41.9, 45.3, { post: '#dcc6a0' });
  plain(160, 68, SOUTH, 5.7, W, '#b9b2a2', 3, {
    rail: IRON,
    roof: { tanks: 2, tin: ['#7d8c93', 0.4, 5] },
  });
  wall(SOUTH, 4.4, 32.6, 41.6, { h: 1.6, c: W, cop: '#8f3b30', step: 3 });
  gate(SOUTH, 4.4, 28.8, 32.3, { kind: 'plate' });

  // cream houses with brown wood, low white wall with a name board
  plain(180, 128, N2, 5.7, CR, BR, 2, {
    rail: BR,
    frame: BR,
    cap: BR,
    roof: { solar: 1 },
  });
  plain(188, 119, N2, 5.7, '#ead9b8', '#a5683f', 2, {
    frame: BR,
    bal: '#c98f55',
    roof: { tanks: 2, at: 0.35 },
  });
  {
    const st = { h: 0.95, c: '#e9e8e3', cop: '#365f8f' };
    wall(N2, 4.3, 4, 12.5, st);
    gate(N2, 4.3, 12.8, 16.4, { h: 1.4 });
    wall(N2, 4.3, 16.7, 27, st);
    gate(N2, 4.3, 27.3, 30.6, { h: 1.4 });
    wall(N2, 4.3, 30.9, 33.5, st);
    const corner = frame(N2.P(33.5, 4.3), N1.P(3.4, 5.3));
    wall(corner, 0, 0, corner.L, st);
    for (const s of [23.5, 25.5]) box(N2, s - 0.03, s + 0.03, 4.1, 4.16, 0, 2, '#6f7376');
    box(N2, 23.4, 25.6, 4.08, 4.12, 1.15, 2.05, '#d8d8d4', true);
    box(N2, 23.5, 25.5, 4.06, 4.08, 1.25, 1.75, '#f3f3ee', true);
    box(N2, 23.5, 25.5, 4.06, 4.08, 1.75, 1.95, '#2c5a94', true);
    for (const s of [6, 8.5, 18, 20.5]) bush(...N2.P(s, 5), 0.6, 0.6, 18, 0.28);
  }

  // twin bungalow, white with brown edges
  {
    const q = take(166, 148, N1, 7);
    if (q)
      put(
        q,
        {
          floors: 2,
          fh: 3.2,
          c: W,
          ww: 1.5,
          wh: 1.5,
          bay: 3.4,
          frame: BR,
          cap: BR,
          bars: shade(BR, 0.55),
        },
        {
          [q.f]: { blank: true, bars: null },
          [q.b]: { blank: true, bars: null },
        },
        (e, r, h) => {
          const H = h.h,
            half = e.L / 2,
            nn = [...e.n, 0];
          for (const [a, s] of [
            [0, 1],
            [half, -1],
          ]) {
            const b = a + half,
              m = (a + b) / 2,
              d = s > 0 ? b - 1.1 : a + 1.1,
              w = s > 0 ? a + 1.5 : b - 1.5,
              R = half / 2 - 0.2;
            door(e, d, 0.35);
            win(e, w - 0.8, w + 0.8, 1, 2.5, 0.04, GLASS.grille, BR);
            balcony(e, a + 0.35, b - 0.35, 3.35, 1.5, W, IRON);
            box(e, a + 0.35, b - 0.35, 1.5, 1.56, 3.12, 3.38, BR);
            for (const x of [a + 0.4, b - 0.7]) box(e, x, x + 0.3, 1.2, 1.5, -1, 3.2, '#e2dccb');
            // curved gable
            box(e, a, b, 0, 0.55, H - 0.15, H + 0.2, W, true);
            const o = [...e.P(m, 0.5), H + 0.2],
              v = (t, x, z) => [...e.P(m - Math.cos(t) * x, 0.5), H + 0.2 + Math.sin(t) * x * 0.62 + z];
            for (let k = 0; k < 8; k++) {
              const t = (k * Math.PI) / 8,
                g = ((k + 1) * Math.PI) / 8;
              B.quad(o, v(t, R, 0), v(g, R, 0), o, nn, W);
              B.quad(o, v(t, R + 0.18, 0.05), v(g, R + 0.18, 0.05), o, [-nn[0], -nn[1], 0], W);
              B.quad(v(t, R, 0), v(g, R, 0), v(g, R + 0.18, 0.05), v(t, R + 0.18, 0.05), nn, BR);
            }
          }
          box(e, half - 0.12, half + 0.12, 0, 1.6, 0, H, W);
          marks(r, H);
          roof(e, r.L, H, { tanks: 2 });
        },
      );
    const st = { h: 1.05, c: W, line: '#3c5f92', rail: IRON, step: 2.4 };
    wall(N1, 5.3, 3.4, 9.4, st);
    gate(N1, 5.3, 9.6, 12.2, { h: 1.5 });
    wall(N1, 5.3, 12.4, 17.5, st);
    const end = frame(N1.P(17.5, 4.5), N1.P(17.5, 14));
    wall(end, 0, 0, end.L, { h: 1.05, c: W });
    // grey paving between the asphalt and the wall, open drain beside it
    const tile = (s, t, o, q, z, c) =>
      B.quad([...N1.P(s, o), z], [...N1.P(t, o), z], [...N1.P(t, q), z], [...N1.P(s, q), z], [0, 0, 1], c);
    for (let s = 3.4; s < 17.6; s += 1.2) {
      for (const o of [3.75, 4.5]) tile(s, s + 1.17, o, o + 0.72, 0.07, pick(['#8f8b85', '#9b968e', '#858179']));
      tile(s, s + 1.2, 3.42, 3.72, 0.062, '#3b3833');
    }
    // two pots beside the parked cars of life.js, two in the yard beside the gate
    for (const [s, o] of [
      [12.7, 4.95],
      [17.25, 4.95],
      [9.1, 5.9],
      [12.8, 5.9],
    ])
      pot(...N1.P(s, o), 0.24, 0.42);
    bush(...N1.P(14.5, 5.9), 1, 0.85, 30, 0.34);
  }

  // building site: raw concrete frame, grey blocks, fence of old tin sheets with a blue cover
  {
    const F = frame(N1.P(17.6), N1.P(27)),
      RAW = ['#8f8b83', '#87837b', '#98948b'];
    kit.level(F.P(4.5, 6), () => {
      const f = 7,
        b = 15.5;
      for (const z of [3, 6]) {
        const over = z > 3 ? 1.2 : 0;
        box(F, -0.2, 9, f - over, b, z, z + 0.32, RAW[0], true);
        box(F, -0.2, 9, f - over, f - over + 0.25, z - 0.35, z, RAW[1], true);
      }
      for (const x of [0, 3, 6, 8.7]) for (const o of [f, b - 0.4]) box(F, x, x + 0.32, o, o + 0.35, -0.5, 6, RAW[2]);
      // walls of blocks with dark window holes
      const n = [-F.n[0], -F.n[1], 0],
        q = (s, t, h, k, o, c) => B.quad([...F.P(s, o), h], [...F.P(t, o), h], [...F.P(t, o), k], [...F.P(s, o), k], n, c);
      q(0, 9, 0, 6, f + 0.5, '#2c2b29');
      for (const z of [0, 3.32])
        for (const [a, b, k] of [
          [0.3, 1.2, 2.65],
          [1.2, 2.4, 0.9],
          [2.4, 3.6, 2.65],
          [5.2, 6.4, 2.65],
          [6.4, 7.8, 1],
          [7.8, 8.8, 2.65],
        ])
          q(a, b, z, z + k, f + 0.2, '#7d766c');
      for (const x of [-0.05, 8.95]) box(F, x, x + 0.1, f + 0.4, b, 0, 6, '#857e74');
      // sloping slab and iron rods at the top
      both(
        [...F.P(4.6, f - 1.2), 6.3],
        [...F.P(9, f - 1.2), 8.1],
        [...F.P(9, f + 4), 8.1],
        [...F.P(4.6, f + 4), 6.3],
        [0, 0, 1],
        RAW[1],
      );
      box(F, 8.7, 9, f, f + 0.3, 6.3, 8, RAW[2]);
      for (const x of [0.1, 0.25, 3.1, 3.25]) box(F, x, x + 0.03, f + 0.1, f + 0.13, 6.3, 7.3, '#6e4530');
    });
    // tin sheets, one above the other
    const TIN = [
      ['#6e5f49', '#66594a'],
      ['#6a6152', '#74654c'],
      ['#59656b', '#626b6e'],
      ['#5d686d', '#6b6254'],
    ];
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 2; i++) {
        const a = i * 4.7,
          o = 4.42 + ((k + i) % 2) * 0.02;
        box(F, a, a + 4.72, o, o + 0.04, k * 0.53 - 0.1, k * 0.53 + 0.46, TIN[k][i]);
        // ribs of the sheet
        for (const z of [0.05, 0.2, 0.35]) box(F, a, a + 4.7, o - 0.012, o, k * 0.53 + z, k * 0.53 + z + 0.05, '#4d4a44');
      }
    for (const x of [0.1, 3.1, 6.2, 9.2]) B.cyl(...F.P(x, 4.55), -0.3, 0.05, 2.7, '#8a7350', 5);
    for (let x = 1; x < 6; x += 1) {
      const sag = (v) => 1.15 + Math.sin(v * 2.1) * 0.12,
        v = (a, o, z) => [...F.P(a, o), z];
      both(
        v(x, 4.38, sag(x)),
        v(x + 1, 4.38, sag(x + 1)),
        v(x + 1, 4.4, 2.18),
        v(x, 4.4, 2.18),
        [-F.n[0], -F.n[1], 0],
        x % 2 ? '#2f5870' : '#2a5066',
      );
      both(v(x, 4.4, 2.18), v(x + 1, 4.4, 2.18), v(x + 1, 5, 2.3), v(x, 5, 2.3), [0, 0, 1], '#38647c');
    }
    // old board that leans on the fence
    both(
      [...F.P(6.6, 3.95), 0.05],
      [...F.P(8, 3.95), 0.05],
      [...F.P(8, 4.36), 1.15],
      [...F.P(6.6, 4.36), 1.15],
      [-F.n[0], -F.n[1], 0.3],
      '#a08d80',
    );
    solids.push([F.P(0, 4.4), F.P(9.4, 4.4)]);
    // red earth and the brick stack
    for (let x = 1; x < 12; x += 1.1) {
      const a = 2.7 + rnd() * 0.7,
        b = 2.7 + rnd() * 0.7;
      B.quad(
        [...F.P(x, a), 0.065],
        [...F.P(x + 1.1, b), 0.065],
        [...F.P(x + 1.1, 4.4), 0.065],
        [...F.P(x, 4.4), 0.065],
        [0, 0, 1],
        pick(['#9c7a5e', '#a5836a', '#947056']),
      );
    }
    for (let k = 0; k < 7; k++)
      for (let i = 0; i < 6 - Math.floor(k / 2); i++)
        box(
          F,
          9.9 + i * 0.25 + k * 0.06,
          10.13 + i * 0.25 + k * 0.06,
          3.65 + (k % 2) * 0.04,
          4.3,
          k * 0.12,
          k * 0.12 + 0.11,
          pick(['#9a5138', '#a65c42', '#8c4833']),
        );
    solids.push([F.P(9.9, 4), F.P(11.5, 4)]);
    // cement sacks and a pole across the lane
    for (let i = 0; i < 7; i++) {
      const x = 2.4 + (i % 3) * 0.75 + (i > 5 ? 0.4 : 0);
      box(
        F,
        x,
        x + 0.7,
        -4.6,
        -4.15,
        Math.floor(i / 3) * 0.17,
        Math.floor(i / 3) * 0.17 + 0.16,
        pick(['#b98a78', '#c9b8a4', '#a8705e']),
      );
    }
  }

  // flats: 7 floors, dark grey with white frames that change sides from floor to floor
  {
    const q = take(153, 157, N1, 0),
      GR = '#5d656c';
    if (q) {
      // the picture shows them about 6 m further along the lane and behind a yard
      const n = N1.n,
        u = N1.u;
      for (const c of q.p) {
        c[0] += u[0] * 6.8 + n[0] * 5.2;
        c[1] += u[1] * 6.8 + n[1] * 5.2;
      }
      const back = { bars: null, c: '#dfe0dd' };
      put(
        q,
        {
          floors: 7,
          fh: 3.05,
          c: GR,
          cap: '#e8e8e4',
          ww: 1.4,
          wh: 1.4,
          bay: 3.6,
          frame: '#c9cccd',
          fl: { 0: { blank: true } },
        },
        {
          [q.l]: { c: W, bay: 4.4 },
          [q.r]: { c: W, bay: 4.4 },
          [(q.f + 2) % 6]: back,
          [(q.f + 3) % 6]: { c: W },
          [(q.f + 4) % 6]: back,
        },
        (e, r, h, l) => {
          for (const w of [e, l, r]) stilt(w, 0.2, w.L - 0.2, 2.75, w === e ? '#e8e8e4' : W);
          for (let f = 1; f < 7; f++) {
            const z = f * 3.05,
              left = f % 2,
              a = left ? 0 : e.L * 0.36,
              b = left ? e.L * 0.64 : e.L;
            // white frame: slab below, slab above, one upright
            box(e, a, b, 0, 0.7, z - 0.15, z + 0.75, '#ecece8', true);
            box(e, a, b, 0, 0.7, z + 2.55, z + 2.9, '#ecece8', true);
            box(e, left ? a : b - 0.4, left ? a + 0.4 : b, 0, 0.7, z + 0.75, z + 2.55, '#ecece8');
            // grey strip with small windows in the white side walls
            for (const w of [l, r]) box(w, w.L * 0.42, w.L * 0.58, 0, 0.12, z, z + 3.05, GR);
          }
          marks(e, h.h, 3);
          marks(l, h.h, 5);
          roof(e, 7, h.h, { stair: '#e8e8e4', tanks: 2, at: 0.5 });
        },
      );
    }
    // white wall with a letter plate, grey gate with upright bars, yard
    const st = { h: 1.75, c: '#e6e4dd', cop: '#d2d0c8' };
    wall(N1, 4.6, 27.4, 32.4, st);
    box(N1, 30.4, 31.3, 4.47, 4.5, 0.9, 1.35, '#5f666b', true);
    gate(N1, 4.6, 32.7, 37.3, { h: 1.7, c: '#565d63', post: '#e6e4dd' });
    wall(N1, 4.6, 37.6, 39.4, { ...st, c: '#7d858b' });
    const side = frame(N1.P(27.4, 4.6), N1.P(27.4, 14));
    wall(side, 0, 0, side.L, st);
  }

  // cream house at the bend: round balconies, round wall with grooves
  {
    const T = '#d9c9a8',
      p = [UNDER.P(3, 12.2), UNDER.P(12, 12.2), UNDER.P(12, 6.2), UNDER.P(3, 6.2)],
      h = kit.house(
        p,
        {
          floors: 3,
          fh: 3.1,
          c: '#e3d9c6',
          cap: '#cbb998',
          ww: 1.4,
          wh: 1.4,
          bay: 3.8,
          ac: 0.12,
          bars: shade('#cbb998', 0.4),
          at: UNDER.P(7.5, 5.8),
        },
        { 0: { blank: true, bars: null } },
      );
    floor = rise(...UNDER.P(7.5, 5.8));
    kit.around.b.push([...p, 3]); // for walking and for the trees
    h.level(() => {
      const e = h.edge(2),
        w = h.edge(3);
      for (const z of [3.15, 6.25]) {
        round(e, e.L * 0.68, z, 1.35, T, '#efe6d2');
        round(w, w.L * 0.5, z, 1.5, T, '#efe6d2');
      }
      door(e, 1.8);
      pipe(w, 0.2, h.h);
      marks(e, h.h);
      marks(w, h.h, 3);
      roof(e, 6, h.h, { stair: '#e3d9c6', tanks: 1, at: 0.3 });
    });
    const st = { h: 1.9, c: '#cfc8b8', groove: '#f0ead8', step: 2.4 },
      line = [
        N1.P(39.6, 4.6),
        [137.6, 165.6],
        [136.9, 167.4],
        [137.4, 170],
        [138.7, 172.2],
        [140.6, 174],
        UNDER.P(4.5, 4.4),
        UNDER.P(8, 4.4),
      ];
    line.slice(1).forEach((b, i) => {
      const f = frame(line[i], b);
      wall(f, 0, -0.03, f.L + 0.03, st);
    });
    gate(UNDER, 4.4, 8.3, 11.4, {
      kind: 'plate',
      c: '#4a3a30',
      post: '#cfc8b8',
      h: 1.8,
    });
    for (const [x, y] of [
      [140, 165.5],
      [140.5, 169.5],
    ])
      bush(x, y, 1.2, 0.9, 26, 0.34);
  }

  // north lane: low house with blue tin, white house on open parking
  plain(140, 189, TOP, 5.7, '#e8e4da', '#5f83a8', 1, {
    roof: { tin: ['#4f79b0', 0.4, 9, 2.4], stair: null },
  });
  {
    const q = take(153, 201, TOP, 5.7);
    if (q)
      put(
        q,
        {
          floors: 3,
          fh: 3.2,
          c: W,
          ww: 1.7,
          wh: 1.5,
          bay: 3.4,
          frame: '#54585a',
          cap: '#b9bcbb',
          bars: [[2.8, 0.3, 0.2, '#b9bcbb']],
          fl: { 1: { glass: GLASS.slide } },
        },
        { [q.b]: { blank: true, bars: null } },
        (e, r, h) => {
          stilt(e, 0.4, e.L * 0.6, 2.7, W);
          door(e, e.L - 2);
          marks(e, h.h);
          roof(e, r.L, h.h, { tanks: 3, solar: 1 });
        },
      );
  }
  wall(TOP, 4.3, 30, 41, { h: 1.4, c: '#d8d3c6', cop: '#8f8a80' });
  gate(TOP, 4.3, 26.6, 29.7, { h: 1.5 });
  wall(TOP, 4.3, 24.6, 26.3, { h: 1.4, c: '#d8d3c6', cop: '#8f8a80' });
  wall(TOP, 4.3, 12, 16.5, { h: 1.3, c: '#c9ccca', cop: '#8b8f90' });

  // two bungalows in gardens
  plain(169, 179, UNDER, 7, '#efe3cc', '#9c5a3c', 2, {
    rail: IRON,
    roof: { at: 0.4 },
  });
  plain(180, 167, UNDER, 7, '#e6e6df', '#7f8b8f', 2, {
    rail: IRON,
    roof: { tanks: 2, solar: 1 },
  });
  const garden = { h: 1.4, c: '#cfc7b4', cop: '#a29a88', step: 3 };
  wall(UNDER, 4.4, 11.7, 26, garden);
  gate(UNDER, 4.4, 26.3, 29.6, { post: '#cfc7b4' });
  wall(UNDER, 4.4, 29.9, 38, garden);
  for (const s of [14, 17, 20.5, 23, 32, 35]) bush(...UNDER.P(s, 5.3), 0.8, 0.8, 20, 0.34);
  // any house of the map that is not in the list above
  for (const p of left)
    kit.house(p, {
      floors: p.floors || 2,
      fh: 3,
      c: CR,
      ww: 1.5,
      bay: 3.7,
      bars: shade(W, 0.4),
    });

  // ---- the green belt between the lane and the campus wall
  const around = (F, s, t, o, q) =>
    solids.push([F.P(s, o), F.P(t, o)], [F.P(t, o), F.P(t, q)], [F.P(t, q), F.P(s, q)], [F.P(s, q), F.P(s, o)]);
  // empty concrete hut
  {
    const F = frame([128.7, 121.2], [131.3, 123.5]),
      cap = '#9d9a92';
    kit.level([130, 122.4], () => {
      box(F, 0, 3.5, 0, -2.8, -0.4, 2.35, '#8f8c84');
      box(F, -0.15, 3.65, 0.15, -2.95, 2.35, 2.47, cap, true);
      box(F, 3.5, 5.6, -0.3, -2.6, -0.4, 1.8, '#77746c');
      box(F, 3.5, 5.75, -0.15, -2.75, 1.8, 1.9, cap, true);
      box(F, 0.3, 1.1, 0, 0.04, 0, 1.95, '#6b3a26');
      box(F, 1.9, 2.9, 0, 0.03, 0.9, 1.8, '#15171a');
      for (const x of [2.23, 2.56]) box(F, x, x + 0.03, 0.03, 0.06, 0.9, 1.8, '#5b5148');
      box(F, 0, 3.5, 0, 0.012, 0, 0.35, '#615e55');
      box(F, 1.2, 1.8, 0, 0.012, 1.2, 2.35, '#6b685f');
      box(F, 3, 3.4, 0, 0.012, 0.9, 2.35, '#6b685f');
    });
    around(F, 0, 5.6, 0, -2.8);
  }
  // low brick store and a heap of cut wood
  {
    const F = frame([129.5, 152.5], [132.6, 153.3]);
    kit.level([131, 152], () => {
      box(F, 0, 3.2, 0, -2.2, -0.4, 1.5, '#7b4334');
      for (let z = 0.15; z < 1.4; z += 0.2) box(F, 0, 3.2, 0, 0.01, z, z + 0.025, '#94705f');
      box(F, -0.2, 3.4, 0.2, -2.4, 1.5, 1.62, '#7f7a70', true);
      for (let i = 0; i < 16; i++) {
        const a = rnd() * 0.5;
        B.box(
          ...F.P(4.6 + rnd() * 0.6, -0.1 - (i % 6) * 0.3),
          0.05 + Math.floor(i / 6) * 0.17,
          [Math.cos(a), Math.sin(a)],
          1.8 + rnd(),
          0.16,
          0.16,
          pick(['#6b5238', '#57432f', '#7d6245']),
        );
      }
    });
    around(F, 0, 3.2, 0, -2.2);
  }
  // old rusty double pole
  {
    const F = frame([126.4, 165.6], [128.2, 166.6]),
      c = '#5a4334';
    for (const s of [0, F.L]) box(F, s - 0.09, s + 0.09, -0.09, 0.09, -0.4, 8.6, c);
    for (const z of [3, 5.6, 7, 8.3]) box(F, -0.5, F.L + 0.5, -0.05, 0.05, z, z + 0.12, c, true);
    for (const s of [-0.3, F.L / 2, F.L + 0.3]) B.cyl(...F.P(s, 0), 8.42, 0.06, 0.28, '#b9b2a4', 6);
    solids.push([F.P(0), F.P(F.L)]);
  }
  // blue board at the bend
  {
    const F = frame([128.6, 174.4], [127.4, 171]),
      m = F.L / 2;
    for (const s of [m - 0.85, m + 0.85]) box(F, s - 0.03, s + 0.03, 0.03, 0.09, -0.2, 1.75, '#5e6467');
    box(F, m - 0.95, m + 0.95, 0.02, 0.05, 0.85, 1.75, '#d9d9d5', true);
    box(F, m - 0.92, m + 0.92, 0, 0.02, 0.88, 1.72, '#1f5a9c', true);
    box(F, m - 0.75, m + 0.75, -0.01, 0, 1.4, 1.52, '#e8e8e2');
  }
  // undergrowth and rubble on the campus side of the lanes
  const DRY = ['#7c7a42', '#8f8450', '#5f6d35', '#8a6a3c'];
  for (let i = 0; i < 30; i++) {
    const [x, y] = A.P(3 + rnd() * 52, -5.7 - rnd() * 12);
    if (hyp(x - 131, y - 123) > 6) bush(x, y, 0.1, 0.5 + rnd() * 0.6, 9, 0.24, rnd() < 0.4 ? DRY : GREEN);
  }
  for (let i = 0; i < 16; i++) {
    const [x, y] = N1.P(4 + rnd() * 36, -5.7 - rnd() * 7);
    if (hyp(x - 132, y - 152) > 6) bush(x, y, 0.1, 0.5 + rnd() * 0.5, 9, 0.24, rnd() < 0.6 ? DRY : GREEN);
  }
  for (let i = 0; i < 12; i++) {
    const [x, y] = A.P(rnd() * 55, -4.2 - rnd() * 3),
      a = rnd() * 3;
    B.box(
      x,
      y,
      -0.05,
      [Math.cos(a), Math.sin(a)],
      0.15 + rnd() * 0.3,
      0.15 + rnd() * 0.15,
      0.08 + rnd() * 0.07,
      pick(['#a39d90', '#948e83', '#9c7a62']),
    );
  }

  // ---- worn edges of the lanes
  edgeOf(A, 1, 6, 53);
  edgeOf(A, -1, 0, 53, 2);
  edgeOf(BEND, 1, 1, 8);
  edgeOf(SOUTH, 1, 4, 65);
  edgeOf(N1, -1, 3, 41, 2, 1.3);
  edgeOf(N1, 1, 18, 41, 1, 1.1);
  edgeOf(S2, 1, 5, 36);
  edgeOf(N2, 1, 2, 34);
  edgeOf(UNDER, 1, 2, 40);
  edgeOf(TOP, 1, 4, 41);
}
