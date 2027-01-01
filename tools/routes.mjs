// node tools/routes.mjs   Checks all fixed ways and places of people, dogs, vehicles, coins, tasks and signs, and which of them can be reached on foot from the gates.
//
//   --game <folder>   another copy of game/        --step 0.35   highest step on a way (metres in 0.5 m)
//   --at x,y          what is in the way at one place
//   --band            how many places are blocked on each way, for each distance beside its middle
//
// The world is built by the first half of build_check.mjs. The lists of people come from the text of game.js, so a change there counts at once.
// Exit code 1 if something stands in a wall, a way crosses a wall or something is cut off.
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';

const HERE = path.join(import.meta.dirname, 'build_check.mjs');
registerHooks({
  load(url, context, next) {
    if (!url.endsWith('build_check.mjs?world')) return next(url, context);
    const text = fs.readFileSync(HERE, 'utf8'),
      cut = text.indexOf('// ---- roads of the open map');
    if (cut < 0) throw new Error('build_check.mjs has changed: the line "// ---- roads of the open map" is missing');
    return {
      format: 'module',
      shortCircuit: true,
      source: text.slice(0, cut) + '\nexport { G, GAME, M, THREE, around, batches, element, files, load, scene, solids, std };',
    };
  },
});
const warn = console.warn;
const { G, GAME, M, THREE, around, batches, element, files, load, scene, solids, std } = await import('./build_check.mjs?world');
for (const f of files.values()) for (const e of f.errors) console.log(`BUILD ${f.name}: ${e}`);
const args = process.argv.slice(2);
const STEP = args.includes('--step') ? +args[args.indexOf('--step') + 1] : 0.35;
const { hypot, abs, max, min, ceil, round, floor, cos, sin, atan2, PI } = Math;
const { rise, land } = G.land;
const { ROAD, GATES, LIST, INSIDE, TOUR, CAN, BOUND, FIELD, RED, centre } = G.campus;
const { inside, Batch, ccw, reseed, rnd, C, sign } = G.build;
const { side } = G.details;

// ---- walls and buildings as in game.js
const game = fs.readFileSync(path.join(GAME, 'game.js'), 'utf8');
const piece = (re, what) => {
  const m = re.exec(game);
  if (!m) throw new Error(`game.js has changed: ${what} not found`);
  return m[1];
};
G.details.buildRooms(scene, M, solids);
const { ROOMS } = G.details;
const s3 = side('sbp', 3);
solids.push([s3.P(0, 0.3, 0.9), s3.P(0, 7.6, 0.9)], [[5.6, -131.6], [6, -131.6]], [[35.5, 27.7], [38.5, 31.3]], [[41, 17.5], [42, 17.5]], [RED[7], RED[6]]);
const { Fleet, parkedWalls } = await load('vehicles.js');
for (const [x, y, u] of [[66, 143, [0.97, 0.24]], [26, 60, [0.6, 0.8]]])
  solids.push(...parkedWalls({ kind: 'bus', x, y, a: atan2(u[1], u[0]) }));
solids.push(...INSIDE);
const railway = await load('railway.js');
const blocks = [
  ...LIST.filter((b) => !b.base).map((b) => [b.p, b.h + 1.2, b]),
  ...around.b.map((b) => [b.slice(0, -1), 17]),
  ...(railway.BLOCKS || []),
].map(([p, h, b]) => {
  const c = centre(p);
  return { p, h, c, r: max(...p.map((q) => hypot(q[0] - c[0], q[1] - c[1]))) + 2, under: b?.under, id: b?.id || 'house' };
});

