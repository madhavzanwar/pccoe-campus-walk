// Below the Architecture college: the car park on the level of the driveway, half under the ground, and the walls of the canteen above it.
// SEEN in a photo of May 2024 from above the main road: cream wall and a dark row of windows below the blue beam, open gap below them with two-wheelers in it,
// orange and blue posts down to the driveway, dark drain line, low cream wall with plants towards the main road, cars parked along that wall.
// SEEN (Google Maps photos sent by the owner, January 2027): higher car park and a lower driveway, blue beam right above the windows, walls 4 to 6 with an open storey behind a steel rail and pale posts below,
// a drain pipe beside the orange strip of wall 5, and a narrow covered channel between low pale walls, from the junction along the driveway behind the hedge and the trees.
// GUESS: how deep the car park goes, its posts and lamps. The shape of the ground is dip(), eastOf() and kerbOf() in land.js.
import * as THREE from 'three';
import { GLASS } from '../build.js';
import { DRIVE_END, eastOf, kerbOf, rise } from '../land.js';
import { KIND, material, parkRow, parkedWalls } from '../vehicles.js';

const CREAM = '#ecdfb8',
  DARK = '#55534e',
  FLOOR = '#77736a',
  WALL = '#b9b2a0',
  SIDES = [2, 3, 4, 5, 6, 7, 8],
  CHANNEL = -49.6, // where the channel begins
  OPEN = [4, 5, 6],
  SLAB = -0.12; // underside of the canteen floor
// lower and upper edge of the windows, above the floor of the canteen
const SILL = 1.5,
  HEAD = 2.75;
// the back of the car park, x for each y
const back = (y) => 11.7 + (y + 42.2) * 0.1786;
// colour of all posts of a wall, where they are not blue and orange in turn (used by deck() in campus.js too)
export const POST = { 4: '#e9dfc6', 5: '#e9dfc6', 6: '#e9dfc6' };
// people can walk neither from the canteen into the driveway nor over the low wall: lines on the map
export const BLOCKS = [];

