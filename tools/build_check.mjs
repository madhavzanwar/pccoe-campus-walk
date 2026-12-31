// npm run build-check   Builds the campus and everything round it in node, without a browser and without a graphics card, and looks for mistakes.
//
//   npm run build-check                      errors, then one line for each file, those with the most to look at first
//   npm run build-check -- --file near/west  all meshes and all places of one file. For near/ and bld/ the paving and the trees are not built, which is faster
//   --high 0.12   things on a road may be this high (metres)      --edge 0.5   a thing counts when it is this far on the road
//   --game <folder>   another copy of game/
//
// ERROR lines give exit code 1: code that stops, positions that are no number, things in front of a gate.
// All other numbers are for you to judge: a parked scooter at the edge of a road is right, a house on it is not. --file shows the places as x,y (height).
// Not built here: the parts that game.js makes itself (cars, benches, lamps) and the modules with build(ctx), such as games, signs, railway, lake.
// Heights are metres above the ground at that place, as in the code of the game.
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'acorn';

const t00 = performance.now();
const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const GAME = path.resolve(option('--game', path.join(ROOT, 'game')));
const HIGH = +option('--high', 0.12);
const EDGE = +option('--edge', 0.5);
const ONLY = option('--file', '')
  .replace(/^game\//, '')
  .replace(/\.js$/, '');

// ---- what each file did
const files = new Map();
const file = (name) => {
  if (!files.has(name)) files.set(name, { name, tris: 0, ms: 0, meshes: [], errors: [], looks: [], solids: 0 });
  return files.get(name);
};
let now = null; // the file that is building
let since = 0;
// time of the processor, so the numbers are the same when the computer is busy
const clock = () => process.cpuUsage().user / 1000;
// Time and solids go to the file that is building. A file in near/ keeps the clock until the next one starts, because its meshes are made after its build().
const solids = [];
let solidsFrom = 0;
const solidOwner = [];
const start = (name) => {
  const t = clock();
  if (now) {
    now.ms += t - since;
    for (; solidsFrom < solids.length; solidsFrom++) solidOwner[solidsFrom] = now;
    now.solids = solidOwner.filter((o) => o === now).length;
  }
  now = name ? file(name) : null;
  since = clock();
};
globalThis.__file = start;
const fail = (name, text) => {
  const f = file(name);
  if (!f.errors.includes(text)) f.errors.push(text);
};
const look = (name, what, n, text) => file(name).looks.push([what, n, text]);
for (const kind of ['warn', 'error']) {
  console[kind] = (...q) => {
    const text = q.map(String).join(' ').split('\n')[0];
    if (/Multiple instances of Three/.test(text)) return;
    if (kind === 'error') fail(now?.name || 'loading', text.slice(0, 200));
    else look(now?.name || 'loading', 'warnings', 1, text.slice(0, 200));
  };
}

// ---- loading. A file in near/ with a mistake is left out, so that the others can still be checked
const three = pathToFileURL(path.join(ROOT, 'node_modules/three/build/three.module.js')).href;
registerHooks({
  resolve(name, context, next) {
    if (name === 'three') return { url: three, shortCircuit: true };
    if (name.startsWith('three/addons/'))
      return { url: pathToFileURL(path.join(ROOT, 'node_modules/three/examples/jsm', name.slice(13))).href, shortCircuit: true };
    if (name === 'n8ao')
      return { url: pathToFileURL(path.join(ROOT, 'node_modules/n8ao/dist/N8AO.js')).href, shortCircuit: true };
    return next(name, context);
  },
  load(url, context, next) {
    if (url.startsWith('file:') && url.includes('/node_modules/') && url.endsWith('.js'))
      return next(url, { ...context, format: 'module' });
    const f = url.startsWith('file:') ? path.relative(GAME, fileURLToPath(url)) : '..';
    if (f.startsWith('..') || !f.endsWith('.js')) return next(url, context);
    let source = fs.readFileSync(path.join(GAME, f), 'utf8');
    const name = f.replace(/\.js$/, '').replaceAll('\\', '/');
    if (name.startsWith('near/')) {
      try {
        parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
        source = source.replace(
          /export function build\(/,
          `export function build(...a) {__file('${name}');return build_(...a)}\nfunction build_(`,
        );
      } catch (e) {
        fail(name, `line ${e.loc?.line}: ${e.message}. The file was left out`);
        source = [...source.matchAll(/^export (?:const|let|function) (\w+)/gm)]
          .map((m) => `export const ${m[1]}=${m[1] === 'build' ? '()=>{}' : '[]'};`)
          .join('\n');
      }
    }
    return { format: 'module', source, shortCircuit: true };
  },
});

// ---- the parts of a browser that the files ask for. The canvas knows where text goes, and paints plain shapes when somebody reads it (hood.js asks its map picture where houses and roads are)
const WIDE = {
  i: 0.24,
  j: 0.24,
  l: 0.24,
  ' ': 0.28,
  '.': 0.28,
  ',': 0.28,
  t: 0.3,
  f: 0.3,
  r: 0.36,
  I: 0.28,
  m: 0.86,
  w: 0.75,
  M: 0.83,
  W: 0.94,
  "'": 0.2,
  '-': 0.33,
  '/': 0.28,
  '|': 0.26,
};
const textWidth = (text, font) => {
  let w = 0;
  for (const ch of String(text)) w += WIDE[ch] ?? (/[A-Z&]/.test(ch) ? 0.69 : /\p{M}/u.test(ch) ? 0 : 0.55);
  return w * (+/([\d.]+)px/.exec(font)?.[1] || 10) * (/bold|[6-9]00/.test(font) ? 1.05 : 1);
};
class Paper {
  constructor(canvas) {
    Object.assign(this, {
      canvas,
      font: '10px sans-serif',
      textAlign: 'start',
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      globalAlpha: 1,
    });
    this.m = [1, 0, 0, 1, 0, 0];
    this.box = null; // clip
    this.old = [];
    this.todo = [];
    this.way = [];
  }
  save() {
    this.old.push([this.m, this.box, this.font, this.textAlign, this.fillStyle, this.strokeStyle, this.lineWidth]);
  }
  restore() {
    if (this.old.length)
      [this.m, this.box, this.font, this.textAlign, this.fillStyle, this.strokeStyle, this.lineWidth] = this.old.pop();
  }
  transform(a, b, c, d, e, f) {
    const [A, B, C, D, E, F] = this.m;
    this.m = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  setTransform(...q) {
    this.m = q.length === 6 ? q : [1, 0, 0, 1, 0, 0];
  }
  resetTransform() {
    this.setTransform();
  }
  translate(x, y) {
    this.transform(1, 0, 0, 1, x, y);
  }
  scale(x, y) {
    this.transform(x, 0, 0, y, 0, 0);
  }
  rotate(a) {
    this.transform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0);
  }
  at(x, y) {
    const m = this.m;
    return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  }
  beginPath() {
    this.way = [];
  }
  moveTo(x, y) {
    this.way.push([this.at(x, y)]);
  }
  lineTo(x, y) {
    if (!this.way.length) return this.moveTo(x, y);
    this.way.at(-1).push(this.at(x, y));
  }
  closePath() {
    const w = this.way.at(-1);
    if (w) w.push(w[0]);
  }
  rect(x, y, w, h) {
    this.way.push([this.at(x, y), this.at(x + w, y), this.at(x + w, y + h), this.at(x, y + h), this.at(x, y)]);
  }
  arc(x, y, r) {
    this.way.push(Array.from({ length: 13 }, (_, i) => this.at(x + r * Math.cos(i * 0.5236), y + r * Math.sin(i * 0.5236))));
  }
  clip() {
    const p = this.way.flat();
    if (p.length)
      this.box = [
        Math.min(...p.map((q) => q[0])),
        Math.min(...p.map((q) => q[1])),
        Math.max(...p.map((q) => q[0])),
        Math.max(...p.map((q) => q[1])),
      ];
  }
  note(f) {
    if (this.canvas.read) f();
    else if (this.todo.length < 60000) this.todo.push(f);
  }
  fill() {
    const w = this.way,
      v = red(this.fillStyle);
    if (v !== null) this.note(() => paintFill(this.canvas, w, v));
  }
  fillRect(x, y, w, h) {
    const keep = this.way;
    this.way = [];
    this.rect(x, y, w, h);
    this.fill();
    this.way = keep;
  }
  stroke() {
    const w = this.way,
      v = red(this.strokeStyle),
      r = (this.lineWidth * Math.abs(this.m[0] || 1)) / 2;
    if (v !== null) this.note(() => paintLine(this.canvas, w, v, r));
  }
  measureText(t) {
    return { width: textWidth(t, this.font) };
  }
  fillText(t, x, y, max) {
    if (!this.box || !now) return;
    let w = textWidth(t, this.font);
    if (max) w = Math.min(w, max);
    const a = x - (this.textAlign === 'center' ? w / 2 : /right|end/.test(this.textAlign) ? w : 0),
      [l] = this.at(a, y),
      [r] = this.at(a + w, y),
      wide = this.box[2] - this.box[0],
      over = Math.max(this.box[0] - Math.min(l, r), Math.max(l, r) - this.box[2]);
    if (over > wide * 0.05)
      look(now.name, 'signs too narrow for their text', 1, `"${t}" is ${Math.round((over / wide) * 100)}% of the sign too wide`);
  }
  getImageData(x, y, w, h) {
    const c = this.canvas;
    c.px ||= new Uint8Array(c.width * c.height);
    c.read = true;
    for (const f of this.todo) f();
    this.todo = [];
    const data = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) data.fill(c.px[(y + j) * c.width + x + i] || 0, (j * w + i) * 4, (j * w + i) * 4 + 3);
    return { data, width: w, height: h };
  }
}
for (const k of [
  'strokeRect',
  'clearRect',
  'ellipse',
  'quadraticCurveTo',
  'bezierCurveTo',
  'arcTo',
  'roundRect',
  'strokeText',
  'drawImage',
  'putImageData',
  'setLineDash',
])
  Paper.prototype[k] = () => {};
for (const k of ['createLinearGradient', 'createRadialGradient', 'createPattern', 'createConicGradient'])
  Paper.prototype[k] = () => ({ addColorStop() {}, setTransform() {} });
Paper.prototype.createImageData = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
const red = (c) => (typeof c === 'string' && /^#/.test(c) ? parseInt(c.length < 6 ? c[1] + c[1] : c.slice(1, 3), 16) : null);
function paintFill(c, way, v) {
  const lines = way.flatMap((p) => p.map((a, i) => [a, p[(i + 1) % p.length]]).filter(([a, b]) => a[1] !== b[1]));
  if (!lines.length) return;
  let y0 = 1e9,
    y1 = -1e9;
  for (const [a] of lines) [y0, y1] = [Math.min(y0, a[1]), Math.max(y1, a[1])];
  for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y < Math.min(c.height, y1 + 0.5); y++) {
    const X = [];
    for (const [a, b] of lines)
      if (a[1] > y + 0.5 !== b[1] > y + 0.5) X.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2)
      c.px.fill(
        v,
        y * c.width + Math.max(0, Math.min(c.width, Math.round(X[k]))),
        y * c.width + Math.max(0, Math.min(c.width, Math.round(X[k + 1]))),
      );
  }
}
function paintLine(c, way, v, r) {
  for (const p of way)
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b] = [p[i], p[i + 1]],
        X = b[0] - a[0],
        Y = b[1] - a[1],
        L = X * X + Y * Y || 1;
      for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1]) - r)); y <= Math.min(c.height - 1, Math.max(a[1], b[1]) + r); y++)
        for (
          let x = Math.max(0, Math.floor(Math.min(a[0], b[0]) - r));
          x <= Math.min(c.width - 1, Math.max(a[0], b[0]) + r);
          x++
        ) {
          const t = Math.max(0, Math.min(1, ((x + 0.5 - a[0]) * X + (y + 0.5 - a[1]) * Y) / L));
          if ((a[0] + X * t - x - 0.5) ** 2 + (a[1] + Y * t - y - 0.5) ** 2 < r * r) c.px[y * c.width + x] = v;
        }
    }
}
const element = () => {
  const c = {
    width: 300,
    height: 150,
    style: {},
    addEventListener() {},
    removeEventListener() {},
    append() {},
    setAttribute() {},
    getContext: () => (c.paper ||= new Paper(c)),
  };
  return c;
};
Object.assign(globalThis, {
  window: globalThis,
  self: globalThis,
  innerWidth: 1200,
  innerHeight: 700,
  devicePixelRatio: 1,
  addEventListener() {},
  dispatchEvent() {},
  requestAnimationFrame: () => 0,
  localStorage: {},
  location: { search: '', hash: '', protocol: 'http:', origin: '' },
  Image: class {},
  document: {
    createElement: element,
    createElementNS: element,
    getElementById: () => null,
    addEventListener() {},
    body: element(),
  },
  fetch: async (f) => {
    const body = fs.readFileSync(path.join(GAME, String(f)));
    return {
      ok: true,
      json: async () => JSON.parse(body),
      arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.length),
    };
  },
});

