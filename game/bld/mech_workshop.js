// Behind Mechanical and Civil: open workshop floor of the student teams. See mech_back.js.
// The place and the names of the teams: campus knowledge of a contributor, 31 December 2026.
// GUESS: what each team builds, the order of the teams, all machines, colours and metres.
// Everything is given as s, o, z: metres along wall 0, metres in front of it (below zero = inside), metres above the workshop floor.
import * as THREE from 'three';
import { Batch } from '../build.js';
const S0 = 5,
  S1 = 54,
  BACK = -8.9,
  TOP = 3.1,
  STEEL = '#8b9297',
  DARK = '#26292c',
  WOOD = '#a57b4c';
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, i) => v - b[i]),
  unit = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  middle = (l) => [0, 1, 2].map((i) => l.reduce((t, p) => t + p[i], 0) / l.length);

// drawing tools that work in s, o, z
function tools(k) {
  const { B, P, u, n } = k,
    floor = (s, o) => k.ground(s, o) + 0.04,
    at = ([s, o, z]) => [...P(s, o), floor(s, o) + z],
    box = (s, o, z, L, D, H, c, bt = B) =>
      bt.box(...P(s, o), floor(s, o) + z - (z ? 0 : 0.08), u, L, D, H + (z ? 0 : 0.08), c, z > 0);
  // surface that turns round a line. prof = [metres along the line, radius, colour up to the next point], from one end to the other on the outside
  const turn = (C, A, prof, m) => {
    const E = Math.abs(A[2]) > 0.9 ? [1, 0, 0] : unit(cross(A, [0, 0, 1])),
      F = cross(A, E),
      ray = (i) => {
        const a = (i / m) * Math.PI * 2;
        return E.map((e, j) => e * Math.cos(a) + F[j] * Math.sin(a));
      },
      pt = (l, r, d) => C.map((c, j) => c + A[j] * l + d[j] * r);
    for (let q = 0; q < prof.length - 1; q++) {
      const [l0, r0, c] = prof[q],
        [l1, r1] = prof[q + 1];
      for (let i = 0; i < m; i++) {
        const a = ray(i),
          b = ray(i + 1),
          d = ray(i + 0.5),
          N = unit(A.map((v, j) => v * (r0 - r1) + d[j] * (l1 - l0))),
          color = typeof c === 'function' ? c(i) : c;
        // the first three corners must not fall together
        if (r1 < r0) B.quad(pt(l1, r1, a), pt(l0, r0, a), pt(l0, r0, b), pt(l1, r1, b), N, color);
        else B.quad(pt(l0, r0, a), pt(l1, r1, a), pt(l1, r1, b), pt(l0, r0, b), N, color);
      }
    }
  };
  const spin = (c, [s, o, z], prof, m = 12) => turn(at(c), [u[0] * s + n[0] * o, u[1] * s + n[1] * o, z], prof, m),
    can = (c, axis, r, l, color, m = 8) =>
      spin(
        c,
        axis,
        [
          [0, 0, color],
          [0, r, color],
          [l, r, color],
          [l, 0],
        ],
        m,
      ),
    tube = (a, b, r, color, m = 4) => {
      const p = at(a),
        d = minus(at(b), p);
      turn(
        p,
        unit(d),
        [
          [0, r, color],
          [Math.hypot(...d), r],
        ],
        m,
      );
    },
    // flat piece that looks away from the point ref
    face = (a, b, c, d, ref, color) => {
      let N = unit(cross(minus(c, a), minus(d, b)));
      const m = minus(middle([a, b, c, d]), ref);
      if (N[0] * m[0] + N[1] * m[1] + N[2] * m[2] < 0) N = N.map((v) => -v);
      B.quad(a, b, c, d, N, color);
    },
    // body through a row of rings with the same number of points
    hull = (rings, color) => {
      const R = rings.map((r) => r.map(at)),
        m = R[0].length;
      for (let i = 0; i < R.length - 1; i++) {
        const ref = middle([...R[i], ...R[i + 1]]);
        for (let j = 0; j < m; j++) {
          const e = (j + 1) % m;
          face(R[i][j], R[i + 1][j], R[i + 1][e], R[i][e], ref, typeof color === 'function' ? color(i, j) : color);
        }
      }
      for (const [r, next] of [
        [R[0], R[1]],
        [R.at(-1), R.at(-2)],
      ])
        for (let j = 1; j < m - 1; j++)
          face(r[0], r[j], r[j + 1], r[j + 1], middle(next), typeof color === 'function' ? color(0, j) : color);
    },
    // wheel with tyre and rim, the axle points to the passage
    wheel = (s, o, r, w, rim = '#c4c8ca') => {
      const T = '#1c1d1f',
        R = r * 0.62,
        spoke = (i) => (i % 2 ? rim : '#3a3d40');
      spin(
        [s, o, r],
        [0, 1, 0],
        [
          [-w * 0.2, 0, spoke],
          [-w * 0.2, R, T],
          [-w / 2, R, T],
          [-w / 2, r * 0.92, T],
          [-w * 0.34, r, T],
          [w * 0.34, r, T],
          [w / 2, r * 0.92, T],
          [w / 2, R, rim],
          [w * 0.2, R * 0.88, spoke],
          [w * 0.25, R * 0.3, rim],
          [w * 0.25, 0],
        ],
        10,
      );
    },
    // closed box on the floor that nobody walks through
    stop = (s, t, o, q) => {
      const c = [P(s, o), P(t, o), P(t, q), P(s, q)];
      c.forEach((a, i) => k.block(a, c[(i + 1) % 4]));
    };
  return { ...k, floor, at, box, spin, can, tube, face, hull, wheel, stop };
}

