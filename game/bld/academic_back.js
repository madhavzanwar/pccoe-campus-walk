// Behind the Academic building: the strip between its east side and the campus wall. Rows of two-wheelers and some cars, drain pipes on the wall, a smelly drain.
// SEEN (campus knowledge of a contributor, 31 December 2026): a lot of parking behind the building, a bad smell, many pipes.
// GUESS: how many vehicles, pipes and lids, all sizes and colours, where the drain runs.
// Everything here is one group that is switched off when it is far away or behind the building.
import * as THREE from 'three';
import { Batch } from '../build.js';
import { INSIDE } from '../campus.js';
import { rise } from '../land.js';
import { U } from '../look.js';
import { KIND, material, parkRow } from '../vehicles.js';

const GREY = '#8d9294',
  BROWN = '#7a4630',
  PALE = '#cfcdc4',
  IRON = '#4b4a47',
  TOP = 18.6, // upper end of the pipes above the floor of the building
  OUT = 5.4, // below this height the pipes lie on the wall, above it they pass in front of the white slabs
  FRONTS = [1, 5, 9, 15, 19], // the walls towards the campus wall, from north to south
  FAR = 85;
// E(s, o): s metres along the campus wall from its south end, o metres in from it
// the two ends are points 8 and 9 of BOUND in campus.js, which is not there yet when this file loads
const [w1, w0] = [
    [102.2, 39.4],
    [86.4, -67.3],
  ],
  LONG = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]),
  U0 = [(w1[0] - w0[0]) / LONG, (w1[1] - w0[1]) / LONG],
  ALONG = Math.atan2(U0[1], U0[0]),
  E = (s, o) => [w0[0] + U0[0] * s - U0[1] * o, w0[1] + U0[1] * s + U0[0] * o],
  sOf = (x, y) => (x - w0[0]) * U0[0] + (y - w0[1]) * U0[1],
  oOf = (x, y) => (y - w0[1]) * U0[0] - (x - w0[0]) * U0[1];
