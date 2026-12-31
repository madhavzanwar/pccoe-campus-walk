// The quiet lane with bungalows east of the Academic Building: the houses on both sides of it, their walls and gates, the dry plot behind the campus wall.
// SEEN (Street View, Mar 2026, at the north corner, looking south): red brick house with white gables, an outside stair and a pink wall (its name is left out); cream flats with red panels
//  under the windows; a cream wall with a yellow cap and an iron rail; a bare cement house; red electric boxes at the roadside; dust and leaves, no kerb.
// SEEN (Street View, Mar 2026, from (142,-50) looking north): west side a white house with an orange-brown eave and a carport with dark tiles, grey stone pillars and a black
//  gate with gold ornaments, then a white house behind a light wall; east side a tall wall of dark stone slabs with cream panels and a plant box, then a violet-brown house
//  with a tiled carport. No shop and no stall in this lane.
// SEEN (Street View, May 2022, south end): from south to north on the west side a white house with a baluster terrace, a cream house with a tiled balcony and a black and
//  gold gate, a grey and white house with a glass balcony and a maroon gate, a stone wall, a low bungalow with a grey sloped roof, green edges and white gates.
//  On the east side cream flats with a red tin canopy, a cement house with a gabled porch behind a stained wall, mauve flats with framed windows.
// SEEN (Google Earth, 14 Nov 2026): the roofs (tiles, tin, solar panels, terraces), a house that the open map does not have (NEW), the dry reddish plot and its long wall.
//  No stream or open drain can be seen between the campus and the houses.
//  Between (164,-52) and (171,-29) there is no roof any more, only trees: the older map still has a house there.
// GUESS: the fronts, colours and floors of the houses between y = -20 and y = 15 and east of the lane south of y = -45 and along the north lane, what grows in the yards.
import { dist } from '../lay.js';
import { centre } from '../campus.js';
export const AREA = [
  [87, -66],
  [103, 38],
  [128, 83],
  [178, 32],
  [186, 50],
  [212, 46],
  [203, 10],
  [196, -6],
  [183, -12],
  [178, -35],
  [172, -52],
  [165, -70],
  [157, -88],
  [150, -105],
  [146, -127],
  [130, -127],
  [122, -120],
  [110, -90],
];
const MAIN = [
    [194.2, 76.1],
    [177.2, 31.4],
    [163.7, -4.4],
    [120.9, -111.6],
    [120.8, -118.9],
    [125.6, -123.4],
    [168.3, -148.3],
  ],
  NORTH = [
    [125.9, 83.3],
    [174.1, 34.6],
    [177.2, 31.4],
  ],
  CROSS = [
    [163.7, -4.4],
    [215.2, -20.9],
  ],
  LANES = [MAIN, NORTH, CROSS],
  HALF = 3.25, // half the width of a lane
  EDGE = 4.55; // from the middle of the lane to the compound walls
const NEW = [
  [178.9, 13.2],
  [175.7, 5],
  [190.7, -0.8],
  [193.9, 7.4],
];
const RED = '#96504a',
  TILE = '#96604c',
  WHITE = '#e7e4db',
  STEEL = '#b9bec1',
  IRON = '#34332f',
  CONC = '#8b867b';
