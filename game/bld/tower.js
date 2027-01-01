// Girls hostel no. 2 and canteen: the big building on the left just inside Gate 3.
// SEEN (Street View from Akurdi Railway Station Road, Feb 2025, and the satellite picture on Google Maps, 2026): the open ground level with 6 floors on it. On the side of Gate 3 three
// light blue frames, four floors high, each with a window, two slits and a window on every floor, and white bands between the floors. A yellow corner and a yellow roof band. In front of it a low
// wing with 2 floors above an open ground, light blue with cream bands and a yellow edge. On the road side a blank white part with thin yellow lines, small windows, a blue pylon higher than the
// roof, then windows. The two lowest floors there are cream. Blue strips on the lane side.
// SEEN (Google Earth, 14 Nov 2026): the roof has two wings with a long light shaft between them. The shaft starts about 7 m from the canteen end and lies a little nearer to the lane. A stair room in the middle of
// the canteen end, a light tank beside it at the lane, a group of dark panels on the lane wing.
// GUESS: the canteen side, the exact widths (the map shape is 16 m wide, the satellite shows about 22 m), the pillars of the wing, the road end of the shaft, the stair room and the two black tanks at the road end.
import { C, wall, GLASS } from '../build.js';
import { INSIDE } from '../campus.js';
const YEL = '#f6c662',
  SKY = '#bccfe5',
  TEAL = '#5fb0c0',
  BLUE = '#7b9dc0',
  SAND = '#ecd9b0',
  INNER = '#ecdcb8',
  WHITE = '#f1ede2';
const p = [
    [17.3, -181.6],
    [34.5, -157],
    [21.4, -147.8],
    [4.2, -172.4],
  ],
  at = (s, d) => [p[0][0] + 0.573 * s - 0.819 * d, p[0][1] + 0.819 * s + 0.573 * d];
