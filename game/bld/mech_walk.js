// Behind Mechanical and Civil: steel grating, worn ground, two-wheelers and the concrete wall. See mech_back.js.
// SEEN in the photo named there: dark grating with rust-red cross beams, water and stones below it, sandy ground, both rows with their rear ends to the grating,
//  raw concrete wall. GUESS: all metres and the places of the gaps in the rows.
import * as THREE from 'three';
import { Batch } from '../build.js';
import { INSIDE } from '../campus.js';
import { parkRow } from '../vehicles.js';

const GRATE = [5.2, 7.2],
  WALL = { o: 10.25, thick: 0.14, high: 2.1, step: 2.2, deep: 0.5 },
  GAPS = [12, 30, 48], // ways through the rows, 1.6 m wide
  TILT = Math.PI / 12,
  KINDS = { scooter: 7, motorbike: 3 };

// own random numbers: nothing else on the campus moves when this file changes
const dice = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

function picture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.92, envMapIntensity: 0.4 });
}

// soft spot that also continues on the other side of the picture, so that no edge shows
function spot(g, w, x, y, rx, ry, rgb, alpha) {
  for (const X of [x - w, x, x + w]) {
    if (X + rx < 0 || X - rx > w) continue;
    g.save();
    g.translate(X, y);
    g.scale(rx, ry);
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    f.addColorStop(0, `rgba(${rgb},${alpha})`);
    f.addColorStop(0.6, `rgba(${rgb},${alpha * 0.6})`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
}

// 2.2 m along the grating and 2 m across it, two cross beams
function grating(g, w, h) {
  const R = dice(311);
  g.fillStyle = '#14130f';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++)
    spot(
      g,
      w,
      R() * w,
      R() * h,
      25 + R() * 70,
      18 + R() * 45,
      ['92,82,62', '60,62,54', '112,98,72'][(R() * 3) | 0],
      0.3 + R() * 0.35,
    );
  for (let i = 0; i < 16; i++)
    spot(g, w, R() * w, h * (0.25 + R() * 0.5), 12 + R() * 40, 4 + R() * 9, '168,186,190', 0.35 + R() * 0.3);
  for (const x of [0.25, 0.75]) {
    g.fillStyle = '#5b2f25';
    g.fillRect(x * w - 20, 0, 40, h);
    g.fillStyle = '#7a4233';
    g.fillRect(x * w - 20, 0, 9, h);
  }
  const bars = (n, wide, dark, light) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = dark;
      g.fillRect((i * w) / n, 0, wide, h);
      g.fillStyle = light;
      g.fillRect((i * w) / n, 0, wide * 0.4, h);
    }
  };
  bars(50, 5, '#45423e', '#77726a');
  g.save();
  g.translate(w, 0);
  g.rotate(Math.PI / 2);
  bars(48, 6, '#3b3936', '#69645d');
  g.restore();
  for (let i = 0; i < 24; i++) spot(g, w, R() * w, R() * h, 20 + R() * 60, 10 + R() * 40, '104,62,40', 0.16);
}

// 6 m along the ground and 3 m across it
function worn(g, w, h) {
  const R = dice(733);
  g.fillStyle = '#b3a48a';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++)
    spot(
      g,
      w,
      R() * w,
      R() * h,
      30 + R() * 120,
      20 + R() * 60,
      ['206,190,158', '128,115,95', '150,138,118', '190,168,130'][(R() * 4) | 0],
      0.12 + R() * 0.2,
    );
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = R() < 0.5 ? 'rgba(80,70,55,.22)' : 'rgba(228,214,186,.24)';
    g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2);
  }
  // oil below the engines
  for (let i = 0; i < 15; i++)
    spot(g, w, R() * w, h * (0.2 + R() * 0.6), 6 + R() * 20, 5 + R() * 14, '38,34,30', 0.35 + R() * 0.35);
  for (let i = 0; i < 9; i++) {
    let x = w * (0.1 + R() * 0.7),
      y = R() * h,
      a = R() * 6.28;
    g.strokeStyle = 'rgba(70,60,48,.55)';
    g.lineWidth = 1 + R();
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 9; k++) {
      a += (R() - 0.5) * 1.1;
      x += Math.cos(a) * 15;
      y += Math.sin(a) * 15;
      g.lineTo(x, y);
    }
    g.stroke();
  }
}