// floor, walls, ceiling, posts, light
function room(t) {
  const { B, P, u, n, L, floor, box, block } = t,
    lit = new Batch(),
    N = 32,
    M = 4,
    os = (j) => (BACK * j) / M,
    ss = (i) => S0 + ((S1 - S0) * i) / N;
  // The land rises 0.8 m along the workshop and up to 0.25 m to the back, and people stand on the land. So the floor follows it: a level floor would hide their feet
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const c = (s, o) => [...P(s, o), floor(s, o)];
      B.quad(
        c(ss(i), os(j)),
        c(ss(i + 1), os(j)),
        c(ss(i + 1), os(j + 1)),
        c(ss(i), os(j + 1)),
        [0, 0, 1],
        ['#85867f', '#7f817b', '#8a8a83'][(i * 7 + j * 5 + ((i * j) % 4)) % 3],
      );
    }
  // oil
  [
    [8, -2.2, 0.5],
    [13.6, -6.4, 0.7],
    [19.4, -2, 0.4],
    [25.6, -6.3, 0.8],
    [27.3, -1.8, 0.5],
    [31.6, -6.2, 0.6],
    [37.9, -2.1, 0.7],
    [44.6, -5.6, 0.8],
    [47.9, -6.6, 0.6],
    [50.6, -2.6, 0.5],
  ].forEach(([s, o, r], q) => {
    const c = (i) => {
      const a = (i / 9) * Math.PI * 2,
        d = r * (0.75 + 0.25 * Math.sin((i % 9) * 2.3 + q));
      return [s + Math.cos(a) * d * 1.3, o + Math.sin(a) * d];
    };
    const p = ([x, y]) => [...P(x, y), floor(x, y) + 0.012];
    for (let i = 0; i < 9; i++) B.quad(p([s, o]), p(c(i)), p(c(i + 1)), p(c(i + 1)), [0, 0, 1], q % 2 ? '#5d5e5a' : '#686964');
  });
  // walls: grey paint below, cream above. Walls, ceiling and tubes give their own light, so the room is bright by day and by night
  const wall = (s, o, e, q, N) => {
    const f = floor(s, o),
      g = floor(e, q),
      a = P(s, o),
      b = P(e, q);
    lit.quad([...a, f - 0.15], [...b, g - 0.15], [...b, g + 1.15], [...a, f + 1.15], N, '#7d8381');
    lit.quad([...a, f + 1.15], [...b, g + 1.15], [...b, TOP], [...a, TOP], N, '#c6bb9b');
  };
  for (let i = 0; i < 8; i++) wall(S0 + ((S1 - S0) * i) / 8, BACK, S0 + ((S1 - S0) * (i + 1)) / 8, BACK, [...n, 0]);
  wall(S0, 0, S0, BACK, [...u, 0]);
  wall(S1, 0, S1, BACK, [-u[0], -u[1], 0]);
  lit.quad([...P(S0, 0), TOP], [...P(S1, 0), TOP], [...P(S1, BACK), TOP], [...P(S0, BACK), TOP], [0, 0, -1], '#c4c4bd');
  // posts, a beam from each post to the back wall, tubes between the beams
  for (let i = 0; i < 9; i++) {
    const s = 5.1 + i * 6,
      low = floor(s, -0.27) - 0.3;
    B.box(...P(s, -0.27), low, u, 0.6, 0.5, TOP - low, '#dcd7c8');
    box(s, -0.27, 0, 0.62, 0.52, 1.15, '#7d8381');
    t.stop(s - 0.3, s + 0.3, 0, -0.52);
    lit.box(...P(s, BACK / 2), TOP - 0.25, u, 0.3, -BACK, 0.25, '#b2b2aa', true);
    if (i < 8)
      for (const o of [-2.4, -6.4]) {
        lit.box(...P(s + 3, o), TOP - 0.12, u, 1.4, 0.05, 0.05, '#fffdf4', true);
      }
  }
  block(P(S0, BACK), P(S1, BACK));
  block(P(S0, 0), P(S0, BACK));
  block(P(S1, 0), P(S1, BACK));
  // the closed parts of the wall beside the workshop
  block(P(0, 0), P(5.4, 0));
  block(P(52.8, 0), P(L, 0));
  const light = lit.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false);
  light.receiveShadow = false;
  light.name = 'workshop light';
  t.add(light);
}

