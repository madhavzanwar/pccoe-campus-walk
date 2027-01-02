import assert from 'node:assert/strict';
import { kick, rememberShot, handsAt, planDive, STEP, DIST } from '../game/sports/penalty_core.js';

const goal = { GW: 1.8, GH: 2.1, R: 0.11 };
const fresh = () => ({ history: [], x: 0, y: 0.45, confidence: 0 });
const shoot = (x, y, power = 0.7) => kick(goal, fresh(), { x, y }, power, () => 0.5);
const low = shoot(-1.3, 0.4);
assert.equal(low.result, 'save');
assert.equal(low.at.z, 0.35);
assert.equal(low.path[0].z, DIST);
assert.ok(handsAt(low.plan, low.time).x < -0.8);
assert.ok(shoot(1.3, 0.4).plan.handX > 0.8);
assert.ok(shoot(1, 1, 0.3).time > shoot(1, 1, 0.8).time);
for (const [x, y, expected] of [[1.8, 1, 'post'], [-1.8, 1, 'post'], [0, 2.18, 'bar'], [2.1, 1, 'wide'], [0, 2.4, 'over']]) {
  const shot = shoot(x, y);
  assert.equal(shot.result, expected);
  assert.equal(shot.path.length, 1 + Math.ceil(shot.time / STEP));
}
const memory = fresh();
for (let i = 0; i < 3; i++) rememberShot(memory, -0.8, 0.8);
const guess = planDive(memory, 0.8, { x: 0.8, y: 0.3 }, () => 0);
assert.ok(guess.early && guess.handX < 0 && guess.reaction < 0);

// Same well-placed shot against different reads. Neither an automatic goal nor an automatic save.
let seed = 71;
const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
let perfect = 0, goals = 0, saves = 0;
for (let i = 0; i < 1000; i++) {
  const m = fresh();
  let n = 0;
  for (let j = 0; j < 5; j++) {
    const { result } = kick(goal, m, { x: j % 2 ? -1.45 : 1.45, y: 1.7 }, 0.73, rng);
    if (result === 'goal') n++;
    if (result === 'save') saves++;
  }
  if (n === 5) perfect++;
  goals += n;
}
assert.ok(goals > 1000 && saves > 1000 && perfect < 150);
console.log({ goals, saves, perfect });
