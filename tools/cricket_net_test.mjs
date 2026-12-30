/**
 * Unit tests for game/sports/cricket_net_engine.js
 * Run: node tools/cricket_net_test.mjs
 */
import assert from 'node:assert/strict';
import {
  PITCH_LEN, PITCH_HALF_W, CREASE_FRONT, STUMP_HALF_W, STUMP_H,
  IMPACT_Z, RELEASE, GRAVITY, DRAG, NET_DIMS, POWER_MODES,
  STYLES, STYLE_IDS, TIMING, MISS_WINDOW, DIFFICULTY,
  makeRng, clamp, aimToDeg, degToAim, powerOf, shotName,
  lengthName, lineName, lengthBand, sampleAtT, sampleAtZ, hitsStumps,
  planDelivery, evaluateShot, simulateNetBall, evaluateMiss, createSession
} from '../game/sports/cricket_net_engine.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

function assertFinite(n, label) {
  assert.equal(typeof n, 'number', `${label} should be number`);
  assert.ok(Number.isFinite(n), `${label} should be finite (got ${n})`);
}

/* ── 1. Constants & helpers ─────────────────────────────────────────────── */
test('constants match exact contract', () => {
  assert.equal(PITCH_LEN, 20.12);
  assert.equal(PITCH_HALF_W, 1.525);
  assert.equal(CREASE_FRONT, 1.22);
  assert.equal(STUMP_HALF_W, 0.1143);
  assert.equal(STUMP_H, 0.711);
  assert.equal(IMPACT_Z, 1.25);
  assert.deepEqual(RELEASE, { y: 2.12, z: 18.6 });
  assert.equal(GRAVITY, 9.81);
  assert.equal(DRAG, 0.010);
  assert.deepEqual(NET_DIMS, { halfW: 2.3, backZ: -2.8, frontZ: 23.7, height: 4.5 });
  assert.deepEqual(POWER_MODES.map((m) => m.id), ['block', 'drive', 'loft']);
  assert.deepEqual(STYLE_IDS, ['pace', 'slower', 'spin']);
  assert.ok(STYLES.pace && STYLES.slower && STYLES.spin);
  assert.equal(TIMING.length, 4);
  assert.equal(MISS_WINDOW, 0.27);
  assert.ok(DIFFICULTY.easy.window > DIFFICULTY.medium.window);
  assert.ok(DIFFICULTY.medium.window > DIFFICULTY.hard.window);
});

test('helpers behave cleanly and guard NaN', () => {
  assert.equal(clamp(NaN, 0, 10), 0);
  assert.equal(clamp(Infinity, -5, 5), -5);
  assert.equal(clamp(7, 0, 5), 5);
  assert.equal(aimToDeg(0.5), 0);
  assert.ok(Math.abs(degToAim(aimToDeg(0.73)) - 0.73) < 1e-9);
  assert.equal(powerOf('block'), 0.14);
  assert.equal(powerOf('drive'), 0.62);
  assert.equal(powerOf('loft'), 0.93);
  assert.equal(shotName(0, 0.14), 'BLOCK');
  assert.equal(shotName(0, 0.62), 'STRAIGHT DRIVE');
  assert.equal(shotName(0, 0.93), 'LOFTED STRAIGHT DRIVE');
  assert.equal(lengthName(1.5), 'YORKER');
  assert.equal(lengthName(3.5), 'FULL');
  assert.equal(lengthName(6.0), 'GOOD LENGTH');
  assert.equal(lengthName(8.2), 'SHORT');
  assert.equal(lengthName(10.5), 'BOUNCER');
  assert.equal(lineName(0.0), 'AT THE STUMPS');
  assert.equal(lineName(0.45), 'OUTSIDE OFF');
  assert.equal(lengthBand(1.5), 'yorker');
  assert.equal(lengthBand(3.5), 'full');
  assert.equal(lengthBand(6.0), 'good');
  assert.equal(lengthBand(8.5), 'short');
  assert.equal(hitsStumps(0, 0.4), true);
  assert.equal(hitsStumps(0.5, 0.4), false);
  assert.equal(hitsStumps(0, 1.2), false);

  const r1 = makeRng(42);
  const r2 = makeRng(42);
  assert.equal(r1.next(), r2.next());
  assert.equal(r1.int(1, 6), r2.int(1, 6));
});

