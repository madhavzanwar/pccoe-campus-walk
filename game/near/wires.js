// Poles, cables, street lamps, transformers, junction boxes and cameras on the public roads and lanes round the campus
// SEEN (Street View, Mar 2026): no thick power lines in the air. Slim steel poles, grey or rusty, some leaning, with a short arm and a small lamp;
//  thin black cables between the poles, across the lane and to the houses behind the Polytechnic; a lamp pole of rusty pipe with an outreach arm in the lane in the east; a coil of spare cable.
// SEEN (Street View, Mar 2026): black posts of about 4 m with one lantern on the far side of the station road; dark lamp poles with yellow bands in the lane in the east.
// GUESS: the exact place of each pole, the poles beside Gate 3 and in the short lanes, the transformer, the junction boxes and the cameras.
import * as THREE from 'three';
import { inside } from '../build.js';
import { BOUND, GATES, centre } from '../campus.js';
import { wide } from '../hood.js';
import { dist } from '../lay.js';
import { U } from '../look.js';
import { bar, line } from '../street.js';
import { GATE, SIDE } from '../talav_plan.js';
import { TREES } from './station_front.js';

// for trees.js: [x, y, radius] of everything that stands here. Filled by build()
export const KEEP = [];

const BLACK = '#1d1e20',
  STEEL = '#8b9091',
  RUST = '#76553f',
  DARK = '#2c2e30',
  GLOW = '#fff1d0',
  WALL = [...BOUND, BOUND[0]],
  ring = (p) => [...p, p[0]],
  hypot = Math.hypot;

// All cables, wire fences and lamp glasses are one mesh. The graphics card turns a cable to the eye and keeps it one dot wide when it is far away
// Heights in here are real ones, with the height of the land in them, so a cable hangs free over a dip. zero is added to them: the ground at a pole
function cables(rise) {
  const pos = [],
    way = [],
    color = [],
    index = [],
    c = new THREE.Color();
  const point = (p, d, w) => {
    pos.push(p[0], p[2] + me.zero - rise(p[0], p[1]), -p[1]);
    way.push(d[0], d[2], -d[1], w);
    color.push(c.r, c.g, c.b);
  };
  const path = (P, r = 0.012, ink = BLACK) => {
    c.set(ink);
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)],
        b = P[Math.min(P.length - 1, i + 1)],
        k = pos.length / 3,
        d = b.map((v, j) => v - a[j]);
      point(p, d, r);
      point(p, d, -r);
      if (i) index.push(k - 2, k - 1, k, k, k - 1, k + 1);
    });
  };
  const me = {
    zero: 0,
    path,
    // a hanging cable. a and b are [x,y,h]
    hang(a, b, sag, r, ink, n = 7) {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        P.push(a.map((v, j) => v + (b[j] - v) * t - (j === 2 ? 4 * sag * t * (1 - t) : 0)));
      }
      path(P, r, ink);
    },
    // a lamp glass: four corners
    glass(...q) {
      c.set(GLOW);
      const k = pos.length / 3;
      for (const p of q) point(p, [0, 0, 0], 0);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    mesh() {
      const g = new THREE.BufferGeometry(),
        m = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.9,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(
          new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)),
          3,
        ),
      );
      g.setAttribute('way', new THREE.Float32BufferAttribute(way, 4));
      g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
      g.setIndex(index);
      m.onBeforeCompile = (s) => {
        s.uniforms.uNight = U.night;
        s.vertexShader =
          'attribute vec4 way;varying float vThin;\n' +
          s.vertexShader.replace(
            '#include <project_vertex>',
            `#include <project_vertex>
vThin=1.;if(way.w!=0.){vec3 sd=normalize(cross((viewMatrix*vec4(way.xyz,0.)).xyz,mvPosition.xyz));float r=abs(way.w),w=max(r,-mvPosition.z*.0006);
mvPosition.xyz+=sd*w*sign(way.w);vThin=r/w;gl_Position=projectionMatrix*mvPosition;}`,
          );
        s.fragmentShader =
          'uniform float uNight;varying float vThin;\n' +
          s.fragmentShader
            .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a*=vThin;')
            .replace(
              '#include <emissivemap_fragment>',
              '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*step(.6,vColor.r)*smoothstep(1.,1.9,uNight)*2.4;',
            );
      };
      m.customProgramCacheKey = () => 'near cables';
      const mesh = new THREE.Mesh(g, m);
      mesh.name = 'near wires cables';
      mesh.renderOrder = 5;
      mesh.userData.level = true; // the land is in it already
      return mesh;
    },
  };
  return me;
}