// low flat car with a panel on top and a bubble over the driver, drives to +s
function solarCar(t, s, o) {
  const X = [-2.3, -2.1, -1.6, -0.9, 0, 0.9, 1.6, 2.1, 2.35],
    half = [0.6, 0.74, 0.84, 0.88, 0.88, 0.87, 0.82, 0.66, 0.42],
    high = [0.03, 0.07, 0.13, 0.18, 0.2, 0.19, 0.15, 0.09, 0.03],
    mid = 0.5,
    ring = [
      [-1, 0],
      [-0.8, 0.75],
      [-0.4, 1],
      [0.4, 1],
      [0.8, 0.75],
      [1, 0],
      [0.7, -0.7],
      [-0.7, -0.7],
    ];
  t.hull(
    X.map((x, i) => ring.map(([a, b]) => [s + x, o + a * half[i], mid + b * high[i]])),
    (i, j) => (j === 0 || j === 4 ? '#e9b52c' : '#eceeed'),
  );
  // the panel: rows of dark cells with a light line between them
  for (let i = 1; i < 7; i++)
    for (let c = 0; c < 2; c++)
      for (let r = 0; r < 4; r++) {
        const f = [(c + 0.05) / 2, (c + 0.95) / 2],
          v = [-0.38 + r * 0.19 + 0.01, -0.38 + (r + 1) * 0.19 - 0.01],
          p = (a, b) => {
            const w = half[i] + (half[i + 1] - half[i]) * a,
              h = high[i] + (high[i + 1] - high[i]) * a;
            return t.at([s + X[i] + (X[i + 1] - X[i]) * a, o + b * w, mid + h + 0.012]);
          };
        t.face(
          p(f[0], v[0]),
          p(f[1], v[0]),
          p(f[1], v[1]),
          p(f[0], v[1]),
          t.at([s, o, 0]),
          (i + c + r) % 2 ? '#16264a' : '#1b2e57',
        );
      }
  // bubble
  const dome = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = -0.96 + i * 0.32,
      r = Math.sqrt(1 - x * x);
    return [0, 1, 2, 3, 4, 5, 6].map((j) => {
      const a = (j / 6) * Math.PI;
      return [s + 0.35 + x * 0.62, o + Math.cos(a) * r * 0.32, mid + 0.17 + Math.sin(a) * r * 0.38];
    });
  });
  t.hull(dome, (i, j) => (i === 2 ? '#e9ecec' : j === 2 || j === 3 ? '#5c7787' : '#34495a'));
  // wheels, half hidden by covers
  for (const [x, y] of [
    [1.35, 0.62],
    [1.35, -0.62],
    [-1.35, 0.62],
    [-1.35, -0.62],
  ]) {
    t.wheel(s + x, o + y, 0.27, 0.11);
    t.hull(
      [-0.42, -0.2, 0.2, 0.42].map((d, i) => {
        const w = i % 3 ? 0.1 : 0.03,
          h = i % 3 ? 0.24 : 0.36;
        return [
          [s + x + d, o + y - w, h],
          [s + x + d, o + y + w, h],
          [s + x + d, o + y + w, 0.48],
          [s + x + d, o + y - w, 0.48],
        ];
      }),
      '#eceeed',
    );
  }
  t.stop(s - 2.35, s + 2.4, o - 0.95, o + 0.95);
}