/* ── 2. planDelivery ────────────────────────────────────────────────────── */
test('planDelivery across mix, pace, slower, spin', () => {
  const rng = makeRng(1337);
  const mixStyles = new Set();

  for (const styleFilter of ['mix', 'pace', 'slower', 'spin']) {
    let wides = 0;
    const count = 40;
    for (let i = 0; i < count; i++) {
      const d = planDelivery({ styleFilter, rng, difficulty: 'medium', ballNum: i });
      if (styleFilter === 'mix') {
        mixStyles.add(d.style);
      } else {
        assert.equal(d.style, styleFilter, `expected ${styleFilter}, got ${d.style}`);
      }
      assert.ok(Array.isArray(d.path) && d.path.length > 20, 'delivery path should have many samples');
      assertFinite(d.impactT, 'impactT');
      assert.ok(d.impactT > 0.1 && d.impactT < 2.2, `impactT out of range: ${d.impactT}`);
      assertFinite(d.speedKph, 'speedKph');
      assert.ok(d.speedKph >= 60 && d.speedKph <= 165, `speedKph out of range: ${d.speedKph}`);
      assertFinite(d.impactX, 'impactX');
      assertFinite(d.impactY, 'impactY');
      assertFinite(d.lengthZ, 'lengthZ');

      const sAtImpact = sampleAtT(d.path, d.impactT);
      assertFinite(sAtImpact.x, 'sampleAtT.x');
      assertFinite(sAtImpact.y, 'sampleAtT.y');
      assertFinite(sAtImpact.z, 'sampleAtT.z');

      const sAtZ = sampleAtZ(d.path, IMPACT_Z);
      if (sAtZ) {
        assertFinite(sAtZ.t, 'sampleAtZ.t');
        assert.ok(Math.abs(sAtZ.z - IMPACT_Z) < 1e-9);
      }

      if (d.wide) wides += 1;
      for (const p of d.path) {
        assertFinite(p.t, 'path.t');
        assertFinite(p.x, 'path.x');
        assertFinite(p.y, 'path.y');
        assertFinite(p.z, 'path.z');
      }
    }
    const wideRate = wides / count;
    console.log(`   style=${styleFilter}: wides=${wides}/${count} (${(wideRate * 100).toFixed(1)}%)`);
    assert.ok(wideRate <= 0.15, `too many wides for ${styleFilter}: ${wides}/${count}`);
  }

  assert.equal(mixStyles.size, 3, 'mix should rotate through pace, slower, spin');
});

/* ── 3. evaluateShot ────────────────────────────────────────────────────── */
test('evaluateShot handles block, drive, loft, timing errors and ms feedback', () => {
  const rng = makeRng(2026);
  // Create a juicy full straight ball for reliable comparison
  let fullBall = planDelivery({ styleFilter: 'pace', rng, difficulty: 'easy', ballNum: 0 });
  for (let i = 0; i < 40 && (fullBall.lengthZ < 2.6 || fullBall.lengthZ > 4.6 || Math.abs(fullBall.impactX) > 0.35); i++) {
    fullBall = planDelivery({ styleFilter: 'pace', rng, difficulty: 'easy', ballNum: i });
  }

  // BLOCK
  for (let i = 0; i < 20; i++) {
    const blk = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('block'), timingError: 0.008, difficulty: 'medium', rng });
    assert.equal(blk.made, true);
    assert.equal(blk.defended, true, 'timed block should reliably be defended');
    assert.equal(blk.edge, false, 'timed block should not edge');
    assert.equal(blk.timingMs, 8);
    assert.match(blk.feedback, /SOLID DEFENCE/);
    assert.match(blk.feedback, /8 ms late/);
  }

  // DRIVE
  const drv = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('drive'), timingError: -0.002, difficulty: 'medium', rng });
  assert.equal(drv.made, true);
  assert.equal(drv.defended, false);
  assert.equal(drv.shotLabel, 'STRAIGHT DRIVE');
  assert.equal(drv.grade, 'PERFECT');
  assert.equal(drv.timingMs, -2);
  assert.match(drv.feedback, /PERFECT STRAIGHT DRIVE/);

  // Negative zero normalized
  const zero = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('drive'), timingError: -0.0001, difficulty: 'medium', rng });
  assert.ok(Object.is(zero.timingMs, 0), 'timingMs should normalize -0 to 0');

  // LOFT
  const loft = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('loft'), timingError: 0, difficulty: 'medium', rng });
  assert.equal(loft.made, true);
  assert.equal(loft.shotLabel, 'LOFTED STRAIGHT DRIVE');
  assert.ok(loft.contact.launchDeg > 15, `expected lofted launchDeg > 15, got ${loft.contact.launchDeg}`);

  // EARLY edge window
  const early = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('drive'), timingError: -0.22, difficulty: 'medium', rng });
  assert.equal(early.made, true);
  assert.equal(early.timingMs, -220);
  assert.match(early.feedback, /(220 ms early|EDGED!)/);

  // MISSED (way too early)
  const missed = evaluateShot({ delivery: fullBall, aim: 0.5, power: powerOf('drive'), timingError: -0.45, difficulty: 'medium', rng });
  assert.equal(missed.made, false);
  assert.equal(missed.grade, 'MISSED');
  assert.equal(missed.timingMs, -450);
  assert.match(missed.feedback, /Too early · 450 ms/);
});