// ---- build. The order and the start numbers of the dice are those of game.js
const load = (f) => import(pathToFileURL(path.join(GAME, f)).href);
const step = (name, fn) => {
  start(name);
  try {
    return fn();
  } catch (e) {
    const at = /\/([\w/]+\.js):(\d+)/.exec((e.stack || '').split('\n').find((l) => l.includes(GAME)) || '');
    fail(now?.name || name, `${e.message} (${at ? at[1] + ':' + at[2] : 'no place'})`);
  }
};
let G;
try {
  // in the order of game.js: files that import each other work in one order and not in another
  const names = [
    'land',
    'speed',
    'look',
    'build',
    'lay',
    'hood',
    'near',
    'floor',
    'gates',
    'trees',
    'campus',
    'details',
    'parking',
    'street',
  ];
  const all = [];
  for (const n of names) all.push(await load(n + '.js'));
  G = Object.fromEntries(names.map((n, i) => [n, all[i]]));
} catch (e) {
  const at = /([\w/]+\.js):(\d+)/.exec((e.stack || '').replaceAll('file://' + GAME + '/', ''));
  console.log(
    `ERROR the files do not load: ${e.message}${at ? ` (${at[0]})` : ''}.${/before initialization/.test(e.message) ? ' Files that import each other: use the imported name inside a function, not at the top of the file' : ''}`,
  );
  process.exit(1);
}
const loaded = performance.now();
if (args.includes('--load')) process.exit(0); // check.mjs only wants to know if the files load
const THREE = await import(three);
const { rise } = G.land;
const { W } = G.hood;
const around = JSON.parse(fs.readFileSync(path.join(GAME, 'around.json')));
const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
const M = Object.fromEntries(
  ['paint', 'glass', 'lit', 'bark', 'solar', 'asphalt', 'grass', 'paver', 'soil', 'plain', 'line'].map((k) => [k, std()]),
);
const tG = { map: new THREE.Texture(), normalMap: new THREE.Texture() };
const scene = new THREE.Scene();
// every mesh remembers which file made it
const owner = new Map();
const add = scene.add;
let building = null; // buildCampus goes through bld/ one by one, and ends each with the mesh "<id> glass"
scene.add = function (...q) {
  for (const o of q) {
    if (building) {
      building.push(o);
      const id = /^(\w+) glass$/.exec(o.name)?.[1];
      if (id) {
        const f = 'bld/' + id;
        for (const m of building) owner.set(m, f);
        building.length = 0;
        const t = clock();
        file(f).ms += t - since;
        since = t;
      }
    } else if (now) owner.set(o, now.name);
  }
  return add.apply(this, q);
};
const batches = {}; // the shared batches of floor.js: which file added which faces
const spans = []; // [file, from, to] in pr.i
let last = 0;
const share = (name) => {
  if (!batches.pr) return;
  spans.push([name, last, batches.pr.i.length]);
  last = batches.pr.i.length;
};
step('campus', () => {
  G.parking.prepare();
  building = [];
  G.campus.buildCampus(scene, M);
});
for (const m of building || []) owner.set(m, 'campus');
building = null;
G.build.reseed(1001);
step('hood', () => {
  const n = scene.children.length;
  G.hood.buildLand({ scene, std, tG });
  for (const m of scene.children.slice(n)) {
    m.userData.ground = true;
    if (!m.isInstancedMesh) G.land.underTerraces(m);
  }
});
// one house or one side needs no paving and no trees
const part = /^(near|bld)\//.test(ONLY);
if (!part) step('floor', () => Object.assign(batches, G.floor.buildFloor({ around, solids })));
share('floor');
const { pr = new G.build.Batch(), ln = new G.build.Batch() } = batches;
batches.pr = pr;
G.build.reseed(1002);
step('gates', () => G.gates.buildGates({ scene, pr, solids }));
share('gates');
G.build.reseed(1003);
step('hood', () => G.hood.buildHouses({ scene, std, M, around }));
step('near', () => G.near.buildNear({ scene, mats: M, solids, around }));
share('near');
G.build.reseed(1004);
if (!part)
  step('trees', () =>
    G.trees.buildTrees({ scene, M, pr, solids, around, BUSES: [], tLa: new THREE.Texture(), tLb: new THREE.Texture() }),
  );
