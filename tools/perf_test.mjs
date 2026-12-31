// Tests the choice of the graphics level (game/perf.js) with computers that exist only as numbers.
//   node tools/perf_test.mjs
import fs from 'node:fs';
const code = fs.readFileSync(new URL('../game/perf.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '');
const { makeAuto, strength } = await import('data:text/javascript,' + encodeURIComponent(code));
let faults = 0;
const ok = (name, good, ...x) => {
  if (!good) faults++;
  console.log(good ? 'ok   ' : 'FAULT', name, ...x);
};
const L = [[0, 1], [0, 0.82], [1, 1], [1, 0.82], [1, 0.68], [2, 1], [2, 0.8], [2, 0.65], [2, 0.5]],
  MP = [2.07, 1.7, 0.9],
  cost = (k) => [0.9, 0.55, 0.4][L[k][0]] + [2.2, 1.1, 0.85][L[k][0]] * MP[L[k][0]] * L[k][1] ** 2;
// a card that needs `power` ms for one unit of work, and a processor that needs `cpu` ms at high quality
const play = ({ power, cpu = 6, from, seconds = 120, top = 0, gpuKnown = true, still = false, saver = false, wave = 0 }) => {
  let now = 0;
  const way = [from],
    a = makeAuto({ cost, levels: L, set: (k) => way.push(k) });
  a.at = from;
  a.top = top;
  let shown = 0;
  while (now < seconds * 1000) {
    const gpu = cost(a.at) * power * (1 + wave * Math.sin(now / 3000)),
      c = cpu * [1, 0.8, 0.65][L[a.at][0]],
      need = Math.max(gpu, c, still || saver ? 33.3 : 0),
      real = Math.ceil(need / 16.67 - 0.01) * 16.67;
    now += 1000;
    if (now === 6000) shown = real;
    a.second(now, { real, plan: still ? 33.3 : 16.67, gpu: gpuKnown ? gpu + 2 : 0, cpu: c });
  }
  return { a, way, shown };
};
let r = play({ power: 2, from: 0 });
ok('strong card stays on High', r.way.join() === '0', r.way);
r = play({ power: 9, from: 0 });
ok('weak card is smooth after 6 seconds', r.shown < 17, r.way, r.shown);
r = play({ power: 25, from: 0 });
ok('very weak card gets low', r.a.at >= 6, r.way);
r = play({ power: 1.5, from: 5, seconds: 400 });
ok('a strong card that started low goes up to High', r.a.at === 0, r.way);
for (const power of [3, 4, 5, 6, 7, 8, 10, 13])
  for (const from of [0, 2, 5]) {
    r = play({ power, from, seconds: 1200, wave: 0.12 });
    // up and down again at most once for each level
    const turns = r.way.slice(2).filter((k, i) => Math.sign(k - r.way[i + 1]) !== Math.sign(r.way[i + 1] - r.way[i])).length;
    ok(`does not flip up and down, card ${power}, start ${from}`, turns <= 2 && r.way.length < 9, r.way.join('>'));
  }
r = play({ power: 6, from: 0, gpuKnown: false });
ok('works without a time of the card', r.shown < 17 && r.a.at > 0, r.way);
r = play({ power: 2, from: 2, saver: true });
ok('a browser that saves power is no reason to go down', r.way.join() === '2', r.way);
r = play({ power: 2, cpu: 24, from: 0 });
ok('slow processor: fewer things, not fewer dots', r.a.at === 2 || r.a.at === 5, r.way);
r = play({ power: 3, from: 2, still: true, seconds: 60 });
ok('standing still is not slow', r.a.at <= 2, r.way);
r = play({ power: 14, from: 0, still: true });
ok('a card that is far too slow is seen also while standing', r.a.at > 0, r.way);
r = play({ power: 2, from: 3, top: 3, seconds: 600 });
ok('never above the level that was too much', r.a.at === 3, r.way);
for (const [name, want] of [
  ['ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'weak'],
  ['ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x000046A8) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'middle'],
  ['ANGLE (NVIDIA, NVIDIA GeForce MX130 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'weak'],
  ['ANGLE (NVIDIA, NVIDIA GeForce MX450 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'middle'],
  ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 (0x00001F91) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'middle'],
  ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)', 'strong'],
  ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3050 Laptop GPU Direct3D11 vs_5_0 ps_5_0, D3D11)', 'strong'],
  ['ANGLE (AMD, AMD Radeon(TM) Vega 8 Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'weak'],
  ['ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'weak'],
  ['ANGLE (AMD, AMD Radeon 780M Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'middle'],
  ['ANGLE (AMD, AMD Radeon RX 6600 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'strong'],
  ['ANGLE (Intel, Intel(R) Arc(TM) A750 Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'strong'],
  ['ANGLE (Apple, ANGLE Metal Renderer: Apple M5 Pro, Unspecified Version)', 'strong'],
  ['Apple GPU', 'middle'],
  ['Mali-G57 MC2', 'weak'],
  ['WebKit WebGL', 'unknown'],
])
  ok(want + ': ' + name.slice(0, 70), strength(name) === want, strength(name));
console.log(faults ? faults + ' FAULTS' : 'all right');
process.exit(faults ? 1 : 0);