/* ── 4. simulateNetBall ─────────────────────────────────────────────────── */
test('simulateNetBall: 100 random shots stay strictly inside NET_DIMS with zero NaNs', () => {
  const rng = makeRng(9001);
  let wallHits = 0;
  let maxDistSeen = 0;

  for (let i = 0; i < 100; i++) {
    const delivery = planDelivery({ styleFilter: 'mix', rng, difficulty: rng.pick(['easy', 'medium', 'hard']), ballNum: i });
    const aim = rng.range(0, 1);
    const power = rng.pick([powerOf('block'), powerOf('drive'), powerOf('loft')]);
    const timingError = rng.range(-0.34, 0.34);
    const shot = evaluateShot({ delivery, aim, power, timingError, difficulty: 'medium', rng });
    const res = simulateNetBall({ shot, delivery, rng });

    assert.ok(Number.isInteger(res.runs) && res.runs >= 0 && res.runs <= 6, `invalid runs: ${res.runs}`);
    assert.ok([0, 4, 6].includes(res.boundary), `invalid boundary: ${res.boundary}`);
    assert.equal(typeof res.outcome, 'string');
    assert.equal(typeof res.summary, 'string');
    assertFinite(res.maxDist, 'maxDist');
    assertFinite(res.maxHeight, 'maxHeight');
    if (res.maxDist > maxDistSeen) maxDistSeen = res.maxDist;

    if (!shot.made) {
      assert.equal(res.outcome, 'missed');
      assert.equal(res.runs, 0);
      assert.equal(res.netPath.length, 0);
      continue;
    }

    assert.ok(res.netPath.length > 0, 'made shot should have netPath');
    if (res.wallHit) wallHits += 1;

    for (const pt of res.netPath) {
      assertFinite(pt.t, 'netPath.t');
      assertFinite(pt.x, 'netPath.x');
      assertFinite(pt.y, 'netPath.y');
      assertFinite(pt.z, 'netPath.z');
      assert.ok(pt.x > -NET_DIMS.halfW && pt.x < NET_DIMS.halfW, `x outside net: ${pt.x}`);
      assert.ok(pt.y > 0 && pt.y < NET_DIMS.height, `y outside net: ${pt.y}`);
      assert.ok(pt.z > NET_DIMS.backZ && pt.z < NET_DIMS.frontZ, `z outside net: ${pt.z}`);
    }
  }

  console.log(`   100 shots: wallHits=${wallHits}, maxVirtualDist=${maxDistSeen}m`);
  assert.ok(wallHits > 10, `expected frequent net wall hits across 100 shots, got ${wallHits}`);
});

test('simulateNetBall: well-timed loft scores 6, straight drive scores runs, defend is safe', () => {
  const rng = makeRng(777);
  // Build a full straight delivery for clean contact tests
  const delivery = {
    style: 'pace',
    spin: false,
    lengthZ: 3.1,
    impactX: 0.0,
    impactY: 0.45,
    lineX: 0.0
  };

  let sixes = 0;
  for (let i = 0; i < 30; i++) {
    const shot = evaluateShot({ delivery, aim: 0.5, power: powerOf('loft'), timingError: 0, difficulty: 'medium', rng });
    const res = simulateNetBall({ shot, delivery, rng });
    if (res.runs === 6) sixes += 1;
  }
  console.log(`   well-timed loft sixes: ${sixes}/30`);
  assert.ok(sixes >= 5, `expected well-timed loft to score 6 reliably, got ${sixes}/30`);

  let driveRunsTotal = 0;
  let driveCaught = 0;
  for (let i = 0; i < 30; i++) {
    const shot = evaluateShot({ delivery, aim: 0.5, power: powerOf('drive'), timingError: 0, difficulty: 'medium', rng });
    const res = simulateNetBall({ shot, delivery, rng });
    driveRunsTotal += res.runs;
    if (res.outcome === 'caught') driveCaught += 1;
  }
  console.log(`   well-timed straight drive: avgRuns=${(driveRunsTotal / 30).toFixed(2)}, caught=${driveCaught}`);
  assert.ok(driveRunsTotal >= 30, 'well-timed straight drives should score runs');
  assert.equal(driveCaught, 0, 'well-timed grounded straight drives should not be caught unfairly');

  let defendSingles = 0;
  for (let i = 0; i < 40; i++) {
    const shot = evaluateShot({ delivery, aim: 0.5, power: powerOf('block'), timingError: 0, difficulty: 'medium', rng });
    const res = simulateNetBall({ shot, delivery, rng });
    assert.ok(res.runs === 0 || res.runs === 1);
    assert.ok(res.outcome === 'defended' || res.outcome === 'single');
    assert.equal(res.boundary, 0);
    if (res.runs === 1) defendSingles += 1;
  }
  console.log(`   defend singles: ${defendSingles}/40`);
});