// red race car with open wheels, drives to +s
function raceCar(t, s, o) {
  const RED = '#c01f1c',
    ring = (x, w, a, b) =>
      [
        [-0.7, a],
        [-1, a + (b - a) * 0.3],
        [-0.85, a + (b - a) * 0.8],
        [-0.45, b],
        [0.45, b],
        [0.85, a + (b - a) * 0.8],
        [1, a + (b - a) * 0.3],
        [0.7, a],
      ].map(([v, z]) => [s + x, o + v * w, z]),
    bar = (a, b, r = 0.014, c = DARK) => t.tube([s + a[0], o + a[1], a[2]], [s + b[0], o + b[1], b[2]], r, c);
  t.hull(
    [
      ring(1.55, 0.09, 0.16, 0.28),
      ring(1.3, 0.16, 0.12, 0.38),
      ring(0.8, 0.24, 0.1, 0.52),
      ring(0.35, 0.29, 0.09, 0.62),
      ring(-0.4, 0.33, 0.09, 0.6),
      ring(-0.9, 0.27, 0.1, 0.55),
      ring(-1.35, 0.16, 0.14, 0.42),
    ],
    (i, j) => (i === 3 && j === 3 ? '#17181a' : j === 7 ? DARK : (i === 1 || i === 2) && j === 3 ? '#f0efea' : RED),
  );
  // side boxes with a dark air intake
  for (const m of [-1, 1]) {
    t.hull(
      [
        [0.25, 0.3, 0.42],
        [-0.3, 0.32, 0.46],
        [-0.85, 0.12, 0.34],
      ].map(([x, w, h]) =>
        [
          [0.28, 0.1],
          [0.28 + w, 0.1],
          [0.28 + w, h * 0.8],
          [0.26 + w * 0.8, h],
          [0.28, h],
        ].map(([v, z]) => [s + x, o + m * v, z]),
      ),
      RED,
    );
    t.box(s + 0.255, o + m * 0.43, 0.14, 0.02, 0.24, 0.2, '#111214');
  }
  // seat, head rest, wheel, hoops
  t.box(s - 0.33, o, 0.58, 0.1, 0.34, 0.2, '#222428');
  t.box(s - 0.38, o, 0.76, 0.1, 0.2, 0.14, '#33363a');
  t.can([s + 0.2, o, 0.68], [-0.94, 0, 0.34], 0.12, 0.025, '#2b2d30', 10);
  const hoop = [
    [-0.27, 0.5],
    [-0.24, 0.92],
    [-0.12, 1.08],
    [0.12, 1.08],
    [0.24, 0.92],
    [0.27, 0.5],
  ];
  for (let i = 0; i < 5; i++) {
    bar([-0.45, ...hoop[i]], [-0.45, ...hoop[i + 1]], 0.02);
    bar([0.42, hoop[i][0] * 0.8, hoop[i][1] * 0.7 + 0.1], [0.42, hoop[i + 1][0] * 0.8, hoop[i + 1][1] * 0.7 + 0.1], 0.016);
  }
  for (const m of [-1, 1]) bar([-0.45, m * 0.2, 0.96], [-1, m * 0.16, 0.5], 0.016);
  // wings
  t.box(s + 1.55, o, 0.1, 0.36, 1.3, 0.03, DARK);
  t.box(s + 1.42, o, 0.19, 0.14, 1.26, 0.02, RED);
  t.box(s - 1.42, o, 0.88, 0.34, 1.0, 0.03, RED);
  t.box(s - 1.56, o, 0.99, 0.16, 1.0, 0.025, DARK);
  for (const m of [-1, 1]) {
    t.box(s + 1.52, o + m * 0.655, 0.08, 0.46, 0.02, 0.2, RED);
    t.box(s - 1.46, o + m * 0.51, 0.72, 0.46, 0.02, 0.36, DARK);
    bar([-1.25, m * 0.1, 0.4], [-1.42, m * 0.1, 0.88], 0.018);
  }
  // wheels and the arms that hold them
  for (const [x, w, c] of [
    [0.85, 0.19, 0.2],
    [-0.95, 0.24, 0.2],
  ])
    for (const m of [-1, 1]) {
      t.wheel(s + x, o + m * 0.68, 0.26, w, '#d2b04a');
      for (const d of [-0.2, 0.2]) for (const z of [0.17, 0.36]) bar([x + d, m * c, z], [x, m * 0.6, z], 0.012, STEEL);
      bar([x, m * c, 0.46], [x, m * 0.58, 0.2], 0.016, '#d8a526');
    }
  t.stop(s - 1.7, s + 1.8, o - 0.85, o + 0.85);
}

