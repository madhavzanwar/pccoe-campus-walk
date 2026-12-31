// Shows the campus in steps, so that "Play" is there early and nothing stops the game later.
// The first time a surface is drawn, the graphics card has to prepare its program. That takes from a few to several hundred
// milliseconds for each, and there are more than a hundred. So:
// 1. first() prepares only what makes up most of the first picture. The rest waits.
// 2. The rest is prepared in the background, the nearest first, and shown one program per picture.
// A thing that waits is hidden with layer 0, like in cull.js, so `visible` stays free for the modules.
import * as THREE from 'three';

const WAIT = 5000; // ms. A program that is not ready by then is shown all the same
const list = (m) => [].concat(m || []);

export function makeReveal({ R, scene, cam, target, skip }) {
  const known = new WeakSet(), // things that are shown or on their way
    drawn = new Set(), // programs that have been in a picture
    sent = new Set(), // pictures
    S = new THREE.Sphere();
  let groups = [],
    rooms = [],
    running = null,
    busy = null;

  const ball = (o) => {
    const g = o.geometry;
    if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere();
    if (!g.boundingSphere) g.computeBoundingSphere();
    return S.copy(o.boundingSphere || g.boundingSphere).applyMatrix4(o.matrixWorld);
  };
  const size = (o) => {
    const g = o.geometry,
      n = Math.min(g.drawRange.count, (g.index || g.attributes.position).count) / 3;
    return n * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount || 1 : 1);
  };
  // things that were not there before, in groups with the same material, at most 20 in one
  const fresh = () => {
    const by = new Map(),
      all = [];
    scene.updateMatrixWorld();
    scene.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material || known.has(o) || !o.layers.isEnabled(0)) return;
      known.add(o);
      const m = list(o.material)[0];
      let g = by.get(m);
      if (!g || g.things.length > 19) {
        by.set(m, (g = { m, things: [] }));
        all.push(g);
      }
      g.things.push(o);
    });
    return all;
  };
  const prepare = (...l) => {
    const was = R.getRenderTarget(),
      things = l.flatMap((g) => g.things),
      now = performance.now();
    for (const g of l) {
      g.at = now;
      g.mats = [...new Set(g.things.flatMap((o) => list(o.material)))];
      // two passes of a see-through sheet need three programs. cull.js asks for one pass too, but later
      for (const m of g.mats) if (m.transparent && m.side === THREE.DoubleSide && !m.depthWrite) m.forceSinglePass = true;
    }
    R.setRenderTarget(target());
    R.compile({ traverse: (f) => things.forEach(f), traverseVisible() {} }, cam, scene);
    R.setRenderTarget(was);
  };
  const programs = (group) => group.mats.map((m) => R.properties.get(m).currentProgram).filter(Boolean);
  const ready = (group) => performance.now() - group.at > WAIT || programs(group).every((p) => p.isReady());
  const show = (group) => {
    for (const o of group.things) o.layers.enable(0);
    for (const p of programs(group)) drawn.add(p);
  };
  // The next picture that is really drawn. While the campus is still built, a slow computer leaves out many (game.js): things shown
  // in between would all come at once. In the background no picture comes, so there is an end to the waiting
  const picture = () =>
    new Promise((done) => {
      const n = R.info.render.frame,
        look = () => (R.info.render.frame !== n ? done() : requestAnimationFrame(look));
      requestAnimationFrame(look);
      setTimeout(done, 4000);
    });

  // Before "Play": the ground, the sky, the buildings, and what is near one of the places
  async function first(places) {
    const now = [];
    for (const g of fresh()) {
      const main = [],
        rest = [];
      for (const o of g.things) {
        let near = 0;
        const b = ball(o);
        for (const p of places) near = Math.max(near, b.radius / Math.max(1, b.center.distanceTo(p)));
        const people = o.isInstancedMesh && o.geometry.attributes.bw;
        (o.visible && !people && (g.m.isShaderMaterial || near > 1 || (near > 0.35 && size(o) > 3000)) ? main : rest).push(o);
      }
      if (main.length) now.push({ m: g.m, things: main });
      if (rest.length) groups.push({ m: g.m, things: rest });
    }
    for (const g of groups) for (const o of g.things) o.layers.disable(0);
    prepare(...now);
    const end = performance.now() + 8000;
    while (performance.now() < end && !now.every(ready)) await new Promise((r) => setTimeout(r, 10));
    for (const g of now) show(g);
  }

  const inside = (o) => {
    for (; o; o = o.parent) {
      if (!o.visible) return false;
      if (o === scene) return true;
    }
    return false;
  };
  // pictures of the surfaces of a group that the graphics card does not have yet
  const dots = (x) => (x.image.width || 0) * (x.image.height || 0);
  const missing = (g) => {
    const o = new Set();
    for (const m of g.mats)
      for (const k in m) {
        const x = m[k];
        if (x?.isTexture && x.image && x.version > 0 && !sent.has(x) && R.properties.get(x).__version !== x.version) o.add(x);
      }
    return [...o];
  };
  // up to `n` groups at once, because each call goes through the whole scene for the lamps
  const prepareNext = (l, n) => {
    const some = l.filter((g) => !g.at).slice(0, n);
    if (some.length) prepare(...some);
  };

  async function run() {
    let took = 16; // ms for one picture
    while (groups.length) {
      const at = cam.position;
      for (const g of groups)
        if (g.d === undefined) {
          g.d = 1e9;
          for (const o of g.things) {
            const b = ball(o);
            g.d = Math.min(g.d, Math.max(0, b.center.distanceTo(at) - b.radius));
          }
        }
      groups.sort((a, b) => a.d - b.d); // nearest first
      // One program per picture. On a slow computer that would take minutes: there up to five come at once
      let room = Math.min(5, Math.max(1, Math.ceil((groups.length / 6) * (took / 8000)))),
        pics = room * 1.5e6, // dots of new pictures
        shapes = room * 40;
      const from = performance.now();
      do {
        prepareNext(groups, 16);
        const left = new Set();
        let any = false;
        for (const g of groups) {
          const isNew = g.at && programs(g).some((p) => !drawn.has(p));
          if (!g.at || !ready(g) || (isNew && room < 1)) {
            left.add(g);
            continue;
          }
          let full = shapes < 1;
          for (const x of full ? [] : missing(g)) {
            if (pics < 0) {
              full = true;
              break;
            }
            pics -= dots(x);
            if (!skip(x)) R.initTexture(x);
            sent.add(x);
          }
          if (full) {
            left.add(g);
            continue;
          }
          shapes -= g.things.length;
          show(g);
          any = true;
          if (isNew) room--;
        }
        groups = groups.filter((g) => left.has(g));
        if (!any) break;
      } while (groups.length && performance.now() - from < 8);
      const t = performance.now();
      await picture();
      took += (performance.now() - t - took) * 0.3;
    }
  }
  // Rooms and other things you cannot see now: nothing to show, only made ready, so that a door opens without a stop
  async function indoors() {
    while (rooms.length) {
      await picture();
      if (groups.length) continue;
      if (rooms.some((g) => !g.at)) {
        prepareNext(rooms, 6);
        continue;
      }
      let pics = 1.5e6;
      while (rooms.length && pics > 0) {
        const x = missing(rooms[0]).find((x) => !skip(x));
        if (!x) {
          rooms.shift();
          continue;
        }
        pics -= dots(x);
        R.initTexture(x);
        sent.add(x);
      }
    }
  }
  return {
    first,
    // hides everything with a new material and shows it again step by step
    rest() {
      for (const g of fresh()) {
        const seen = g.things.filter(inside);
        if (!seen.length) rooms.push(g);
        else {
          for (const o of seen) o.layers.disable(0);
          groups.push(g);
        }
      }
      running ||= run()
        .catch((e) => {
          console.error(e);
          for (const g of groups) show(g);
          groups = rooms = [];
        })
        .finally(() => {
          running = null;
          if (rooms.length && !busy) busy = indoors().catch(console.error).finally(() => (busy = null));
        });
      return running;
    },
    get waiting() {
      return groups.length;
    },
  };
}