const low = { 0: { c: SAND }, 1: { c: SAND } };
export default {
  id: 'tower',
  name: 'Girls hostel no. 2 and canteen',
  sure: true,
  lift: 3.3,
  p,
  o: {
    floors: 6,
    fh: 3.3,
    c: WHITE,
    cap: YEL,
    blank: true,
    ownRoof: true,
    band: [YEL, 0.55],
    court: [at(4.4, 7.1), at(22.7, 7.1), at(22.7, 9.9), at(4.4, 9.9)],
  },
  per: {
    0: { fl: low },
    3: { fl: low },
    1: {
      blank: false,
      fl: low,
      bay: 2.9,
      ww: 1.6,
      ledge: WHITE,
      pil: [
        [0, 1.2, YEL],
        [1, 1.2, YEL],
        [0.29, 0.7, BLUE, 0.45, 0],
        [0.71, 0.7, BLUE, 0.45, 0],
      ],
    },
    2: {
      blank: false,
      fl: low,
      bay: 3.1,
      ww: 1.5,
      ledge: WHITE,
      pil: [[0, 1.1, YEL], [1, 0.8, BLUE, 0.9, 0.9], ...[0.14, 0.36, 0.57, 0.78].map((a) => [a, 0.55, BLUE, 0.5, 0])],
    },
  },
};
// signs, porches and everything that is only on this building. kit: see kit.js
export function more(kit) {
  const { B, G, h: R } = kit,
    Y = (f) => 3.3 + f * 3.3;
  const slab = (w, s, t, h, k, d, c, from = 0) => B.box(...w.P((s + t) / 2, from + d / 2), h, w.u, t - s, d, k - h, c, true);
  const pane = (w, s, t, h, k, lit, kind = GLASS.grille, o = 0.04) => {
    G.kind = kind;
    (lit ? G.lamp : G).quad([...w.P(s, o), h], [...w.P(t, o), h], [...w.P(t, o), k], [...w.P(s, o), k], [...w.n, 0], C.frame);
    G.kind = 0;
  };
  // side of Gate 3: three blue frames
  {
    const w = kit.edge(0),
      F = [1.5, 10.7, 19.9, 28.7],
      h0 = Y(2) - 0.35,
      top = R - 0.62;
    slab(w, 0, 1.3, 3.3, R + 0.9, 0.5, YEL);
    slab(w, F[3] + 0.25, w.L, 3.3, R - 0.55, 0.3, WHITE);
    for (const s of F) slab(w, s - 0.35, s + 0.35, h0, top, 0.95, SKY);
    for (let i = 0; i < 3; i++) {
      const a = F[i] + 0.35,
        b = F[i + 1] - 0.35,
        q = (s, sg) => {
          const n = [w.u[0] * sg, w.u[1] * sg, 0];
          B.quad([...w.P(s, 0.03), h0], [...w.P(s, 0.93), h0], [...w.P(s, 0.93), top], [...w.P(s, 0.03), top], n, TEAL);
        };
      slab(w, a, b, top - 0.6, top, 0.95, SKY);
      B.quad(
        [...w.P(a, 0.03), top - 0.63],
        [...w.P(b, 0.03), top - 0.63],
        [...w.P(b, 0.93), top - 0.63],
        [...w.P(a, 0.93), top - 0.63],
        [0, 0, -1],
        TEAL,
      );
      q(a + 0.03, 1);
      q(b - 0.03, -1);
      for (let f = 2; f < 6; f++) {
        const y = Y(f),
          m = (a + b) / 2;
        slab(w, a, b, y - 0.35, y + 0.85, 0.6, WHITE);
        pane(w, a + 0.3, a + 2.3, y + 0.88, y + 2.55, (i + f) % 3 === 0);
        pane(w, b - 2.3, b - 0.3, y + 0.88, y + 2.55, (i * 2 + f) % 4 === 1);
        for (const s of [-1.15, 0.55]) pane(w, m + s, m + s + 0.6, y + 1.1, y + 2.3, false, GLASS.slide);
      }
    }
    // the two floors beside the low wing
    for (let f = 0, W0 = 14.7; f < 2; f++) {
      const y = Y(f);
      slab(w, W0, w.L, y + 2.5, y + 3.2, 0.35, SKY);
      slab(w, W0, w.L, y, y + 0.85, 0.35, SKY);
      for (const s of [15.6, 19.3, 23, 26.7]) pane(w, s, s + 2.2, y + 0.9, y + 2.45, f && s > 25);
    }
  }
  // road side
  {
    const w = kit.edge(3);
    slab(w, 0.05, 0.65, 3.3, R + 0.5, 0.45, YEL);
    slab(w, 5, 5.6, 3.3, R + 0.5, 0.45, YEL);
    slab(w, 7, 8.5, 3.3, R + 2.9, 1.1, BLUE);
    slab(w, 6.8, 8.7, R + 2.9, R + 3.1, 1.4, TEAL);
    slab(w, w.L - 1.1, w.L, 3.3, R + 0.9, 0.5, YEL);
    for (let f = 0; f < 6; f++) {
      const y = Y(f);
      slab(w, 0.65, 5, y + 3.02, y + 3.24, 0.28, YEL);
      pane(w, 5.8, 6.8, y + 1.1, y + 2.4, f === 3, GLASS.slide);
      slab(w, 5.6, 7, y - 0.1, y + 0.9, 0.4, WHITE);
      slab(w, 8.5, w.L - 1.1, y - 0.12, y + 0.8, 0.3, f > 1 ? SKY : SAND);
      slab(w, 8.5, w.L - 1.1, y + 2.6, y + 2.74, 0.5, WHITE);
      for (const s of [9, 12]) pane(w, s, s + 1.9, y + 0.95, y + 2.5, (f + s) % 4 === 0);
    }
    pane(w, 1.6, 3.6, Y(0) + 1, Y(0) + 2.4);
  }
  // inner end of the low wing, towards Mechanical: plain cream wall down to the ground, two small windows with blue frames, a door above steps, a lean-to of tin sheets
  // SEEN (campus video still, 31 December 2026)
  const inner = (e, L, T) => {
    const f = (s, t, h, k, o, c) =>
      B.quad([...e.P(s, o), h], [...e.P(t, o), h], [...e.P(t, o), k], [...e.P(s, o), k], [...e.n, 0], c);
    f(0, L, -0.3, 3.4, 0.01, INNER);
    f(0, L, 3.3 + 6.6, T, 0.01, INNER);
    slab(e, -0.05, L, T - 0.12, T, 0.1, '#cfc3a4');
    for (const h of [2.65, 5.85]) {
      slab(e, 4.8, 6.35, h - 0.12, h + 1.12, 0.07, '#3f6fa8');
      pane(e, 4.92, 6.23, h, h + 1, false);
    }
    f(3.55, 4.4, 1.1, 3.2, 0.03, '#3b342c');
    slab(e, 3.35, 4.6, 3.2, 3.45, 0.45, '#4d76a5');
    for (let k = 0; k < 6; k++) B.box(...e.P(4.6 + k * 0.28, 0.55), 0, e.u, 0.28, 1, 1.1 - k * 0.18, '#a9a394');
    B.box(...e.P(3.95, 0.55), 0, e.u, 1.05, 1, 1.1, '#a9a394');
    for (const [s, h] of [
      [3.5, 1.1],
      [4.55, 1.1],
      [6.2, 0.15],
    ])
      B.box(...e.P(s, 1), h, e.u, 0.05, 0.05, 0.95, '#5b5f61');
    for (const o of [1.02, 0.98]) {
      const k = o > 1 ? 1 : -1;
      B.quad(
        [...e.P(4.55, o), 2],
        [...e.P(6.2, o), 1.05],
        [...e.P(6.2, o), 1.1],
        [...e.P(4.55, o), 2.05],
        [e.n[0] * k, e.n[1] * k, 0],
        '#5b5f61',
      );
    }
    // lean-to. At the corner a cream wall with grey sheets above it, then a low concrete wall with yellow bars and a green cloth
    // (SEEN, Google Maps photo sent by the owner, January 2027)
    for (let k = 0; k < 11; k++)
      for (const m of [1, -1])
        B.quad(
          [...e.P(-0.2 + k * 0.3, 0), 2.97 + m * 0.015],
          [...e.P(0.1 + k * 0.3, 0), 2.97 + m * 0.015],
          [...e.P(0.1 + k * 0.3, 2.2), 2.72 + m * 0.015],
          [...e.P(-0.2 + k * 0.3, 2.2), 2.72 + m * 0.015],
          [0, 0, m],
          m < 0 ? '#6d7274' : k % 2 ? '#aeb2b2' : '#c3c7c7',
        );
    B.box(...e.P(0.5, 1.9), 0, e.u, 1, 0.24, 1.5, '#d8cba6');
    for (let k = 0; k < 7; k++) B.box(...e.P(0.071 + k * 0.143, 1.86), 1.5, e.u, 0.13, 0.05, 1.24, k % 2 ? '#9a9e98' : '#a8aca5');
    for (let k = 0; k < 13; k++) {
      B.box(...e.P(0.01, 0.07 + k * 0.143), 0, e.n, 0.13, 0.04, 1.5, '#d8cba6');
      B.box(...e.P(0.01, 0.07 + k * 0.143), 1.5, e.n, 0.13, 0.04, 1.24, k % 2 ? '#9a9e98' : '#a8aca5');
    }
    B.box(...e.P(2, 2.02), 0, e.u, 2, 0.2, 0.8, '#a8a294');
    B.box(...e.P(2, 2.02), 0.8, e.u, 2.04, 0.24, 0.05, '#bab4a6');
    for (const h of [0.9, 1.75, 2.6]) B.box(...e.P(2, 1.96), h, e.u, 2, 0.03, 0.04, '#d3b04c');
    for (let s = 1.06; s < 3; s += 0.125) B.box(...e.P(s, 1.96), 0.85, e.u, 0.02, 0.02, 1.85, '#d9bb5c');
    for (const s of [1, 3]) B.box(...e.P(s, 1.96), 0.8, e.u, 0.06, 0.06, 1.92, '#c9a544');
    const low = (s) => 1.35 + 0.22 * Math.sin(s * 3.1);
    for (let s = 1.02; s < 2.6; s += 0.2)
      B.quad(
        [...e.P(s, 2), low(s)],
        [...e.P(s + 0.2, 2), low(s + 0.2)],
        [...e.P(s + 0.2, 2), 1.95],
        [...e.P(s, 2), 1.95],
        [...e.n, 0],
        Math.round(s * 5) % 2 ? '#17594a' : '#1a6150',
      );
    INSIDE.push(
      [e.P(0, 0.1), e.P(L, 0.1)],
      [e.P(3.4, 1.05), e.P(6.3, 1.05)],
      [e.P(0, 0), e.P(0, 2.05)],
      [e.P(0, 2.05), e.P(3.05, 2.05)],
      [e.P(3.05, 2.05), e.P(3.05, 0)],
    );
  };
  // low wing: 2 floors on pillars, in front of the first half of the Gate 3 side. The scooter ride (ROUTE in fun/tasks.js) passes its last pillar, 2.7 m away, so it cannot be longer
  {
    const w = kit.edge(0),
      W = 14.5,
      D = 6.5,
      T = Y(2) + 1.1,
      S = { B, G, N: G.lamp },
      E = [
        [w.P(0), w.P(0, D), D],
        [w.P(0, D), w.P(W, D), W],
        [w.P(W, D), w.P(W), D],
      ];
    B.flat([w.P(0, D), w.P(W, D), w.P(W), w.P(0)], 3.3, '#dedacd', [], true);
    B.flat([w.P(0, D), w.P(W, D), w.P(W), w.P(0)], Y(2) + 0.6, C.roof);
    E.forEach(([a, b, L], i) => {
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        n = [u[1], -u[0]],
        e = { u, n, P: (s, o = 0) => [a[0] + u[0] * s + n[0] * o, a[1] + u[1] * s + n[1] * o] };
      B.z0 = G.z0 = 3.3;
      wall(S, a, b, {
        floors: 2,
        fh: 3.3,
        c: i === 2 ? INNER : SKY,
        bay: 3,
        ww: 2.1,
        sill: 1,
        wh: 1.4,
        margin: 0.6,
        ac: 0,
        blank: i > 0,
      });
      B.z0 = G.z0 = 0;
      if (i === 2) {
        inner(e, L, T);
        return;
      }
      slab(e, 0, L, 3, 3.75, 0.22, YEL, -0.1);
      slab(e, 0, L, Y(2) - 0.02, T - 0.3, 0.12, WHITE);
      slab(e, -0.4, L + 0.4, T - 0.3, T, 0.55, YEL, -0.1);
      for (let f = 0; f < 2; f++) {
        const y = Y(f);
        if (i !== 1) {
          slab(e, 0, L, y + 0.42, y + 0.92, 0.2, SAND);
          slab(e, 0, L, y + 0.92, y + 1, 0.3, YEL);
        }
        // front: cream panels in the blue wall, the last one is a window
        else
          for (let k = 0; k < 4; k++) {
            const s = 0.8 + k * 3.45;
            slab(e, s - 0.15, s + 2.7, y + 0.55, y + 0.7, 0.3, YEL);
            slab(e, s - 0.15, s + 2.7, y + 2.6, y + 2.72, 0.3, WHITE);
            if (k === 3) pane(e, s, s + 2.55, y + 0.72, y + 2.58, f);
            else slab(e, s, s + 2.55, y + 0.72, y + 2.58, 0.08, WHITE);
          }
      }
    });
    for (const s of [0.4, 5, 9.6, W - 0.4]) {
      const q = w.P(s, D - 0.4);
      B.box(...q, 0, w.u, 0.5, 0.5, 3.3, WHITE);
      INSIDE.push(
        [
          [q[0] - 0.3, q[1]],
          [q[0] + 0.3, q[1]],
        ],
        [
          [q[0], q[1] - 0.3],
          [q[0], q[1] + 0.3],
        ],
      );
    }
  }
  // roof: two stair rooms, tanks, a few solar panels
  {
    const w = kit.edge(0),
      P = (s, d) => w.P(s, -d);
    for (const [s, d, l, k] of [
      [3.2, 3.8, 4.6, 4.4],
      [27.3, 9.4, 4.2, 3.8],
    ]) {
      B.box(...P(s, d), R, w.u, l, k, 2.7, WHITE);
      B.box(...P(s, d), R + 2.7, w.u, l + 0.5, k + 0.5, 0.18, YEL);
    }
    for (const [s, d, c] of [
      [3.4, 12.4, '#1d1f22'],
      [5.8, 12.4, '#1d1f22'],
      [26.6, 13.5, WHITE],
    ]) {
      B.box(...P(s, d), R, w.u, 1.7, 1.7, 0.5, C.grey);
      B.cyl(...P(s, d), R + 0.5, 0.75, 1.4, c, 10);
    }
    for (let k = 0; k < 4; k++) {
      const s = 11 + k * 2.7,
        z = R + 0.4,
        q = (a, d, h) => [...P(s + a, d), h];
      B.quad(
        q(0, 12.2, z),
        q(2.5, 12.2, z),
        q(2.5, 14.4, z + 0.8),
        q(0, 14.4, z + 0.8),
        [w.n[0] * 0.35, w.n[1] * 0.35, 0.93],
        '#1b2c4a',
      );
    }
  }
  kit.hang(1, 0.5, 3.5, 2.45, kit.board(4.4, 0.6, '#1f7a5a', '#fff', 'CANTEEN'));
  kit.hang(1, 0.5, 4.2, 2.45, kit.board(4.4, 0.55, '#8fc4dc', '#17324a', "GIRLS' HOSTEL NO. 2"));
  kit.porch(1, 0.5, 8, 2.4, 3.1, C.blue);
}
