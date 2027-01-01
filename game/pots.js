// Red flower pots along the paths, and the tall net at the south corner of the green ground.
// SEEN (campus video, Aug 2026, 5:55 to 6:05): red pots with feathery palms on both sides of the main road between the green ground and Mechanical.
// SEEN (same video, 16:50 to 17:33): big red pots with round bushes at the end of the institute, at the net of the sports ground and at the Architecture porch, and a group of palm pots in the open yard.
// SEEN (Google Maps photo, Nov 2026): palm pots and a green net on high posts behind the plan board. GUESS: the exact number of pots and the length of the net.
import * as THREE from 'three';
import { col, inside } from './build.js';
import { ROAD, FIELD, LIST } from './campus.js';
import { along, seg, dist } from './lay.js';
// [x, y, size, height above the ground]. details.js adds the pots at the doors
export const PALM = [],
  BUSH = [];
// the green ground from its south corner: K(s,o) = s metres along the main road side, o metres out of the ground; E(s,o) the same along the Admin side
const S = FIELD[1],
  way = (b) => {
    const l = Math.hypot(b[0] - S[0], b[1] - S[1]);
    return [(b[0] - S[0]) / l, (b[1] - S[1]) / l];
  },
  a1 = way(FIELD[2]),
  a2 = way(FIELD[0]);
export const K = (s, o) => [S[0] + a1[0] * s + a1[1] * o, S[1] + a1[1] * s - a1[0] * o],
  E = (s, o) => [S[0] + a2[0] * s - a2[1] * o, S[1] + a2[1] * s + a2[0] * o];

