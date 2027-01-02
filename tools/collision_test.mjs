// Approach each face in map coordinates, with the same maximum step as game.js.
import assert from 'node:assert/strict';
import { Fleet, parkedWalls } from '../game/vehicles.js';
import { collisions, seatAt, climbTarget, wallGrid } from '../game/collision.js';
import { Scene } from 'three';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} instead of ${expected}`);
const me = {},
  level = { under: false };
const step = (hit, dx, dy) => {
  me.x += dx;
  me.y += dy;
  for (let i = 0; i < 3 && hit(); i++) {}
};
const approaches = [
  ['walk', 0, 0.45],
  ['ride', 0, 1.032],
  ['ride', Math.PI, 0.81],
  ['ride', Math.PI / 2, 0.45],
];
function checkVehicle(v) {
  const walls = parkedWalls(v),
    hit = collisions(me, [], wallGrid(walls), level);
  assert.equal(walls.length, 4);
  for (const [a, b] of walls) {
    const x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = (b[1] - a[1]) / d,
      ny = (a[0] - b[0]) / d;
    for (const [mode, angle, reach] of approaches) {
      Object.assign(me, { mode, x: x + nx * 3, y: y + ny * 3, yaw: Math.atan2(nx, -ny) + angle });
      for (let i = 0; i < 18; i++) step(hit, -0.3 * nx, -0.3 * ny);
      close(me.x, x + nx * reach);
      close(me.y, y + ny * reach);
    }
  }
}

for (const kind of ['bus', 'sedan', 'hatch', 'suv', 'old', 'scooter', 'motorbike', 'bicycle', 'rickshaw'])
  checkVehicle({ x: 66, y: 143, a: Math.atan2(0.24, 0.97), kind });
checkVehicle({ x: 26, y: 60, a: Math.atan2(0.8, 0.6), kind: 'bus' });

// The mesh pose can differ from the input row. Do not create a wall for traffic or the rider.
const fleet = new Fleet(new Scene()),
  solids = [];
fleet.cars([[1, 2, 0.6, 'sedan']], solids);
fleet.two([[5, 6, 0.3, 'motorbike']], solids);
assert.deepEqual(solids, [...parkedWalls(fleet.k.sedan.l[0]), ...parkedWalls(fleet.k.motorbike.l[0])]);

// Mount facing a wall, slide alongside it and leave again.
const wall = [
    [-5, 0],
    [5, 0],
  ],
  hit = collisions(me, [], wallGrid([wall]), level);
Object.assign(me, { mode: 'ride', x: 0, y: -0.45, yaw: 0 });
step(hit, 0, 0);
close(me.y, -1.032);
step(hit, 0.15, 0.2);
close(me.x, 0.15);
close(me.y, -1.032);
step(hit, 0, -0.2);
close(me.y, -1.232);

// Only part of the ground floor is open. Test the wall contact, not the player's centre.
const block = {
  p: [
    [-5, 0],
    [5, 0],
    [5, 5],
    [-5, 5],
  ],
  c: [0, 2.5],
  r: 8,
  under: (x, y) => x > 1 && y >= 0,
};
const building = collisions(me, [block], wallGrid([]), level);
for (const [mode, , reach] of approaches.slice(0, 2)) {
  for (const x of [0, 2]) {
    Object.assign(me, { mode, x, y: -2, yaw: 0 });
    for (let i = 0; i < 10; i++) step(building, 0, 0.3);
    close(me.y, x === 0 ? -Math.max(0.7, reach) : 1);
  }
}
wall.lv = 1;
Object.assign(me, { mode: 'walk', x: 0, y: -0.5 });
step(hit, 0, 0.2);
close(me.y, -0.3);
level.under = true;
step(hit, 0, 0);
close(me.y, -0.45);

// Late modules add walls. A moving segment can leave its original cell.
const dynamic = Object.assign(
  [
    [80, 80],
    [81, 80],
  ],
  { moving: true },
);
const segments = [dynamic],
  nearby = wallGrid(segments);
assert.equal(nearby(0, 0).length, 1);
segments.push([
  [4.9, 2],
  [4.9, 3],
]);
assert.ok(nearby(3.9, 2).includes(segments[1]));
dynamic[0] = [0, 0];
dynamic[1] = [1, 0];
assert.ok(nearby(0, 0).includes(dynamic));

// Height is opt-in. A seat next to a fence, gate or building must not open a way through it.
{
  const seat = Object.assign(
    [
      [-3, 0],
      [3, 0],
    ],
    { topAt: (x) => 2.4 + x * 0.1 },
  );
  const grid = wallGrid([seat]);
  const walker = { mode: 'walk', x: 0, y: -0.3, yaw: 0 };
  const touch = collisions(walker, [], grid, { under: false });
  assert.ok(touch(2.39));
  assert.equal(seatAt(grid, walker.x, walker.y), null);
  walker.y = -0.3;
  assert.ok(!touch(2.4));
  close(seatAt(grid, walker.x, walker.y), 2.4);
  walker.x = 1;
  assert.ok(touch(2.4));
  walker.mode = 'ride';
  walker.y = -0.3;
  assert.ok(touch(9));
  Object.assign(walker, { mode: 'walk', x: 0, y: -0.3 });
  const fence = [
    [-3, 0],
    [3, 0],
  ];
  assert.ok(collisions(walker, [], wallGrid([seat, fence]), { under: false })(9));
  close(walker.y, -0.45);
  assert.ok(collisions(walker, [block], grid, { under: false })(9));
  close(walker.y, -0.7);
}
console.log('Vehicle faces, seat heights, solid walls, scooter clearance, open floors and parking levels passed.');

// Climbing needs a marked, reachable cap in front of the walker.
const cap = [
  [-3, 0],
  [3, 0],
];
cap.topAt = () => 0.4;
const caps = wallGrid([cap]);
const find = (y, yaw = 0, floor = 0, ceiling = Infinity, clear = () => true) =>
  climbTarget(caps, 0, y, yaw, floor, ceiling, clear);
assert.ok(find(-0.76));
assert.equal(find(-1), null);
assert.equal(find(-0.76, Math.PI), null);
assert.equal(find(-0.76, 0, -0.7), null);
assert.equal(find(-0.76, 0, 0, 0.35), null);
assert.equal(
  find(-0.76, 0, 0, Infinity, () => false),
  null,
);
assert.equal(find(-0.2), null);
assert.equal(
  climbTarget(wallGrid([wall]), 0, -0.76, 0, 0, Infinity, () => true),
  null,
);