// ---- the parts of the game that are built with ctx. What cannot be built without a browser is named and left out
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
document.getElementById = document.querySelector = () => element();
Object.assign(document, { head: element(), querySelectorAll: () => [] });
const LV = { under: false };
const me = { x: 26, y: -205, h: 1.7, yaw: 0, pitch: 0, v: 0, mode: 'walk' };
const TL = { load: () => new THREE.Texture(), loadAsync: async () => new THREE.Texture() };
const left = [];
const PP = await load('athlete.js').then((a) => a.loadAthletes(TL)).catch((e) => (left.push('people: ' + e.message), []));
const ctx = {
  roofs: [], near2: [], THREE, scene, M, cam: new THREE.PerspectiveCamera(), cv: element(), me, key: {}, stick: {}, std, ui: element(),
  say() {}, beep() {}, PP, TL, wood: { wind: { value: 0 } }, solids, blocks, lv: LV, LIST, ROOMS, FIELD, RED, ROAD, BOUND, CAN, side, rnd, inside, ccw, Batch, C,
  sign, quality: () => 0, time: () => 0, endMatch() {}, fleet: new Fleet(scene, () => 0),
  canLamps: [0, 1].map(() => new THREE.PointLight()), light: { position: new THREE.Vector3() },
};
const built = {};
const make = async (name, f, get = (m) => m) => {
  try {
    const m = await load(f);
    reseed(2000);
    built[name] = (await get(m).build(ctx)) || {};
    built[name].module = m;
  } catch (e) {
    left.push(`${name}: ${e.message.slice(0, 90)}`);
  }
};
for (const [n, f] of [['signs', 'signs.js'], ['places', 'places.js'], ['parking', 'parking.js'], ['talk', 'fun/talk.js'], ['gate', 'fun/gate.js'], ['archfront', 'archfront.js'], ['canteen', 'canteen.js'], ['girlscanteen', 'girlscanteen.js'], ['football', 'sports/football.js'], ['ground', 'sports/ground.js']])
  if (fs.existsSync(path.join(GAME, f))) await make(n, f);
await make('parking 2', 'parking.js', (m) => m.second);
for (const [n, f] of [['openpark', 'openpark.js'], ['people', 'fun/people.js'], ['coins', 'fun/coins.js'], ['dogs', 'fun/dogs.js'], ['jobs', 'fun/jobs.js'], ['tasks', 'fun/tasks.js'], ['railway', 'railway.js'], ['talav', 'talav.js']])
  await make(n, f);
console.warn = warn;

// ---- walls near a place, in squares of 4 m
const seg = (x, y, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t);
};
const cells = new Map(), key = (x, y) => (floor(x / 4) + 5000) * 10000 + floor(y / 4) + 5000;
const put = (a, b, w) => {
  const n = ceil(hypot(b[0] - a[0], b[1] - a[1])) || 1, had = new Set();
  for (let i = 0; i <= n; i++)
    for (const ox of [-1.5, 1.5]) for (const oy of [-1.5, 1.5]) {
      const k = key(a[0] + ((b[0] - a[0]) * i) / n + ox, a[1] + ((b[1] - a[1]) * i) / n + oy);
      if (had.has(k)) continue;
      had.add(k);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push(w);
    }
};
for (const s of solids) if (s.lv !== 1) put(s[0], s[1], { a: s[0], b: s[1], r: 0.45 });
for (const b of blocks) if (!b.under) b.p.forEach((a, i) => { const e = b.p[(i + 1) % b.p.length]; put(a, e, { a, b: e, r: 0.7, id: b.id }); });
const houseAt = (x, y) => blocks.find((b) => abs(x - b.c[0]) < b.r && abs(y - b.c[1]) < b.r && inside(x, y, b.p) && !b.under?.(x, y, 1.7));
const fmt = (q) => q.map((v) => (+v).toFixed(1)).join(',');
// what is in the way at x,y. k = part of the distance that the game keeps
const wall = (x, y, k = 1) => {
  const h = houseAt(x, y);
  if (h) return `inside ${h.id}`;
  for (const w of cells.get(key(x, y)) || []) {
    const d = seg(x, y, w.a, w.b);
    if (d < w.r * k) return `${d.toFixed(2)} m from ${w.id || 'wall'} ${fmt(w.a)} to ${fmt(w.b)}`;
  }
  return '';
};
const side2 = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const crosses = (p, q) => (cells.get(key(...p)) || []).find((w) => side2(w.a, w.b, p) * side2(w.a, w.b, q) < 0 && side2(p, q, w.a) * side2(p, q, w.b) < 0);
if (args.includes('--at')) {
  const [x, y] = args[args.indexOf('--at') + 1].split(',').map(Number);
  console.log(`${x},${y}: height ${rise(x, y).toFixed(2)}, ${wall(x, y) || 'free'}`);
  process.exit(0);
}