// Lines in a map of 8 m squares. near(x,y) = distance to the nearest line, less the width that was given with it. It is right up to `reach` metres
function lines(reach) {
  const map = new Map(),
    key = (i, j) => i * 10000 + j,
    cell = (v) => Math.floor(v / 8);
  return {
    add(a, b, w = 0) {
      const o = reach + w,
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = [a[0], a[1], dx, dy, dx * dx + dy * dy || 1, w];
      for (let i = cell(Math.min(a[0], b[0]) - o); i <= cell(Math.max(a[0], b[0]) + o); i++)
        for (let j = cell(Math.min(a[1], b[1]) - o); j <= cell(Math.max(a[1], b[1]) + o); j++) {
          const q = map.get(key(i, j));
          if (q) q.push(l);
          else map.set(key(i, j), [l]);
        }
    },
    near(x, y) {
      let m = reach;
      for (const [ax, ay, dx, dy, ll, w] of map.get(key(cell(x), cell(y))) || []) {
        const X = x - ax,
          Y = y - ay,
          t = Math.max(0, Math.min(1, (X * dx + Y * dy) / ll)),
          e = X - dx * t,
          f = Y - dy * t;
        m = Math.min(m, Math.sqrt(e * e + f * f) - w);
      }
      return m;
    },
  };
}

