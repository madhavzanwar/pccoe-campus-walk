// The five gates and the wall round the campus. What stands on the street outside is in street.js.
// SEEN: Gate 1 (Mar 2026) sign in two steps with orange lines on thin cream columns, a red and white banner below it, guard cabin on the right, small way in on the left.
//  Gate 2 (Mar 2026) one sign "PIMPRI CHINCHWAD COLLEGE OF ENGINEERING", guard cabin on the left, blue-grey gates with white triangles.
//  Gate 3 (Feb 2025) the same shape, empty white board with an orange frame, gate of squares, a bank machine room on its right. Gate 4 (Mar 2026) round white columns, long board with a blue frame about 6 m up, two sliding gates of brown steel with white panels,
//  small open gate and guard cabin on the left below a white beam, a curved cream wall with a blue band and a green step on each side.
//  North-west corner (Nov 2021): stone wall of about 1 m with a light top. Street wall right of Gate 3 (Feb 2025): three white boards.
// GUESS: the words on the board of Gate 3 (the real one was empty), the side gate, the inner sides, the right end of Gate 4, the cream wall in the west and east.
// The big gates of Gate 4 slide open when you come near.
import { Batch, C, rnd } from './build.js';
import { BOUND, GATES } from './campus.js';
import { rise, settle } from './land.js';
import { SOUTH, NORTH, buildStreet, bar, slants, show, picture } from './street.js';
const CR = '#efe6cf',
  OR = '#e8962a',
  W = '#ecebe5',
  UP = [0, 0, 1];
// ---- all words of the gates on one picture. [x,y,w,h] on 1024 x 1024
const R = {
  four: [0, 0, 1024, 150],
  one: [0, 152, 1024, 104],
  hindi: [0, 258, 1024, 124],
  banner: [0, 384, 1024, 92],
  two: [0, 478, 1024, 190],
  three: [0, 670, 512, 124],
  left4: [0, 796, 512, 104],
  right4: [512, 796, 512, 104],
  n1: [514, 670, 254, 60],
  n2: [770, 670, 254, 60],
  n3: [514, 732, 254, 60],
  side: [770, 732, 254, 60],
  atm: [0, 902, 254, 60],
  look: [256, 902, 320, 74],
  park: [600, 902, 100, 100],
  white: [720, 910, 40, 40],
  fm: [880, 902, 122, 120],
  arch: [0, 964, 254, 60],
  mba: [256, 978, 254, 46],
};
function words() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#f3f2ec';
  g.fillRect(0, 0, 1024, 1024);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const put = (k, bg, l) => {
      const [x, y, w, h] = R[k];
      if (bg) {
        g.fillStyle = bg;
        g.fillRect(x, y, w, h);
      }
      for (const [t, cx, cy, s, ink, mw = 0.94] of l) {
        let z = s * h;
        g.font = `700 ${z}px Inter,Arial,sans-serif`;
        const m = g.measureText(t).width;
        if (m > w * mw) {
          z *= (w * mw) / m;
          g.font = `700 ${z}px Inter,Arial,sans-serif`;
        }
        g.fillStyle = ink;
        g.fillText(t, x + w * cx, y + h * cy);
      }
    },
    red = '#a32a26',
    ring = (x, y, r) => {
      g.fillStyle = '#3f6fae';
      g.beginPath();
      g.arc(x, y, r, 0, 6.3);
      g.fill();
      g.fillStyle = '#f3f2ec';
      g.beginPath();
      g.arc(x, y, r * 0.72, 0, 6.3);
      g.fill();
      g.fillStyle = '#c98a3a';
      g.beginPath();
      g.arc(x, y, r * 0.4, 0, 6.3);
      g.fill();
    };
  put('four', '', [
    ['PIMPRI CHINCHWAD EDUCATION TRUST', 0.56, 0.36, 0.5, '#7d2a2a', 0.82],
    [
      'PIMPRI CHINCHWAD POLYTECHNIC  |  PIMPRI CHINCHWAD COLLEGE OF ENGINEERING  |  PUNE BUSINESS SCHOOL',
      0.56,
      0.68,
      0.13,
      '#27406e',
      0.82,
    ],
    ['S. B. PATIL INSTITUTE OF MANAGEMENT  |  S. B. PATIL COLLEGE OF ARCHITECTURE & DESIGN', 0.56, 0.84, 0.13, '#27406e', 0.7],
  ]);
  ring(70, 75, 46);
  put('one', '', [
    ["PCET'S", 0.5, 0.2, 0.26, '#3b4f86'],
    ['PUNE BUSINESS SCHOOL', 0.5, 0.62, 0.56, red, 0.8],
  ]);
  put('hindi', '#eee3c6', [['पिंपरी चिंचवड पॉलिटेक्निक', 0.5, 0.52, 0.56, '#6d3a24', 0.8]]);
  put('banner', '#f7f5f0', [['S. B. PATIL COLLEGE OF ARCHITECTURE AND DESIGN', 0.5, 0.54, 0.5, '#c0272d']]);
  put('two', '', [
    ['PIMPRI CHINCHWAD', 0.5, 0.3, 0.34, red, 0.8],
    ['COLLEGE OF ENGINEERING', 0.5, 0.7, 0.34, red, 0.8],
  ]);
  put('three', '', [['GATE 3', 0.5, 0.54, 0.6, red]]);
  put('left4', '#e4dfd2', [
    ['पिंपरी चिंचवड एज्युकेशन ट्रस्ट', 0.43, 0.32, 0.3, '#b3322c', 0.6],
    ['पिंपरी चिंचवड पॉलिटेक्निक  |  एस. बी. पाटील कॉलेज ऑफ आर्किटेक्चर अँड डिझाईन', 0.5, 0.67, 0.12, '#27406e', 0.92],
  ]);
  put('right4', '#e4dfd2', [['PIMPRI CHINCHWAD EDUCATION TRUST', 0.56, 0.36, 0.24, '#b3322c', 0.8]]);
  ring(34, 829, 18);
  ring(546, 833, 18);
  put('arch', '', [
    ['S. B. PATIL COLLEGE OF', 0.5, 0.28, 0.36, '#c0272d'],
    ['ARCHITECTURE AND DESIGN', 0.5, 0.72, 0.36, '#c0272d'],
  ]);
  put('mba', '', [
    ['S. B. PATIL INSTITUTE', 0.5, 0.28, 0.4, '#c0272d'],
    ['OF MANAGEMENT', 0.5, 0.74, 0.4, '#c0272d'],
  ]);
  {
    const [x, y, w, h] = R.fm,
      k = g.createLinearGradient(0, y, 0, y + h);
    k.addColorStop(0, '#5a1a1c');
    k.addColorStop(0.55, '#2a1620');
    k.addColorStop(1, '#14182c');
    g.fillStyle = k;
    g.fillRect(x, y, w, h);
    g.fillStyle = '#2458b0';
    g.beginPath();
    g.arc(x + w / 2, y + h * 0.44, 43, 0, 6.3);
    g.fill();
    put('fm', '', [
      ['INFINITY', 0.5, 0.39, 0.15, '#ffffff', 0.6],
      ['90.4 FM', 0.5, 0.56, 0.13, '#ffffff', 0.5],
    ]);
  }
  for (const [k, t] of [
    ['n1', 'GATE NO. 1'],
    ['n2', 'GATE NO. 2'],
    ['n3', 'GATE 3'],
    ['side', 'SIDE GATE'],
  ])
    put(k, '#f0e7d0', [[t, 0.5, 0.54, 0.56, '#7a5a2c']]);
  put('atm', '#1f5fae', [['ATM', 0.5, 0.54, 0.7, '#ffffff']]);
  put('look', '#17181a', [['LOOK AND PROCEED', 0.5, 0.54, 0.5, '#ffffff']]);
  {
    const [x, y, w] = R.park,
      m = [x + w / 2, y + w / 2];
    put('park', '#efeee9', [['P', 0.5, 0.54, 0.6, '#222222']]);
    g.strokeStyle = '#c4281f';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(...m, 40, 0, 6.3);
    g.stroke();
    g.beginPath();
    g.moveTo(m[0] - 28, m[1] - 28);
    g.lineTo(m[0] + 28, m[1] + 28);
    g.stroke();
  }
  return c;
}

