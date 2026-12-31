// The street side of the campus: compound wall with painted base, footpath, kerb, cycle track, lamps, benches, bollards. gates.js calls it.
// SEEN (Street View, Mar 2026 and Feb 2025): dark grey wall base with rust-red foot, white posts with a tall dark slot, steel grille with slanted bars; painted base between Gate 1 and Gate 2;
//  grey interlocking pavers with a yellow tactile line, granite benches, black bollards with red bands, bronze lamp posts with hanging lanterns, black and white poles, dusty-red cycle track along the kerb.
//  At Gate 4: white base, brown posts, brown lattice.
// GUESS: the pictures on the wall (our own), the exact places of the lamps, benches and poles. The real footpath is wider: the open map puts the road too near to the wall.
import * as THREE from 'three';
import { Batch, C, col } from './build.js';
import { BOUND } from './campus.js';
import { dist } from './lay.js';
import { ground, streetLight } from './look.js';
const around = await fetch('around.json').then((r) => r.json()),
  LANES = around.r.filter((r) => !r[2] && r[1].startsWith('Krantisinha')).map((r) => r[3]);
// A line along the street, from left to right for a person who stands outside. at(s,o): s metres along it, o metres towards the street
export function line(q) {
  const L = [];
  let t = 0;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i],
      b = q[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    L.push({ a, l, t, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] });
    t += l;
  }
  const part = (s) => L.find((p) => s <= p.t + p.l) || L[L.length - 1],
    near = (x, y) => {
      let m = 1e9,
        r = 0;
      for (const p of L) {
        const k = Math.max(0, Math.min(p.l, (x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1])),
          d = Math.hypot(p.a[0] + p.u[0] * k - x, p.a[1] + p.u[1] * k - y);
        if (d < m) {
          m = d;
          r = p.t + k;
        }
      }
      return r;
    };
  return {
    len: t,
    near,
    u: (s) => part(s).u,
    at: (s, o = 0) => {
      const p = part(s),
        k = s - p.t;
      return [p.a[0] + p.u[0] * k + p.u[1] * o, p.a[1] + p.u[1] * k - p.u[0] * o];
    },
  };
}
export const SOUTH = line([BOUND[1], BOUND[0], BOUND[12], BOUND[11]]),
  NORTH = line([BOUND[7], BOUND[6], BOUND[5]]);
const DARK = '#5d6064',
  WHITE = '#e9e8e2',
  RUST = '#8a5b45',
  BROWN = '#8d7868',
  STEEL = '#7d888d';
// the lower two corners of the last quad get another colour: a soft change from one to the other
export const foot = (B, c) => {
  const q = col(c),
    k = B.c.length - 12;
  for (const i of [0, 3]) B.c.splice(k + i, 3, q.r, q.g, q.b);
};
// a flat bar from a to b ([x,y,h]), seen from both sides
export const bar = (B, a, b, n, w, c) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d) || 1,
    x = [
      (((d[1] * n[2] - d[2] * n[1]) / l) * w) / 2,
      (((d[2] * n[0] - d[0] * n[2]) / l) * w) / 2,
      (((d[0] * n[1] - d[1] * n[0]) / l) * w) / 2,
    ],
    m = (p, s) => p.map((v, i) => v + x[i] * s);
  for (const s of [1, -1])
    B.quad(
      m(a, -1),
      m(b, -1),
      m(b, 1),
      m(a, 1),
      n.map((v) => v * s),
      c,
    );
};
// slanted lines, w metres apart, inside the box [x0,x1] x [y0,y1]. dir 1 = /, -1 = \
export const slants = (x0, x1, y0, y1, w, dir, f) => {
  const H = y1 - y0;
  for (let k = x0 - H + w * 0.6; k < x1; k += w) {
    let a = [k, y0],
      b = [k + H, y1];
    if (a[0] < x0) a = [x0, y0 + x0 - k];
    if (b[0] > x1) b = [x1, y0 + x1 - k];
    if (b[0] - a[0] < 0.06) continue;
    dir > 0 ? f(a, b) : f([x0 + x1 - a[0], a[1]], [x0 + x1 - b[0], b[1]]);
  }
};
const tube = (B, x, y, p, c, seg = 8) => {
  for (let i = 0; i < p.length - 1; i++)
    B.cyl(x, y, p[i][1], p[i][0], p[i + 1][1] - p[i][1], p[i][2] || c, seg, p[i + 1][0], false);
};
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
export const picture = (c) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, color: '#d8d8d4', roughness: 0.95, envMapIntensity: 0.5 });
};
// a face that shows the part [x,y,w,h] of a 1024 px picture. a,b,c,d = lower left, lower right, upper right, upper left
export const show = (B, a, b, c, d, n, [x, y, w, h], color = '#ffffff') => {
  B.quad(a, b, c, d, n, color);
  const l = x / 1024,
    r = (x + w) / 1024,
    t = 1 - y / 1024,
    o = 1 - (y + h) / 1024;
  B.u.splice(-8, 8, l, o, r, o, r, t, l, t);
};

