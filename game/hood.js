// Everything outside the campus wall that is not a road, the railway or the lake park: the open land, the houses and the trees between them.
// SEEN (Google Earth 14 Nov 2026): flat roofs in grey, beige and brown with black stains; sheet roofs in blue, white, terracotta and rust; black and white tanks; a few solar panels;
//  rows of small brown-roofed houses west of the campus; dark trees in nearly every gap; dry brown land with dirt tracks between the street and the railway in the south-west.
// SEEN (Street View, Mar 2026): cream and white houses of 2 to 4 floors, some with a strong red or orange part, sun shades over the windows, balconies with steel rails, low cream walls with a brown cap along the street.
// GUESS: which house has which colour, how many floors, windows and roof things. Shapes: OpenStreetMap.
import * as THREE from 'three';
import { taken } from './near.js';
import { Batch, rnd, ccw, inside } from './build.js';
import { BOUND, centre } from './campus.js';
import { dist } from './lay.js';
import * as parking from './parking.js';
import * as TV from './talav_plan.js';
import * as railway from './railway.js';
import { ground, weather, U } from './look.js';
import { bend, rise } from './land.js';
// width of a road, by its kind on the map
export const W = {
  primary: 13,
  secondary: 11,
  tertiary: 8,
  residential: 6.5,
  living_street: 5,
  service: 4.5,
  path: 2,
  unclassified: 6,
};
// width of a road of around.json: its own (fifth value, metres) or the one of its class
export const wide = (r) => r[4] || W[r[0]] || 4;
const hypot = Math.hypot,
  pick = (l) => l[(rnd() * l.length) | 0],
  MID = [0, -20];
const paper = (w, h = w) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
};
const photo = (c, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// draws map shapes on a small square picture that covers `size` metres round the middle of the map
const plan = (px, size) => {
  const [c, g] = paper(px),
    k = px / size,
    X = (x) => (x + size / 2) * k,
    Y = (y) => (size / 2 - y) * k,
    path = (p, shut) => {
      g.beginPath();
      p.forEach((a, i) => g[i ? 'lineTo' : 'moveTo'](X(a[0]), Y(a[1])));
      if (shut) g.closePath();
    };
  g.lineJoin = g.lineCap = 'round';
  return {
    c,
    g,
    line: (p, w, col, shut) => {
      g.strokeStyle = col;
      g.lineWidth = w * k;
      path(p, shut);
      g.stroke();
    },
    fill: (p, col) => {
      g.fillStyle = col;
      path(p, true);
      g.fill();
    },
    read: () => {
      const d = g.getImageData(0, 0, px, px).data;
      return (x, y) => {
        const i = X(x) | 0,
          j = Y(y) | 0;
        return i < 0 || j < 0 || i >= px || j >= px ? 0 : d[(j * px + i) * 4];
      };
    },
  };
};

// ---- open land ----
// open land in 100 m tiles: one giant tile lost depth precision and covered the roads near the camera
// What grows where comes from a small map picture (red = bare soil, green = dark growth). It is painted in buildHouses, where the houses are known.
const LAND = 1280,
  soil = plan(256, LAND),
  soilT = photo(soil.c, false);
// metres from the campus wall
const RING = [...BOUND, BOUND[0]],
  away = (x, y) => (inside(x, y, BOUND) ? 0 : dist(x, y, RING));
// Land far from the campus: cells of 16.7 m instead of the 8 m of bend(). Big cells cut through hollows and hills, so each point is as much lower
// as the cells round it are wrong. So the land never comes up through a road or a house, and it runs a little below the edge of the fine land, where no gap can open.
function farLand(g, squares) {
  const S = 50 / 3,
    low = new Map(),
    lower = (x, y) => {
      const k = Math.round(x / S) + ',' + Math.round(y / S);
      if (!low.has(k)) {
        let m = 0;
        for (const a of [-S, 0])
          for (const b of [-S, 0]) {
            const c = [rise(x + a, y + b), rise(x + a + S, y + b), rise(x + a, y + b + S), rise(x + a + S, y + b + S)];
            for (let i = 0; i < 5; i++)
              for (let j = 0; j < 5; j++) {
                const u = i / 4,
                  v = j / 4,
                  h = (c[0] * (1 - u) + c[1] * u) * (1 - v) + (c[2] * (1 - u) + c[3] * u) * v;
                m = Math.max(m, h - rise(x + a + S * u, y + b + S * v));
              }
          }
        low.set(k, -0.06 - m);
      }
      return [x, y, low.get(k)];
    };
  for (const [x, y] of squares)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const a = x + i * S,
          b = y + j * S;
        g.quad(lower(a, b), lower(a + S, b), lower(a + S, b + S), lower(a, b + S), [0, 0, 1], '#ffffff');
      }
}
export function buildLand({ scene, std, tG }) {
  const g = new Batch(),
    squares = [];
  for (let x = -2000; x < 2000; x += 100)
    for (let y = -2000; y < 2000; y += 100)
      if (!parking.tile(g, x, y) && !TV.skip(x, y)) {
        const put = (a, b, s) => g.quad([a, b, -0.04], [a + s, b, -0.04], [a + s, b + s, -0.04], [a, b + s, -0.04], [0, 0, 1], '#ffffff');
        // beyond the height data the land is flat, so one square is enough
        const quarters = [0, 50].flatMap((i) => [0, 50].map((j) => [x + i, y + j])),
          far = x < -600 || x >= 600 || y < -600 || y >= 700 ? [] : quarters.filter(([a, b]) => away(a + 25, b + 25) > 160);
        if (!far.length) put(x, y, 100);
        else for (const q of quarters) far.includes(q) ? squares.push(q) : put(...q, 50);
      }
  TV.hole(g);
  bend(g);
  farLand(g, squares);
  const mat = ground(std({ ...tG, roughness: 1 }), 0.5, 0.2),
    was = mat.onBeforeCompile;
  // the grass photo only gives the fine grain. The colour is dry earth, dusty olive or dark green
  mat.onBeforeCompile = (s, r) => {
    was.call(mat, s, r);
    s.uniforms.uSoil = { value: soilT };
    s.fragmentShader =
      'uniform sampler2D uSoil;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `{vec2 q=vWp.xz;vec3 mk=texture2D(uSoil,vec2(q.x/${LAND}.+.5,.5-q.y/${LAND}.)).rgb;float n=nse(q*.05)*.5+nse(q*.19+9.)*.3+nse(q*1.1)*.2,k=nse(q*.031+40.)*.6+nse(q*.33+3.)*.4;
float grain=clamp(dot(diffuseColor.rgb,vec3(.3,.59,.11))/.125,.25,2.2);
vec3 c=mix(vec3(.17,.165,.062),vec3(.27,.225,.105),smoothstep(.35,.65,k));c=mix(c,vec3(.055,.085,.03),smoothstep(.42,.66,mk.g*.75+(k-.5)*.8));
c=mix(c,mix(vec3(.36,.255,.155),vec3(.3,.235,.165),k),smoothstep(.38,.62,mk.r+(n-.5)*1.3));diffuseColor.rgb=c*mix(1.,grain,.55);}
#include <color_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'land';
  const m = g.mesh(mat, false);
  m.renderOrder = 4;
  scene.add(m);
}
const paintSoil = (around) => {
  const { g, c, line, fill } = soil;
  g.fillStyle = 'rgb(70,95,0)';
  g.fillRect(0, 0, c.width, c.height);
  // between the station road and the road on the other side of the railway: dry scrub
  fill(
    [
      [-330, 215],
      [-295, 110],
      [-180, -35],
      [-105, -122],
      [40, -222],
      [70, -250],
      [0, -335],
      [-60, -318],
      [-240, -150],
      [-420, 20],
      [-430, 260],
    ],
    'rgb(165,60,0)',
  );
  line(
    [
      [-425, 60],
      [-330, -20],
      [-215, -125],
      [-110, -245],
      [-70, -290],
    ],
    9,
    'rgb(255,0,0)',
  );
  line(
    [
      [-300, 60],
      [-190, -70],
      [-95, -150],
      [20, -235],
    ],
    7,
    'rgb(225,20,0)',
  );
  for (const r of around.r) if (!r[2]) line(r[3], wide(r) + 7, 'rgb(190,40,0)');
  for (const b of around.b) {
    const p = b.slice(0, -1);
    line(p, 7, 'rgb(205,60,0)', true);
    fill(p, 'rgb(205,60,0)');
  }
  soilT.needsUpdate = true;
};

