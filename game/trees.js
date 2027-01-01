// Trees, palms, bushes and flowers: their shapes, their leaves and where they stand on the campus.
// SEEN: main road beside the green ground: oval olive-green trees about 7 m high, two or three stems, crowns that touch, round planters; royal palms with grey
//  trunks and a red, white, red foot at the admin building; round trees on the right of the road inside Gate 1; high trees mixed with palms west of the
//  sports ground (campus tour Qag5AIlTP3w at 0:25, 2:08, 2:26, 20:50). Old leaning street trees with hanging roots outside Gates 1 and 2 (Street View,
//  March 2026). Clipped trees in round planters along the Polytechnic side of the green ground (campus video still, 31 December 2026).
// SEEN (Street View, February 2025 and March 2026): on both footpaths of the station road a thin dark tree that leans over the road every 8 to 12 m,
//  feathery crowns that meet over the asphalt, first branches at 3 to 4 m. The open map puts the road close to the campus wall, so some stand just inside it.
// SEEN (from above, November 2026): a closed green belt east of the sports ground, trees between the houses in the east, hardly any between the row houses
//  in the west, a bare plot beside the Academic building, a strip of trees behind the wall of the station road and bare ground from there to the railway.
// SEEN (photo, May 2024): clipped round trees 4 to 5 m high in beds on both sides of the main road beside the Architecture building.
// SEEN (photo of the owner): behind the Mechanical building tall royal palms in front of the wall, between them small trees with bare stems,
//  along the campus wall dense leafy trees and thin betel palms.
// GUESS: the exact places and number of all trees, and that the Ashoka trees still stand in the far half of that row (the tour shows only the half near Gate 1).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rnd, inside } from './build.js';
import { ROAD, BOUND, GATES, FIELD, RED, LIST, HOSTEL_BACK } from './campus.js';
import { dist, along } from './lay.js';
import { cells, front } from './speed.js';
import { W, plantHood, wide } from './hood.js';
import { PALMS, BUSHES, ROOMS, side } from './details.js';
import { DRIVE_END, kerbOf, PLAZA } from './land.js';
const HEDGE = [-46.5, 12];
import * as places from './places.js';
import * as signs from './signs.js';
import * as railway from './railway.js';
import * as TV from './talav_plan.js';
import * as funGate from './fun/gate.js';
import { line } from './street.js';
import { KEEP } from './near/wires.js';
import { TREES } from './near/station_front.js';
import { BIG } from './near/station_east.js';
export const busy = (x, y, r) => LIST.some((b) => inside(x, y, b.p) || dist(x, y, [...b.p, b.p[0]]) < r) || places.strip(x, y);
export const onRoad = (x, y, w) => Object.values(ROAD).some((q) => dist(x, y, q) < w);
// What the land outside the campus looks like from above: [kind, map shape]. wood = closed crowns, few = hardly any tree, bare = none
const GROUND = [
  [
    'bare',
    [
      [0, 94],
      [13, 94],
      [13, 108],
      [0, 108],
    ],
  ], // yards of the second lane in the north-west
  [
    'bare',
    [
      [-79, -153],
      [-58, -153],
      [-58, -174],
      [-79, -174],
    ],
  ], // the unfinished block behind the wall
  [
    'bare',
    [
      [125, 119],
      [135, 119],
      [135, 130],
      [125, 130],
    ],
  ],
  [
    'bare',
    [
      [101, 40],
      [132, 40],
      [132, -10],
      [101, -10],
    ],
  ],
  [
    'bare',
    [
      [-190, -92],
      [-172, -78],
      [-150, -98],
      [-120, -128],
      [-138, -150],
    ],
  ],
  [
    'wood',
    [
      [101, 42],
      [146, 44],
      [146, 205],
      [108, 205],
    ],
  ],
  [
    'wood',
    [
      [88, -12],
      [136, -12],
      [136, -104],
      [66, -104],
      [66, -72],
      [88, -68],
    ],
  ],
  [
    'wood',
    [
      [-84, 0],
      [-60, -14],
      [-46, 6],
      [-52, 42],
      [-78, 40],
    ],
  ],
  [
    'few',
    [
      [-190, 62],
      [-226, 22],
      [-178, -44],
      [-137, -86],
      [-96, -96],
      [-24, -10],
      [-46, 100],
      [-150, 100],
    ],
  ],
];
export function buildTrees({ scene, M, pr, solids, around, BUSES, tLa, tLb }) {
  // Pictures: one twig (a fan of small leaves) for the wide street trees, one palm leaf.
  const pic = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const flowerTex = (hue) =>
    pic(256, 256, (g) => {
      for (let i = 0; i < 150; i++) {
        const a = rnd() * 6.28,
          r = Math.sqrt(rnd()) * 104;
        g.save();
        g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
        g.rotate(rnd() * 6.28);
        g.fillStyle =
          rnd() < 0.68
            ? `hsl(${hue + rnd() * 16},${48 + rnd() * 18}%,${30 + rnd() * 22}%)`
            : `hsl(${78 + rnd() * 30},${28 + rnd() * 16}%,${17 + rnd() * 18}%)`;
        g.beginPath();
        g.ellipse(0, 0, 15, 6.5, 0, 0, 6.3);
        g.fill();
        g.restore();
      }
    });
  const palmTex = () =>
    pic(256, 256, (g) => {
      g.strokeStyle = '#7d8a48';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(128, 256);
      g.lineTo(128, 4);
      g.stroke();
      for (let y = 8; y < 250; y += 6) {
        const w = 122 * Math.sin(Math.min(1, (y + 30) / 110) * 1.57) * (y > 200 ? (262 - y) / 62 : 1);
        for (const s of [-1, 1]) {
          g.strokeStyle = ['#4a6b30', '#587a38', '#3d5c28', '#6c8440'][(rnd() * 4) | 0];
          const e = w * (0.82 + rnd() * 0.18),
            v = y + rnd() * 4;
          g.fillStyle = g.strokeStyle;
          g.beginPath();
          g.moveTo(128, v - 2.5);
          g.quadraticCurveTo(128 + s * e * 0.6, v - 3, 128 + s * e, v + 42);
          g.quadraticCurveTo(128 + s * e * 0.55, v + 5, 128, v + 2.5);
          g.fill();
        }
      }
    });
  const featherTex = () =>
    pic(512, 512, (g) => {
      const twig = (x, y, a, l, w) => {
        const X = x + Math.cos(a) * l,
          Y = y + Math.sin(a) * l;
        g.strokeStyle = '#5a4a34';
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
        return [X, Y];
      };
      for (let i = 0; i < 8; i++) {
        const a = -1.57 + (i - 3.5) * 0.4 + (rnd() - 0.5) * 0.12,
          L = (300 + rnd() * 150) * (1 - Math.abs(i - 3.5) * 0.05);
        twig(256, 500, a, L, 4);
        for (let d = 60; d < L; d += 31)
          for (const s of [-1, 1]) {
            const x = 256 + Math.cos(a) * d,
              y = 500 + Math.sin(a) * d,
              b = a + s * (0.75 + rnd() * 0.25),
              l = (58 + rnd() * 26) * (1.15 - (d / L) * 0.55);
            twig(x, y, b, l, 1.6);
            const dark = rnd() * 16;
            for (let e = 9; e < l; e += 8.5)
              for (const q of [-1, 1]) {
                g.save();
                g.translate(x + Math.cos(b) * e, y + Math.sin(b) * e);
                g.rotate(b + q * 1.05);
                g.fillStyle = `hsl(${82 + rnd() * 22},${34 + rnd() * 16}%,${20 + dark + rnd() * 9}%)`;
                g.beginPath();
                g.ellipse(7, 0, 8, 3.1, 0, 0, 6.3);
                g.fill();
                g.restore();
              }
          }
      }
    });
  // Leaves. The colour of the points says how deep in the crown a leaf sits (dark inside, yellow-green new leaves outside).
  // Far away the holes between leaves must not eat the crown, so there the picture gets denser (lod). Against the sun the outer leaves glow.
  const wind = { value: 0 },
    leafMat = (map, dust = 0.3, glow = 1, fill = 0.22) => {
      const m = new THREE.MeshStandardMaterial({
        map,
        color: new THREE.Color(1.32, 1.3, 1.22),
        vertexColors: true,
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        roughness: 0.72,
      });
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = wind;
        s.vertexShader =
          'uniform float uT;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x+instanceMatrix[3].z;transformed.x+=sin(uT*1.3+ph+position.y)*.05*max(0.,position.y-2.);transformed.z+=cos(uT*1.1+ph+position.x)*.04*max(0.,position.y-2.);',
          );
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
vec2 lx=dFdx(vMapUv)*400.,ly=dFdy(vMapUv)*400.;diffuseColor.a*=1.+${fill}*max(0.,.5*log2(max(dot(lx,lx),dot(ly,ly))));
diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.6,.1))*vec3(1.12,1.,.66),${dust.toFixed(2)});`,
          )
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{float bk=max(0.,dot(-geometryViewDir,directLight.direction)),th=smoothstep(.55,1.1,vColor.g);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.05,.4)*directLight.color*(.05+.13*bk*bk*bk*th)*${glow.toFixed(2)};}
#endif
reflectedLight.directSpecular*=.35;`,
          );
      };
      return m;
    };
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    geo = (p, n, u, c, ix) => {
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
    };
  // Many leaf cards in balls [x,y,z,radius]. C, R = middle and half size of the whole crown. bend: the card is folded in two and hangs at its tip, so it is not a flat plate.
  const leaves = (balls, per, size, C, R, { bend = true, flat = 1, up = 0, fresh = 0.16 } = {}) => {
    const p = [],
      n = [],
      u = [],
      c = [],
      ix = [],
      N0 = V(C[0], C[1] - R[1] * 0.45, C[2]);
    for (const [bx, by, bz, br, bs = 1] of balls)
      for (let k = 0; k < per; k++) {
        const d = V(rnd() - 0.5, (rnd() - 0.4) * flat, rnd() - 0.5).normalize(),
          o = d
            .clone()
            .multiplyScalar(br * (0.2 + rnd() * 0.5))
            .add(V(bx, by, bz)),
          dir = d
            .clone()
            .add(V(0, up - 0.25 + rnd() * 0.35, 0))
            .normalize(),
          rt = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5)
            .cross(dir)
            .normalize(),
          nr = rt.clone().cross(dir),
          s = size * bs * (0.8 + rnd() * 0.45),
          b = p.length / 3,
          new_ = rnd() < fresh,
          rows = bend ? [0, 0.95, 1.9] : [0, 1.9];
        for (const y of rows)
          for (const x of [-1, 1]) {
            const v = o
              .clone()
              .addScaledVector(rt, x * s)
              .addScaledVector(dir, y * s)
              .addScaledVector(nr, bend ? (y === 0.95 ? 0.22 : -0.12) * s + x * 0.1 * s : 0);
            if (bend) v.y -= y * y * 0.09 * s;
            p.push(v.x, v.y, v.z);
            const q = v
              .clone()
              .sub(N0)
              .divide(V(...R))
              .normalize()
              .addScaledVector(d, 0.45)
              .normalize();
            n.push(q.x, q.y, q.z);
            u.push((x + 1) / 2, y / 1.9);
            const e = Math.min(1.15, Math.hypot((v.x - C[0]) / R[0], (v.y - C[1]) / R[1], (v.z - C[2]) / R[2])),
              l = (0.5 + 0.6 * e * e) * (0.88 + 0.18 * Math.max(-1, Math.min(1, (v.y - C[1]) / R[1])));
            c.push(...(new_ && e > 0.75 ? [l * 1.3, l * 1.14, l * 0.72] : [l, l, l]));
          }
        for (let i = 0; i < rows.length - 1; i++) {
          const a = b + i * 2;
          ix.push(a, a + 1, a + 3, a, a + 3, a + 2);
        }
      }
    return geo(p, n, u, c, ix);
  };
  // Joins a crown with a simpler one that is only used to draw its shadow (one shape for the card, another part of the point list for the shadow).
  const withShade = (g, q) => {
    const n = g.index.count,
      m = mergeGeometries([g, q]);
    m.setDrawRange(0, n);
    m.userData.shade = [n, q.index.count];
    return m;
  };
  const shade = (l) => {
    for (const o of l) {
      const s = o.geometry.userData.shade;
      if (!s) continue;
      o.onBeforeShadow = () => o.geometry.setDrawRange(s[0], s[1]);
      o.onAfterShadow = () => o.geometry.setDrawRange(0, s[0]);
    }
    return l;
  };
  const ball = (n, f) => Array.from({ length: n }, (_, i) => f(i, i * 2.4));
  // the middle sized tree: many round clumps on forked branches
  const canopy = (lite, per = lite ? 7 : 13) => {
    const b = ball(lite ? 7 : 12, (i, a) => {
      const q = 0.5 + (i % 4) * 0.52;
      return [Math.cos(a) * q * 1.25, 4.4 + (i % 5) * 0.72 + rnd() * 0.5, Math.sin(a) * q * 1.25, 0.85 + rnd() * 0.5];
    });
    b.push([0, 6.1, 0, 1.5]);
    return leaves(b, per, lite ? 1.2 : 0.84, [0, 5.9, 0], [3.4, 2.9, 3.4], { bend: !lite });
  };
  // the oval tree of the main road: dense, leaves from 2 m up
  const round = (lite) =>
    leaves(
      ball(lite ? 9 : 16, (i, a) => {
        const n = lite ? 9 : 16,
          h = 1 - (2 * (i + 0.5)) / n,
          r = Math.sqrt(1 - h * h);
        return [Math.cos(a) * r * 1.12, 4.5 + h * 1.6, Math.sin(a) * r * 1.12, 0.75];
      }),
      lite ? 5 : 10,
      lite ? 0.95 : 0.6,
      [0, 4.5, 0],
      [2.15, 2.7, 2.15],
      { bend: !lite, fresh: 0.2 },
    );
  // the old street tree: a wide umbrella that leans over the road (+x)
  const umbrella = (lite) =>
    leaves(
      ball(lite ? 11 : 21, (i, a) => {
        const r = 6.6 * Math.sqrt((i + 0.4) / (lite ? 11 : 21));
        return [2.2 + Math.cos(a) * r, 11.9 - r * r * 0.062 + rnd() * 0.9, Math.sin(a) * r, 1.5];
      }),
      lite ? 5 : 10,
      lite ? 2.1 : 1.3,
      [2.2, 9.9, 0],
      [8.4, 3.6, 8.4],
      { bend: !lite, flat: 0.5, fresh: 0.2 },
    );
  // Ashoka: a slim cone, the long leaves hang down
  const cone = (lite) => {
    const n = lite ? 22 : 110,
      g = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        y = 1.45 + 5.5 * Math.pow(t, 1.15),
        r = 0.06 + 0.5 * Math.pow(1 - t, 0.8),
        a = i * 2.4;
      g.push([Math.cos(a) * r, y + 0.3, Math.sin(a) * r, 0.1, 1.15 - t * 0.75]);
    }
    return leaves(g, 1, lite ? 0.64 : 0.39, [0, 3.3, 0], [0.85, 4, 0.85], { bend: !lite, up: -0.75, fresh: 0.3 });
  };
  // palm leaves: a V across, bent along its length. The low ones hang.
  const fronds = (lite) => {
    const p = [],
      n = [],
      u = [],
      c = [],
      ix = [],
      N = lite ? 10 : 16,
      R = lite ? 3 : 5;
    for (let k = 0; k < N; k++) {
      const a = k * 2.4,
        ca = Math.cos(a),
        sa = Math.sin(a),
        len = 3.5 + rnd() * 0.6,
        b = p.length / 3,
        W = lite ? 0.62 : 0.55,
        l = 0.62 + 0.4 * (1 - k / N);
      let r = 0.06,
        y = 7.3,
        an = 1.2 - (k * 1.25) / N;
      for (let i = 0; i <= R; i++) {
        const xs = lite ? [-1, 1] : [-1, 0, 1];
        for (const s of xs) {
          p.push(ca * r - sa * W * s, y - Math.abs(s) * 0.26, sa * r + ca * W * s);
          const q = V(ca * 0.3 - sa * s * 0.55, 0.8, sa * 0.3 + ca * s * 0.55).normalize();
          n.push(q.x, q.y, q.z);
          u.push((s + 1) / 2, i / R);
          c.push(l, l * (k > N - 4 ? 0.92 : 1), l * 0.9);
        }
        if (i < R)
          for (let j = 0; j < xs.length - 1; j++) {
            const o = b + i * xs.length + j,
              w = xs.length;
            ix.push(o, o + 1, o + w, o + 1, o + w + 1, o + w);
          }
        r += (Math.cos(an) * len) / R;
        y += (Math.sin(an) * len) / R;
        an -= 2.1 / R;
      }
    }
    return geo(p, n, u, c, ix);
  };
  // A bent, thinning tube through points q: trunks, branches, hanging roots. col = one colour or a function of the height.
  const tube = (q, r0, r1, seg, col) => {
    const p = [],
      n = [],
      u = [],
      c = [],
      ix = [],
      k = new THREE.Color();
    let len = 0;
    q.forEach((a, i) => {
      const P = V(...a),
        t = V(...q[Math.min(i + 1, q.length - 1)])
          .sub(V(...q[Math.max(0, i - 1)]))
          .normalize(),
        x = V(1, 0.01, 0.1).cross(t).normalize(),
        z = x.clone().cross(t),
        r = typeof r0 === 'function' ? r0(i / (q.length - 1)) : r0 + ((r1 - r0) * i) / (q.length - 1);
      if (i) len += P.distanceTo(V(...q[i - 1]));
      k.set(typeof col === 'function' ? col(a[1]) : col);
      for (let j = 0; j <= seg; j++) {
        const w = (j / seg) * 6.2832,
          d = x.clone().multiplyScalar(Math.cos(w)).addScaledVector(z, Math.sin(w));
        p.push(P.x + d.x * r, P.y + d.y * r, P.z + d.z * r);
        n.push(d.x, d.y, d.z);
        u.push(j / seg, len / 4);
        c.push(k.r, k.g, k.b);
      }
      if (i)
        for (let j = 0; j < seg; j++) {
          const o = (i - 1) * (seg + 1) + j,
            w = seg + 1;
          ix.push(o, o + 1, o + w, o + 1, o + w + 1, o + w);
        }
    });
    return geo(p, n, u, c, ix);
  };
  // a dark lump inside a dense crown, so that you never see the sky through it
  const core = (y, r, h) => {
    const g = new THREE.SphereGeometry(r, 7, 4).scale(1, h / r, 1).translate(0, y, 0),
      n = g.attributes.position.count,
      k = new THREE.Color('#566d35');
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [k.r, k.g, k.b]).flat(), 3));
    return g;
  };
  // feet of the trees are painted white and red-brown
  const foot = (r, seg = 8) => [
    tube(
      [
        [0, 0, 0],
        [0, 0.72, 0],
      ],
      r * 1.3,
      r * 1.06,
      seg,
      '#e6e1d6',
    ),
    tube(
      [
        [0, 0.72, 0],
        [0, 1.05, 0],
      ],
      r * 1.07,
      r * 1.03,
      seg,
      '#94402f',
    ),
  ];
  const BARK = '#a39482',
    DARK = '#7a6a5a';
  const trunk = () => {
    const l = [
      tube(
        [
          [0, 1, 0],
          [0.05, 2.2, 0.04],
          [-0.04, 3.4, 0],
          [0.05, 5.2, 0.05],
        ],
        0.19,
        0.09,
        8,
        BARK,
      ),
      ...foot(0.19),
    ];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + rnd() * 0.5,
        t = 0.5 + rnd() * 0.35,
        L = 2.3 + rnd(),
        y = 2.6 + i * 0.28,
        c = Math.cos(a) * Math.sin(t) * L,
        s = Math.sin(a) * Math.sin(t) * L;
      l.push(
        tube(
          [
            [0, y, 0],
            [c * 0.45, y + Math.cos(t) * L * 0.6, s * 0.45],
            [c, y + Math.cos(t) * L, s],
          ],
          0.1,
          0.03,
          5,
          BARK,
        ),
      );
    }
    return mergeGeometries(l);
  };
  // the street tree of the station road: a thin dark trunk that leans over the road (+x), a wide, flat, open crown
  const FEATHER = [2.6, 5.4]; // middle and size of the crown
  const feather = (lite) =>
    leaves(
      ball(lite ? 9 : 17, (i, a) => {
        const r = FEATHER[1] * Math.sqrt((i + 0.4) / (lite ? 9 : 17));
        return [FEATHER[0] + Math.cos(a) * r, 9.5 - r * r * 0.085 + rnd() * 0.8, Math.sin(a) * r, 1.2];
      }),
      lite ? 4 : 7,
      lite ? 1.9 : 1.22,
      [FEATHER[0], 7.9, 0],
      [7, 3.2, 7],
      { bend: !lite, flat: 0.45, fresh: 0.25 },
    );
  const SLIM = '#6c5d50';
  // a small tree with three thin bare stems and a bush on top
  const bushTop = (lite) =>
    leaves(
      ball(lite ? 5 : 9, (i, a) => {
        const n = lite ? 5 : 9,
          h = 1 - (2 * (i + 0.5)) / n,
          r = Math.sqrt(1 - h * h);
        return [Math.cos(a) * r * 0.75, 2.95 + h * 0.5, Math.sin(a) * r * 0.75, 0.4];
      }),
      lite ? 5 : 9,
      lite ? 0.6 : 0.36,
      [0, 2.95, 0],
      [1.3, 1, 1.3],
      { bend: !lite, fresh: 0.25 },
    );
  const stems = () =>
    mergeGeometries(
      [0.3, 2.5, 4.4].map((a) =>
        tube(
          [
            [Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1],
            [Math.cos(a) * 0.22, 1.3, Math.sin(a) * 0.22],
            [Math.cos(a) * 0.5, 2.9, Math.sin(a) * 0.5],
          ],
          0.09,
          0.05,
          6,
          BARK,
        ),
      ),
    );
  const slimTrunk = () => {
    const l = [
      tube(
        [
          [-0.05, 0, 0],
          [0.05, 0.4, 0],
          [0.22, 1.8, 0.08],
          [0.7, 3.4, 0],
        ],
        (t) => 0.27 - 0.1 * Math.min(1, t * 2.4),
        0,
        7,
        SLIM,
      ),
    ];
    for (const [a, L, h] of [
      [0.15, 5.2, 8.3],
      [1.2, 4, 8.9],
      [2.7, 2.3, 8.8],
      [-1.15, 4.2, 8.6],
    ]) {
      const c = Math.cos(a),
        s = Math.sin(a),
        m = [0.75 + c * L * 0.4, 5.1 + rnd() * 0.6, s * L * 0.36];
      l.push(
        tube(
          [[0.66, 3.25, 0], m, [1 + c * L * 0.7, 7.1 + rnd() * 0.4, s * L * 0.74], [1.2 + c * L, h, s * L]],
          0.13,
          0.03,
          5,
          SLIM,
        ),
      );
      for (const w of [-0.6, 0.6])
        l.push(
          tube(
            [
              m,
              [m[0] + Math.cos(a + w) * 1.7, m[1] + 2, m[2] + Math.sin(a + w) * 1.7],
              [m[0] + Math.cos(a + w) * 3, m[1] + 3.5, m[2] + Math.sin(a + w) * 3],
            ],
            0.06,
            0.02,
            3,
            SLIM,
          ),
        );
    }
    return mergeGeometries(l);
  };
  const roundTrunk = () =>
    mergeGeometries([
      ...[0, 2.2, 4.1].map((a) =>
        tube(
          [
            [Math.cos(a) * 0.08, 0.4, Math.sin(a) * 0.08],
            [Math.cos(a) * 0.2, 1.5, Math.sin(a) * 0.2],
            [Math.cos(a) * 0.6, 3.6, Math.sin(a) * 0.6],
          ],
          0.1,
          0.05,
          6,
          BARK,
        ),
      ),
      ...foot(0.16, 7),
      core(4.5, 1, 1.5),
    ]);
  const coneTrunk = () =>
    mergeGeometries([
      tube(
        [
          [0, 0.4, 0],
          [0, 6, 0],
        ],
        0.1,
        0.03,
        6,
        BARK,
      ),
      ...foot(0.1, 6),
      core(3.2, 0.27, 1.8),
    ]);
  const streetTrunk = () => {
    const l = [
      tube(
        [
          [-0.1, 0, 0],
          [0, 0.5, 0],
          [0.15, 1.8, 0.1],
          [0.5, 3.3, 0],
        ],
        (t) => 0.62 - 0.25 * Math.min(1, t * 2.2) + 0.02 * t,
        0,
        9,
        DARK,
      ),
    ];
    for (const [a, L, h] of [
      [0, 5.6, 10.6],
      [1.25, 5, 10.9],
      [2.9, 3.6, 10.4],
      [-1.2, 5.4, 10.5],
      [-2.3, 3.4, 11],
    ]) {
      const c = Math.cos(a),
        s = Math.sin(a),
        m = [0.5 + c * L * 0.42, 5.4 + rnd() * 0.5, s * L * 0.42 + 0.2];
      l.push(
        tube([[0.45, 3, 0], m, [0.8 + c * L * 0.72, 8 + rnd() * 0.5, s * L * 0.75], [1 + c * L, h, s * L]], 0.27, 0.07, 6, DARK),
      );
      for (const w of [-0.6, 0.6])
        l.push(
          tube(
            [
              m,
              [m[0] + Math.cos(a + w) * 2, m[1] + 2.6, m[2] + Math.sin(a + w) * 2],
              [m[0] + Math.cos(a + w) * 3.4, m[1] + 4.9, m[2] + Math.sin(a + w) * 3.4],
            ],
            0.12,
            0.04,
            4,
            DARK,
          ),
        );
      if (a !== 2.9)
        for (let k = 0; k < 3; k++) {
          const t = 0.35 + k * 0.3,
            x = m[0] + c * L * 0.3 * t,
            z = m[2] + s * L * 0.3 * t,
            y = m[1] + 2.6 * t;
          l.push(
            tube(
              [
                [x, y, z],
                [x + 0.06, y - 1.4 - rnd() * 1.7, z + 0.05],
              ],
              0.03,
              0.012,
              3,
              '#6b5842',
            ),
          );
        }
    }
    return mergeGeometries(l);
  };
  // Royal palm: smooth grey trunk with rings, a green sleeve under the leaves. All of it is one picture round one tube.
  const palmMat = (painted) =>
    new THREE.MeshStandardMaterial({
      roughness: 0.8,
      map: pic(32, 512, (g) => {
        const Y = (h) => 512 - (h / 7.4) * 512;
        g.fillStyle = '#847c6f';
        g.fillRect(0, 0, 32, 512);
        for (let h = 1.1; h < 6.1; h += 0.2) {
          g.fillStyle = `rgba(34,30,24,${0.3 + rnd() * 0.35})`;
          g.fillRect(0, Y(h), 32, 2.4);
          g.fillStyle = 'rgba(200,192,175,.22)';
          g.fillRect(0, Y(h) + 3, 32, 3);
        }
        for (let i = 0; i < 60; i++) {
          g.fillStyle = `rgba(60,56,46,${rnd() * 0.16})`;
          g.fillRect(rnd() * 32, rnd() * 512, 3 + rnd() * 6, 10 + rnd() * 40);
        }
        const s = g.createLinearGradient(0, Y(7.4), 0, Y(6.1));
        s.addColorStop(0, '#7f9a4c');
        s.addColorStop(1, '#5b7a38');
        g.fillStyle = s;
        g.fillRect(0, 0, 32, Y(6.1));
        g.fillStyle = '#4a5a30';
        g.fillRect(0, Y(6.12), 32, 3);
        if (!painted) return;
        g.fillStyle = '#94402f';
        g.fillRect(0, Y(1.15), 32, 512);
        g.fillStyle = '#e6e1d6';
        g.fillRect(0, Y(0.85), 32, Y(0.5) - Y(0.85));
      }),
    });
  const palmBark = palmMat(true);
  const palmTrunk = () => {
    const H = [0, 0.5, 1.6, 3, 4.6, 6.1, 6.25, 7.4],
      R = [0.34, 0.27, 0.26, 0.29, 0.24, 0.18, 0.2, 0.09],
      g = tube(
        H.map((h) => [0, h, 0]),
        (t) => R[Math.round(t * 7)],
        0,
        9,
        '#ffffff',
      ),
      u = g.attributes.uv,
      p = g.attributes.position;
    for (let i = 0; i < u.count; i++) u.setY(i, p.getY(i) / 7.4);
    return g;
  };
  const pole = (r0, r1, h, c) =>
    tube(
      [
        [0, 0, 0],
        [0, h, 0],
      ],
      r0,
      r1,
      5,
      c,
    );
  const trees = [[], [], [], [], [], [], [], [], []],
    plant = (k, x, y, s = 1) => trees[k].push([x, y, s * (0.85 + rnd() * 0.35)]),
    planter = (x, y) => {
      pr.cyl(x, y, 0, 1, 0.55, '#a9a79f', 14);
      pr.cyl(x, y, 0.55, 0.85, 0.03, '#5d4632', 14);
    };
  // feet painted white, red and white (SEEN, photo from the main road, January 2027)
  const painted = (x, y) => {
    for (const [h, l, c] of [
      [0, 0.3, '#e9e6dc'],
      [0.3, 0.28, '#8f3a34'],
      [0.58, 0.28, '#e9e6dc'],
    ])
      pr.cyl(x, y, h, 0.2 - h * 0.05, l, c, 9, 0.2 - (h + l) * 0.05, false);
  };
  // Main road: beside the green ground the crowns touch, elsewhere there is more room. In the north, west of the sports ground, high trees and palms.
  const byField = (x, y) => dist(x, y, [FIELD[1], FIELD[2]]) < 9,
    rooms = ROOMS.map((q) => side(q.at[0], q.at[1]).P(q.at[2], 0, q.at[3]));
  for (const s of [4.7, -4.7])
    for (const [step, near] of [
      [5, true],
      [7.5, false],
    ])
      along(
        ROAD.main,
        step,
        (x, y) => {
          if (
            (y > -62 && y < 41) ||
            (s < 0 && y > 40) || // front of the sports hall, the net of the sports ground, the boys hostel and its yard
            (s > 0 && byField(x, y)) !== near ||
            busy(x, y, 2.4) ||
            onRoad(x, y, 3.6) ||
            rooms.some((q) => Math.hypot(q[0] - x, q[1] - y) < 7.5) ||
            inside(x, y, RED) ||
            inside(x, y, FIELD) ||
            GATES.some((g) => Math.hypot(g[1] - x, g[2] - y) < 11)
          )
            return;
          const k =
            y > 161 || (s > 0 && y > 66 && y < 97) ? 2 : s > 0 && y > 85 ? (rnd() < 0.35 ? 2 : 1) : s < 0 && rnd() < 0.3 ? 1 : 0;
          if (k < 2) planter(x, y);
          // lower at the yard of the Architecture college: from above, its steps are seen over them (Google Maps photo, January 2027)
          plant(k, x, y, k === 2 ? 1.25 : near ? (y > -77 ? 0.6 : 0.78) : 1);
        },
        s,
      ); // low beside the green ground, so that you see the Mechanical building over them
  // Between the Architecture and the Academic building: clipped round trees in the beds at the kerb, 4 to 5 m high, no planters
  {
    const lamps = [];
    along(ROAD.main, 24, (x, y) => lamps.push([x, y]), 3.75);
    for (const o of [4.1, -4.1])
      along(
        ROAD.main,
        5.4,
        (x, y) => {
          if (
            y < (o > 0 ? -47 : -60) || // left of the road is the mouth of the driveway
            y > 41 ||
            onRoad(x, y, 3.6) ||
            LIST.some((b) => inside(x, y, b.p) || dist(x, y, [...b.p, b.p[0]]) < 1.6) ||
            rooms.some((q) => Math.hypot(q[0] - x, q[1] - y) < 4) ||
            lamps.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1.2) ||
            [
              [42, -55, 2.6],
              [29.5, -67, 5],
              [49.4, 8.6, 5],
            ].some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2])
          )
            return;
          // between the covered channel of the Architecture college and the road they stand close to the kerb (SEEN, photo from the road, January 2027)
          if (o > 0 && y < DRIVE_END) x = kerbOf(y) + 1.85;
          plant(0, x, y, o > 0 ? 0.68 : 0.62);
          painted(x, y);
        },
        o,
      );
  }
  // Nothing stands right in front of the admin door, seen from the street: whoever is there moves 3 m along the wall.
  const DOOR = side('office', 3).P(0.5),
    aside = (x, y, u) => {
      const t = (x - DOOR[0]) * u[0] + (y - DOOR[1]) * u[1],
        d = Math.abs(t) < 3 && Math.hypot(x - DOOR[0], y - DOOR[1]) < 20 ? (t < 0 ? -3 : 3) - t : 0;
      return [x + u[0] * d, y + u[1] * d];
    };
  const EDGE = [FIELD[0], FIELD[3]]; // the Polytechnic side of the green ground: trees in round planters
  for (const s of [3.9, -3.9])
    along(
      ROAD.two,
      7,
      (x, y) => {
        if (
          busy(x, y, 2) ||
          onRoad(x, y, 3) ||
          inside(x, y, FIELD) ||
          (y > -118 && y < 26) || // open yard inside Gate 1, concrete from wall to wall between the Polytechnic and the Architecture college, planters at the green ground
          (s < 0 && dist(x, y, EDGE) < 12) ||
          GATES.some((g) => Math.hypot(g[1] - x, g[2] - y) < 9)
        )
          return;
        plant(rnd() < 0.6 ? 0 : 1, x, y, 0.9);
      },
      s,
    );
  // round planters with clipped trees in front of the wall of the green ground (SEEN, campus video still, 31 December 2026)
  along(
    EDGE,
    5.6,
    (x, y) => {
      if (EDGE.some((e) => Math.hypot(e[0] - x, e[1] - y) < 5) || busy(x, y, 0.8) || onRoad(x, y, 3.2) || signs.hides(x, y))
        return;
      planter(x, y);
      plant(0, x, y, 0.8);
    },
    2.6,
  );
  // Old street trees outside Gates 1 to 3. The asphalt reaches the wall here, so they stand just inside it and lean out over the road.
  for (const q of [
    [BOUND[0], BOUND[12]],
    [BOUND[12], BOUND[11]],
  ])
    along(
      q,
      9,
      (x, y, u) => {
        [x, y] = aside(x, y, u);
        if (!busy(x, y, 1) && !onRoad(x, y, 3.6) && !GATES.some((g) => Math.hypot(g[1] - x, g[2] - y) < 10))
          trees[Math.hypot(x - GATES[2][1], y - GATES[2][2]) < 48 ? 4 : 6].push([
            x,
            y,
            0.92 + rnd() * 0.2,
            Math.atan2(-u[0], u[1]) + (rnd() - 0.5) * 0.6,
          ]);
      },
      0.95,
    );
  for (const s of [5.2, 10, 14.8, 19.6, 26.5, 31.2, 35.9, 40.6])
    plant(2, FIELD[0][0] + 0.782 * s + 0.47, FIELD[0][1] - 0.623 * s + 0.59, 0.8);
  // the dense middle of the hedge at the Architecture college, and the soil it grows in
  for (let y = HEDGE[0]; y < HEDGE[1]; y += 2)
    pr.box(kerbOf(y + 1) + 1.34, y + 1, 0, [0.1772, 0.9842], 2.04, 0.34, 0.48, '#2f5524');
  trees[1].push([...PLAZA.at(28.9, 7.4), 0.8]);
  // in front of the IT building, along the street wall between the parked cars (SEEN, Google Maps photos, Oct 2021 and Dec 2026)
  for (const s of [2.6, 6.4, 12.65, 21.5, 31.95, 39.8, 47.2]) plant(2, ...side('office', 3).P(0, s, 6.4 - 0.0439 * s), 1.05);
  for (const s of [-1, 1])
    for (let k = 1; k < 5; k++) plant(2, -38.2 + 0.62 * k * 5.5 + s * 0.78 * 5.6, -153.6 + 0.78 * k * 5.5 - s * 0.62 * 5.6, 1);
  for (const [x, y] of PALMS) plant(2, x, y, 0.62);
  for (const [x, y] of places.SHADE) plant(1, x, y, 1.05);
  // bed in front of the 3D printing lab, royal palms along the drive to Gate 3 (SEEN, campus video stills, 31 December 2026)
  for (const [k, x, y, s] of [
    [1, 47.6, -60.7, 0.95],
    [0, 50.8, -61.2, 0.75],
    [1, 57, -62, 0.9],
    [0, 60.6, -62.6, 0.62],
  ])
    plant(k, x, y, s);
  for (let s = 24; s < 63; s += 4.2) {
    const q = places.DRAIN.W(s, 7.15);
    plant(2, ...q, 1.1);
    // their feet: bare, red, white (SEEN, Google Maps photo sent by the owner, January 2027)
    trees[2].at(-1)[5] = true; // not stretched, so that the paint fits
    const k = trees[2].at(-1)[2],
      r = (h) => (h < 0.5 ? 0.34 - 0.14 * h : 0.27) * k + 0.012;
    for (const [h, t, c] of [
      [0, 0.42, '#85796a'],
      [0.42, 0.86, '#94402f'],
      [0.86, 1.26, '#d5cfc2'],
    ])
      pr.cyl(...q, h * k, r(h), (t - h) * k, c, 10, r(t), false);
  }
  // at the corner of the IT building, seen from Gate 1
  plant(0, -78, -110.3, 0.7);
  trees[2] = trees[2].filter(
    (t) =>
      ![...trees[0], ...trees[1]].some((q) => Math.hypot(q[0] - t[0], q[1] - t[1]) < 2.6) &&
      !busy(t[0], t[1], 1) &&
      !onRoad(t[0], t[1], 3.4),
  );
  for (const k of [0, 1, 2, 5])
    trees[k] = trees[k].filter(
      (t) =>
        !signs.hides(t[0], t[1]) &&
        !BUSES.some(([x, y, a]) => {
          const X = t[0] - x,
            Y = t[1] - y;
          return Math.abs(X * Math.cos(a) + Y * Math.sin(a)) < 5.6 && Math.abs(Y * Math.cos(a) - X * Math.sin(a)) < 2;
        }),
    );
  // ---- outside the campus
  const near = (x, y, r) =>
      solids.some(
        ([a, b]) =>
          Math.min(a[0], b[0]) - r < x &&
          Math.max(a[0], b[0]) + r > x &&
          Math.min(a[1], b[1]) - r < y &&
          Math.max(a[1], b[1]) + r > y &&
          dist(x, y, [a, b]) < r,
      ),
    kept = (x, y, r) => KEEP.some((t) => Math.hypot(t[0] - x, t[1] - y) < r + t[2]),
    houses = around.b.map((b) => {
      const p = [...b.slice(0, -1), b[0]],
        [X, Y] = [0, 1].map((i) => p.map((a) => a[i]));
      return { p, x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) };
    });
  // metres to the next house, 0 inside of one, at most 9
  const yard = (x, y) => {
    let m = 9;
    for (const h of houses) {
      if (x < h.x0 - m || x > h.x1 + m || y < h.y0 - m || y > h.y1 + m) continue;
      if (inside(x, y, h.p)) return 0;
      m = Math.min(m, dist(x, y, h.p));
    }
    return m;
  };
  const ways = around.r.filter((q) => !q[2]),
    STATION = line([
      ...ways.find((q) => q[3][0][0] === -302.3 && q[0] === 'secondary')[3],
      ...ways.find((q) => q[3][0][0] === -42.2 && q[0] === 'secondary')[3].slice(1),
      [70, -240],
    ]);
  const outside = (palms) => {
    // plantHood tries everywhere. Here only what really grows stays: fewer trees, wider and lower crowns, none close to a house
    const wall = 11.5, // of the station road, metres from the middle of the road
      grown = [];
    const keep = (t) => {
      const [x, y] = t,
        s = STATION.near(x, y),
        m = STATION.at(s),
        u = STATION.u(s),
        far = (x - m[0]) * u[1] - (y - m[1]) * u[0], // over 0 on the side of the railway
        d = yard(x, y),
        kind = GROUND.find((g) => inside(x, y, g[1]))?.[0];
      if (kind === 'bare' || d < 2.2 || kept(x, y, 1) || near(x, y, 1.2)) return false;
      if (s > 1 && s < STATION.len - 1 && Math.abs(far) < wall) return false; // the footpaths have their own trees
      const scrub = far > wall && y > -330,
        gap = kind === 'wood' ? 5 : kind === 'few' ? 13 : scrub ? (far < 27 ? 6.8 : 20) : 9;
      if (grown.some((q) => Math.hypot(q[0] - x, q[1] - y) < gap)) return false;
      grown.push(t);
      t[2] = Math.min(t[2] * (kind === 'wood' ? 1.55 : 1.3), (d + 1.4) / 3.4);
      t[4] = 0.72;
      return true;
    };
    const old = trees[2].splice(palms);
    trees[2].push(...old.filter(keep));
    trees[3] = trees[3].filter(keep);
    // the footpaths of the station road
    const place = (s, o, side) => {
      const [x, y] = STATION.at(s, o),
        u = STATION.u(s),
        v = [-u[1] * side, u[0] * side], // towards the road
        q = (7 * Math.abs(Math.sin(s * 12.9 + side))) % 1; // its own row of numbers
      if (
        near(x, y, 0.65) ||
        kept(x, y, 0.8) ||
        yard(x, y) < 1.2 ||
        inside(x, y, BOUND) ||
        signs.hides(x, y) ||
        GATES.some((g) => Math.hypot(g[1] - x, g[2] - y) < 8) ||
        ways.some((r) => dist(x, y, r[3]) < (W[r[0]] || 4) / 2 + (r[0] === 'secondary' ? 0.4 : 1.2)) ||
        [...trees[4], ...trees[6]].some((t) => Math.hypot(t[0] - x, t[1] - y) < 7)
      )
        return false;
      trees[6].push([x, y, 0.92 + q * 0.3, Math.atan2(v[1], v[0]) + (q - 0.5) * 0.7]);
      return true;
    };
    trees[6].push(...BIG);
    for (const [x, y] of TREES) {
      const s = STATION.near(x, y),
        m = STATION.at(s);
      place(s, Math.hypot(x - m[0], y - m[1]), 1);
    }
    const from = STATION.near(-230, 18);
    for (const side of [1, -1])
      for (let s = from; s < STATION.len; ) {
        const o = [8.4, 7.6, 7, 6.4].find((o) => place(s, o * side, side));
        s += o ? 9 : 0.7;
      }
    // the lane in the east: wide crowns on both sides that meet over it
    const EAST = line([
      [120.8, -118.9],
      [120.9, -111.6],
      [163.7, -4.4],
      [177.2, 31.4],
      [194.2, 76.1],
    ]);
    const over = [];
    for (const side of [1, -1])
      for (let s = side > 0 ? 3 : 7; s < EAST.len - 2; ) {
        const p = [4.2, 4.7, 5.3, 6]
          .map((o) => EAST.at(s, o * side))
          .find(
            (a) =>
              yard(...a) > 1.2 &&
              !near(...a, 0.5) &&
              !kept(...a, 0.6) &&
              !ways.some((r) => dist(...a, r[3]) < (W[r[0]] || 4) / 2 + 0.6),
          );
        if (p) over.push([...p, Math.min(1.45, (yard(...p) + 2.6) / 3.4), undefined, 0.95]);
        s += p ? 7.5 : 0.7;
      }
    trees[3] = trees[3].filter((t) => !over.some((q) => Math.hypot(q[0] - t[0], q[1] - t[1]) < 4.5)).concat(over);
    // tall palms in the garden beside the shop lane
    for (let i = 0; i < 6; i++) {
      const x = -98 - i * 3,
        y = -13 - i * 3.2,
        p = [
          [0, 0],
          [1.6, -1.4],
          [-1.4, 1.2],
          [3, -2.6],
        ]
          .map((a) => [x + a[0], y + a[1]])
          .find(
            (a) =>
              yard(...a) > 1.5 &&
              !near(...a, 0.6) &&
              !kept(...a, 0.6) &&
              !ways.some((r) => dist(...a, r[3]) < (W[r[0]] || 4) / 2 + 0.6),
          );
      if (p) trees[2].push([...p, 1.4 + (i % 3) * 0.12]);
    }
  };
  // The walk between the back of the Mechanical building and the campus wall. s metres to the south along the building, o metres from its wall
  const behindMech = () => {
    const [a, b] = [
        [49.3, -83.8],
        [41.7, -142.1],
      ],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      P = (s, o) => [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o];
    for (let k = 0; k < trees.length; k++)
      trees[k] = trees[k].filter(([x, y]) => {
        const s = (x - a[0]) * u[0] + (y - a[1]) * u[1],
          o = -(x - a[0]) * u[1] + (y - a[1]) * u[0];
        return !(s > -1 && s < L + 1 && o > 0 && o < 10.5);
      });
    const n = Math.floor((L - 2) / 4.6);
    for (let i = 0; i <= n; i++) {
      const s = 1.5 + i * 4.6;
      trees[7].push([...P(s, 2.9), 1.05, i * 2.4, 1.45]);
      if (i % 2 === 0 && i < n) trees[8].push([...P(s + 2.3, 2.9), 1]);
    }
    for (let s = 2, i = 0; s < L; s += 4, i++)
      if (i % 2) trees[7].push([...P(s, 9.8), 0.48, i * 2.4, 3]);
      else trees[1].push([...P(s, 9.8), 0.88]);
  };
  const onStreet = (x, y) => around.r.some((q) => !q[2] && dist(x, y, q[3]) < wide(q) / 2 + 0.5);
  along(
    BOUND.slice(0, 12),
    8,
    (x, y, u) => {
      if (onStreet(x, y)) {
        x += u[1] * 3.4;
        y -= u[0] * 3.4; /* inside the wall */
      }
      if (
        !busy(x, y, 2) &&
        !onRoad(x, y, 4) &&
        !onStreet(x, y) &&
        !GATES.some((g) => Math.hypot(g[1] - x, g[2] - y) < 13) &&
        rnd() < 0.75
      )
        plant(rnd() < 0.7 ? 1 : 0, x, y, 0.95);
    },
    2.2,
  );
  for (let i = 0; i < 14; i++) {
    const x = 20 + rnd() * 34,
      y = 126 + rnd() * 30;
    if (
      dist(x, y, [
        [40, 116],
        [31, 143],
      ]) > 2.6 /* footpath, see paths in game.js */ &&
      !busy(x, y, 2) &&
      !onRoad(x, y, 4) &&
      !inside(x, y, RED) &&
      !inside(x, y, HOSTEL_BACK)
    )
      plant(rnd() < 0.4 ? 2 : 0, x, y, 0.9);
  }
  const palms = trees[2].length;
  plantHood({ around, plant });
  outside(palms);
  behindMech();
  for (const k of [2, 3]) trees[k] = trees[k].filter((t) => !railway.onBank(t[0], t[1]) && !TV.inPark(t[0], t[1], 4)); // the lake park has its own trees, the railway bank has none
  for (let k = 0; k < trees.length; k++) trees[k] = trees[k].filter((t) => !funGate.clear(t[0], t[1])); // nor in the copy shop or in front of Gate 3
  const dm = new THREE.Object3D(),
    cc = new THREE.Color(),
    matL = leafMat(tLa, 0.42),
    matL2 = leafMat(tLb, 0.36),
    matP = leafMat(palmTex(), 0.2, 0.7, 0.1),
    matF = leafMat(featherTex(), 0.15, 1.2, 0.1);
  // The nearest trees get every leaf, the rest a simple crown of a few big cards. Only near leaves need the cheap first pass (front): it follows its crown when that is hidden.
  const mask = (l, m) => {
    const n = scene.children.length;
    front(l, m);
    scene.children.slice(n).forEach((c, i) => l[i].add(c));
  };
  const place = (list, near, far, m, size, at, shadow = true) => {
    const q = new THREE.InstancedMesh(near, m, list.length);
    list.forEach((f, i) => {
      q.setMatrixAt(i, f.m);
      if (m.vertexColors && f.c) q.setColorAt(i, f.c);
    });
    q.castShadow = shadow;
    q.receiveShadow = true;
    scene.add(q);
    const l = shade(cells(q, size, far, at));
    return far ? l.filter((_, i) => !(i % 2)) : l;
  };
  const limbs = mergeGeometries([
    pole(0.4, 0.26, 3.4, DARK),
    ...[0, 1.3, 2.9, -1.2].map((a) =>
      tube(
        [
          [0.3, 3.2, 0],
          [1 + Math.cos(a) * 5, 10.6, Math.sin(a) * 5],
        ],
        0.24,
        0.08,
        4,
        DARK,
      ),
    ),
  ]);
  const slimLimbs = mergeGeometries([
    tube(
      [
        [0, 0, 0],
        [0.7, 3.4, 0],
      ],
      0.2,
      0.16,
      4,
      SLIM,
    ),
    ...[0.15, 1.3, -1.2].map((a) =>
      tube(
        [
          [0.7, 3.3, 0],
          [1.2 + Math.cos(a) * 4, 8.4, Math.sin(a) * 4],
        ],
        0.12,
        0.04,
        3,
        SLIM,
      ),
    ),
  ]);
  // kind: leaves near, leaves far, their picture, trunk near, trunk far, size of the map squares, from where on the far shape is used
  const K = [
    [round, matL, roundTrunk(), mergeGeometries([pole(0.17, 0.12, 3.4, BARK), core(4.5, 1, 1.5)]), 60, 22],
    [canopy, matL2, trunk(), pole(0.2, 0.13, 5, BARK), 60, 22],
    [fronds, matP, palmTrunk(), null, 60, 22],
    [null, matL, pole(0.2, 0.13, 5, DARK), null, 130, 0], // outside the campus: up to 1800, so always the simple crown
    [umbrella, matF, streetTrunk(), limbs, 60, 30],
    [cone, matL, coneTrunk(), mergeGeometries([pole(0.1, 0.05, 3, BARK), core(3.2, 0.27, 1.8)]), 60, 22],
    [feather, matF, slimTrunk(), slimLimbs, 60, 18],
    [fronds, matP, palmTrunk(), null, 60, 22], // behind the Mechanical building, without painted feet
    [bushTop, matL, stems(), null, 60, 18],
  ];
  K.forEach(([crown, m, tn, tf, size, at], k) => {
    const slim = k === 0 || k === 5,
      list = trees[k].map(([x, y, s, a, low = 1, even]) => {
        dm.position.set(x, 0, -y);
        dm.rotation.set(0, a ?? rnd() * 6.28, 0);
        if (k === 4 || k === 6) dm.scale.set(s, s, s);
        else dm.scale.set(s * (0.92 + rnd() * 0.25), s * low * (0.88 + rnd() * (slim ? 0.24 : 0.3)), s * (0.92 + rnd() * 0.25));
        if (even) dm.scale.set(s, s, s);
        dm.updateMatrix();
        return {
          m: dm.matrix.clone(),
          c: new THREE.Color().setHSL(
            0.15 + rnd() * 0.13,
            0.12 + rnd() * 0.3,
            k === 3 ? 0.62 + rnd() * 0.24 : 0.78 + rnd() * 0.2,
          ),
        };
      });
    if (!list.length) return;
    const lite = crown ? crown(true) : null;
    place(list, tn, tf, k === 2 ? palmBark : k === 7 ? palmMat(false) : M.bark, size, at, k !== 3).forEach(
      (o) => (o.instanceColor = null),
    );
    const l = crown
      ? place(list, withShade(crown(false), lite), lite, m, size, at)
      : place(
          list,
          canopy(true, 6),
          leaves(
            ball(5, (i, a) => [Math.cos(a) * 1.5, 5.2 + i * 0.4, Math.sin(a) * 1.5, 1.2]),
            3,
            1.75,
            [0, 5.9, 0],
            [3.4, 2.9, 3.4],
            { bend: false },
          ),
          m,
          size,
          4,
          false,
        );
    if (k !== 3) mask(l, m);
    if (k < 2 || k > 3)
      trees[k].forEach((t) => {
        if (k === 6 || inside(t[0], t[1], BOUND))
          solids.push([
            [t[0] - 0.3, t[1]],
            [t[0] + 0.3, t[1]],
          ]);
      });
  });
  // round clipped bushes, red leaved plants, pink flowers
  {
    const all = [...BUSHES];
    // the clipped hedge behind those trees
    for (let y = HEDGE[0]; y < HEDGE[1]; y += 0.95) all.push([kerbOf(y) + 1.34, y, 0.15, 'g']);
    for (const s of [4.7, -4.7]) {
      let i = 0;
      along(
        ROAD.main,
        3.75,
        (x, y) => {
          if (
            i++ % 2 ||
            (s > 0 && y > -64 && y < DRIVE_END) ||
            (s < 0 && (y > 40 || (y < -51 && y > -64))) || // sports ground, side road at the 3D printing lab
            trees[0].some((t) => Math.hypot(t[0] - x, t[1] - y) < 1.9) ||
            busy(x, y, 1.2) ||
            onRoad(x, y, 3.7) ||
            inside(x, y, FIELD) ||
            GATES.some((q) => Math.hypot(q[1] - x, q[2] - y) < 9)
          )
            return;
          all.push([x, y, 0.2, 'g']);
        },
        s,
      );
    }
    const bush = (n) =>
        leaves(
          ball(n, (i, a) => {
            const h = 1 - (2 * (i + 0.5)) / n,
              r = Math.sqrt(1 - h * h);
            return [Math.cos(a) * r * 1.5, 5.9 + h * 1.2, Math.sin(a) * r * 1.5, 1];
          }),
          n > 8 ? 7 : 4,
          n > 8 ? 0.95 : 1.5,
          [0, 5.8, 0],
          [3.1, 2.7, 3.1],
          { bend: false, up: 0.2, fresh: 0.25 },
        ),
      bn = bush(12),
      bf = bush(6);
    for (const [k, m] of [
      ['g', matL2],
      ['r', leafMat(flowerTex(352), 0)],
      ['p', leafMat(flowerTex(318), 0)],
    ]) {
      const l = all
        .filter((b) => b[3] === k)
        .map(([x, y, s], i) => {
          dm.position.set(x, s * -3.2 + 0.22, -y);
          dm.rotation.set(0, i * 1.7, 0);
          dm.scale.set(s, s * (k === 'p' ? 1.25 : 0.9), s);
          dm.updateMatrix();
          return { m: dm.matrix.clone(), c: new THREE.Color().setHSL(0.22, 0.2, k === 'g' ? 0.8 : 0.95) };
        });
      if (l.length) mask(place(l, bn, bf, m, 60, 12), m);
    }
  }
  return { trees, wood: { canopy, trunk, fronds, matL, matL2, matP, wind } };
}