// ten plain wall pictures, two in a row, each 512 x 200
function murals() {
  const [c, g] = canvas(1024, 1024),
    P = {
      pink: '#e3aaa4',
      sky: '#a5c0de',
      sand: '#ecdcc6',
      teal: '#7fb0ad',
      blue: '#5f86bd',
      coral: '#d9796a',
      leaf: '#86a878',
      gold: '#e2b466',
      plum: '#8d6f95',
      white: '#f3ede2',
    };
  const box = (c, x, y, w, h) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    dot = (c, x, y, r) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, 6.3);
      g.fill();
    },
    wave = (c, y, a, l, p = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 210);
      for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x / l + p) * a);
      g.lineTo(512, 210);
      g.fill();
    };
  const leaf = (c, x, y, a, l) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.5, -l * 0.32, l, 0);
    g.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0);
    g.fill();
    g.strokeStyle = P.white;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(l * 0.85, 0);
    g.stroke();
    g.restore();
  };
  const stem = (x, c, h = 170) => {
    g.strokeStyle = c;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, 200);
    g.quadraticCurveTo(x + 14, 200 - h / 2, x, 200 - h);
    g.stroke();
    for (let k = 0; k < 6; k++) leaf(c, x + 5, 190 - (k * h) / 6.4, k % 2 ? -0.6 : -2.5, 54 - k * 4);
    leaf(c, x, 200 - h, -1.6, 36);
  };
  const rays = (x, y, a, b) => {
    box(a, 0, 0, 512, 200);
    g.fillStyle = b;
    for (let k = 0; k < 20; k += 2) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(k * 0.3142) * 700, y + Math.sin(k * 0.3142) * 700);
      g.lineTo(x + Math.cos((k + 1) * 0.3142) * 700, y + Math.sin((k + 1) * 0.3142) * 700);
      g.fill();
    }
  };
  const tree = (x, y, s, c) => {
      box('#8a6350', x - 5 * s, y - 50 * s, 10 * s, 60 * s);
      for (const [a, b, r] of [
        [0, -78, 34],
        [-24, -58, 24],
        [24, -58, 24],
      ])
        dot(c, x + a * s, y + b * s, r * s);
    },
    hill = (c, x, y, r) => dot(c, x, y + r, r);
  const book = (x, y, c, s = 1) => {
    for (const e of [-1, 1]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + e * 74 * s, y - 18 * s);
      g.lineTo(x + e * 74 * s, y + 52 * s);
      g.lineTo(x, y + 70 * s);
      g.fill();
      g.fillStyle = P.white;
      g.beginPath();
      g.moveTo(x, y - 6 * s);
      g.lineTo(x + e * 66 * s, y - 26 * s);
      g.lineTo(x + e * 66 * s, y + 40 * s);
      g.lineTo(x, y + 58 * s);
      g.fill();
      g.strokeStyle = P.sky;
      g.lineWidth = 3;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.moveTo(x + e * 10 * s, y + (6 + k * 12) * s);
        g.lineTo(x + e * 56 * s, y + (-8 + k * 12) * s);
        g.stroke();
      }
    }
  };
  [
    () => {
      box(P.sky, 0, 0, 512, 200);
      wave(P.white, 70, 16, 42);
      wave(P.blue, 96, 18, 48, 1);
      wave(P.sky, 124, 14, 40, 2);
      wave(P.pink, 150, 14, 52, 3);
      dot(P.gold, 420, 48, 28);
    },
    () => {
      box(P.sand, 0, 0, 512, 200);
      [40, 130, 225, 320, 410, 480].forEach((x, i) => stem(x, [P.leaf, P.teal, P.coral][i % 3], 150 + (i % 2) * 24));
    },
    () => {
      rays(256, 210, P.sand, P.pink);
      dot(P.gold, 256, 210, 82);
      dot(P.coral, 256, 210, 56);
    },
    () => {
      box(P.sky, 0, 0, 512, 200);
      for (const [x, y] of [
        [70, 40],
        [400, 34],
        [250, 60],
      ])
        for (const k of [-22, 0, 22]) dot(P.white, x + k, y + Math.abs(k) * 0.3, 20);
      hill(P.leaf, 120, 110, 190);
      hill(P.teal, 400, 124, 220);
      tree(90, 140, 1, P.leaf);
      tree(210, 160, 0.8, P.teal);
      tree(430, 140, 1.05, '#6f9a68');
    },
    () => {
      box(P.pink, 0, 0, 512, 200);
      wave(P.sand, 150, 8, 70);
      book(120, 80, P.blue);
      book(300, 90, P.plum, 0.9);
      book(440, 96, P.coral, 0.7);
      for (const [x, y] of [
        [40, 40],
        [210, 36],
        [380, 40],
        [490, 46],
      ])
        dot(P.white, x, y, 7);
    },
    () => {
      box(P.white, 0, 0, 512, 200);
      for (const [x, r] of [
        [256, 190],
        [60, 110],
        [455, 110],
      ])
        for (const [k, c] of [
          [1, P.coral],
          [0.8, P.white],
          [0.62, P.blue],
          [0.44, P.sand],
          [0.26, P.gold],
        ])
          dot(c, x, 110, r * k * 0.8);
    },
    () => {
      rays(90, 60, P.sky, '#bdd2e6');
      dot(P.gold, 90, 60, 36);
      wave(P.leaf, 150, 12, 60);
      g.strokeStyle = P.white;
      g.lineWidth = 5;
      for (const [x, y] of [
        [250, 60],
        [310, 44],
        [370, 74],
        [440, 50],
      ]) {
        g.beginPath();
        g.moveTo(x - 20, y - 10);
        g.quadraticCurveTo(x - 8, y - 16, x, y);
        g.quadraticCurveTo(x + 8, y - 16, x + 20, y - 10);
        g.stroke();
      }
    },
    () => {
      box(P.blue, 0, 0, 512, 200);
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 57,
          y = 70 + (i % 3) * 38;
        for (let k = 0; k < 6; k++) leaf([P.pink, P.gold, P.white][i % 3], x, y, k * 1.047, 30);
        dot(P.coral, x, y, 8);
      }
      wave(P.teal, 176, 8, 30);
    },
    () => {
      box(P.sand, 0, 0, 512, 200);
      for (const [x, h, c] of [
        [80, 150, P.sky],
        [190, 110, P.teal],
        [300, 170, P.blue],
        [430, 130, P.sky],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x - 120, 200);
        g.lineTo(x, 200 - h);
        g.lineTo(x + 120, 200);
        g.fill();
        g.fillStyle = P.white;
        g.beginPath();
        g.moveTo(x - 24, 200 - h * 0.8);
        g.lineTo(x, 200 - h);
        g.lineTo(x + 24, 200 - h * 0.8);
        g.fill();
      }
      wave(P.coral, 176, 9, 46);
    },
    () => {
      box(P.pink, 0, 0, 512, 200);
      wave(P.coral, 120, 26, 60);
      wave(P.sand, 140, 24, 60, 0.3);
      wave(P.sky, 160, 22, 60, 0.6);
      for (let k = 0; k < 5; k++) leaf(P.leaf, 50 + k * 105, 60 + (k % 2) * 20, -0.5 + k * 0.2, 64);
    },
  ].forEach((f, i) => {
    g.save();
    g.translate((i % 2) * 512, (i >> 1) * 204);
    g.beginPath();
    g.rect(0, 0, 512, 204);
    g.clip();
    f();
    g.restore();
  });
  // old paint: many pale and dark spots
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = i % 3 ? 'rgba(255,250,240,.10)' : 'rgba(90,70,60,.07)';
    g.fillRect((i * 379) % 1024, (i * i * 7 + i * 113) % 1024, 4 + (i % 9), 3 + (i % 7));
  }
  return c;
}

