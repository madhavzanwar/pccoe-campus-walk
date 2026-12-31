// Makes game/land_grid.js, the smooth part of the ground height, from the open height data in tools/heights.json.
//   node tools/make_land.mjs
// The data shows roofs and tree tops too, so points above the surface count less than points below it.
// The stone walls and terraces of rise() are taken off first, so nothing is counted twice.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { terrace } = await import(path.join(root, 'game/land.js'));
const { LAKE } = await import(path.join(root, 'game/talav_plan.js'));
const data = JSON.parse(fs.readFileSync(path.join(root, 'tools/heights.json')));
const D = 48,
  X0 = -528,
  Y0 = -528,
  NX = 23,
  NY = 25,
  N = NX * NY;
// the nine grid points round a place and their weights: a quadratic B-spline
const row = (x, y) => {
  const a = Math.max(1, Math.min(NX - 1.001, (x - X0) / D + 0.5)),
    b = Math.max(1, Math.min(NY - 1.001, (y - Y0) / D + 0.5)),
    i = Math.floor(a),
    j = Math.floor(b),
    w = (f) => [0.5 * (1 - f) ** 2, 0.75 - (f - 0.5) ** 2, 0.5 * f * f],
    u = w(a - i),
    v = w(b - j),
    out = [];
  for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) out.push([(j + q - 1) * NX + i + p - 1, u[p] * v[q]]);
  return out;
};
const inLimits = ([x, y]) => x > X0 && x < X0 + (NX - 1) * D && y > Y0 && y < Y0 + (NY - 1) * D;
const pts = [
  ...data.copernicus.filter(inLimits).map(([x, y, h]) => ({ r: row(x, y), h: h - terrace(x, y), w: 1 })),
  ...data.srtm.filter(inLimits).map(([x, y, h]) => ({ r: row(x, y), h: h - terrace(x, y), w: 0.5 })),
];
// The data is too coarse for the campus itself. A student of the college says that the Architecture college and the Polytechnic stand higher than the main road.
// [x, y, metres above the street at Gate 2]. The metres are a GUESS.
const KNOWN = [
  [-85, -103, 2],
  [-66, -80, 2.7],
  [-44, -54, 2.8],
  [-20, -30, 2.8],
  [5, 5, 2.8],
  [-30, 20, 3],
  [10, -40, 2.6],
  [30, 20, 2.4],
  [-20, -83, 2.2],
  [0, -75, 2],
  [6, -97, 0.8],
  [28, -70, 0.9],
  [44, -20, 0.7],
  [50, 20, 0.8],
  [55, 75, 1.3],
];
// places that are level in reality: the lake, the floor under the Architecture college, the sports grounds
const box = (cx, cy, r) => {
  const o = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) o.push([cx + (i * r) / 2, cy + (j * r) / 2]);
  return o;
};
const level = [LAKE, box(12, 2, 34), box(80, 105, 26), box(-20, -83, 26)];
const smooth = [];
for (let j = 0; j < NY; j++)
  for (let i = 0; i < NX; i++) {
    const k = j * NX + i;
    if (i > 0 && i < NX - 1)
      smooth.push([
        [k - 1, 1],
        [k, -2],
        [k + 1, 1],
      ]);
    if (j > 0 && j < NY - 1)
      smooth.push([
        [k - NX, 1],
        [k, -2],
        [k + NX, 1],
      ]);
  }
let H = new Float64Array(N);
const solve = () => {
  const A = Array.from({ length: N }, () => new Float64Array(N)),
    b = new Float64Array(N),
    add = (r, h, w) => {
      for (const [i, p] of r) {
        b[i] += w * p * h;
        for (const [j, q] of r) A[i][j] += w * p * q;
      }
    };
  for (const p of pts) add(p.r, p.h, p.w * (p.over === undefined ? 1 : p.over > 0 ? 0.5 : 1));
  for (const r of smooth) add(r, 0, 0.15);
  const street = row(-38, -154).map(([i, w]) => [i, -w]);
  for (const [x, y, h] of KNOWN) add([...row(x, y), ...street], h - terrace(x, y), 12);
  level.forEach((L) => {
    const c = [L.reduce((s, p) => s + p[0], 0) / L.length, L.reduce((s, p) => s + p[1], 0) / L.length],
      m = row(...c).map(([i, w]) => [i, -w]);
    for (const p of L) add([...row(...p), ...m], 0, 900 / L.length);
  });
  // Cholesky
  for (let i = 0; i < N; i++) {
    for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= A[i][k] * A[j][k];
      A[i][j] = i === j ? Math.sqrt(s + 1e-9) : s / A[j][j];
    }
  }
  const y = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    let s = b[i];
    for (let k = 0; k < i; k++) s -= A[i][k] * y[k];
    y[i] = s / A[i][i];
  }
  for (let i = N - 1; i >= 0; i--) {
    let s = y[i];
    for (let k = i + 1; k < N; k++) s -= A[k][i] * H[k];
    H[i] = s / A[i][i];
  }
};
const at = (x, y) => row(x, y).reduce((s, [i, w]) => s + w * H[i], 0);
for (let t = 0; t < 6; t++) {
  solve();
  for (const p of pts) p.over = p.h - p.r.reduce((s, [i, w]) => s + w * H[i], 0);
}
// height 0 is the street at Gate 2
const zero = at(-38, -154),
  v = Array.from(H, (h) => Math.round((h - zero) * 100) / 100);
const rows = Array.from({ length: NY }, (_, j) => '  ' + v.slice(j * NX, j * NX + NX).join(', ') + ',').join('\n');
fs.writeFileSync(
  path.join(root, 'game/land_grid.js'),
  `// Made by tools/make_land.mjs from open height data (Copernicus DEM GLO-30, NASA SRTM). Do not edit by hand.
// Metres above the street at Gate 2. Points every D metres from X0,Y0: NX to the east, NY rows to the north.
export const X0 = ${X0},
  Y0 = ${Y0},
  D = ${D},
  NX = ${NX},
  NY = ${NY};
// prettier-ignore
export const HEIGHTS = [
${rows}
];
`,
);
const rms = Math.sqrt(pts.reduce((s, p) => s + p.over ** 2, 0) / pts.length);
console.log(`street at Gate 2 = ${zero.toFixed(1)} m above the sea, difference to the data ${rms.toFixed(2)} m on average`);
for (const [n, x, y] of [
  ['Gate 1', -94, -112],
  ['Gate 2', -38, -154],
  ['Gate 3', 26, -200],
  ['Gate 4', 23, 187],
  ['Polytechnic', -70, -60],
  ['long block', -20, 10],
  ['Architecture', 10, 0],
  ['green ground', -20, -83],
  ['Academic', 80, -12],
  ['sports ground', 80, 105],
  ['boys hostel', 69, 175],
  ['roundabout', 86, -256],
  ['lake', 40, 250],
  ['lake road west', -164, 151],
  ['lanes west', -74, 37],
  ['lane east', 164, -4],
  ['west end of the station road', -229, 18],
])
  console.log(n.padEnd(30), (at(x, y) - zero).toFixed(1), 'with terraces', (at(x, y) - zero + terrace(x, y)).toFixed(1));
