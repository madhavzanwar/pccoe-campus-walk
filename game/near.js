// What stands right beside the campus: shops, houses and roadsides, one file for each side in near/.
// A file exports AREA (a map shape: the houses of the open map in it are left out by hood.js, the file draws them) and build(kit).
import * as THREE from 'three';
import { Batch, C, GLASS, building, ccw, inside, reseed, rnd } from './build.js';
import { centre } from './campus.js';
import { drape, rise } from './land.js';
import { shopLight, streetLight, streetLights } from './look.js';
import * as stationWest from './near/station_west.js';
import * as stationFront from './near/station_front.js';
import * as stationEast from './near/station_east.js';
import * as west from './near/west.js';
import * as northWest from './near/north_west.js';
import * as north from './near/north.js';
import * as northEast from './near/north_east.js';
import * as east from './near/east.js';
import * as southEast from './near/south_east.js';
import * as wires from './near/wires.js';
import * as life from './near/life.js';

const SIDES = { stationWest, stationFront, stationEast, west, northWest, north, northEast, east, southEast, wires, life };
const sideOf = (p) => Object.keys(SIDES).find((k) => SIDES[k].AREA && inside(...centre(p), SIDES[k].AREA));
// true if a file in near/ draws this house
export const taken = (p) => !!sideOf(p);

// All signs of one side share one picture, so they cost one draw call
function signBoard(mats) {
  const size = 1024,
    canvas = document.createElement('canvas'),
    g = (canvas.width = canvas.height = size) && canvas.getContext('2d'),
    pos = [],
    uv = [],
    index = [],
    done = new Map();
  let x = 0,
    y = 0,
    row = 0;
  const place = (w, h, o) => {
    const key = JSON.stringify([w, h, o]);
    if (done.has(key)) return done.get(key);
    const k = Math.min(o.dots || 64, 1000 / w),
      W = Math.ceil(w * k),
      H = Math.ceil(h * k);
    if (x + W + 2 > size) [x, y, row] = [0, y + row + 2, 0];
    if (y + H > size) {
      console.warn('near.js: the sign picture is full, use fewer or smaller signs');
      return [0, 0, 1, 1];
    }
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    g.fillStyle = o.bg || '#ffffff';
    g.fillRect(0, 0, W, H);
    if (o.draw) o.draw(g, W, H);
    const lines = o.lines || [];
    lines.forEach((t, i) => {
      const line = (H * 0.86) / lines.length;
      g.font = `${o.weight || 'bold'} ${line * 0.74}px ${o.font || 'Arial, sans-serif'}`;
      const wide = g.measureText(t).width;
      if (wide > W * 0.92) g.font = g.font.replace(/[\d.]+px/, `${(line * 0.74 * W * 0.92) / wide}px`);
      g.fillStyle = [].concat(o.ink || '#222222')[i] || [].concat(o.ink)[0];
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, W / 2, H * 0.07 + line * (i + 0.53));
    });
    g.restore();
    const r = [x / size, 1 - (y + H) / size, (x + W) / size, 1 - y / size];
    done.set(key, r);
    x += W + 2;
    row = Math.max(row, H);
    return r;
  };
  return {
    pos,
    // x,y middle of the sign, h lower edge, u direction (left to right for the reader), w width, H height
    sign(x, y, h, u, w, H, o) {
      const [a, b, c, d] = place(w, H, o),
        k = pos.length / 3,
        X = (u[0] * w) / 2,
        Y = (u[1] * w) / 2;
      pos.push(x - X, h, -(y - Y), x + X, h, -(y + Y), x + X, h + H, -(y + Y), x - X, h + H, -(y - Y));
      uv.push(a, b, c, b, c, d, a, d);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    mesh() {
      const geo = new THREE.BufferGeometry(),
        map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(index);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
      m.receiveShadow = true;
      return m;
    },
  };
}

