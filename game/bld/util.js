// Service room: a low shed
// SEEN: grey corrugated sheet roof, sheets above the wall, brick at the north end of the road side, then white with dark windows (Google Maps photo from the Mechanical roof, Jan 2023); the same light roof is there in Google Earth, 14 Nov 2026.
// GUESS: the way the roof falls, the door, the other three sides.
import { C, GLASS } from '../build.js';
const TIN = '#b3b5b1';
export default {
  id: 'util',
  name: 'Service room',
  sure: true,
  p: [
    [45.5, -81.2],
    [51.7, -81.9],
    [53.3, -67.3],
    [47.1, -66.6],
  ],
  o: { floors: 1, fh: 3.6, c: '#e6e3d8', cap: TIN, blank: true, ownRoof: true },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, p, h: H } = kit,
    E = H + 0.9,
    put = (e, s, t, h, k, d, c, bt = B) =>
      bt.quad([...e.P(s, d), h], [...e.P(t, d), h], [...e.P(t, d), k], [...e.P(s, d), k], [...e.n, 0], c);
  // side to the road (wall 3, north end first): brick, then pairs of windows
  const w = kit.edge(3);
  put(w, 0.05, 5.2, 0, H, 0.04, '#93664f');
  for (let r = 0.3; r < H; r += 0.3) put(w, 0.05, 5.2, r - 0.025, r + 0.025, 0.07, '#a58a78');
  G.kind = GLASS.slide;
  for (const s of [6.2, 7.7, 9.8, 11.3]) put(w, s, s + 1.3, 1.2, 2.7, 0.05, C.frame, G);
  G.kind = 0;
  put(kit.edge(2), 2.2, 3.4, 0, 2.2, 0.05, '#4a5560');
  // folds of the sheets above the wall, on the two sides people see
  for (const i of [3, 0]) {
    const e = kit.edge(i);
    for (let s = 0.2; s < e.L - 0.2; s += 0.5) put(e, s, s + 0.22, H, E, 0.04, '#a6a9a5');
  }
  // sheet roof, folded like the real one: a light and a dark side for each fold. It falls 0.4 m to the north
  const N = 16,
    o = 0.3,
    mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    pt = (q, i, k) => {
      const t = (i / N) * (1 + (2 * o) / 6.2) - o / 6.2,
        a = mix(p[0], p[1], t),
        b = mix(p[3], p[2], t),
        s = k ? 1.02 : -0.02;
      return [...mix(a, b, s), E + (k ? 0.08 : 0.48) + (i % 2 ? 0.09 : 0)];
    };
  for (let i = 0; i < N; i++)
    B.quad(pt(0, i, 0), pt(0, i + 1, 0), pt(0, i + 1, 1), pt(0, i, 1), [0, 0, 1], i % 2 ? '#a5a8a5' : '#c3c5c1');
  // the wedge between the top of the wall and the roof
  for (const [a, b, x, y] of [
    [p[0], p[1], 0.5, 0.5],
    [p[1], p[2], 0.5, 0.08],
    [p[3], p[0], 0.08, 0.5],
  ]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0];
    B.quad([...a, E - 0.01], [...b, E - 0.01], [...b, E + y], [...a, E + x], n, TIN);
  }
}