export function build(kit) {
  const { B, rnd, solids, sign, scene, around } = kit,
    K = cables(kit.rise),
    houses = around.b.map((b) => {
      const p = b.slice(0, -1),
        [X, Y] = [0, 1].map((i) => p.map((a) => a[i]));
      return { p, floors: b.at(-1), x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) };
    }),
    taken = KEEP,
    [walls, roads, blocks] = [lines(5), lines(3), lines(3)], // edges of the houses, roads, what stands in the way
    block = (a, b) => {
      solids.push([a, b]);
      blocks.add(a, b);
    },
    // true if the point is inside a house
    indoors = (x, y) => houses.some((h) => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1 && inside(x, y, h.p));
  for (const { p } of houses) ring(p).forEach((a, i, q) => i && walls.add(q[i - 1], a));
  for (const r of around.r) r[3].forEach((a, i) => i && roads.add(r[3][i - 1], a, wide(r) / 2));
  for (const [a, b] of solids) blocks.add(a, b);
  // ---- where a thing may stand: r = its size round the point
  const free = (x, y, r = 0.15, wide = 0.9) =>
    roads.near(x, y) > r + 0.2 &&
    walls.near(x, y) > r + wide &&
    blocks.near(x, y) > r + 0.45 &&
    !inside(x, y, BOUND) &&
    dist(x, y, WALL) > r + 0.5 &&
    !GATES.some((g) => hypot(g[1] - x, g[2] - y) < 13) &&
    TREES.every((t) => hypot(t[0] - x, t[1] - y) > r + 1.2) &&
    hypot(GATE[0] - x, GATE[1] - y) > 8 &&
    hypot(SIDE[0] - x, SIDE[1] - y) > 5 &&
    taken.every((t) => hypot(t[0] - x, t[1] - y) > r + t[2] + 0.4) &&
    !indoors(x, y);
  // places along a road, about `gap` metres apart, best in the gaps between the houses. o: metres from the middle of the road, + = right of its direction
  const places = (q, o, gap, start = gap / 2, reach = 75) => {
    const L = line(q),
      out = [];
    for (let s = start; s < L.len; s += gap) {
      let best = null,
        m = -99;
      for (let d = -6; d <= 6; d++) {
        const t = s + d;
        if (t < 1 || t > L.len - 1) continue;
        const p = L.at(t, o);
        if (!free(...p) || dist(...p, WALL) > reach || taken.some((t) => hypot(t[0] - p[0], t[1] - p[1]) < (t[2] < 0.3 ? 9 : 0)))
          continue;
        const v = walls.near(...p) - Math.abs(d) * 0.25;
        if (v > m) {
          m = v;
          best = t;
        }
      }
      if (best === null) continue;
      const u = L.u(best),
        k = -Math.sign(o);
      out.push({ p: L.at(best, o), u, v: [u[1] * k, -u[0] * k], s: best });
    }
    return out;
  };
  // what fn draws stands upright on the ground at p
  const stand =
    (fn) =>
    (a, ...o) => {
      let v;
      kit.level(a.p, () => {
        K.zero = kit.rise(...a.p);
        v = fn(a, ...o);
        K.zero = 0;
      });
      return v;
    };
  const keep = (p, r = 0.15) => {
    taken.push([...p, r]);
    block([p[0] - r, p[1]], [p[0] + r, p[1]]);
  };
  // ---- a round pole through the points [x,y,h,radius,colour]
  const stick = (P, seg = 5) => {
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]];
      if (b[2] - a[2] < 0.001) continue;
      for (let k = 0; k < seg; k++) {
        const e = (k / seg) * 6.2832,
          f = ((k + 1) / seg) * 6.2832,
          at = (p, g) => [p[0] + Math.cos(g) * p[3], p[1] + Math.sin(g) * p[3], p[2]];
        B.quad(at(a, e), at(a, f), at(b, f), at(b, e), [Math.cos((e + f) / 2), Math.sin((e + f) / 2), 0], a[4]);
      }
    }
  };
  const rod = (a, b, w, c) => {
    const d = [b[0] - a[0], b[1] - a[1]],
      l = hypot(...d) || 1;
    bar(B, a, b, [d[1] / l || 1, -d[0] / l || 0, 0], w, c);
    bar(B, a, b, [0, 0, 1], w, c);
  };
  // ---- steel pole of three pipes. lamp: arm towards the road. Returns the point at a height
  const pole = stand(({ p, u, v }, { H = 7.6, c = STEEL, arm = 1.3, lean = 0.02, head = true, loop = 0, bands = false } = {}) => {
    const lx = (rnd() - 0.5) * 2 * lean,
      ly = (rnd() - 0.5) * 2 * lean,
      at = (h, o = 0) => [p[0] + lx * h + v[0] * o, p[1] + ly * h + v[1] * o, h];
    B.cyl(...p, -0.3, 0.21, 0.62, '#a19c92', 6, 0.17);
    stick([
      [...at(0.3), 0.085, RUST],
      [...at(0.95), 0.08, c],
      [...at(H * 0.55), 0.08, c],
      [...at(H * 0.55 + 0.05), 0.06, c],
      [...at(H * 0.8), 0.06, c],
      [...at(H * 0.8 + 0.05), 0.043, c],
      [...at(H), 0.043, c],
      [...at(H + 0.05), 0.005, c],
    ]);
    if (head) {
      const h = H - 0.75,
        e = at(h + 0.3, arm);
      rod(at(h), e, 0.045, c);
      B.box(e[0] + v[0] * 0.22, e[1] + v[1] * 0.22, h + 0.26, v, 0.56, 0.2, 0.09, '#6d7274', true);
      const g = (a, b) => [e[0] + v[0] * a + u[0] * b, e[1] + v[1] * a + u[1] * b, h + 0.25];
      K.glass(g(0.06, -0.08), g(0.44, -0.08), g(0.44, 0.08), g(0.06, 0.08));
      kit.light(...g(0.25, 0), { r: 7.5, glass: false });
    }
    if (loop) coil(at(loop), u, loop);
    if (bands) for (const h of [1.1, 1.5, 1.9]) stick([[...at(h), 0.086, '#e0b21c'], [...at(h + 0.2), 0.086, '#e0b21c']]);
    keep(p);
    // the real height, for the cables
    return (h) => [...at(h).slice(0, 2), h + kit.rise(...p)];
  });
  // spare cable in a coil
  const coil = (p, u, h) => {
    const P = [];
    for (let i = 0; i <= 20; i++) {
      const a = i * 0.66,
        r = 0.2 + (i % 3) * 0.02;
      P.push([p[0] + u[0] * Math.cos(a) * r, p[1] + u[1] * Math.cos(a) * r, h + Math.sin(a) * r * 1.2]);
    }
    K.path(P, 0.014);
  };
  const size = (p) =>
    Math.abs(p.reduce((t, a, i) => t + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;
  const across = (a, b) => {
    const n = Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 1.5);
    for (let i = 1; i < n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        y = a[1] + ((b[1] - a[1]) * i) / n;
      if (indoors(x, y) || inside(x, y, BOUND)) return true;
    }
    return false;
  };
  // from pole to pole: n thin cables that hang through a little differently
  const run = (tops, n, h) => {
    for (let i = 0; i < tops.length - 1; i++) {
      const a = tops[i](h),
        b = tops[i + 1](h),
        l = hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 36 || across(a, b)) continue;
      for (let k = 0; k < n; k++) {
        const z = k * 0.16;
        K.hang(tops[i](h - z), tops[i + 1](h - z - rnd() * 0.1), l * (0.012 + rnd() * 0.022), k ? 0.009 : 0.017);
      }
    }
  };
  // from a pole to the nearest houses, also across the lane
  const drops = (at, h, most, far = 15) => {
    const [x, y] = at(h);
    houses
      .filter((q) => x > q.x0 - far && x < q.x1 + far && y > q.y0 - far && y < q.y1 + far)
      .map((q) => {
        let best = [99];
        const p = ring(q.p);
        for (let i = 0; i < p.length - 1; i++) {
          const [a, b] = [p[i], p[i + 1]],
            l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1,
            t = Math.max(0.12, Math.min(0.88, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l)),
            e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
            d = hypot(e[0] - x, e[1] - y);
          if (d < best[0]) best = [d, e];
        }
        return { d: best[0], e: best[1], floors: q.floors, small: size(q.p) < 70, mid: centre(q.p) };
      })
      .filter((q) => q.d < far && q.d > 1.5 && !across([x, y], q.e))
      .sort((a, b) => a.d - b.d)
      .slice(0, most)
      .forEach((q) =>
        K.hang(
          at(h - rnd() * 0.3),
          [...q.e, kit.rise(...q.mid) + (q.floors === 1 || q.small ? 2.85 : 5.2)],
          0.15 + q.d * 0.025,
          0.009,
          BLACK,
          6,
        ),
      );
  };
  // ---- black post of 4 m with one hanging lantern
  const lantern = stand(({ p, v, u }) => {
    const at = (h, r, c = BLACK) => [...p, h, r, c];
    stick(
      [
        at(-0.2, 0.24),
        at(0.2, 0.22),
        at(0.26, 0.14),
        at(0.5, 0.17),
        at(0.66, 0.08),
        at(1.3, 0.055),
        at(3.8, 0.045),
        at(4, 0.01),
      ],
      6,
    );
    {
      const h = 3.6,
        q = (o, z) => [p[0] + v[0] * o, p[1] + v[1] * o, z],
        a = [q(0, h - 0.45), q(0.3, h - 0.08), q(0.62, h + 0.13), q(0.9, h - 0.06)];
      for (let i = 0; i < 3; i++) rod(a[i], a[i + 1], 0.05, BLACK);
      const c = a[3],
        z = (d, r, k = BLACK) => [c[0], c[1], h + d, r, k];
      stick([z(-0.36, 0.3), z(-0.2, 0.12), z(-0.05, 0.03)], 7);
      for (let k = 0; k < 4; k++) {
        const w = (s, d, r) => [
          c[0] + (u[0] * [1, 1, -1, -1][(k + s) % 4] + v[0] * [1, -1, -1, 1][(k + s) % 4]) * r,
          c[1] + (u[1] * [1, 1, -1, -1][(k + s) % 4] + v[1] * [1, -1, -1, 1][(k + s) % 4]) * r,
          h + d,
        ];
        K.glass(w(0, -0.37, 0.1), w(1, -0.37, 0.1), w(1, -0.58, 0.05), w(0, -0.58, 0.05));
      }
      kit.light(c[0], c[1], h - 0.5, { glass: false });
    }
    keep(p, 0.2);
  });
  const danger = (x, y, h, u, w) =>
    sign(x, y, h, u, w, w, {
      bg: '#e7b91c',
      draw(g, X, Y) {
        g.strokeStyle = '#1c1c1c';
        g.lineWidth = X * 0.06;
        g.strokeRect(X * 0.05, Y * 0.05, X * 0.9, Y * 0.9);
        g.fillStyle = '#b3261e';
        g.beginPath();
        for (const [a, b] of [
          [0.6, 0.14],
          [0.3, 0.54],
          [0.48, 0.54],
          [0.38, 0.88],
          [0.72, 0.42],
          [0.53, 0.42],
        ])
          g.lineTo(X * a, Y * b);
        g.fill();
      },
    });
  // ---- junction box on a plinth. v = the way its doors look
  const box = stand(({ p, u, v }, c = '#8d9493', w = 1, h = 1.25) => {
    const P = (s, o) => [p[0] + u[0] * s + v[0] * o, p[1] + u[1] * s + v[1] * o];
    B.box(...p, -0.4, u, w + 0.16, 0.56, 0.68, '#a7a196');
    B.box(...p, 0.28, u, w, 0.42, h, c);
    B.box(...p, 0.28 + h, u, w + 0.1, 0.52, 0.05, c, true);
    B.box(...P(0, 0.215), 0.34, u, 0.02, 0.02, h - 0.12, '#33373a');
    for (const s of [-0.09, 0.09]) B.box(...P(s, 0.23), 0.9, u, 0.03, 0.04, 0.16, '#33373a');
    // the reader stands in front, so left to right is u or its opposite
    const r = v[0] * u[1] - v[1] * u[0] > 0 ? u : [-u[0], -u[1]];
    danger(...P(r === u ? w * 0.28 : -w * 0.28, 0.225), 1.05, r, 0.24);
    taken.push([...p, 0.6]);
    block(P(-w / 2, 0), P(w / 2, 0));
  });
  // ---- camera pole: two cameras and a small box
  const camera = stand(({ p, u, v }) => {
    const c = '#d5d7d5',
      at = (h, r) => [...p, h, r, c];
    B.cyl(...p, 0, 0.2, 0.25, '#a19c92', 6, 0.17);
    stick([at(0.2, 0.07), at(5.2, 0.055), at(5.25, 0.005)], 6);
    B.box(p[0] + v[0] * 0.17, p[1] + v[1] * 0.17, 2.7, u, 0.36, 0.2, 0.46, '#c5c9c8', true);
    rod([p[0] - u[0] * 0.55, p[1] - u[1] * 0.55, 4.9], [p[0] + u[0] * 0.55, p[1] + u[1] * 0.55, 4.9], 0.05, c);
    for (const e of [-1, 1]) {
      const d = [u[0] * e * 0.86 + v[0] * 0.5, u[1] * e * 0.86 + v[1] * 0.5],
        q = [p[0] + u[0] * e * 0.55, p[1] + u[1] * e * 0.55];
      B.box(q[0] + d[0] * 0.1, q[1] + d[1] * 0.1, 4.66, d, 0.34, 0.11, 0.11, '#eceeec', true);
      B.box(q[0] + d[0] * 0.28, q[1] + d[1] * 0.28, 4.675, d, 0.02, 0.09, 0.08, '#15171a', true);
    }
    keep(p);
  });
  // ---- transformer between two steel posts, on gravel behind a wire fence. p = its middle
  const transformer = stand(({ p, u, v }) => {
    const P = (s, o) => [p[0] + u[0] * s + v[0] * o, p[1] + u[1] * s + v[1] * o],
      G = '#7f8a8c',
      T = '#68777a';
    B.box(...p, -1.2, u, 4.2, 3, 1.3, '#8f897e');
    for (const s of [-1.15, 1.15]) {
      B.box(...P(s, 0), 0, u, 0.36, 0.36, 0.4, '#a19c92');
      B.box(...P(s, 0), 0.4, u, 0.15, 0.13, 8.1, G);
    }
    for (const [h, w] of [
      [8.25, 3.2],
      [7.1, 2.7],
      [5.9, 2.7],
    ])
      B.box(...P(0, 0.1), h, u, w, 0.08, 0.1, G, true);
    for (const o of [-0.35, 0.35]) B.box(...P(0, o), 2.5, u, 2.6, 0.1, 0.16, G, true);
    B.box(...P(0, 0), 2.66, u, 1.15, 0.62, 1.05, T, true);
    for (let k = 0; k < 6; k++) for (const o of [-0.42, 0.42]) B.box(...P(-0.45 + k * 0.18, o), 2.76, u, 0.03, 0.2, 0.8, T);
    B.box(...P(0.75, 0), 3.75, u, 0.28, 0.6, 0.26, T, true);
    for (const s of [-0.4, 0, 0.4]) {
      const top = (h, r, c) => [...P(s, 0), h, r, c];
      stick([top(3.71, 0.06, '#6b3a26'), top(3.98, 0.03, '#6b3a26')], 4);
      const pin = (h, o = 0.1) => [...P(s * 2.2, o), h];
      B.box(...P(s * 2.2, 0.1), 8.35, u, 0.09, 0.09, 0.2, '#6b3a26');
      B.box(...P(s * 2.2, 0.16), 7.2, u, 0.07, 0.07, 0.34, '#d9d4c6');
      B.box(...P(s * 2.2, 0.16), 6, u, 0.07, 0.07, 0.34, '#6b3a26');
      K.hang(pin(8.55), pin(7.54, 0.16), 0, 0.012, '#55585a', 2);
      K.hang(pin(7.2, 0.16), pin(6.34, 0.16), 0, 0.012, '#55585a', 2);
      K.hang(pin(6, 0.16), [...P(s, 0), 3.98], 0.1, 0.012, '#55585a', 4);
    }
    // cables down one post, meter box
    for (const k of [0, 1, 2])
      K.path(
        [
          [...P(1.24, k * 0.05 - 0.05), 0.4],
          [...P(1.24, k * 0.05 - 0.05), 2.6],
          [...P(0.6, 0.3), 3.2],
        ],
        0.025,
      );
    B.box(...P(-1.15, 0.24), 1.1, u, 0.55, 0.3, 0.8, '#9aa3a2', true);
    // fence
    const c = [P(-2, -1.4), P(2, -1.4), P(2, 1.4), P(-2, 1.4)];
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        at = (s, h) => [a[0] + d[0] * s, a[1] + d[1] * s, h];
      for (let s = 0; s < l - 0.1; s += l / 2)
        stick(
          [
            [...at(s, 0), 0.03, G],
            [...at(s, 1.85), 0.03, G],
          ],
          4,
        );
      for (const h of [0.2, 1.8]) K.path([at(0, h), at(l, h)], 0.02, G);
      for (let s = -1.6; s < l; s += 0.2)
        for (const e of [0, 1]) {
          const x = Math.max(0, s),
            y = Math.min(l, s + 1.6),
            f = (t) => (e ? l - t : t);
          K.path([at(f(x), 0.2 + x - s), at(f(y), 0.2 + y - s)], 0.004, '#9ba1a1');
        }
      block(a, b);
    });
    const r = v[0] * u[1] - v[1] * u[0] > 0 ? u : [-u[0], -u[1]];
    danger(...P(0.9, 1.45), 1, r, 0.42);
    taken.push([...p, 2.4]);
  });
  // the first free place for something big beside a road
  const spot = (q, o, r, from = 0, wide = 1.5) => {
    const L = line(q);
    for (let s = from; s < L.len; s++) {
      const p = L.at(s, o);
      if (!free(...p, r, wide)) continue;
      const u = L.u(s),
        k = -Math.sign(o);
      return { p, u, v: [u[1] * k, -u[0] * k] };
    }
    return null;
  };

  // ==== the roads
  const road = (i) => around.r[i][3],
    station = road(55).concat(road(114).slice(1)),
    westLane = road(112).concat(road(57).slice(1)),
    north = road(7),
    east = road(4),
    gate3 = road(6);
  KEEP.length = 0;
  // big things first: they need the most room
  for (const [q, o, from] of [[east, 5.6, 60]]) {
    const a = spot(q, o, 1.7, from, 1.2) || spot(q, -o, 1.7, from, 1.2);
    if (a) transformer(a);
  }
  for (const [q, o, from, c] of [
    [station, 7.6, 150, '#8d9493'],
    [westLane, -4.01, 51, '#8d9493'],
    [east, 4.2, 150, '#8d9493'],
  ]) {
    const a = spot(q, o, 0.55, from, 0.7);
    if (a) box(a, c);
  }
  for (const [q, o, from] of [
    [station, 6.4, 262],
    [station, 6.4, 452],
    [north, -4, 268],
  ]) {
    const a = spot(q, o, 0.15, from);
    if (a) camera(a);
  }
  // station road: lanterns on the far side. station_west.js has those on the near side
  places(station, 6.5, 31, 12, 200).forEach((a) => lantern(a));
  // lane behind the Polytechnic: leaning grey poles, many thin cables, cables to the houses on both sides
  {
    const l = places(westLane, -3.75, 24, 10).map((a, i) => [
        a,
        pole(a, { H: 7.4, c: '#9a9a92', lean: 0.045, loop: i % 2 && 4.4 }),
      ]),
      tops = l.map((q) => q[1]);
    run(tops, 4, 6.9);
    tops.forEach((at) => drops(at, 6.5, 4, 17));
  }
  // Gate 4 road: slim lamp poles on the side of the lake. The five from the houses to the bridge are in north.js, here they get glass and cables
  {
    const L = line(north),
      there = [-32, -4, 30, 64, 98].map((x) => {
        const n = L.near(x, 188.9 + x * 0.232),
          p = L.at(n, -3.75),
          u = L.u(n),
          v = [u[1], -u[0]],
          g = (a, b) => [p[0] + v[0] * a + u[0] * b, p[1] + v[1] * a + u[1] * b, 7.53];
        K.zero = kit.rise(...p);
        K.glass(g(1.36, -0.09), g(1.84, -0.09), g(1.84, 0.09), g(1.36, 0.09));
        kit.light(...g(1.6, 0), { r: 7.5, glass: false });
        K.zero = 0;
        taken.push([...p, 0.2]);
        return { s: n, at: (h) => [...p, h + kit.rise(...p)] };
      }),
      l = places(north, -3.9, 29, 12)
        .filter((a) => there.every((t) => Math.abs(t.s - a.s) > 24))
        .map((a) => ({
          s: a.s,
          x: a.p[0],
          at: pole(a, { H: 7.8, c: '#7d6a5a', lean: 0.015, arm: 1.6 }),
        }));
    run(
      [...there, ...l].sort((a, b) => a.s - b.s).map((q) => q.at),
      2,
      7.2,
    );
    l.forEach((q) => q.x < -20 && drops(q.at, 6.7, 2, 17));
  }
  // lane in the east: dark poles with yellow bands, between them rusty pipes, cables, a coil
  {
    const l = places(east, 3.8, 28, 14).map((a, i) => [
        a,
        pole(a, i % 2 ? { H: 7.2, c: '#7a5f4b', lean: 0.04, loop: i % 4 === 1 && 3.4 } : { H: 7.2, c: DARK, lean: 0.01, bands: true }),
      ]),
      tops = l.map((q) => q[1]);
    run(tops, 3, 6.7);
    tops.forEach((at) => drops(at, 6.4, 2));
  }
  // lane beside Gate 3, the short lanes, and the road past the lake
  for (const [q, o, c] of [
    [gate3, 3.8, '#8b9091'],
    [road(68), -3.8, '#8b9091'],
    [road(88), 3.8, '#7a5f4b'],
    [road(5), 3.8, '#8b9091'],
    [road(46), 3.8, '#7d6a5a'],
    [road(47), -3.8, '#8b9091'],
    [road(22), 3.8, '#8b9091'],
  ]) {
    const tops = places(q, o, 29, 9).map((a) => pole(a, { c, lean: 0.03 }));
    run(tops, 2, 6.9);
    tops.forEach((at) => drops(at, 6.5, 2));
  }
  scene.add(K.mesh());
}
