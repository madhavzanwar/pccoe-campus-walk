// Station road from Gate 1 to the west, the campus side of the road. The shop lane beside the college is in another file.
// SEEN (Street View, Mar 2026, from Gate 1 to the second lane): small tea shop between a grey room and a blue tin shed, low white yard wall, white and gold gate, bank with ATM and a long red-orange board,
//  brown timber food court on two levels behind two big trees (Cafe Shiv Kailash, CSK) with a white fence, green chairs and a blue menu board, black cabin with bricks beside it, no-parking sign,
//  bollards, lane with a 30 sign and a triangle sign, stained white wall with a red cap, block pavers, stone benches, red cycle strip, bronze lamps, tarpaulin roof.
// SEEN (Google Earth, 14 Nov 2026): rows of small houses with brown terraces, the long grey roof along the road further west.
// GUESS: everything west of the second lane at the height of the eye, floors and colours there. Distances to the road are smaller than the real ones: the open map puts the road too near.
import { Batch } from '../build.js';
import { line } from '../street.js';
export const AREA = [
  [-112, -104],
  [-135, -86],
  [-172, -48],
  [-232, 20],
  [-262, 60],
  [-250, 74],
  [-236, 56],
  [-212, 50],
  [-205, 30],
  [-156, 8],
  [-156, -6],
  [-172, -36],
  [-150, -62],
  [-120, -85],
];
// middle of the road, from west to east: left to right for a person who looks at the houses
const R = line([
  [-278.4, 79.6],
  [-249.6, 42.3],
  [-228.8, 17.6],
  [-195.7, -23.5],
  [-183.6, -38.1],
  [-172.6, -51.3],
  [-153.5, -71.8],
  [-148.9, -76.4],
  [-135, -89],
  [-114, -105.7],
  [-99.9, -118.2],
]);
const WHITE = '#dedbd2',
  CAP = '#a8483a',
  RED = '#8c3f42',
  STEEL = '#c4c8c8',
  DARK = '#1d1f21',
  WOOD = '#6e4a30',
  BRONZE = '#6f5636',
  BRICK = '#9a4f38',
  BROWN = '#8a5f4c',
  GREY = '#a29d93';

