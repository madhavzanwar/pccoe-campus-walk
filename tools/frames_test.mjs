// Tests game/frames.js: even pictures on every kind of screen, and fewer when nothing happens.
//   node tools/frames_test.mjs
let focus = true,
  dialog = null;
const on = {};
globalThis.addEventListener = (k, f) => (on[k] = f);
globalThis.document = { hasFocus: () => focus, querySelector: () => dialog };
let clock = 0;
performance.now = () => clock;
const { makeFrames } = await import('../game/frames.js');
let faults = 0;
const expect = (name, got, low, high = low) => {
  const ok = got >= low && got <= high;
  if (!ok) faults++;
  console.log(`${ok ? 'ok   ' : 'FAULT'} ${name}: ${got}${ok ? '' : `, not ${low} to ${high}`}`);
};
const state = { playing: true, match: null },
  cam = { position: { x: 0, y: 0, z: 0 }, quaternion: { x: 0, y: 0, z: 0, w: 1 } };
// pictures in the last of four seconds: the game waits 2.5 seconds before it draws less. `each` runs before each turn of the screen
const run = (f, hz, each = () => {}, late = (i) => ((i * 7) % 5) * 0.1) => {
  const from = clock;
  let n = 0;
  for (let i = 0; i < hz * 4; i++) {
    clock = from + (i * 1000) / hz + late(i);
    each(clock);
    if (!f.due(clock)) continue;
    if (i >= hz * 3) n++;
    f.after(clock);
  }
  clock += 5000;
  return n;
};
const make = () => {
  clock += 10000;
  return makeFrames({ cam, state: () => state });
};
const press = () => on.keydown();
for (const [hz, low, high] of [
  [60, 60],
  [75, 75],
  [90, 90],
  [120, 60],
  [144, 72],
  [165, 55, 83],
  [240, 60],
])
  expect(`moving, screen with ${hz} Hz`, run(make(), hz, press), low - 1, (high || low) + 1);
expect('nothing moves', run(make(), 120), 29, 31);
expect(
  'the eye moves by itself, as in the tour',
  run(make(), 120, () => (cam.position.x += 0.02)),
  59,
  61,
);
state.playing = false;
expect('start page', run(make(), 120, press), 29, 31);
state.playing = true;
dialog = {};
expect('menu open', run(make(), 120, press), 19, 21);
dialog = null;
focus = false;
expect('another window in front', run(make(), 120, press), 19, 21);
state.match = {};
expect('another window in front of a match', run(make(), 120), 29, 31);
focus = true;
expect('match', run(make(), 120), 59, 61);
state.match = null;
let f = make();
f.most = 30;
expect('setting 30, moving', run(f, 120, press), 29, 31);
f = make();
f.most = 1000;
expect('setting as many as the screen, moving', run(f, 120, press), 119, 121);
expect('setting as many as the screen, nothing moves', run(f, 120), 29, 31);
f.free();
expect('free, for tools', run(f, 120), 119, 121);
// a picture that takes 25 ms on a screen with 120 Hz: every turn that is left must be used
f = make();
let n = 0;
for (const end = clock + 4000; clock < end; ) {
  press();
  if (f.due(clock)) (n++, (clock += 25));
  else clock += 1000 / 120;
}
expect('slow graphics card, pictures of 25 ms', Math.round(n / 4), 38, 40);
process.exitCode = faults ? 1 : 0;
