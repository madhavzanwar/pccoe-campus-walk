import assert from 'node:assert/strict';
import { makeJump, makeClimb, mantlePose } from '../game/jump.js';
import { PLAZA, rise, fixedGround } from '../game/land.js';

function arc(fps, moon, change = 0, ceiling = Infinity) {
  const j = makeJump(),
    floor = 5,
    dt = 1 / fps;
  assert.ok(j.start(floor, moon, ceiling));
  let peak = 0,
    distance = 0,
    t = 0;
  while (j.active) {
    assert.ok(t < 3);
    distance += j.stride(dt, false);
    t += dt;
    const step = t >= 0.3 ? change : 0;
    j.update(dt, floor + step, ceiling);
    if (j.active) {
      const g = moon ? 3.4 : 9.81;
      const z = Math.sqrt(2 * g * Math.min(ceiling, moon ? 1.4 : 0.5)) * t - (g * t * t) / 2;
      assert.ok(Math.abs(j.height + step - z) < 1e-10);
      assert.equal(j.start(floor, moon, ceiling), false);
      peak = Math.max(peak, j.height + step);
    }
  }
  assert.equal(j.height, 0);
  assert.equal(j.stride(dt, false), 0);
  return { peak, t, distance };
}

for (const fps of [20, 30, 60, 120]) {
  const flat = arc(fps, false);
  assert.ok(Math.abs(flat.peak - 0.5) < 0.004);
  assert.ok(Math.abs(flat.distance - 1) < 0.11);
  assert.ok(arc(fps, false, 0.45).t < flat.t);
  assert.ok(arc(fps, false, -0.45).t > flat.t);
  assert.ok(Math.abs(arc(fps, true).peak - 1.4) < 0.002);
  assert.ok(arc(fps, true, 0, 0.4).peak <= 0.4);
}

// Across the steps between the Architecture court and the grass, in both directions.
for (const direction of [-1, 1]) {
  const j = makeJump(),
    floor = (t) => rise(...PLAZA.at(PLAZA.grass[0], 8 + direction * (t * 2 - 0.6)));
  assert.ok(j.start(floor(0), false, Infinity));
  for (let i = 1; i <= 60; i++) {
    const t = i / 60;
    j.update(1 / 60, floor(t), Infinity);
    if (j.active) assert.ok(Math.abs(floor(t) + j.height - floor(0) - Math.sqrt(9.81) * t + 4.905 * t * t) < 1e-10);
    if (i === 15) assert.ok(j.active);
  }
  assert.ok(!j.active);
}
const j = makeJump();
assert.ok(j.start(0, true, Infinity));
assert.equal(j.stride(0.05, true), 0);
assert.equal(j.stride(0.05, false), 0);
for (let i = 0; i < 10; i++) j.update(0.05, 0, Infinity);
j.update(0.05, 0, 0.4);
assert.equal(j.height, 0.4);
j.reset();
assert.equal(j.height, 0);
assert.ok(!j.active);
assert.equal(j.start(0, false, 0), false);

// A step off a seat starts at rest and cannot be turned into a second jump.
j.fall(1.3);
assert.equal(j.stride(0.05, false), 0);
assert.equal(j.start(0, true, Infinity), false);
j.update(0.05, 0.9, Infinity);
assert.ok(j.feet < 1.3 && j.feet > 1.28);
for (let i = 0; i < 6; i++) j.update(0.05, 0.9, Infinity);
assert.equal(j.height, 0);
assert.ok(!j.active);

// Approach stops short of the cap until the feet have cleared it.
// Land exactly on the top at every tested frame rate.
const plan = { x: 0, y: 0, tx: 0.76, ty: 0, start: 3, top: 3.4 };
for (const fps of [20, 30, 60, 120]) {
  const c = makeClimb();
  assert.ok(c.start(plan));
  assert.equal(c.start(plan), false);
  let old = c.pose,
    p;
  do {
    p = c.advance(1 / fps);
    assert.ok(p.x >= old.x && p.x <= plan.tx);
    assert.ok(p.feet >= plan.start && p.feet <= plan.top + 0.081);
    if (p.x > plan.tx - 0.48 + 1e-8 && p.x < plan.tx) assert.ok(p.feet >= plan.top);
    old = p;
  } while (!p.done);
  assert.equal(p.x, plan.tx);
  assert.ok(Math.abs(p.feet - plan.top) < 1e-9);
  c.reset();
  assert.equal(c.pose, null);
}
assert.ok(mantlePose(plan, 0.4).grip > 0.9);

assert.ok(mantlePose(plan, 0.23).crouch > 0.4);
assert.ok(mantlePose(plan, 0.42).lead > 0.99 && mantlePose(plan, 0.42).trail === 0);
assert.ok(mantlePose(plan, 0.8).trail > 0.99);

// Rendered player and held gear use a single terrain level at the root.
const s = { vertexShader: '#include <project_vertex>' };
fixedGround(s, 'uTestGround');
assert.ok(s.vertexShader.includes('float landUp=uTestGround;'));
assert.ok(!s.vertexShader.includes('landRise((modelMatrix*mvPosition).xyz)'));