export function build(kit) {
  const { B, G, GLASS, solids, rnd, sign, scene, mats } = kit,
    pave = new Batch(),
    pick = (l) => l[(rnd() * l.length) | 0];
  // s metres from Gate 1 to the west, o metres from the middle of the road towards the houses
  const P = (s, o) => R.at(R.len - s, -o);
  // a place with its own straight axes: x to the right for the reader, z towards the road
  const spot = (s, o) => {
    const u = R.u(R.len - s),
      n = [u[1], -u[0]],
      m = P(s, o);
    return frame(m, u, n);
  };
  const frame = (m, u, n) => {
    const at = (x, z) => [m[0] + u[0] * x + n[0] * z, m[1] + u[1] * x + n[1] * z];
    return {
      m,
      u,
      n,
      at,
      box: (x, z, h, w, d, t, c, under = true) => B.box(...at(x, z), h, u, w, d, t, c, under),
      face: (x0, x1, h, k, z, c, b = B) =>
        b.quad([...at(x0, z), h], [...at(x1, z), h], [...at(x1, z), k], [...at(x0, z), k], [n[0], n[1], 0], c),
      // a thin bar: only its front and its back
      rod(x, z, h, w, t, c) {
        for (const e of [1, -1]) {
          const q = [at(x - w / 2, z + e * 0.015), at(x + w / 2, z + e * 0.015)];
          B.quad([...q[0], h], [...q[1], h], [...q[1], h + t], [...q[0], h + t], [n[0] * e, n[1] * e, 0], c);
        }
      },
      // a sloping sheet: height h0 at depth z0, h1 at z1. Seen from above and from below
      sheet(x0, x1, z0, h0, z1, h1, c, below = c) {
        const q = [
          [...at(x0, z0), h0],
          [...at(x1, z0), h0],
          [...at(x1, z1), h1],
          [...at(x0, z1), h1],
        ];
        B.quad(...q, [0, 0, 1], c);
        B.quad(...q.map((p) => [p[0], p[1], p[2] - 0.03]), [0, 0, -1], below);
      },
      sign: (x, z, h, w, H, o) => sign(...at(x, z), h, u, w, H, o),
      solid: (x0, z0, x1, z1) => solids.push([at(x0, z0), at(x1, z1)]),
    };
  };
  const ring = (f, x0, x1, z0, z1) => {
    f.solid(x0, z0, x1, z0);
    f.solid(x1, z0, x1, z1);
    f.solid(x1, z1, x0, z1);
    f.solid(x0, z1, x0, z0);
  };

  // ---- pictures for the shared sign sheet
  const shutter = (id, c, dark) => ({
    id: 'shutter' + id,
    dots: 34,
    bg: c,
    draw(g, W, H) {
      for (let y = 0; y < H; y += 4) {
        g.fillStyle = dark;
        g.fillRect(0, y, W, 1.4);
      }
      g.fillStyle = 'rgba(70,50,30,.28)';
      g.fillRect(0, H * 0.84, W, H * 0.16);
      g.fillStyle = '#33383b';
      g.fillRect(W * 0.45, H * 0.9, W * 0.1, 3);
    },
  });
  const SHUT = shutter(1, '#8b9599', '#667075');
  const stained = (id, base) => ({
    id: 'wall' + id,
    dots: 40,
    bg: base,
    draw(g, W, H) {
      for (let k = 0; k < 46; k++) {
        const x = (k * 37 + id * 53) % W,
          l = H * (0.15 + ((k * 29 + id * 11) % 60) / 100),
          m = g.createLinearGradient(0, 0, 0, l);
        m.addColorStop(0, 'rgba(58,54,47,.34)');
        m.addColorStop(1, 'rgba(58,54,47,0)');
        g.fillStyle = m;
        g.fillRect(x, 0, 2 + (k % 6), l);
      }
      const d = g.createLinearGradient(0, H, 0, H * 0.6);
      d.addColorStop(0, 'rgba(104,76,52,.65)');
      d.addColorStop(1, 'rgba(104,76,52,0)');
      g.fillStyle = d;
      g.fillRect(0, H * 0.6, W, H * 0.4);
    },
  });
  const PANEL = [stained(1, '#d5d1c5'), stained(2, '#cdc8ba')];
  const poster = (id, bg, ink) => ({
    id: 'poster' + id,
    dots: 50,
    bg,
    draw(g, W, H) {
      g.fillStyle = ink;
      g.fillRect(W * 0.1, H * 0.1, W * 0.8, H * 0.2);
      for (let k = 0; k < 4; k++) g.fillRect(W * 0.14, H * (0.42 + k * 0.13), W * (0.72 - (k % 2) * 0.2), H * 0.04);
    },
  });
  const PAPER = [poster(1, '#f1efe8', '#5a3b78'), poster(2, '#efe9d2', '#a3322c'), poster(3, '#f4f3ef', '#333333')];

  // ---- ground: pavers, kerb, red cycle track, dust. [from, to, depth of the pavers]
  const KERB = 5.6;
  const ground = (from, to, deep) => {
    const n = Math.max(1, Math.round((to - from) / 3.2));
    for (let i = 0; i < n; i++) {
      const s = from + ((to - from) * i) / n,
        t = from + ((to - from) * (i + 1)) / n,
        strip = (a, b, h, c, bt = B, e = 0) =>
          bt.quad([...P(t - e, a), h], [...P(s, a), h], [...P(s, b), h], [...P(t - e, b), h], [0, 0, 1], c);
      strip(KERB + 0.1, deep, 0.13, i % 3 ? '#b3bed0' : '#a7b2c4', pave);
      strip(KERB - 0.1, KERB + 0.12, 0.17, i % 2 ? '#a3a19a' : '#94928b');
      const m = spot((s + t) / 2, KERB - 0.1);
      B.quad(
        [...P(t, KERB - 0.1), 0],
        [...P(s, KERB - 0.1), 0],
        [...P(s, KERB - 0.1), 0.17],
        [...P(t, KERB - 0.1), 0.17],
        [...m.n, 0],
        '#96948d',
      );
      strip(4.4, KERB - 0.1, 0.08, '#d2bcc0', pave);
      if (i % 2) strip(4.28, 4.4, 0.082, '#e2e2e6', pave, 1);
    }
  };
  // lane mouths at s = 18.7 (side gate), 45.7, 70.9, 99, 116.1, 187.9
  const PATH = [
    [23, 42.4, 11.6],
    [49, 66.6, 10.9],
    [75.2, 95.8, 9.9],
    [103.2, 111.8, 8.3],
    [120.4, 136, 6.3],
    [136, 184.6, 8.4],
    [191.2, 219, 8.6],
  ];
  for (const q of PATH) ground(...q);

  // ---- compound walls. g = a gap for a gate [from, to]
  const wall = (from, to, o, H = 1.5, cap = CAP) => {
    const n = Math.max(1, Math.round((to - from) / 3.6)),
      w = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const f = spot(from + w * (i + 0.5), o);
      f.box(0, 0, 0, w + 0.04, 0.2, H, WHITE, false);
      f.sign(0, 0.105, 0.02, w, H - 0.02, PANEL[i % 2]);
      f.box(0, 0, H, w + 0.06, 0.32, 0.1, cap);
      f.box(-w / 2, 0.03, 0, 0.32, 0.34, H + 0.06, WHITE, false);
    }
    const m = Math.ceil((to - from) / 9);
    for (let i = 0; i < m; i++) solids.push([P(from + ((to - from) * i) / m, o), P(from + ((to - from) * (i + 1)) / m, o)]);
  };
  // two posts, a lattice of steel bars, a name board
  const gate = (s, o, w, name, color = '#5c6468') => {
    const f = spot(s, o);
    kit.level(f.m, () => {
      for (const e of [-1, 1]) {
        f.box(e * (w / 2 + 0.2), 0, -0.5, 0.42, 0.42, 2.7, WHITE, false);
        f.box(e * (w / 2 + 0.2), 0, 2.2, 0.54, 0.54, 0.12, CAP);
      }
      for (const h of [0.15, 1.05, 1.75]) f.box(0, 0, h, w, 0.06, 0.06, color);
      for (let k = 0; k <= w / 0.24; k++) f.rod(-w / 2 + k * 0.24, 0, 0.15, 0.03, 1.65, color);
      if (name) f.sign(w / 2 + 1.4, 0.24, 0.75, 1.9, 0.55, { bg: '#2c3f52', ink: '#f0ead8', lines: [name] });
    });
    f.solid(-w / 2, 0, w / 2, 0);
  };

  // ---- small things of the footpath
  const bollards = (s0, o0, s1, o1, n) => {
    for (let k = 0; k < n; k++) {
      const t = n > 1 ? k / (n - 1) : 0,
        f = spot(s0 + (s1 - s0) * t, o0 + (o1 - o0) * t);
      B.cyl(...f.m, 0.1, 0.09, 0.62, DARK, 7);
      for (const h of [0.32, 0.56]) B.cyl(...f.m, h, 0.1, 0.08, '#b3372e', 7, 0.1, false);
      solids.push([f.at(-0.1, 0), f.at(0.1, 0)]);
    }
  };
  const bench = (s, o) => {
    const f = spot(s, o);
    f.box(0, 0, 0.5, 1.7, 0.42, 0.09, '#8b8783');
    for (const x of [-0.6, 0.6]) f.box(x, 0, 0.1, 0.16, 0.36, 0.4, '#77736e', false);
    f.solid(-0.85, 0, 0.85, 0);
  };
  const lamp = (s) => {
    const f = spot(s, KERB + 0.6);
    B.cyl(...f.m, 0.1, 0.17, 0.5, BRONZE, 8, 0.1);
    B.cyl(...f.m, 0.6, 0.06, 4.6, BRONZE, 6, 0.04, false);
    f.box(0, 0.35, 5.1, 0.05, 0.8, 0.05, BRONZE);
    B.cyl(...f.at(0, 0.7), 4.72, 0.3, 0.14, BRONZE, 8, 0.12);
    B.cyl(...f.at(0, 0.7), 4.5, 0.13, 0.22, '#efe6cc', 8, 0.2);
    kit.light(...f.at(0, 0.7), 4.47);
    f.solid(-0.15, 0, 0.15, 0);
  };
  const plate = (s, o, id, draw) => {
    const f = spot(s, o);
    for (let k = 0; k < 6; k++) f.box(0, 0, 0.1 + k * 0.36, 0.09, 0.09, 0.36, k % 2 ? '#e8e6e0' : '#26282a', false);
    f.box(0, 0, 2.2, 0.7, 0.05, 0.7, '#8d9190');
    f.sign(0, 0.035, 2.2, 0.7, 0.7, { id, bg: '#e9e7e0', draw });
    f.solid(-0.1, 0, 0.1, 0);
  };
  const roundSign = (text) => (g, W, H) => {
    g.beginPath();
    g.arc(W / 2, H / 2, W * 0.45, 0, 7);
    g.fillStyle = '#c22f2b';
    g.fill();
    g.beginPath();
    g.arc(W / 2, H / 2, W * 0.33, 0, 7);
    g.fillStyle = '#f5f4ef';
    g.fill();
    g.fillStyle = '#222222';
    g.font = `bold ${H * 0.4}px Arial`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, W / 2, H * 0.53);
  };
  const triangle = (g, W, H) => {
    for (const [r, c] of [
      [0.46, '#c22f2b'],
      [0.27, '#f5f4ef'],
    ]) {
      g.beginPath();
      for (let k = 0; k < 3; k++)
        g.lineTo(W / 2 + Math.sin((k * 6.2832) / 3) * W * r, H * 0.42 + Math.cos((k * 6.2832) / 3) * H * r);
      g.fillStyle = c;
      g.fill();
    }
  };
  const pit = (s, o) => {
    const f = spot(s, o);
    for (const e of [-1, 1]) {
      f.box(e * 0.75, 0, 0.08, 0.14, 1.64, 0.22, GREY, false);
      f.box(0, e * 0.75, 0.08, 1.36, 0.14, 0.22, GREY, false);
    }
    B.quad(
      [...f.at(-0.7, -0.7), 0.16],
      [...f.at(0.7, -0.7), 0.16],
      [...f.at(0.7, 0.7), 0.16],
      [...f.at(-0.7, 0.7), 0.16],
      [0, 0, 1],
      '#6b5138',
    );
  };
  const chair = (f, x, z, c) => {
    f.box(x, z, 0.42, 0.42, 0.42, 0.05, c);
    f.box(x, z - 0.2, 0.47, 0.42, 0.04, 0.42, c);
    for (const e of [-0.18, 0.18]) f.box(x + e, z, 0.1, 0.04, 0.38, 0.32, c, false);
  };

  // ---- the corner beside Gate 1, from the gate to the first lane
  // tea shop at the line of the buildings, the grey room beside it and the blue tin shed
  {
    const f = spot(24.6, 13.6);
    kit.level(f.m, () => {
      const W = 2.2,
        D = 1.9;
      f.box(0, -D / 2, -0.5, W, 0.08, 3, '#7f8b90');
      for (const e of [-1, 1]) f.box((e * W) / 2, 0, -0.5, 0.08, D, 3, '#7f8b90');
      f.box(0, 0, -0.5, W, D, 0.6, GREY);
      f.box(0, 0, 2.5, W + 0.2, D + 0.2, 0.08, '#8d8f8c');
      f.box(0, D / 2 - 0.05, 0.1, W, 0.1, 0.95, '#b52a26');
      f.box(0, D / 2, 1.05, W + 0.1, 0.4, 0.05, STEEL);
      f.sign(0, D / 2 - 0.12, 1.1, W - 0.1, 1.4, SHUT);
      for (let k = 0; k < 8; k++)
        f.sheet(-1.12 + k * 0.28, -0.84 + k * 0.28, D / 2, 2.45, D / 2 + 0.8, 2.12, k % 2 ? '#e6ded0' : '#b8443a');
      f.sign(0, D / 2 + 0.08, 2.58, 2, 0.62, { bg: '#f2efe4', ink: '#b1262a', lines: ['पंढरपुरी चहा'] });
    });
    ring(f, -1.1, 1.1, -0.95, 0.95);
  }
  {
    const f = spot(26.45, 14);
    f.box(0, 0, 0, 1.3, 0.08, 2.5, '#2f5f94');
    for (let k = 0; k < 9; k++) f.rod(-0.52 + k * 0.13, 0.07, 0.1, 0.05, 2.35, '#3f73ab');
    f.sheet(-0.7, 0.7, -1.8, 2.8, 0.2, 2.5, '#8a9094');
  }
  // grey plastered room on the other side of the tea shop
  {
    const f = spot(22.55, 14.6);
    kit.level(f.m, () => {
      f.box(0, 0, -0.6, 1.7, 3.6, 3.5, '#8f8c86');
      f.box(0, 0, 2.9, 1.9, 3.8, 0.12, '#76736d');
    });
    ring(f, -0.85, 0.85, -1.8, 1.8);
  }
  // yard wall: plain, white, no cap
  for (const [a, b] of [
    [25.9, 28.6],
    [28.6, 31.3],
  ]) {
    const f = spot((a + b) / 2, 12);
    f.box(0, 0, 0, b - a + 0.02, 0.22, 1.35, '#e9e7e1', false);
    f.solid(-(b - a) / 2, 0, (b - a) / 2, 0);
  }
  bollards(24.4, 9.2, 30.6, 9.2, 4);
  // white gate with gold rails
  {
    const f = spot(32.85, 12);
    kit.level(f.m, () => {
      for (const e of [-1, 1]) f.box(e * 1.5, 0, -0.4, 0.2, 0.2, 2.2, '#e9e7e1', false);
      for (const h of [0.12, 0.62, 1.1, 1.58]) f.box(0, 0, h, 2.9, 0.05, 0.06, h > 1 ? '#c3a35c' : '#e4e2da');
      for (let k = 0; k <= 22; k++) f.rod(-1.4 + k * 0.127, 0, 0.12, 0.025, 1.46, '#e4e2da');
      f.box(0, 0, 0.12, 0.07, 0.07, 1.6, '#c3a35c', false);
    });
    f.solid(-1.5, 0, 1.5, 0);
  }
  // bank: one floor, a long board over grey shutters, the ATM room at its left end
  {
    const f = spot(29.7, 19.2),
      Z = 2.2,
      OR = '#e2512c';
    // level with the higher, western end of its front
    kit.level(f.at(-3.4, Z), () => {
      f.box(0, 0, -0.8, 7.8, Z * 2, 4.5, '#e9e6df');
      f.box(0, 0.05, 3.7, 8, Z * 2 + 0.2, 0.14, '#cfcac0');
      // ATM: glass door in a red-orange front
      f.face(-3.85, -1.3, 0.12, 2.6, Z + 0.02, OR);
      f.face(-3.5, -2.5, 0.15, 2.3, Z + 0.04, '#c9ced0', G);
      f.sign(-1.85, Z + 0.04, 0.15, 0.95, 2.2, SHUT);
      for (const x of [0.05, 2.6]) f.sign(x, Z + 0.03, 0.12, 2.35, 2.45, SHUT);
      f.box(0, Z + 0.12, 2.65, 7.8, 0.24, 1, OR);
      f.sign(-3.05, Z + 0.25, 2.75, 1.5, 0.8, { bg: OR, ink: '#ffffff', lines: ['ATM'] });
      f.sign(0.85, Z + 0.25, 2.8, 5.9, 0.7, { bg: OR, ink: '#ffffff', lines: ['बैंक ऑफ़ बड़ौदा   Bank of Baroda'] });
      f.box(0, Z + 0.7, -0.6, 7.8, 1.4, 0.7, '#b9b4aa');
      for (const x of [-1.2, 1.3]) {
        B.cyl(...f.at(x, Z + 1), 0.1, 0.16, 0.3, '#a5563a', 8, 0.2);
        B.cyl(...f.at(x, Z + 1), 0.4, 0.28, 0.6, '#3f6a34', 7, 0.1);
      }
    });
    ring(f, -3.9, 3.9, -Z, Z);
  }
  // food court CSK: brown timber front on two levels behind the big trees
  {
    const f = spot(38.6, 15.2),
      x0 = -3.8,
      x1 = 3.8,
      z0 = -2.6,
      z1 = 2.4,
      w = x1 - x0,
      DEEP = '#3b2a20',
      open = 1.1; // right of here the ground floor is open
    kit.level(f.m, () => {
      f.box(0, -0.1, -0.6, w, z1 - z0, 0.7, '#7d766c');
      f.box(0, z0, 0.1, w, 0.12, 4.6, DEEP);
      for (const x of [x0, x1]) f.box(x, -0.1, 0.1, 0.1, z1 - z0, 4.5, '#5a4130');
      for (const x of [x0, -1.4, open, x1]) f.box(x, z1 - 0.1, 0.1, 0.16, 0.16, 4.6, WOOD, false);
      f.box(0, -0.1, 2.55, w, z1 - z0, 0.16, DEEP);
      f.box(0, z1, 2.45, w + 0.1, 0.1, 0.34, '#4e3626');
      // white steel: fence below, rail above
      const rail = (a, b, h, k, step) => {
        for (const y of [h, k]) f.box((a + b) / 2, z1 + 0.04, y, b - a, 0.05, 0.06, '#d5d4ce');
        for (let x = a + 0.08; x < b; x += step) f.rod(x, z1 + 0.04, h, 0.03, k - h, '#d5d4ce');
      };
      rail(x0, x1, 2.85, 3.7, 0.22);
      rail(x0, open, 0.2, 2.05, 0.2);
      f.face(x0, open, 0.1, 2.5, 1.2, '#2a211b');
      // sloping roof with an orange-brown timber edge
      f.sheet(x0 - 0.35, x1 + 0.35, z0 - 0.2, 4.55, z1 + 0.75, 5, '#6f5138', '#4b3423');
      f.box(0, z1 + 0.75, 4.84, w + 0.7, 0.08, 0.2, '#9a5a2e');
      // boards
      f.box(2.45, z1 + 0.09, 2.2, 2.6, 0.06, 0.62, '#8f1f22');
      f.sign(2.45, z1 + 0.13, 2.2, 2.6, 0.62, { bg: '#9c2024', ink: '#fff3da', lines: ['CSK', 'CAFE SHIV KAILASH'] });
      f.sign(0.62, z1 + 0.6, 0.15, 0.95, 1.55, {
        id: 'menu',
        bg: '#1f66a8',
        draw(g, W, H) {
          g.fillStyle = '#e9f0f5';
          g.fillRect(W * 0.12, H * 0.05, W * 0.76, H * 0.1);
          for (let k = 0; k < 6; k++) {
            g.fillStyle = k % 2 ? '#f0c95a' : '#e9f0f5';
            g.fillRect(W * 0.12, H * (0.24 + k * 0.12), W * 0.46, H * 0.035);
            g.fillStyle = ['#c9793a', '#b9a24c'][k % 2];
            g.fillRect(W * 0.66, H * (0.22 + k * 0.12), W * 0.22, H * 0.08);
          }
        },
      });
      f.box(0.62, z1 + 0.55, 0.12, 0.98, 0.06, 1.6, DARK);
      f.box(x1 - 0.45, z1 + 0.1, 0.15, 0.8, 0.08, 1.7, DARK);
      f.sign(x1 - 0.45, z1 + 0.16, 0.25, 0.66, 1.5, PAPER[1]);
      // counter and stacks of green chairs
      f.box(2.5, -1.2, 0.1, 2.3, 0.6, 1, WOOD);
      f.box(2.5, -1.2, 1.1, 2.4, 0.7, 0.05, '#b8b3a8');
      for (const [x, z, n] of [
        [1.6, 1.5, 4],
        [2.15, 1.5, 5],
        [2.7, 1.5, 4],
        [1.7, 0.5, 1],
        [2.6, 0.4, 1],
      ]) {
        chair(f, x, z, '#a9c22c');
        for (let k = 1; k < n; k++)
          f.box(x, z - 0.2 + k * 0.01, 0.89 + (k - 1) * 0.12, 0.42, 0.05, 0.1, k % 2 ? '#93ab24' : '#a9c22c', false);
      }
    });
    for (const [a, b, c, d] of [
      [x0, z0, x1, z0],
      [x0, z0, x0, z1],
      [x1, z0, x1, z1],
      [x0, z1, open, z1],
      [open, -1.2, x1, -1.2],
    ])
      f.solid(a, b, c, d);
    B.cyl(...f.at(0, z1 + 1), 0.13, 0.17, 0.38, '#b8342c', 8, 0.21);
    // round red sign: on the tree in the photo, here on a post, because the trees stand elsewhere
    const t = spot(34.3, 11.6),
      v = (k, r) => {
        const a = (k * Math.PI) / 6;
        return [...t.at(Math.cos(a) * r, 0), 3 + Math.sin(a) * r];
      };
    for (const [r, z, c] of [
      [0.52, 0, '#f0e6d2'],
      [0.47, 0.01, '#a3242a'],
    ])
      for (let k = 0; k < 12; k += 2) {
        const q = [[...t.at(0, 0), 3], v(k, r), v(k + 1, r), v(k + 2, r)].map((p) => [
          p[0] + t.n[0] * z,
          p[1] + t.n[1] * z,
          p[2],
        ]);
        B.quad(...q, [...t.n, 0], c);
      }
    t.box(0, -0.06, 0, 0.09, 0.09, 3.1, WOOD, false);
    t.solid(-0.05, 0, 0.05, 0);
    t.sign(0, 0.03, 2.82, 0.64, 0.36, { bg: '#a3242a', ink: '#fff3da', lines: ['CSK'] });
  }
  // sign with a crossed-out P
  plate(33.4, 6.5, 'no parking', (g, W, H) => {
    roundSign('P')(g, W, H);
    g.strokeStyle = '#c22f2b';
    g.lineWidth = W * 0.08;
    g.beginPath();
    g.moveTo(W * 0.24, H * 0.24);
    g.lineTo(W * 0.76, H * 0.76);
    g.stroke();
  });
  bollards(32.6, 6.6, 32.6, 6.6, 1);
  lamp(36.4);
  // black cabin with notices, bricks and rubble beside it
  {
    const f = spot(41.4, 10.4);
    kit.level(f.m, () => {
      f.box(0, 0, 0.05, 1.3, 1.3, 2.25, '#26282b');
      f.box(0, 0, 2.3, 1.42, 1.42, 0.1, '#33363a');
      f.face(-0.5, 0.5, 0.25, 2.1, 0.66, '#303439');
      f.sign(-0.2, 0.68, 1.2, 0.42, 0.55, PAPER[0]);
      f.sign(0.26, 0.68, 1.35, 0.36, 0.48, PAPER[2]);
    });
    ring(f, -0.65, 0.65, -0.65, 0.65);
    for (let k = 0; k < 16; k++) {
      const a = rnd() * 3.14,
        q = f.at(1.5 + rnd() * 1.1, -0.5 + rnd());
      B.box(...q, 0.12 + rnd() * 0.22, [Math.cos(a), Math.sin(a)], 0.23, 0.11, 0.09, rnd() < 0.8 ? BRICK : GREY);
    }
  }

  // ---- first lane: signs and bollards, then the stained wall with the tarpaulin
  plate(42.6, 6.4, 'give way', triangle);
  plate(49.2, 6.4, 'thirty', roundSign('30'));
  bollards(49.6, 7.2, 49.6, 10.4, 3);
  wall(49.4, 67.4, 11, 1.5);
  {
    const f = spot(50.6, 12.7);
    for (const x of [-1.7, 1.7]) f.box(x, 1.2, 0, 0.09, 0.09, 2.75, WOOD, false);
    f.sheet(-2, 2, -1.4, 3.3, 1.4, 2.7, '#33373c', '#24272a');
    f.face(-2, 0.3, 1.5, 2.7, 1.4, '#3a3e43');
    f.box(0.4, 0.3, 0, 2.4, 1, 1, '#7b6a58');
  }
  for (const [s, o] of [
    [55.2, 9.6],
    [58.4, 9.6],
    [62, 9.6],
  ])
    bench(s, o);
  // ---- second lane, both corners
  bollards(66.6, 7, 66.6, 10.6, 4);
  bollards(75.3, 7, 75.3, 10, 4);
  plate(75.6, 6.4, 'thirty', roundSign('30'));
  wall(75.8, 95.6, 10, 1.5);
  bench(80, 8.9);
  bench(89.5, 8.9);
  // ---- further west
  wall(104, 111.6, 8.5, 1.3, '#b9b3a6');
  bollards(103.4, 6.6, 103.4, 8, 2);
  wall(137, 157, 8.6, 1.5, '#8a5a45');
  gate(159.6, 8.6, 4.2, '');
  wall(162.2, 184.8, 8.6, 1.5, '#8a5a45');
  bollards(184.4, 6.6, 184.4, 8, 2);
  wall(191.6, 207, 8.8, 1.5);
  gate(209.4, 8.8, 4, '');
  wall(211.8, 219.4, 8.8, 1.5);
  bench(145, 7.6);
  bench(172, 7.6);
  for (const s of [47.9 + 3.6, 73.5 + 7, 105, 131, 157, 182, 206]) lamp(s);
  for (const q of [
    [28, 7.6],
    [32.8, 7.9],
    [88.3, 7.7],
    [161.3, 7.4],
    [178.3, 7.4],
  ])
    pit(...q);

  // ---- houses
  // Floors stand near the highest ground round the house, so that no door is buried. Steps lead down where the ground is lower
  const highest = (p, part = 0.88) => {
    const l = p.flatMap((a, i) => {
      const b = p[(i + 1) % p.length];
      return [0, 0.25, 0.5, 0.75].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    });
    return l.sort((a, b) => kit.rise(...a) - kit.rise(...b))[Math.floor((l.length - 1) * part)];
  };
  // steps in front of a door at x, from the floor down to the ground. from = depth where they begin
  const steps = (f, x, w, from, floor, top = 0.1) => {
    const low = kit.rise(...f.at(x, from + 0.6)) - floor;
    for (let h = top - 0.17, k = 0; h > low + 0.03 && k < 7; h -= 0.17, k++)
      f.box(x, from + 0.14 + k * 0.28, low - 0.3, w, 0.28, h - low + 0.3, k % 2 ? '#9d988d' : '#a8a398', false);
  };
  const near = (x, y) =>
    kit.houses.find(
      (p) => Math.hypot(p.reduce((s, q) => s + q[0], 0) / p.length - x, p.reduce((s, q) => s + q[1], 0) / p.length - y) < 4,
    );
  // the wall whose middle is nearest to a map point
  const facing = (h, x, y) => {
    let best = 0,
      d = 1e9;
    h.p.forEach((a, i) => {
      const e = h.edge(i),
        m = e.P(e.L / 2),
        k = Math.hypot(m[0] - x, m[1] - y);
      if (k < d) [d, best] = [k, i];
    });
    const e = h.edge(best);
    return { ...e, i: best, f: frame(e.a, e.u, e.n) };
  };
  const tank = (f, x, z, h, c) => {
    f.box(x, z, h, 1.5, 1.5, 0.7, GREY, false);
    B.cyl(...f.at(x, z), h + 0.7, 0.6, 1.1, c, 9);
    B.cyl(...f.at(x, z), h + 1.8, 0.6, 0.18, c, 9, 0.25);
  };
  const window2 = (f, x, h, w, t, z, kind) => {
    G.kind = kind;
    f.face(x - w / 2, x + w / 2, h, h + t, z, '#c9ccca', rnd() < 0.4 ? G.lamp : G);
    G.kind = 0;
  };
  // red bay: a box in front of the wall with one window for each floor
  const bay = (f, x, w, from, floors, c) => {
    f.box(x, 0.45, 3 * from + 0.1, w, 0.9, 3 * (floors - from) + 0.6, c);
    for (let k = from; k < floors; k++) {
      window2(f, x, 3 * k + 1, w - 0.7, 1.4, 0.92, GLASS.grille);
      f.box(x, 1.05, 3 * k + 2.5, w, 0.35, 0.08, '#e4e0d6');
    }
  };
  const balcony = (f, x, w, floor, c, d = 1.2) => {
    const h = 3 * floor;
    f.face(x - 0.5, x + 0.5, h + 0.05, h + 2.15, 0.03, '#3a3029');
    f.box(x, d / 2, h - 0.12, w, d, 0.14, '#cfcac0');
    f.box(x, d - 0.03, h, w, 0.07, 0.5, c);
    f.box(x, d - 0.03, h + 0.85, w, 0.05, 0.05, STEEL);
    for (const e of [-1, 0, 1]) f.box(x + (e * w) / 2, d - 0.03, h + 0.5, 0.05, 0.05, 0.38, STEEL, false);
  };
  // rows of small houses: terraces and rooms of different heights on the roof. e = a long wall, D = depth of the block
  const terraces = (e, D, H, n) => {
    const w = e.L / n;
    for (let i = 0; i < n; i++)
      for (const [z, d] of [
        [-D * 0.27, D * 0.4],
        [-D * 0.75, D * 0.4],
      ]) {
        const x = w * (i + 0.5),
          k = rnd();
        B.box(...e.f.at(x + w / 2 - 0.08, z), H, e.u, 0.16, d, 0.85, WHITE);
        if (k < 0.5) {
          e.f.box(x, z, H + 0.02, w * 0.72, d * 0.72, 2.6, pick([WHITE, '#d6cdbb', '#cfc8bd']), false);
          e.f.box(x, z, H + 2.6, w * 0.8, d * 0.82, 0.14, pick(['#8f8a80', BROWN, '#a39d92']));
          window2(e.f, x, H + 0.9, 1.3, 1.2, z + d * 0.36 + 0.02, GLASS.slide);
          if (k < 0.2) tank(e.f, x, z, H + 2.74, k < 0.1 ? '#1f2123' : '#dcdad4');
        } else if (k < 0.62)
          e.f.sheet(
            x - w * 0.4,
            x + w * 0.4,
            z - d * 0.4,
            H + 2.4,
            z + d * 0.4,
            H + 2.1,
            pick(['#5b7f9c', '#9a5c45', '#b9bcb9']),
          );
      }
  };
  // the long double row behind the next lane
  const row = near(-161, 2.8),
    // the map draws the lane into this house: its wall along the lane stands 1.7 m further back
    second =
      row &&
      row.map(([x, y]) => {
        const d = (x + 176.6) * 0.765 - (y + 29.7) * 0.644;
        return d > -5 ? [x - 1.3, y + 1.1] : [x, y];
      });
  if (second) {
    const h = kit.house(second, {
      floors: 2,
      fh: 3,
      c: '#d8d0bf',
      bay: 4.1,
      ww: 1.4,
      wh: 1.25,
      glass: GLASS.grille,
      roof: BROWN,
      ac: 0.04,
      at: highest(second),
    });
    h.level(() => {
      const e = facing(h, -156, -2),
        back = facing(h, -165.8, 8),
        r = facing(h, -185.4, -25.2);
      for (let i = 0; i < 10; i++) {
        balcony(e.f, (e.L / 10) * (i + 0.5), 2.6, 1, pick([RED, '#d9d4c8', '#7a8f96', '#c79a5a']), 0.3);
        if (i % 2)
          e.f.sheet(
            (e.L / 10) * i + 0.4,
            (e.L / 10) * (i + 1) - 0.4,
            0,
            2.84,
            0.3,
            2.72,
            pick(['#5b7f9c', '#9a5c45', '#b9bcb9']),
          );
        if (i % 3 === 0) balcony(back.f, (back.L / 10) * (i + 0.5), 2.4, 1, '#d9d4c8');
      }
      // front doors between the windows, a step in front of each
      const st = (e.L - 1.6) / Math.floor((e.L - 1.6) / 4.1);
      for (let x = 0.8 + st; x < e.L - 1; x += st * 2) {
        e.f.face(x - 0.5, x + 0.5, 0.05, 2.15, 0.03, pick(['#5d3d28', '#3d4a52', '#6e4a30']));
        e.f.box(x, 0.17, -0.9, 1.3, 0.34, 0.95, '#a5a096', false);
      }
      bay(r.f, r.L * 0.28, 2.8, 1, 2, '#b98a4c');
      balcony(r.f, r.L * 0.74, 3, 1, '#d9d4c8');
      terraces(e, 15, h.h, 10);
    });
  }
  // flats along the road with a grey roof and stair rooms
  const flats = (p, o, x, y, colour, stairs) => {
    if (!p) return;
    const h = kit.house(p, {
      fh: 3,
      bay: 3.4,
      ww: 1.5,
      wh: 1.3,
      glass: GLASS.grille,
      ledge: '#cfc9bd',
      roof: '#9a958b',
      cap: o.c,
      at: highest(p),
      ...o,
    });
    h.level(() => {
      const floor = kit.rise(...highest(p)),
        e = facing(h, x, y),
        f = e.f,
        D = facing(h, ...h.edge((e.i + 1) % 4).P(1)).L;
      for (let i = 0; i < stairs; i++) {
        const X = (e.L / stairs) * (i + 0.5);
        f.box(X, 0.1, 0, 2.6, 0.5, h.h + 1, colour, false);
        for (let k = 1; k < o.floors; k++) window2(f, X, 3 * k - 0.4, 1, 1, 0.37, GLASS.louvre);
        f.face(X - 0.7, X + 0.7, 0, 2.2, 0.37, '#2c2b2a');
        f.box(X, 0.9, 2.4, 2.4, 1.2, 0.12, '#cfc9bd');
        f.box(X, 0.8, -1.6, 2.2, 0.9, 1.65, '#a5a096');
        steps(f, X, 1.8, 1.25, floor, 0.05);
        for (const q of [-1, 1])
          for (let k = 1; k < o.floors; k++)
            if (e.L / stairs > 10 || q > 0)
              balcony(f, X + q * Math.min(4.2, (e.L / stairs) * 0.33), 2.6, k, k % 2 ? colour : '#e0dbd0');
        f.box(X, -D * 0.4, h.h, 3.6, 3.4, 2.5, o.c);
        f.box(X, -D * 0.4, h.h + 2.5, 4, 3.8, 0.15, '#8f8a80');
        tank(f, X + 3.4, -D * 0.5, h.h, i % 2 ? '#1f2123' : '#dcdad4');
        tank(f, X - 3.2, -D * 0.5, h.h, '#1f2123');
      }
    });
  };
  flats(near(-199, 7.3), { floors: 4, c: '#ddd3be' }, -203, 4, '#9a5f49', 3);
  flats(near(-215.9, 45.7), { floors: 3, c: '#e0ddd4' }, -212, 38, '#b98a4c', 2);
  flats(near(-248.1, 68.3), { floors: 4, c: '#dcd9d2' }, -252.3, 65.2, '#7f8f92', 3);

  if (pave.p.length) {
    // the asphalt is drawn in front of what lies on it, so these pavers and the cycle track come one step further
    const stone = mats.paver.clone();
    stone.onBeforeCompile = mats.paver.onBeforeCompile;
    stone.customProgramCacheKey = mats.paver.customProgramCacheKey;
    stone.polygonOffsetFactor = -6;
    stone.polygonOffsetUnits = -12;
    const m = pave.mesh(stone, false);
    m.name = 'near stationWest pavers';
    scene.add(m);
  }
}
