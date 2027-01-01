// The covered walk below the street side of the Admin and IT building.
// SEEN (Google Maps photo, Dec 2026, from the Gate 2 end): the walk lies under the building and is about 5 m wide. Towards the street round white columns with orange between the flutes, an orange ring,
//  scroll capitals and a blue-green foot. Brown plank ceiling with round lights. On the other side a white kerb, a cream rail, red pots with palms on a red-brown strip, a white wall with striped square
//  pillars on it. In the middle steps with steel rails between black stone blocks, a green mat in front. Floor: rows of grey and beige stone with rows of dark stone across the way.
//  Outside the columns cars stand with the nose to the walk.
// SEEN (Google Maps photo, Oct 2021, from the Gate 1 end): the same columns, the stone goes on to the parked cars.
// Measured in the photos: columns 1 m thick, 5 m apart. GUESS: 10 columns, number of pots and steps, what is behind the pillars.
import * as THREE from 'three';
import { Batch, GLASS } from '../build.js';
import { INSIDE } from '../campus.js';
import { rise } from '../land.js';

export const LOW = 3.85, // underside of the building, metres above its level
  DEEP = 7.5,
  TEAL = '#1f8089';
const A = [-78.4, -115.1],
  U = [0.7779, -0.6284],
  N = [-0.6284, -0.7779],
  L = 49.49,
  M = L / 2,
  RAIL = 5.7, // the kerb and the rail, metres behind the front
  WALL = 6.75, // the white wall behind the pots
  DOOR = 2.2, // half the width of the steps
  TOWER = [2.7, 4.1], // the stair tower takes this corner at the Gate 2 end
  STEP = 5,
  COLUMN = Array.from({ length: 10 }, (_, k) => M + (k - 4.5) * STEP),
  OR = '#f0982a',
  WH = '#f3f2ee',
  CREAM = '#eee6d2',
  STEEL = '#c3c9cc';
// where people walk: s = metres along the front from Gate 1, d = metres behind it
export const inPorch = (x, y) => {
  const X = x - A[0],
    Y = y - A[1],
    s = X * U[0] + Y * U[1],
    d = -(X * N[0] + Y * N[1]);
  return s > -0.1 && s < L + 0.1 && d > -0.1 && (d < RAIL - 0.05 || (Math.abs(s - M) < DOOR && d < DEEP - 0.3));
};

// 8 by 9 stones of 0.6 m: one dark row, two light, two dark, four light
function stones() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d'),
    W = 128,
    H = 1024 / 9;
  let z = 77;
  const r = () => (z = (z * 16807) % 2147483647) / 2147483647,
    light = ['#8d8e89', '#93918a', '#979080', '#888b89', '#8f8c82'],
    dark = ['#4b4c4e', '#454648', '#505153'];
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 8; i++) {
      const d = j === 0 || j === 3 || j === 4,
        x = i * W,
        y = j * H;
      g.fillStyle = (d ? dark : light)[Math.floor(r() * (d ? 3 : 5))];
      g.fillRect(x, y, W, H);
      for (let k = 0; k < 260; k++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)';
        g.fillRect(x + r() * W, y + r() * H, 2 + r() * 3, 2 + r() * 2);
      }
      // the dark stones have fine grooves at a slant
      if (d) {
        g.save();
        g.beginPath();
        g.rect(x, y, W, H);
        g.clip();
        g.strokeStyle = 'rgba(190,195,200,.22)';
        g.lineWidth = 1.5;
        for (let k = -4; k < 8; k++) {
          g.beginPath();
          g.moveTo(x + k * 24, y);
          g.lineTo(x + k * 24 + H, y + H);
          g.stroke();
        }
        g.restore();
      }
      g.strokeStyle = 'rgba(46,45,42,.75)';
      g.lineWidth = 2.5;
      g.strokeRect(x, y, W, H);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// a round column with a scroll capital. c = its place, z = the ground there, all heights above the level of the building