share('trees');
if (!part) step('details', () => G.details.addDetails({ scene, pr, ln, solids, M, RED: G.campus.RED }));
share('details');
step('floor', () => {
  for (const k of ['gr', 'pv', 'as', 'so', 'ln']) {
    const m = batches[k]?.mesh(M.plain, false);
    if (!m) continue;
    m.name = { gr: 'grass', pv: 'paving', as: 'asphalt', so: 'soil', ln: 'lines' }[k];
    m.userData.ground = true;
    scene.add(m);
  }
});
let shared = null;
step('floor', () => scene.add((shared = pr.mesh(M.paint))));
start(null);
const built = performance.now();

// ---- roads of the open map, in squares of 4 m, so each question looks at a few pieces only
const roads = around.r.filter((r) => !r[2] && !['path', 'footway'].includes(r[0]));
const CELL = 4;
const cellsOfRoad = new Map();
const key = (x, y) => (Math.floor(x / CELL) + 5000) * 10000 + Math.floor(y / CELL) + 5000;
for (const [kind, name, , q] of roads) {
  const w = (W[kind] ?? 4) / 2;
  for (let i = 0; i < q.length - 1; i++) {
    const [a, b] = [q[i], q[i + 1]],
      piece = [
        a[0],
        a[1],
        b[0] - a[0],
        b[1] - a[1],
        (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1,
        w,
        kind + (name ? ' ' + name : ''),
      ],
      n = Math.ceil(Math.sqrt(piece[4]) / 2),
      done = new Set();
    for (let k = 0; k <= n; k++) {
      const x = a[0] + (piece[2] * k) / n,
        y = a[1] + (piece[3] * k) / n;
      for (let dx = -w - 2; dx < w + 2 + CELL; dx += CELL)
        for (let dy = -w - 2; dy < w + 2 + CELL; dy += CELL) {
          const c = key(x + dx, y + dy);
          if (done.has(c)) continue;
          done.add(c);
          if (!cellsOfRoad.has(c)) cellsOfRoad.set(c, []);
          cellsOfRoad.get(c).push(piece);
        }
    }
  }
}
let roadName = '';
// metres to the edge of the nearest road, negative on the road
const toRoad = (x, y) => {
  const l = cellsOfRoad.get(key(x, y));
  let m = 1e9;
  if (l)
    for (const [ax, ay, X, Y, L, w, name] of l) {
      const t = Math.max(0, Math.min(1, ((x - ax) * X + (y - ay) * Y) / L)),
        d = Math.hypot(x - ax - X * t, y - ay - Y * t) - w;
      if (d < m) [m, roadName] = [d, name];
    }
  return m;
};

// ---- look at every mesh
// in front of a gate: less than 8 m from its middle, and less than 4 m to the left or right
const GATES = G.campus.GATES.filter((g) => g[0] !== 'Side gate').map(([name, x, y]) => {
  const l = y > 0 ? G.street.NORTH : G.street.SOUTH,
    s = l.near(x, y),
    [a, b] = [l.at(s - 4), l.at(s + 4)],
    d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { name, x, y, u: [(b[0] - a[0]) / d, (b[1] - a[1]) / d] };
});
const SQ = 0.5; // squares of the ground plan: lowest and highest thing in each
const plan = new Map(); // key -> [lowest, highest, x, y, file]
const at = (x, y) => (Math.round(x / SQ) + 20000) * 40000 + Math.round(y / SQ) + 20000;
const HALF = 420; // metres from the middle: further out only triangles and numbers are checked
const spots = new Map(); // file -> Map(square of 4 m -> {n, x, y, h, name})
const spot = (bag, name, x, y, h, what) => {
  if (!bag.has(name)) bag.set(name, new Map());
  const l = bag.get(name),
    k = Math.round(x / 4) + ',' + Math.round(y / 4) + what;
  const s = l.get(k);
  if (!s) l.set(k, { n: 1, x, y, h, what });
  else {
    s.n++;
    if (h > s.h) s.h = h;
  }
};
const gateSpots = new Map();
const point = (name, x, y, h) => {
  if (h > HIGH && h < 2.6) {
    if (cellsOfRoad.has(key(x, y)) && toRoad(x, y) < -EDGE) spot(spots, name, x, y, h, roadName);
    if (name.startsWith('near/') || name === 'hood' || name === 'trees')
      for (const g of GATES) {
        const X = x - g.x,
          Y = y - g.y;
        if (Math.abs(X) < 8 && Math.abs(Y) < 8 && X * X + Y * Y < 64 && Math.abs(X * g.u[0] + Y * g.u[1]) < 4)
          spot(gateSpots, name, x, y, h, g.name);
      }
  }
};
const covers = (name, x, y, lo, hi) => {
  const k = at(x, y),
    s = plan.get(k);
  if (!s) plan.set(k, [lo, hi, x, y, name]);
  else {
    if (lo < s[0]) s[0] = lo;
    if (hi > s[1]) s[1] = hi;
  }
};
const v = new THREE.Vector3(),
  m4 = new THREE.Matrix4(),
  im = new THREE.Matrix4();
const badNumber = (name, mesh, i, x, y, h) =>
  fail(name, `position is not a number in mesh "${mesh}", point ${i}: ${[x, y, h].map((q) => +q.toFixed?.(2)).join(', ')}`);
const firstGood = (P, i) => {
  for (let k = i; k >= 0; k--)
    if (Number.isFinite(P.getX(k) + P.getY(k) + P.getZ(k))) return ` near ${P.getX(k).toFixed(1)}, ${(-P.getZ(k)).toFixed(1)}`;
  return '';
};
function study(mesh, top) {
  const g = mesh.geometry,
    P = g?.attributes?.position;
  if (!P) return;
  const name = owner.get(top) || 'campus',
    label = mesh.name || (mesh === shared ? 'shared painted things' : mesh.type),
    I = g.index?.array,
    count = (I ? I.length : P.count) / 3,
    copies = mesh.isInstancedMesh ? mesh.count : 1;
  if (mesh.isMesh && mesh.visible) {
    if (mesh === shared)
      for (const [f, a, b] of spans) {
        file(f).tris += (b - a) / 3;
        file(f).meshes.push(['shared painted things', (b - a) / 3, 1]);
      }
    else {
      file(name).tris += count * copies;
      file(name).meshes.push([label, count * copies, copies]);
    }
  }
  const world = mesh.matrixWorld;
  for (let i = 0; i < P.count; i++) {
    const s = P.getX(i) + P.getY(i) + P.getZ(i);
    if (Number.isFinite(s)) continue;
    const f = mesh === shared ? spans.find(([, a, b]) => I.subarray(a, b).includes(i))?.[0] || name : name;
    fail(f, `position is not a number in mesh "${label}", point ${i}${firstGood(P, i)}`);
    break;
  }
  if (top.userData.ground || mesh.name === 'front' || mesh.name === 'street lights' || mesh.visible === false) return;
  if (mesh.isInstancedMesh) {
    // copies: a few low points of the shape are enough
    const pts = [];
    const every = Math.max(1, Math.ceil(P.count / 24));
    for (let i = 0; i < P.count; i += every) pts.push(new THREE.Vector3().fromBufferAttribute(P, i));
    for (let k = 0; k < copies; k++) {
      mesh.getMatrixAt(k, im);
      m4.multiplyMatrices(world, im);
      const e = m4.elements;
      if (!Number.isFinite(e[0] + e[5] + e[12] + e[13] + e[14])) {
        badNumber(name, label, 'copy ' + k, e[12], -e[14], e[13]);
        break;
      }
      if (Math.abs(e[12]) > HALF || Math.abs(e[14]) > HALF) continue;
      for (const p of pts) {
        v.copy(p).applyMatrix4(m4);
        if (name !== 'trees' || v.y < 1.8) point(name, v.x, -v.z, v.y); // twigs may hang over a road
        if (name !== 'trees') covers(name, v.x, -v.z, v.y, v.y);
      }
    }
    return;
  }
  // x, y and height above sea of each point; between two points a face is straight there
  const n = P.count,
    X = new Float32Array(n),
    Y = new Float32Array(n),
    H = new Float32Array(n),
    Z = new Float32Array(n),
    fixed = world.elements.every((q, i) => q === (i % 5 ? 0 : 1));
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i);
    if (!fixed) v.applyMatrix4(world);
    X[i] = v.x;
    Y[i] = -v.z;
    H[i] = v.y;
    Z[i] = Math.abs(v.x) < HALF && Math.abs(v.z) < HALF ? v.y + rise(v.x, -v.z) : NaN;
  }
  const line = (f, a, b) => {
    const l = Math.max(Math.abs(X[b] - X[a]), Math.abs(Y[b] - Y[a])),
      k = Math.min(400, Math.ceil(l / SQ)) || 1;
    for (let j = 0; j <= k; j++) {
      const t = j / k,
        x = X[a] + (X[b] - X[a]) * t,
        y = Y[a] + (Y[b] - Y[a]) * t,
        h = j === 0 ? H[a] : j === k ? H[b] : l < 2 ? H[a] + (H[b] - H[a]) * t : Z[a] + (Z[b] - Z[a]) * t - rise(x, y);
      point(f, x, y, h);
      covers(f, x, y, h, h);
    }
  };
  const span = mesh === shared ? [...spans] : null;
  let f = name;
  const T = I || Array.from({ length: P.count }, (_, i) => i);
  for (let i = 0; i < T.length; i += 3) {
    if (span) {
      while (span.length > 1 && i >= span[0][2]) span.shift();
      f = span[0][0];
    }
    const a = T[i],
      b = T[i + 1],
      c = T[i + 2];
    if (!(Z[a] + Z[b] + Z[c] > -1e9)) continue;
    // flat things on the ground connect nothing
    if (H[a] < HIGH && H[b] < HIGH && H[c] < HIGH && H[a] > -0.3 && H[b] > -0.3 && H[c] > -0.3) continue;
    line(f, a, b);
    line(f, b, c);
    if (b !== T[i + 4] || a !== T[i + 3]) line(f, c, a);
  }
}
scene.updateMatrixWorld(true);
for (const o of scene.children) o.traverse((m) => (m.isMesh || m.isLineSegments) && study(m, o));

