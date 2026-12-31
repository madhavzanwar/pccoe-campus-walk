// Parked vehicles beside the public roads, and one dustbin. Nothing else: there are no street vendors here, the roadside is used for parking.
// SEEN: far side of the station road: slanted white marks of parking bays on the asphalt at the kerb, blue P signs, one motorbike (Street View, Mar 2026), scooters in groups of 2 to 5 (video, Aug 2026),
//  a white car along the kerb, a row of two-wheelers west of Gate 2 (Street View, Feb 2025); two cars in front of the campus wall east of Gate 4 (Street View, Mar 2026);
//  white, black, dark and silver cars at the garden walls of the lane east of the college (Street View, Mar 2026);
//  12 to 15 two-wheelers on the footpath from the lane beside Gate 3 to the roundabout and a rickshaw at the kerb behind them, a silver car and a green dustbin in that lane (Street View, May 2022).
// GUESS: exact places, number and colours of the vehicles, the single ones in front of houses in the lanes, and those at the twin bungalow and on the west side of the lane beside Gate 3. The row in the shop lane beside the Polytechnic is in west.js.
import { inside } from '../build.js';
import { BOUND, GATES } from '../campus.js';
import { W, wide } from '../hood.js';
import { dist } from '../lay.js';
import { line } from '../street.js';
import { KIND, material, parkRow } from '../vehicles.js';
import * as front from './station_front.js';

const { PI, cos, sin, hypot, abs, min, max } = Math;
// roads: half = half the width of the asphalt. Side 1 is right of the way the points run
const road = (kind, ...pts) => Object.assign(line(pts), { half: W[kind] / 2 });
const BIKE = [1.85, 0.62],
  CAR = [4.1, 1.75],
  RICKSHAW = [2.8, 1.35];