// One line for each house, found by its middle. fl floors, c colour, t colour of slabs and shades, w and g the compound wall and the gate, roof things: solar, tin, gable, room
const LIST = [
  // west side, south to north
  [113.1, -94.2, { fl: 2, c: '#dedbd6', t: '#cfcac3', rail: 'post', w: '#a8947e', g: 'iron', solar: 3 }],
  [114.8, -83.3, { fl: 2, c: '#e6dfcd', t: '#d8cfba', rail: 'steel', hood: TILE, w: '#b3967a', cap: TILE, g: 'gold', solar: 4 }],
  [118.6, -72.1, { fl: 2, c: '#d3d4d4', t: '#64676c', rail: 'glass', w: '#7d766b', g: 'maroon', plate: true, stone: true }],
  [121.5, -60.1, { fl: 1, c: '#e3dfd0', t: '#4f7d5c', gable: '#85867f', trim: '#4f7d5c', w: '#7d766b', g: 'white', stone: true }],
  [130.1, -49.2, { fl: 2, c: '#d3b0a2', t: '#e8d9cc', rail: 'steel', w: '#c9b7a2', g: 'iron', solar: 6 }],
  [132.2, -39, { fl: 2, c: '#e8e5de', t: '#c9c5bb', carport: true, eave: '#a0633d', w: '#d9d4c8', g: 'gold' }],
  [135.8, -24.3, { fl: 2, c: '#ece9e0', t: '#c9c4b6', rail: 'steel', w: '#dedacf', g: 'iron', solar: 4 }],
  [143.6, -7.7, { fl: 1, c: '#e0cfae', t: '#9b5a40', roof: '#a8775a', w: '#b98f6a', g: 'white', rail: 'post' }],
  [149.9, 6.2, { fl: 1, c: '#d9d3c2', t: '#8c4a3a', tin: ['#9c4a3e', '#a6564a', '#8794a3'], w: '#a89b86', g: 'iron' }],
  [152.3, 16.9, { fl: 2, c: '#cfc6b0', t: '#a39a86', rail: 'wall', w: '#b3a68d', g: 'maroon' }],
  [158.4, 29.3, { fl: 2, c: '#a4614a', t: WHITE, brick: true, w: '#d3b7aa', cap: '#b17a69', g: 'iron' }],
  // along the north lane
  [145.5, 42.5, { fl: 2, c: '#e8dfc4', t: '#96604c', rail: 'steel', w: '#cbbd9c', g: 'white', solar: 10 }],
  [135.2, 56.4, { fl: 2, c: '#ded6c6', t: '#8b7f70', rail: 'post', w: '#c2b59b', g: 'iron' }],
  [124.9, 68.1, { fl: 3, c: '#e4d3b0', t: '#8f5b43', rail: 'steel', roof: '#a3866b', w: '#bba98a', g: 'maroon' }],
  // east side, south to north
  [
    136.8,
    -120.5,
    {
      west: true,
      fl: 3,
      c: '#e2d8bb',
      t: '#cdbf9d',
      ww: 1.1,
      shade: '#cdbf9d',
      awning: '#8f4a44',
      w: '#b9ad98',
      g: 'slat',
      side: true,
    },
  ],
  [140.6, -102, { fl: 2, c: '#b7b0a2', t: '#9c9588', porch: '#a8714f', w: '#a48d6c', g: 'slat', dish: true, rail: 'wall' }],
  [148, -85.9, { fl: 3, c: '#a79896', t: '#cfc7c2', box: '#cfc7c2', w: '#8f8e8c', g: 'white', solar: 6, side: true }],
  [154, -74.7, { fl: 1, c: '#dfd7c0', t: '#96604c', w: '#b6a283', g: 'iron', solar: 6, rail: 'post' }],
  [156.9, -64.5, { fl: 2, c: '#e9e2cf', t: '#8a8279', rail: 'steel', w: '#cfc6b2', g: 'maroon' }],
  [164, -51.7, { fl: 1, c: '#d8c7a4', t: '#8c4a3a', tin: ['#8f4b3b', '#99574a'], w: '#ab9674', g: 'white' }],
  [167.5, -39.7, { garden: true, fl: 0, c: '#dfdcd3', t: '#8d8c88', w: '#62656a', tall: '#d8cfb8', g: 'iron' }], // on the old map a house, today only its wall and trees
  [171.1, -29.1, { fl: 2, c: '#7c6671', t: '#a3939b', carport: true, peak: '#5d4b55', w: '#d5cbb4', g: 'gold' }],
  [175.2, -16.2, { fl: 1, c: '#eadfc6', t: '#96604c', gable: '#a04f3b', trim: WHITE, w: '#cfc0a0', g: 'white' }],
  [184.8, 6.2, { fl: 3, c: '#a3a19b', t: '#8f8d87', rail: 'wall', w: '#96938b', g: 'iron', side: true }],
  [
    188.8,
    18.2,
    { fl: 3, c: '#ddd5b8', t: '#a2564c', panel: RED, shade: '#a2564c', ww: 1.2, w: '#a5a197', g: 'slat', side: true },
  ],
  [191.3, 28.4, { fl: 2, c: '#e3dcc6', t: '#c6b78d', rail: 'steel', w: '#dbd3bd', cap: '#c2ad78', iron: true, g: 'iron' }],
  [197, 39.6, { fl: 2, c: '#e6e2d8', t: '#93806c', rail: 'post', w: '#d8cfb9', g: 'maroon' }],
];
const GATE = {
  iron: { c: IRON, step: 0.48 },
  gold: { c: '#1d1c1b', step: 0.55, gold: '#b08d45' },
  maroon: { c: '#6d2323', step: 0.5, solid: 1.55 },
  white: { c: '#d9d9d3', step: 0.4, slant: true },
  slat: { c: '#6b4a3a', step: 0, slats: true },
};
export function build(kit) {
  const { B, G, GLASS, rnd, solids, sign, level } = kit;
  const pick = (l) => l[(rnd() * l.length) | 0],
    laneDist = (x, y) => Math.min(...LANES.map((q) => dist(x, y, q)));
  // a colour with k parts of dirt in it
  const dirty = (c, k) =>
    '#' +
    [1, 3, 5]
      .map((i, j) =>
        Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + [110, 92, 72][j] * k)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const all = [...kit.houses, NEW];
  if (!kit.around.b.some((b) => b[0] === NEW[0])) kit.around.b.push([...NEW, 3]); // solid, and no tree grows in it

  // ---- plants ----
  const GREEN = ['#3f5a2a', '#4d6b30', '#5d7a38', '#36502a', '#6a8440'];
  // a pointed leaf bunch that looks to the side a, turned by t
  const leaf = (x, y, h, a, s, c, t = 0) => {
    const u = [-Math.sin(a), Math.cos(a)],
      v = [-Math.cos(a) * 0.45, -Math.sin(a) * 0.45, 0.9],
      P = (i, j) => [x + (u[0] * i + v[0] * j) * s, y + (u[1] * i + v[1] * j) * s, h + v[2] * j * s],
      k = Math.sin(t),
      m = Math.cos(t);
    B.quad(
      P(k * 1.2, -m * 1.2),
      P(m * 0.75, k * 0.75),
      P(-k * 1.2, m * 1.2),
      P(-m * 0.75, -k * 0.75),
      [Math.cos(a), Math.sin(a), 0.6],
      c,
    );
  };
  // a bush behind a wall: a round dark core, small leaves only on the upper half that can be seen
  const bush = (x, y, r, H, flower) => {
    B.cyl(x, y, 0, r * 0.5, H * 0.45, '#2c3d20', 6, r * 0.92, false);
    B.cyl(x, y, H * 0.45, r * 0.92, H * 0.3, '#3a5029', 6, r * 0.8, false);
    B.cyl(x, y, H * 0.75, r * 0.8, H * 0.2, '#48602f', 6, r * 0.15, false);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + rnd() * 0.6,
        k = 0.42 + (0.58 * (i + rnd())) / 10,
        R = r * (k < 0.75 ? 0.95 : 0.95 - (k - 0.75) * 3) * (0.9 + rnd() * 0.25);
      leaf(
        x + Math.cos(a) * R,
        y + Math.sin(a) * R,
        H * k,
        a + (rnd() - 0.5) * 1.2,
        0.15 + rnd() * 0.07,
        flower && rnd() < 0.25 ? flower : pick(GREEN),
        rnd() * 3,
      );
    }
  };

  // ---- one plot: house, yard, wall, gate ----
  const plot = (p0, o) => {
    // the front is the side that looks at a lane
    let f = 0,
      D = 99,
      p = p0;
    // the corner house on the open map stands on the lane that bends round it: its south side moves north
    if (o.west)
      for (const [i, j] of [
        [0, 1],
        [3, 2],
      ]) {
        const [a, b] = [i, j].map((k) => p[k]),
          k = 2.6 / Math.hypot(b[0] - a[0], b[1] - a[1]);
        a[0] += (b[0] - a[0]) * k;
        a[1] += (b[1] - a[1]) * k;
      }
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        x = (a[0] + b[0]) / 2 + (b[1] - a[1]) / L,
        y = (a[1] + b[1]) / 2 - (b[0] - a[0]) / L,
        d = laneDist(x, y) + (o.west && y - (a[1] + b[1]) / 2 < -0.5 ? 9 : 0);
      if (d < D) [f, D] = [i, d];
    });
    D += 1;
    // a house that stands too close to the lane on the open map steps back, so that its yard fits
    const back = Math.max(0, EDGE + 2 - D),
      A = p[f],
      Z = p[(f + 1) % p.length],
      l = Math.hypot(Z[0] - A[0], Z[1] - A[1]),
      nn = [(Z[1] - A[1]) / l, -(Z[0] - A[0]) / l];
    // the points are those of the open map (around.b), so the obstacle for walkers and trees moves with the house
    if (back)
      for (const q of [A, Z]) {
        q[0] -= nn[0] * back;
        q[1] -= nn[1] * back;
      }
    const out = D + back - EDGE, // from the house to its front wall
      fh = o.gable ? 2.7 : 3.1,
      m = [p[f], p[(f + 1) % p.length]],
      mid = [(m[0][0] + m[1][0]) / 2 + nn[0], (m[0][1] + m[1][1]) / 2 + nn[1]];
    const H = o.fl * fh,
      ds = l * 0.42, // the door
      door = [ds, ds + 1.15, 0, 2.2],
      up = Array.from({ length: o.fl - 1 }, (_, i) => [ds + 0.05, ds + 1, (i + 1) * fh, (i + 1) * fh + 2.15]),
      bay = 3.1,
      ww = o.ww || 1.5;
    const h = o.garden
      ? {
          edge: () => ({
            L: l,
            u: [(Z[0] - A[0]) / l, (Z[1] - A[1]) / l],
            P: (s, a = 0) => [A[0] + ((Z[0] - A[0]) / l) * s + nn[0] * a, A[1] + ((Z[1] - A[1]) / l) * s + nn[1] * a],
          }),
        }
      : kit.house(
          p,
          {
            floors: o.fl,
            fh,
            c: o.c,
            cap: o.t,
            roof: o.roof || pick(['#aaa294', '#b4ab9b', '#a09a90']),
            bay: o.side ? 4.2 : 6.4,
            ww,
            wh: 1.3,
            glass: GLASS.grille,
            frame: pick(['#d8d8d2', '#6b5a4a', '#8b8f92']),
            depth: 0.16,
            ac: 0.06,
            at: mid,
            foot: '#8f897d',
          },
          { [(f + 2) % 4]: { bay: 6 }, [f]: { bay, gap: o.gable ? [door] : [door, ...up], glass: GLASS.slide, box: o.box } },
        );
    const e = h.edge(f),
      { u, P } = e,
      N = [nn[0], nn[1], 0],
      deep = h.edge((f + 1) % 4).L;
    // a box on the wall: its back is never seen, its underside only when it hangs
    const box = (s, t, z, k, a, c, from = 0) => {
        if (from || a < 0.2) return B.box(...P((s + t) / 2, (a + from) / 2), z, u, t - s, Math.abs(a - from), k - z, c, z > 1);
        const q = (x, y, h) => [...P(x, y), h];
        B.quad(q(s, a, z), q(t, a, z), q(t, a, k), q(s, a, k), N, c);
        B.quad(q(s, 0, k), q(t, 0, k), q(t, a, k), q(s, a, k), [0, 0, 1], c);
        if (z > 0.5) B.quad(q(s, 0, z), q(t, 0, z), q(t, a, z), q(s, a, z), [0, 0, -1], c);
        B.quad(q(s, 0, z), q(s, a, z), q(s, a, k), q(s, 0, k), [-u[0], -u[1], 0], c);
        B.quad(q(t, 0, z), q(t, a, z), q(t, a, k), q(t, 0, k), [u[0], u[1], 0], c);
      },
      face = (s, t, z, k, a, c, b = B) => b.quad([...P(s, a), z], [...P(t, a), z], [...P(t, a), k], [...P(s, a), k], N, c);
    const rail = (s, t, z, a, kind) => {
      if (kind === 'wall') return box(s, t, z, z + 0.85, a, o.c, a - 0.12);
      if (kind === 'glass') {
        G.kind = GLASS.plain;
        face(s, t, z + 0.08, z + 0.9, a - 0.04, '#9fb4b6', G);
        G.kind = 0;
        return box(s, t, z + 0.9, z + 0.96, a, STEEL, a - 0.06);
      }
      box(s, t, z + 0.88, z + (kind === 'post' ? 1 : 0.93), a, kind === 'post' ? o.t : STEEL, a - (kind === 'post' ? 0.2 : 0.05));
      if (kind === 'post')
        for (let x = s + 0.15; x < t; x += 0.55) box(x - 0.08, x + 0.08, z, z + 0.88, a - 0.04, WHITE, a - 0.16);
      else {
        for (const y of [0.45]) box(s, t, z + y, z + y + 0.03, a, STEEL, a - 0.03);
        for (let x = s; x <= t + 0.01; x += (t - s) / 3) box(x - 0.025, x + 0.025, z, z + 0.9, a, STEEL, a - 0.05);
      }
    };
    if (!o.garden)
      h.level(() => {
        // doors
        box(ds, ds + 1.15, 0, 2.2, 0.03, '#5a3a28', -0.1);
        box(ds - 0.1, ds + 1.25, 2.2, 2.32, 0.06, o.t);
        for (const g of up) {
          box(g[0], g[1], g[2], g[3], 0.03, '#6d5542', -0.1);
        }
        // steps
        box(ds - 0.5, ds + 1.7, -0.6, 0.06, 1.3, '#a8a196');
        box(ds - 0.5, ds + 1.7, -0.6, -0.1, 1.65, '#989186', 1.3);
        // shades over the front windows, painted panels under them
        const nb = Math.floor((l - 1.6) / bay),
          st = (l - 1.6) / nb;
        for (let i = 0; i < nb; i++)
          for (let k = 0; k < o.fl; k++) {
            const c = 0.8 + st * (i + 0.5),
              z = k * fh;
            if (c + ww / 2 > ds - 0.1 && c - ww / 2 < ds + 1.25) continue;
            box(c - ww / 2 - 0.2, c + ww / 2 + 0.2, z + 2.42, z + 2.5, 0.5, o.shade || o.t);
            if (o.panel) box(c - ww / 2, c + ww / 2, z + 0.1, z + 0.98, 0.06, o.panel);
            // rain stains under the sill
            else if (rnd() < 0.6)
              face(c - 0.35 - rnd() * 0.3, c + 0.2 + rnd() * 0.4, z + 0.35 + rnd() * 0.3, z + 0.98, 0.012, '#8d8778');
          }
        // sides of flats that are seen from the lane: shades there too
        if (o.side)
          for (const k of [(f + 1) % 4, (f + 3) % 4]) {
            const w = h.edge(k),
              nb = Math.max(1, Math.floor((w.L - 1.6) / 4.2)),
              st = (w.L - 1.6) / nb;
            for (let i = 0; i < nb; i++)
              for (let j = 0; j < o.fl; j++) {
                const c = 0.8 + st * (i + 0.5);
                B.box(...w.P(c, 0.22), j * fh + 2.42, w.u, ww + 0.4, 0.44, 0.08, o.shade || o.t, true);
                if (o.panel && i % 2 === 0) B.box(...w.P(c, 0.03), j * fh + 0.1, w.u, ww, 0.06, 0.88, o.panel);
              }
          }
        // balcony or car porch with posts
        if (o.rail) {
          const s0 = 0.3,
            s1 = Math.min(l - 0.2, ds + 2.2),
            a = Math.min(1.9, out - 0.7);
          for (let k = 1; k <= Math.max(1, o.fl - 1); k++) {
            const z = k * fh;
            box(s0, s1, z - 0.2, z, a, o.t);
            rail(s0, s1, z, a, o.rail);
            for (const s of [s0, s1 - 0.08]) {
              const w = [...P(s + 0.04, a / 2)];
              B.box(...w, z, nn, a, 0.06, o.rail === 'wall' ? 0.85 : 0.06, o.rail === 'wall' ? o.c : o.t);
              if (o.rail !== 'wall') B.box(...w, z + 0.84, nn, a, 0.06, 0.06, o.rail === 'post' ? o.t : STEEL);
            }
          }
          for (const s of [s0 + 0.15, s1 - 0.15]) box(s - 0.13, s + 0.13, -1, fh - 0.2, a - 0.08, o.c, a - 0.34);
          // slab over the top balcony, some with tiles
          if (o.fl > 1) {
            const z = H - 0.12;
            box(s0 - 0.1, s1 + 0.1, z, z + 0.14, a + 0.15, o.t);
            if (o.hood)
              B.quad(
                [...P(s0 - 0.2, a + 0.5), z - 0.25],
                [...P(s1 + 0.2, a + 0.5), z - 0.25],
                [...P(s1 + 0.2, 0), z + 0.6],
                [...P(s0 - 0.2, 0), z + 0.6],
                [nn[0], nn[1], 1.6],
                o.hood,
              );
          }
        }
        // carport up to the front wall: white beams, stone pillars, dark tiles round the edge
        if (o.carport) {
          const a = out - 0.4,
            s0 = 0.1,
            s1 = Math.min(l - 0.1, 7.2);
          box(s0, s1, 2.35, 2.75, a, WHITE);
          for (const s of [s0, s1 - 0.42]) box(s, s + 0.42, -1, 2.35, a - 0.05, '#8d8f92', a - 0.47);
          for (let i = 0; i < 4; i++) {
            const o0 = a + 0.5 - i * 0.22,
              z = 2.55 + i * 0.16,
              c = i % 2 ? '#7b7c80' : '#4f5054';
            B.quad(
              [...P(s0 - 0.4, o0), z],
              [...P(s1 + 0.4, o0), z],
              [...P(s1 + 0.4, o0 - 0.22), z + 0.16],
              [...P(s0 - 0.4, o0 - 0.22), z + 0.16],
              [nn[0] * 0.6, nn[1] * 0.6, 1],
              c,
            );
            for (const [x, d] of [
              [s0 - 0.4 + i * 0.12, 1],
              [s1 + 0.4 - i * 0.12, -1],
            ])
              B.quad(
                [...P(x, 0), z],
                [...P(x, o0), z],
                [...P(x + d * 0.12, o0 - 0.22), z + 0.16],
                [...P(x + d * 0.12, 0), z + 0.16],
                [-u[0] * d, -u[1] * d, 0.8],
                c,
              );
          }
          B.quad(
            [...P(s0 - 0.4, a + 0.5), 2.54],
            [...P(s1 + 0.4, a + 0.5), 2.54],
            [...P(s1 + 0.4, 0), 2.54],
            [...P(s0 - 0.4, 0), 2.54],
            [0, 0, -1],
            '#d9d5cb',
          );
          B.quad(
            [...P(s0, 0), 3.05],
            [...P(s1, 0), 3.05],
            [...P(s1, a - 0.35), 3.05],
            [...P(s0, a - 0.35), 3.05],
            [0, 0, 1],
            '#8f8b82',
          );
        }
        // pointed roof that hangs over the upper windows
        if (o.peak) {
          const a = 1.3,
            s = l * 0.32,
            z = H - 0.35;
          for (const d of [-1, 1]) {
            const e = s + d * 2.6;
            for (const [k, w, c] of [
              [0.12, 1, o.peak],
              [0, -1, '#cbbfc0'],
            ])
              B.quad(
                [...P(e, a), z + k],
                [...P(e, 0), z + k],
                [...P(s, 0), z + 1.7 + k],
                [...P(s, a), z + 1.7 + k],
                [u[0] * d * 0.6 * w, u[1] * d * 0.6 * w, w],
                c,
              );
            B.quad([...P(e, a), z], [...P(s, a), z + 1.7], [...P(s, a), z + 1.95], [...P(e, a), z + 0.25], N, o.t);
            B.quad([...P(e, 0.05), z], [...P(s, 0.05), z], [...P(s, 0.05), z + 1.7], [...P(e, 0.05), z], N, o.c);
          }
        }
        if (o.eave) box(-0.3, l + 0.3, H - 0.16, H + 0.04, 1.1, o.eave);
        // tin canopy along the front
        if (o.awning) {
          const z = 2.75;
          for (const [k, w] of [
            [0, 1],
            [-0.04, -1],
          ])
            B.quad(
              [...P(0, 2.1), z - 0.4 + k],
              [...P(l, 2.1), z - 0.4 + k],
              [...P(l, 0), z + k],
              [...P(0, 0), z + k],
              [nn[0] * w * 0.2, nn[1] * w * 0.2, w],
              o.awning,
            );
          for (const s of [0.15, l / 2, l - 0.15]) box(s - 0.04, s + 0.04, -1, z - 0.42, 2.05, STEEL, 1.97);
        }
        // gabled porch
        if (o.porch) {
          const a = 1.8,
            s = ds + 0.6,
            z = 2.5;
          for (const d of [-1, 1]) {
            B.quad(
              [...P(s + d * 2, a), z],
              [...P(s + d * 2, 0), z],
              [...P(s, 0), z + 1],
              [...P(s, a), z + 1],
              [u[0] * d * 0.5, u[1] * d * 0.5, 1],
              o.porch,
            );
            B.quad(
              [...P(s + d * 2, a), z - 0.12],
              [...P(s, a), z + 0.86],
              [...P(s, a), z + 1.02],
              [...P(s + d * 2, a), z + 0.04],
              N,
              '#d9a05c',
            );
            box(s + d * 1.75 - 0.07, s + d * 1.75 + 0.07, -1, z + 0.1, a - 0.05, '#7b4d30', a - 0.19);
          }
        }
        // brick house: outside stair, white gables, name in white letters
        if (o.brick) {
          for (const s of [l * 0.02, l * 0.62]) {
            const w = l * 0.36,
              z = H + 0.4;
            face(s, s + w, z - 0.45, z, 0.06, o.c);
            for (const d of [0, 1]) {
              const a = s + d * w,
                b = s + w / 2,
                q = (x, y) => [...P(x, 0.36), y];
              B.quad(q(a, z), q(b, z + 1.5), q(b, z + 1.85), q(a, z + 0.3), N, WHITE);
              B.quad(
                [...P(a, 0.36), z + 0.3],
                [...P(a, -1.4), z + 0.3],
                [...P(b, -1.4), z + 1.85],
                q(b, z + 1.85),
                [u[0] * (d ? 0.6 : -0.6), u[1] * (d ? 0.6 : -0.6), 1],
                WHITE,
              );
            }
            B.quad(
              [...P(s, 0.1), z],
              [...P(s + w, 0.1), z],
              [...P(s + w / 2, 0.1), z + 1.5],
              [...P(s + w / 2, 0.1), z + 1.5],
              N,
              '#b0705a',
            );
          }
          for (let i = 0; i < 11; i++) box(0.4 + i * 0.3, 0.72 + i * 0.3, i * 0.28 - 0.3, i * 0.28 + 0.28, 1.25, '#cfc6b8', 0.15);
          for (const z of [0.55, 0.95]) {
            const a = [...P(0.4, 1.25), z],
              b = [...P(3.8, 1.25), z + 3.1];
            B.quad(a, b, [b[0], b[1], b[2] + 0.05], [a[0], a[1], a[2] + 0.05], N, IRON);
          }
          for (let i = 0; i < 6; i++) box(0.5 + i * 0.6, 0.54 + i * 0.6, i * 0.56, i * 0.56 + 1.05, 1.27, IRON, 1.23);
          box(3.5, ds + 1.6, fh - 0.15, fh, 1.3, WHITE);
          rail(3.7, ds + 1.6, fh, 1.3, 'steel');
        }
        // ---- roof ----
        const R = H + 0.02,
          q = (s, a, z) => [...P(s, a), z];
        if (o.gable) {
          // sloped roof, its gable looks at the lane
          const z = H + 0.75,
            t = z + 1.9,
            k = 0.7,
            a = 1.1,
            b = -deep - 0.5;
          for (const d of [-1, 1]) {
            const s = d < 0 ? -k : l + k,
              n = [u[0] * d * 0.45, u[1] * d * 0.45, 1];
            B.quad(q(s, a, z), q(s, b, z), q(l / 2, b, t), q(l / 2, a, t), n, o.gable);
            B.quad(
              q(s, a, z - 0.06),
              q(s, b, z - 0.06),
              q(l / 2, b, t - 0.06),
              q(l / 2, a, t - 0.06),
              n.map((v) => -v),
              '#8d8375',
            );
            B.quad(
              q(s, a + 0.02, z - 0.2),
              q(l / 2, a + 0.02, t - 0.2),
              q(l / 2, a + 0.02, t + 0.05),
              q(s, a + 0.02, z + 0.05),
              N,
              o.trim,
            );
            // rows of tiles
            for (let i = 1; i < 6; i++) {
              const g = i / 6,
                x = s + (l / 2 - s) * g,
                y = z + (t - z) * g + 0.02,
                w = d * -0.08;
              B.quad(q(x, a, y), q(x, b, y), q(x + w, b, y + 0.02), q(x + w, a, y + 0.02), n, '#6f6a62');
            }
            B.quad(q(s, 0.02, z - 0.1), q(l / 2, 0.02, z - 0.1), q(l / 2, 0.02, t - 0.1), q(s, 0.02, z), N, o.c);
          }
          return;
        }
        if (o.tin) {
          // sheets on posts over the terrace
          const z = R + 2.2,
            w = l / o.tin.length;
          o.tin.forEach((c, i) => {
            for (const d of [1, -1])
              B.quad(
                q(i * w - 0.2, 0.7, z - 0.35 + d * 0.03),
                q(i * w + w + 0.1, 0.7, z - 0.35 + d * 0.03),
                q(i * w + w + 0.1, -deep * 0.8, z + 0.25 + d * 0.03),
                q(i * w - 0.2, -deep * 0.8, z + 0.25 + d * 0.03),
                [0, 0, d],
                c,
              );
          });
          for (const s of [0.2, l / 2, l - 0.2])
            for (const a of [-0.15, -deep * 0.78]) box(s - 0.04, s + 0.04, R, z - 0.2, a, '#6c6a64', a - 0.08);
        } else {
          // stair room with a slab, tank on it
          const s = l * 0.72,
            a = -deep * 0.62;
          B.box(...P(s, a), R, u, 3, 3.6, 2.4, o.c);
          B.box(...P(s, a), R + 2.4, u, 3.5, 4.1, 0.14, o.t, true);
          face(s - 1, s - 0.1, R, R + 2, a + 1.83, '#5d4a3c');
          B.cyl(...P(s, a), R + 2.55, 0.6, 1.05, pick(['#1f2123', '#1f2123', '#d8d8d2']), 9);
        }
        if (!o.tin) B.cyl(...P(l * 0.2, -deep * 0.82), R + 0.3, 0.55, 1, pick(['#1f2123', '#d8d8d2']), 9);
        for (let i = 0; i < (o.solar || 0); i++) {
          const x = l * 0.1 + (i % 4) * 1.2,
            y = -1.6 - Math.floor(i / 4) * 2.2;
          if (x > l * 0.5 && y < -deep * 0.35) continue;
          const v = (s, a, z) => q(x + s, y + a, R + z);
          B.quad(v(0, 0, 0.75), v(1.1, 0, 0.75), v(1.1, -1.9, 1.35), v(0, -1.9, 1.35), [nn[0] * 0.3, nn[1] * 0.3, 1], '#1c2740');
          B.quad(v(0, 0, 0.7), v(1.1, 0, 0.7), v(1.1, 0, 0.77), v(0, 0, 0.77), N, '#c9ccce');
          B.quad(
            v(0.53, 0, 0.77),
            v(0.57, 0, 0.77),
            v(0.57, -1.9, 1.37),
            v(0.53, -1.9, 1.37),
            [nn[0] * 0.3, nn[1] * 0.3, 1],
            '#8c97a8',
          );
          if (i % 2) box(x + 0.5, x + 0.56, R, R + 1.3, y - 1.8, STEEL, y - 1.85);
        }
        if (o.dish) {
          B.cyl(...P(1.6, -0.7), R + 0.9, 0.04, 0.6, STEEL, 5);
          const c = [...P(1.6, -0.6), R + 1.75];
          for (let i = 0; i < 8; i++) {
            const g = (j) => [
              c[0] + u[0] * Math.cos(j * 0.785) * 0.42,
              c[1] + u[1] * Math.cos(j * 0.785) * 0.42,
              c[2] + Math.sin(j * 0.785) * 0.42,
            ];
            B.quad(c, g(i), g(i + 1), c, [nn[0], nn[1], 0.5], '#c4c6c6');
          }
        }
        // pots on the terrace
        for (let i = 0; i < 1; i++) {
          const w = P(0.8 + rnd() * (l - 1.6), -0.12);
          B.cyl(...w, H + 0.9, 0.12, 0.24, '#a2583c', 5, 0.16, false);
          for (let k = 0; k < 4; k++) leaf(w[0], w[1], H + 1.22, k * 1.6 + rnd(), 0.1, pick(GREEN), rnd() * 3);
        }
      });

    // ---- the yard follows the ground ----
    // how far the plot goes to each side: half way to the next house
    const room = (s, d) => {
      let r = 0.5;
      for (let k = 0.6; k < 3.2; k += 0.2) {
        const w = [P(s + d * k, out), P(s + d * k, 0), P(s + d * k, -deep * 0.7)];
        if (
          w.some((a) => laneDist(...a) < EDGE - 0.15) ||
          all.some((b) => b !== p0 && Math.min(...w.map((a) => dist(...a, [...b, b[0]]))) < k)
        )
          break;
        r = k;
      }
      return r;
    };
    // the wall stops where the lane bends in front of the house
    const free = (s, d) => {
      while (laneDist(...P(s, out)) < EDGE - 0.15 && Math.abs(s - l / 2) > 2.6) s += d * 0.2;
      return s;
    };
    const sA = free(-room(0, -1), 1),
      sB = free(l + room(l, 1), -1),
      wh = o.tall ? 2.2 : 1.45,
      gw = o.carport ? Math.min(6, sB - sA - 1.6) : 3,
      g0 = Math.min(sB - gw - 0.6, Math.max(sA + 0.6, o.carport ? 0.3 : ds - 0.9)),
      g1 = g0 + gw,
      W = (s, t, a, c, z = 0, k = wh, d = 0.18) => B.box(...P((s + t) / 2, a), z, u, t - s, d, k - z, c);
    for (const [s, t] of [
      [sA, g0],
      [g1, sB],
    ]) {
      if (t - s < 0.2) continue;
      W(s, t, out, o.w);
      W(s, t, out, o.cap || '#a59c8b', wh, wh + 0.09, 0.3);
      // dirt at the foot, streaks from the cap
      face(s, t, 0.01, 0.16 + rnd() * 0.12, out + 0.1, dirty(o.w, 0.45));
      for (let x = s + 0.2; x < t - 0.3; x += 0.25 + rnd() * 0.9)
        face(
          x,
          x + 0.04 + rnd() * 0.09,
          wh - 0.15 - rnd() * 0.7,
          wh,
          out + 0.105,
          o.stone ? '#5f594f' : dirty(o.w, 0.12 + rnd() * 0.16),
        );
      if (o.stone)
        for (let x = s; x < t - 0.3; x += 0.62)
          for (let k = 0; k < 3; k++)
            face(
              x + (k % 2) * 0.2 + 0.03,
              Math.min(t, x + (k % 2) * 0.2 + 0.52),
              0.28 + k * 0.36,
              0.56 + k * 0.36,
              out + 0.11,
              pick(['#8f877a', '#746c62', '#867b6b', '#68625a']),
            );
      if (o.tall) {
        // slabs of dark stone, cream panels, a long plant box in front
        for (let k = 1; k < 5; k++) face(s, t, k * 0.44, k * 0.44 + 0.02, out + 0.1, '#4a4d51');
        for (let x = s + 1.3; x < t - 1; x += 3.4) W(x, x + 0.9, out + 0.03, o.tall, 0.5, wh + 0.1, 0.22);
        if (t - s > 3) {
          W(s + 0.6, t - 0.5, out + 0.3, '#d6cfbf', 0.35, 0.65, 0.4);
          for (let x = s + 0.8; x < t - 0.6; x += 0.2)
            leaf(...P(x, out + 0.32), 0.7 + rnd() * 0.12, Math.atan2(nn[1], nn[0]) + rnd() - 0.5, 0.12, pick(GREEN), rnd() * 3);
        }
      }
      if (o.iron) {
        W(s, t, out, IRON, wh + 0.62, wh + 0.66, 0.04);
        for (let x = s + 0.2; x < t; x += 0.42) W(x, x + 0.03, out, IRON, wh + 0.09, wh + 0.75 + 0.12 * Math.sin(x * 3), 0.03);
      }
    }
    for (const s of [sA, sB]) {
      const k = s > -0.1 && s < l + 0.1 ? 0 : -deep; // a side wall beside the house, or only up to its front
      B.box(...P(s, (out + k) / 2), 0, nn, out - k, 0.15, wh, o.w);
      solids.push([P(s, out), P(s, k)]);
    }
    solids.push([P(sA, out), P(sB, out)]);
    level(P((g0 + g1) / 2, out), () => {
      for (const s of [g0, g1]) {
        W(s - 0.2, s + 0.2, out, o.stone ? '#857b6c' : o.w, -0.6, 1.75, 0.42);
        W(s - 0.26, s + 0.26, out, o.cap || o.t, 1.75, 1.84, 0.54);
      }
      const g = GATE[o.g],
        a = out - 0.04,
        s0 = g0 + 0.24,
        s1 = g1 - 0.24,
        half = (s0 + s1) / 2;
      for (const [s, t] of [
        [s0, half - 0.02],
        [half + 0.02, s1],
      ]) {
        const both = (A, B1, C1, D1, c) => [1, -1].forEach((k) => B.quad(A, B1, C1, D1, [nn[0] * k, nn[1] * k, 0], c));
        const Q = (x, y, z, k, c) => both([...P(x, a), z], [...P(y, a), z], [...P(y, a), k], [...P(x, a), k], c);
        for (const z of [0.1, g.solid || 0.75, 1.5]) Q(s, t, z, z + 0.06, g.c);
        for (const x of [s, t - 0.06]) Q(x, x + 0.06, 0.08, 1.55, g.c);
        if (g.solid) Q(s, t, 0.12, g.solid, g.c);
        if (g.slats) for (let z = 0.18; z < 1.5; z += 0.2) Q(s, t, z, z + 0.14, g.c);
        if (g.step)
          for (let x = s + g.step; x < t - 0.1; x += g.step) {
            if (g.slant) {
              const d = s === s0 ? 0.55 : -0.55;
              both(
                [...P(Math.min(t, Math.max(s, x - d)), a), 0.12],
                [...P(Math.min(t, Math.max(s, x - d)) + 0.05, a), 0.12],
                [...P(Math.min(t - 0.05, x) + 0.05, a), 1.5],
                [...P(Math.min(t - 0.05, x), a), 1.5],
                g.c,
              );
            } else if (g.solid) W(x, x + 0.03, a, '#7c302c', 0.15, 1.5, 0.08);
            else Q(x, x + 0.03, 0.12, 1.62, g.c);
          }
        // gold ornaments, two diamonds one above the other
        if (g.gold)
          for (let x = s + 0.3; x < t - 0.2; x += 0.55)
            for (const [z, k] of [
              [0.75, 0.22],
              [1.1, 0.14],
            ])
              both([...P(x - k * 0.6, a), z], [...P(x, a), z - k], [...P(x + k * 0.6, a), z], [...P(x, a), z + k], g.gold);
      }
      if (o.plate) sign(...P(g0 - 0.9, out + 0.13), 0.85, u, 0.8, 0.4, { bg: '#2c2b2a', ink: '#cfcabb', lines: [] });
    });
    // paved way from the lane to the door
    const pave = (s, t, a, b, c) =>
      B.quad([...P(s, a), 0.05], [...P(t, a), 0.05], [...P(t, b), 0.05], [...P(s, b), 0.05], [0, 0, 1], c);
    if (!o.garden) pave(g0, g1, 0.2, out, '#877f74');
    pave(g0 - 0.2, g1 + 0.2, out, out + EDGE - HALF + 0.15, CONC);
    // plants behind and in front of the wall
    for (let s = sA + 0.9; s < sB - 0.6; s += 4.2 + rnd() * 3) {
      if (out < 1.8 || o.carport || (s > g0 - 0.8 && s < g1 + 0.8)) continue;
      const r = 0.5 + rnd() * 0.35;
      bush(...P(s, out - r - 0.2), r, 1.7 + rnd(), pick([null, '#a8557a', null, '#c9b45c']));
    }
  };
  for (const p of all) {
    const [x, y] = centre(p),
      s = LIST.reduce((a, b) => (Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? a : b));
    if (s[2].garden) {
      const i = kit.around.b.findIndex((b) => b.includes(p[0]));
      if (i >= 0) kit.around.b.splice(i, 1);
    }
    plot(p, s[2]);
  }

  // ---- roadside: broken edge with dust, dry leaves ----
  for (const q of [MAIN, NORTH])
    q.slice(1).forEach((b, i) => {
      const a = q[i],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      if (L < 9) return;
      // north_east.js draws the other edge of the north lane
      for (const d of q === NORTH ? [-1] : [1, -1]) {
        const at = (s, o) => [a[0] + u[0] * s - u[1] * o * d, a[1] + u[1] * s + u[0] * o * d];
        const clear = (s) => LANES.every((r) => r === (q === NORTH ? NORTH : MAIN) || dist(...at(s, HALF), r) > HALF + 0.9);
        let o0 = 2.9 + rnd() * 0.4;
        for (let s = 0; s < L; ) {
          const t = Math.min(L, s + 1.6 + rnd() * 2),
            o1 = 2.75 + rnd() * 0.6;
          if (clear(s) && clear(t))
            B.quad(
              [...at(s, o0), 0.045],
              [...at(t, o1), 0.045],
              [...at(t, o1 + 0.7), 0.04],
              [...at(s, o0 + 0.7), 0.04],
              [0, 0, 1],
              pick(['#8d7f6d', '#948674', '#867967']),
            );
          s = t;
          o0 = o1;
        }
        for (let k = 0; k < L * 0.5; k++) {
          const s = rnd() * L,
            [x, y] = at(s, 2.7 + rnd() ** 2 * 1.7),
            r = rnd() * 6.3,
            w = 0.05 + rnd() * 0.05,
            c = [Math.cos(r) * w, Math.sin(r) * w];
          if (clear(s))
            B.quad(
              [x - c[0], y - c[1], 0.055],
              [x + c[1], y - c[0], 0.055],
              [x + c[0], y + c[1], 0.07],
              [x - c[1], y + c[0], 0.055],
              [0, 0, 1],
              pick(['#7a5a34', '#8f6f3e', '#5e4a2c', '#6e7a3a']),
            );
        }
      }
    });
  // red electric boxes at the north corner
  const m = [0.353, 0.936];
  for (const [x, y, d] of [
    [171.5, 28.2, 1],
    [177.1, 20.2, -1],
    [173.9, 11.8, -1],
  ])
    level([x, y], () => {
      const n = [m[1] * d, -m[0] * d]; // towards the lane
      B.box(x, y, 0.25, m, 1.05, 0.5, 1.35, '#8a4038');
      B.box(x, y, 1.6, m, 1.15, 0.6, 0.06, '#74352f', true);
      B.box(x, y, -0.3, m, 0.95, 0.4, 0.55, '#6b6660');
      const f = [x + n[0] * 0.26, y + n[1] * 0.26];
      for (const k of [-0.26, 0.26])
        sign(f[0] + m[0] * k, f[1] + m[1] * k, 0.4, [-n[1], n[0]], 0.42, 1.05, {
          bg: '#8a4038',
          draw: (g, w, h) => {
            g.fillStyle = '#d8d2c4';
            g.fillRect(w * 0.2, h * 0.14, w * 0.5, h * 0.17);
            g.fillStyle = '#6a2c27';
            g.fillRect(0, h * 0.52, w, h * 0.03);
            g.fillStyle = 'rgba(70,35,25,.5)';
            g.fillRect(w * 0.1, h * 0.75, w * 0.8, h * 0.25);
          },
        });
      solids.push([
        [x - m[0] * 0.5, y - m[1] * 0.5],
        [x + m[0] * 0.5, y + m[1] * 0.5],
      ]);
    });

  // ---- the dry plot behind the campus wall: reddish dead grass ----
  for (let y = -8; y < 37; y += 3)
    for (let x = 103.4 + (y - 37) * 0.09; x < 122 - Math.abs(y - 14) * 0.12; x += 3) {
      const k = 0.02 + rnd() * 0.02;
      if (rnd() < 0.9)
        B.quad(
          [x, y, k],
          [x + 3.05, y, k],
          [x + 3.05, y + 3.05, k],
          [x, y + 3.05, k],
          [0, 0, 1],
          pick(['#7d5a48', '#86614c', '#745341', '#8d6a50']),
        );
      for (let i = 0; i < 1; i++) {
        const a = rnd() * 6.3,
          w = [x + rnd() * 3, y + rnd() * 3],
          s = 0.25 + rnd() * 0.25,
          z = 0.4 + rnd() * 0.5,
          c = pick(['#8d6a4c', '#7a5640', '#9b7d58', '#6b6a3e']),
          v = [Math.cos(a) * s, Math.sin(a) * s];
        for (const d of [1, -1])
          B.quad(
            [w[0] - v[0] * 0.4, w[1] - v[1] * 0.4, 0],
            [w[0] + v[0] * 0.4, w[1] + v[1] * 0.4, 0],
            [w[0] + v[0], w[1] + v[1], z],
            [w[0] - v[0], w[1] - v[1], z * 0.8],
            [-v[1] * d, v[0] * d, 0.3],
            c,
          );
      }
    }
}