function column(B, c, z) {
  const ring = (a, r, h) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, h],
    turn = (h, k, r, q, color, seg = 20) => B.cyl(...c, h, r, k - h, color, seg, q, false);
  turn(z - 0.1, z + 0.13, 0.64, 0.64, TEAL);
  let [h0, r0] = [0.13, 0.6];
  for (const [h, r] of [
    [0.18, 0.64],
    [0.25, 0.63],
    [0.29, 0.56],
    [0.33, 0.55],
    [0.38, 0.57],
    [0.42, 0.51],
  ]) {
    turn(z + h0, z + h, r0, r, WH);
    [h0, r0] = [h, r];
  }
  const TOP = 3.24,
    FL = 16,
    low = z + 0.64,
    high = TOP - 0.09;
  turn(z + 0.42, TOP, 0.465, 0.465, OR, 16);
  for (let i = 0; i < FL; i++) {
    const m = (i / FL) * 6.2832,
      w = 0.15,
      // the flutes stand out and are round at both ends
      cut = [
        [-w, 0.462],
        [-w * 0.55, 0.497],
        [w * 0.55, 0.497],
        [w, 0.462],
      ].map(([a, r]) => [m + a, r]);
    for (let k = 0; k < 3; k++) {
      const [[a, p], [b, q]] = [cut[k], cut[k + 1]],
        t = (a + b) / 2 + (k - 1) * 0.35;
      B.quad(ring(a, p, low), ring(b, q, low), ring(b, q, high), ring(a, p, high), [Math.cos(t), Math.sin(t), 0], WH);
    }
    for (const [h, e] of [
      [low, -0.07],
      [high, 0.07],
    ])
      B.quad(
        ring(m - w, 0.47, h),
        ring(m + w, 0.47, h),
        ring(m + w * 0.5, 0.48, h + e),
        ring(m - w * 0.5, 0.48, h + e),
        [Math.cos(m), Math.sin(m), 0],
        WH,
      );
  }
  turn(TOP, TOP + 0.07, 0.49, 0.53, WH);
  turn(TOP + 0.07, TOP + 0.2, 0.53, 0.6, WH);
  B.box(...c, TOP + 0.14, U, 1.02, 1.02, 0.2, WH, true);
  B.box(...c, TOP + 0.34, U, 1.3, 1.3, 0.09, WH, true);
  B.box(...c, TOP + 0.43, U, 1.42, 1.42, LOW - TOP - 0.43, WH, true);
  // a scroll at each corner
  for (const [e, f] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const d = [(U[0] * e + N[0] * f) * 0.7071, (U[1] * e + N[1] * f) * 0.7071],
      t = [-d[1], d[0]],
      R = 0.21,
      at = (a, r, o) => {
        const k = 0.66 + Math.cos(a) * r;
        return [c[0] + d[0] * k + t[0] * o, c[1] + d[1] * k + t[1] * o, TOP + 0.15 + Math.sin(a) * r];
      },
      S = 10;
    for (let i = 0; i < S; i++) {
      const [a, b] = [(i / S) * 6.2832, ((i + 1) / S) * 6.2832],
        m = (a + b) / 2;
      B.quad(
        at(a, R, -0.13),
        at(b, R, -0.13),
        at(b, R, 0.13),
        at(a, R, 0.13),
        [d[0] * Math.cos(m), d[1] * Math.cos(m), Math.sin(m)],
        WH,
      );
      for (const o of [-0.13, 0.13])
        for (const [p, q, color] of [
          [R, 0.135, WH],
          [0.135, 0.1, '#aeaba0'],
          [0.1, 0, WH],
        ])
          B.quad(at(a, p, o), at(b, p, o), at(b, q, o), at(a, q, o), [t[0] * Math.sign(o), t[1] * Math.sign(o), 0], color);
    }
  }
}