// ---- what the plan of squares tells
const p1 = (n) => n.toFixed(1);
const places = (l, most = 6) => {
  const all = [...l].sort((a, b) => b.n - a.n),
    some = ONLY ? all : all.slice(0, most);
  return (
    some
      .map((s) => `${p1(s.x)},${p1(s.y)}${s.h ? ` (${s.h.toFixed(1)} m${s.what && ONLY ? ', ' + s.what : ''})` : ''}`)
      .join('  ') + (all.length > some.length ? `  and ${all.length - some.length} more` : '')
  );
};
for (const [f, l] of spots) look(f, 'on a road', l.size, places(l.values()));
for (const [f, l] of gateSpots)
  fail(f, `in front of ${[...new Set([...l.values()].map((s) => s.what))].join(', ')}: ${places(l.values())}`);
const solidSpots = new Map();
solids.forEach(([a, b], i) => {
  const f = solidOwner[i]?.name || 'floor';
  if (![...a, ...b].every(Number.isFinite)) return fail(f, `solid ${i} is not a number: ${a} to ${b}`);
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let k = 0; k <= n; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / n,
      y = a[1] + ((b[1] - a[1]) * k) / n;
    if (toRoad(x, y) < -EDGE) return spot(solidSpots, f, x, y, 0, '');
  }
});
for (const [f, l] of solidSpots) look(f, 'solids on a road', l.size, places(l.values()));
// houses of the map: something higher than 2 m must stand on their walls, and the walls must reach the ground
const { inside } = G.build;
const { centre } = G.campus;
const near = (x, y, r = 1) => {
  let lo = 1e9,
    hi = -1e9;
  for (let i = -r; i <= r; i++)
    for (let j = -r; j <= r; j++) {
      const s = plan.get(at(x + i * SQ, y + j * SQ));
      if (s) [lo, hi] = [Math.min(lo, s[0]), Math.max(hi, s[1])];
    }
  return [lo, hi];
};
const areas = [];
for (const f of fs.readdirSync(path.join(GAME, 'near')))
  if (f.endsWith('.js')) areas.push(['near/' + f.slice(0, -3), (await load('near/' + f)).AREA]);
