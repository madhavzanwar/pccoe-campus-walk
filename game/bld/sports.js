// Central sports complex
// SEEN, roof (Google Earth, Nov 2026): long sheet roof across the whole hall, ten light parts with nine narrow grey strips between them.
// SEEN, inside (campus videos, see docs/FACTS.md): shallow barrel roof, a ledge at about 4 m, above it a row of small windows and brown louvres, larger windows below.
// SEEN (campus knowledge of a contributor, 31 December 2026): the hall stands above an open parking on the level of the ground, without a ramp.
// GUESS: height of the arch, rain pipes, the end wall towards the trees, height of the parking, its posts, the outside stairs to the hall door.
// Floor, vehicles and lamps of the parking: ../parking.js
import * as THREE from 'three';
import { C, GLASS, ccw } from '../build.js';
import { ends, many } from './parts.js';
const W = '#f2f2ee';
// GUESS: height of the hall floor above the parking floor
export const UP = 3.2;
// GUESS: posts at the edge of the parking. s = metres along the wall towards the Academic Building, d = metres into the building
const LONG = 35.963,
  DEEP = 20.8;
export const POSTS = [0.3, LONG - 0.3].flatMap((s) => [0.3, 7, 14, DEEP - 0.3].map((d) => [s, d]));
for (let k = 1; k < 8; k++) for (const d of [0.3, DEEP - 0.3]) POSTS.push([(LONG * k) / 8, d]);
// GUESS: outside stairs along the west wall: foot, top step and end of the landing in metres along that wall, o0 to o1 in front of it
const STEPS = 20;
export const STAIR = { foot: 2.85, top: 8.55, end: 12.35, o0: 0.1, o1: 2.1 };
export function stairAt(s, o) {
  const { foot, top, end, o0, o1 } = STAIR;
  if (o < o0 || o > o1 || s < foot || s > end) return 0;
  return s >= top ? UP : (UP / STEPS) * (1 + Math.floor(((s - foot) / (top - foot)) * (STEPS - 1)));
}
export default {
  id: 'sports',
  name: 'Central sports complex',
  sure: true,
  lift: UP,
  open: true, // nothing is hidden behind it at eye height (cull.js)
  noPlinth: [0, 1, 2, 3],
  p: [
    [61.5, 42.7],
    [97.1, 37.6],
    [100, 58.3],
    [64.4, 63.3],
  ],
  // margin 0 and a bay of 4.4 give 8 bays on the long walls, the same as the blue pillars and the parking (parking.js)
  o: {
    floors: 2,
    fh: 4.6,
    c: W,
    cap: W,
    pil: many(8, C.blue, 0.6, 0.4),
    margin: 0,
    bay: 4.4,
    ww: 2.8,
    wh: 1.6,
    sill: 2.2,
    glass: GLASS.slide,
    ac: 0,
    roof: C.bright,
    ownRoof: true,
    fl: { 1: { ww: 1.5, wh: 1.1, sill: 2.4, ac: 0, bars: [[-0.12, 0.24, 0.3, W]] } },
  },
  per: {
    1: { pil: [...ends(C.blue, 0.8), ...many(5, C.blue, 0.6, 0.4)], bay: 4.1 },
    3: {
      pil: ends(C.blue, 0.8),
      fl: {},
      margin: 0.8,
      ww: 3,
      towers: [{ at: 0.5, w: 12, c: '#5b4a3e', up: -2.2, d: 0.35, from: 4, y0: 4.4, louvre: true }],
    },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, h: H } = kit;
  kit.hang(3, 0.5, UP + 9.9, 0.5, kit.board(15, 1.3, '#146c74', '#fff', 'PCET CENTRAL SPORTS COMPLEX'));
  storey(kit);
  // brown louvres on both sides of the small upper windows, rain pipes beside the pillars
  for (const i of [0, 2]) {
    const e = kit.edge(i),
      b = e.L / 8,
      Q = (s, t, h, k) =>
        G.quad([...e.P(s, 0.04), h], [...e.P(t, 0.04), h], [...e.P(t, 0.04), k], [...e.P(s, 0.04), k], [...e.n, 0], '#7a5a45');
    G.kind = GLASS.louvre;
    for (let k = 0; k < 8; k++) for (const s of [-1.4, 1.4]) Q(b * (k + 0.5) + s - 0.5, b * (k + 0.5) + s + 0.5, UP + 7, UP + 8.1);
    G.kind = 0;
    for (let k = 1; k < 8; k += 2) B.box(...e.P(b * k + 0.42, 0.1), UP + 4.8, e.u, 0.12, 0.12, H - UP - 4.4, '#d9d9d4');
  }
  // shallow arched sheet roof on top of the low wall, with an edge that sticks out
  const e = kit.edge(0),
    D = 20.85,
    O = 0.55,
    N = 12,
    R = 3.5,
    Z = H + 0.9,
    arc = (t) => Z + R * (1 - t * t),
    P = (s, t, h = arc(t)) => [...e.P(s, -D / 2 - t * (D / 2 + O)), h],
    strips = [];
  {
    const w = (e.L + 2 * O) / (10 + 9 * 0.36);
    let s = -O;
    for (let k = 0; k < 19; k++) {
      const l = k % 2 ? w * 0.36 : w;
      strips.push([s, s + l, k % 2 ? '#8d9296' : '#f4f3ee']);
      s += l;
    }
  }
  for (let k = 0; k < N; k++) {
    const a = -1 + (2 * k) / N,
      b = -1 + (2 * (k + 1)) / N,
      m = (a + b) / 2,
      g = (2 * R * m) / (D / 2 + O),
      n = [-e.n[0] * g, -e.n[1] * g, 1];
    for (const [s, t, c] of strips) B.quad(P(s, a), P(t, a), P(t, b), P(s, b), n, c);
    for (const [s, x, k] of [
      [-O, 0, -1],
      [e.L + O, e.L, 1],
    ]) {
      const u = [e.u[0] * k, e.u[1] * k, 0],
        q = (s, t, d) => P(s, t, arc(t) - d);
      B.quad(q(s, a, 0.22), q(s, b, 0.22), P(s, b), P(s, a), u, '#c9cbc9');
      B.quad(q(s, a, 0.22), q(s, b, 0.22), q(x, b, 0.22), q(x, a, 0.22), [0, 0, -1], '#b5b6b2');
      B.quad(P(x - k * 0.02, a, H), P(x - k * 0.02, b, H), q(x - k * 0.02, b, 0.1), q(x - k * 0.02, a, 0.1), u, W);
    }
  }
  for (const t of [-1, 1])
    B.box(...e.P(e.L / 2, -D / 2 - t * (D / 2 + O - 0.1)), Z - 0.2, e.u, e.L + 2 * O, 0.24, 0.22, '#a7acae', true);
  // three players on the gable
  {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 256;
    const g = c.getContext('2d');
    g.strokeStyle = g.fillStyle = '#8d9599';
    g.lineCap = 'round';
    [
      [130, 1],
      [384, -1],
      [640, 1],
    ].forEach(([x, s], i) => {
      const L = (w, ...p) => {
        g.lineWidth = w;
        g.beginPath();
        p.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](x + q[0] * s, q[1]));
        g.stroke();
      };
      g.beginPath();
      g.arc(x + 8 * s, 52, 17, 0, 7);
      g.fill();
      L(30, [4, 86], [-6, 138]);
      L(17, [-6, 140], [-40, 182], [-34, 236]);
      L(17, [-4, 140], [34, 176], [62, 228]);
      L(13, [6, 84], [44, 68], [72, 34]);
      L(13, [2, 88], [-34, 104], [-52, 80]);
      L(6, [72, 34], [92, 8]);
      g.beginPath();
      g.ellipse(x + 100 * s, -2 + i * 3, 20, 26, 0.5 * s, 0, 7);
      g.lineWidth = 5;
      g.stroke();
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    kit.hang(
      3,
      0.5,
      UP + 11.75,
      0.12,
      new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, 2.47),
        new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3 }),
      ),
    );
  }
}
// The open storey: ceiling, beam and posts. Then the outside stairs, the landing at the hall door and the roof above it.
function storey({ B, p, edge }) {
  B.flat(ccw(p), UP, '#e8e5da', [], true);
  for (let i = 0; i < 4; i++) {
    const { L, u, P } = edge(i);
    B.box(...P(L / 2, 0), UP - 0.55, u, L + 0.24, 0.3, 0.65, C.blue, true);
  }
  const f = edge(0);
  for (const [s, d] of POSTS) B.box(...f.P(s, -d), 0, f.u, 0.45, 0.45, UP - 0.5, C.blue);
  const { u, n, P } = edge(3),
    { foot, top, end, o0, o1 } = STAIR,
    mid = (o0 + o1) / 2,
    run = (top - foot) / (STEPS - 1),
    rise = UP / STEPS;
  for (let k = 0; k < STEPS - 1; k++) B.box(...P(foot + run * (k + 0.5), mid), 0, u, run, o1 - o0, rise * (k + 1), k % 2 ? '#aaa49a' : '#b3ada2');
  B.box(...P((top + end) / 2, mid), 0, u, end - top, o1 - o0, UP, '#b3ada2');
  // side wall of the stairs and the landing
  for (const [o, k] of [
    [o1, 1],
    [o1 - 0.1, -1],
  ])
    B.quad(
      [...P(foot, o), rise],
      [...P(top, o), UP],
      [...P(top, o), UP + 0.95],
      [...P(foot, o), rise + 0.95],
      [n[0] * k, n[1] * k, 0],
      W,
    );
  B.quad([...P(foot, o1), rise + 0.95], [...P(top, o1), UP + 0.95], [...P(top, o1 - 0.1), UP + 0.95], [...P(foot, o1 - 0.1), rise + 0.95], [0, 0, 1], '#a9d3e8');
  B.box(...P((top + end) / 2, o1 - 0.05), UP, u, end - top, 0.1, 0.95, W);
  B.box(...P(end - 0.05, mid), UP, u, 0.1, o1 - o0, 0.95, W);
  B.box(...P((top + end) / 2, 1.2), UP + 3.1, u, end - top + 0.6, 2.4, 0.35, '#3fa3dc', true);
  for (const s of [top + 0.15, end - 0.15]) B.box(...P(s, o1 - 0.12), UP, u, 0.2, 0.2, 3.1, W);
}