/* ── 5. evaluateMiss ────────────────────────────────────────────────────── */
test('evaluateMiss returns valid bowled/lbw/stumped/dot outcomes', () => {
  const rng = makeRng(555);
  const bowledDelivery = {
    noBall: false,
    spin: false,
    wouldHitStumps: true,
    pitchedInLine: true,
    lineX: 0,
    impactX: 0,
    impactY: 0.45
  };
  const m1 = evaluateMiss({ delivery: bowledDelivery, shot: { power: 0.62 }, rng });
  assert.equal(m1.out, true);
  assert.ok(m1.how === 'bowled' || m1.how === 'lbw');
  assert.ok(m1.label === 'BOWLED!' || m1.label === 'LBW!');

  const safeDelivery = {
    noBall: false,
    spin: false,
    wouldHitStumps: false,
    pitchedInLine: false,
    lineX: 0.85,
    impactX: 0.9,
    impactY: 1.2
  };
  const m2 = evaluateMiss({ delivery: safeDelivery, shot: { power: 0.62 }, rng });
  assert.equal(m2.out, false);
  assert.equal(typeof m2.label, 'string');
});

/* ── 6. createSession ───────────────────────────────────────────────────── */
test('createSession works in endless nets mode', () => {
  const s = createSession({ mode: 'nets', difficulty: 'medium' });
  assert.equal(s.mode, 'nets');
  assert.equal(s.finished, false);

  s.recordBall({ runs: 4, boundary: 4, grade: 'PERFECT', shotLabel: 'STRAIGHT DRIVE' });
  s.recordBall({ runs: 6, boundary: 6, grade: 'GREAT', shotLabel: 'LOFTED STRAIGHT DRIVE' });
  s.recordBall({ runs: 0, defended: true, grade: 'GOOD' });
  assert.equal(s.runs, 10);
  assert.equal(s.fours, 1);
  assert.equal(s.sixes, 1);
  assert.equal(s.defended, 1);
  assert.equal(s.perfects, 1);
  assert.equal(s.streak, 3);
  assert.equal(s.bestStreak, 3);

  // Even 5 wickets never ends nets mode
  for (let i = 0; i < 5; i++) {
    const res = s.recordBall({ out: true, how: 'bowled' });
    assert.equal(res.finished, false);
    assert.equal(res.won, false);
  }
  assert.equal(s.wickets, 5);
  assert.equal(s.streak, 0);
  assert.equal(s.bestStreak, 3);
  assert.equal(s.lastBalls.length, 6);
  assert.deepEqual(s.lastBalls, ['D', 'W', 'W', 'W', 'W', 'W']);
});

test('createSession works in challenge mode (win, all out, balls exhausted)', () => {
  // Win by chasing target
  const sWin = createSession({ mode: 'challenge', target: 12, maxBalls: 6 });
  let r = sWin.recordBall({ runs: 6, boundary: 6 });
  assert.equal(r.finished, false);
  r = sWin.recordBall({ runs: 6, boundary: 6 });
  assert.equal(r.finished, true);
  assert.equal(r.won, true);
  assert.match(r.summary, /Target chased/);

  // Lose by 3 wickets
  const sWkt = createSession({ mode: 'challenge', target: 24, maxBalls: 12 });
  sWkt.recordBall({ out: true, how: 'bowled' });
  sWkt.recordBall({ out: true, how: 'lbw' });
  assert.equal(sWkt.finished, false);
  r = sWkt.recordBall({ out: true, how: 'stumped' });
  assert.equal(r.finished, true);
  assert.equal(r.won, false);
  assert.match(r.summary, /All out/);

  // Lose by maxBalls reached
  const sBalls = createSession({ mode: 'challenge', target: 10, maxBalls: 3 });
  sBalls.recordBall({ runs: 1 });
  sBalls.recordBall({ runs: 2 });
  assert.equal(sBalls.finished, false);
  r = sBalls.recordBall({ runs: 1 });
  assert.equal(r.finished, true);
  assert.equal(r.won, false);
  assert.equal(sBalls.runs, 4);
  assert.equal(sBalls.balls, 3);
});

console.log(`\nALL ${passed} TESTS PASSED`);
