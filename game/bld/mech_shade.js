// Behind Mechanical and Civil: shaded passage along the building. See mech_back.js.
// SEEN in the photo named in mech_back.js: low roof of rusty sheets below the first windows, dark green net under it, an air conditioner on the wall.
// GUESS: all metres, the places of the openings, the floor, the pipes and the tube lights.
import { rnd } from '../build.js';

const DEEP = 2.3, // line of the posts and the net, metres in front of the wall
  EAVE = 2.45,
  DOORS = [12, 30, 48], // middle of each opening in the net
  HALF = 0.9,
  RUST = ['#8a5a3c', '#7b4f36', '#956846', '#86694f', '#8f8475', '#6f4a35'],
  NET = ['#17382a', '#1a4030', '#143226'],
  STEEL = '#59605f',
  PIPE = '#c9c5b8';
// height of the roof at o metres in front of the wall
const roof = (o) => 3.35 - (0.6 * o) / EAVE;

export function shade({ L, u, n, P, ground, block, B, G }) {
  const from = 1,
    to = L - 1,
    at = (s, o, h) => [...P(s, o), h],
    X = (s, t, o, d, h, k, c) => B.box(...P((s + t) / 2, o), h, u, t - s, d, k - h, c, true),
    front = [...n, 0],
    behind = [-n[0], -n[1], 0],
    up = [n[0] * 0.24, n[1] * 0.24, 0.97];

  // concrete floor: slabs of 1.5 m with a dark joint between them
  for (let s = from; s < to - 0.05; s += 1.5) {
    const t = Math.min(s + 1.5, to),
      top = (q, o) => at(q, o, ground(q, o) + 0.05),
      c = ['#8d897f', '#87837a', '#928d82'][Math.floor(rnd() * 3)];
    B.quad(top(s, 0.02), top(t - 0.03, 0.02), top(t - 0.03, EAVE), top(s, EAVE), [0, 0, 1], c);
    B.quad(top(t - 0.03, 0.02), top(t, 0.02), top(t, EAVE), top(t - 0.03, EAVE), [0, 0, 1], '#45423d');
    B.quad(at(s, EAVE, ground(s, EAVE) - 0.1), at(t, EAVE, ground(t, EAVE) - 0.1), top(t, EAVE), top(s, EAVE), front, '#716d64');
  }

  // roof: corrugated sheets of about 0.9 m, four waves each, no two at quite the same height
  const sheets = Math.round((to - from) / 0.9),
    w = (to - from) / sheets;
  for (let i = 0; i < sheets; i++) {
    const s = from + i * w,
      lift = rnd() * 0.02,
      end = EAVE + 0.04 + rnd() * 0.07,
      c = RUST[Math.floor(rnd() * RUST.length)];
    for (let j = 0; j < 8; j++) {
      const a = s + (j * w) / 8,
        b = a + w / 8,
        p = lift + (j % 2) * 0.045,
        q = lift + ((j + 1) % 2) * 0.045,
        side = j % 2 ? 0.35 : -0.35;
      B.quad(
        at(a, 0.02, roof(0) + p),
        at(b, 0.02, roof(0) + q),
        at(b, end, roof(end) + q),
        at(a, end, roof(end) + p),
        [up[0] + u[0] * side, up[1] + u[1] * side, 0.9],
        c,
      );
    }
    B.quad(
      at(s, 0.02, roof(0) - 0.005),
      at(s + w, 0.02, roof(0) - 0.005),
      at(s + w, end, roof(end) - 0.005),
      at(s, end, roof(end) - 0.005),
      [-up[0], -up[1], -0.97],
      '#4d3a2e',
    );
  }
  X(from, to, EAVE, 0.05, roof(EAVE) - 0.12, roof(EAVE) - 0.01, '#5b3a28');
  X(from, to, 0.05, 0.08, roof(0) + 0.03, roof(0) + 0.13, '#7d776b');

  // posts every 3 m, each with a rafter to the wall, and two more posts at each opening
  const post = (s, r) => X(s - r, s + r, DEEP, r * 2, ground(s, DEEP) - 0.15, roof(DEEP) - 0.02, STEEL),
    posts = [from + 0.05];
  for (let s = 4.5; s < to - 1; s += 3) posts.push(s);
  posts.push(to - 0.05);
  for (const s of posts) {
    post(s, 0.035);
    for (const side of [-1, 1]) {
      const q = s + side * 0.025;
      B.quad(
        at(q, 0.02, roof(0) - 0.1),
        at(q, DEEP, roof(DEEP) - 0.1),
        at(q, DEEP, roof(DEEP) - 0.01),
        at(q, 0.02, roof(0) - 0.01),
        [u[0] * side, u[1] * side, 0],
        STEEL,
      );
    }
  }
  for (const d of DOORS) for (const s of [d - HALF, d + HALF]) post(s, 0.025);

  // net between two posts: hangs a little at the top, bulges with the wind, some cells are torn
  const net = (s, t) => {
    const cols = Math.max(1, Math.round((t - s) / 0.75)),
      rows = 3,
      belly = (rnd() - 0.35) * 0.16,
      c = NET[Math.floor(rnd() * NET.length)],
      V = (i, j) => {
        const f = i / cols,
          wave = Math.sin(f * Math.PI),
          q = s + (t - s) * f,
          g = ground(q, DEEP),
          low = g + 0.15 + (i % 2) * 0.05,
          high = Math.min(g + 2.6, roof(DEEP) - 0.04) - 0.09 * wave;
        return at(q, DEEP + belly * wave * Math.sin((j / rows) * Math.PI), low + ((high - low) * j) / rows);
      };
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const [a, b, d, e] = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)],
          mix = (p, q, f) => p.map((x, m) => x + (q[m] - x) * f),
          // a tear: the cell keeps two pieces with a slit between them
          parts =
            rnd() < 0.07
              ? [
                  [a, b, mix(b, d, 0.55), mix(a, e, 0.3)],
                  [mix(a, e, 0.45), mix(b, d, 0.6), d, e],
                ]
              : [[a, b, d, e]];
        for (const p of parts) for (const m of [front, behind]) B.quad(...p, m, c);
      }
  };
  // lines that stop people, open at the three openings
  let s0 = from;
  for (const d of [...DOORS, null]) {
    const s1 = d === null ? to : d - HALF,
      stops = [s0, ...posts.filter((s) => s > s0 + 0.1 && s < s1 - 0.1), s1];
    for (let i = 1; i < stops.length; i++) net(stops[i - 1], stops[i]);
    block(P(s0, DEEP), P(s1, DEEP));
    s0 = d + HALF;
  }

  // drain pipes: on the piers between the openings of the workshop, and between the windows above
  for (const s of [5.1, 17.1, 29.1, 41.1]) {
    const g = ground(s, 0.12);
    B.cyl(...P(s, 0.12), g, 0.055, 18.6 - g, PIPE, 6, 0.055, false);
    for (const h of [2.2, 5, 8.8, 12.6, 16.4]) X(s - 0.09, s + 0.09, 0.09, 0.18, h, h + 0.05, '#8b887e');
  }

  // air conditioners below the windows of the first floor, with a thin pipe down to the roof
  for (const s of [6.7, 19.1, 23.2, 35.6, 43.9, 52.1]) {
    const h = 3.88;
    X(s - 0.42, s + 0.42, 0.3, 0.34, h, h + 0.58, '#d6d5cd');
    B.quad(
      at(s - 0.34, 0.475, h + 0.07),
      at(s + 0.16, 0.475, h + 0.07),
      at(s + 0.16, 0.475, h + 0.51),
      at(s - 0.34, 0.475, h + 0.51),
      front,
      '#4a4d4c',
    );
    for (const q of [s - 0.3, s + 0.3]) X(q - 0.02, q + 0.02, 0.25, 0.46, h - 0.05, h, STEEL);
    X(s + 0.3, s + 0.33, 0.06, 0.03, roof(0), h, '#e4e2da');
  }

  // tube lights under the roof, one in every second field
  for (let s = 3; s < to - 1; s += 6) {
    const o = 1.15,
      h = roof(o) - 0.2;
    X(s - 0.62, s + 0.62, o, 0.05, h + 0.06, h + 0.11, '#d9dad4');
    for (const [d, m] of [
      [0.02, front],
      [-0.02, behind],
    ])
      G.lamp.quad(
        at(s - 0.6, o + d, h),
        at(s + 0.6, o + d, h),
        at(s + 0.6, o + d, h + 0.06),
        at(s - 0.6, o + d, h + 0.06),
        m,
        '#e8ebe6',
      );
  }
}