// buggy made of steel tubes, drives to +s
function buggy(t, s, o) {
  const FRAME = '#2766a3',
    bar = (a, b, r = 0.021, c = FRAME) => t.tube([s + a[0], o + a[1], a[2]], [s + b[0], o + b[1], b[2]], r, c),
    both = (a, b, r, c) => {
      for (const m of [-1, 1]) bar([a[0], a[1] * m, a[2]], [b[0], b[1] * m, b[2]], r, c);
    },
    across = (x, y, z) => bar([x, -y, z], [x, y, z]),
    K = {
      nose: [1.0, 0.2, 0.36],
      noseUp: [0.95, 0.2, 0.62],
      foot: [0.35, 0.36, 0.3],
      dash: [0.35, 0.38, 0.8],
      roofF: [0.02, 0.32, 1.42],
      roofB: [-0.5, 0.32, 1.45],
      side: [-0.5, 0.4, 0.8],
      low: [-0.5, 0.36, 0.3],
      tail: [-1.1, 0.26, 0.4],
      tailUp: [-1.1, 0.26, 0.78],
    };
  for (const [a, b] of [
    ['nose', 'noseUp'],
    ['nose', 'foot'],
    ['noseUp', 'dash'],
    ['foot', 'dash'],
    ['nose', 'dash'],
    ['foot', 'low'],
    ['dash', 'side'],
    ['foot', 'side'],
    ['dash', 'roofF'],
    ['roofF', 'roofB'],
    ['roofB', 'side'],
    ['side', 'low'],
    ['low', 'tail'],
    ['side', 'tailUp'],
    ['tail', 'tailUp'],
    ['roofB', 'tailUp'],
    ['low', 'tailUp'],
  ])
    both(K[a], K[b]);
  for (const p of Object.values(K)) across(...p);
  bar([-0.5, -0.36, 0.3], [-0.5, 0.32, 1.45]);
  // floor plate, front plate, seat, steering wheel, engine
  t.box(s - 0.08, o, 0.27, 0.86, 0.68, 0.015, '#9ba1a4');
  t.box(s + 0.68, o, 0.32, 0.6, 0.38, 0.015, '#9ba1a4');
  t.box(s + 0.99, o, 0.4, 0.02, 0.4, 0.2, '#e8e6df');
  t.box(s - 0.22, o, 0.34, 0.42, 0.4, 0.1, '#1f2124');
  t.box(s - 0.43, o, 0.42, 0.1, 0.4, 0.62, '#1f2124');
  t.box(s - 0.42, o, 1.06, 0.08, 0.22, 0.16, '#1f2124');
  t.can([s + 0.2, o, 0.86], [-0.86, 0, 0.5], 0.15, 0.025, '#2b2d30', 10);
  bar([0.2, 0, 0.86], [0.5, 0, 0.6], 0.014, STEEL);
  t.box(s - 0.82, o, 0.42, 0.38, 0.36, 0.3, '#5d6367');
  t.can([s - 0.82, o - 0.1, 0.7], [0, 0, 1], 0.13, 0.12, '#a8201c', 8);
  t.can([s - 0.95, o + 0.24, 0.62], [-1, 0, 0], 0.05, 0.32, '#b8bcbe', 8);
  // wheels, arms, springs
  for (const [x, c] of [
    [0.82, 0.26],
    [-0.85, 0.3],
  ])
    for (const m of [-1, 1]) {
      t.wheel(s + x, o + m * 0.7, 0.29, 0.2, '#d9dbd8');
      bar([x + 0.16, m * c, 0.36], [x, m * 0.6, 0.27], 0.016, DARK);
      bar([x - 0.16, m * c, 0.36], [x, m * 0.6, 0.27], 0.016, DARK);
      bar([x, m * 0.52, 0.3], [x - 0.06, m * 0.28, 0.74], 0.034, '#d23a26');
    }
  t.stop(s - 1.25, s + 1.2, o - 0.85, o + 0.85);
}

