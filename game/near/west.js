import { parkRow } from '../vehicles.js';
// The two shop lanes and the rows of houses right behind the Polytechnic, along the north-west wall
// SEEN (Street View, Mar 2026, from (-142,-57), (-137,-51), (-118,-28) and (-97,-4)): all shop names on the boards below, their order and colours, grey, brown and folding shutters, raised floor, dark tin edge,
//  bikes parked at a slant in front of the left row, table and stools at the snack shop, green net stall, white garden wall with waste wood, cream walls with stains, red towers, cages at windows, sheet roofs.
// SEEN (Google Maps, 2026): place of Om Electrical and General Stores (its red board is there in Street View, the words cannot be read), brown flat roofs, grey and blue sheets.
// GUESS: exact widths of the shops, the lanes without pictures and the side towards the campus (homes and backs without names), number of floors. Fronts that were not seen are closed shutters with plain boards.
export const AREA = [
  [-109, -98],
  [-30, -5],
  [-62, 24],
  [-90, 14],
  [-112, 14],
  [-150, -26],
  [-158, -50],
  [-146, -66],
];
const CREAM = '#e4dcc9',
  WHITE = '#e7e4db',
  PINK = '#dfcdbd',
  GREY = '#c9c4b9',
  RED = '#b5303a',
  STEEL = '#4a4d50',
  TIN = '#3b3f42',
  STAIN = '#a99f8c',
  SOOT = '#8a8274',
  ROOF = ['#8c7a6a', '#96877a', '#7f7064', '#a0978b'],
  SHEET = ['#b9bcbb', '#d5d7d4', '#8f9391', '#5d7fa3', '#8a6a55'];