// four wall panels side by side, from the foot below the ground to the top
function concrete(g, w, h) {
  const R = dice(997);
  g.fillStyle = '#918d84';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = `rgba(${R() < 0.5 ? '60,56,50' : '190,184,170'},${0.06 + R() * 0.1})`;
    g.fillRect((i * w) / 4, 0, w / 4, h);
  }
  for (let i = 0; i < 70; i++)
    spot(g, w, R() * w, R() * h, 20 + R() * 80, 15 + R() * 60, R() < 0.5 ? '112,106,96' : '172,166,152', 0.14 + R() * 0.16);
  // rain marks from the top, damp and earth at the foot
  for (let i = 0; i < 80; i++) {
    const x = R() * w,
      l = h * (0.1 + R() * 0.55),
      f = g.createLinearGradient(0, 0, 0, l);
    f.addColorStop(0, `rgba(42,40,35,${0.18 + R() * 0.3})`);
    f.addColorStop(1, 'rgba(42,40,35,0)');
    g.fillStyle = f;
    g.fillRect(x, 0, 2 + R() * 14, l);
  }
  const foot = g.createLinearGradient(0, h, 0, h * 0.55);
  foot.addColorStop(0, 'rgba(84,70,50,.75)');
  foot.addColorStop(1, 'rgba(84,76,58,0)');
  g.fillStyle = foot;
  g.fillRect(0, h * 0.55, w, h * 0.45);
  // each panel is made of upright boards, with a dark joint at its end
  for (let i = 0; i < 16; i++) {
    const joint = i % 4 === 0;
    g.fillStyle = joint ? 'rgba(34,32,28,.85)' : 'rgba(56,53,47,.35)';
    g.fillRect((i * w) / 16, 0, joint ? 6 : 2, h);
    g.fillStyle = 'rgba(205,200,186,.25)';
    g.fillRect((i * w) / 16 + (joint ? 6 : 2), 0, 2, h);
  }
}