function table(t, s, o, L, top = WOOD, h = 0.85) {
  t.box(s, o, h, L, 0.78, 0.06, top);
  for (const a of [-1, 1]) for (const b of [-1, 1]) t.box(s + a * (L / 2 - 0.08), o + b * 0.31, 0, 0.06, 0.06, h, '#59636a');
  t.box(s, o, 0.25, L - 0.1, 0.6, 0.03, '#6d767b');
  t.stop(s - L / 2, s + L / 2, o - 0.39, o + 0.39);
}
function stool(t, s, o) {
  t.can([s, o, 0.52], [0, 0, 1], 0.17, 0.05, '#30343a', 6);
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [0, 1.2],
  ])
    t.tube([s + a * 0.09, o + b * 0.09, 0.53], [s + a * 0.16, o + b * 0.16, 0], 0.014, STEEL, 3);
}
// board on the back wall: each tool hangs in its own white outline, two are missing
function toolBoard(t, s) {
  const w = 2.2,
    base = t.floor(s, BACK) + 1.12,
    put = (a, b, h, e, d, c) => {
      const p = (x, z) => [...t.P(s + x, BACK + d), base + z];
      t.B.quad(p(a, h), p(b, h), p(b, e), p(a, e), [...t.n, 0], c);
    };
  put(-w / 2, w / 2, 0, 0.95, 0.03, '#3f6b8a');
  const SHAPE = {
    hammer: [
      [-0.018, 0.018, 0, 0.3],
      [-0.08, 0.06, 0.27, 0.34],
    ],
    spanner: [
      [-0.014, 0.014, 0.04, 0.3],
      [-0.035, 0.035, 0, 0.06],
      [-0.04, 0.04, 0.28, 0.35],
    ],
    driver: [
      [-0.025, 0.025, 0.2, 0.33],
      [-0.008, 0.008, 0, 0.2],
    ],
    square: [
      [-0.09, -0.06, 0, 0.32],
      [-0.06, 0.1, 0, 0.03],
    ],
    saw: [
      [-0.15, 0.1, 0.1, 0.13],
      [-0.15, 0.1, 0.23, 0.25],
      [0.1, 0.15, 0.06, 0.27],
    ],
  };
  ['hammer', 'spanner', 'driver', 'driver', 'saw', 'square', 'hammer', 'spanner'].forEach((name, i) => {
    const x = -0.8 + (i % 4) * 0.53,
      z = i < 4 ? 0.53 : 0.08;
    for (const [a, b, h, e] of SHAPE[name]) {
      put(x + a - 0.014, x + b + 0.014, z + h - 0.014, z + e + 0.014, 0.036, '#e6e8e6');
      if (i !== 2 && i !== 6) put(x + a, x + b, z + h, z + e, 0.05, name === 'driver' && b > 0.02 ? '#c8372c' : '#2c3033');
      else put(x + a, x + b, z + h, z + e, 0.042, '#3f6b8a');
    }
  });
}
function tyres(t, s, o, count) {
  for (let i = 0; i < count; i++)
    t.spin(
      [s + (i % 2) * 0.03, o, i * 0.2],
      [0, 0, 1],
      [
        [0.02, 0.17, '#1c1d1f'],
        [0.01, 0.26, '#1c1d1f'],
        [0.05, 0.3, '#232527'],
        [0.15, 0.3, '#1c1d1f'],
        [0.19, 0.26, '#1c1d1f'],
        [0.18, 0.17, '#141516'],
        [0.02, 0.17],
      ].slice(i === count - 1 ? 0 : 1, i === count - 1 ? 7 : 5),
      8,
    );
  t.stop(s - 0.3, s + 0.3, o - 0.3, o + 0.3);
}