// ---- Gate 4. Everything here stands level at the height of the yard in front, because the road behind it drops. One mesh, and one for each big gate
const BR = '#7b6657',
  CREAM = '#e4dfd2',
  PANEL = '#eceae3';
// a batch for the picture with the words: what has no words shows the white part of it
const plain = () => {
  const B = new Batch(),
    q = B.quad.bind(B),
    [x, y, w, h] = R.white,
    uv = [(x + w / 2) / 1024, 1 - (y + h / 2) / 1024];
  B.quad = (...a) => {
    q(...a);
    B.u.splice(-8, 8, ...uv, ...uv, ...uv, ...uv);
  };
  return B;
};
// slanted bars that fill a shape [[x,y]..] without inner corners. dir 1 = /, -1 = \, w = distance along x
const hatch = (p, dir, w, f) => {
  const k = p.map(([x, y]) => x - dir * y);
  for (let c = Math.ceil((Math.min(...k) + 0.03) / w) * w; c < Math.max(...k) - 0.03; c += w) {
    const hit = [];
    p.forEach((a, i) => {
      const j = (i + 1) % p.length,
        b = p[j],
        t = (c - k[i]) / (k[j] - k[i]);
      if (t >= 0 && t < 1) hit.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    });
    if (hit.length > 1 && Math.abs(hit[0][0] - hit[1][0]) > 0.05) f(hit[0], hit[1]);
  }
};
function gate4({ scene, pr, frame, mat }) {
  const G = plain(),
    [x0, y0] = GATES.find((g) => g[0] === 'Gate 4').slice(1),
    U = [-0.977, -0.214],
    f = frame(x0, y0, U, G),
    { P, V, out, back } = f,
    level = rise(...P(0, 1)),
    LOW = -0.5, // this deep below the yard, for the places where the ground is lower
    M = 3.5, // half of the way in
    LEN = M + 0.02,
    TOP = 1.98;
  const post = (s, o, h, r, H, c = PANEL, r2 = r) => G.cyl(...P(s, o), h, r, H, c, 14, r2, r2 !== r || h > 0),
    face = (s0, s1, h0, h1, o, c) => G.quad(V(s0, o, h0), V(s1, o, h0), V(s1, o, h1), V(s0, o, h1), out, c),
    // flat bar on both sides of a gate that is 2 * t thick
    steel = (B, o, a, b, w, t = 0.022, c = BR) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        x = ((b[1] - a[1]) / l) * (w / 2),
        y = ((b[0] - a[0]) / l) * (w / 2);
      for (const e of [1, -1])
        B.quad(
          V(a[0] - x, o + e * t, a[1] + y),
          V(b[0] - x, o + e * t, b[1] + y),
          V(b[0] + x, o + e * t, b[1] - y),
          V(a[0] + x, o + e * t, a[1] - y),
          e > 0 ? out : back,
          c,
        );
    };
  // ---- the two big gates. Drawn for the left one, x from its outer end, y from its lower edge. The right one is its mirror picture
  const wing = (e, o) => {
    const B = plain(),
      H = TOP - 0.1,
      at = ([x, y]) => [e * (M - x), y + 0.1],
      line = (a, b, w = 0.028) => steel(B, o, at(a), at(b), w),
      L = LEN,
      m = H + 0.87, // the big white panel meets the upper edge here
      side = [
        [0, 0],
        [0.28, 0],
        [1.04, 0.76],
        [0, 1.8],
      ],
      mid = [
        [L, 0],
        [L, H],
        [m, H],
        [2.07, 1.2],
        [3.27, 0],
      ],
      roof = [
        [2.75 - H, H],
        [1.81, 0.94],
        [2.07, 1.2],
        [m, H],
      ],
      foot = [
        [0.28, 0],
        [1.97, 0],
        [1.125, 0.845],
      ],
      rest = [
        [1.97 - H, H],
        [2.75 - H, H],
        [2.75, 0],
        [1.97, 0],
      ],
      gap = [
        [1.81, 0.94],
        [2.07, 1.2],
        [3.27, 0],
        [2.75, 0],
      ];
    for (const q of [side, mid]) {
      for (let i = 1; i < q.length - 1; i++)
        for (const k of [1, -1])
          B.quad(...[q[0], q[i], q[i + 1], q[i + 1]].map((c) => V(at(c)[0], o + k * 0.008, at(c)[1])), k > 0 ? out : back, PANEL);
      q.forEach((a, i) => line(a, q[(i + 1) % q.length], 0.045));
    }
    for (const q of [side, mid, rest, gap]) hatch(q, -1, 0.25, line);
    for (const q of [roof, foot]) hatch(q, 1, 0.25, line);
    line([2.75 - H, H], [2.75, 0], 0.04);
    line([1.125, 0.845], [1.97, 0], 0.04);
    // frame with four sides
    for (const h of [0, H]) B.box(...P(e * (M - L / 2), o), h + 0.07, f.u, L, 0.06, 0.06, BR, true);
    for (const x of [0.03, L - 0.03]) B.box(...P(e * (M - x), o), 0.07, f.u, 0.06, 0.06, H + 0.06, BR);
    const mesh = settle(B.mesh(mat), level);
    mesh.name = 'gate 4 wing';
    // both slide to the right, behind the small gate there. Closed when you look from the street, open from 5.5 m
    mesh.onBeforeRender = (r, s, cam) => {
      const d = Math.hypot(cam.position.x - x0, cam.position.z + y0),
        k = Math.max(0, Math.min(1, (9.5 - d) / 4)),
        go = k * k * (3 - 2 * k) * (e > 0 ? LEN : 2 * LEN);
      mesh.position.set(U[0] * go, 0, -U[1] * go);
    };
    scene.add(mesh);
  };
  wing(-1, -0.36);
  wing(1, -0.24);
  // ---- round columns and the long board with the blue frame
  for (const e of [-1, 1]) {
    for (const o of [-0.62, 0.62]) post(e * (M + 0.2), o, LOW, 0.19, 6 - LOW);
    f.stop([e * (M + 0.2), -0.75], [e * (M + 0.2), 0.75]);
    f.box(e * (M + 0.04), 0.02, LOW, 0.12, 0.12, 2.1 - LOW, BR);
    f.box(e * (M + 0.04), 0.02, 2.1, 0.2, 0.2, 0.08, BR);
  }
  f.board(5.95, 0.12, [4.55, 0.85], [4.55, 0.85], W);
  f.board(6.07, 1.6, [4.65, 0.5], [4.65, 0.5], '#1f5fae');
  for (const e of [1, -1]) {
    const q = (s, h) => V(e * s, e * 0.53, h);
    show(G, q(-4.48, 6.24), q(4.48, 6.24), q(4.48, 7.5), q(-4.48, 7.5), e > 0 ? out : back, R.four);
  }
  // white beam with brown edges over a small gate
  const beam = (s0, s1) => {
    const s = (s0 + s1) / 2,
      l = s1 - s0;
    f.box(s, 0, 2.98, l + 0.06, 2.06, 0.1, BR, true);
    f.box(s, 0, 3.08, l, 2, 0.5, PANEL);
    f.box(s, 0, 3.58, l + 0.08, 2.08, 0.08, BR);
  };
  beam(-7.1, -3.36);
  beam(3.36, 7.2);
  // ---- left: small gate, it stands open
  for (const o of [-0.62, 0.62]) post(-5.38, o, LOW, 0.2, 2.98 - LOW);
  for (const s of [-5.21, -3.88]) f.box(s, -0.62, LOW, 0.1, 0.16, 2.98 - LOW, PANEL);
  f.box(-4.55, -0.62, 2.82, 1.4, 0.16, 0.16, PANEL, true);
  for (const h of [0.12, 1.94]) f.box(-3.95, -0.35, h, 0.05, 1.3, 0.06, BR, true);
  for (const o of [-0.98, -0.35, 0.28]) f.box(-3.95, o, 0.12, 0.05, 0.05, 1.88, BR);
  for (let k = 0; k < 7; k++) f.box(-3.95, -0.88 + k * 0.18, 0.16, 0.03, 0.03, 1.8, BR);
  // guard cabin with glass above and a grille below
  f.box(-6.25, -0.34, LOW, 1.65, 1.92, 2.98 - LOW, CREAM);
  f.stop([-7.07, 0.62], [-5.4, 0.62], [-5.4, -1.3], [-7.07, -1.3], [-7.07, 0.62]);
  face(-7, -6.12, 0.9, 2.92, 0.65, '#978c7e');
  for (const [a, b] of [
    [0.97, 1.82],
    [1.92, 2.85],
  ])
    face(-6.93, -6.19, a, b, 0.665, a > 1.5 ? '#7d8d8f' : '#4a5356');
  f.box(-6.56, 0.7, 0.84, 1, 0.16, 0.06, '#978c7e', true);
  for (let k = 0; k < 6; k++) face(-6.9 + k * 0.136 - 0.008, -6.9 + k * 0.136 + 0.008, 0.95, 1.84, 0.72, '#a59a8b');
  for (let k = 0; k < 8; k++) face(-6.95, -6.17, 1 + k * 0.11, 1.014 + k * 0.11, 0.725, '#a59a8b');
  face(-6.57, -6.55, 1.92, 2.85, 0.68, '#978c7e');
  G.quad(V(-6.7, -1.31, 0), V(-5.8, -1.31, 0), V(-5.8, -1.31, 2.1), V(-6.7, -1.31, 2.1), back, '#6f5b4d');
  for (const h of [0.42, 0.54, 0.78]) face(-7.07, -5.43, h, h + 0.022, 0.635, '#574e45');
  // ---- right: small gate, closed
  for (const o of [-0.62, 0.62]) post(7, o, LOW, 0.19, 2.98 - LOW);
  {
    const [a, b] = [3.92, 6.8],
      c = (a + b) / 2,
      l = (p, q) => steel(G, 0.1, p, q, 0.028);
    for (const h of [0.13, TOP]) f.box(c, 0.1, h - 0.03, b - a, 0.05, 0.06, BR, true);
    for (const s of [a, c, b]) f.box(s, 0.1, 0.1, 0.06, 0.05, TOP - 0.1, BR);
    hatch(
      [
        [a, 0.13],
        [c, 0.13],
        [c, TOP],
        [a, TOP],
      ],
      1,
      0.25,
      l,
    );
    hatch(
      [
        [c, 0.13],
        [b, 0.13],
        [b, TOP],
        [c, TOP],
      ],
      -1,
      0.25,
      l,
    );
    f.stop([M + 0.2, 0], [7.1, 0]);
  }
  // ---- curved wall with a sign, dark lines, a blue band, brown steel on top and a green step in front
  for (const [e, k, from] of [
    [-1, 'left4', 7.07],
    [1, 'right4', 7.1],
  ]) {
    const N = 8,
      c = R[k],
      q = (t) => [e * (from + t * (13.2 - from)), 0.62 - 0.45 * t + Math.sin(t * Math.PI) * 0.55],
      // the green step has round ends. On the left it starts below the cabin
      z0 = e < 0 ? 5.45 : 7.1,
      z = (t) => {
        const s = z0 + t * (13 - z0),
          o = q(Math.max(0, (s - from) / (13.2 - from)))[1];
        return [e * s, o, o + 1.05 * Math.max(0, Math.sin(t * Math.PI)) ** 0.45];
      };
    for (let i = 0; i < N; i++) {
      const [a, b] = [q(i / N), q((i + 1) / N)].sort((x, y) => x[0] - y[0]),
        t0 = e > 0 ? i / N : 1 - (i + 1) / N,
        X = (p, o, h) => V(p[0], p[1] + o, h),
        F = (o, h0, h1, n, cc) => G.quad(X(a, o, h0), X(b, o, h0), X(b, o, h1), X(a, o, h1), n, cc);
      F(0, LOW, 0.5, out, CREAM);
      show(G, X(a, 0, 0.5), X(b, 0, 0.5), X(b, 0, 2), X(a, 0, 2), out, [c[0] + c[2] * t0, c[1], c[2] / N, c[3]]);
      for (const h of [0.42, 0.54, 0.78, 0.88, 1.8, 1.9]) F(0.012, h, h + 0.022, out, '#574e45');
      F(0.05, 2, 2.2, out, '#1f4fa3');
      G.quad(X(a, 0.05, 2.2), X(b, 0.05, 2.2), X(b, -0.3, 2.2), X(a, -0.3, 2.2), UP, '#1f4fa3');
      G.quad(X(a, 0.05, 2), X(b, 0.05, 2), X(b, 0, 2), X(a, 0, 2), [0, 0, -1], '#1f4fa3');
      F(-0.3, LOW, 2.2, back, CREAM);
    }
    f.stop(...Array.from({ length: 5 }, (_, i) => q(i / 4)));
    const n = 12;
    for (let i = 0; i < n; i++) {
      const [a, b] = [z(i / n), z((i + 1) / n)].sort((x, y) => x[0] - y[0]);
      G.quad(V(a[0], a[1], 0.3), V(b[0], b[1], 0.3), V(b[0], b[2], 0.3), V(a[0], a[2], 0.3), UP, '#33523a');
      G.quad(V(a[0], a[2], LOW), V(b[0], b[2], LOW), V(b[0], b[2], 0.3), V(a[0], a[2], 0.3), out, '#83756a');
    }
    f.stop(...Array.from({ length: 6 }, (_, i) => z(i / 5)).map(([s, a, b]) => [s, Math.max(a, b - 0.4)]));
    const s0 = e < 0 ? -13.1 : 7.3,
      s1 = e < 0 ? -7.2 : 13.1,
      w = (s1 - s0) / 3;
    for (let i = 0; i <= 3; i++) f.box(s0 + i * w, 0.05, 2, 0.08, 0.08, 0.98, BR);
    for (const h of [2.28, 2.94]) f.box((s0 + s1) / 2, 0.05, h, s1 - s0, 0.04, 0.05, BR, true);
    for (let i = 0; i < 6; i++) {
      const a = s0 + (i * w) / 2,
        b = a + w / 2;
      hatch(
        [
          [a, 2.3],
          [b, 2.3],
          [b, 2.96],
          [a, 2.96],
        ],
        i % 2 ? -1 : 1,
        0.3,
        (p, r) => steel(G, 0.05, p, r, 0.028),
      );
    }
  }
  // ---- board of the college radio (no logo) and the lamp behind it
  f.box(-7.55, 0.34, 2.2, 0.36, 0.1, 0.4, '#b5aea2');
  f.box(-7.55, 0.42, 2.5, 0.86, 0.08, 0.84, '#221a1c', true);
  show(G, V(-7.95, 0.465, 2.53), V(-7.15, 0.465, 2.53), V(-7.15, 0.465, 3.31), V(-7.95, 0.465, 3.31), out, R.fm);
  post(-7.55, 0.15, 2.2, 0.045, 1.26, '#2b2a2a');
  post(-7.55, 0.15, 3.42, 0.09, 0.1, '#2b2a2a', 0.12);
  post(-7.55, 0.15, 3.52, 0.11, 0.34, '#f1efe8', 0.29);
  post(-7.55, 0.15, 3.86, 0.32, 0.14, '#4a4744', 0.07);
  post(-7.55, 0.15, 4, 0.03, 0.12, '#2b2a2a');
  // small plate in red and blue on the wall
  f.box(-7.9, 0.85, 1.52, 0.8, 0.09, 0.22, '#27408c', true);
  face(-8.3, -7.95, 1.52, 1.74, 0.9, '#b22f35');
  // ---- posts of the barriers: black with a brown front. Their arms are not there
  for (const s of [-3.42, 6.1]) {
    const o = 1.35;
    f.box(s, o, LOW, 0.42, 0.3, 1.12 - LOW, '#1d1d1e');
    face(s - 0.14, s + 0.14, 0.02, 1.12, o + 0.156, '#94693c');
    f.box(s, o, 1.12, 0.44, 0.32, 0.05, '#94693c');
    f.stop([s - 0.1, o], [s + 0.1, o]);
  }
  // ---- empty white board behind the small gate
  f.box(-4.62, -4.6, 1.3, 1.75, 0.06, 1.5, '#d9dad8', true);
  face(-5.48, -3.76, 1.32, 2.78, -4.565, '#f6f6f3');
  for (const s of [-5.45, -3.79]) f.box(s, -4.66, -2, 0.07, 0.07, 4.8, '#8b8f90');
  f.stop([-5.45, -4.65], [-3.79, -4.65]);
  const m = settle(G.mesh(mat), level);
  m.name = 'gate 4';
  scene.add(m);
}

