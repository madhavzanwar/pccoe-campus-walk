// Keeps the game smooth. "Auto" picks a level for the graphics card, measures the real time of each picture and changes the level:
// first the number of dots (cheap, nobody notices the change), then the quality. It goes up again only when there is clear room, and the good level is remembered on this device.
// A choice in the settings always wins: then nothing is measured or changed.
import { extra, warm, warmShadows } from './speed.js';
import { preparePost } from './post.js';
import { store as S, save } from './ui/store.js';

// [quality in game.js, part of its usual sharpness, draw the shadows again every n pictures]
const L = [
  [0, 1, 2],
  [0, 0.82, 2],
  [1, 1, 2],
  [1, 0.82, 3],
  [1, 0.68, 3],
  [2, 1, 4],
  [2, 0.8, 6],
  [2, 0.65, 8],
  [2, 0.5, 10],
];
const PINNED = [0, 2, 5]; // levels of High, Medium and Low in the settings
const FIRST = { strong: 0, middle: 2, unknown: 3, weak: 5, soft: 7 };

// How strong is the card? Only for the first start: after that the measured level counts
export function strength(name, touch = false) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 'soft';
  if (touch || /adreno|mali|powervr|videocore|xclipse|tegra/i.test(name)) return 'weak';
  if (/nvidia|geforce|quadro/i.test(name)) {
    if (/rtx|titan|gtx (10[678]|16[56]\d ti|166|9[78]0)/i.test(name)) return 'strong';
    if (/gtx (1[06]5|9[56]0)|mx ?[45]\d\d|t[5-9]\d\d|t1000/i.test(name)) return 'middle';
    return 'weak';
  }
  if (/radeon|amd|ati /i.test(name)) {
    if (/rx (5[67]00|6[4-9]\d\d|[79]\d\d\d)/i.test(name)) return 'strong';
    if (/rx (4[678]0|5[5-9]0|vega)|[678][4-9]0m|8[0-9]0s/i.test(name)) return 'middle';
    return 'weak';
  }
  if (/arc/i.test(name)) return /arc.{0,6}[ab][3-7]\d0/i.test(name) ? 'strong' : 'middle';
  if (/iris.{0,5} xe/i.test(name)) return 'middle';
  if (/intel/i.test(name)) return 'weak';
  if (/apple m\d+ (pro|max|ultra)/i.test(name)) return 'strong';
  if (/apple/i.test(name)) return 'middle';
  return 'unknown';
}

// The decisions, without a browser, so that tools/perf_test.mjs can test them.
// cost(level) = work of the card for one picture, compared with the other levels. set(level, up) = change it.
export function makeAuto({ cost, set, levels = L }) {
  const a = { at: 0, top: 0, bad: 0, good: 0, tried: -1e9, changed: -1e9 },
    last = levels.length - 1;
  const change = (k, now) => {
    const up = k < a.at;
    a.at = k;
    a.changed = now;
    a.bad = a.good = 0;
    if (up) a.tried = now;
    set(k, up);
  };
  // the next level down that needs less than 1/need of the work, but not more than three steps at once
  const lower = (need) => {
    for (let k = a.at + 1; k < Math.min(last, a.at + 3); k++) if (cost(k) <= cost(a.at) / need) return k;
    return Math.min(last, a.at + 3);
  };
  // One second of play. real = usual time between two pictures, plan = the time that was planned, both in ms.
  // gpu = time of the graphics card for one picture (0 = not known), cpu = time of the processor
  a.second = (now, { real, plan, gpu, cpu }) => {
    if (now - a.changed < 700) return;
    const goal = Math.min(plan, 34),
      rate = real / plan,
      slow = rate > 1.22;
    // while nothing moves fewer pictures are drawn, so a card that is far too slow is seen only in its own time
    if (slow || gpu > 36) {
      a.good = 0;
      const known = gpu > 0,
        card = !known || gpu > goal * 0.6;
      // Both have time, and still few pictures: the browser saves power or something else works. Nothing here would help
      if (known && !card && cpu < plan * 0.6) return;
      if (++a.bad < (rate > 1.8 ? 1 : slow ? 2 : 3) || a.at === last) return;
      // the processor is the slow part: fewer dots do not help it, fewer things do
      if (!card) {
        const k = levels.findIndex((l) => l[0] > levels[a.at][0]);
        if (k > 0) change(k, now);
        return;
      }
      // it was too much a short time after going up: never try that level again
      if (now - a.tried < 30000) a.top = a.at + 1;
      const need = Math.max(1.12, Math.min(slow ? rate : 9, known ? gpu / (goal * 0.8) : 9));
      return change(lower(need), now);
    }
    a.bad = 0;
    if (rate > 1.1) return;
    a.good++;
    const k = a.at - 1;
    if (k < a.top || k < 0 || !gpu || a.good < 10 || now - a.changed < 15000) return;
    const more = gpu * (cost(k) / cost(a.at));
    if (more < 12 && cpu < 10) change(k, now);
  };
  return a;
}