// shared bay: welding table, lathe, compressor, gas bottles, steel tubes
function machines(t) {
  // welding table with a vice, a piece of frame and the welding set below
  table(t, 45.2, -3.6, 1.9, '#565c60');
  for (let i = 0; i < 2; i++) t.box(44.8 + i * 0.8, -3.6, 0.912, 0.03, 0.7, 0.004, '#2d3032');
  t.tube([44.6, -3.8, 0.94], [45.7, -3.8, 0.94], 0.025, '#a3a9ac', 6);
  t.tube([45.1, -3.8, 0.94], [45.1, -3.35, 0.94], 0.025, '#a3a9ac', 6);
  t.box(45.95, -3.4, 0.91, 0.16, 0.24, 0.16, '#2f5f8a');
  t.tube([45.95, -3.24, 1.0], [45.95, -3.05, 1.0], 0.015, STEEL, 5);
  t.box(44.8, -3.6, 0.28, 0.5, 0.28, 0.36, '#d0521f');
  t.box(44.8, -3.45, 0.42, 0.3, 0.02, 0.16, '#24272a');
  // lathe along the back wall
  {
    const s = 48.4,
      o = -8.3,
      G = '#5f8a78';
    t.box(s - 0.75, o, 0, 0.5, 0.55, 0.7, G);
    t.box(s + 0.8, o, 0, 0.4, 0.55, 0.7, G);
    t.box(s, o, 0.62, 2.1, 0.6, 0.05, '#4a5357');
    for (const d of [-0.13, 0.13]) t.box(s + 0.2, o + d, 0.68, 1.6, 0.09, 0.16, '#9aa1a4');
    t.box(s - 0.78, o, 0.67, 0.5, 0.5, 0.56, G);
    t.box(s - 0.78, o + 0.255, 0.95, 0.36, 0.01, 0.18, '#dfe2df');
    t.can([s - 0.53, o, 1.03], [1, 0, 0], 0.13, 0.11, '#b4b9bb');
    t.can([s - 0.42, o, 1.03], [1, 0, 0], 0.035, 0.6, '#d5d8d8', 8);
    t.box(s + 0.72, o, 0.84, 0.28, 0.24, 0.3, G);
    t.can([s + 0.58, o, 1.03], [-1, 0, 0], 0.03, 0.2, '#c5cacc', 8);
    t.can([s + 0.86, o, 1.03], [1, 0, 0], 0.09, 0.03, '#2f3336', 10);
    t.box(s + 0.1, o + 0.05, 0.84, 0.3, 0.5, 0.1, '#7c8588');
    t.box(s + 0.1, o + 0.12, 0.94, 0.12, 0.14, 0.09, '#3a3f42');
    t.can([s + 0.1, o + 0.3, 0.78], [0, 1, 0], 0.09, 0.03, '#2f3336', 10);
    t.stop(s - 1.05, s + 1.05, o - 0.35, o + 0.35);
  }
  // compressor
  {
    const s = 51.6,
      o = -8.35;
    t.spin(
      [s - 0.6, o, 0.42],
      [1, 0, 0],
      [
        [0, 0, '#a8231d'],
        [0, 0.15, '#a8231d'],
        [0.09, 0.25, '#b92a22'],
        [1.11, 0.25, '#a8231d'],
        [1.2, 0.15, '#a8231d'],
        [1.2, 0],
      ],
      12,
    );
    for (const a of [-0.4, 0.4]) t.box(s + a, o, 0, 0.08, 0.36, 0.24, DARK);
    t.box(s, o, 0.66, 0.8, 0.32, 0.04, DARK);
    t.can([s - 0.32, o, 0.83], [1, 0, 0], 0.12, 0.3, '#54626b', 10);
    t.box(s + 0.24, o, 0.7, 0.24, 0.24, 0.32, '#6b7276');
    t.can([s + 0.1, o + 0.17, 0.88], [0, 1, 0], 0.17, 0.04, '#26292c');
    t.stop(s - 0.65, s + 0.65, o - 0.3, o + 0.3);
  }
  // two gas bottles on a trolley
  {
    const s = 42.3,
      o = -5.6;
    for (const [d, c, r] of [
      [-0.15, '#20242a', 0.115],
      [0.15, '#7d2430', 0.13],
    ])
      t.spin(
        [s + d, o, 0.12],
        [0, 0, 1],
        [
          [0, r, c],
          [1.15, r, c],
          [1.28, r * 0.4, '#c9a544'],
          [1.4, r * 0.35, '#c9a544'],
          [1.4, 0],
        ],
        10,
      );
    t.box(s, o, 0.08, 0.6, 0.32, 0.04, '#c79a1f');
    for (const m of [-0.3, 0.3]) {
      t.tube([s + m, o - 0.18, 0.1], [s + m, o - 0.3, 1.2], 0.016, '#c79a1f');
      t.can([s + m - 0.02, o - 0.2, 0.13], [1, 0, 0], 0.13, 0.05, '#1c1d1f', 10);
    }
    t.tube([s - 0.3, o - 0.3, 1.2], [s + 0.3, o - 0.3, 1.2], 0.016, '#c79a1f');
    t.box(s, o + 0.01, 0.8, 0.58, 0.27, 0.03, '#8f969a');
    t.stop(s - 0.35, s + 0.35, o - 0.35, o + 0.2);
  }
  // steel tubes on a rack at the end wall
  for (const o of [-2.6, -4.4, -6.2]) {
    t.box(53.75, o, 0, 0.08, 0.08, 1.75, '#c25a1e');
    for (const z of [0.4, 0.85, 1.3]) t.box(53.5, o, z, 0.5, 0.06, 0.05, '#c25a1e');
  }
  [0.45, 0.9, 1.35].forEach((z, r) => {
    for (let i = 0; i < 5; i++) {
      const w = 0.025 + ((i + r) % 3) * 0.008,
        s = 53.32 + i * 0.085,
        e = ((i * 3 + r) % 4) * 0.15;
      t.tube([s, -2.2 - e, z + w], [s, -6.7 + e, z + w], w, ['#8b9297', '#a56a4a', '#b3b9bb'][(i + r) % 3], 6);
    }
  });
  t.stop(53.2, 53.95, -2.1, -6.8);
  // work table in the middle and one at the back
  table(t, 49.4, -4.4, 2.2);
  t.box(48.8, -4.4, 0.91, 0.5, 0.26, 0.22, '#b3261e');
  t.box(49.9, -4.3, 0.91, 0.4, 0.3, 0.05, '#d8d9d4');
  stool(t, 49, -5.1);
  table(t, 44.4, -8.3, 2.4);
  toolBoard(t, 44.4);
}