// one picture for all plants: a palm leaf on the left, a bunch of small leaves above right, plain white below right for the pot
function picture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  g.scale(2, 2);
  g.strokeStyle = '#a3a552';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(64, 255);
  g.lineTo(64, 12);
  g.stroke();
  for (let y = 250, i = 0; y > 14; y -= 5.2, i++)
    for (const s of [-1, 1]) {
      const w = (8 + 50 * Math.pow(Math.sin(Math.min(1, (256 - y) / 150) * 1.57), 0.8)) * (y < 70 ? 0.35 + y / 108 : 1),
        Y = y + (s > 0 ? 2.6 : 0);
      g.strokeStyle = ['#7f9e3c', '#9ab450', '#668432', '#8daa45'][i % 4];
      g.lineWidth = 2.9;
      g.beginPath();
      g.moveTo(64, Y);
      g.quadraticCurveTo(64 + s * w * 0.55, Y - w * 0.62, 64 + s * w, Y - w * 0.72);
      g.stroke();
    }
  let r = 5;
  const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 130; i++) {
    const a = R() * 6.28,
      d = Math.sqrt(R()) * 52;
    g.save();
    g.translate(192 + Math.cos(a) * d, 64 + Math.sin(a) * d);
    g.rotate(R() * 6.28);
    g.fillStyle = ['#4f7a34', '#658f42', '#3d6429', '#7f9d4c'][i % 4];
    g.beginPath();
    g.ellipse(0, 0, 8, 4, 0, 0, 6.3);
    g.fill();
    g.restore();
  }
  g.fillStyle = '#fff';
  g.fillRect(136, 136, 120, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// the pot is .5 m high and .7 m wide. bush: a round bush on a short stem, else a palm with long leaves
function shape(bush) {
  const p = [],
    n = [],
    u = [],
    c = [],
    ix = [],
    add = (q, m, w, h) => {
      const k = p.length / 3,
        z = col(h);
      q.forEach((v, i) => {
        p.push(...v);
        n.push(...(m[0].length ? m[i] : m));
        u.push(...w[i]);
        c.push(z.r, z.g, z.b);
      });
      ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    W = [
      [0.75, 0.2],
      [0.75, 0.2],
      [0.75, 0.2],
      [0.75, 0.2],
    ],
    N = 9;
  const ring = (y0, r0, y1, r1, h, flat) => {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832,
        b = ((i + 1) / N) * 6.2832,
        A = [Math.cos(a), 0, Math.sin(a)],
        B = [Math.cos(b), 0, Math.sin(b)],
        P = (v, r, y) => [v[0] * r, y, v[2] * r];
      add([P(A, r0, y0), P(A, r1, y1), P(B, r1, y1), P(B, r0, y0)], flat ? [0, 1, 0] : [A, A, B, B], W, h);
    }
  };
  ring(0, 0.23, 0.42, 0.32, '#ad4730');
  ring(0.4, 0.36, 0.5, 0.36, '#ba563c');
  ring(0.5, 0.36, 0.44, 0, '#4a3626', true);
  if (bush) {
    for (const e of [0, 1.57]) {
      const x = Math.cos(e) * 0.035,
        z = Math.sin(e) * 0.035;
      add(
        [
          [-x, 0.44, -z],
          [x, 0.44, z],
          [x, 1, z],
          [-x, 1, -z],
        ],
        [0, 0.5, 0.8],
        W,
        '#6b5a47',
      );
    }
    for (let k = 0; k < 11; k++) {
      const t = 1 - (2 * (k + 0.5)) / 11,
        q = Math.sqrt(1 - t * t),
        a = k * 2.4,
        d = [Math.cos(a) * q, t, Math.sin(a) * q],
        m = [d[0] * 0.42, 1.35 + t * 0.36, d[2] * 0.42],
        x = [-Math.sin(a), 0, Math.cos(a)],
        y = [-d[0] * t, q + 0.25, -d[2] * t],
        s = 0.44,
        Q = (i, j) => [0, 1, 2].map((e) => m[e] + x[e] * i * s + y[e] * j * s);
      add(
        [Q(-1, -1), Q(1, -1), Q(1, 1), Q(-1, 1)],
        [d[0] * 0.8, 0.45 + d[1] * 0.6, d[2] * 0.8],
        [
          [0.505, 0.505],
          [0.995, 0.505],
          [0.995, 0.995],
          [0.505, 0.995],
        ],
        t > 0 ? '#ffffff' : '#b9c4a8',
      );
    }
  } else
    for (let k = 0; k < 11; k++) {
      const a = k * 2.4,
        up = 1.45 - (k % 4) * 0.2,
        x = [-Math.sin(a), 0, Math.cos(a)],
        l = 0.78 + (k % 3) * 0.13;
      let r = 0.03,
        y = 0.46,
        e = up,
        w0 = 0.09;
      for (let i = 0; i < 2; i++) {
        const r1 = r + Math.cos(e) * l,
          y1 = y + Math.sin(e) * l,
          w1 = i ? 0.2 : 0.23,
          P = (r, y, w) => [Math.cos(a) * r + x[0] * w, y, Math.sin(a) * r + x[2] * w];
        add(
          [P(r, y, -w0), P(r, y, w0), P(r1, y1, w1), P(r1, y1, -w1)],
          [Math.cos(a) * 0.35, 0.93, Math.sin(a) * 0.35],
          [
            [0.01, i * 0.5],
            [0.49, i * 0.5],
            [0.49, i * 0.5 + 0.5],
            [0.01, i * 0.5 + 0.5],
          ],
          i ? '#ffffff' : '#cfd8b8',
        );
        r = r1;
        y = y1;
        w0 = w1;
        e -= 0.95;
      }
    }
  const g = new THREE.BufferGeometry();
  for (const [k, a, s] of [
    ['position', p, 3],
    ['normal', n, 3],
    ['uv', u, 2],
    ['color', c, 3],
  ])
    g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
  g.setIndex(ix);
  return g;
}
const near = (solids, x, y, r) =>
  solids.some(([a, b]) => {
    const p = seg(x, y, a, b);
    return Math.hypot(p[0] - x, p[1] - y) < r;
  });

export function plant({ scene, solids }) {
  // along the main road, from the Computer Science building to Architecture, in the gaps between the trees
  for (const s of [4.2, -4.2])
    for (const d of [0, 1.5]) {
      let i = 0;
      along(
        ROAD.main,
        7.5,
        (x, y, u) => {
          i++;
          x += u[0] * (1.5 + d);
          y += u[1] * (1.5 + d);
          if (
            y < -141 ||
            y > -64 ||
            near(solids, x, y, 0.95) ||
            Math.hypot(x + 19.9, y + 139.3) < 4.5 ||
            LIST.some((b) => inside(x, y, b.p) || dist(x, y, [...b.p, b.p[0]]) < 0.5)
          )
            return;
          /* the round number is the Computer Science door */ PALM.push([x, y, 0.74 + ((i * 7 + d * 4) % 5) * 0.06]);
        },
        s,
      );
    }
  // beside the steps at the south corner of the green ground
  for (const [s, o, k] of [
    [3.6, 3.3, 1.05],
    [4.5, 3.9, 0.9],
    [2.6, 3.8, 0.95],
    [11.6, 3.3, 1],
    [12.5, 3.9, 0.85],
    [-1.2, 4.3, 0.95],
  ])
    PALM.push([...K(s, o), k]);
  // both sides of the lane between the Polytechnic and the Architecture college, behind the speed breaker (SEEN, photo sent by the owner, January 2027)
  {
    const P = (s, o) => [-23.6 + 0.644 * s + 0.765 * o, -29.8 + 0.765 * s - 0.644 * o];
    for (let k = 0; k < 11; k++) PALM.push([...P(16.4 + k * 1.5, 0.55), 0.95 + ((k * 3) % 4) * 0.08]);
    for (let k = 0; k < 7; k++) PALM.push([...P(18.2 + k * 2.6, 8.15), 1 + ((k * 3) % 4) * 0.07]);
  }
  // the group in the yard between the institute, the sports complex and Architecture
  for (const [x, y, k] of [
    [0, 0, 1.3],
    [0.85, 0.3, 1.1],
    [-0.8, 0.35, 1.2],
    [0.3, -0.8, 1.15],
    [-0.5, -0.75, 1],
    [1.1, -0.55, 1.05],
    [-1.35, -0.35, 0.95],
  ])
    PALM.push([45.2 + x, 60 + y, k]);
  for (const p of [
    [51.2, 73.4, 1.35],
    [49.2, 72.6, 1.45],
    [55, 79.6, 1.2],
    [31, 22.8, 1.5],
  ])
    BUSH.push(p);
  const map = picture(),
    m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 }),
    o = new THREE.Object3D(),
    c = new THREE.Color();
  [
    [PALM, false],
    [BUSH, true],
  ].forEach(([l, b]) => {
    const g = new THREE.InstancedMesh(shape(b), m, l.length);
    l.forEach(([x, y, k = 1, h = 0], i) => {
      o.position.set(x, h + 0.03, -y);
      o.rotation.y = i * 2.1;
      o.scale.setScalar(k);
      o.updateMatrix();
      g.setMatrixAt(i, o.matrix);
      g.setColorAt(i, c.setScalar(0.86 + ((i * 5) % 7) * 0.025));
      if (h >= 0 && !near(solids, x, y, 0.25))
        solids.push([
          [x - 0.12 * k, y],
          [x + 0.12 * k, y],
        ]);
    });
    g.computeBoundingSphere();
    g.castShadow = g.receiveShadow = true;
    g.name = b ? 'bush pots' : 'palm pots';
    scene.add(g);
  });
}
// the net: posts and ropes go into the shared paint P
export function net(scene, P) {
  const L = 17.6,
    H = 7.6,
    O = -0.9,
    s0 = 1.4,
    c = document.createElement('canvas');
  c.width = c.height = 32;
  const q = c.getContext('2d');
  q.strokeStyle = '#2f7d5d';
  q.lineWidth = 3;
  q.strokeRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(L * 3.2, H * 3.2);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  for (let k = 0; k <= 4; k++) P.cyl(...E(s0 + (L * k) / 4, O), 0, 0.055, H + 0.15, '#3d6a58', 7, 0.05, false);
  for (const h of [0.35, 3.8, H - 0.02]) P.box(...E(s0 + L / 2, O), h, a2, L, 0.025, 0.025, '#3d6a58', true);
  const m = new THREE.Mesh(
      new THREE.PlaneGeometry(L, H - 0.35, 4, 1),
      new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false, roughness: 1 }),
    ),
    p = E(s0 + L / 2, O);
  m.position.set(p[0], 0.35 + (H - 0.35) / 2, -p[1]);
  m.rotation.y = Math.atan2(a2[1], a2[0]);
  m.name = 'corner net';
  scene.add(m);
}