// ---- houses ----
// One picture with 8 strips, each one floor high (3.2 m) and 8 windows of 3.2 m wide. The wall is white here, the colour comes from the house.
const TILE = 150; // houses in one square of this size are one mesh, so squares outside the picture are skipped
const BAY = 3.2,
  ROWS = { home: 0, shop: 1, balcony: 2, shade: 3, box: 4, side: 5, flat: 6, row: 7 };
function facades() {
  const [c, g] = paper(1024),
    R = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    },
    K = 40; // K = dots per metre
  R(0, 0, 1024, 1024, '#f1eee6');
  for (let i = 0; i < 9000; i++)
    R(
      rnd() * 1024,
      rnd() * 1024,
      1 + rnd() * 5,
      1 + rnd() * 9,
      `rgba(${rnd() < 0.5 ? '90,80,65' : '255,255,255'},${0.02 + rnd() * 0.05})`,
    );
  const glass = ['#26323f', '#2d3b49', '#202a35', '#34434f'];
  // window: hole with a dark upper edge, glass, frame, bars, sill and the stains under it
  const win = (x, y, w, h, { bars = true, frame = '#e2e0d8', shade = 0 } = {}) => {
    x *= K;
    y *= K;
    w *= K;
    h *= K;
    R(x - 3, y - 3, w + 6, h + 6, '#b9b3a6');
    R(x, y, w, h, pick(glass));
    if (rnd() < 0.45) R(x + 2, y + 2, w * (0.2 + rnd() * 0.3), h - 4, pick(['#8b8069', '#6b4a45', '#5b6470', '#a09a88']));
    R(x, y, w, 5, '#11161c');
    for (let i = 0; i <= 2; i++) R(x + ((w - 3) * i) / 2, y, 3, h, frame);
    R(x, y, w, 2, frame);
    R(x, y + h - 3, w, 3, frame);
    if (bars) {
      g.globalAlpha = 0.55;
      for (let q = y + 8; q < y + h; q += 7) R(x, q, w, 1.4, '#c9c6bd');
      g.globalAlpha = 1;
    }
    if (shade) {
      R(x - 9, y - 16, w + 18, 9, '#dcd7cb');
      R(x - 9, y - 7, w + 18, 7, 'rgba(40,34,28,.5)');
    }
    R(x - 5, y + h, w + 10, 4, '#dedacf');
    for (const s of [x - 2, x + w - 4]) R(s, y + h + 4, 5, 14 + rnd() * 26, 'rgba(70,60,48,.16)');
  };
  const door = (x, y, w, h, col) => {
    R(x * K - 3, y * K - 3, w * K + 6, h * K + 3, '#a39c8d');
    R(x * K, y * K, w * K, h * K, col);
    R(x * K + 4, y * K + 6, w * K - 8, h * K * 0.38, 'rgba(0,0,0,.18)');
    R(x * K + 4, y * K + h * K * 0.5, w * K - 8, h * K * 0.42, 'rgba(0,0,0,.14)');
  };
  const rail = (x, y, w, h, col, solid) => {
    x *= K;
    y *= K;
    w *= K;
    h *= K;
    if (solid) {
      R(x, y, w, h, '#e3ded2');
      R(x, y, w, 4, '#c8c2b4');
      R(x, y + h - 3, w, 3, 'rgba(60,50,40,.35)');
      return;
    }
    R(x, y, w, 3, col);
    R(x, y + h * 0.5, w, 1.6, col);
    for (let q = x; q < x + w; q += 6) R(q, y, 1.8, h, col);
    R(x, y + h - 3, w, 3, '#b7b0a2');
  };
  const ac = (x, y) => {
      R(x * K, y * K, 34, 24, '#d8d9d5');
      R(x * K + 3, y * K + 4, 17, 17, '#85898a');
      R(x * K, y * K + 24, 34, 3, 'rgba(0,0,0,.35)');
    },
    pipe = (x) => {
      R(x * K, 0, 4, 128, '#b8b3a6');
      R(x * K + 4, 0, 2, 128, 'rgba(0,0,0,.18)');
    };
  const row = (r, f) => {
    for (let i = 0; i < 8; i++) {
      g.save();
      g.beginPath();
      g.rect(i * 128, r * 128, 128, 128);
      g.clip();
      g.translate(i * 128, r * 128);
      f(i);
      g.restore();
    }
  };
  row(ROWS.home, (i) => {
    R(0, 112, 128, 16, 'rgba(120,96,70,.35)');
    if (i % 4 === 1) {
      R(8, 26, 112, 102, '#23211f');
      R(8, 26, 112, 8, '#0f0e0d');
      R(20, 84, 88, 30, pick(['#7d8389', '#5b2f2c', '#c9ccca', '#384a5e']));
      R(28, 68, 68, 18, '#1a2027');
      R(24, 108, 14, 16, '#0c0c0c');
      R(88, 108, 14, 16, '#0c0c0c');
    } else if (i % 4 === 3) {
      door(0.5, 0.95, 1, 2.25, pick(['#5a3a26', '#6d4a30', '#3f4d52']));
      win(2, 1, 0.8, 1.2, { shade: 1 });
    } else win(0.7, 1, 1.7, 1.35, { shade: 1 });
  });
  row(ROWS.shop, (i) => {
    R(4, 34, 120, 94, '#75787a');
    if (i % 3 === 1) {
      R(4, 34, 120, 94, '#1d1b19');
      for (const y of [54, 72, 90])
        for (let x = 9; x < 116; x += 5 + rnd() * 3)
          R(x, y + rnd() * 5, 4 + rnd() * 2, 11, pick(['#6e3a2a', '#8b7a44', '#3c5262', '#948f82', '#445639']));
      R(8, 108, 112, 20, '#54483b');
    } else for (let y = 36; y < 128; y += 5) R(4, y, 120, 2, 'rgba(0,0,0,.22)');
    R(0, 8, 128, 24, ['#a63a2c', '#e4e1d8', '#2c5b86', '#d2a53a', '#3c7050', '#e4e1d8', '#7a3d5e', '#4a4d50'][i]);
    R(14, 15, 64 + rnd() * 30, 9, i % 4 === 1 ? '#a63a2c' : 'rgba(255,255,255,.75)');
    R(0, 32, 128, 5, 'rgba(0,0,0,.45)');
  });
  row(ROWS.balcony, (i) => {
    R(6, 8, 116, 120, '#a59d8e');
    R(6, 8, 116, 14, '#4d463d');
    door(1.1, 0.75, 1.05, 2.2, pick(['#5a3a26', '#24303b', '#6d4a30']));
    if (i % 2) win(2.35, 0.85, 0.5, 1.1);
    if (i % 3 === 0)
      for (let k = 0; k < 4; k++) R(12 + k * 9, 46, 7, 26 + rnd() * 14, pick(['#b5533f', '#d9d5ca', '#4f7396', '#c99b3f']));
    rail(0.1, 2.12, 3, 1.02, pick(['#3a3d40', '#8f9396', '#5b2f2c']), i % 4 === 2);
  });
  row(ROWS.shade, (i) => {
    win(0.65, 0.95, 1.9, 1.35, { shade: 1 });
    if (i % 4 === 2) ac(2.35, 2.5);
    if (i % 4 === 0) pipe(3);
  });
  row(ROWS.box, (i) => {
    if (i % 2) {
      /* balcony closed with a steel grille */ R(8, 30, 112, 80, '#2a2c2d');
      R(14, 40, 30, 60, '#6d6558');
      g.globalAlpha = 0.8;
      for (let x = 8; x <= 120; x += 8) R(x, 30, 1.8, 80, '#cfcdc4');
      for (let y = 30; y <= 110; y += 13) R(8, y, 112, 1.8, '#cfcdc4');
      g.globalAlpha = 1;
      R(4, 110, 120, 8, '#d6d1c4');
      R(4, 20, 120, 9, '#dcd7cb');
    } else {
      win(0.75, 1, 1.6, 1.3, { bars: false });
      if (i === 4) ac(2.4, 2.35);
    }
  });
  row(ROWS.side, (i) => {
    if (i % 4 === 1) win(1.2, 0.75, 0.6, 0.6, { shade: 1 });
    else if (i % 4 === 2) win(0.95, 0.95, 1.1, 1.25, { shade: 1 });
    if (i % 4 === 0) {
      pipe(1.4);
      pipe(1.62);
    }
    g.fillStyle = 'rgba(60,54,46,.10)';
    for (let k = 0; k < 5; k++) g.fillRect(rnd() * 120, 0, 3 + rnd() * 9, 40 + rnd() * 88);
  });
  row(ROWS.flat, (i) => {
    R(0, 0, 128, 7, '#d3cdc0');
    if (i % 4 === 3) {
      R(20, 8, 88, 120, '#8d8578');
      R(20, 8, 88, 10, '#453f37');
      door(1.15, 0.8, 0.9, 2.1, '#2b3947');
      rail(0.5, 2.15, 2.2, 1, '#d9d6cc', true);
    } else win(0.55, 0.85, 2.1, 1.4, { bars: i % 2 === 0, frame: '#efeee9' });
  });
  row(ROWS.row, (i) => {
    if (i % 2) door(1.1, 0.95, 0.95, 2.25, pick(['#4b5f66', '#5a3a26', '#7a5a3a', '#37506b']));
    else win(0.85, 1.05, 1.4, 1.15, { shade: 1 });
    R(0, 100, 128, 28, 'rgba(110,85,62,.22)');
  });
  const t = photo(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}