// Houses above the shops. One line is one house, from left to right when you stand in front of it.
// f floors above the ground floor, c wall, s = 'S' shops below, 'H' a home with a yard, 'B' the back of a house, red = 'strip' (stair tower), 'cube' or 'top'
const h = (f, c, s, red) => ({ f, c, s, red });
const ROWS = {
  '363b': [
    h(2, WHITE, 'S'),
    h(2, WHITE, 'S'),
    h(2, CREAM, 'S', 'strip'),
    h(2, WHITE, 'S'),
    h(3, CREAM, 'S'),
    h(2, WHITE, 'S', 'strip'),
  ],
  '363a': [h(2, CREAM, 'B'), h(2, WHITE, 'B'), h(3, CREAM, 'B'), h(2, GREY, 'B'), h(2, CREAM, 'B'), h(2, WHITE, 'B')],
  '366a': [
    h(1, WHITE, 'S', 'cube'),
    h(2, CREAM, 'S'),
    h(2, WHITE, 'S', 'strip'),
    h(3, CREAM, 'S'),
    h(3, CREAM, 'S'),
    h(2, WHITE, 'S', 'top'),
  ],
  '366b': [
    h(2, WHITE, 'H', 'top'),
    h(2, CREAM, 'H'),
    h(3, PINK, 'H'),
    h(2, CREAM, 'H', 'strip'),
    h(3, CREAM, 'H'),
    h(2, CREAM, 'H'),
  ],
  '349a': [
    h(2, WHITE, 'H'),
    h(2, CREAM, 'H'),
    h(3, CREAM, 'H', 'strip'),
    h(2, GREY, 'H'),
    h(2, WHITE, 'H'),
    h(2, PINK, 'H', 'strip'),
    h(3, CREAM, 'H'),
    h(3, WHITE, 'H'),
  ],
  '349b': [
    h(3, WHITE, 'B'),
    h(3, WHITE, 'B'),
    h(2, CREAM, 'B'),
    h(2, GREY, 'B'),
    h(2, CREAM, 'B'),
    h(2, PINK, 'B'),
    h(3, WHITE, 'B'),
    h(2, CREAM, 'B'),
  ],
  '364b': [
    h(2, CREAM, 'S'),
    h(2, CREAM, 'S'),
    h(3, WHITE, 'S', 'strip'),
    h(2, CREAM, 'S'),
    h(2, CREAM, 'S'),
    h(3, CREAM, 'S'),
    h(2, WHITE, 'S'),
  ],
  '364a': [
    h(2, WHITE, 'B'),
    h(2, CREAM, 'B'),
    h(3, CREAM, 'B'),
    h(2, GREY, 'B'),
    h(2, CREAM, 'B'),
    h(2, WHITE, 'B'),
    h(2, CREAM, 'B'),
  ],
  '355a': [
    h(2, WHITE, 'S'),
    h(2, CREAM, 'S'),
    h(3, CREAM, 'S', 'strip'),
    h(2, CREAM, 'S'),
    h(2, WHITE, 'S', 'strip'),
    h(3, CREAM, 'S'),
    h(2, WHITE, 'S'),
  ],
  '355b': [
    h(2, WHITE, 'H'),
    h(3, CREAM, 'H'),
    h(2, CREAM, 'H'),
    h(2, WHITE, 'H', 'strip'),
    h(2, CREAM, 'H'),
    h(2, PINK, 'H'),
    h(2, CREAM, 'H'),
  ],
  '357a': [
    h(2, WHITE, 'H'),
    h(2, CREAM, 'H', 'strip'),
    h(3, PINK, 'H'),
    h(2, CREAM, 'H'),
    h(2, WHITE, 'H', 'strip'),
    h(3, CREAM, 'H'),
    h(2, CREAM, 'H'),
  ],
  '357b': [
    h(2, WHITE, 'B'),
    h(2, CREAM, 'B'),
    h(3, CREAM, 'B'),
    h(2, PINK, 'B'),
    h(2, CREAM, 'B'),
    h(3, GREY, 'B'),
    h(2, WHITE, 'B'),
  ],
};
// Shop fronts, in metres from the end at the station road. Each front goes on to the start of the next one; the last number is the end of the row.
// g grey shutter, k dark shutter, b brown shutter, l black folding gate, c cream folding gate, n grey panels, d open door, p wall, e brick wall with words, a glass door, y boards of wood,
// m open shop with drink fridges, o open counter behind wooden slats, t snack shop with a table, f tin panel, s stall behind a green net, w yard wall with a banner, v panel with words, . plain white panel
const NAVY = '#1f2f7a';
const SHOPS = {
  '363b': {
    fronts: [
      [0, 'p'],
      [1.6, 'e'],
      [5.2, 'a'],
      [8, 'g'],
      [11, 'g'],
      [13.6, 'g'],
      [16.2, 'v', 'BANSAL CLASSES', '11th & 12th Std'],
      [18.9, 'm'],
      [23.4, 'g'],
      [26.4, 'o'],
      [29.4, 'k'],
      [32, 't'],
      [35, 'f'],
      [36.6, 'k'],
      [39.45],
    ],
    // boards: from, to, paper, [size of the letters, colour, words, height in the board, where from left]
    boards: [
      [
        0.7,
        7.9,
        '#f3f2ee',
        [0.42, NAVY, 'BHANDARKAR ACADEMY', 0.32],
        [0.2, '#ffffff', 'DIPLOMA - POLYTECHNIC (ALL SUBJECTS)', 0.73, '#2b46a8'],
      ],
      [
        8,
        11.3,
        '#e9b9c0',
        [0.4, '#5a2030', "NEHA'S FASHION HUB", 0.36],
        [0.17, '#ffffff', 'DESIGNER CLOTHES | BEAUTY ESSENTIALS | JEWELLERY', 0.76, '#d4384c'],
      ],
      [16.4, 18.8, '#d9cfb8'],
      [18.9, 21.3, '#5b2a86', [0.34, '#ffffff', 'GENERAL', 0.5]],
      [21.4, 23.5, '#e0862a', [0.34, '#fff6dc', 'STORES', 0.5]],
      [23.6, 26.2, '#e6e2d8', [0.42, '#4a2f22', 'CAFE 2', 0.5]],
      [26.3, 29.5, '#e8a92e'],
    ],
    plants: [],
  },
  '366a': {
    fronts: [
      [0, 'n'],
      [2.6, 'N'],
      [6.6, 'd'],
      [8.6, 'n'],
      [10.4, 'y'],
      [14.4, 'g'],
      [17.4, 'g'],
      [20.4, 'g'],
      [23.4, 'g'],
      [26.4, '.'],
      [28.6, 'l'],
      [33, 'l'],
      [36.6, 'l'],
      [40.7],
    ],
    boards: [
      [
        1,
        10.3,
        '#4f5552',
        [0.5, '#f1efe6', 'SCIENCE ACADEMY', 0.4],
        [0.16, '#d9d6c8', 'CBSE & STATE 8, 9 & 10   ALL SUBJECTS', 0.8],
      ],
      [
        19.2,
        26.5,
        '#efe6d2',
        [0.4, '#b3282d', 'SUYOG', 0.5, null, 0.14],
        [0.32, NAVY, 'STATIONERS & BOOK SELLER', 0.5, null, 0.62],
      ],
      [14.4, 19.1, '#efe6d2', [0.5, '#24408e', 'ENTERPRISES', 0.55], [0.16, '#3a3a3a', 'Since 1990', 0.16, null, 0.82]],
      [26.7, 28.5, '#2357a6', [0.42, '#ffffff', 'औषधे', 0.5]],
      [
        28.7,
        32.9,
        '#d3d2ce',
        [0.38, '#c22a33', 'A TO Z VARIETY', 0.32],
        [0.24, '#ffffff', 'STATIONERY', 0.72, null, 0.5, '#4b2d86'],
      ],
      [33, 36.5, '#6e3a3c', [0.38, '#f3dfd0', 'Magic Touch', 0.38], [0.18, '#f3dfd0', 'Beauty Salon', 0.76]],
      [36.7, 40.6, '#b5262b', [0.34, '#fff2c4', 'OM ELECTRICAL', 0.32], [0.2, '#ffffff', '& GENERAL STORES', 0.74]],
    ],
    plants: [15, 18.6, 22.4, 25.6, 37],
  },
  '364b': {
    fronts: [
      [0, 'w'],
      [6, 's'],
      [9, 'm'],
      [13, 'm'],
      [16.5, 'g'],
      [19.5, 'k'],
      [22.5, 'g'],
      [25.2, 'g'],
      [28, 'C'],
      [30.4, 'D'],
      [32.4, 'c'],
      [35.9, 'l'],
      [38.4, 'g'],
      [41, 'k'],
      [44.1],
    ],
    boards: [
      [6.1, 9, '#b4332f'],
      [9.1, 12.9, '#b4332f'],
      [13.1, 16.4, '#3c4a52'],
      [28, 32.4, '#eef0f0', [0.32, '#24408e', 'CANVAS ACADEMY', 0.28], [0.2, '#c2322c', 'SPECIAL COACHING CLASS', 0.72]],
      [32.5, 35.8, '#17191b', [0.36, '#e6d9b8', 'Makeover', 0.36], [0.19, '#e6d9b8', 'Salon & Academy', 0.76]],
    ],
    plants: [],
  },
  '355a': {
    fronts: [
      [0, 'g'],
      [3, 'g'],
      [6, 'k'],
      [9.2, 'b'],
      [12.6, '.'],
      [14.6, 'p'],
      [18, 'g'],
      [21, 'g'],
      [24, 'k'],
      [27, 'g'],
      [30, 'g'],
      [33, 'g'],
      [36, 'k'],
      [39, 'g'],
      [43.3],
    ],
    boards: [
      [6, 9.1, '#2166b4'],
      [12.3, 15, '#d9bf55'],
      [15.1, 18, '#f0efec', [0.34, '#b3282d', 'STUDY POINT', 0.32], [0.19, NAVY, 'TUITION CLASSES', 0.74]],
      [18.1, 21, '#e6e3da'],
    ],
    plants: [14.8],
  },
};
// which row is which house on the map: its west corner, and how far the shop row stands in front of the shape on the map, because the real lane is only 6 m wide between the raised floors
const BLOCKS = [
  ['366', -140.4, -61.6, 0],
  ['349', -116.7, -72.5, 0],
  ['355', -98.6, -11.7, 0.4],
  ['357', -82.5, -30, 0],
  ['363', -160.7, -43.6, 3],
  ['364', -133.5, -8.2, 1.5],
];
const G0 = 3.45, // height of the ground floor
  FH = 2.95;