export function porch(kit) {
  const { B, G, scene, mats, b } = kit,
    P = (s, d) => [A[0] + U[0] * s - N[0] * d, A[1] + U[1] * s - N[1] * d],
    foot = (s, d) => rise(...P(s, d)) - b.y,
    OUT = [N[0], N[1], 0],
    // F follows the ground, B stands on the level of the building
    F = new Batch(),
    box = (T, s, t, d, e, h, k, c, under = true) =>
      T.box(...P((s + t) / 2, (d + e) / 2), h, U, t - s, Math.abs(e - d), k - h, c, under),
    face = (s, t, d, h, k, c) => B.quad([...P(s, d), h], [...P(t, d), h], [...P(t, d), k], [...P(s, d), k], OUT, c);

  // ---- ceiling: planks along the walk, cut at different places
  const PLANK = ['#8d5a42', '#85533c', '#895740', '#815039'],
    rows = 18,
    wide = DEEP / rows;
  for (let k = 0; k < rows; k++)
    for (let s = -((k * 1.7) % 4), i = 0; s < L; s += 4, i++) {
      const [p, q] = [Math.max(0, s), Math.min(L, s + 4)];
      if (q > p)
        B.quad(
          [...P(p, k * wide), LOW],
          [...P(q, k * wide), LOW],
          [...P(q, (k + 1) * wide), LOW],
          [...P(p, (k + 1) * wide), LOW],
          [0, 0, -1],
          PLANK[(k * 5 + i * 3) % 4],
        );
    }
  for (let s = M - 20; s < L; s += STEP)
    for (const d of [2.1, 4.9]) {
      const c = P(s, d);
      for (const [r, h, color] of [
        [0.2, LOW - 0.02, '#d9d6cf'],
        [0.16, LOW - 0.03, '#ffffff'],
      ])
        B.flat(
          Array.from({ length: 10 }, (_, i) => [c[0] + Math.cos(i * 0.6283) * r, c[1] + Math.sin(i * 0.6283) * r]),
          h,
          color,
          [],
          true,
        );
    }

  // ---- columns towards the street
  for (const s of COLUMN) {
    const c = P(s, 0.72);
    column(B, c, foot(s, 0.72));
    INSIDE.push([P(s - 0.25, 0.72), P(s + 0.25, 0.72)]);
  }

  // ---- back wall with dark glass, striped square pillars on the white wall in front of it
  face(0, L, DEEP, -0.6, LOW, '#dcd8cc');
  for (const s of [...COLUMN, M - 27.5 + STEP / 2, M + 25 - STEP / 2].filter(
    (s) => s > 1 && s < L - TOWER[0] - 0.6 && Math.abs(s - M) > DOOR + 0.4,
  )) {
    const [h, d] = [foot(s, WALL) + 0.9, WALL + 0.05],
      w = 0.48;
    box(B, s - w, s + w, d, DEEP, h, LOW, WH, false);
    for (let i = 0; i < 6; i++) {
      const a = s - w + 0.05 + i * 0.16;
      B.quad(
        [...P(a, d - 0.012), h],
        [...P(a + 0.07, d - 0.012), h],
        [...P(a + 0.07, d - 0.012), LOW],
        [...P(a, d - 0.012), LOW],
        OUT,
        OR,
      );
      if (i < 4)
        for (const e of [-1, 1]) {
          const q = (v) => P(s + e * (w + 0.012), v);
          B.quad(
            [...q(d + 0.06 + i * 0.17), h],
            [...q(d + 0.13 + i * 0.17), h],
            [...q(d + 0.13 + i * 0.17), LOW],
            [...q(d + 0.06 + i * 0.17), LOW],
            [U[0] * e, U[1] * e, 0],
            OR,
          );
        }
    }
  }
  G.kind = GLASS.curtain;
  for (const [s, t] of [
    [1.2, M - DOOR - 0.6],
    [M + DOOR + 0.6, L - TOWER[0] - 0.3],
  ])
    G.quad(
      [...P(s, DEEP - 0.05), 1.7],
      [...P(t, DEEP - 0.05), 1.7],
      [...P(t, DEEP - 0.05), 3.5],
      [...P(s, DEEP - 0.05), 3.5],
      OUT,
      '#5b6468',
    );
  G.kind = 0;

  // ---- kerb, rail, the strip with the pots (the pots are in details.js) and the white wall, on both sides of the steps
  for (const [s, t] of [
    [0.9, M - DOOR],
    [M + DOOR, L - TOWER[0]],
  ]) {
    const n = Math.round((t - s) / 2.3);
    for (let k = 0; k < n; k++) {
      const [p, q] = [s + ((t - s) * k) / n, s + ((t - s) * (k + 1)) / n];
      box(F, p, q, RAIL - 0.1, RAIL + 0.08, 0, 0.2, '#f1f0eb', false);
      box(F, p, q, RAIL + 0.08, WALL, 0, 0.1, '#7e4536', false);
      box(F, p, q, WALL, WALL + 0.16, 0, 0.95, '#f1f0eb', false);
      box(F, p, p + 0.06, RAIL - 0.03, RAIL + 0.03, 0.2, 1.08, CREAM, false);
      for (const h of [0.42, 0.72, 1.02]) box(F, p, q, RAIL - 0.025, RAIL + 0.025, h, h + 0.055, CREAM);
    }
    box(F, t - 0.06, t, RAIL - 0.03, RAIL + 0.03, 0.2, 1.08, CREAM, false);
    INSIDE.push([P(s, RAIL), P(t, RAIL)]);
  }
  box(F, 0.75, 0.9, RAIL - 0.1, DEEP, 0, 0.95, '#f1f0eb', false);

  // ---- steps to the door: dark stone, steel rails, black stone blocks at both sides, a green mat
  for (let k = 0; k < 4; k++)
    box(F, M - DOOR, M + DOOR, RAIL - 0.2 + k * 0.3, DEEP, k * 0.15, (k + 1) * 0.15, k % 2 ? '#77736b' : '#858078', false);
  box(F, M - 1, M + 1, RAIL - 1.5, RAIL - 0.35, 0.06, 0.085, '#2d6a49', false);
  for (const e of [-1, 1]) {
    const s = M + e * (DOOR - 0.12),
      o = M + e * (DOOR + 0.42);
    box(F, o - 0.42, o + 0.42, RAIL - 0.35, WALL + 0.2, 0, 0.9, '#1f2124', false);
    box(F, o - 0.45, o + 0.45, RAIL - 0.38, WALL + 0.23, 0.9, 0.95, '#2b2e32', true);
    for (const [d, h] of [
      [RAIL - 0.15, 0.15],
      [RAIL + 0.35, 0.45],
      [RAIL + 0.75, 0.6],
      [DEEP - 0.5, 0.6],
    ])
      F.cyl(...P(s, d), h, 0.022, 0.92, STEEL, 6);
    for (const h of [0.5, 0.9])
      for (const [p, q, x, y] of [
        [RAIL - 0.15, RAIL + 0.75, 0.15, 0.6],
        [RAIL + 0.75, DEEP - 0.5, 0.6, 0.6],
      ])
        for (const k of [-1, 1]) {
          const w = s + k * 0.02;
          F.quad(
            [...P(w, p), x + h - 0.02],
            [...P(w, q), y + h - 0.02],
            [...P(w, q), y + h + 0.025],
            [...P(w, p), x + h + 0.025],
            [U[0] * k, U[1] * k, 0],
            STEEL,
          );
        }
    INSIDE.push([P(s, RAIL), P(s, DEEP - 0.3)]);
  }
  INSIDE.push([P(M - DOOR, DEEP - 0.3), P(M + DOOR, DEEP - 0.3)]);

  // ---- stone floor from the kerb to the street wall
  const D = new Batch(),
    street = (s) => 6.88 - 0.0439 * s;
  for (let s = 1; s < L - 0.1; s += 1.8) {
    const t = Math.min(L, s + 1.8),
      back = s > L - TOWER[0] ? TOWER[1] : RAIL - 0.1,
      line = (v) => [back, back / 2, 0, -street(v) / 2, -street(v)];
    for (let k = 0; k < 4; k++) {
      const [p, q] = [line(s), line(t)];
      D.quad(
        [...P(s, p[k]), 0.062],
        [...P(t, q[k]), 0.062],
        [...P(t, q[k + 1]), 0.062],
        [...P(s, p[k + 1]), 0.062],
        [0, 0, 1],
        '#ffffff',
      );
      D.u.splice(-8, 8, p[k] / 4.8, s / 5.4, q[k] / 4.8, t / 5.4, q[k + 1] / 4.8, t / 5.4, p[k + 1] / 4.8, s / 5.4);
    }
  }
  const floor = D.mesh(
      new THREE.MeshStandardMaterial({
        map: stones(),
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      false,
    ),
    low = F.mesh(mats.paint);
  floor.name = 'stone floor at the IT building';
  low.name = 'rail and steps at the IT building';
  for (const m of [floor, low]) {
    m.userData.ground = true;
    scene.add(m);
  }

  // ---- what stops the walker: the rest of the building, which is open only here, and the stair tower
  const [g0, g1, g2] = [0, 1, 2].map(kit.edge),
    [x, y] = TOWER;
  INSIDE.push(
    [g0.P(0), g0.P(g0.L - DEEP)],
    [P(0, DEEP), P(0.8, DEEP)],
    [P(0.8, DEEP), P(0.8, RAIL)],
    [g1.P(0), g1.P(g1.L)],
    [P(L - x, RAIL), P(L - x, y)],
    [P(L - x, y), P(L + 1.55, y)],
    [P(L + 1.55, y), P(L + 1.55, 9.7)],
    [P(L + 1.55, 9.7), P(L, 9.7)],
    [P(L, 9.7), g2.P(g2.L)],
  );
}
