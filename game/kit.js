// What a file in bld/ gets to add its own details to a building. Heights are metres above the ground.
//  B, G        Batch of paint and Batch of glass. G.kind says how the glass is drawn (see GLASS in build.js), G.lamp is glass that is lit at night
//  p, h        the map shape, and the height of the roof
//  edge(i)     wall i: {a,b,L,u,n,P(s,o)}. s = metres along the wall from its left end seen from outside, o = metres in front of it
//  hang(i,f,h,d,mesh)  puts a sign on wall i at part f (0-1) of its length
//  words(w,h,ink,...lines)  letters without a board; board(w,h,bg,ink,text)  a painted board
//  porch(i,f,w,d,h,color)   roof on two posts with steps and a dark door
//  add(mesh), mats, scene   for anything else. Every extra mesh is one more draw call, so use B and G where you can
import { C, edge, hang, sign } from './build.js';
export function makeKit(b, S, scene, mats) {
  const p = b.p,
    B = S.B,
    add = (m) => {
      scene.add(m);
      return m;
    },
    wallOf = (i) => {
      const [a, e] = edge(p, i),
        L = Math.hypot(e[0] - a[0], e[1] - a[1]),
        u = [(e[0] - a[0]) / L, (e[1] - a[1]) / L],
        n = [u[1], -u[0]];
      return { a, b: e, L, u, n, P: (s, o = 0) => [a[0] + u[0] * s + n[0] * o, a[1] + u[1] * s + n[1] * o] };
    };
  return {
    b,
    p,
    B,
    G: S.G,
    h: b.h,
    up: b.base || b.lift || 0,
    C,
    scene,
    mats,
    add,
    edge: wallOf,
    hang: (i, f, h, d, m) => {
      const [a, e] = edge(p, i);
      return add(hang(m, a, e, f, h, d));
    },
    words: (w, h, ink, ...lines) => sign('', w, h, { clear: true, ink, lines }),
    board: (w, h, bg, ink, text) => sign('', w, h, { bg, ink, lines: [text] }),
    porch(i, f, w, d, h, color) {
      const { L, u, P: Q } = wallOf(i),
        P = (s, o) => Q(L * f + s, o);
      B.box(...P(0, d / 2), h, u, w, d, 0.7, color, true);
      for (const s of [-w / 2 + 0.4, w / 2 - 0.4]) B.box(...P(s, d - 0.4), 0, u, 0.5, 0.5, h, C.cream);
      for (let k = 0; k < 3; k++) B.box(...P(0, d / 2 + 0.4 - k * 0.35), k * 0.15, u, w, d - k * 0.35, 0.15, '#a8a294');
      B.box(...P(0, 0.1), 0.45, u, w * 0.55, 0.3, 2.6, '#2b3a44');
      for (let k = 0; k <= 4; k++) B.box(...P(-w * 0.275 + (w * 0.55 * k) / 4, 0.27), 0.45, u, 0.08, 0.08, 2.6, C.frame);
    },
  };
}