// true where the smell is
export const behind = (x, y) => {
  const s = sOf(x, y),
    o = oOf(x, y);
  return s > 9 && s < 97 && o > 0 && o < 6.5;
};
const dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// one picture for everything flat: worn concrete, the drain, stains, a lid, a puddle, a shadow with oil. [x, y, width, height] in pixels
const ART = {
  ground: [0, 0, 1024, 500],
  drain: [0, 512, 1024, 112],
  stain0: [4, 632, 150, 388],
  stain1: [164, 632, 150, 388],
  stain2: [324, 632, 150, 388],
  lid: [484, 632, 190, 190],
  puddle: [484, 832, 190, 188],
  shade: [684, 632, 336, 190],
  damp: [684, 832, 336, 188],
};
function picture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d'),
    r = dice(4711);
  const on = (name, f) => {
    const [x, y, w, h] = ART[name];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    f(w, h);
    g.restore();
  };
  // soft spot
  const spot = (x, y, a, b, rgb, k) => {
    g.save();
    g.translate(x, y);
    g.scale(a, b);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(${rgb},${k})`);
    q.addColorStop(0.6, `rgba(${rgb},${k * 0.55})`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  on('ground', (w, h) => {
    g.fillStyle = '#918d83';
    g.fillRect(0, 0, w, h);
    // the picture repeats from left to right, so what crosses the edge is drawn on both sides
    const both = (x, f) => [x - w, x, x + w].forEach(f);
    for (let i = 0; i < 70; i++) {
      const y = r() * h,
        a = 40 + r() * 130,
        b = 20 + r() * 60,
        dark = r() < 0.6;
      both(r() * w, (x) => spot(x, y, a, b, dark ? '70,65,56' : '176,170,156', 0.2));
    }
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(60,56,50,.22)' : 'rgba(205,200,188,.2)';
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
    // joints and cracks
    g.strokeStyle = 'rgba(52,48,42,.6)';
    g.lineWidth = 2;
    for (const x of [2, w / 2]) g.strokeRect(x, -5, 0.1, h + 10);
    g.lineWidth = 1.3;
    for (let i = 0; i < 5; i++) {
      let x = 60 + r() * (w - 260),
        y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 9; k++) g.lineTo((x += r() * 22), (y += (r() - 0.5) * 34));
      g.stroke();
    }
    // tyre marks: along the way, and turning into the rows
    for (let i = 0; i < 9; i++) {
      const y = h * (0.42 + r() * 0.4);
      g.strokeStyle = `rgba(38,36,34,${0.1 + r() * 0.12})`;
      g.lineWidth = 9 + r() * 7;
      g.beginPath();
      g.moveTo(-10, y);
      g.bezierCurveTo(w * 0.3, y + 18, w * 0.7, y - 18, w + 10, y);
      g.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const x = 80 + r() * (w - 240);
      g.strokeStyle = `rgba(38,36,34,${0.12 + r() * 0.14})`;
      g.lineWidth = 7 + r() * 4;
      g.beginPath();
      g.moveTo(x, 10);
      g.quadraticCurveTo(x + 8, h * 0.4, x + 90, h * 0.56);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) spot(60 + r() * (w - 120), h * (0.08 + r() * 0.35), 8 + r() * 26, 7 + r() * 16, '22,20,18', 0.55);
    // wet and green towards the drain
    const q = g.createLinearGradient(0, h * 0.72, 0, h);
    q.addColorStop(0, 'rgba(48,50,38,0)');
    q.addColorStop(1, 'rgba(48,50,38,.62)');
    g.fillStyle = q;
    g.fillRect(0, h * 0.72, w, h * 0.28);
  });
  // 4 m of drain: open with dark water, then iron bars
  on('drain', (w, h) => {
    g.fillStyle = '#85817a';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d1f19';
    g.fillRect(0, 16, w, h - 32);
    const q = g.createLinearGradient(0, 16, 0, h - 16);
    q.addColorStop(0, '#0f100d');
    q.addColorStop(0.35, '#2c3024');
    q.addColorStop(0.6, '#4b5140');
    q.addColorStop(1, '#23261c');
    g.fillStyle = q;
    g.fillRect(0, 24, w, h - 44);
    for (let i = 0; i < 46; i++) spot(r() * 640, 30 + r() * (h - 60), 8 + r() * 40, 2 + r() * 5, r() < 0.5 ? '128,136,104' : '14,15,11', 0.5);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = ['#c9c4b4', '#7f6a3f', '#4c6b9a', '#8c8f5b'][i % 4];
      g.fillRect(20 + r() * 600, 30 + r() * (h - 62), 6 + r() * 12, 4 + r() * 5);
    }
    for (let i = 0; i < 60; i++) spot(r() * w, r() < 0.5 ? 14 : h - 14, 10 + r() * 26, 5, '62,82,40', 0.55);
    g.fillStyle = '#121310';
    g.fillRect(660, 12, 364, h - 24);
    g.fillStyle = '#6b5c4d';
    for (let x = 664; x < 1024; x += 17) g.fillRect(x, 12, 8, h - 24);
    g.fillStyle = '#564b41';
    for (const y of [10, h / 2 - 4, h - 18]) g.fillRect(660, y, 364, 8);
  });
  // damp under a pipe: dark in the middle, green at the foot
  for (const k of [0, 1, 2])
    on('stain' + k, (w, h) => {
      for (let i = 0; i < 16; i++) {
        const y = h * (0.1 + 0.9 * Math.sqrt(r()));
        spot(w / 2 + (r() - 0.5) * w * 0.34, y, 12 + ((w * 0.3 * y) / h) * r(), 40 + r() * 70, '62,56,42', 0.3);
      }
      for (let i = 0; i < 12; i++) spot(w / 2 + (r() - 0.5) * w * 0.5, h * (0.72 + r() * 0.3), 10 + r() * 24, 18 + r() * 44, '54,76,34', 0.42);
      for (let i = 0; i < 9; i++) {
        const x = w * (0.3 + r() * 0.4),
          y = h * r() * 0.5;
        g.fillStyle = 'rgba(48,44,34,.05)';
        g.fillRect(x, y, 2 + r() * 4, h * (0.2 + r() * 0.3));
      }
    });
  on('damp', (w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, 'rgba(66,62,46,0)');
    q.addColorStop(0.55, 'rgba(66,62,46,.34)');
    q.addColorStop(1, 'rgba(46,58,30,.75)');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) spot(24 + r() * (w - 48), h * (0.6 + r() * 0.4), 10 + r() * 24, 8 + r() * 24, '56,82,34', 0.4);
  });
  on('lid', (w) => {
    g.fillStyle = '#7b776e';
    g.fillRect(4, 4, w - 8, w - 8);
    g.fillStyle = '#2a2826';
    g.beginPath();
    g.arc(w / 2, w / 2, w * 0.4, 0, 7);
    g.fill();
    g.fillStyle = '#5b5248';
    g.beginPath();
    g.arc(w / 2, w / 2, w * 0.37, 0, 7);
    g.fill();
    g.fillStyle = '#443d36';
    for (let i = -4; i <= 4; i++)
      for (let k = -4; k <= 4; k++) if (i * i + k * k < 17) g.fillRect(w / 2 + i * 14 - 4, w / 2 + k * 14 - 4, 8, 8);
  });
  on('puddle', (w, h) => {
    for (let i = 0; i < 12; i++) spot(w / 2 + (r() - 0.5) * w * 0.36, h / 2 + (r() - 0.5) * h * 0.36, 24 + r() * 26, 14 + r() * 22, '44,45,36', 0.2);
  });
  on('shade', (w, h) => {
    spot(w / 2, h / 2, w * 0.5, h * 0.5, '14,14,13', 0.85);
    spot(w * 0.3, h * 0.5, 34, 24, '8,8,7', 0.8);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// a round pipe through points [x, y, height above the ground there]
function pipe(B, points, r, color, sides = 6) {
  const V = points.map((p) => new THREE.Vector3(...p)),
    rings = V.map((p, i) => {
      const d = new THREE.Vector3().subVectors(V[Math.min(i + 1, V.length - 1)], V[Math.max(i - 1, 0)]).normalize(),
        a = new THREE.Vector3(U0[0], U0[1], 0);
      if (Math.abs(d.dot(a)) > 0.8) a.set(0, 0, 1);
      const e = new THREE.Vector3().crossVectors(d, a).normalize(),
        f = new THREE.Vector3().crossVectors(d, e);
      return Array.from({ length: sides }, (_, k) => {
        const t = (k / sides) * 2 * Math.PI,
          n = e.clone().multiplyScalar(Math.cos(t)).addScaledVector(f, Math.sin(t));
        return { p: p.clone().addScaledVector(n, r).toArray(), n };
      });
    });
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides,
        [a, b, c, d] = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]];
      B.quad(a.p, b.p, c.p, d.p, a.n.clone().add(b.n).normalize().toArray(), color);
    }
}

export function back(kit) {
  const { b, scene } = kit,
    B = new Batch(),
    D = new Batch(),
    all = new THREE.Group(),
    r = dice(977),
    // height above the ground at x, y of a place `h` metres above the floor of the building
    up = (x, y, h) => h + b.y - rise(x, y),
    at = ([x, y], h) => [x, y, h];
  all.name = 'behind academic';
  all.userData.ground = true;
  scene.add(all);
  // a flat piece of the picture. The corners go round, starting at the lower left of the piece; from, to = part of its length
  const show = (name, corners, n, from = 0, to = 1) => {
    const [x, y, w, h] = ART[name],
      whole = name === 'ground' || name === 'drain' ? 0 : 2,
      [l, m] = [(x + whole + (w - 2 * whole) * from) / 1024, (x + whole + (w - 2 * whole) * to) / 1024],
      [t, u] = [1 - (y + 2) / 1024, 1 - (y + h - 2) / 1024];
    D.quad(...corners, n, '#ffffff');
    D.u.splice(-8, 8, l, u, m, u, m, t, l, t);
  };
  // on the ground: middle, direction, length, width
  const lay = (name, p, u, l, w, h, from, to) => {
    const Q = (s, t) => [p[0] + (u[0] * s * l) / 2 - (u[1] * t * w) / 2, p[1] + (u[1] * s * l) / 2 + (u[0] * t * w) / 2, h];
    show(name, [Q(-1, -1), Q(1, -1), Q(1, 1), Q(-1, 1)], [0, 0, 1], from, to);
  };

  // ---- worn concrete from the campus wall to the building, and in the yards between the wings
  const line = [[95.9, 29.6], ...[1, 5, 9, 15, 19].flatMap((i) => [b.p[i], b.p[i + 1]]), [82.1, -66.9]];
  let piece = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [p, q] = [line[i], line[i + 1]],
      n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2));
    for (let k = 0; k < n; k++, piece++) {
      const P = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
        [c, d] = [P(k / n), P((k + 1) / n)],
        foot = (v) => at(E(sOf(...v), 0.13), 0.05),
        t = (piece % 3) / 3;
      show('ground', [at(c, 0.05), at(d, 0.05), foot(d), foot(c)], [0, 0, 1], t, t + 1 / 3);
    }
  }
  for (const [i, j] of [
    [2, 4],
    [6, 8],
    [16, 18],
  ]) {
    // i, j: the two side walls of a yard
    const [p, q, s, t] = [b.p[i], b.p[i + 1], b.p[j], b.p[j + 1]].map((v) => at(v, 0.048));
    show('ground', [q, p, t, s], [0, 0, 1], 0, 0.9);
  }
  show(
    'ground',
    [b.p[11], b.p[10], b.p[15], b.p[14]].map((v) => at(v, 0.048)),
    [0, 0, 1],
    0,
    0.9,
  );

  // ---- the drain along the foot of the building, with low edges of concrete
  const run = FRONTS.flatMap((i) => {
    const { P, L } = kit.edge(i);
    return [P(0, 0.62), P(L, 0.62)];
  });
  const drains = [];
  let gone = 0;
  for (let i = 0; i < run.length - 1; i++) {
    const [p, q] = [run[i], run[i + 1]],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L],
      n = Math.max(1, Math.round(L / 2));
    for (let k = 0; k < n; k++, gone++) {
      const m = [p[0] + u[0] * L * ((k + 0.5) / n), p[1] + u[1] * L * ((k + 0.5) / n)],
        half = gone % 2;
      lay('drain', m, u, L / n + 0.02, 0.44, 0.066, half / 2, (half + 1) / 2);
      drains.push(m);
      if (gone % 7 === 3) lay('lid', [m[0] + 1.05 * U0[1], m[1] - 1.05 * U0[0]], u, 0.78, 0.78, 0.06);
      if (gone % 5 === 1) lay('puddle', [m[0] + 0.75 * U0[1], m[1] - 0.75 * U0[0]], u, 1.9, 1, 0.056);
    }
  }

  // ---- pipes
  const clamp = (P, u, s, from, to, h, w) => {
    const [x, y] = P(s, (from + to) / 2);
    B.box(x, y, up(x, y, h), u, w, to - from, 0.05, IRON, true);
  };
  // down the wall i at s. slabs = the white slabs stand out here, so the upper part passes in front of them
  const down = (i, s, radius, color, slabs, top = TOP) => {
    const { P, u } = kit.edge(i),
      near = radius + 0.05,
      far = slabs ? 0.52 + radius : near,
      p = (o, h) => {
        const [x, y] = P(s, o);
        return [x, y, up(x, y, h)];
      },
      [fx, fy] = P(s, 0.62),
      foot = rise(fx, fy) - b.y;
    const path = [p(0.55, foot + 0.1), p(near + 0.14, foot + 0.2), p(near, foot + 0.36)];
    if (slabs) path.push(p(near, OUT), p(far, OUT + 0.35));
    path.push(p(far, top));
    pipe(B, path, radius, color);
    // joints with a thicker ring, and clamps on the wall
    for (let h = 1.5; h < top - 0.4; h += 3.4) {
      const o = slabs && h > OUT ? far : near;
      clamp(P, u, s, o === near ? 0 : o - radius - 0.03, o + radius + 0.03, h, radius * 2 + 0.07);
      pipe(B, [p(o, h + 0.7), p(o, h + 0.86)], radius * 1.22, color);
    }
    return { P, foot };
  };
  const stain = (i, s, w, h, k) => {
    const { P, n } = kit.edge(i),
      q = (d, z) => {
        const [x, y] = P(s + d, 0.025);
        return [x, y, up(x, y, z)];
      },
      [x, y] = P(s, 0.5),
      foot = rise(x, y) - b.y;
    show('stain' + k, [q(-w / 2, foot), q(w / 2, foot), q(w / 2, foot + h), q(-w / 2, foot + h)], [...n, 0]);
  };
  let z = 0;
  for (const i of FRONTS) {
    const { L, P, u, n } = kit.edge(i),
      count = Math.max(1, Math.floor((L - 2) / 2.6)),
      step = (L - 2) / count;
    // between the windows, which stand `step` metres apart
    for (let k = 1; k < count; k++, z++) {
      const s = 1 + step * k;
      down(i, s - 0.17, 0.065, z % 3 === 1 ? BROWN : GREY, true);
      down(i, s + 0.12, 0.045, z % 3 === 1 ? GREY : BROWN, true, z % 2 ? TOP : TOP - 3.4);
      if (z % 2) down(i, s + 0.33, 0.03, PALE, true, 12);
      stain(i, s, 1.5 + r() * 0.5, 3 + r() * 1.6, z % 3);
      // short pipes from the wet rooms into the big one
      for (let f = 2; f < 6; f += 1 + (z % 2)) {
        const [x, y] = P(s - 0.6, 0.02),
          [X, Y] = P(s - 0.6, 0.58),
          [v, w] = P(s - 0.17, 0.58),
          h = f * 3.4 + 0.42;
        pipe(B, [[x, y, up(x, y, h + 0.1)], [X, Y, up(X, Y, h + 0.08)], [v, w, up(v, w, h - 0.12)]], 0.038, GREY, 5);
      }
    }
    // two pipes along the foot of the wall on small blocks
    const pieces = Math.ceil(L / 3);
    for (const [o, h, radius, color] of [
      [0.13, 0.24, 0.055, GREY],
      [0.1, 0.36, 0.03, PALE],
    ])
      pipe(
        B,
        Array.from({ length: pieces + 1 }, (_, k) => at(P(0.15 + ((L - 0.3) * k) / pieces, o), h)),
        radius,
        color,
      );
    for (let k = 0; k <= pieces; k++) B.box(...P(0.3 + ((L - 0.6) * k) / pieces, 0.1), 0, u, 0.16, 0.2, 0.19, '#9b968a');
    // damp foot of the wall
    const m = Math.max(1, Math.round(L / 3.4));
    for (let k = 0; k < m; k++) {
      const [c, d] = [P((L * k) / m, 0.018), P((L * (k + 1)) / m, 0.018)];
      show('damp', [at(c, 0), at(d, 0), at(d, 1.15), at(c, 1.15)], [...n, 0]);
    }
  }
  // in the yards between the wings the pipes come down in the corners
  for (const i of [3, 7, 11, 17]) {
    const { L } = kit.edge(i);
    down(i, 0.3, 0.065, GREY, false);
    down(i, L - 0.3, 0.065, BROWN, false);
    if (L > 4) down(i, L - 0.52, 0.04, GREY, false);
    stain(i, 0.6, 1.1, 4.2, i % 3);
    stain(i, L - 0.6, 1.1, 3.6, (i + 1) % 3);
  }

  // ---- two-wheelers. [from, to: metres along the campus wall, distance from it, metres between two, heading measured from the line of the wall]
  const quarter = Math.PI / 2,
    rows = [
      [10.6, 21, 1.02, 0.98, -0.8],
      [22.6, 26.2, 1.16, 0.7, -quarter],
      [37.8, 44.6, 1.16, 0.7, -quarter],
      [48.6, 59.4, 0.56, 2.05, 0],
      [61.4, 63.2, 0.8, 1.52, -0.42],
      [66, 80, 0.8, 1.52, -0.42],
      [82.4, 85.3, 1.16, 0.7, quarter],
      [87, 96.4, 1.02, 0.98, -0.8],
    ].map(([s, t, o, gap, a]) => ({ from: E(s, o), to: E(t, o), gap, face: ALONG + a }));
  // in the three wide yards: [wall, from, to]. They stand along one side, the other side is the way
  for (const [i, s, t] of [
    [2, 0.9, 8.6],
    [10, 0.9, 7.2],
    [18, 1, 6.4],
  ]) {
    const { P } = kit.edge(i);
    rows.push({ from: P(s, 1.12), to: P(t, 1.12), gap: 0.7 });
  }
  rows.forEach((q, k) => {
    const { list, walls } = parkRow(all, { ...q, skip: 0.07, seed: 61 + k });
    INSIDE.push(...walls);
    for (const v of list) if (v.kind !== 'bicycle') lay('shade', [v.x, v.y], [Math.cos(v.a), Math.sin(v.a)], 2, 0.8, 0.057);
  });

  // ---- cars: two along the campus wall where the strip is wide, three with the nose to the wall in the south corner
  const cars = [
      [...E(29.2, 1.12), ALONG, '#e9e9e6'],
      [...E(34.4, 1.1), ALONG + Math.PI, '#8f9396'],
      [80.6, -64.8, -quarter, '#a9adb0'],
      [77.9, -64.7, -quarter + 0.03, '#6b1a18'],
      [75.2, -64.9, quarter, '#e9e9e6'],
    ],
    g = KIND.hatch(1).done(),
    m = new THREE.InstancedMesh(g, material(), cars.length),
    iv = new Float32Array(cars.length * 4),
    o3 = new THREE.Object3D();
  cars.forEach(([x, y, a, color], i) => {
    o3.position.set(x, 0.05, -y);
    o3.rotation.y = a;
    o3.updateMatrix();
    m.setMatrixAt(i, o3.matrix);
    m.setColorAt(i, new THREE.Color(color));
    iv.set([(i * 3 + 1) % 8, 0.4 + 0.08 * (i % 4), i * 1.3, 0], i * 4);
    const u = [Math.cos(a), Math.sin(a)];
    lay('shade', [x, y], u, 4.7, 2.5, 0.058);
    for (const k of [-0.75, 0, 0.75])
      INSIDE.push([
        [x - u[0] * 1.9 - u[1] * k, y - u[1] * 1.9 + u[0] * k],
        [x + u[0] * 1.9 - u[1] * k, y + u[1] * 1.9 + u[0] * k],
      ]);
  });
  g.setAttribute('iv', new THREE.InstancedBufferAttribute(iv, 4));
  m.name = 'cars behind academic';
  m.receiveShadow = true;
  m.computeBoundingSphere();
  all.add(m);

  // ---- the two meshes
  const pipes = B.mesh(kit.mats.paint, false),
    flat = D.mesh(
      new THREE.MeshStandardMaterial({
        map: picture(),
        roughness: 0.86,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      false,
    );
  pipes.name = 'pipes behind academic';
  flat.name = 'ground behind academic';
  all.add(pipes, flat);

  // ---- flies above the drain. The graphics card moves them; more than 25 m away they have no size
  const spots = drains.filter((_, i) => i % 6 === 2),
    each = 6,
    fly = new THREE.BufferGeometry(),
    k = 0.011;
  // body and two wings
  fly.setAttribute('position', new THREE.Float32BufferAttribute([-k, 0, 0, k, 0.003, 0, 0, -k, 0, 0, 0, 0, k, k, k, -k, k, k], 3));
  fly.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  const skin = new THREE.MeshBasicMaterial({ color: '#15140f', side: THREE.DoubleSide });
  skin.onBeforeCompile = (s) => {
    s.uniforms.uT = U.t;
    s.vertexShader =
      'uniform float uT;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `vec3 seat=instanceMatrix[3].xyz;float q=fract(seat.x*7.13+seat.z*3.71+seat.y*11.)*6.2832,w=1.6+q*.35;
vec3 transformed=position*(1.+.35*sin(uT*40.+q))*step(distance(seat.xz,cameraPosition.xz),25.);
transformed+=vec3(sin(uT*w+q)*.34+sin(uT*w*2.7+q*3.)*.1,sin(uT*w*1.7+q*2.)*.2+sin(uT*5.3+q)*.05,cos(uT*w*1.2+q*5.)*.34);`,
      );
  };
  skin.customProgramCacheKey = () => 'flies';
  const flies = new THREE.InstancedMesh(fly, skin, spots.length * each);
  spots.forEach(([x, y], i) => {
    for (let j = 0; j < each; j++) {
      o3.position.set(x + (r() - 0.5) * 0.7, 0.45 + r() * 0.9, -(y + (r() - 0.5) * 0.9));
      o3.rotation.set(0, r() * 6, 0);
      o3.updateMatrix();
      flies.setMatrixAt(i * each + j, o3.matrix);
    }
  });
  flies.name = 'flies';
  flies.frustumCulled = false;
  // This mesh stays on and decides about the rest: nothing is drawn from far away, or from the ground on the other side of the building
  const number = flies.count;
  flies.onBeforeRender = (_, __, cam) => {
    if (!cam.isPerspectiveCamera) return;
    const x = cam.matrixWorld.elements[12],
      y = -cam.matrixWorld.elements[14],
      s = sOf(x, y),
      o = oOf(x, y),
      d = Math.hypot(o, Math.max(0, -s, s - LONG)),
      hidden = o > 12 && s > 14 && s < 92 && cam.matrixWorld.elements[13] < b.y + 14;
    all.visible = d < FAR && !hidden;
    flies.count = d < 25 ? number : 0;
  };
  flies.userData.ground = true;
  scene.add(flies);
}