export function build(kit) {
  const { B, G, GLASS, scene, solids, houses, rnd, level, sign } = kit,
    pick = (l) => l[(rnd() * l.length) | 0];
  // a face to build on: s along it, o out of it, both in metres
  const face = (a, u) => {
    const n = [u[1], -u[0]],
      P = (s, o = 0) => [a[0] + u[0] * s + n[0] * o, a[1] + u[1] * s + n[1] * o];
    return {
      u,
      n,
      P,
      box: (s, t, o, q, z, y, c, under = true) =>
        B.box(...P((s + t) / 2, (o + q) / 2), z, u, t - s, Math.abs(q - o), y - z, c, under),
      quad: (s, t, z, y, o, c, b = B) =>
        b.quad([...P(s, o), z], [...P(t, o), z], [...P(t, o), y], [...P(s, o), y], [n[0], n[1], 0], c),
      // sheet from height z at o to height y at q, seen from above and from below
      sheet: (s, t, o, z, q, y, c) => {
        for (const [f, d] of [
          [1, 0],
          [-1, 0.03],
        ])
          B.quad([...P(s, o), z - d], [...P(t, o), z - d], [...P(t, q), y - d], [...P(s, q), y - d], [0, 0, f], c);
      },
      sign: (s, t, z, y, o, p) => sign(...P((s + t) / 2, o), z, u, t - s, y - z, p),
    };
  };
  // glass with bars, a sun shade over it, sometimes a cage or an air conditioner
  const win = (F, s, t, z, y, o, how = '') => {
    const lit = rnd() < 0.35 ? G.lamp : G;
    G.kind = how === 'open' ? GLASS.slide : GLASS.grille;
    if (how === 'cage') {
      F.box(s - 0.05, t + 0.05, o, o + 0.45, z - 0.1, z, GREY);
      F.quad(s, t, z, y, o + 0.42, STEEL, lit);
      for (const [e, f] of [
        [s, -1],
        [t, 1],
      ])
        G.quad(
          [...F.P(e, o), z],
          [...F.P(e, o + 0.42), z],
          [...F.P(e, o + 0.42), y],
          [...F.P(e, o), y],
          [F.u[0] * f, F.u[1] * f, 0],
          STEEL,
        );
      F.sheet(s - 0.15, t + 0.15, o, y + 0.2, o + 0.6, y, pick([TIN, '#8a6a55', '#9aa0a0']));
    } else {
      F.quad(s, t, z, y, o + 0.04, how === 'open' ? '#cfd2d1' : '#6b5a4c', lit);
      F.box(s - 0.12, t + 0.12, o, o + 0.4, y + 0.04, y + 0.12, GREY);
      if (rnd() < 0.5) F.quad(s + 0.1, s + 0.22, z - 0.4 - rnd() * 0.6, z, o + 0.03, STAIN);
      if (rnd() < 0.16) F.box(t - 0.9, t, o, o + 0.32, z - 0.75, z - 0.2, '#d9dad7');
    }
    G.kind = 0;
  };
  const GOODS = ['#c8452f', '#e0a52c', '#3a78b0', '#3f8a55', '#e6e0d0', '#7a4a8c', '#d77a35', '#c9b48a'];
  // ---- pictures for shutters and gates: one of each, used again and again
  const frame = (g, x, y, w, h, c) => {
    g.strokeStyle = c;
    g.lineWidth = 2;
    g.strokeRect(x, y, w, h);
  };
  // one line of words on a board. size = share of the height for the letters, y = middle of the line, band = colour of a strip behind it, x = middle from the left
  const words = (g, W, H, [size, ink, text, y, band, x = 0.5, oval]) => {
    if (oval) {
      g.fillStyle = oval;
      g.beginPath();
      g.ellipse(W * x, H * y, W * 0.3, H * size * 0.85, 0, 0, 7);
      g.fill();
    }
    if (band) {
      g.fillStyle = band;
      g.fillRect(0, H * (y - size * 0.7), W, H * size * 1.4);
    }
    const px = H * size * (W > H ? 1.25 : 0.35),
      room = W * (x === 0.5 ? 0.92 : Math.min(x, 1 - x) * 1.92);
    g.font = `bold ${px}px Arial, sans-serif`;
    const wide = g.measureText(text).width;
    if (wide > room) g.font = `bold ${(px * room) / wide}px Arial, sans-serif`;
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, W * x, H * y);
  };
  const slats = (dark, light) => (g, W, H) => {
    for (let y = 0; y < H; y += 5) {
      g.fillStyle = dark;
      g.fillRect(0, y, W, 2);
      g.fillStyle = light;
      g.fillRect(0, y + 2, W, 1);
    }
    g.fillStyle = 'rgba(60,45,30,.25)';
    g.fillRect(0, H * 0.86, W, H * 0.14);
    g.fillStyle = dark;
    g.fillRect(W * 0.42, H * 0.9, W * 0.16, 3);
  };
  const FRONT = {
    g: { key: 'g', dots: 48, bg: '#8e9291', draw: slats('#6d7170', '#a9adab') },
    b: { key: 'b', dots: 48, bg: '#6e3329', draw: slats('#4f231c', '#86453a') },
    l: {
      key: 'l',
      dots: 48,
      bg: '#2b2523',
      draw: (g, W, H) => {
        g.fillStyle = 'rgba(150,95,70,.45)';
        for (let i = 0; i < 14; i++) g.fillRect((i * 37) % W, (i * 53) % H, 22, 30);
        g.strokeStyle = '#0f0f10';
        g.lineWidth = 2;
        for (let x = -H; x < W + H; x += 11)
          for (const d of [1, -1]) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x + (d * H) / 4, H);
            g.stroke();
          }
        g.fillStyle = '#151516';
        for (let x = 0; x < W; x += 11) g.fillRect(x, 0, 3, H);
      },
    },
    n: { key: 'n', dots: 40, bg: '#575d5a', draw: (g, W, H) => frame(g, W * 0.12, H * 0.08, W * 0.76, H * 0.84, '#c9b98a') },
    N: {
      key: 'N',
      dots: 40,
      bg: '#575d5a',
      draw: (g, W, H) => {
        frame(g, W * 0.03, H * 0.06, W * 0.94, H * 0.88, '#c9b98a');
        g.fillStyle = '#eceae2';
        g.fillRect(W * 0.08, H * 0.12, W * 0.84, H * 0.6);
        g.fillStyle = '#4a4a4a';
        for (let i = 0; i < 6; i++) g.fillRect(W * 0.3, H * (0.2 + i * 0.07), W * (0.46 - (i % 3) * 0.08), H * 0.022);
      },
    },
    e: {
      key: 'e',
      dots: 40,
      bg: '#e4e2dc',
      draw: (g, W, H) => {
        g.fillStyle = '#c6c3bb';
        for (let y = 0, k = 0; y < H; y += 6, k++) {
          g.fillRect(0, y, W, 1);
          for (let x = (k % 2) * 8; x < W; x += 16) g.fillRect(x, y, 1, 6);
        }
        words(g, W, H, [0.34, '#2b2d30', 'BHANDARKAR', 0.45]);
        words(g, W, H, [0.34, '#2b2d30', 'ACADEMY', 0.6]);
      },
    },
    a: {
      key: 'a',
      dots: 40,
      bg: '#1d2124',
      draw: (g, W, H) => {
        g.fillStyle = '#46525a';
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) g.fillRect(W * (0.04 + i * 0.24), H * (0.05 + j * 0.24), W * 0.2, H * 0.2);
        g.fillStyle = '#d8d8d2';
        g.fillRect(W * 0.56, H * 0.33, W * 0.12, H * 0.16);
      },
    },
    y: {
      key: 'y',
      dots: 24,
      bg: '#51483f',
      draw: (g, W, H) => {
        g.fillStyle = '#8c6b45';
        for (const x of [0, 0.49, 0.98]) g.fillRect(W * x, 0, 3, H);
        for (const y of [0, 0.45, 0.97]) g.fillRect(0, H * y, W, 3);
      },
    },
    D: {
      key: 'D',
      dots: 32,
      bg: '#b9b7c4',
      draw: (g, W, H) => {
        g.fillStyle = '#27407e';
        g.fillRect(W * 0.12, H * 0.14, W * 0.7, H * 0.26);
        g.fillStyle = '#d7dae4';
        for (let i = 0; i < 4; i++) g.fillRect(W * 0.2, H * (0.18 + i * 0.05), W * 0.5, H * 0.02);
      },
    },
    C: {
      key: 'C',
      dots: 32,
      bg: '#e9e9e8',
      draw: (g, W, H) => {
        g.fillStyle = '#24408e';
        g.fillRect(W * 0.08, H * 0.12, W * 0.8, H * 0.44);
        g.fillStyle = '#eef0f2';
        for (let i = 0; i < 4; i++) g.fillRect(W * 0.14, H * (0.17 + i * 0.1), W * 0.66, H * 0.05);
      },
    },
    // fridge for cold drinks
    f: {
      key: 'f',
      dots: 40,
      bg: '#dfe6ea',
      draw: (g, W, H) => {
        g.fillStyle = '#2a63ad';
        g.fillRect(0, 0, W, H * 0.16);
        g.fillStyle = '#27323a';
        g.fillRect(W * 0.08, H * 0.2, W * 0.84, H * 0.68);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 7; i++) {
            g.fillStyle = GOODS[(i * 3 + j * 5) % GOODS.length];
            g.fillRect(W * (0.12 + i * 0.11), H * (0.24 + j * 0.16), W * 0.07, H * 0.11);
          }
      },
    },
  };
  FRONT.k = { key: 'k', dots: 40, bg: '#4b4e4f', draw: slats('#35383a', '#65696a') };
  FRONT.c = {
    key: 'c',
    dots: 48,
    bg: '#3a3630',
    draw: (g, W, H) => {
      g.strokeStyle = g.fillStyle = '#d9cfb4';
      g.lineWidth = 2;
      for (let x = -H; x < W + H; x += 11)
        for (const d of [1, -1]) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + (d * H) / 4, H);
          g.stroke();
        }
      for (let x = 0; x < W; x += 11) g.fillRect(x, 0, 3, H);
    },
  };
  const plant = (F, s, o, z) => {
    const [x, y] = F.P(s, o);
    B.cyl(x, y, z, 0.13, 0.26, pick(['#8c4a34', '#2f3133', '#a65a3c']), 6, 0.18);
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + rnd(),
        r = 0.28 + rnd() * 0.15,
        t = z + 0.55 + rnd() * 0.35;
      B.quad(
        [x, y, z + 0.26],
        [x + Math.cos(a - 0.35) * r, y + Math.sin(a - 0.35) * r, t],
        [x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, t + 0.05],
        [x + Math.cos(a + 0.35) * r, y + Math.sin(a + 0.35) * r, t - 0.05],
        [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.9],
        pick(['#3f5d2a', '#4d6e33', '#35502a']),
      );
    }
  };
  // ---- ground floors. All of it stays inside the shape of the house on the map, so the lane is free. o = 0 is the edge at the lane
  const SHUT = -1.35,
    BACK = -3.7;
  const FLOOR = 0.4,
    TOP = 2.55;
  // goods on shelves at the back of an open shop
  const shelves = (F, t) => {
    F.quad(0.1, t - 0.1, FLOOR, TOP, BACK + 0.02, '#4a4038');
    for (const z of [0.95, 1.45, 1.95]) {
      F.box(0.1, t - 0.1, BACK, BACK + 0.4, z, z + 0.04, '#7a5f43');
      for (let x = 0.2; x < t - 0.6; x += 0.62)
        F.box(x, x + 0.45, BACK + 0.05, BACK + 0.33, z + 0.04, z + 0.2 + rnd() * 0.2, pick(GOODS), false);
    }
  };
  // one shop front, t metres wide
  const front = (F, t, [, k, ...text]) => {
    if (k === 'w') {
      // yard wall with a blue and white banner
      F.box(0, t, -0.3, -0.5, -2, 2, '#b9b0a0', false);
      F.box(0, t, -0.27, -0.53, 2, 2.08, '#8f877a', false);
      for (let i = 0; i < 7; i++) F.quad(i * 0.85, i * 0.85 + 0.3 + rnd() * 0.4, 1 + rnd() * 0.5, 2, -0.28, i % 2 ? SOOT : STAIN);
      return F.sign(1.4, 4.4, 0.6, 1.8, -0.27, { ...FRONT.C, key: 'banner' });
    }
    F.box(0, t, -0.05, BACK, -2, FLOOR, '#85827c', false);
    for (const s of [0, t]) F.box(s - 0.1, s + 0.1, SHUT + 0.06, BACK, FLOOR, TOP, '#d5cdbb', false);
    F.box(0, t, SHUT, SHUT - 0.2, TOP, G0 + 0.1, '#cfc6b3');
    F.sheet(-0.02, t + 0.02, 0.12, 3.1, SHUT, 3.4, TIN);
    F.box(0, t, 0.14, 0.1, 3.02, 3.12, '#2c2f31');
    // open shops are lit after dark
    if ('mot'.includes(k)) kit.shop?.(F.P(0.1, SHUT), F.P(t - 0.1, SHUT), FLOOR, TOP);
    if (k === 'p') return F.quad(0, t, FLOOR, TOP, SHUT, '#ddd6c6');
    if (k === '.') return F.sign(0.1, t - 0.1, FLOOR, TOP, SHUT, { key: '.', dots: 8, bg: '#e6e5e0' });
    if (k === 'v') {
      F.quad(0.1, t - 0.1, FLOOR, TOP, SHUT, '#26282a');
      return F.sign(0.12, t - 0.12, 0.85, TOP, SHUT + 0.12, {
        key: text[0],
        dots: 64,
        bg: '#2b2a80',
        draw: (g, W, H) => {
          words(g, W, H, [0.34, '#ffffff', text[0], 0.2]);
          words(g, W, H, [0.42, '#ffd84a', text[1], 0.55]);
          g.fillStyle = '#7f8fd8';
          for (const y of [0.33, 0.72, 0.8, 0.88]) g.fillRect(W * 0.16, H * y, W * 0.55, H * 0.025);
        },
      });
    }
    if (k === 'd') return F.quad(0.1, t - 0.1, FLOOR, TOP, BACK + 0.02, '#8f979b');
    if (k === 'm') {
      shelves(F, t);
      F.box(0.2, 1.7, SHUT - 0.1, SHUT - 0.7, FLOOR, 1.3, '#d7d3c8', false);
      for (let x = 0.3; x < 1.5; x += 0.3) F.box(x, x + 0.2, SHUT - 0.3, SHUT - 0.5, 1.3, 1.55, pick(GOODS), false);
      for (const s of [t - 1.6, t - 0.85]) {
        F.box(s, s + 0.7, SHUT + 0.6, SHUT, FLOOR, 2.2, '#cfd6da', false);
        F.sign(s, s + 0.7, FLOOR + 0.03, 2.18, SHUT + 0.62, FRONT.f);
      }
      for (let z = 0; z < 3; z++)
        F.box(1.85, 2.3, -0.4, -0.75, FLOOR + z * 0.3, FLOOR + 0.27 + z * 0.3, z % 2 ? '#2f5fa5' : '#b9362f', false);
      return;
    }
    if (k === 'o') {
      // counter of wooden slats
      shelves(F, t);
      for (let x = 0.12; x < t - 0.9; x += 0.17)
        F.quad(x, x + 0.13, FLOOR, 1.45, SHUT + 0.02, x % 0.34 < 0.17 ? '#8a6238' : '#775230');
      return F.box(0.1, t - 0.9, SHUT, SHUT - 0.5, 1.4, 1.48, '#a57c4c');
    }
    if (k === 't') {
      shelves(F, t);
      F.box(0.9, 2.2, -0.35, -0.95, 1.08, 1.14, '#e8e8e4');
      for (const s of [1, 2.1]) F.box(s - 0.04, s + 0.04, -0.6, -0.7, FLOOR, 1.08, '#d5d5d0', false);
      for (const [s, o] of [
        [0.6, -0.5],
        [1.5, -1.15],
        [2.5, -0.6],
      ])
        F.box(s - 0.15, s + 0.15, o - 0.15, o + 0.15, FLOOR, FLOOR + 0.45, '#e9dfae', false);
      return;
    }
    if (k === 'f') {
      F.quad(0, t, FLOOR, TOP, SHUT, '#3a3d3f');
      F.box(0, t, -0.3, -0.34, FLOOR, 2, '#9aa0a1');
      for (const [x, c] of [
        [0.15, '#e9e6de'],
        [0.6, '#c23a33'],
        [1.05, '#e9e6de'],
      ])
        F.quad(x, x + 0.35, 1.35, 1.8, -0.28, c);
      return;
    }
    if (k === 's') {
      F.quad(0.1, t - 0.1, FLOOR, TOP, SHUT, '#3a3d3f');
      F.quad(0.05, t - 0.05, 0.25, 2.4, -0.02, '#2c7a52');
      for (const s of [0.05, t / 2, t - 0.05]) F.box(s - 0.03, s + 0.03, 0.02, -0.04, 0, 2.5, '#225c40', false);
      return;
    }
    // shutters have few different widths, so that they share their pictures. The posts hide the rest
    const w = Math.round((t - 0.1) * 5) / 5;
    F.sign((t - w) / 2, (t + w) / 2, FLOOR, TOP, SHUT - 0.02, FRONT[k]);
  };
  // the long row of shop fronts and boards of one side. W its face, L its length, turn: the face starts at the far end
  const shops = (W, L, { fronts, boards, plants }, turn) => {
    const last = fronts.at(-1)[0],
      at = (t) => (t / last) * L,
      piece = (a, b, fn) => {
        const s = turn ? L - at(b) : at(a),
          F = face(W.P(s), W.u);
        level(F.P((at(b) - at(a)) / 2), () => fn(F, at(b) - at(a)));
      };
    fronts.slice(0, -1).forEach((q, i) => piece(q[0], fronts[i + 1][0], (F, t) => front(F, t, q)));
    for (const [a, b, bg, ...lines] of boards)
      piece(a, b, (F, t) => {
        F.box(0, t, -0.42, -0.5, 2.3, 3.03, '#54575a');
        const w = Math.round(t * 20) / 20;
        F.sign((t - w) / 2, (t + w) / 2, 2.32, 3.01, -0.4, {
          key: lines.length ? a + bg : bg,
          dots: lines.length ? 72 : 8,
          bg,
          draw: (g, X, Y) => lines.forEach((l) => words(g, X, Y, l)),
        });
      });
    for (const t of plants) piece(t, t + 0.5, (F) => plant(F, 0.25, -0.25, FLOOR));
  };
  const home = (F, w, d, back) => {
    const o = back ? -1.7 : -2.6;
    F.box(0, w, o, BACK - 0.3, -2, G0, d.c, false);
    // low wall with a steel gate, a paved yard behind it
    const g = back ? 0 : 1.6,
      c = pick(['#d8cfbb', '#c9b79c', '#cfcac0']);
    F.box(0, w - g - 0.35, -0.05, -0.2, -2, 1.25, c, false);
    F.box(0, w - g - 0.3, -0.02, -0.23, 1.25, 1.33, '#8a6a55', false);
    F.box(w - 0.3, w, -0.05, -0.3, -2, 1.6, c, false);
    F.quad(0, w, -2, 0.06, -0.24, '#8f8c85');
    B.quad([...F.P(0, -0.1), 0.06], [...F.P(w, -0.1), 0.06], [...F.P(w, o), 0.06], [...F.P(0, o), 0.06], [0, 0, 1], '#99938a');
    if (back) {
      // kitchen window, door of the yard, lean-to of tin
      F.quad(0.6, 1.5, 0.05, 2.1, o + 0.03, pick(['#5f7a86', '#7a5236', '#8a8f90']));
      win(F, 2.4, 3.6, 1.2, 2.2, o);
      if (rnd() < 0.6) F.sheet(0.1, w * 0.6, -0.3, 2.35, o, 2.75, pick(SHEET));
      return;
    }
    for (const z of [0.15, 0.75, 1.35]) F.box(w - g - 0.35, w - 0.3, -0.1, -0.14, z, z + 0.06, STEEL, false);
    for (let k = 0; k < 6; k++) F.quad(w - g - 0.35 + k * 0.32, w - g - 0.31 + k * 0.32, 0.1, 1.45, -0.1, STEEL);
    F.box(w - 1.9, w - 0.6, o, o + 0.5, 0, 0.18, '#a5a097', false);
    F.quad(w - 1.7, w - 0.75, 0.18, 2.3, o + 0.03, pick(['#6b4429', '#7d3b2a', '#4c5a5f']));
    win(F, 0.7, 2.3, 1, 2.3, o, 'open');
    if (rnd() < 0.7) plant(F, 0.5 + rnd() * 2, -0.6, 0.06);
    if (rnd() < 0.5) plant(F, 2.8, -0.5, 0.06);
  };
  // ---- one house of a row. F = its front, w = its width, D = its depth, end = the free side wall of the last house
  const unit = (F, w, D, d, end, i0) => {
    const back = d.s === 'B',
      live = d.s !== 'S',
      cube = d.red === 'cube',
      H = G0 + d.f * FH,
      o = live ? (back ? -1.3 - rnd() * 0.5 : -1.5 - rnd() * 0.5) : -0.95 - rnd() * 0.55,
      c = cube ? RED : d.c;
    // body: the floors above hang out over the ground floor
    F.quad(0, w, G0, H, o, c);
    for (const [s, f] of [
      [0, -1],
      [w, 1],
    ])
      B.quad([...F.P(s, o), G0], [...F.P(s, -D), G0], [...F.P(s, -D), H], [...F.P(s, o), H], [F.u[0] * f, F.u[1] * f, 0], c);
    B.quad([...F.P(0, o), G0], [...F.P(w, o), G0], [...F.P(w, -D), G0], [...F.P(0, -D), G0], [0, 0, -1], c);
    if (live) home(F, w, d, back);
    // a part that stands out: closed balcony, room or a red strip
    const flip = rnd() < 0.5,
      bs = flip ? w - 2.7 : 0.15,
      bt = bs + 2.55,
      ws = flip ? 0.5 : w - 2,
      out = Math.min(-0.12, o + 0.95);
    if (!back && !cube) {
      const top = d.red === 'top';
      F.box(bs, bt, o, out, G0 + 0.55, top ? H : H - 0.75, top ? RED : c);
      if (d.red === 'strip') F.box(flip ? bs - 0.55 : bt, flip ? bs : bt + 0.55, o, o + 0.45, G0 + 0.55, H + 0.7, RED);
    }
    for (let f = 0; f < d.f; f++) {
      const z = G0 + f * FH;
      if (cube) {
        win(F, 0.8, 2.3, z + 0.9, z + 2.1, o, 'cage');
        win(F, 3.8, 5, z + 0.9, z + 2.1, o);
      } else if (back) {
        win(F, 0.6, 1.8, z + 0.95, z + 2.15, o, rnd() < 0.35 ? 'cage' : '');
        if (rnd() < 0.4) {
          // small balcony with a door and washing
          F.box(2.9, w - 0.4, o, o + 0.85, z - 0.1, z, GREY);
          F.box(2.9, w - 0.4, o + 0.85, o + 0.78, z, z + 0.85, d.c);
          F.quad(3.4, 4.2, z, z + 2.05, o + 0.03, '#5d4a3c');
          for (let k = 0; k < 4; k++)
            if (rnd() < 0.7)
              F.quad(
                3 + k * 0.6,
                3.45 + k * 0.6,
                z + 1.15,
                z + 1.85,
                o + 0.8,
                pick(['#9c4a40', '#5a7391', '#d8d2c4', '#7c8f6a', '#c2a45e']),
              );
        } else win(F, 3.6, 5, z + 0.95, z + 2.15, o);
        F.box(2.55, 2.65, o, o + 0.1, z, z + FH, '#7f8584', false);
      } else {
        win(F, bs + 0.45, bt - 0.45, z + 1, z + 2.15, out, rnd() < 0.4 && out < -0.5 ? 'cage' : '');
        win(F, ws, ws + 1.5, z + 0.95, z + 2.15, o, rnd() < 0.45 && o < -0.65 ? 'cage' : 'open');
      }
      F.box(0, w, o, o + 0.07, z + FH - 0.12, z + FH, GREY);
    }
    // streaks under the roof edge
    for (let k = 0; k < 4 && !cube; k++) {
      const s = 0.2 + rnd() * (w - 0.6);
      F.quad(s, s + 0.06 + rnd() * 0.12, H - 0.4 - rnd() * 1.9, H + 0.8, o + 0.09, k % 2 ? SOOT : STAIN);
    }
    // roof: low walls, stair room, tank, sheet on posts
    B.quad(
      [...F.P(0, o), H + 0.02],
      [...F.P(w, o), H + 0.02],
      [...F.P(w, -D), H + 0.02],
      [...F.P(0, -D), H + 0.02],
      [0, 0, 1],
      pick(ROOF),
    );
    F.box(0, w, o + 0.06, o - 0.12, H, H + 0.8, c, false);
    F.box(0, 0.15, o - 0.12, -D, H, H + 0.8, c, false);
    if (end && !i0) F.box(w - 0.15, w, o - 0.12, -D, H, H + 0.8, c, false);
    if (rnd() < 0.6) {
      const s = rnd() < 0.5 ? 0.15 : w - 2.75;
      F.box(s, s + 2.6, -D + 3.2, -D, H, H + 2.3, c, false);
      F.box(s - 0.1, s + 2.7, -D + 3.4, -D, H + 2.3, H + 2.42, pick(ROOF), true);
      if (rnd() < 0.7) B.cyl(...F.P(s + 1.3, -D + 1.6), H + 2.42, 0.55, 1.15, pick(['#1d1f22', '#1d1f22', '#dcdcd6']), 8, 0.5);
    } else B.cyl(...F.P(1.2, -D + 1.2), H, 0.55, 1.2, '#1d1f22', 8, 0.5);
    if (rnd() < (back ? 0.35 : 0.5)) {
      const e = o - 3.4,
        col = pick(SHEET);
      for (const s of [0.1, w - 0.1])
        for (const q of [o - 0.05, e]) F.box(s - 0.04, s + 0.04, q - 0.04, q + 0.04, H, H + 2.4, STEEL, false);
      F.sheet(-0.1, w + 0.1, o + 0.35, H + 2.3, e - 0.2, H + 2.65, col);
    }
    // windows, dirt and pipes on the end of the row
    if (end) {
      for (let f = 0; f < d.f; f++)
        for (const s of [1.8, 5]) win(end, s, s + 1.3, G0 + f * FH + 0.95, G0 + f * FH + 2.15, 0, rnd() < 0.4 ? 'cage' : '');
      const e = D - 3.9;
      end.quad(i0 ? 0 : 3.6, i0 ? D - 3.6 : D, -4, G0, 0, d.c);
      if (!live || i0) win(end, i0 ? 1 : 4.2, i0 ? 2.3 : 5.4, 1.2, 2.2, 0);
      for (let k = 0; k < 5; k++)
        end.quad(
          (i0 ? 0 : 3.8) + k * (e / 5),
          (i0 ? 0 : 3.8) + (k + 1) * (e / 5),
          -0.5,
          0.35 + rnd() * 0.5,
          0.02,
          pick(['#a3957f', '#ab9f8a']),
        );
      for (let k = 0; k < 6; k++) {
        const s = 0.3 + rnd() * (D - 2);
        end.quad(s, s + 0.07 + rnd() * 0.14, H - 0.3 - rnd() * 2.2, H + 0.75, 0.02, k % 2 ? SOOT : STAIN);
      }
      end.box(4.3, 4.42, 0, 0.12, 0, H, '#7f8584', false);
      end.box(0, D + (i0 ? o : 0), 0, 0.06, G0 - 0.06, G0 + 0.06, GREY, false);
    }
  };
  // ---- two rows of the open map reach into the lanes beside them. The points are moved in place, so that what stops the walker moves too
  for (const [x, y, X, Y] of [
    [-55.6, 7.2, -57.3, 8.8],
    [-85.7, -24, -85.9, -23.8],
    [-133.5, -8.2, -132.5, -7.1],
    [-119.9, -20.3, -118.9, -19.2],
    [-115.1, -29.7, -114.7, -30.1],
  ])
    for (const p of houses) for (const q of p) if (Math.hypot(q[0] - x, q[1] - y) < 0.3) [q[0], q[1]] = [X, Y];
  // ---- the rows: houses back to back
  for (const p of houses) {
    let best = null;
    for (const [id, x, y, out] of BLOCKS)
      p.forEach((q, i) => {
        const r = Math.hypot(q[0] - x, q[1] - y);
        if (r < 2 && (!best || r < best.r)) best = { r, id, i, out };
      });
    if (!best) {
      kit.house(p, { floors: p.floors || 2, fh: 3, c: CREAM, ww: 1.4, bay: 3.4 });
      continue;
    }
    // corners against the clock: west, south, east, north. The side with shops may stand in front of the shape on the map
    const [w, s, e, n] = [0, 1, 2, 3].map((k) => [...p[(best.i + k) % 4]]);
    if (best.out) {
      const [a, b, c, d] = SHOPS[best.id + 'a'] ? [n, w, e, s] : [s, e, w, n],
        l = Math.hypot(a[0] - c[0], a[1] - c[1]),
        q = [((a[0] - c[0]) / l) * best.out, ((a[1] - c[1]) / l) * best.out];
      for (const m of [a, b]) [m[0], m[1]] = [m[0] + q[0], m[1] + q[1]];
      solids.push([a, b], [a, c], [b, d]);
    }
    const D = Math.hypot(s[0] - w[0], s[1] - w[1]) / 2;
    for (const [side, a, b] of [
      ['a', n, w],
      ['b', s, e],
    ]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        W = face(a, u),
        list = ROWS[best.id + side],
        step = L / list.length;
      if (SHOPS[best.id + side]) shops(W, L, SHOPS[best.id + side], side === 'a');
      list.forEach((d, i) => {
        const F = face(W.P(step * i), u),
          end = i === 0 ? face(F.P(0, -D), W.n) : i === list.length - 1 ? face(F.P(step, 0), [-W.n[0], -W.n[1]]) : null;
        level(F.P(step / 2, 0), () => unit(F, step, D, d, end, i === 0));
      });
    }
  }
  // ---- garden between the two rows on the main lane: white wall, dirty below, waste wood and rubble at its foot
  const wall = (a, b, gate) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      F = face(a, u),
      k = Math.round(L / 2.4),
      st = L / k;
    for (let i = 0; i < k; i++) {
      const s = i * st;
      if (i === gate) {
        for (let q = 0; q < 8; q++) F.box(s + 0.1 + q * 0.3, s + 0.14 + q * 0.3, -0.1, -0.14, 0.1, 1.7, STEEL, false);
        for (const z of [0.2, 1.6]) F.box(s, s + st, -0.09, -0.15, z, z + 0.06, STEEL, false);
        continue;
      }
      F.box(s, s + st, -0.02, -0.22, -0.4, 1.35, WHITE, false);
      F.box(s, s + st, 0.01, -0.25, 1.35, 1.42, GREY, false);
      F.quad(s, s + st, 0, 0.25 + rnd() * 0.3, 0.01, '#a89a84');
      if (rnd() < 0.5) F.quad(s + 0.4, s + 0.8 + rnd(), 0.5, 1.35, 0.01, '#c5bba8');
    }
    solids.push([a, b]);
    return F;
  };
  const F = wall([-98.6, -11.7], [-114.7, -30.1], 1);
  wall([-100.9, -40.8], [-85.7, -24], 4);
  for (let i = 0; i < 16; i++) {
    const [x, y] = F.P(12 + rnd() * 6, 0.25 + rnd() * 0.35),
      a = rnd() * 0.7 - 0.35 + Math.atan2(F.u[1], F.u[0]),
      u = [Math.cos(a), Math.sin(a)];
    if (i < 10) B.box(x, y, 0.03 + i * 0.045, u, 1.2 + rnd(), 0.12, 0.04, pick(['#8a6a4a', '#a88a62', '#6e5640']));
    else B.box(x, y, 0, u, 0.25 + rnd() * 0.3, 0.25, 0.12 + rnd() * 0.15, pick(['#a39c8e', '#9a5a42', '#8f8c85']));
  }
  // ---- two upright Xerox signs, light grey at the wooden counter and black at the shutter, small board of the consultant on the end of the row behind the garden
  const alone = (a, b, t, w, z, H, o, p) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = face(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    level(F.P(t), () => {
      F.box(t - w / 2 - 0.03, t + w / 2 + 0.03, o - 0.06, o - 0.01, z - 0.03, z + H + 0.03, '#3a3d3f');
      F.sign(t - w / 2, t + w / 2, z, z + H, o, p);
    });
  };
  for (const [t, bg, ink] of [
    [26.6, '#d9dad8', '#17181a'],
    [30, '#17181a', '#ffd21f'],
  ])
    alone([-145, -56.3], [-120, -25.8], t, 0.55, 0.45, 1.85, -0.08, {
      key: 'xerox',
      dots: 64,
      bg,
      draw: (g, W, H) => {
        g.font = `bold ${H * 0.17}px Arial, sans-serif`;
        g.fillStyle = ink;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        [...'XEROX'].forEach((c, i) => g.fillText(c, W / 2, H * (0.12 + i * 0.19)));
      },
    });
  alone([-83.7, -36.3], [-116.7, -72.5], 2.6, 1.9, 2.55, 0.5, -1.2, {
    key: 'consultant',
    dots: 64,
    bg: '#eef0f0',
    draw: (g, W, H) => {
      words(g, W, H, [0.34, NAVY, 'ENGINEERING', 0.3]);
      words(g, W, H, [0.34, NAVY, 'CONSULTANT', 0.72]);
    },
  });
  // ---- plain walls from the first houses to the walls at the station road
  for (const [a, b] of [
    [
      [-140.4, -61.6],
      [-143.2, -66.5],
    ],
    [
      [-149.5, -61.4],
      [-145, -56.3],
    ],
  ]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = face(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    for (let i = 0; i < 3; i++) {
      F.box((i * L) / 3, ((i + 1) * L) / 3, 0, -0.2, -0.5, 1.8, WHITE, false);
      F.box((i * L) / 3, ((i + 1) * L) / 3, 0.03, -0.23, 1.8, 1.88, GREY, false);
      F.quad((i * L) / 3, ((i + 1) * L) / 3, 0, 0.3 + rnd() * 0.3, 0.02, '#a89a84');
    }
    solids.push([a, b]);
  }
  // ---- asphalt at the north-east end of the lane, where the open map has only a path
  const LANE = [
    [-80.5, 16.4],
    [-74.4, 23.7],
    [-68.4, 31],
  ];
  for (let i = 0; i < 2; i++)
    for (let k = 0; k < 3; k++) {
      const [a, b] = [LANE[i], LANE[i + 1]],
        m = (f, o) => {
          const d = [b[0] - a[0], b[1] - a[1]],
            l = Math.hypot(...d);
          return [a[0] + d[0] * f + (d[1] / l) * o, a[1] + d[1] * f - (d[0] / l) * o, 0.055];
        };
      B.quad(m(k / 3, -2.75), m(k / 3, 2.75), m((k + 1) / 3, 2.75), m((k + 1) / 3, -2.75), [0, 0, 1], '#5b5751');
    }
  // ---- parking in front of the left row, two scooters at the wooden counter, two in front of the brown shutter
  const bikes = (a, b, from, to, n, out, turn, seed) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      F = face(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    solids.push(
      ...parkRow(scene, {
        from: F.P(from, out),
        to: F.P(to, out),
        n,
        face: Math.atan2(-F.n[1], -F.n[0]) + turn,
        kinds: { scooter: 6, motorbike: 5 },
        seed,
        h: 0.05,
      }).walls,
    );
  };
  bikes([-147.3, -54.4], [-122.3, -23.9], 4, 19.5, 8, 3 + 0.8, -0.6, 71);
  bikes([-147.3, -54.4], [-122.3, -23.9], 27.6, 29.2, 2, 3 + 0.8, -0.7, 72);
  bikes([-68.5, 19.5], [-98.6, -11.7], 32, 33.2, 2, 0.4 + 0.75, 0.7, 73);
  // ---- broken edge of the lane: dust and sand between the asphalt and the houses
  const dust = (a, b, wide) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      F = face(a, u),
      k = Math.round(L / 3);
    let o = wide;
    for (let i = 0; i < k; i++) {
      const s = (i * L) / k,
        t = ((i + 1) * L) / k,
        q = wide * (0.6 + rnd() * 0.8);
      B.quad(
        [...F.P(s), 0.05],
        [...F.P(t), 0.05],
        [...F.P(t, q), 0.05],
        [...F.P(s, o), 0.05],
        [0, 0, 1],
        pick(['#8b7a63', '#93836c', '#84755f']),
      );
      o = q;
    }
  };
  dust([-115.1, -29.7], [-140.4, -61.6], 0.4);
  dust([-145, -56.3], [-120, -25.8], 0.3);
  dust([-119.9, -20.3], [-90.3, 12.4], 2);
  dust([-68.5, 19.5], [-115.1, -29.7], 0.4);
  dust([-126.3, -72.7], [-100.9, -40.8], 1);
  dust([-85.9, -23.8], [-57.3, 8.8], 0.5);
  dust([-53.7, 3], [-82.5, -30], 0.6);
  dust([-83.7, -36.3], [-116.7, -72.5], 0.7);
}