export function workshop(k) {
  const t = tools(k);
  room(t);
  [
    ['SOLARIUM', 11.1, solarCar, '#1d4f7a'],
    ['RED BARON', 23.1, raceCar, '#a3211c'],
    ['ANATYAM', 35.1, buggy, '#26323a'],
  ].forEach(([name, s, car, ink], i) => {
    // in the second bay of the team, so that no post stands in front of it
    car(t, s + 3, -4.3);
    t.hang(0, (s + 3) / t.L, 2.56, BACK + 0.06, t.board(3.6, 0.5, '#f1efe6', ink, name));
    for (const d of [-3.4, 3.4]) {
      table(t, s + d, -8.3, 2.4);
      toolBoard(t, s + d);
      stool(t, s + d + (d > 0 ? -0.5 : 0.5), -7.72);
    }
    // things on the tables: tool box, a part, a laptop
    t.box(s - 3.9, -8.4, 0.91, 0.5, 0.26, 0.24, ['#b3261e', '#2d5f8e', '#c98a1e'][i]);
    t.box(s - 2.9, -8.2, 0.91, 0.3, 0.3, 0.08, '#8b9297');
    t.box(s + 3.2, -8.2, 0.91, 0.36, 0.25, 0.02, '#3a3f44');
    t.box(s + 3.2, -8.33, 0.93, 0.36, 0.02, 0.23, '#24282c');
    t.can([s + 4.1, -8.3, 0.91], [0, 0, 1], 0.09, 0.2, '#d9dad5', 8);
    tyres(t, s + (i % 2 ? -0.4 : 0.4), -8.4, 3);
  });
  machines(t);
}
// openings in wall 0 on the ground floor: [from, to, low, high] in metres, for wall() in build.js
export const BAYS = Array.from({ length: 8 }, (_, i) => [5.4 + i * 6, 10.8 + i * 6, -2, 3.1]);
// true where people walk below the first floor
export const inWorkshop = (x, y, h) => {
  const s = (x - 41.7) * 0.1293 + (y + 142.1) * 0.9916, // along wall 0 from its south end
    o = (x - 41.7) * 0.9916 - (y + 142.1) * 0.1293; // in front of it
  return h < 3 && o > -9 && s > 5 && s < 54;
};