// the walls of the other sides start this deep, their stones have these colours
const LOW = -0.25,
  STONES = ['#8b8780', '#848079', '#928d84', '#87827a', '#8f8a80'];
export function buildGates({ scene, pr, solids }) {
  const S = new Batch();
  // ---- a gate seen from outside: s = metres to the right of the middle, o = metres towards the street
  const frame = (x, y, u, B = pr) => {
    const n = [u[1], -u[0]],
      P = (s, o = 0) => [x + u[0] * s + n[0] * o, y + u[1] * s + n[1] * o],
      V = (s, o, h) => [...P(s, o), h];
    const box = (s, o, h, l, d, H, c, low = false) => B.box(...P(s, o), h, u, l, d, H, c, low),
      out = [n[0], n[1], 0],
      back = [-n[0], -n[1], 0],
      stop = (...q) => {
        for (let i = 0; i < q.length - 1; i++) solids.push([P(...q[i]), P(...q[i + 1])]);
      };
    // a board that gets wider to the top: b,t = [half length, half depth] below and above
    const board = (h, H, b, t, c) => {
      const q = (s, o, z) => V(s * (z ? t[0] : b[0]), o * (z ? t[1] : b[1]), h + (z ? H : 0));
      for (const e of [-1, 1]) {
        B.quad(q(-1, e, 0), q(1, e, 0), q(1, e, 1), q(-1, e, 1), e > 0 ? out : back, c);
        B.quad(q(e, -1, 0), q(e, 1, 0), q(e, 1, 1), q(e, -1, 1), [u[0] * e, u[1] * e, 0], c);
      }
      B.quad(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), UP, c);
      B.quad(q(-1, -1, 0), q(1, -1, 0), q(1, 1, 0), q(-1, 1, 0), [0, 0, -1], c);
    };
    // words on both sides of such a board. m = free edge
    const text = (cell, h, H, b, t, m, faces = [1, -1]) => {
      for (const e of faces) {
        const f = (s, k) => {
          const a = b[0] + (t[0] - b[0]) * k,
            d = b[1] + (t[1] - b[1]) * k;
          return V(e * s * (a - m), e * (d + 0.03), h + H * k);
        };
        show(S, f(-1, m / H), f(1, m / H), f(1, 1 - m / H), f(-1, 1 - m / H), e > 0 ? out : back, R[cell]);
      }
    };
    const slab = (s, o, h, l, d, c = CR, edge = OR) => {
      box(s, o, h, l, d, 0.1, edge, true);
      box(s, o, h + 0.1, l - 0.06, d - 0.06, 0.2, c);
      box(s, o, h + 0.3, l, d, 0.08, edge);
    };
    // steel gate that stands open, along the inner side of the way. s = where, L = length, style: tri = white triangles
    const leaf = (s, L, H, c, style, o0 = -0.7) => {
      const a = (t, h) => V(s, o0 - t, h),
        nn = [u[0], u[1], 0],
        br = (p, q, w) => bar(B, a(...p), a(...q), nn, w, c);
      for (const h of [0.14, H]) br([0, h], [L, h], 0.06);
      for (const t of [0, L / 2, L]) br([t, 0.05], [t, H + 0.03], 0.06);
      if (style === 'square') {
        for (let t = 0.3; t < L; t += 0.3) br([t, 0.14], [t, H], 0.025);
        for (let h = 0.4; h < H; h += 0.3) br([0, h], [L, h], 0.025);
      } else {
        slants(0, L / 2, 0.14, H, 0.2, 1, (p, q) => br(p, q, 0.03));
        slants(L / 2, L, 0.14, H, 0.2, -1, (p, q) => br(p, q, 0.03));
        if (style)
          for (const [p, q, r] of style === 'tri'
            ? [
                [
                  [0, H],
                  [L / 2, H],
                  [L / 4, H - L / 4],
                ],
                [
                  [L / 2, H],
                  [L, H],
                  [L * 0.75, H - L / 4],
                ],
                [
                  [L * 0.26, 0.14],
                  [L * 0.74, 0.14],
                  [L / 2, 0.14 + L * 0.24],
                ],
              ]
            : [
                [
                  [0, H],
                  [L * 0.4, H],
                  [0, H - L * 0.4],
                ],
                [
                  [L, H],
                  [L * 0.6, H],
                  [L, H - L * 0.4],
                ],
              ])
            for (const e of [-1, 1])
              B.quad(
                ...[p, q, r, r].map((k) => {
                  const w = a(...k);
                  return [w[0] + u[0] * 0.02 * e, w[1] + u[1] * 0.02 * e, w[2]];
                }),
                [u[0] * e, u[1] * e, 0],
                style === 'tri' ? '#eef0ee' : '#d9cdb4',
              );
      }
      solids.push([P(s, o0), P(s, o0 - L)]);
    };
    // small closed gate across the side way
    const wicket = (s0, s1, H, c) => {
      const a = (t, h) => V(t, 0.1, h),
        br = (p, q, w) => bar(B, a(...p), a(...q), out, w, c);
      for (const h of [0.14, H]) br([s0, h], [s1, h], 0.05);
      for (const t of [s0 + 0.03, s1 - 0.03]) br([t, 0.05], [t, H], 0.05);
      slants(s0, s1, 0.14, H, 0.2, 1, (p, q) => br(p, q, 0.03));
    };
    // guard cabin with a window to the street, one to the way in, and a flat roof
    const cabin = (s, l, d, c = CR, edge = OR, roof = true) => {
      box(s, 0, 0, l, d, 2.55, c);
      box(s, 0, 0, l + 0.04, d + 0.04, 0.3, '#b9a98c');
      const e = Math.sign(s) || 1,
        win = (p, q, nn) => {
          const m = (f, g) => [p[0] + (q[0] - p[0]) * f + nn[0] * g, p[1] + (q[1] - p[1]) * f + nn[1] * g];
          B.quad([...m(-0.05, 0.02), 1], [...m(1.05, 0.02), 1], [...m(1.05, 0.02), 2.2], [...m(-0.05, 0.02), 2.2], nn, '#f0efe9');
          for (const [a, b] of [
            [0, 0.47],
            [0.53, 1],
          ])
            B.quad([...m(a, 0.045), 1.08], [...m(b, 0.045), 1.08], [...m(b, 0.045), 2.12], [...m(a, 0.045), 2.12], nn, '#2f3a40');
        };
      win(P(s - l * 0.32, d / 2), P(s + l * 0.32, d / 2), out);
      win(P(s - (e * l) / 2, -d * 0.25), P(s - (e * l) / 2, d * 0.3), [-u[0] * e, -u[1] * e, 0]);
      if (roof) slab(s, 0, 2.55, l + 1, d + 1, c, edge);
      stop([s - l / 2, -d / 2], [s + l / 2, -d / 2], [s + l / 2, d / 2], [s - l / 2, d / 2], [s - l / 2, -d / 2]);
    };
    return {
      P,
      V,
      u,
      n,
      out,
      back,
      box,
      stop,
      board,
      text,
      slab,
      leaf,
      wicket,
      cabin,
      column: (s, o, H, c, w = 0.36) => {
        box(s, o, 0, w, w, H, c);
        box(s, o, 0, w + 0.03, w + 0.03, 0.35, '#b8a78c');
      },
    };
  };
  const at = (k) => GATES.find((g) => g[0] === k).slice(1),
    plate = (f, cell, s, o, h, w, H) =>
      show(S, f.V(s - w / 2, o, h), f.V(s + w / 2, o, h), f.V(s + w / 2, o, h + H), f.V(s - w / 2, o, h + H), f.out, R[cell]);
  // way in on one side: roof on a post at its far end, small gate below. e = -1 left, 1 right
  const sideway = (f, e, w, L, c, edge, steel) => {
    const a = w / 2 + 0.36,
      b = w / 2 + L;
    for (const o of [-0.6, 0.6]) f.column(e * (b - 0.2), o, 2.55, c);
    f.slab((e * (a + b - 0.1)) / 2, 0, 2.55, b - a + 0.7, 2.2, c, edge);
    f.wicket(Math.min(e * a, e * (b - 0.36)), Math.max(e * a, e * (b - 0.36)), 1.95, steel);
    f.stop([e * (w / 2 + 0.1), 0], [e * b, 0]);
  };
  const pair = (f, w, H, c) => {
    for (const e of [-1, 1]) {
      for (const o of [-0.62, 0.62]) f.column(e * (w / 2 + 0.12), o, H, c);
      f.stop([e * (w / 2 + 0.12), -0.7], [e * (w / 2 + 0.12), 0.7]);
    }
  };
  // Gate 1 from the campus side: plain boards with a round emblem, dark lines on the lower one, a cream hut with an orange roof, an open shed with a tin roof, a generator and a store room, red pots with palms
  // SEEN (campus video still sent by a contributor, 31 December 2026). GUESS: depth and length of the shed, all sizes
  const inside1 = (f) => {
    const face = (s, t, o, h, k, c) => pr.quad(f.V(t, o, h), f.V(s, o, h), f.V(s, o, k), f.V(t, o, k), f.back, c);
    for (const s of [-3.6, -1.8, 0, 1.8, 3.6]) face(s - 0.03, s + 0.03, -1.07, 5.26, 6.24, '#5d5347');
    for (let i = 0; i < 12; i++) {
      const q = (a, d) => f.V(Math.cos(a) * d, -1.06, 6.87 + Math.sin(a) * d),
        a = (i * Math.PI) / 6;
      pr.quad(q(a, 0), q(a, 0.42), q(a + 0.26, 0.47), q(a + 0.52, 0.42), f.back, i % 2 ? '#d99a55' : '#cf8f4b');
    }
    // hut
    {
      const [s, o, w] = [-9.6, -5.4, 2],
        roof = 2.55,
        top = f.V(s, o, 3.2),
        c = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => f.V(s + a * 1.3, o + b * 1.3, roof));
      f.box(s, o, 0.12, w, w, roof - 0.12, '#ecdcae');
      for (let h = 0.35; h < 2.5; h += 0.26) f.box(s, o, h, w + 0.02, w + 0.02, 0.025, '#cdbb88');
      for (const a of [-1, 1]) for (const b of [-1, 1]) f.box(s + a * (w / 2), o + b * (w / 2), 0, 0.12, 0.12, roof, '#e2a644');
      face(s - 0.72, s + 0.72, o - w / 2 - 0.02, 1.15, 1.95, '#2d3335');
      for (const e of [1, -1])
        pr.quad(
          f.V(s + (w / 2 + 0.02) * e, o - 0.7, 1.15),
          f.V(s + (w / 2 + 0.02) * e, o + 0.7, 1.15),
          f.V(s + (w / 2 + 0.02) * e, o + 0.7, 1.95),
          f.V(s + (w / 2 + 0.02) * e, o - 0.7, 1.95),
          [f.u[0] * e, f.u[1] * e, 0],
          '#2d3335',
        );
      f.box(s + w / 2 + 0.25, o, 1.02, 0.5, 1.5, 0.06, '#e2a644', true);
      f.box(s, o, roof - 0.06, 2.6, 2.6, 0.08, '#d9983a', true);
      c.forEach((p, i) => {
        const q = c[(i + 1) % 4],
          m = [(p[0] + q[0]) / 2 - top[0], (p[1] + q[1]) / 2 - top[1]];
        pr.quad(p, q, top, top, [m[0] * 0.45, m[1] * 0.45, 0.9], i % 2 ? '#e0a03f' : '#d6943a');
      });
      f.stop([s - 1.05, o - 1.05], [s + 1.05, o - 1.05], [s + 1.05, o + 1.05], [s - 1.05, o + 1.05], [s - 1.05, o - 1.05]);
    }
    // shed along the street wall
    {
      const [a, b, back, front] = [-20.5, -8, -0.7, -5.2],
        n = 25;
      for (let k = 0; k < n; k++) {
        const s = a + ((b - a) * k) / n,
          t = a + ((b - a) * (k + 1)) / n,
          c = k % 2 ? '#a9adad' : '#8b9091';
        for (const e of [1, -1]) {
          const z = e < 0 ? -0.03 : 0;
          pr.quad(
            f.V(s, back + 0.3, 2.95 + z),
            f.V(t, back + 0.3, 2.95 + z),
            f.V(t, front - 0.4, 3.3 + z),
            f.V(s, front - 0.4, 3.3 + z),
            [0, 0, e],
            c,
          );
        }
        face(s, t, back, 0, 2.95, k % 2 ? '#77726a' : '#6d6861');
      }
      for (let s = a + 0.1; s <= b; s += 4.1) f.box(s, front, 0, 0.09, 0.09, 3.26, '#a4a8a8');
      f.box((a + b) / 2, front, 3.16, b - a, 0.08, 0.1, '#9a9e9e', true);
      // store room of sheets at the far end
      f.box(a + 1.7, (back + front) / 2, 0, 3.4, front - back, 2.9, '#cfc6ad');
      for (let k = 0; k < 11; k++) face(a + 0.1 + k * 0.3, a + 0.22 + k * 0.3, front - 0.02, 0, 2.85, '#bcb299');
      // orange generator on a base
      const [g, o] = [-13.4, -2.9];
      f.box(g, o, 0, 3.6, 1.5, 0.15, '#8d8a82');
      f.box(g, o, 0.15, 3.5, 1.4, 1.65, '#e8a01c');
      f.box(g, o, 1.8, 3.6, 1.5, 0.07, '#d8921a');
      for (const s of [-1.1, 0, 1.1]) {
        face(g + s - 0.45, g + s + 0.45, o - 0.72, 0.3, 1.65, '#dd9618');
        face(g + s + 0.25, g + s + 0.33, o - 0.735, 0.9, 1.05, '#3b3a36');
      }
      face(g + 1.0, g + 1.4, o - 0.74, 1.15, 1.45, '#33393b');
      // sacks
      for (let k = 0; k < 7; k++)
        pr.cyl(
          ...f.P(-15.6 + (k % 4) * 0.42 + (k > 3 ? 0.2 : 0), -4.3 - (k > 3 ? 0.4 : 0)),
          0,
          0.26,
          0.42,
          k % 2 ? '#e4e2d8' : '#d8d5c9',
          7,
          0.12,
        );
      f.stop([a, back], [b, back]);
      f.stop([a, front], [a + 3.4, front], [a + 3.4, back]);
      f.stop([a, front], [a, back]);
      f.stop([g - 1.8, o - 0.75], [g + 1.8, o - 0.75], [g + 1.8, o + 0.75], [g - 1.8, o + 0.75], [g - 1.8, o - 0.75]);
      f.stop([-15.8, -4.5], [-14.1, -4.5]);
    }
    // red pots with small palms beside the cabin
    [
      [5.3, -2.1],
      [5.9, -2.5],
      [6.5, -2.9],
    ].forEach(([s, o], k) => {
      const q = f.P(s, o);
      pr.cyl(...q, 0, 0.2, 0.62, '#c0452b', 9, 0.27);
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4 + k,
          z = i % 3,
          p = (d, r, h) => [q[0] + Math.cos(a + d) * r, q[1] + Math.sin(a + d) * r, h];
        for (const e of [1, -1])
          pr.quad(
            [...q, 0.6],
            p(-0.13, 0.38, 1.35 + z * 0.16),
            p(0, 0.95, 1.2 + z * 0.22),
            p(0.13, 0.38, 1.35 + z * 0.16),
            [Math.cos(a) * 0.3 * e, Math.sin(a) * 0.3 * e, 0.9 * e],
            i % 2 ? '#5b8a37' : '#47752d',
          );
      }
      f.stop([s - 0.2, o], [s + 0.2, o]);
    });
  };
  // Gate 1
  {
    const w = 8,
      f = frame(...at('Gate 1'), [0.79, -0.61]);
    pair(f, w, 4.7, CR);
    f.board(4.62, 0.5, [4.75, 0.78], [4.8, 0.8], CR);
    f.board(5.1, 0.12, [5, 0.96], [5, 0.96], OR);
    f.board(5.22, 1.05, [5.05, 0.95], [5.15, 1.05], CR);
    f.text('hindi', 5.22, 1.05, [5.05, 0.95], [5.15, 1.05], 0.03, [1]);
    f.board(6.27, 0.12, [5.3, 1.18], [5.3, 1.18], OR);
    f.board(6.39, 0.95, [4.75, 0.9], [4.85, 1], W);
    f.text('one', 6.39, 0.95, [4.75, 0.9], [4.85, 1], 0.03, [1]);
    f.board(7.34, 0.1, [4.95, 1.08], [4.95, 1.08], OR);
    plate(f, 'banner', 0, 1, 4.18, 9.3, 0.84);
    sideway(f, -1, w, 3.3, CR, OR, '#8d989c');
    plate(f, 'n1', -5.9, 1.13, 2.66, 1.1, 0.2);
    f.cabin(5.95, 2.4, 2.3);
    for (const e of [-1, 1]) f.leaf(e * 3.72, 3.7, 1.95, '#7f8c94', '');
    inside1(f);
  }
  // Gate 2. As wide as the road behind it
  {
    const w = 6.8,
      f = frame(...at('Gate 2'), [0.83, -0.56]);
    pair(f, w, 4.7, CR);
    f.board(4.6, 0.14, [4.1, 0.95], [4.12, 0.97], OR);
    f.board(4.74, 1.5, [4.08, 0.93], [4.36, 1.12], W);
    f.text('two', 4.74, 1.5, [4.08, 0.93], [4.36, 1.12], 0.05);
    f.board(6.24, 0.14, [4.46, 1.22], [4.46, 1.22], OR);
    sideway(f, 1, w, 2.4, CR, OR, '#7f93a6');
    f.cabin(-5.1, 2.3, 2.2);
    plate(f, 'n2', -5.1, 1.64, 2.66, 1.1, 0.2);
    for (const e of [-1, 1]) f.leaf(e * 3.12, 3.2, 1.95, '#6f8597', 'tri');
  }
  // Gate 3
  {
    const w = 7,
      f = frame(...at('Gate 3'), [0.814, -0.581]);
    pair(f, w, 4.4, CR);
    f.board(4.3, 0.14, [4.3, 0.9], [4.32, 0.92], OR);
    f.board(4.44, 1.35, [4.28, 0.88], [4.5, 1.02], W);
    f.text('three', 4.44, 1.35, [4.28, 0.88], [4.5, 1.02], 0.08);
    f.board(5.79, 0.13, [4.62, 1.12], [4.62, 1.12], OR);
    for (const e of [-1, 1]) for (const o of [-1, 1]) f.box(e * 4.42, o * 0.97, 4.42, 0.12, 0.12, 1.4, OR);
    sideway(f, -1, w, 3.2, '#ecd9a6', OR, '#5d666b');
    plate(f, 'n3', -5.2, 1.13, 2.66, 1, 0.2);
    f.cabin(5.25, 2.2, 2.2, '#ecd9a6');
    for (const e of [-1, 1]) f.leaf(e * 3.3, 3.1, 1.95, '#565f64', 'square', -1.75);
    // room with a bank machine, no name of a bank
    f.box(8.35, -0.1, 0, 3.1, 2.4, 2.9, '#e9d08c');
    pr.quad(f.V(7.1, 1.12, 0.12), f.V(9.6, 1.12, 0.12), f.V(9.6, 1.12, 2.2), f.V(7.1, 1.12, 2.2), f.out, '#33444d');
    for (const s of [7.1, 8.35, 9.6]) f.box(s, 1.13, 0.1, 0.07, 0.05, 2.15, '#d5d8d8');
    f.box(8.35, 1.2, 2.25, 2.9, 0.16, 0.72, '#1f5fae', true);
    plate(f, 'atm', 8.35, 1.31, 2.35, 2.2, 0.52);
    f.stop([6.8, -1.3], [9.9, -1.3], [9.9, 1.1], [6.8, 1.1], [6.8, -1.3]);
  }
  const mat = picture(words());
  gate4({ scene, pr, frame, mat });
  // side gate
  {
    const f = frame(...at('Side gate'), [0.79, -0.61]);
    for (const e of [-1, 1]) {
      f.box(e * 2.5, 0, 0, 0.6, 0.6, 3.4, CR);
      f.stop([e * 2.5 - 0.3, 0], [e * 2.5 + 0.3, 0]);
      f.leaf(e * 2.1, 2, 1.85, '#7f8c94', '');
    }
    f.slab(0, 0, 3.4, 6.2, 0.9);
    plate(f, 'side', 0, 0.46, 3.48, 1.6, 0.24);
  }

  // barriers
  const boom = (x, y, u, w) => {
    pr.box(x, y, 0, u, 0.3, 0.3, 1.1, '#7a4a33');
    for (let k = 0; k < w / 0.5; k++)
      pr.box(
        x + u[0] * (k * 0.5 + 0.25),
        y + u[1] * (k * 0.5 + 0.25),
        0.95,
        u,
        0.5,
        0.07,
        0.1,
        k % 2 ? '#f2f2f0' : '#c4281f',
        true,
      );
  };
  boom(-94.6, -106, [0.79, -0.61], 3.4);
  boom(-37.4, -147.8, [0.83, -0.56], 3.4);
  // a board on one post, the words can be read from both sides
  {
    const x = 49.4,
      y = -40,
      a = 0.2;
    pr.box(x, y, 0, [1, 0], 0.08, 0.08, 2.3, '#777777');
    for (const e of [-1, 1]) {
      const f = frame(x, y, [Math.cos(a) * e, Math.sin(a) * e]);
      plate(f, 'look', 0, 0.06, 1.85, 2.2, 0.5);
    }
  }

  // ---- the wall. left and right = how much of it a gate takes, drive = half of its way in
  const G = (id, line, left, right, drive) => ({ id, line, left, right, drive, s: line.near(...at(id)) }),
    gates = [
      G('Side gate', SOUTH, 0, 2.85, 2.4),
      G('Gate 1', SOUTH, 7.3, 7.2, 4),
      G('Gate 2', SOUTH, 6.35, 6, 3.4),
      G('Gate 3', SOUTH, 6.7, 9.95, 3.5),
      G('Gate 4', NORTH, 13.2, 13.2, 3.5),
    ];
  // three white boards on the street wall, right of Gate 3
  {
    const g = gates.find((q) => q.id === 'Gate 3'),
      from = g.s + g.right + 0.5;
    ['mba', 'arch', ''].forEach((cell, i) => {
      const s = from + 1.5 + i * 3.3,
        f = frame(...SOUTH.at(s), SOUTH.u(s));
      f.box(0, 0.32, 1.3, 2.9, 0.05, 1.5, '#efeeea', true);
      for (const e of [-1, 1]) f.box(e * 1.3, 0.28, 0, 0.06, 0.05, 2.8, '#8d9294');
      if (cell) plate(f, cell, 0, 0.352, 1.75, 2.7, 0.62);
      else for (let k = 0; k < 4; k++) f.box(-0.1, 0.345, 1.65 + k * 0.28, 2.2 - (k % 2) * 0.4, 0.006, 0.05, '#6e7274');
    });
  }
  const st = buildStreet({ scene, pr, solids, gates });
  for (const [s, o] of st.signs) {
    const u = st.u(s),
      q = st.at(s, o + 0.06),
      k = 0.27;
    show(
      S,
      ...[
        [-k, 2.2],
        [k, 2.2],
        [k, 2.74],
        [-k, 2.74],
      ].map(([a, h]) => [q[0] + u[0] * a, q[1] + u[1] * a, h]),
      [u[1], -u[0], 0],
      R.park,
    );
  }
  {
    const m = S.mesh(mat, false);
    m.name = 'gate words';
    scene.add(m);
  }
  // the other sides are plain. They start a little below the ground, so there is no gap on a slope. In the north-west corner it is a low stone wall. Along the Polytechnic side the ground inside is higher (land.js): a stone wall outside holds it and hides the slope
  BOUND.forEach((a, i) => {
    if ([0, 5, 6, 11, 12].includes(i)) return;
    const b = BOUND[(i + 1) % BOUND.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      from = i === 1 ? 5 : 0,
      to = l - (i === 10 ? 2 : 0),
      n = Math.ceil((to - from) / 4),
      w = (to - from) / n,
      Q = (s, o, h) => [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o, h],
      N = [-u[1], u[0], 0],
      M = [u[1], -u[0], 0],
      c = '#e0d8c4',
      stone = i >= 2 && i <= 4;
    for (let k = 0; k < n; k++) {
      const s = from + k * w,
        t = s + w,
        f = (o, h, H, nn, cc) => pr.quad(Q(s, o, h), Q(t, o, h), Q(t, o, h + H), Q(s, o, h + H), nn, cc);
      if (stone) {
        // rows of rough stones, 1 m high, and a light top of cement
        const m = Math.round(w / 0.62);
        for (const [o, nn] of [
          [0.2, N],
          [-0.2, M],
        ])
          for (let r = 0; r < 3; r++)
            for (let j = 0; j < m; j++) {
              const a = s + (j * w) / m,
                h = r ? r * 0.33 : LOW;
              pr.quad(
                Q(a, o, h),
                Q(a + w / m, o, h),
                Q(a + w / m, o, (r + 1) * 0.33),
                Q(a, o, (r + 1) * 0.33),
                nn,
                STONES[Math.floor(rnd() * 5)],
              );
            }
        for (const [o, nn] of [
          [0.25, N],
          [-0.25, M],
        ])
          f(o, 0.98, 0.12, nn, '#b9b3a7');
        pr.quad(Q(s, -0.25, 1.1), Q(t, -0.25, 1.1), Q(t, 0.25, 1.1), Q(s, 0.25, 1.1), UP, '#b9b3a7');
        continue;
      }
      // behind the Academic building the ground inside is lower than outside: a narrow foot on the inner side
      if (i === 1 || i === 8) {
        const F = i === 8 ? -0.6 : 1.2,
          O = Math.sign(F) * 0.1,
          up = (q) => rise(...Q(q, O, 0)) - rise(...Q(q, F, 0)) + 0.09,
          a = up(s),
          b = up(t);
        if (a > 0.12 || b > 0.12) {
          pr.quad(Q(s, F, LOW), Q(t, F, LOW), Q(t, F, b), Q(s, F, a), F > 0 ? N : M, '#a39c8f');
          pr.quad(Q(s, F, a), Q(t, F, b), Q(t, O, 0.09), Q(s, O, 0.09), UP, '#b5afa2');
          if (!k) pr.quad(Q(s, O, 0), Q(s, F, 0), Q(s, F, a), Q(s, O, 0.09), [-u[0], -u[1], 0], '#a39c8f');
        }
      }
      f(0.12, LOW, 2 - LOW, N, c);
      f(-0.12, LOW, 2 - LOW, M, c);
      f(0.18, 2, 0.1, N, C.yellow);
      f(-0.18, 2, 0.1, M, C.yellow);
      pr.quad(Q(s, -0.18, 2.1), Q(t, -0.18, 2.1), Q(t, 0.18, 2.1), Q(s, 0.18, 2.1), UP, C.yellow);
      for (const e of [-0.15, 0.15])
        pr.quad(Q(s, e - 0.03, 2), Q(t, e - 0.03, 2), Q(t, e + 0.03, 2), Q(s, e + 0.03, 2), [0, 0, -1], C.yellow);
    }
    for (const s of [from, to])
      pr.box(...Q(s, 0).slice(0, 2), LOW, u, 0.3, 0.34, (stone ? 1.2 : 2.14) - LOW, stone ? '#b9b3a7' : c);
    for (const o of i === 1 ? [0, 0.8] : i === 8 ? [0, -0.45] : [0]) solids.push([Q(from, o).slice(0, 2), Q(to, o).slice(0, 2)]);
  });
}
