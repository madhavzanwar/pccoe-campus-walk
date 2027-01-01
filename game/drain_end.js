// Right inside Gate 3: the end of the covered drain, with everything round it.
// SEEN (Google Maps photo, sent by the owner, January 2027): steel grating about 2 m wide, a concrete strip and a walk with royal palms beside it, a low wall towards the drive, a shed with a sheet roof over the end
//  of the drain with dark bins, a white board on a post, a heap of dry palm leaves and sticks, a grey plant box with a heap of dry leaves and a green net, a tree and a bamboo pole in it, one parked scooter.
// The lean-to with yellow bars at the end of the girls hostel, on the other side of the drive, is in bld/tower.js.
// GUESS: how far the grating goes to the north, the inside of the shed, all sizes (read from the photo with the distance of the palms). The paving is in floor.js, the paint on the palms in trees.js.
import * as THREE from 'three';
import { Batch } from './build.js';
import { parkRow } from './vehicles.js';
// s = metres along the campus wall from its south corner, o = metres in from it. W() is in places.js
export const END = { from: 22, to: 67.7, in: 3.45, out: 5.55, walk: 6, edge: 7.72 };
const SHED = { s0: 16.4, s1: 21.9, o0: 1.5, o1: 6.2 },
  BOX = { s0: 22.6, s1: 29.3, o0: 0.35, o1: 3.1, h: 0.75 };
let seed = 11;
const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  },
  pick = (l) => l[(rnd() * l.length) | 0];