export function walk(k) {
  const { L, u, n, P, ground, block, scene } = k,
    from = -1,
    to = L + 1,
    R = dice(4211);
  // four corners [s, o, height], their places in the picture and the brightness at each corner
  const put = (B, q, normal, uv, tone, color = '#ffffff') => {
    B.quad(...q.map(([s, o, h]) => [...P(s, o), h]), normal, color);
    B.u.splice(-8, 8, ...uv.flat());
    const c = B.c.length - 12;
    for (let i = 0; i < 12; i++) B.c[c + i] *= tone[(i / 3) | 0];
  };
  const UP = [0, 0, 1],
    steel = new Batch(),
    floor = new Batch(),
    wall = new Batch();
  const flat = (B, s, t, o, p, h, uv, tone, color) =>
    put(
      B,
      [
        [s, o, h],
        [t, o, h],
        [t, p, h],
        [s, p, h],
      ],
      UP,
      uv,
      tone,
      color,
    );

  // grating and the ground on both sides, in pieces of 2 m
  const N = Math.round((to - from) / 2),
    at = (i) => from + ((to - from) * i) / N,
    shade = (s, o) => 0.88 + 0.12 * Math.sin(s * 0.47 + o * 1.3) * Math.sin(s * 0.19 - o * 0.7 + 1);
  for (let i = 0; i < N; i++) {
    const [s, t] = [at(i), at(i + 1)],
      strip = (B, o, p, h, along, across) =>
        flat(
          B,
          s,
          t,
          o,
          p,
          h,
          [
            [s / along, (o - GRATE[0]) / across],
            [t / along, (o - GRATE[0]) / across],
            [t / along, (p - GRATE[0]) / across],
            [s / along, (p - GRATE[0]) / across],
          ],
          [shade(s, o), shade(t, o), shade(t, p), shade(s, p)],
        );
    strip(steel, ...GRATE, 0.05, 2.2, 2);
    strip(floor, 2.3, 3.75, 0.045, 6, 3);
    strip(floor, 3.75, GRATE[0], 0.045, 6, 3);
    strip(floor, GRATE[1], 8.75, 0.045, 6, 3);
    strip(floor, 8.75, 10.3, 0.045, 6, 3);
  }
  // a loose piece on the ground: rust strips and leaves
  const bit = (s, o, l, w, a, h, color) => {
    const [c, d] = [Math.cos(a), Math.sin(a)],
      p = (x, y) => [s + x * c - y * d, o + x * d + y * c, h];
    put(
      floor,
      [p(-l, -w), p(l, -w), p(l, w), p(-l, w)],
      UP,
      [
        [s, o],
        [s + 0.02, o],
        [s + 0.02, o + 0.02],
        [s, o + 0.02],
      ],
      [1, 1, 1, 1],
      color,
    );
  };
  for (let s = 3.4; s < L; s += 7 + R() * 5) for (const o of [5.95, 6.45]) bit(s, o, 0.16, 0.022, 0, 0.058, '#a8603c');
  for (let i = 0; i < 260; i++) {
    const o = R() < 0.6 ? 9.1 + R() * 1 : 2.4 + R() * 7.6;
    bit(
      from + 0.2 + R() * (to - from - 0.4),
      o,
      0.035 + R() * 0.03,
      0.014 + R() * 0.014,
      R() * 6.28,
      0.06,
      ['#a87842', '#8a5c30', '#c29a55', '#6f6a35'][(R() * 4) | 0],
    );
  }

  // two-wheelers. Row 0 looks at the building, row 1 at the campus wall
  const ends = [from + 0.5, ...GAPS.flatMap((g) => [g - 0.8, g + 0.8]), to - 0.5];
  [
    [4.1, Math.atan2(-n[1], -n[0]) + TILT],
    [8.3, Math.atan2(n[1], n[0]) - TILT],
  ].forEach(([o, face], row) => {
    for (let i = 0; i < ends.length; i += 2) {
      // the middle of the first and last one stands 0.35 m from the gap
      const a = ends[i] + (i ? 0.35 : 0),
        b = ends[i + 1] - (i + 2 < ends.length ? 0.35 : 0),
        { walls } = parkRow(scene, {
          from: P(a, o),
          to: P(b, o),
          gap: 0.62,
          face,
          h: 0.05,
          skip: 0.04,
          kinds: KINDS,
          seed: 610 + row * 10 + i,
        });
      INSIDE.push(...walls);
    }
  });

  // the wall: each panel is level, the next one stands higher or lower. Heights from the floor level of the building
  const M = Math.round((to - from) / WALL.step),
    [near, far] = [WALL.o - WALL.thick / 2, WALL.o + WALL.thick / 2];
  for (let i = 0; i < M; i++) {
    const s = from + ((to - from) * i) / M,
      t = from + ((to - from) * (i + 1)) / M,
      g = ground((s + t) / 2, WALL.o),
      low = Math.min(g, ground(s, WALL.o), ground(t, WALL.o)) - WALL.deep,
      top = g + WALL.high,
      tone = Array(4).fill(0.9 + R() * 0.14),
      j = (R() * 4) | 0,
      side = (a, b, o, p, normal, l, r) =>
        put(
          wall,
          [
            [a, o, low],
            [b, p, low],
            [b, p, top],
            [a, o, top],
          ],
          normal,
          [
            [l, 0],
            [r, 0],
            [r, 1],
            [l, 1],
          ],
          tone,
        );
    side(s, t, near, near, [-n[0], -n[1], 0], j / 4, (j + 1) / 4);
    side(s, t, far, far, [n[0], n[1], 0], j / 4, (j + 1) / 4);
    side(s, s, near, far, [-u[0], -u[1], 0], 0.1, 0.12);
    side(t, t, near, far, [u[0], u[1], 0], 0.1, 0.12);
    flat(
      wall,
      s,
      t,
      near,
      far,
      top,
      [
        [0.02, 0.5],
        [0.22, 0.5],
        [0.22, 0.52],
        [0.02, 0.52],
      ],
      tone,
    );
  }
  block(P(from, WALL.o), P(to, WALL.o));

  const add = (B, material, name, shadow) => {
    const m = B.mesh(material, shadow);
    m.name = name;
    scene.add(m);
    return m;
  };
  add(steel, picture(1024, 1024, grating), 'mech grating', false).userData.ground = true;
  add(floor, picture(1024, 512, worn), 'mech ground', false).userData.ground = true;
  add(wall, picture(1024, 512, concrete), 'mech wall', true); // campus.js puts it on the level of the building
}