export function below({ b, B, G, scene, edge }) {
  const ground = (x, y) => rise(x, y) - b.y,
    // level of the car park beside the wall at y
    deep = (y) => ground(eastOf(y) + 0.75, y);
  for (const i of SIDES) {
    const { a, b: e, L, u, n, P } = edge(i),
      box = (s, t, o, d, h, k, c) => B.box(...P((s + t) / 2, o), h, u, t - s, d, k - h, c, true);
    // wall and windows of the canteen
    const open = OPEN.includes(i),
      sill = open ? 1.05 : SILL;
    box(0, L, 0.02, 0.24, SLAB, sill - 0.08, CREAM);
    box(0, L, 0.06, 0.36, SLAB, SLAB + 0.08, '#d8cba6');
    box(0, L, 0.05, 0.34, sill - 0.08, sill, '#d8cba6');
    const pane = (B, o, c) =>
      B.quad([...P(0.3, o), sill], [...P(L - 0.3, o), sill], [...P(L - 0.3, o), HEAD], [...P(0.3, o), HEAD], [...n, 0], c);
    if (open) {
      // dark storey, a rail of two steel tubes, pale posts from the driveway to the band
      pane(B, 0.03, '#24282a');
      for (const h of [sill + 0.2, sill + 0.46]) box(0.1, L - 0.1, 0.16, 0.05, h, h + 0.05, '#8f979b');
      const m = Math.max(2, Math.round(L / 1.6));
      for (let k = 0; k <= m; k++) box((L * k) / m - 0.03, (L * k) / m + 0.03, 0.16, 0.05, sill, sill + 0.5, '#8f979b');
      for (const s of i === 5 ? [1.35, 3.1, L - 2.1] : [L * 0.33, L * 0.68]) {
        const z = Math.min(deep(P(s)[1]), ground(...P(s, 1))) - 0.15;
        box(s - 0.2, s + 0.2, 0, 0.42, z, SLAB + 0.02, '#e9dfc6');
        box(s - 0.17, s + 0.17, 0.06, 0.28, sill, HEAD, CREAM);
      }
      if (i === 5) {
        const z = deep(P(5.25)[1]) - 0.15;
        box(4.85, 5.65, 0.2, 0.5, z, 3.9, '#f39a26');
        box(5.78, 5.9, 0.16, 0.12, z, 24.2, '#e3d8bb');
      }
    } else {
      G.kind = GLASS.slide;
      pane(G, 0.06, '#4a4d4e');
      G.kind = 0;
      for (let k = 0, m = Math.max(2, Math.round(L / 1.25)); k <= m; k++)
        box((L * k) / m - 0.035, (L * k) / m + 0.035, 0.1, 0.09, sill, HEAD, '#3f4243');
    }
    // posts down to the driveway: the same places and colours as in deck() of campus.js, which counts them along b.p
    const count = (w) => {
        const [c, d] = [b.p[w], b.p[(w + 1) % b.p.length]];
        return Math.max(1, Math.round(Math.hypot(d[0] - c[0], d[1] - c[1]) / 5.6));
      },
      m = count(i),
      before = Array.from({ length: i }, (_, w) => count(w)).reduce((v, w) => v + w, 0),
      [c, d] = [b.p[i], b.p[(i + 1) % b.p.length]];
    for (let k = 0; k < m; k++) {
      const x = c[0] + ((d[0] - c[0]) * k) / m,
        y = c[1] + ((d[1] - c[1]) * k) / m,
        z = Math.min(deep(y), ground(x + n[0], y + n[1])) - 0.15;
      B.box(x, y, z, u, 0.62, 0.62, 0.3 - z, POST[i] || ((before + k) % 2 ? '#3f7dbd' : '#f39a26'));
    }
    // drain line at the foot
    const parts = Math.max(1, Math.round(L / 2));
    for (let k = 0; k < parts; k++) {
      const p = P((L * k) / parts, 0.62),
        q = P((L * (k + 1)) / parts, 0.62),
        r = P((L * (k + 1)) / parts, 0.98),
        s = P((L * k) / parts, 0.98),
        at = ([x, y]) => [x, y, Math.min(ground(x, y), deep(y) + 0.06) + 0.045];
      B.quad(at(s), at(r), at(q), at(p), [0, 0, 1], DARK);
    }
    BLOCKS.push([a, e]);
  }
  // the front near the corner is closed too: cream wall and windows between the orange posts, below the words
  {
    const { a, u, n, P, L } = edge(9),
      corner = Math.hypot(a[0] - b.p[9][0], a[1] - b.p[9][1]) < 0.1,
      [from, to] = corner ? [0.3, (L * 3) / 7] : [(L * 4) / 7, L - 0.3],
      box = (s, e, o, d, h, k, c) => B.box(...P((s + e) / 2, o), h, u, e - s, d, k - h, c, true);
    box(from, to, 0.02, 0.24, 0, SILL, CREAM);
    G.kind = GLASS.slide;
    G.quad(
      [...P(from, 0.06), SILL],
      [...P(to, 0.06), SILL],
      [...P(to, 0.06), HEAD],
      [...P(from, 0.06), HEAD],
      [...n, 0],
      '#4a4d4e',
    );
    G.kind = 0;
    for (let k = 0; k <= 13; k++) {
      const s = from + ((to - from) * k) / 13;
      box(s - 0.03, s + 0.03, 0.1, 0.09, SILL, HEAD, '#3f4243');
    }
    BLOCKS.push([P(from), P(to)]);
  }
  // floor, ceiling and walls of the car park
  const ys = [];
  for (let y = -50; y < DRIVE_END; y += 1.5) ys.push(y);
  ys.push(DRIVE_END - 0.05);
  // the inner end: along the front wall in the south, along the long west wall in the north
  const inner = (y) => Math.max(back(y), y < -42.2 ? 20.9 - (y + 50) * 1.18 : -100, y > 9.3 ? 20.9 + (y - 9.3) * 0.858 : -100);
  for (let k = 0; k < ys.length - 1; k++) {
    const [y, t] = [ys[k], ys[k + 1]],
      [i, j] = [inner(y), inner(t)],
      [o, p] = [eastOf(y) + 0.5, eastOf(t) + 0.5],
      [g, h] = [deep(y), deep(t)];
    B.quad([i, y, g], [o, y, g], [p, t, h], [j, t, h], [0, 0, 1], FLOOR);
    B.quad([j, t, SLAB], [p - 0.5, t, SLAB], [o - 0.5, y, SLAB], [i, y, SLAB], [0, 0, -1], '#8f8a7e');
    const l = Math.hypot(j - i, t - y);
    B.quad([i, y, g], [j, t, h], [j, t, SLAB], [i, y, SLAB], [(t - y) / l, (i - j) / l, 0], WALL);
  }
  {
    const y = DRIVE_END - 0.05,
      [i, o, g] = [inner(y), eastOf(y), deep(y)];
    B.quad([i, y, g], [o, y, g], [o, y, SLAB], [i, y, SLAB], [0, -1, 0], WALL);
    // the wall across the end of the driveway, from the college to the low wall at the road
    const e = kerbOf(y),
      top = ground(o + 3, y + 0.6) + 0.5;
    B.box((o + e) / 2, y + 0.12, g - 0.2, [1, 0], e - o + 0.3, 0.45, top - g + 0.2, CREAM);
    B.box((o + e) / 2, y + 0.12, top, [1, 0], e - o + 0.4, 0.57, 0.07, '#cfc6ae');
    BLOCKS.push([
      [o, y + 0.12],
      [e, y + 0.12],
    ]);
  }
  for (let y = -40; y < 12; y += 6.2)
    for (let x = inner(y) + 4.4; x < eastOf(y) - 3; x += 5.4) {
      const g = deep(y);
      B.box(x, y, g, [0.98, 0.17], 0.5, 0.5, SLAB - g, '#cfc9b8');
      B.box(x, y, g, [0.98, 0.17], 0.53, 0.53, 0.8, '#3f7dbd');
    }
  // two-wheelers in the car park: they stand on its floor, the ground of the map above them is the canteen
  for (let y = -44, s = 40; y < 9; y += 5.6, s++) {
    const x = Math.min(eastOf(y - 0.5), eastOf(y + 1.8), eastOf(y + 4)) - 1.9;
    if (x - inner(y) < 3) continue;
    parkRow(scene, {
      from: [x, y],
      to: [x - 0.3, y + 3.6],
      face: s % 3 ? 0.1 : 3.2,
      skip: 0.15,
      seed: s,
      h: deep(y + 1.8) + b.y - rise(x, y + 1.8) + 0.02,
    });
  }
  // the covered channel: low walls on both sides, a dark cover between them with concrete beams across and a pipe along it. Behind it the bed with the hedge and the trees (trees.js)
  for (let y = CHANNEL; y < DRIVE_END - 1; y += 2) {
    const t = y + 2,
      u = [0.1772, 0.9842],
      top = Math.max(ground(kerbOf(y) + 0.6, y), ground(kerbOf(t) + 0.6, t)) + 0.42,
      low = Math.min(ground(kerbOf(y) - 0.9, y), ground(kerbOf(t) - 0.9, t)) - 0.2,
      x = (kerbOf(y) + kerbOf(t)) / 2 - 0.14;
    B.box(x, y + 1, low, u, 2.04, 0.5, top - low, CREAM);
    B.box(x, y + 1, top, u, 2.04, 0.62, 0.07, '#ddd4bd');
    const far = x + 1.16,
      cover = top - 0.3;
    B.box(far, y + 1, top - 0.75, u, 2.04, 0.16, 0.75, CREAM);
    B.box(far, y + 1, top, u, 2.04, 0.22, 0.05, '#ddd4bd');
    B.box(x + 0.66, y + 1, cover - 0.1, u, 2.04, 0.84, 0.1, '#33332f');
    for (const o of [-0.2, 0.2]) B.box(x + 0.66 + o, y + 1, cover, u, 2.04, 0.03, 0.02, '#4a4943');
    B.box(x + 0.62, y + 1, cover + 0.02, u, 2.04, 0.06, 0.06, '#9a978c');
    if (y > CHANNEL) B.box(x + 0.5, y, cover, [u[1], -u[0]], 1.04, 0.14, 0.24, '#d6cdb6');
  }
  {
    // the end of the channel at the junction
    const x = kerbOf(CHANNEL) + 0.44,
      top = ground(x + 0.6, CHANNEL) + 0.42;
    B.box(x, CHANNEL, top - 0.9, [0.9842, -0.1772], 1.62, 0.24, 0.9, CREAM);
    B.box(x, CHANNEL, top, [0.9842, -0.1772], 1.68, 0.3, 0.07, '#ddd4bd');
    BLOCKS.push([
      [x - 0.75, CHANNEL],
      [x + 0.75, CHANNEL],
    ]);
  }
  // cars parked along that wall, nose to tail. None beside the corner of the college: the driveway is only 3.5 m wide there
  const cars = [
    ['hatch', -44.6, '#a9adb0'],
    ['hatch', -39.4, '#8f9396'],
    ['suv', -34.2, '#e9e9e6'],
    ['suv', -29, '#dfe1df'],
    ['hatch', -18.4, '#6b1a18'],
    ['suv', -13.2, '#e9e9e6'],
    ['hatch', -8, '#d8dad8'],
    ['suv', -2.8, '#a9adb0'],
    ['suv', 7.6, '#e9e9e6'],
  ];
  for (const kind of ['hatch', 'suv']) {
    const list = cars.filter((c) => c[0] === kind),
      g = KIND[kind](1).done(),
      m = new THREE.InstancedMesh(g, material(), list.length),
      d = new THREE.Object3D(),
      iv = new Float32Array(list.length * 4);
    list.forEach(([, y, c], i) => {
      const x = kerbOf(y) - 1.3, // close to the wall, so that a scooter gets past the corner of the college
        a = 1.3926;
      d.position.set(x, 0.03, -y);
      d.rotation.set(0, a, 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, new THREE.Color(c));
      iv.set([(i * 3) % 8, 0.25 + 0.05 * (i % 4), i * 1.1, 0], i * 4);
      BLOCKS.push(...parkedWalls({ kind, x, y, a }));
    });
    g.setAttribute('iv', new THREE.InstancedBufferAttribute(iv, 4));
    m.castShadow = m.receiveShadow = true;
    m.name = 'cars below architecture ' + kind;
    m.userData.ground = true;
    m.computeBoundingSphere();
    scene.add(m);
  }
  BLOCKS.push([
    [kerbOf(CHANNEL), CHANNEL],
    [kerbOf(DRIVE_END), DRIVE_END],
  ]);
}