export function perf(G) {
  const R = G.R,
    gl = R.getContext(),
    x = gl.getExtension('WEBGL_debug_renderer_info'),
    name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
    touch = matchMedia('(pointer:coarse)').matches,
    kind = strength(name, touch),
    soft = kind === 'soft';
  let on = true, // Auto
    every = 1,
    n = 0;
  R.shadowMap.autoUpdate = false;

  // ---- the levels
  const cost = (k) => {
    const [q, part] = L[k],
      p = G.dots(q, part),
      million = (innerWidth * innerHeight * p * p) / 1e6;
    return [0.9, 0.55, 0.4][q] + [2.2, 1.1, 0.85][q] * million;
  };
  let now_ = null;
  const level = (k) => {
    every = extra.every = L[k][2];
    extra.low = L[k][0];
    if (now_ !== k) G.setQ(L[k][0], L[k][1]);
    now_ = k;
    R.shadowMap.needsUpdate = true;
  };
  let told = false,
    going = false;
  const auto = makeAuto({
    cost,
    set(k, up) {
      const was = now_;
      clear();
      if (up && L[k][0] !== L[was][0]) return rise(k);
      level(k);
      if (L[k][0] > L[was][0] && !told) {
        told = true;
        G.ctx.say('Graphics lowered to keep it smooth', 2);
      }
    },
  });
  // A better quality has new shaders. They are made first, the picture changes when all are ready
  const rise = async (k) => {
    going = true;
    preparePost(R, G.post(L[k][0]));
    for (let i = 0; i < 200 && warm(R); i++) await new Promise((r) => setTimeout(r, 50));
    going = false;
    if (on && auto.at === k) level(k);
    auto.changed = auto.tried = performance.now();
    clear();
  };

  // ---- remembered on this device
  const DAY = 864e5,
    old = S.auto?.card === name && L[S.auto.at] ? S.auto : null;
  const start = () => {
    auto.top = old && Date.now() - old.day < 14 * DAY ? Math.min(old.top || 0, L.length - 1) : 0;
    return old ? Math.max(auto.top, old.at) : FIRST[kind];
  };
  let kept = old ? old.at + ',' + old.top : '';
  const remember = () => {
    const k = auto.at + ',' + auto.top;
    if (!on || k === kept || soft) return;
    kept = k;
    S.auto = { card: name, at: auto.at, top: auto.top, day: Date.now() };
    save();
  };

  // ---- measuring
  const real = [], // ms between the pictures of this second
    gpu = [], // the last times of the graphics card
    cpu = [];
  let before = 0,
    plan = 0,
    sum = 0,
    checks = 0,
    asked = null;
  const clear = () => {
    real.length = gpu.length = cpu.length = sum = before = 0;
  };
  const middle = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0);
  // how long the card works on the picture that was just sent: a mark behind it, asked for every few ms
  const ask = () => {
    if (asked || document.hidden) return;
    const t = performance.now();
    asked = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!asked) return;
    const look = () => {
      const s = gl.clientWaitSync(asked, gl.SYNC_FLUSH_COMMANDS_BIT, 0),
        d = performance.now() - t;
      if (s === gl.TIMEOUT_EXPIRED && d < 1000) return void setTimeout(look, 1);
      gl.deleteSync(asked);
      asked = null;
      if (s === gl.WAIT_FAILED || document.hidden) return;
      gpu.push(d);
      if (gpu.length > 9) gpu.shift();
    };
    setTimeout(look, 1);
  };
  const idle = () => !on || going || G.ctx.deep || document.hidden || !document.getElementById('start').hidden;
  const picture = () => {
    const t = performance.now(),
      gap = t - before,
      first = !before;
    before = t;
    if (idle()) return clear();
    if (n % 6 === 0) queueMicrotask(ask);
    const p = G.frames.plan(t),
      same = p === plan;
    plan = p;
    // the pace has just changed, or the game was away
    if (first || !same || gap > 1500) return void (real.length = sum = 0);
    real.push(gap);
    cpu.push(G.work || 0);
    sum += gap;
    if (sum < 900 || (real.length < 8 && sum < 2000)) return;
    // the slowest eighth does not count: a door that opens is no reason for a worse picture
    const l = real.sort((a, b) => a - b).slice(0, Math.max(3, Math.ceil(real.length * 0.87))),
      usual = l.reduce((a, b) => a + b, 0) / l.length;
    // while the campus is still being built only the card itself is judged
    auto.second(t, { real: G.busy ? p : usual, plan: Math.max(p, Math.min(20, G.frames.screen)), gpu: gpu.length > 2 ? middle(gpu) : 0, cpu: middle(cpu) });
    real.length = cpu.length = sum = 0;
    if (++checks % 20 === 0 && t - auto.changed > 20000) remember();
  };

  // One step for each picture of the main camera. A fast turn asks for new shadows at once: cull.js leaves out the shadows of things far outside the view
  const was = G.scene.onBeforeRender,
    eye = new Float32Array(3);
  G.scene.onBeforeRender = function (r, s, c, ...q) {
    was?.call(this, r, s, c, ...q);
    if (c !== G.cam || extra.on) return;
    picture();
    const e = c.matrixWorld.elements,
      turn = e[8] * eye[0] + e[9] * eye[1] + e[10] * eye[2] < Math.cos((extra.every * 3.2) / 57.3);
    if ((n++ % every === 0 || turn) && !G.ctx.deep) {
      R.shadowMap.needsUpdate = true;
      eye[0] = e[8];
      eye[1] = e[9];
      eye[2] = e[10];
    }
  };

  const set = (q) => {
    const a = q === 'auto';
    if (a && on && now_ !== null) return;
    on = a;
    clear();
    if (on) auto.at = start();
    level(on ? auto.at : (PINNED[Number(q)] ?? 5));
  };
  set(S.quality);

  // All lamps stay on every device: with fewer lamps here than in the table tennis room, 29 programs were made again at its door
  // Shaders are opened a few at a time, so the first look at something new does not stop the game
  const prepare = () => {
    setTimeout(prepare, warm(R) ? 60 : 1500);
  };
  setTimeout(prepare, 500);
  G.ready.then(async () => {
    await new Promise((r) => setTimeout(r, 300));
    warmShadows(R, G.scene, G.cam);
    // the shaders of the next lower quality: then a change of level is only a change
    if (on && now_ < 5) preparePost(R, G.post(L[now_][0] + 1));
  });
  addEventListener('pagehide', remember);

  return {
    set,
    stop: () => {
      on = false;
    },
    soft,
    name,
    kind,
    get level() {
      return now_;
    },
    get auto() {
      return on;
    },
    state: auto,
  };
}