export function drainEnd(ctx, W, u, n, grating) {
  const { scene, solids, M, sign } = ctx,
    B = new Batch(),
    UP = [0, 0, 1],
    v = (a, b) => [u[0] * a + n[0] * b, u[1] * a + n[1] * b],
    // a box from s to t and from o to q, height h to k
    box = (s, t, o, q, h, k, c, low = false) => B.box(...W((s + t) / 2, (o + q) / 2), h, u, t - s, q - o, k - h, c, low),
    quad = (a, b, c, d, m, col) => B.quad(...[a, b, c, d].map(([s, o, h]) => [...W(s, o), h]), m, col),
    stop = (...p) => p.slice(1).forEach((q, i) => solids.push([W(...p[i]), W(...q)]));
  // ---- the grating, its concrete edges, and the low wall towards the drive
  {
    const { from, to, in: a, out: b, walk, edge } = END,
      g = new THREE.BufferGeometry(),
      N = Math.ceil((to - from) / 2),
      c = Array.from({ length: N + 1 }, (_, i) => Math.min(to, from + i * 2)).flatMap((s) => [
        [s, a],
        [s, b],
      ]),
      put = (name, l, k) => g.setAttribute(name, new THREE.Float32BufferAttribute(l, k));
    put(
      'position',
      c.flatMap((q) => {
        const p = W(...q);
        return [p[0], 0.05, -p[1]];
      }),
      3,
    );
    put(
      'normal',
      c.flatMap(() => [0, 1, 0]),
      3,
    );
    put(
      'run',
      c.flatMap(([s, o]) => [s - from, o - a]),
      2,
    );
    g.setIndex(Array.from({ length: N }, (_, i) => [0, 2, 3, 0, 3, 1].map((k) => k + i * 2)).flat());
    const m = grating(b - a, true),
      net = new THREE.Mesh(g, m);
    net.onBeforeRender = () => (m.userData.t.value = (performance.now() / 1000) % 3600);
    net.receiveShadow = true;
    net.name = 'drain grating at Gate 3';
    scene.add(net);
    for (let s = from; s < to; s += 2) {
      const t = Math.min(to, s + 2);
      box(s, t - 0.012, a - 0.28, a, 0, 0.06, pick(['#8b8577', '#857f71', '#918b7d']));
      box(s, t - 0.012, b, walk - 0.03, 0, 0.065, pick(['#928c7f', '#8b8578', '#989285']));
    }
    for (let s = 20; s < 66; s += 2) {
      box(s, s + 2, edge, edge + 0.24, 0, 0.36, '#a59c8a');
      box(s, s + 2, edge - 0.02, edge + 0.26, 0.36, 0.4, '#cdc6b6');
    }
    stop([20, edge + 0.12], [66, edge + 0.12]);
    // bare soil round the palms
    for (let s = 24; s < 63; s += 4.2)
      B.flat(
        Array.from({ length: 11 }, (_, i) => W(s + Math.cos(i * 0.571) * 0.5, 7.15 + Math.sin(i * 0.571) * 0.42)),
        0.062,
        '#6e5b46',
      );
  }
  // ---- shed over the end of the drain: posts, dark sheets at the back and at the wall, a sheet roof that falls towards the palms
  {
    const { s0, s1, o0, o1 } = SHED,
      top = (o) => 3.05 - ((o - o0) / (o1 - o0)) * 0.42;
    for (const s of [s0 + 0.1, (s0 + s1) / 2, s1 - 0.1])
      for (const o of [o0 + 0.1, o1 - 0.1]) box(s - 0.04, s + 0.04, o - 0.04, o + 0.04, 0, top(o), '#7d8689');
    for (let o = o0; o < o1 - 0.1; o += 0.47)
      box(s0, s0 + 0.05, o, o + 0.455, 0, top(o + 0.47) - 0.06, o % 0.94 < 0.5 ? '#4c5153' : '#54595b');
    for (let s = s0; s < s1 - 0.1; s += 0.55) box(s, s + 0.535, o0, o0 + 0.05, 0, 2.5, s % 1.1 < 0.55 ? '#5b6163' : '#636a6c');
    const [a, b, c, d] = [o0 - 0.3, o1 + 0.35, s0 - 0.25, s1 + 0.4];
    for (let s = c; s < d - 0.01; s += (d - c) / 12) {
      const t = s + (d - c) / 12,
        m = (s + t) / 2;
      // ribs of the sheet
      for (const [p, q, h, k, e] of [
        [s, m, 0, 0.045, -1],
        [m, t, 0.045, 0, 1],
      ]) {
        quad(
          [p, a, top(a) + h],
          [q, a, top(a) + k],
          [q, b, top(b) + k],
          [p, b, top(b) + h],
          [...v(e * 0.15, 0.1), 1],
          e > 0 ? '#c9ced0' : '#b9bfc2',
        );
        quad(
          [p, a, top(a) + h - 0.02],
          [q, a, top(a) + k - 0.02],
          [q, b, top(b) + k - 0.02],
          [p, b, top(b) + h - 0.02],
          [0, 0, -1],
          '#565c5f',
        );
      }
    }
    for (const s of [s1 - 0.1, s0 + 0.1]) box(s - 0.03, s + 0.03, o0, o1, 2.5, 2.57, '#6d7578', true);
    box(s0, s1, o0, o1, 0, 0.055, '#8f897c');
    for (const [s, o, c] of [
      [18.1, 4.9, '#23282a'],
      [18.9, 5.3, '#2c3133'],
      [17.6, 2.6, '#2b3a33'],
    ]) {
      B.cyl(...W(s, o), 0.05, 0.27, 0.82, c, 12, 0.31);
      B.cyl(...W(s, o), 0.87, 0.33, 0.06, '#1b1f20', 12);
    }
    box(20.2, 21.3, 1.7, 2.9, 0.05, 1, '#a8a294');
    stop([s1, 1.5], [s0, 1.5], [s0, o1], [s1, o1]);
    stop([s1, 2.95], [s1, o1]);
  }
  // white board on a post. The real one names a campaign of the town for clean streets
  {
    const p = W(23.5, 6.05),
      b = sign('', 0.95, 0.6, { bg: '#f4f5f1', ink: '#2c7a47', lines: ['सर्वेक्षण'] });
    B.cyl(...p, 0, 0.025, 2.2, '#6c7376', 6);
    b.position.set(p[0] + u[0] * 0.04, 1.95, -(p[1] + u[1] * 0.04));
    b.rotation.y = Math.atan2(u[0], -u[1]);
    b.name = 'board at the drain';
    scene.add(b);
  }
  // ---- grey plant box with dry leaves, a green net over its corner, a tree (trees.js) and a bamboo pole
  {
    const { s0, s1, o0, o1, h } = BOX;
    for (const [s, t, o, q] of [
      [s0, s1, o1 - 0.16, o1],
      [s1 - 0.16, s1, o0, o1],
      [s0, s0 + 0.16, o0, o1],
    ]) {
      box(s, t, o, q, 0, h - 0.05, '#aeb0ae');
      box(s - 0.01, t + 0.01, o - 0.01, q + 0.01, h - 0.05, h, '#bfc0bb');
    }
    B.flat([W(s0, o0), W(s0, o1 - 0.1), W(s1 - 0.1, o1 - 0.1), W(s1 - 0.1, o0)], h - 0.12, '#5f4f3b');
    stop([s0, o1], [s1, o1], [s1, o0]);
    // the heap: a low dome, and leaves lying on it
    const dome = (s, o) => {
      const d = Math.hypot((s - 27.2) / 1.9, (o - 1.5) / 1.25);
      return h - 0.14 + 0.62 * Math.max(0, 1 - d * d) * (1 + 0.14 * Math.sin(s * 5.1) * Math.cos(o * 6.3));
    };
    const N = 14;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 8; j++) {
        const s = (k) => 25.3 + (k * 3.8) / N,
          o = (k) => 0.4 + (k * 2.4) / 8,
          P = (a, b) => [s(a), o(b), dome(s(a), o(b))],
          m = dome(s(i), o(j)) - dome(s(i + 1), o(j)),
          w = dome(s(i), o(j)) - dome(s(i), o(j + 1));
        quad(
          P(i, j),
          P(i + 1, j),
          P(i + 1, j + 1),
          P(i, j + 1),
          [...v(m * 3.5, w * 3.3), 1],
          pick(['#6b563a', '#665137', '#705b3e']),
        );
      }
    for (let k = 0; k < 150; k++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()),
        s = 27.2 + Math.cos(a) * r * 1.75,
        o = 1.5 + Math.sin(a) * r * 1.1,
        z = dome(s, o) + 0.02,
        b = rnd() * 6.28,
        l = 0.07 + rnd() * 0.12,
        e = [Math.cos(b) * l, Math.sin(b) * l],
        t = rnd() * 0.09;
      quad(
        [s - e[0], o - e[1], z],
        [s + e[1] * 0.35, o - e[0] * 0.35, z + t],
        [s + e[0], o + e[1], z + t * 1.6],
        [s - e[1] * 0.35, o + e[0] * 0.35, z + t * 0.5],
        UP,
        pick(['#a58a5c', '#b79c6b', '#8d7146', '#7b8a4a', '#94794d']),
      );
    }
    // net: hangs over the corner at the grating and lies on the box behind the heap
    const NET = ['#17594a', '#1a6150', '#155244'],
      wave = (k) => 0.05 * Math.sin(k * 2.7) + 0.03 * Math.sin(k * 5.3);
    for (let s = 23.2; s < s1 - 0.05; s += 0.4) {
      const t = Math.min(s1 + 0.02, s + 0.4),
        q = (k, h0) => [k, o1 + 0.03 + Math.abs(wave(k)) * 0.5, h0],
        low = (k) => (k > 27.3 ? 0.08 : 0.42) + wave(k);
      quad(q(s, low(s)), q(t, low(t)), q(t, h + 0.03), q(s, h + 0.03), [...v(0, 1), 0.1], pick(NET));
      const z = (k, o) => h + 0.05 + (o < 2.6 && k < 25.6 ? 0.22 + wave(k + o) : 0);
      if (s < 25.6 || s > 28.4)
        for (const [a, b] of [
          [1.6, 2.4],
          [2.4, 3.13],
        ])
          quad([s, a, z(s, a)], [t, a, z(t, a)], [t, b, z(t, b)], [s, b, z(s, b)], UP, pick(NET));
    }
    B.cyl(...W(28.3, 2.35), h - 0.1, 0.055, 7.2, '#9a9078', 7, 0.045);
    for (let k = 1; k < 16; k++) B.cyl(...W(28.3, 2.35), h - 0.1 + k * 0.44, 0.06, 0.025, '#7d745e', 7);
  }
  // ---- heap of dry palm leaves and sticks between the drain and the palms: they lie across each other, the ends reach the ground
  {
    const mid = [23.9, 6.5];
    for (let k = 0; k < 170; k++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()),
        x = Math.cos(a) * r,
        y = Math.sin(a) * r,
        c = [mid[0] + x * 1.15, mid[1] + y * 0.62],
        z = 0.06 + 0.78 * (1 - r * r) * (0.3 + 0.7 * rnd()),
        b = rnd() * 6.28,
        l = 0.3 + rnd() * 0.45,
        tilt = (rnd() - 0.5) * 0.5,
        e = [Math.cos(b) * l, Math.sin(b) * l * 0.7],
        leaf = k % 4 === 0,
        w = leaf ? 0.07 + rnd() * 0.04 : 0.018 + rnd() * 0.014,
        f = [(-e[1] / l) * w, (e[0] / l) * w],
        h = [Math.max(0.03, z - tilt * l), Math.max(0.03, z + tilt * l)],
        col = leaf ? pick(['#7d6747', '#665338', '#8d774f']) : pick(['#a58a68', '#8a6d50', '#b29673', '#765c44', '#94795a']),
        bar = (up, n) =>
          quad(
            [c[0] - e[0] - f[0], c[1] - e[1] - f[1], h[0] + up],
            [c[0] + e[0] - f[0], c[1] + e[1] - f[1], h[1] + up],
            [c[0] + e[0] + f[0], c[1] + e[1] + f[1], h[1] + up],
            [c[0] - e[0] + f[0], c[1] - e[1] + f[1], h[0] + up],
            n,
            col,
          );
      bar(0.03, UP);
      bar(0, [0, 0, -1]);
    }
    stop([23.1, 6.15], [24.7, 6.9]);
    stop([23.1, 6.9], [24.7, 6.15]);
  }
  const m = B.mesh(M.paint);
  m.name = 'drain end at Gate 3';
  scene.add(m);
  // the scooter in front of the plant box
  const at = W(33.4, 2);
  solids.push(
    ...parkRow(scene, {
      from: at,
      to: at,
      n: 1,
      face: Math.atan2(-n[1] * 0.9 - u[1] * 0.45, -n[0] * 0.9 - u[0] * 0.45),
      h: 0.06,
      kinds: { scooter: 1 },
      seed: 13,
    }).walls,
  );
}