/* The kit for build(kit):
 B, G            Batch of paint and Batch of glass (G.kind = GLASS.grille and so on), one mesh each for the whole side
 sign(x,y,h,u,w,H,{bg,ink,lines,draw})   a sign in the shared picture. draw(g,W,H) paints on it
 houses          map shapes of the houses in AREA, without the last number; houses[i].floors is that number (0 = not known)
 roads           [kind, name, inside the campus, points] from the open map
 solids          push [[x0,y0],[x1,y1]] for what people cannot walk through (the map shapes of houses are solid already)
 house(p,o,per)  a whole house with building() from build.js: o = {floors, fh, c, band, ww, wh, bay, glass, ledge, cap, roof, ...} as in bld/.
                 It stands level: at the height of the ground at o.at (a map point, for example its shop door) or else at its middle.
                 Returns {p, h, edge(i), level(fn)}. edge(i) = {a,b,L,u,n,P(s,o)} as in bld/. h = height of the roof
 level(at, fn)   everything that fn draws into B, G and with sign() stands level, at the height of the ground at the map point `at`.
                 Use it for things that belong to a house: shop fronts, balconies, stairs, roof things
 light(x,y,h,{r,glass})  a street lamp that shines at night, see streetLight() in look.js. h = lower edge of the glass
 shop(a,b,h,k)            the opening of an open shop, lit in the evening: from a=[x,y] to b (left to right for the reader), from height h to k
 Things outside level() follow the ground, point by point. Build from height 0 in both cases. */
export function buildNear({ scene, mats, solids, around }) {
  Object.entries(SIDES).forEach(([name, side], z) => {
    reseed(3000 + z * 97);
    const B = new Batch(),
      G = new Batch(true),
      board = signBoard();
    const flat = [[], [], []]; // which points stand level: [from, to] for paint, glass and signs
    let inside = false,
      base = null; // height of the ground at the point that decides, inside level()
    const level = (at, fn) => {
      if (inside) return fn();
      inside = true;
      const lists = [B.p, G.p, board.pos],
        from = lists.map((l) => l.length),
        h = (base = rise(...at)),
        r = fn();
      inside = false;
      base = null;
      lists.forEach((l, i) => {
        flat[i].push([from[i] / 3, l.length / 3]);
        for (let k = from[i]; k < l.length; k += 3) l[k + 1] += h - rise(l[k], -l[k + 2]);
      });
      return r;
    };
    const houses = around.b
      .filter((b) => sideOf(b.slice(0, -1)) === name)
      .map((b) => Object.assign(ccw(b.slice(0, -1)), { floors: b.at(-1) }));
    const house = (p, o, per = {}) => {
      const q = ccw(p),
        at = o.at || centre(q);
      const edge = (i) => {
        const a = q[i],
          b = q[(i + 1) % q.length],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
          n = [u[1], -u[0]];
        return { a, b, L, u, n, P: (s, f = 0) => [a[0] + u[0] * s + n[0] * f, a[1] + u[1] * s + n[1] * f] };
      };
      level(at, () => {
        building({ B, G, N: G.lamp }, q, o, per);
        // a foot below the walls for the sides where the ground is lower
        q.forEach((_, i) => {
          const { L, u, P } = edge(i);
          B.box(...P(L / 2, -0.05), -3, u, L, 0.2, 3.02, o.foot || '#a39c8e');
        });
      });
      return { p: q, h: o.floors * o.fh, edge, level: (fn) => level(at, fn) };
    };
    side.build({
      B,
      G,
      C,
      GLASS,
      THREE,
      scene,
      mats,
      solids,
      houses,
      roads: around.r,
      around,
      rnd,
      rise,
      level,
      house,
      sign: board.sign,
      light: (x, y, h, o) => streetLight(x, y, h + (base === null ? 0 : base - rise(x, y)), o),
      shop(a, b, h, k) {
        const z = base;
        shopLight(a, b, h + B.z0, k + B.z0, (x, y) => (z === null ? 0 : z - rise(x, y)));
      },
    });
    const follow = (mesh, spans) => {
      let k = 0;
      // the points of a face come in the order in which they were built, so the spans are sorted
      const stands = (i) => {
        if (k && i < spans[k - 1]?.[1]) k = 0;
        while (k < spans.length && i >= spans[k][1]) k++;
        return k < spans.length && i >= spans[k][0];
      };
      drape(mesh.geometry, null, 0.02, stands);
      mesh.userData.level = true;
      return mesh;
    };
    for (const [b, m, label] of [
      [B, mats.paint, ''],
      [G, mats.glass, ' glass'],
    ]) {
      if (!b.p.length) continue;
      const mesh = follow(b.mesh(m, !label), flat[label ? 1 : 0]);
      mesh.name = 'near ' + name + label;
      scene.add(mesh);
    }
    if (board.pos.length) {
      const mesh = follow(board.mesh(), flat[2]);
      mesh.name = 'near ' + name + ' signs';
      scene.add(mesh);
    }
  });
  scene.add(streetLights());
}