// grey interlocking blocks, 1.2 m wide
function blocks() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#fbfaf6';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 8; x++) {
      const v = 205 + ((x * 53 + y * 97 + x * y * 31) % 42);
      g.fillStyle = `rgb(${v},${v - 2},${v - 7})`;
      const o = (y % 2) * 16;
      for (const k of [0, 256]) {
        g.beginPath();
        g.moveTo(x * 32 + o - k + 1, y * 16 + 3);
        g.lineTo(x * 32 + o - k + 16, y * 16);
        g.lineTo(x * 32 + o - k + 31, y * 16 + 3);
        g.lineTo(x * 32 + o - k + 31, y * 16 + 12);
        g.lineTo(x * 32 + o - k + 16, y * 16 + 15);
        g.lineTo(x * 32 + o - k + 1, y * 16 + 12);
        g.fill();
      }
      g.strokeStyle = 'rgba(120,116,108,.55)';
      g.lineWidth = 1.3;
      g.strokeRect(x * 32 + o, y * 16, 32, 16);
    }
  // a plain corner for everything that is not made of blocks
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// gaps: {line, s, left, right} = where a gate stands, drive = half of the way in
export function buildStreet({ scene, pr, solids, gates }) {
  const paint = new Batch(),
    floor = new Batch(),
    mats = [];
  const near = (l, s, r) => gates.some((g) => g.line === l && s > g.s - g.left - r && s < g.s + g.right + r);
  // ---- wall. kind: how the base, the posts and the grille look
  const wall = (l, look, pic) => {
    const cuts = gates
      .filter((g) => g.line === l)
      .map((g) => [g.s - g.left, g.s + g.right])
      .sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [a, b] of [...cuts, [l.len, l.len]]) {
      const F = from,
        T = a;
      from = b;
      if (T - F < 0.8) continue;
      solids.push(
        ...(() => {
          const o = [];
          for (let s = F; s < T - 0.01; s += (T - F) / Math.ceil((T - F) / 12))
            o.push([l.at(s), l.at(Math.min(T, s + (T - F) / Math.ceil((T - F) / 12)))]);
          return o;
        })(),
      );
      const n = Math.max(1, Math.round((T - F) / look.step)),
        w = (T - F) / n,
        H = look.base,
        hw = look.post / 2;
      for (let i = 0; i <= n; i++) {
        const s = Math.max(F + hw, Math.min(T - hw, F + i * w)),
          u = l.u(s),
          v = [u[1], -u[0], 0],
          q = l.at(s);
        if (look.slot) {
          for (const e of [-1, 1]) pr.box(...l.at(s + e * (hw - 0.11)), 0, u, 0.22, 0.5, look.top - 0.24, WHITE);
          pr.box(...q, look.top - 0.24, u, look.post, 0.5, 0.24, WHITE, true);
          const a = l.at(s - hw + 0.2, 0.06),
            b = l.at(s + hw - 0.2, 0.06);
          pr.quad([...a, 0], [...b, 0], [...b, look.top - 0.2], [...a, look.top - 0.2], v, '#565b5f');
          const c = l.at(s - hw + 0.2, -0.06),
            d = l.at(s + hw - 0.2, -0.06);
          pr.quad([...c, 0], [...d, 0], [...d, look.top - 0.2], [...c, look.top - 0.2], [-v[0], -v[1], 0], '#565b5f');
        } else {
          pr.box(...q, 0, u, look.post, 0.42, look.top, BROWN);
          if (i % 2)
            tube(
              pr,
              ...q,
              [
                [0.05, look.top],
                [0.05, look.top + 0.2, '#3a3a38'],
                [0.17, look.top + 0.22, '#f0ece0'],
                [0.15, look.top + 0.4, '#4a4541'],
                [0.02, look.top + 0.52],
              ],
              '#3a3a38',
              7,
            );
        }
        if (i === n) continue;
        const a0 = (i ? F + i * w : F + hw) + hw,
          b0 = (i + 1 === n ? T - hw : F + (i + 1) * w) - hw;
        if (b0 - a0 < 0.3) continue;
        const o = 0.11,
          A = l.at(a0, o),
          B = l.at(b0, o),
          D = l.at(a0, -o),
          E = l.at(b0, -o),
          z = H * 0.42,
          out = v,
          back = [-v[0], -v[1], 0],
          m = pic ? pic((a0 + b0) / 2) : null;
        if (m !== null) {
          const x = (m % 2) * 512,
            y = (m >> 1) * 204;
          show(paint, [...A, 0], [...B, 0], [...B, z], [...A, z], out, [x + 2, y + 198 * 0.58, 508, 198 * 0.42]);
          foot(paint, '#b98f7c');
          show(paint, [...A, z], [...B, z], [...B, H], [...A, H], out, [x + 2, y + 1, 508, 198 * 0.58]);
        } else {
          pr.quad([...A, 0], [...B, 0], [...B, z], [...A, z], out, look.color);
          foot(pr, look.foot);
          pr.quad([...A, z], [...B, z], [...B, H], [...A, H], out, look.color);
        }
        pr.quad([...D, 0], [...E, 0], [...E, H], [...D, H], back, look.inside);
        pr.quad([...A, H], [...B, H], [...E, H], [...D, H], [0, 0, 1], look.color);
        mats.push({ p: l.at((a0 + b0) / 2), u: l.u((a0 + b0) / 2), w: b0 - a0, h: H + 0.03, k: look.grille, f: i % 2 });
      }
    }
  };
  const g1 = gates.find((g) => g.id === 'Gate 1'),
    g2 = gates.find((g) => g.id === 'Gate 2');
  let k = 0;
  wall(
    SOUTH,
    { step: 4.4, base: 1.25, post: 1.02, top: 2.35, slot: true, color: DARK, foot: RUST, inside: '#a5a49d', grille: STEEL },
    (s) => (s > g1.s && s < g2.s ? k++ % 10 : null),
  );
  wall(NORTH, {
    step: 3.6,
    base: 1.4,
    post: 0.36,
    top: 2.3,
    color: '#e6e2d8',
    foot: '#a9937f',
    inside: '#dcd8cc',
    grille: '#8a705e',
  });
  // ---- one steel panel, 3.2 x .8 m, used for every opening above the wall
  {
    const G = new Batch(),
      n = [0, 1, 0],
      P = (x, y) => [x, 0, y],
      put = (a, b, w) => bar(G, P(...a), P(...b), n, w, '#ffffff');
    for (const y of [0.03, 0.77]) {
      put([-1.6, y], [1.6, y], 0.05);
      G.quad([-1.6, -0.02, y], [1.6, -0.02, y], [1.6, 0.02, y], [-1.6, 0.02, y], [0, 0, 1], '#ffffff');
    }
    for (const x of [-1.57, 0, 1.57]) put([x, 0], [x, 0.8], 0.045);
    slants(-1.57, 0, 0.03, 0.77, 0.19, -1, (a, b) => put(a, b, 0.028));
    slants(0, 1.57, 0.03, 0.77, 0.19, 1, (a, b) => put(a, b, 0.028));
    const m = new THREE.InstancedMesh(
        G.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 })).geometry,
        new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.2 }),
        mats.length,
      ),
      d = new THREE.Object3D(),
      c = new THREE.Color();
    mats.forEach((q, i) => {
      d.position.set(q.p[0], q.h, -q.p[1]);
      d.rotation.y = Math.atan2(q.u[1], q.u[0]) + (q.f ? 0 : Math.PI);
      d.scale.set(q.w / 3.2, 1, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(q.k));
    });
    m.receiveShadow = true;
    m.name = 'street grille';
    scene.add(m);
  }
  // ---- footpath. W(s) = its width: as wide as the road on the map lets it, so that the cars do not touch it
  const S = SOUTH,
    cuts = S.near(...BOUND[12]),
    W = (s) => {
      const D = Math.min(...LANES.map((q) => dist(...S.at(s), q)));
      return Math.max(1.75, Math.min(3.5, D - 1.15 - (s < cuts + 3 ? 3.5 : 2.1)));
    },
    TR = 1.15;
  const strip = (s, t, a, b, h, c, tile) => {
    const [A, B, D, E] = [S.at(s, a[0]), S.at(t, a[1]), S.at(t, b[1]), S.at(s, b[0])];
    floor.quad([...A, h], [...B, h], [...D, h], [...E, h], [0, 0, 1], c);
    const f = tile
      ? [s / 1.2, a[0] / 1.2, t / 1.2, a[1] / 1.2, t / 1.2, b[1] / 1.2, s / 1.2, b[0] / 1.2]
      : Array(4).fill([0.061, 0.03]).flat();
    floor.u.splice(-8, 8, ...f);
  };
  const from = gates.find((g) => g.id === 'Side gate').s + 3.2,
    ways = gates.filter((g) => g.line === S),
    onWay = (s) => ways.some((g) => Math.abs(s - g.s) < g.drive + 0.9);
  const cut = [
      from,
      S.len - 0.2,
      ...ways.filter((g) => g.s > from).flatMap((g) => [g.s - g.drive - 0.9, g.s + g.drive + 0.9]),
    ].sort((a, b) => a - b),
    st = [];
  for (let i = 0; i < cut.length - 1; i++) {
    const n = Math.ceil((cut[i + 1] - cut[i]) / 3.4);
    for (let j = 0; j < n; j++)
      st.push([cut[i] + ((cut[i + 1] - cut[i]) * j) / n, cut[i] + ((cut[i + 1] - cut[i]) * (j + 1)) / n]);
  }
  st.forEach(([s, t], i) => {
    const a = W(s),
      b = W(t),
      way = onWay((s + t) / 2),
      g = '#a9a59d';
    strip(s, t, [-0.1, -0.1], [a - 0.08, b - 0.08], 0.07, way ? '#b3aea4' : g, true);
    strip(s, t, [a + 0.08, b + 0.08], [a + TR, b + TR], 0.055, '#a06f69');
    if (i % 2) strip(s, t - 0.8, [a + TR, b + TR], [a + TR + 0.12, b + TR + 0.12], 0.056, '#dcdad2');
    if (!way) {
      strip(s, t, [a * 0.6 - 0.15, b * 0.6 - 0.15], [a * 0.6 + 0.15, b * 0.6 + 0.15], 0.078, '#c0a05c', true);
      // kerb: front, top, back
      const p = (q, o, h) => [...S.at(q, o), h],
        u = S.u(s),
        n = [u[1], -u[0], 0],
        c = i % 2 ? '#a3a19a' : '#98968f';
      pr.quad(p(s, a + 0.08, 0), p(t, b + 0.08, 0), p(t, b + 0.08, 0.17), p(s, a + 0.08, 0.17), n, c);
      pr.quad(p(s, a - 0.1, 0.17), p(t, b - 0.1, 0.17), p(t, b + 0.08, 0.17), p(s, a + 0.08, 0.17), [0, 0, 1], c);
      pr.quad(p(s, a - 0.1, 0.05), p(t, b - 0.1, 0.05), p(t, b - 0.1, 0.17), p(s, a - 0.1, 0.17), [-n[0], -n[1], 0], c);
    } else strip(s, t, [a - 0.08, b - 0.08], [a + 0.08, b + 0.08], 0.06, '#9d9a92');
  });
  // Gate 4: a yard with big light and dark squares, and a plain strip along the wall where cars stop
  {
    const l = NORTH,
      n = 26;
    for (let i = 0; i < n; i++) {
      const a = (l.len * i) / n,
        b = (l.len * (i + 1)) / n;
      floor.quad(
        [...l.at(a, 0.1), 0.035],
        [...l.at(b, 0.1), 0.035],
        [...l.at(b, 3.5), 0.035],
        [...l.at(a, 3.5), 0.035],
        [0, 0, 1],
        i % 2 ? '#958f85' : '#99938a',
      );
      floor.u.splice(-8, 8, ...Array(4).fill([0.061, 0.03]).flat());
    }
  }
  {
    const g = gates.find((g) => g.id === 'Gate 4'),
      l = NORTH;
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 3; j++) {
        const s = g.s - 9 + i * 1.8,
          o = -0.1 + j * 1.2,
          q = [
            [s, o],
            [s + 1.8, o],
            [s + 1.8, o + 1.2],
            [s, o + 1.2],
          ].map((p) => [...l.at(...p), 0.06]);
        floor.quad(...q, [0, 0, 1], (i + j) % 2 ? '#807f7d' : '#a8a39b');
        floor.u.splice(-8, 8, ...Array(4).fill([0.061, 0.03]).flat());
      }
  }
  // ---- things on the footpath
  const post = (q, r = 0.12) =>
      solids.push([
        [q[0] - r, q[1]],
        [q[0] + r, q[1]],
      ]),
    BZ = '#8a6a42',
    lantern = (x, y, h) => {
      streetLight(x, y, h - 0.31);
      tube(
        pr,
        x,
        y,
        [
          [0.03, h + 0.3],
          [0.07, h + 0.22],
          [0.12, h + 0.12],
          [0.3, h],
          [0.27, h - 0.05, '#e9dfc0'],
          [0.13, h - 0.05, '#e9dfc0'],
          [0.15, h - 0.18, '#e9dfc0'],
          [0.05, h - 0.32],
        ]
          .reverse()
          .map(([r, z, c], i) => [r, z, i < 3 ? '#e9dfc0' : BZ]),
        BZ,
        7,
      );
    };
  const lamp = (s, two) => {
    const q = S.at(s, W(s) - 0.42),
      u = S.u(s),
      v = [u[1], -u[0]],
      at = (o, h) => [q[0] + v[0] * o, q[1] + v[1] * o, h];
    tube(
      pr,
      ...q,
      [
        [0.24, 0.05],
        [0.24, 0.18],
        [0.15, 0.24],
        [0.15, 0.42],
        [0.2, 0.5],
        [0.1, 0.66],
        [0.07, 1.2],
        [0.095, 1.25],
        [0.06, 1.32],
        [0.045, 5.1],
        [0.08, 5.15],
        [0.02, 5.45],
      ],
      BZ,
      7,
    );
    for (const [h, e] of two
      ? [
          [4.75, 1],
          [3.6, -1],
        ]
      : [[4.75, 1]]) {
      const a = [
        [0, h - 0.45],
        [0.28, h - 0.1],
        [0.55, h + 0.12],
        [0.82, h + 0.08],
        [0.9, h - 0.1],
      ];
      for (let i = 0; i < 4; i++) {
        bar(pr, at(a[i][0] * e, a[i][1]), at(a[i + 1][0] * e, a[i + 1][1]), [u[0], u[1], 0], 0.055, BZ);
        bar(pr, at(a[i][0] * e, a[i][1]), at(a[i + 1][0] * e, a[i + 1][1]), [v[0] * 0.4, v[1] * 0.4, 0.9], 0.045, BZ);
      }
      lantern(...at(0.9 * e, 0).slice(0, 2), h - 0.36);
    }
    post(q, 0.2);
  };
  const bollard = (s, o) => {
    const q = S.at(s, o);
    tube(
      pr,
      ...q,
      [
        [0.09, 0.05, '#26282a'],
        [0.09, 0.42, '#b8382c'],
        [0.09, 0.5, '#26282a'],
        [0.09, 0.6, '#b8382c'],
        [0.09, 0.68, '#26282a'],
        [0.1, 0.76, '#26282a'],
        [0.02, 0.84],
      ],
      '#26282a',
      7,
    );
    post(q, 0.05);
  };
  const bench = (s, o = 0.78) => {
    const q = S.at(s, o),
      u = S.u(s);
    pr.box(...q, 0.42, u, 1.5, 0.42, 0.09, '#8b8680', true);
    for (const e of [-0.52, 0.52]) pr.box(q[0] + u[0] * e, q[1] + u[1] * e, 0.05, u, 0.2, 0.36, 0.37, '#a19c93');
    solids.push([S.at(s - 0.7, o), S.at(s + 0.7, o)]);
  };
  const pole = (s) => {
    const q = S.at(s, W(s) - 0.3);
    for (let i = 0; i < 6; i++) pr.cyl(...q, 0.05 + i * 0.42, 0.045, 0.42, i % 2 ? '#efeeea' : '#222426', 6, 0.045, i === 5);
    post(q, 0.05);
  };
  let i = 0;
  for (let s = from + 5; s < S.len - 3; s += 15.5) if (!near(S, s, 0)) lamp(s, i++ % 2);
  for (let s = from + 2.5, j = 0; s < S.len - 3; s += 6.1, j++) if (!near(S, s, 1.2) && j % 4 !== 3) bench(s);
  // bollards at both sides of every way in, and the long row in front of the Admin building
  for (const g of ways)
    if (g.id !== 'Side gate')
      for (const e of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const s = g.s + e * (g.drive + 1.15);
          bollard(s + e * j * 0.05, 0.75 + (j * (W(s) - 1.1)) / 3);
        }
  for (let j = 0; j < 11; j++) if (j !== 5) bollard(g1.s + 30 + j * 1.15, W(g1.s + 30 + j * 1.15) - 0.35);
  const signs = [];
  for (const g of ways)
    if (g.id !== 'Side gate')
      for (const e of [-1, 1]) {
        const s = g.s + e * (g.drive + 2.2);
        pole(s);
        signs.push([s, W(s) - 0.3]);
      }
  for (const s of [g1.s + 24, g1.s + 44, g2.s + 26, g2.s + 48]) pole(s);
  {
    const m = paint.mesh(picture(murals()), false);
    m.name = 'street murals';
    scene.add(m);
  }
  {
    const t = blocks(),
      mt = ground(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          map: t,
          roughness: 0.92,
          polygonOffset: true,
          polygonOffsetFactor: -6,
          polygonOffsetUnits: -12,
        }),
        0.8,
        0.24,
      ),
      m = floor.mesh(mt, false);
    m.name = 'street floor';
    scene.add(m);
  }
  return { signs, at: S.at, u: S.u };
}