const missing = new Map(),
  floating = new Map();
const outlines = [...around.b.map((b) => b.slice(0, -1)), ...G.campus.LIST.map((b) => b.p)];
outlines.forEach((p, i) => {
  const c = centre(p);
  if (Math.abs(c[0]) > HALF - 30 || Math.abs(c[1]) > HALF - 30) return;
  const campus = i >= around.b.length,
    f = campus
      ? 'bld/' + G.campus.LIST[i - around.b.length].id
      : areas.find(([, A]) => A?.length && inside(...c, A))?.[0] || 'hood';
  let seen = 0,
    all = 0;
  const gaps = [];
  p.forEach((a, k) => {
    const b = p[(k + 1) % p.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(2, Math.round(L / 1.5));
    for (let j = 1; j < n; j++) {
      const x = a[0] + ((b[0] - a[0]) * j) / n,
        y = a[1] + ((b[1] - a[1]) * j) / n,
        [lo, hi] = near(x, y);
      all++;
      if (hi > 2) seen++;
      if (hi > 2 && lo > 0.4) gaps.push([x, y, lo]);
    }
  });
  if (!seen && all) spot(missing, f, ...c, 0, '');
  // open ground floors (columns) are not mistakes, so only a low gap along many metres counts
  const low = gaps.filter((g) => g[2] < 1.6);
  if (low.length > 2 && low.length > all * 0.12) spot(floating, f, low[0][0], low[0][1], Math.max(...low.map((g) => g[2])), '');
});
for (const [f, l] of missing) look(f, 'houses of the map not drawn', l.size, places(l.values()));
for (const [f, l] of floating) look(f, 'houses with walls that end above the ground', l.size, places(l.values()));
// groups of squares that touch each other: one that nowhere comes near the ground hangs in the air, one that ends below the ground cannot be seen
const done = new Set(),
  air = new Map(),
  deep = new Map();
for (const [k0, s0] of plan) {
  if (done.has(k0)) continue;
  done.add(k0);
  const stack = [k0];
  let lo = 1e9,
    hi = -1e9,
    n = 0;
  while (stack.length) {
    const k = stack.pop(),
      s = plan.get(k);
    n++;
    if (s[0] < lo) lo = s[0];
    if (s[1] > hi) hi = s[1];
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const q = k + i * 40000 + j;
        if (!done.has(q) && plan.has(q)) {
          done.add(q);
          stack.push(q);
        }
      }
  }
  // things in the middle of a roof do not touch the walls, so they do not count
  if (lo > 0.4 && !(lo > 2.2 && outlines.some((p) => inside(s0[2], s0[3], p)))) spot(air, s0[4], s0[2], s0[3], lo, '');
  if (hi < -0.4) spot(deep, s0[4], s0[2], s0[3], hi, '');
}
for (const [f, l] of air) look(f, 'in the air', l.size, places(l.values()));
for (const [f, l] of deep) look(f, 'below the ground', l.size, places(l.values()));