// ---- (1) all ways and places
const P1 = [], W1 = []; // [name, x, y, must be reached on foot], [name, points, widest offset]
const spot = (name, x, y, reach = false) => { if (Number.isFinite(x + y) && x < 600) P1.push([name, x, y, reach]); };
const { WALK, BENCHES, GUARD, GUARD2 } = await load('places.js');
const archfront = await load('archfront.js');
const places = { WALK };
const paths = new Function('ROAD', 'archfront', 'places', `return ${piece(/const paths=(\[.*?\]),folk=/, 'const paths')}`)(ROAD, archfront, places);
paths.forEach((q, i) => W1.push([`walkers ${i}`, q, i === 2 ? 1.2 : 2.1]));
const groups = new Function('archfront', `return ${piece(/for\(const\[x,y,n\]of(\[\[.*?\]\])\)if/, 'the groups of people')}`)(archfront);
for (const [x, y, n] of groups) for (let i = 0; i < n; i++) spot(`group ${fmt([x, y])}`, x + cos((i / n) * 6.283) * 0.75, y + sin((i / n) * 6.283) * 0.75);
for (const m of game.matchAll(/put\((-?[\d.]+),(-?[\d.]+),/g)) spot('person', +m[1], +m[2]);
const tasks = await load('fun/tasks.js');
W1.push(['scooter ride', tasks.ROUTE, 0]);
tasks.RINGS.forEach((i) => spot(`ring ${i}`, ...tasks.ROUTE[i], true));
tasks.CARD_PLACES.forEach((q) => spot('ID card', ...q, true));
for (const q of tasks.PHOTOS) if (q.p) spot(`photo of ${q.t}`, ...q.p);
(await load('signs.js')).POSTS.forEach((q) => spot('signpost', ...q.at));
BENCHES.forEach((b) => spot('bench', ...b.p));
archfront.SEATS.forEach((b) => spot('bench under a tent', ...b.p));
spot('guard', GUARD[0], GUARD[1]);
spot('guard 2', GUARD2[0], GUARD2[1]);
spot('canteen', ...CAN, true);
for (const c of built.coins?.test?.C || []) spot('coin', c.x, c.y, true);
(built.dogs?.test?.homes?.() || []).forEach((q) => spot('dog', ...q, true));
const gates = await load('fun/gate.js');
spot('start', gates.START[0], gates.START[1], true);
for (const r of ROOMS) if (r.out) spot(`door ${r.id}`, r.out[0], r.out[1], true);
for (const [n, m] of Object.entries(built)) for (const p of m.play || []) spot(`${n} place`, p.x ?? p[0], p.y ?? p[1], true);
const quests = fs.readFileSync(path.join(GAME, 'ui/quests.js'), 'utf8');
for (const m of quests.matchAll(/(?:const|,)\s*(FOOD|COFFEE|KABADDI|PITCH)\s*=\s*\{x:(-?[\d.]+),y:(-?[\d.]+)/g)) spot(m[1], +m[2], +m[3], true);
// where a tour camera looks from is in the air; only its building must exist
for (const [id, where] of TOUR) if (!Array.isArray(where) && !LIST.some((b) => b.id === id)) console.log(`WRONG tour: no building ${id}`);

// --band: how many places are blocked on each way, for each distance beside its middle
if (args.includes('--band')) {
  for (const [name, q] of W1) {
    const line = [];
    for (let o = -3; o < 3.01; o += 0.3) {
      let n = 0;
      for (let i = 0; i < q.length - 1; i++) {
        const [a, b] = [q[i], q[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        for (let d = 0; d < l; d += 0.25) if (wall(a[0] + u[0] * d - u[1] * o, a[1] + u[1] * d + u[0] * o, 0.6)) n++;
      }
      line.push(`${o.toFixed(1)}:${n}`);
    }
    console.log(name, line.join(' '));
  }
  process.exit(0);
}

let wrong = 0;
const soft = /bench|signpost|guard|photo/; // these are walls themselves
const seen = new Map();
const report = (name, text) => { const k = name + text.replace(/^[\d.]+ m from /, ''); if (!seen.has(k)) { seen.set(k, 1); wrong++; console.log(`WRONG ${name}: ${text}`); } };
for (const [name, x, y] of P1) {
  const w = soft.test(name) ? (houseAt(x, y) ? 'inside ' + houseAt(x, y).id : '') : wall(x, y, 0.6);
  if (w) report(name, `${fmt([x, y])} ${w}`);
  if (!soft.test(name)) for (let k = 0; k < 8; k++) { const d = abs(rise(x + cos(k * 0.785) * 0.4, y + sin(k * 0.785) * 0.4) - rise(x, y)); if (d > STEP) { report(name, `${fmt([x, y])} stands at an edge of ${d.toFixed(2)} m`); break; } }
}
let metres = 0;
for (const [name, q, wide] of W1)
  for (const o of wide ? [-wide, -wide / 2, 0, wide / 2, wide] : [0]) {
    let last = null, bad = '';
    for (let i = 0; i < q.length - 1; i++) {
      const [a, b] = [q[i], q[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let d = 0; d < l; d += 0.5) {
        const p = [a[0] + u[0] * d - u[1] * o, a[1] + u[1] * d + u[0] * o], w = wall(...p, 0.5), h = rise(...p), c = last && d > 0 && crosses(last.p, p);
        metres += 0.5;
        const now = w ? w.replace(/^[\d.]+ m from /, '') : c ? `crosses ${fmt(c.a)} to ${fmt(c.b)}` : last && d > 0 && abs(h - last.h) > STEP ? `step of ${abs(h - last.h).toFixed(2)} m` : '';
        if (now && now !== bad) report(`${name}, ${o.toFixed(1)} m beside the middle`, `at ${fmt(p)} ${now}`);
        bad = now;
        last = { p, h };
      }
    }
  }

// ---- (2) on foot from each gate, squares of 0.5 m
const N = 0.5, X0 = -230, Y0 = -290, NX = 920, NY = 1500, state = new Uint8Array(NX * NY); // 0 = not asked, 1 = free, 2 = shut
const pos = (k) => [X0 + (k % NX) * N, Y0 + floor(k / NX) * N], cell = (x, y) => round((x - X0) / N) + round((y - Y0) / N) * NX;
const open = (k) => (state[k] ||= wall(...pos(k), 0.9) ? 2 : 1) === 1;
const flood = (x, y) => {
  const got = new Uint8Array(NX * NY), Q = [];
  for (let r = 0; r < 8 && !Q.length; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = cell(x, y) + i + j * NX; if (!Q.length && open(k)) { Q.push(k); got[k] = 1; } }
  for (const k of Q) {
    const i = k % NX, j = floor(k / NX);
    if (i < 1 || j < 1 || i > NX - 2 || j > NY - 2) continue;
    for (const o of [1, -1, NX, -NX]) if (!got[k + o] && open(k + o) && !crosses(pos(k), pos(k + o))) { got[k + o] = 1; Q.push(k + o); }
  }
  return { got, n: Q.length };
};
const goals = [...GATES.map(([n, x, y]) => [n, x, y]), ...P1.filter((p) => p[3])];
const from = GATES.filter((g) => g[0] !== 'Side gate').map(([n, x, y]) => [n, flood(x, y)]);
const reach = (got, x, y, far) => { for (let j = -far; j <= far; j++) for (let i = -far; i <= far; i++) if (got[cell(x, y) + i + j * NX]) return true; return false; };
let cut = 0;
const shut = new Map();
for (const [name, x, y] of goals) {
  const no = from.filter(([, f]) => !reach(f.got, x, y, /door|[Gg]ate/.test(name) ? 4 : 3)).map(([n]) => n);
  if (no.length) { cut++; shut.set(`${name} ${fmt([x, y])}`, no); }
}
for (const [n, no] of shut) console.log(`CUT OFF ${n} from ${no.length === from.length ? 'every gate' : no.join(', ')}`);
for (const l of left) console.log(`not built here: ${l}`);
console.log(`${P1.length} places, ${W1.length} ways (${round(metres)} m) and ${goals.length} goals from ${from.length} gates (${from.map(([n, f]) => `${n} ${round(f.n / 4)} m2`).join(', ')}): ${wrong} wrong, ${cut} cut off`);
process.exit(wrong || cut ? 1 : 0);
