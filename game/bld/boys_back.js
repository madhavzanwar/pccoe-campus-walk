// Back of the boys hostel, towards the sports ground: open car park on the low ground, above it the canteen, above that a balcony.
// SEEN (a contributor who knows the place, 31 December 2026): the front is level with Gate 4. The car park, the canteen and the balcony are at the back, one above the other.
// SEEN (kW0kp5IjEVk 1:41, 3xq8RUIQMhA 4:02): an open lower floor with parking below a gallery with a rail.
// GUESS: all sizes and colours, the number of posts, windows, tables and vehicles.
import * as THREE from 'three';
import { INSIDE } from '../campus.js';
import { Batch } from '../build.js';
import { rise } from '../land.js';
import { KIND, material, parkRow, parkedWalls } from '../vehicles.js';

const W = '#f4f4f0',
  BROWN = '#ae9f93',
  POST = '#83746a',
  RAIL = '#9aa3a8',
  OUT = 4, // how far the canteen and the balcony stand out from the wall of the hostel
  BACK = -5, // back wall of the canteen
  SLAB = -0.32, // underside of the canteen floor
  FLOOR = 0.12,
  TOP = 2.72; // underside of the balcony

export function back({ b, B, G, add, scene }, e) {
  const { L, u, n, P } = e,
    out = [...n, 0],
    into = [-n[0], -n[1], 0],
    at = (s, o, h) => [...P(s, o), h],
    box = (s, o, h, l, d, k, c, K = B) => K.box(...P(s, o), h, u, l, d, k, c, true),
    // a level face from s to t and from o to q, seen from above (1) or from below (-1)
    level = (s, t, o, q, h, up, c, K = B) => K.quad(at(s, o, h), at(t, o, h), at(t, q, h), at(s, q, h), [0, 0, up], c),
    wall = (s, t, o, h, k, dir, c, K = B) => K.quad(at(s, o, h), at(t, o, h), at(t, o, k), at(s, o, k), dir, c),
    low = rise(...P(L / 2, 1.5)),
    g = low - b.y;
  // the car park goes as far in as the ground stays low
  let deep = 4.5;
  while (deep < 12.6 && rise(...P(L / 2, -deep - 0.3)) < low + 0.1) deep += 0.3;

  // ---- car park
  level(0.2, L - 0.2, -deep, OUT, g + 0.045, 1, '#77736a');
  level(0, L, -deep, OUT, SLAB, -1, '#8f8a7e');
  wall(0.2, L - 0.2, -deep, g - 0.1, SLAB, out, '#b9b2a0');
  for (const [s, k] of [
    [0.2, 1],
    [L - 0.2, -1],
  ])
    B.quad(at(s, -deep, g - 0.1), at(s, 0, g - 0.1), at(s, 0, SLAB), at(s, -deep, SLAB), [u[0] * k, u[1] * k, 0], '#b9b2a0');
  INSIDE.push([P(0.2, 0), P(0.2, -deep)], [P(0.2, -deep), P(L - 0.2, -deep)], [P(L - 0.2, -deep), P(L - 0.2, 0)]);
  const N = 11,
    step = (L - 0.8) / N,
    rows = [OUT - 0.45, -0.45, -6.2].filter((o) => o - 1 > -deep);
  for (const o of rows)
    for (let k = 0; k <= N; k++) {
      const s = 0.4 + k * step;
      box(s, o, g - 0.15, 0.5, 0.5, SLAB - g + 0.2, o > 0 ? POST : '#cfc9b8');
      INSIDE.push([P(s - 0.2, o), P(s + 0.2, o)]);
    }
  // beam over the open front
  box(L / 2, OUT - 0.2, SLAB - 0.3, L, 0.4, 0.4, BROWN);

  // ---- canteen: wide windows between narrow frames, one can look in
  box(L / 2, OUT / 2, SLAB, L, OUT, FLOOR - SLAB, BROWN);
  level(0, L, BACK, 0, FLOOR, 1, '#c9c4b6');
  level(0, L, 0, OUT - 0.2, FLOOR + 0.005, 1, '#c9c4b6');
  box(L / 2, OUT - 0.12, FLOOR, L, 0.24, 0.62, W);
  box(L / 2, OUT - 0.12, 2.45, L, 0.24, TOP - 2.45, W);
  const M = N * 3;
  for (let k = 0; k <= M; k++)
    box(0.12 + (k * (L - 0.24)) / M, OUT - 0.12, 0.74, k % 3 ? 0.07 : 0.24, k % 3 ? 0.1 : 0.26, 1.71, k % 3 ? '#e4e7e8' : W);
  for (const s of [0.12, L - 0.12]) B.box(...P(s, OUT / 2 - 0.1), FLOOR, n, OUT - 0.2, 0.24, TOP - FLOOR, W, true);
  for (let k = 0; k <= 12; k++) box(0.5 + (k * (L - 1)) / 12, -0.45, FLOOR, 0.6, 0.6, TOP - FLOOR, W);
  // walls, ceiling and tubes give their own light, so the room is bright by day and by night
  const lit = new Batch();
  wall(0, L, BACK, FLOOR, TOP, out, '#cbbb95', lit);
  level(0, L, BACK, OUT - 0.2, TOP, -1, '#b9b3a4', lit);
  for (const [s, k] of [
    [0.02, 1],
    [L - 0.02, -1],
  ])
    lit.quad(at(s, BACK, FLOOR), at(s, 0, FLOOR), at(s, 0, TOP), at(s, BACK, TOP), [u[0] * k, u[1] * k, 0], '#c2b38f');
  for (let k = 0; k < N; k++) for (const o of [1.6, -2.6]) box(0.4 + (k + 0.5) * step, o, TOP - 0.07, 1.4, 0.12, 0.06, '#fffdf4', lit);
  const light = lit.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }), false);
  light.receiveShadow = false;
  light.name = 'boys canteen light';
  add(light);
  // tables with a bench on each side
  for (let k = 0; k < N; k++)
    for (const o of [1.7, -2.6]) {
      const s = 0.4 + (k + 0.5) * step;
      box(s, o, FLOOR + 0.7, 2.6, 0.75, 0.05, '#c3c9cc');
      for (const q of [-0.9, 0.9]) box(s + q, o, FLOOR, 0.08, 0.5, 0.7, '#6f777c');
      for (const q of [-0.72, 0.72]) box(s, o + q, FLOOR + 0.4, 2.4, 0.3, 0.05, '#9a6238');
    }
  const pane = new Batch();
  wall(0.2, L - 0.2, OUT - 0.1, 0.74, 2.45, out, '#dbe6ea', pane);
  const glass = pane.mesh(
    new THREE.MeshStandardMaterial({ color: '#cfe0e6', transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0, depthWrite: false }),
    false,
  );
  glass.name = 'boys canteen glass';
  add(glass);

  // ---- balcony on the roof of the canteen, with a rail and round tables
  box(L / 2, OUT / 2 + 0.05, TOP, L, OUT + 0.1, 0.33, BROWN);
  for (const h of [0.45, 0.75, 1.05]) box(L / 2, OUT - 0.1, 3.05 + h, L - 0.1, 0.05, 0.05, RAIL);
  for (const s of [0.1, L - 0.1])
    for (const h of [0.45, 0.75, 1.05]) B.box(...P(s, OUT / 2), 3.05 + h, n, OUT - 0.2, 0.05, 0.05, RAIL, true);
  for (let k = 0; k <= 38; k++) box(0.1 + (k * (L - 0.2)) / 38, OUT - 0.1, 3.05, 0.06, 0.06, 1.08, RAIL);
  for (let k = 0; k < 7; k++) {
    const q = P(5 + (k * (L - 10)) / 6, 2.2);
    B.cyl(...q, 3.05, 0.05, 0.72, '#777777', 6);
    B.cyl(...q, 3.77, 0.55, 0.05, '#efefec', 12);
  }

  // ---- vehicles in the car park. Two-wheelers under the canteen (more of them: SCOOTS in details.js), cars further in
  const up = (s, o) => low - rise(...P(s, o)) + 0.05;
  for (const [s, t, o, seed] of [
    [2, 14.5, -2.9, 71],
    [17.5, 30.5, -2.9, 72],
    [36, 50, -2.9, 73],
    [38, 54, -deep + 1.5, 74],
  ])
    if (-o + 1 < deep) INSIDE.push(...parkRow(scene, { from: P(s, o), to: P(t, o), gap: 0.85, skip: 0.15, seed, h: up((s + t) / 2, o) }).walls);
  if (deep > 9) {
    const cars = ['#e9e9e6', '#8f9396', '#6b1a18', '#d8dad8', '#a9adb0'],
      shape = KIND.hatch(2).done(),
      m = new THREE.InstancedMesh(shape, material(), cars.length),
      d = new THREE.Object3D(),
      iv = new Float32Array(cars.length * 4);
    cars.forEach((c, i) => {
      const s = 0.4 + step * (1.5 + i),
        o = -deep + 2.6,
        q = P(s, o);
      d.position.set(q[0], up(s, o) - 0.02, -q[1]);
      d.rotation.set(0, Math.atan2(n[1], n[0]), 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, new THREE.Color(c));
      iv.set([(i * 3) % 8, 0.25 + 0.05 * (i % 4), i * 1.1, 0], i * 4);
      INSIDE.push(...parkedWalls({ kind: 'hatch', x: q[0], y: q[1], a: d.rotation.y }));
    });
    shape.setAttribute('iv', new THREE.InstancedBufferAttribute(iv, 4));
    m.castShadow = m.receiveShadow = true;
    m.name = 'cars below boys hostel';
    m.userData.ground = true;
    m.computeBoundingSphere();
    scene.add(m);
  }
}
