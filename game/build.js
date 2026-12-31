// Tools that turn flat map shapes into detailed buildings.
// Map units are metres: x = east, y = north. In 3D: (x, height, -y).
import * as THREE from 'three';
export const C = {
  cream: '#ece5d2',
  white: '#e9e9e4',
  yellow: '#eca03a',
  blue: '#1c6a99',
  deep: '#174f7c',
  orange: '#e9781f',
  grey: '#a9aaa6',
  roof: '#b9b6ac',
  bright: '#dcdedd',
  dark: '#30343a',
  frame: '#cfd2d1',
  trunk: '#6b5a47',
};
const tmp = {};
export const col = (h) => tmp[h] || (tmp[h] = new THREE.Color(h));
let seed = 7;
export const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
// start the row of random numbers again, so that a change in one part does not move the trees and cars of the next part
export const reseed = (n) => {
  seed = n;
};
// How a piece of glass is drawn. The frames and bars are drawn by the graphics card (rooms() in look.js), not built from boxes: cheaper, and no flicker far away.
// The colour given to quad() is the colour of the frame.
export const GLASS = { plain: 0, slide: 1, grille: 2, curtain: 3, louvre: 4, ribbon: 5 };
export class Batch {
  // win: this Batch holds glass. z0 is added to every height
  constructor(win) {
    this.z0 = 0;
    if (win) {
      this.w = [];
      this.sd = [];
      this.kind = 0;
      this.on = 0;
      this.lamp = {
        quad: (...q) => {
          this.on = 1;
          this.quad(...q);
          this.on = 0;
        },
        kind: 0,
      };
    }
    this.p = [];
    this.n = [];
    this.u = [];
    this.c = [];
    this.i = [];
  }
  // four corners in map space [x,y,h]; n is the way the face should look
  quad(a, b, c, d, n, color) {
    const Z = this.z0,
      A = [a[0], a[2] + Z, -a[1]],
      B = [b[0], b[2] + Z, -b[1]],
      D = [c[0], c[2] + Z, -c[1]],
      E = [d[0], d[2] + Z, -d[1]],
      N = [n[0], n[2], -n[1]],
      k = this.p.length / 3,
      q = col(color);
    const ux = B[0] - A[0],
      uy = B[1] - A[1],
      uz = B[2] - A[2],
      vx = D[0] - A[0],
      vy = D[1] - A[1],
      vz = D[2] - A[2];
    const s = (uy * vz - uz * vy) * N[0] + (uz * vx - ux * vz) * N[1] + (ux * vy - uy * vx) * N[2];
    for (const P of [A, B, D, E]) {
      this.p.push(...P);
      this.n.push(...N);
      this.c.push(q.r, q.g, q.b);
      if (Math.abs(N[1]) > 0.7) this.u.push(P[0], P[2]);
      else this.u.push(P[0] * N[2] - P[2] * N[0], P[1]);
    }
    if (this.w) {
      const W = Math.hypot(ux, uy, uz),
        H = Math.hypot(E[0] - A[0], E[1] - A[1], E[2] - A[2]),
        z = Math.floor(rnd() * 97) + this.kind * 100 + this.on * 1000;
      this.w.push(0, 0, W, H, 1, 0, W, H, 1, 1, W, H, 0, 1, W, H);
      this.sd.push(z, z, z, z);
    }
    s > 0 ? this.i.push(k, k + 1, k + 2, k, k + 2, k + 3) : this.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  // box: centre x,y, base height h, direction u, length L, depth D, height H
  box(x, y, h, u, L, D, H, color, bottom) {
    const n = [u[1], -u[0]],
      l = L / 2,
      d = D / 2,
      P = (a, b, z) => [x + u[0] * a + n[0] * b, y + u[1] * a + n[1] * b, z];
    const t = h + H,
      f = (a, b, c, e, m) => this.quad(a, b, c, e, m, color);
    f(P(-l, d, h), P(l, d, h), P(l, d, t), P(-l, d, t), [n[0], n[1], 0]);
    f(P(-l, -d, h), P(l, -d, h), P(l, -d, t), P(-l, -d, t), [-n[0], -n[1], 0]);
    f(P(l, -d, h), P(l, d, h), P(l, d, t), P(l, -d, t), [u[0], u[1], 0]);
    f(P(-l, -d, h), P(-l, d, h), P(-l, d, t), P(-l, -d, t), [-u[0], -u[1], 0]);
    f(P(-l, -d, t), P(l, -d, t), P(l, d, t), P(-l, d, t), [0, 0, 1]);
    if (bottom) f(P(-l, -d, h), P(l, -d, h), P(l, d, h), P(-l, d, h), [0, 0, -1]);
  }
  cyl(x, y, h, r, H, color, seg = 14, r2 = r, cap = true) {
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * 6.2832,
        b = ((i + 1) / seg) * 6.2832,
        m = (a + b) / 2;
      this.quad(
        [x + Math.cos(a) * r, y + Math.sin(a) * r, h],
        [x + Math.cos(b) * r, y + Math.sin(b) * r, h],
        [x + Math.cos(b) * r2, y + Math.sin(b) * r2, h + H],
        [x + Math.cos(a) * r2, y + Math.sin(a) * r2, h + H],
        [Math.cos(m), Math.sin(m), 0],
        color,
      );
      if (cap)
        this.quad(
          [x, y, h + H],
          [x + Math.cos(a) * r2, y + Math.sin(a) * r2, h + H],
          [x + Math.cos(b) * r2, y + Math.sin(b) * r2, h + H],
          [x, y, h + H],
          [0, 0, 1],
          color,
        );
    }
  }
  flat(poly, h, color, holes = [], down = false) {
    const v = (q) => q.map((p) => new THREE.Vector2(p[0], p[1])),
      all = [...poly, ...holes.flat()],
      q = col(color),
      k = this.p.length / 3;
    for (const p of all) {
      this.p.push(p[0], h + this.z0, -p[1]);
      this.n.push(0, down ? -1 : 1, 0);
      this.c.push(q.r, q.g, q.b);
      this.u.push(p[0], -p[1]);
    }
    for (const t of THREE.ShapeUtils.triangulateShape(v(poly), holes.map(v))) {
      const [a, b, c] = t.map((i) => all[i]),
        s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      this.i.push(...(s > 0 !== down ? t : [t[0], t[2], t[1]]).map((i) => i + k));
    }
  }
  mesh(mat, shadow = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.w) {
      g.setAttribute('aw', new THREE.Float32BufferAttribute(this.w, 4));
      g.setAttribute('asd', new THREE.Float32BufferAttribute(this.sd, 1));
    }
    g.setIndex(this.i);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    Batch.done.add(this);
    return m;
  }
  // after everything is built: the lists were copied into the meshes and nobody needs them (slim.js)
  static clear() {
    for (const b of Batch.done) for (const k of ['p', 'n', 'u', 'c', 'i', 'w', 'sd']) if (b[k]) b[k].length = 0;
    Batch.done.clear();
  }
}
Batch.done = new Set();
export const ccw = (p) => {
  let a = 0;
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length];
    a += q[0] * r[1] - r[0] * q[1];
  });
  return a < 0 ? [...p].reverse() : p;
};
export const inside = (x, y, p) => {
  let s = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i],
      b = p[j];
    if (a[1] > y != b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) s = !s;
  }
  return s;
};
// One outside wall with real window holes. B = paint, G = glass, N = glass that lights up at night
// o: floors, fh height of a floor, c colour, bay distance between windows, ww/wh/sill window width, height, height above the floor, margin free wall at both ends, blank no windows,
//  frame colour of the window frames, glass kind of window (GLASS, normal = grille), depth how far the glass lies back, reveal colour of the sides of the hole
//  bars [[height above the floor, height, depth, colour],...] bands that stick out along the whole wall on every floor (sun shades, slabs)
//  fl {0:{...},5:{...}} other values for one floor: everything above except floors and fh
//  band, ledge, line, rib painted bands; box frame round each window; ac share of windows with an air conditioner; pil painted strips; towers; gap openings on the ground floor
export function wall({ B, G, N }, a, b, o) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.05) return;
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [u[1], -u[0]],
    nn = [n[0], n[1], 0],
    H = o.floors * o.fh,
    c = o.c || C.cream;
  const P = (s, h, d = 0) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d, h],
    Q = (s, t, h, k, color, d = 0, bt = B) => bt.quad(P(s, h, d), P(t, h, d), P(t, k, d), P(s, k, d), nn, color);
  const slab = (s, t, h, k, color, d, from = 0) => {
    const m = (s + t) / 2;
    B.box(...P(m, 0, from + d / 2).slice(0, 2), h, u, t - s, d, k - h, color, true);
  };
  const tw = (o.towers || []).map((t) => ({ ...t, s: t.at * L - t.w / 2, e: t.at * L + t.w / 2 })),
    bay = o.bay || 3.2,
    m = o.margin ?? 0.8,
    nb = L < 2.6 || o.blank ? 0 : Math.max(1, Math.floor((L - 2 * m) / bay)),
    st = (L - 2 * m) / (nb || 1);
  const one = (q, base) => {
      const bay = q.bay || 3.2,
        m = q.margin ?? 0.8,
        nb = L < 2.6 || q.blank ? 0 : Math.max(1, Math.floor((L - 2 * m) / bay)),
        st = (L - 2 * m) / (nb || 1);
      return { q, m, nb, st, ww: Math.min(q.ww || 2, st - 0.12), sill: q.sill ?? 1, wh: q.wh || 1.5 };
    },
    ww = Math.min(o.ww || 2, st - 0.12);
  // openings [from,to,low,high] on the ground floor, for example a parking ramp
  const cutQ = (s, t, h, k, color) => {
    const g = (o.gap || []).filter((g) => g[0] < t && g[1] > s && g[2] < k && g[3] > h);
    if (!g.length) return Q(s, t, h, k, color);
    const xs = [s, t, ...g.flatMap((g) => [g[0], g[1]])].filter((x) => x >= s && x <= t).sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i],
        b = xs[i + 1];
      if (b - a < 1e-4) continue;
      let y = h;
      for (const q of g.filter((q) => q[0] < b - 1e-4 && q[1] > a + 1e-4).sort((p, q) => p[2] - q[2])) {
        if (q[2] > y) Q(a, b, y, q[2], color);
        y = Math.max(y, q[3]);
      }
      if (y < k) Q(a, b, y, k, color);
    }
  };
  if ((!nb || ww < 0.5) && !o.fl && !o.bars) Q(0, L, 0, H, c);
  else
    for (let f = 0; f < o.floors; f++) {
      const F = { ...o, ...o.fl?.[f] },
        { m, nb, st, ww, sill, wh } = one(F),
        c = F.c || C.cream,
        y = f * o.fh,
        s0 = y + sill,
        s1 = s0 + wh;
      for (const [h, k, d, color] of F.bars || []) slab(0, L, y + h, y + h + k, color || C.white, d);
      if (!nb || ww < 0.5) {
        cutQ(0, L, y, y + o.fh, c);
        continue;
      }
      cutQ(0, L, y, s0, c);
      cutQ(0, L, s1, y + o.fh, c);
      let x = 0;
      for (let i = 0; i < nb; i++) {
        const glassy = o.topglass && f === o.floors - 1,
          W = glassy ? st - 0.18 : ww,
          mid = m + st * (i + 0.5),
          l = mid - W / 2,
          r = mid + W / 2;
        if (tw.some((t) => r > t.s - 0.1 && l < t.e + 0.1)) continue;
        if ((o.gap || []).some((g) => r > g[0] - 0.1 && l < g[1] + 0.1 && g[3] > s0 && g[2] < s1)) {
          rnd();
          rnd();
          rnd();
          rnd();
          continue;
        }
        cutQ(x, l, s0, s1, c);
        x = r;
        const d = -(F.depth ?? 0.28),
          rv = F.reveal || c,
          e = [u[0], u[1], 0],
          w = [-u[0], -u[1], 0];
        B.quad(P(l, s0), P(l, s0, d), P(l, s1, d), P(l, s1), e, rv);
        B.quad(P(r, s0), P(r, s0, d), P(r, s1, d), P(r, s1), w, rv);
        B.quad(P(l, s0), P(r, s0), P(r, s0, d), P(l, s0, d), [0, 0, 1], C.white);
        B.quad(P(l, s1), P(r, s1), P(r, s1, d), P(l, s1, d), [0, 0, -1], rv);
        const kd = G.kind,
          nk = N.kind;
        G.kind = N.kind = glassy ? GLASS.ribbon : (F.glass ?? GLASS.grille);
        Q(l, r, s0, s1, F.frame || C.frame, d, rnd() < 0.42 ? N : G);
        G.kind = kd;
        N.kind = nk;
        if (F.box) {
          slab(l - 0.16, l, s0 - 0.16, s1 + 0.16, F.box, 0.34);
          slab(r, r + 0.16, s0 - 0.16, s1 + 0.16, F.box, 0.34);
          slab(l, r, s1, s1 + 0.16, F.box, 0.34);
          slab(l, r, s0 - 0.16, s0, F.box, 0.34);
        }
        if (rnd() < (F.ac ?? 0.05)) slab(l + 0.4, l + 1.3, s0 - 0.75, s0 - 0.15, '#d9dad7', 0.35);
      }
      cutQ(x, L, s0, s1, c);
      if (F.ledge) slab(0, L, s1 + 0.08, s1 + 0.2, F.ledge, 0.42);
      if (o.line) slab(0, L, y + o.fh - 0.12, y + o.fh + 0.08, o.line, 0.12);
      if (o.rib) {
        slab(0, L, s1 + 0.12, s1 + 0.26, o.rib, 0.16);
        {
          let x = 0;
          for (const g of (o.gap || []).filter((g) => g[2] < s0 - 0.12 && g[3] > s0 - 0.26).sort((a, b) => a[0] - b[0])) {
            if (g[0] > x) slab(x, g[0], s0 - 0.26, s0 - 0.12, o.rib, 0.16);
            x = g[1];
          }
          slab(x, L, s0 - 0.26, s0 - 0.12, o.rib, 0.16);
        }
      }
    }
  if (o.band) slab(0, L, H - o.band[1], H + 0.9, o.band[0], 0.32);
  for (const [at, w, color, d = 0.4, up = 0.9] of o.pil || []) {
    const s = Math.max(0, Math.min(L - w, at * L - w / 2));
    slab(s, s + w, 0, H + up, color, d);
  }
  for (const t of tw) {
    const top = H + (t.up ?? 2.5),
      d = t.d || 0.9;
    slab(t.s, t.e, t.from || 0, top, t.c || C.blue, d);
    if (t.side) {
      slab(t.s, t.s + 0.55, 0, top + 0.3, t.side, d + 0.2);
      slab(t.e - 0.55, t.e, 0, top + 0.3, t.side, d + 0.2);
    }
    const z = d + 0.03,
      gw = t.w - 1,
      y0 = t.y0 ?? 3.4;
    if (t.louvre) {
      for (let h = t.y0; h < top - 0.6; h += 0.42)
        B.box(
          ...P((t.s + t.e) / 2, 0, d + 0.12).slice(0, 2),
          h,
          u,
          t.w - 1.2,
          0.3,
          0.2,
          h % 1 < 0.5 ? '#a9b0b4' : '#9aa1a6',
          true,
        );
    } else if (t.plain) {
      for (let f = 1; f < o.floors; f++) {
        G.kind = GLASS.slide;
        Q((t.s + t.e) / 2 - 0.6, (t.s + t.e) / 2 + 0.6, f * o.fh + 0.9, f * o.fh + 2.2, C.frame, z, G);
        G.kind = 0;
      }
    } else {
      G.kind = GLASS.curtain;
      Q(t.s + 0.5, t.e - 0.5, y0, top - 0.8, t.frame || '#8fb0c0', z, G);
      G.kind = 0;
    }
  }
}
// Whole building: walls, roof, low roof wall
export function building(S, poly, o, per = {}) {
  const p = ccw(poly),
    H = o.floors * o.fh,
    cut = o.court ? [...ccw(o.court)].reverse() : null;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      k = poly.findIndex((q) => q === a),
      j = poly.findIndex((q) => q === b),
      id = Math.min(k, j) === 0 && Math.max(k, j) === poly.length - 1 ? poly.length - 1 : Math.min(k, j);
    wall(S, a, b, { ...o, ...per[id] });
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    S.B.box((a[0] + b[0]) / 2 - u[1] * 0.12, (a[1] + b[1]) / 2 + u[0] * 0.12, H, u, L, 0.24, 0.9, o.cap || o.c || C.cream);
  });
  S.B.flat(p, H + 0.02, o.roof || C.roof, cut ? [cut] : []);
  if (cut) {
    cut.forEach((a, i) => wall(S, a, cut[(i + 1) % cut.length], { ...o, band: null, towers: null, pil: null }));
    S.B.flat(ccw(o.court), 0.1, '#8d8878');
  }
}
export function sign(text, w, h, { bg = '#f4f2ea', ink = '#b3261e', lines = [text], font = '700', clear = false } = {}) {
  const c = document.createElement('canvas'),
    k = Math.min(110, 2048 / w);
  c.width = w * k;
  c.height = h * k;
  const g = c.getContext('2d');
  if (!clear) {
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
  }
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const lh = c.height / lines.length;
  lines.forEach((t, i) => {
    let s = lh * 0.72;
    g.font = `${font} ${s}px Inter,Arial,sans-serif`;
    const m = g.measureText(t).width;
    if (m > c.width * 0.94) s *= (c.width * 0.94) / m;
    g.font = `${font} ${s}px Inter,Arial,sans-serif`;
    g.fillText(t, c.width / 2, lh * (i + 0.54));
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: t,
      color: '#d2d2cf',
      envMapIntensity: 0.5,
      roughness: 1,
      transparent: clear,
      alphaTest: clear ? 0.4 : 0,
    }),
  );
}
// put a sign on wall a→b, at fraction f, height h, distance d in front
export function hang(m, a, b, f, h, d) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
  m.position.set(a[0] + (b[0] - a[0]) * f + n[0] * d, h, -(a[1] + (b[1] - a[1]) * f + n[1] * d));
  m.rotation.y = Math.atan2(n[0], -n[1]);
  return m;
}

export const edge = (p, i) => {
  const A = p[i],
    B = p[(i + 1) % p.length];
  return ccw(p) === p ? [A, B] : [B, A];
};