// What a face is, is kept in the second number of its picture place: 0 to 1 = facade, 2 = concrete, 3 = corrugated sheet, 4 = solar panel, 5 = plain
const CONC = 2,
  SHEET = 3,
  SOLAR = 4,
  PLAIN = 5.5;
class Town extends Batch {
  constructor() {
    super();
    this.kind = PLAIN;
    this.far = false; // far houses get simpler things on the roof
  }
  quad(...q) {
    super.quad(...q);
    const u = this.u,
      k = u.length;
    for (let i = k - 7; i < k; i += 2) u[i] = this.kind;
  }
  // place of the last quad on the picture: along, up
  uv(a, b, c, d) {
    this.u.splice(-8, 8, a, c, b, c, b, d, a, d);
  }
  as(kind, f) {
    const k = this.kind;
    this.kind = kind;
    f();
    this.kind = k;
  }
  roof(p, h, c) {
    const k = this.u.length;
    super.flat(p, h, c);
    for (let i = k + 1; i < this.u.length; i += 2) this.u[i] = CONC;
  }
  tank(x, y, h, r, H, c) {
    if (this.far) return this.box(x, y, h, [1, 0], r * 1.8, r * 1.8, H, c);
    const P = (i, z) => [x + Math.cos(i * 0.7854) * r, y + Math.sin(i * 0.7854) * r, z];
    for (let i = 0; i < 8; i++)
      this.quad(
        P(i, h),
        P(i + 1, h),
        P(i + 1, h + H),
        P(i, h + H),
        [Math.cos((i + 0.5) * 0.7854), Math.sin((i + 0.5) * 0.7854), 0],
        c,
      );
    this.quad(P(0, h + H), P(1, h + H), P(2, h + H), P(3, h + H), [0, 0, 1], c);
    this.quad(P(0, h + H), P(3, h + H), P(4, h + H), P(7, h + H), [0, 0, 1], c);
    this.quad(P(4, h + H), P(5, h + H), P(6, h + H), P(7, h + H), [0, 0, 1], c);
  }
}
function townMat(std) {
  const m = weather(std({ map: facades(), roughness: 0.9 })),
    was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    s.uniforms.uNight = U.night;
    s.fragmentShader =
      'uniform float uNight;vec3 glow;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
{glow=vec3(0.);float k=vMapUv.y,u=vMapUv.x,f=fwidth(u);vec4 q=texture2D(map,vMapUv);vec2 w=vWp.xz;
if(k<1.5){diffuseColor.rgb*=q.rgb;glow=vec3(1.,.66,.32)*smoothstep(.004,.02,q.b-q.r*1.3)*step(.5,hsh(vec2(floor(u*8.),floor(k*8.)+3.)))*smoothstep(1.,1.9,uNight)*.8;}
else if(k<3.){float a=nse(w*.3+5.)*.6+nse(w*1.5)*.4;diffuseColor.rgb*=1.12-.62*smoothstep(.45,.8,a);diffuseColor.rgb*=1.+.18*(nse(w*.9+31.)-.5);diffuseColor.rgb*=1.-.25*smoothstep(.62,.7,nse(w*.17+70.));}
else if(k<4.){diffuseColor.rgb*=mix(.8+.28*sin(u*26.),.86,smoothstep(.05,.14,f));diffuseColor.rgb*=1.-.3*step(.94,fract(u));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.085,.04),.7*smoothstep(.55,.85,nse(w*.8+11.)*.6+nse(w*3.)*.4));}
else if(k<5.){float e=min(fract(u),1.-fract(u)),g=min(fract((k-4.)*4.),1.-fract((k-4.)*4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5),.7*max(1.-smoothstep(.0,.03+f,e),1.-smoothstep(.0,.05+f,g)));}}`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;');
  };
  m.customProgramCacheKey = () => 'town';
  return m;
}
const WALLS = [
    '#efe8d8',
    '#e9e6dd',
    '#f1ece0',
    '#e2dccd',
    '#dcd9d0',
    '#ead9b8',
    '#e8cfa6',
    '#e6c4a4',
    '#d9dcd6',
    '#cfd8d6',
    '#e9ddc4',
    '#d8cbb6',
    '#e4d4c4',
    '#d2ddcb',
  ],
  STRONG = ['#b5382c', '#c8552c', '#d98a2e', '#a4452f', '#3e6f96', '#7d8f5a'],
  ROOF = ['#8d867a', '#9b9385', '#7f7a72', '#a59c8b', '#757068', '#91866f'],
  BROWN = ['#86624f', '#916d57', '#785747', '#957760', '#83695a'],
  SHEETS = ['#4f7fa8', '#5b8fb5', '#d9dcdb', '#e2e2de', '#c9cfd2', '#b0563c', '#a34a35', '#8a6048', '#7f8b90'];
export function buildHouses({ scene, std, around }) {
  land = scene;
  paintSoil(around);
  const roads = around.r.map((q) => ({
    w: wide(q) / 2,
    big: /primary|secondary|tertiary/.test(q[0]),
    q: q[3],
    a: [
      Math.min(...q[3].map((p) => p[0])) - 20,
      Math.max(...q[3].map((p) => p[0])) + 20,
      Math.min(...q[3].map((p) => p[1])) - 20,
      Math.max(...q[3].map((p) => p[1])) + 20,
    ],
  }));
  // free space from a point to the nearest road
  const road = (x, y) => {
    let m = 99,
      big = false;
    for (const r of roads) {
      if (x < r.a[0] || x > r.a[1] || y < r.a[2] || y > r.a[3]) continue;
      const d = dist(x, y, r.q) - r.w;
      if (d < m) {
        m = d;
        big = r.big;
      }
    }
    return [m, big];
  };
  const maps = new Map(),
    near = (x, y) => hypot(x - MID[0], y - MID[1]) < 240,
    // Far houses: walls with painted windows and a roof as high as the low wall round it, which cannot be seen from the ground
    distant = (x, y) => hypot(x - MID[0], y - MID[1]) > 250 && away(x, y) > 130;
  let id = 0;
  // one wall a to b from the ground up. front: it looks at a street
  const wall = (T, a, b, o, from = 0) => {
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) return;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = [u[1], -u[0], 0],
      P = (s, h, d = 0) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d, h],
      H = o.lv * BAY,
      nb = Math.round(l / BAY) || (l > 1.7 ? 1 : 0),
      st = l / (nb || 1),
      off = (id++ % 61) * 8 + ((rnd() * 8) | 0);
    const [rd, big] = nb && !from ? road(...P(l / 2, 0, 1).slice(0, 2)) : [99, false],
      front = rd < 13,
      shop = front && big && rnd() < 0.4,
      lit = front && nb > 1 && o.lv > 2 && rnd() < 0.36 ? (rnd() * nb) | 0 : -1,
      mine = o.home && rnd() < 0.55;
    for (let f = 0; f < o.lv; f++) {
      const y = f * BAY;
      if (o.far && from) break;
      if (!nb || from) {
        T.quad(P(0, Math.max(y, from)), P(l, Math.max(y, from)), P(l, y + BAY), P(0, y + BAY), n, o.c);
        continue;
      }
      const r = f ? (front || mine ? o.up : ROWS.side) : shop ? ROWS.shop : front ? o.low : ROWS.side,
        v0 = 1 - (r + 0.992) / 8,
        v1 = 1 - (r + 0.008) / 8,
        part = (s, t, c) => {
          if (t <= s) return;
          T.quad(P(s * st, y), P(t * st, y), P(t * st, y + BAY), P(s * st, y + BAY), n, c);
          T.uv((off + s) / 8, (off + t) / 8, v0, v1);
        };
      if (lit >= 0) {
        part(0, lit, o.c);
        part(lit, lit + 1, o.strong);
        part(lit + 1, nb, o.c);
      } else part(0, nb, o.c);
      // balcony or long sun shade that stands out
      if (f && front && o.near && !o.row && nb > 1) {
        const w = Math.max(1, Math.round(nb * 0.45)),
          s = ((o.slab % (nb - w + 1)) + w / 2) * st;
        if (o.up === ROWS.balcony) {
          T.box(...P(s, 0, 0.5).slice(0, 2), y - 0.12, u, w * st - 0.2, 1, 0.14, o.c, true);
          T.box(...P(s, 0, 0.96).slice(0, 2), y, u, w * st - 0.2, 0.07, 0.9, f % 2 ? o.c : o.strong);
        } else T.box(...P(l / 2, 0, 0.25).slice(0, 2), y + 2.55, u, l, 0.5, 0.08, o.c, true);
      }
    }
    // low wall round the roof: outside, top, inside
    const z = H + (o.par || 0.9),
      c = o.cap;
    if (o.far) {
      const b = from ? o.next : H;
      if (z > b + 0.02) T.quad(P(0, b), P(l, b), P(l, z), P(0, z), n, from ? o.c : c);
      return;
    }
    T.quad(P(0, H), P(l, H), P(l, z), P(0, z), n, c);
    T.quad(P(0, z), P(l, z), P(l, z, -0.16), P(0, z, -0.16), [0, 0, 1], c);
    T.quad(P(0, H, -0.16), P(l, H, -0.16), P(l, z, -0.16), P(0, z, -0.16), [-n[0], -n[1], 0], c);
    // garden wall along the street
    if (o.near && rd > 2.6 && front && !shop && !from && rnd() < 0.75) {
      const e = 2,
        t = l * 0.62,
        ok = [0, t / 2, t].every(
          (s) => road(...P(s, 0, e + 0.3).slice(0, 2))[0] > 0.35 && !inside(...P(s, 0, e + 4).slice(0, 2), BOUND),
        );
      if (ok) {
        T.box(...P(t / 2, 0, e).slice(0, 2), 0, u, t, 0.16, 1.25, o.c);
        T.box(...P(t / 2, 0, e).slice(0, 2), 1.25, u, t + 0.04, 0.24, 0.09, '#8a5a48');
      }
    }
  };
  // things on a roof: x,y middle, u long side, L and D size of the free roof
  const top = (T, x, y, u, L, D, h, o) => {
    const v = [-u[1], u[0]],
      P = (s, t, z) => [x + u[0] * s + v[0] * t, y + u[1] * s + v[1] * t, z],
      side = rnd() < 0.5 ? 1 : -1,
      at = (s, t) => P(s, t, 0).slice(0, 2);
    if (L > 6 && D > 5.5 && rnd() < (o.row ? 0.45 : 0.85)) {
      const p = at(side * (L / 2 - 1.9), (rnd() < 0.5 ? 1 : -1) * (D / 2 - 1.6));
      T.box(...p, h, u, 2.9, 2.4, 2.3, o.c);
      if (!o.far) T.as(CONC, () => T.box(...p, h + 2.3, u, 3.3, 2.8, 0.14, o.roof, true));
      if (rnd() < 0.6) T.tank(...p, h + 2.44, 0.62, 1.15, rnd() < 0.62 ? '#1b1c1e' : '#dfe1df');
    } else if (rnd() < 0.8)
      T.tank(...at(side * (L / 2 - 1.3), (rnd() - 0.5) * (D - 2.6)), h + 0.25, 0.58, 1.1, rnd() < 0.62 ? '#1b1c1e' : '#dfe1df');
    const r = rnd();
    if (r < (o.row ? 0.34 : 0.42)) {
      /* terrace under a sheet roof */ const w = Math.min(L - 1, 3 + rnd() * L * 0.5),
        d = Math.min(D - 0.6, 2.8 + rnd() * D * 0.6),
        s = ((-side * (L - w)) / 2) * 0.9,
        c = pick(SHEETS),
        z = h + 2.2;
      for (const [k, b] of [
        [1, 0],
        [-1, 0.05],
      ]) {
        T.quad(
          P(s - w / 2, -d / 2, z - b),
          P(s + w / 2, -d / 2, z - b),
          P(s + w / 2, d / 2, z + 0.45 - b),
          P(s - w / 2, d / 2, z + 0.45 - b),
          [0, 0, k],
          k > 0 ? c : '#6d6a64',
        );
        if (k > 0) {
          T.uv(0, w, SHEET + 0.5, SHEET + 0.5);
        }
      }
      if (o.near)
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            T.box(...at(s + a * (w / 2 - 0.15), b * (d / 2 - 0.15)), h, u, 0.09, 0.09, b > 0 ? 2.55 : 2.2, '#6f7476');
      else T.box(...at(s, d / 2 - 0.2), h, u, w - 0.4, 0.1, 2.5, o.c);
    } else if (r < (o.row ? 0.4 : 0.6) && L > 6) {
      /* solar panels look south */ const q = 1 + (L > 10),
        X = at(-side * L * 0.16, 0);
      for (let i = 0; i < q; i++) {
        const c = [X[0], X[1] + (i - (q - 1) / 2) * 2.7],
          w = Math.min(2.6, D / 2 - 0.8);
        T.quad(
          [c[0] - w, c[1] - 0.9, h + 0.45],
          [c[0] + w, c[1] - 0.9, h + 0.45],
          [c[0] + w, c[1] + 0.9, h + 1.15],
          [c[0] - w, c[1] + 0.9, h + 1.15],
          [0, -0.36, 0.93],
          '#22324e',
        );
        T.uv(0, w * 2, SOLAR + 0.01, SOLAR + 0.49);
        if (!o.far) T.box(c[0], c[1] + 0.75, h, [1, 0], w * 1.8, 0.06, 1, '#8f9498');
      }
    }
  };
  const area = (p) =>
    Math.abs(
      p.reduce((s, a, i) => {
        const b = p[(i + 1) % p.length];
        return s + a[0] * b[1] - b[0] * a[1];
      }, 0) / 2,
    );
  const look = (lv, c, o = {}) => {
    const w = pick(WALLS),
      q = {
        lv,
        c: w,
        strong: pick(STRONG),
        up: pick([ROWS.balcony, ROWS.shade, ROWS.box, ROWS.shade]),
        low: ROWS.home,
        slab: (rnd() * 9) | 0,
        near: near(...c),
        far: distant(...c),
        roof: pick(ROOF),
        home: true,
        ...o,
      };
    q.cap = o.cap || (rnd() < 0.12 ? q.strong : w);
    return q;
  };
  for (const b of around.b) {
    if (taken(b.slice(0, -1))) continue;
    const p = ccw(b.slice(0, -1)),
      m = centre(p),
      A = area(p),
      size = distant(...m) ? TILE * 2 : TILE, // far away bigger squares, for fewer draw calls
      key = [size, Math.floor(m[0] / size), Math.floor(m[1] / size)].join(),
      T = maps.get(key) || maps.set(key, new Town()).get(key);
    T.far = distant(...m);
    let k = 0,
      L = 0;
    p.forEach((a, i) => {
      const e = p[(i + 1) % p.length],
        l = hypot(e[0] - a[0], e[1] - a[1]);
      if (l > L) {
        L = l;
        k = i;
      }
    });
    const a = p[k],
      e = p[(k + 1) % p.length],
      u = [(e[0] - a[0]) / L, (e[1] - a[1]) / L],
      D = A / L;
    // a whole block on the map with four corners is really two rows of small houses
    if (p.length === 4 && A > 290 && D > 9 && L < 60 && m[0] < 70 && !b[b.length - 1]) {
      const c = p[(k + 2) % 4],
        d = p[(k + 3) % 4],
        n = Math.max(2, Math.round(L / 7)),
        r = D > 15 ? 2 : 1,
        mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
        G = (i, j) => mix(mix(a, e, i / n), mix(d, c, i / n), j / r),
        tone = [pick(WALLS), pick(WALLS), pick(WALLS)],
        U = [];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < r; j++)
          U.push(
            look(rnd() < 0.62 ? 2 : rnd() < 0.8 ? 3 : 1, m, {
              c: rnd() < 0.7 ? pick(tone) : pick(WALLS),
              up: pick([ROWS.shade, ROWS.shade, ROWS.balcony, ROWS.box]),
              low: pick([ROWS.row, ROWS.home]),
              roof: rnd() < 0.75 ? pick(BROWN) : pick(ROOF),
              row: true,
              par: 0.55 + rnd() * 0.5,
            }),
          );
      const at = (i, j) => (i < 0 || j < 0 || i >= n || j >= r ? null : U[i * r + j]);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < r; j++) {
          const o = at(i, j),
            q = [G(i, j), G(i + 1, j), G(i + 1, j + 1), G(i, j + 1)],
            nb = [at(i, j - 1), at(i + 1, j), at(i, j + 1), at(i - 1, j)],
            h = o.lv * BAY,
            z0 = h + (o.far ? o.par : 0.02);
          q.forEach((s, w) => {
            const o2 = nb[w];
            if (o2) o.next = o2.lv * BAY + o2.par; // top of the next house
            wall(T, s, q[(w + 1) % 4], o, o2 ? (o2.lv < o.lv ? o2.lv * BAY + 0.01 : h - 0.02) : 0);
          });
          T.roof(q, z0, o.roof);
          const z = centre(q);
          top(
            T,
            ...z,
            u,
            hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) - 0.5,
            hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) - 0.5,
            z0,
            o,
          );
        }
      continue;
    }
    const lv = b[b.length - 1] || (A > 330 ? 3 + ((rnd() * 2) | 0) : A < 70 ? 1 + ((rnd() * 2) | 0) : 2 + ((rnd() * 2.4) | 0)),
      o = look(lv, m, A > 330 ? { up: pick([ROWS.flat, ROWS.box]), low: ROWS.home, home: true } : {}),
      h = lv * BAY + (o.far ? 0.9 : 0.02);
    p.forEach((s, i) => wall(T, s, p[(i + 1) % p.length], o));
    T.roof(p, h, o.roof);
    // more than one patch of things on a long roof
    const q = L > 26 ? Math.min(5, Math.round(L / 16)) : 1,
      v = [-u[1], u[0]];
    for (let i = 0; i < q; i++) {
      const x = q > 1 ? a[0] + (u[0] * L * (i + 0.5)) / q + (v[0] * D) / 2 : m[0],
        y = q > 1 ? a[1] + (u[1] * L * (i + 0.5)) / q + (v[1] * D) / 2 : m[1],
        l = Math.min(L / q, D * 2) * (p.length > 5 ? 0.72 : 0.94);
      if (inside(x, y, p) && [-1, 1].every((s) => inside(x + u[0] * l * 0.45 * s, y + u[1] * l * 0.45 * s, p)))
        top(T, x, y, u, l, D * (p.length > 5 ? 0.72 : 0.94), h, o);
    }
  }
  const mat = townMat(std);
  for (const [k, T] of maps) {
    const m = T.mesh(mat);
    m.name = 'houses ' + k;
    scene.add(m);
  }
}
let land; // the scene, kept for plantHood

// ---- trees between the houses ----
// a far tree: a dark ball, big cards with many leaves round it, a trunk with three sides (58 triangles)
function crown() {
  const p = [],
    n = [],
    u = [],
    ix = [],
    o = new THREE.Vector3(0, 3.4, 0),
    add = (v, q, a, b) => {
      p.push(v.x, v.y, v.z);
      n.push(q.x, q.y, q.z);
      u.push(a, b);
    };
  const ball = new THREE.IcosahedronGeometry(1, 0).attributes.position;
  for (let i = 0; i < ball.count; i++) {
    const d = new THREE.Vector3().fromBufferAttribute(ball, i);
    add(
      d
        .clone()
        .multiply(new THREE.Vector3(1.9, 2.2, 1.9))
        .add(o),
      d,
      0.5 + d.x * 0.1,
      0.5 + d.z * 0.1,
    );
    ix.push(i);
  }
  for (let k = 0; k < 16; k++) {
    const a = k * 2.4,
      y = 1 - ((k + 0.5) / 16) * 1.55,
      r = Math.sqrt(1 - y * y * 0.98),
      d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
      c = d
        .clone()
        .multiply(new THREE.Vector3(1.9, 2, 1.9))
        .add(o),
      rt = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(d).normalize(),
      up = d.clone().cross(rt).addScaledVector(d, 0.45).normalize(),
      s = 1.35 + rnd() * 0.5,
      b = p.length / 3;
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const v = c
        .clone()
        .addScaledVector(rt, x * s)
        .addScaledVector(up, z * s);
      add(v, v.clone().sub(o).normalize(), (x + 1) / 2, (z + 1) / 2);
    }
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  // the trunk takes the brown spot in the corner of the picture
  for (let k = 0; k < 3; k++) {
    const b = p.length / 3;
    for (const [a, y, q] of [
      [k, 0, 0.17],
      [k + 1, 0, 0.17],
      [k + 1, 2.4, 0.12],
      [k, 2.4, 0.12],
    ]) {
      const c = Math.cos(a * 2.094),
        z = Math.sin(a * 2.094);
      add(new THREE.Vector3(c * q, y, z * q), new THREE.Vector3(c, 0, z), 0.02, 0.02);
    }
    ix.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  return g;
}
function crownMat() {
  const [c, g] = paper(256);
  for (let i = 0; i < 620; i++) {
    const a = rnd() * 6.28,
      r = Math.sqrt(rnd()) * 114 * (0.8 + 0.2 * Math.sin(a * 7)),
      l = 13 + rnd() * 20;
    g.save();
    g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    g.rotate(rnd() * 6.28);
    g.fillStyle = `hsl(${84 + rnd() * 28},${30 + rnd() * 18}%,${l}%)`;
    g.beginPath();
    g.ellipse(0, 0, 10, 4.6, 0, 0, 6.3);
    g.fill();
    g.restore();
  }
  g.fillStyle = '#8a7763';
  g.fillRect(0, 236, 20, 20);
  const m = new THREE.MeshStandardMaterial({ map: photo(c), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.9,1.,.45)*.35*max(reflectedLight.directDiffuse.g,0.);',
      );
  };
  m.customProgramCacheKey = () => 'crown';
  return m;
}
export function plantHood({ around, plant }) {
  // a picture of all places where no tree can stand, so that every try is only one look-up
  const full = plan(1200, 1200),
    put = (p, w) => {
      full.fill(p, '#fff');
      full.line(p, w, '#fff', true);
    };
  for (const b of around.b) full.line(b.slice(0, -1), 3.4, '#787878', true);
  put(BOUND, 0);
  for (const q of around.r) full.line(q[3], wide(q) + 2.8, '#fff');
  for (const b of around.b) put(b.slice(0, -1), 1.5);
  const taken = full.read(),
    used = new Map(),
    ok = (x, y, r) => {
      if (taken(x, y) > 200 || railway.onBank(x, y) || TV.inPark(x, y, 4)) return false;
      const i = Math.floor(x / 4),
        j = Math.floor(y / 4);
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++)
          if ((used.get((i + a) * 999 + j + b) || []).some((t) => hypot(t[0] - x, t[1] - y) < r)) return false;
      const k = i * 999 + j;
      (used.get(k) || used.set(k, []).get(k)).push([x, y]);
      return true;
    };
  // dry scrub between the station road and the railway: fewer trees
  const dry = (x, y) => soil.at(x, y) > 150 && y < -0.9 * x - 200;
  soil.at = soil.read();
  for (let i = 0, made = 0; i < 16000 && made < 1320; i++) {
    const a = rnd() * 6.28,
      r = Math.sqrt(rnd()) * 225,
      x = MID[0] + Math.cos(a) * r,
      y = MID[1] + Math.sin(a) * r;
    if ((dry(x, y) && rnd() < 0.6) || !ok(x, y, 3.1)) continue;
    const small = taken(x, y) > 60;
    plant(!small && rnd() < 0.06 ? 2 : 3, x, y, small ? 0.6 + rnd() * 0.2 : 0.8 + rnd() * 0.5);
    made++;
  }
  // Someone who walks inside the campus cannot see these far crowns behind the houses and the near trees, so then they are left out.
  // Only the high ground in the north-east looks over the houses.
  const far = new THREE.LOD();
  far.update = (cam) => {
    const p = cam.position,
      on = p.y - rise(p.x, -p.z) > 6 || (p.x > 28 && p.z < -140) || !inside(p.x, -p.z, BOUND);
    for (const m of far.children) m.visible = on;
  };
  far.name = 'far crowns';
  land.add(far);
  const l = new Map();
  for (let i = 0, made = 0; i < 26000 && made < 2900; i++) {
    const a = rnd() * 6.28,
      r = 215 + rnd() ** 1.25 * 375,
      x = MID[0] + Math.cos(a) * r,
      y = MID[1] + Math.sin(a) * r;
    if ((dry(x, y) && rnd() < 0.6) || !ok(x, y, 3.4)) continue;
    const k = Math.floor(((a + 0.4) / 6.28) * 6);
    (l.get(k) || l.set(k, []).get(k)).push([x, y]);
    made++;
  }
  const g = crown(),
    m = crownMat(),
    d = new THREE.Object3D(),
    c = new THREE.Color();
  for (const q of l.values()) {
    const t = new THREE.InstancedMesh(g, m, q.length);
    q.forEach(([x, y], i) => {
      const s = 0.85 + rnd() * 0.75;
      d.position.set(x, -0.3, -y);
      d.rotation.y = rnd() * 6.28;
      d.scale.set(s, s * (0.85 + rnd() * 0.4), s);
      d.updateMatrix();
      t.setMatrixAt(i, d.matrix);
      t.setColorAt(i, c.setHSL(0.19 + rnd() * 0.07, 0.3 + rnd() * 0.25, 0.66 + rnd() * 0.28));
    });
    t.name = 'far crowns';
    t.receiveShadow = true;
    t.computeBoundingSphere();
    far.add(t);
  }
}