export function build({ B, THREE, scene, solids, around, rnd }) {
  const STATION = road(
      'secondary',
      [-172.6, -51.3],
      [-153.5, -71.8],
      [-135, -89],
      [-114, -105.7],
      [-99.9, -118.2],
      [-80.9, -131.9],
      [-42.2, -158.7],
      [-24.9, -170.7],
      [47.2, -220.6],
      [54.8, -225],
    ),
    CORNER = road('secondary', [54.8, -225], [64.2, -227.3], [82.6, -244.2]),
    LANE = road('residential', [47.2, -220.6], [65, -69.8]),
    EAST = road('residential', [163.7, -4.4], [120.9, -111.6]),
    // the same lane, but its cars stand with one side at the garden walls, 4.5 m from the middle
    WALLS = Object.assign(road('residential', [163.7, -4.4], [120.9, -111.6]), { half: 4.25 }),
    // paved strip in front of the twin bungalow of north_east.js, between the asphalt and its wall
    TWIN = Object.assign(road('residential', [163, 129], [135, 161]), { half: 3.33 }),
    NORTH = road('residential', [-2.9, 188.3], [20.6, 193.8], [84.8, 208.7], [155.3, 225.1]);

  // ---- what is in the way near a piece of road. The lists are cut to that piece once, so each spot is tested against a few things only
  const taken = [],
    apart = (a, b, m) => a[0] > b[2] + m || b[0] > a[2] + m || a[1] > b[3] + m || b[1] > a[3] + m,
    boxOf = (q) => {
      const r = [1e9, 1e9, -1e9, -1e9];
      for (const [x, y] of q) {
        r[0] = min(r[0], x);
        r[1] = min(r[1], y);
        r[2] = max(r[2], x);
        r[3] = max(r[3], y);
      }
      return r;
    };
  // lines with a 1 are inside the campus, or were added by other files to keep trees away
  const boxed = (q, more) => ({ q, box: boxOf(q), more }),
    allStreets = around.r
      .filter((r) => !r[2])
      .flatMap((r) =>
        r[3]
          .slice(1)
          .map((b, i) => Object.assign(boxed([r[3][i], b], wide(r) / 2 + 0.05), { main: r[1].startsWith('Krantisinha') })),
      ),
    allHouses = around.b.map((b) => boxed(b.slice(0, -1))),
    allSolids = solids.map((q) => boxed(q));
  const area = (l, s0, s1, bay) => {
    const here = boxOf([l.at(s0), l.at((s0 + s1) / 2), l.at(s1)]),
      close = (o) => !apart(o.box, here, 12),
      gates = GATES.map((g) => g.slice(1)).filter((g) => !apart([...g, ...g], here, 24)),
      streets = allStreets.filter((o) => !(bay && (o.main || l === WALLS)) && !apart(o.box, here, 20)),
      houses = allHouses.filter(close),
      dots = (front.TREES || []).map((p) => [...p, 0.45]);
    for (const {
      q: [a, b],
    } of allSolids.filter(close)) {
      const n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.25));
      for (let i = 0; i <= n; i++) dots.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.12]);
    }
    // room for a thing of size L x D that looks along t?
    return ([x, y], t, [L, D]) => {
      const u = [cos(t), sin(t)],
        pts = [];
      for (const i of [-0.5, 0, 0.5])
        for (const j of [-0.5, 0.5]) pts.push([x + u[0] * i * L + u[1] * j * D, y + u[1] * i * L - u[0] * j * D]);
      const hit = (p, k) =>
        abs((p[0] - x) * u[0] + (p[1] - y) * u[1]) < L / 2 + k && abs((p[0] - x) * u[1] - (p[1] - y) * u[0]) < D / 2 + k;
      return !(
        gates.some((g) => pts.some((p) => hypot(p[0] - g[0], p[1] - g[1]) < 12)) ||
        dots.some((p) => hit(p, p[2])) ||
        streets.some((o) => pts.some((p) => dist(...p, o.q) < o.more)) ||
        pts.some((p) => inside(...p, BOUND)) ||
        houses.some((o) => pts.some((p) => inside(...p, o.q))) ||
        taken.some(
          (o) => hypot(o.at[0] - x, o.at[1] - y) < 5 && (o.pts.some((p) => hit(p, 0.08)) || pts.some((p) => o.hit(p, 0.08))),
        )
      )
        ? { at: [x, y], t, pts, hit }
        : null;
    };
  };
  // outs = how far beside the asphalt. BAY = on the edge of the asphalt, in the parking bays at the kerb
  const BAY = [0];
  // height of the footpath of station_east.js
  const paved = (l, outs) => (l === CORNER && outs !== BAY ? 0.15 : 0);

  // ---- a row of n vehicles from the map point p on. slant = angle to the road: PI/2 = straight across, 0 = along it.
  // The whole row moves away from the road until most of its vehicles have room
  const spots = (l, p, side, n, step, size, slant, outs = [0.25, 0.6, 1, 1.5, 2.1]) => {
    const s0 = l.near(...p),
      s1 = min(l.len - 0.5, s0 + n * step),
      room = area(l, s0, s1, outs === BAY),
      deep = abs(sin(slant)) * size[0] + abs(cos(slant)) * size[1],
      turns = Array.from({ length: n }, () => (rnd() < 0.1 ? PI : 0));
    let best = [];
    for (const out of outs) {
      const list = [];
      turns.forEach((turn, i) => {
        const s = s0 + i * step;
        if (s > s1) return;
        const u = l.u(s),
          r = room(
            l.at(s, side * (l.half + (outs === BAY ? 0.02 - deep / 2 : out + deep / 2))),
            Math.atan2(u[1], u[0]) - slant * side + turn,
            size,
          );
        if (r) list.push(r);
      });
      if (list.length > best.length) best = list;
      if (best.length === n) break;
    }
    taken.push(...best);
    return best;
  };
  let seed = 910;
  const park = (l, p, side, n, { step = 0.82, slant = 1.2, size = BIKE, kinds, outs } = {}) => {
    for (const { at, t } of spots(l, p, side, n, step, size, slant, outs))
      solids.push(...parkRow(scene, { from: at, to: at, n: 1, face: t, kinds, seed: seed++, h: 0.05 + paved(l, outs) }).walls);
  };

  // ---- parked cars, along the road
  const cars = {},
    WHITE = '#e9e9e6',
    SILVER = '#a9adb0',
    GREY = '#4a4d52';
  for (const [kind, l, p, side, colour, outs = [0.15, 0.5, 0.9]] of [
    ['suv', NORTH, [46, 199.7], 1, WHITE],
    ['hatch', NORTH, [52, 201.1], 1, SILVER],
    ['suv', LANE, [59, -122], 1, SILVER],
    // between the gates of the houses. The points are metres along the lane from its north end
    ['suv', WALLS, EAST.at(38.5), -1, WHITE, BAY],
    ['hatch', WALLS, EAST.at(26), -1, '#15171a', BAY],
    ['hatch', WALLS, EAST.at(51), -1, '#33363a', BAY],
    ['hatch', WALLS, EAST.at(33.8), 1, SILVER, BAY],
    ['hatch', WALLS, EAST.at(20), 1, WHITE, BAY],
    ['hatch', STATION, [-113, -106.5], 1, SILVER, BAY],
    ['suv', STATION, [-88, -127], 1, WHITE, BAY],
    ['hatch', STATION, [-75, -136], 1, '#6b1a18', BAY],
    ['hatch', STATION, [-53, -151], 1, WHITE, BAY],
    ['suv', STATION, [-27, -169], 1, GREY, BAY],
    ['hatch', STATION, [-3, -186], 1, SILVER, BAY],
    ['hatch', STATION, [10, -195], 1, WHITE, BAY],
    ['suv', STATION, [42, -217], 1, SILVER, BAY],
    ['hatch', TWIN, TWIN.at(5.3), 1, WHITE, [0.04]],
    ['hatch', TWIN, TWIN.at(14.9), 1, GREY, [0.04]],
  ])
    for (const move of l === WALLS || l === TWIN ? [0, 0.4, -0.4] : [0, 2, 4, -2, 6, -4, 8, 12, -8, 16, -12, 20]) {
      const q = l.at(l.near(...p) + move),
        [r] = spots(l, q, side, 1, 1, CAR, 0, outs);
      if (!r) continue;
      (cars[kind] ||= []).push([...r.at, r.t, colour]);
      const [x, y] = r.at,
        u = [cos(r.t), sin(r.t)];
      for (const k of [-0.75, 0.75])
        solids.push([
          [x - u[0] * 2 + u[1] * k, y - u[1] * 2 - u[0] * k],
          [x + u[0] * 2 + u[1] * k, y + u[1] * 2 - u[0] * k],
        ]);
      break;
    }

  // ---- scooters and motorbikes. Far side of the station road, from west to east
  for (const [x, y, n] of [
    [-122, -99, 4],
    [-104, -115, 5],
    [-95, -122, 4],
    [-83, -130, 5],
    [-69, -140, 12],
    [-34, -164, 5],
    [-20, -174, 8],
    [-10, -181, 5],
    [2, -189, 6],
    [14, -198, 5],
    [30, -209, 9],
  ])
    park(STATION, [x, y], 1, n, { slant: 1.05 + rnd() * 0.3, outs: BAY });
  // footpath from the lane beside Gate 3 to the roundabout, and a rickshaw at the kerb
  park(CORNER, [62, -227], -1, 15);
  park(CORNER, [75, -237], -1, 1, { slant: 0, size: RICKSHAW, kinds: { rickshaw: 1 }, outs: BAY });
  // single ones in front of the houses in the lanes, close to the wall
  for (const [l, y] of [
    [LANE, -196],
    [LANE, -170],
    [LANE, -136],
    [LANE, -96],
  ])
    park(l, [47.2 + (y + 220.6) * 0.118, y], 1, 2, { slant: 0.35, step: 1.9, outs: [0.05, 0.3, 0.7, 1.1] });
  park(EAST, EAST.at(62.4), 1, 2, { slant: 0.35, step: 1.9, outs: [0.05, 0.3, 0.7, 1.1] });

  // west side of the lane beside Gate 3. Only 1.2 m is free up to the college wall, so they stand almost along it
  for (const y of [-203, -196, -192])
    park(LANE, [47.2 + (y + 220.6) * 0.118, y], -1, 3, { slant: 0.35, step: 1.9, outs: [0.05, 0.02] });
  // between the wall gate and the first car of the twin bungalow
  park(TWIN, TWIN.at(7.85), 1, 3, { slant: PI / 2, step: 0.68, size: [1.74, 0.6], outs: [0.04] });

  const d = new THREE.Object3D(),
    tint = new THREE.Color();
  for (const [kind, list] of Object.entries(cars)) {
    const g = KIND[kind](1).done(),
      m = new THREE.InstancedMesh(g, material(), list.length),
      iv = new Float32Array(list.length * 4);
    list.forEach(([x, y, a, c], i) => {
      d.position.set(x, 0.03, -y);
      d.rotation.set(0, a, 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, tint.set(c));
      iv.set([(rnd() * 8) | 0, 0.2 + rnd() * 0.4, rnd() * 6, 0], i * 4);
    });
    g.setAttribute('iv', new THREE.InstancedBufferAttribute(iv, 4));
    m.castShadow = m.receiveShadow = true;
    m.name = 'near life ' + kind;
    scene.add(m);
  }

  // ---- green dustbin at the campus wall in the lane
  const [bin] = spots(LANE, [55.1, -154], -1, 1, 1, [0.62, 0.62], 0, [0.08, 0.2]);
  if (bin) {
    const [x, y] = bin.at;
    B.cyl(x, y, 0.06, 0.24, 0.8, '#2f8a55', 10, 0.3, false);
    B.cyl(x, y, 0.86, 0.32, 0.05, '#2a7a4b', 10);
    B.cyl(x, y, 0.915, 0.26, 0.006, '#191a1a', 10);
    solids.push([
      [x - 0.2, y],
      [x + 0.2, y],
    ]);
  }
}