// ---- answer
const list = [...files.values()].filter((f) => !ONLY || f.name === ONLY || f.name.endsWith('/' + ONLY));
if (ONLY && !list.length) console.log(`No file "${ONLY}". Files: ${[...files.keys()].join(', ')}`);
const total = [...files.values()].reduce((s, f) => s + f.tris, 0);
for (const f of list) for (const e of f.errors) console.log(`ERROR ${f.name}: ${e}`);
const weight = (f) => f.errors.length * 1e6 + f.looks.reduce((n, l) => n + l[1], 0);
for (const f of list.sort((a, b) => weight(b) - weight(a) || b.tris - a.tris)) {
  if (!f.tris && !weight(f)) continue;
  const kinds = new Map();
  for (const [what, n] of f.looks) kinds.set(what, (kinds.get(what) || 0) + n);
  console.log(
    `${f.name.padEnd(19)}${String(Math.round(f.tris)).padStart(7)} triangles${String(Math.round(f.ms)).padStart(5)} ms${String(f.solids).padStart(4)} solids   ${[...kinds].map(([w, n]) => `${w}: ${n}`).join(', ')}`,
  );
  if (!ONLY) continue;
  for (const [n, t, c] of f.meshes)
    console.log(`   ${String(n).padEnd(26)}${String(Math.round(t)).padStart(8)} triangles${c > 1 ? `, ${c} copies` : ''}`);
  for (const [what, , text] of f.looks) console.log(`   ${what}: ${text}`);
}
const s = (a, b) => ((b - a) / 1000).toFixed(1);
const errors = [...files.values()].reduce((n, f) => n + f.errors.length, 0);
console.log(
  `${errors ? errors + ' errors' : 'ok'}, ${Math.round(total)} triangles. ${s(t00, performance.now())} s: load ${s(t00, loaded)}, build ${s(loaded, built)}, look ${s(built, performance.now())}`,
);
process.exitCode = errors ? 1 : 0;
