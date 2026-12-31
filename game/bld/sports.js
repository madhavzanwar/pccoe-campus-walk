// Central sports complex
// SEEN, roof (Google Earth, Nov 2026): long sheet roof across the whole hall, ten light parts with nine narrow grey strips between them.
// SEEN, inside (campus videos, see docs/FACTS.md): shallow barrel roof, a ledge at about 4 m, above it a row of small windows and brown louvres, larger windows below.
// SEEN (campus knowledge of a contributor, 31 December 2026): the hall stands above an open parking on the level of the ground, without a ramp.
// SEEN (campus video stills, 31 December 2026): dark turquoise pillars and roof edge, two-part windows just above the platform, grey frame round the brown louvres.
// GUESS: height of the arch, rain pipes, the end wall towards the trees, height of the parking and its posts.
// Floor, vehicles and lamps of the parking: ../parking.js
import * as THREE from 'three';
import { C, GLASS, ccw } from '../build.js';
import { deck } from './sports_deck.js';
import { ends, many } from './parts.js';
const W = '#f2f2ee';
// GUESS: height of the hall floor above the parking floor
export const UP = 2.65;
const TEAL = '#1f7582';
// GUESS: posts at the edge of the parking. s = metres along the wall towards the Academic Building, d = metres into the building
const LONG = 35.963,
  DEEP = 20.8;
export const POSTS = [0.3, LONG - 0.3].flatMap((s) => [0.3, 7, 14, DEEP - 0.3].map((d) => [s, d]));
for (let k = 1; k < 8; k++) for (const d of [0.3, DEEP - 0.3]) POSTS.push([(LONG * k) / 8, d]);
export default {
  id: 'sports',
  name: 'Central sports complex',
  sure: true,
  lift: UP,
  open: true, // nothing is hidden behind it at eye height (cull.js)
  noPlinth: [0, 1, 2, 3],
  p: [
    [61.85, 45.18],
    [97.45, 40.08],
    [100.35, 60.78],
    [64.75, 65.78],
  ],
  // margin 0 and a bay of 4.4 give 8 bays on the long walls, the same as the blue pillars and the parking (parking.js)
  o: {
    floors: 2,
    fh: 4.6,
    c: W,
    cap: W,
    pil: many(8, TEAL, 0.6, 0.4),
    margin: 0,
    bay: 4.4,
    ww: 2.8,
    wh: 2,
    sill: 0.75,
    glass: GLASS.slide,
    ac: 0,
    roof: C.bright,
    ownRoof: true,
    fl: { 1: { ww: 1.5, wh: 1.1, sill: 2.4, ac: 0, bars: [[-0.12, 0.24, 0.3, W]] } },
  },
  per: {
    1: { pil: [...ends(TEAL, 0.8), ...many(5, TEAL, 0.6, 0.4)], bay: 4.1 },
    3: {
      pil: ends(TEAL, 0.8),
      blank: true,
      margin: 0.8,
      ww: 3,
    },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, h: H } = kit;
  kit.hang(3, 0.5, UP + 9.9, 0.5, kit.board(15, 1.3, '#1f7582', '#fff', 'PCET CENTRAL SPORTS COMPLEX'));
  storey(kit);
  deck(kit, UP);
  // front to the main road: two wide windows, upright brown louvres in a grey frame above the door
  {
    const f = kit.edge(3),
      m = f.L / 2,
      low = UP + 4.5,
      high = H - 1.9,
      face = (b, s, t, o, h, k, c) =>
        b.quad([...f.P(s, o), h], [...f.P(t, o), h], [...f.P(t, o), k], [...f.P(s, o), k], [...f.n, 0], c);
    G.kind = GLASS.slide;
    for (const s of [4.6, f.L - 4.6]) face(G, s - 1.5, s + 1.5, 0.05, UP + 0.75, UP + 2.75, C.frame);
    G.kind = 0;
    face(B, m - 6.2, m + 6.2, 0.06, low, high, '#3a2f29');
    for (let s = m - 6; s < m + 6.1; s += 0.3) B.box(...f.P(s, 0.16), low, f.u, 0.13, 0.16, high - low, '#6b5346');
    for (const [s, h, l, t] of [
      [m, UP + 4.05, 13.2, 0.5],
      [m, H - 2.3, 13.2, 0.5],
      [m - 6.35, UP + 4.05, 0.5, H - UP - 5.85],
      [m + 6.35, UP + 4.05, 0.5, H - UP - 5.85],
    ])
      B.box(...f.P(s, 0.3), h, f.u, l, 0.6, t, '#b9bec2', true);
  }
  // brown louvres on both sides of the small upper windows, rain pipes beside the pillars
  for (const i of [0, 2]) {
    const e = kit.edge(i),
      b = e.L / 8,
      Q = (s, t, h, k) =>
        G.quad([...e.P(s, 0.04), h], [...e.P(t, 0.04), h], [...e.P(t, 0.04), k], [...e.P(s, 0.04), k], [...e.n, 0], '#7a5a45');
    G.kind = GLASS.louvre;
    for (let k = 0; k < 8; k++)
      for (const s of [-1.4, 1.4]) Q(b * (k + 0.5) + s - 0.5, b * (k + 0.5) + s + 0.5, UP + 7, UP + 8.1);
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
// The open storey: ceiling, beam and posts. Platform, railing and canopy: sports_deck.js
function storey({ B, p, edge }) {
  B.flat(ccw(p), UP, '#e8e5da', [], true);
  for (let i = 0; i < 4; i++) {
    const { L, u, P } = edge(i);
    B.box(...P(L / 2, 0), UP - 0.4, u, L + 0.24, 0.3, 0.5, W, true);
  }
  const f = edge(0);
  for (const [s, d] of POSTS) B.box(...f.P(s, -d), 0, f.u, 0.45, 0.45, UP - 0.35, '#e2dfd4');
}
