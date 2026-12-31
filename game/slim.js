// Memory. Works in the background after the game has loaded, in small steps:
// 1. Pictures: a worker (bc.js) makes them 4 to 8 times smaller for the graphics card. The canvas they were painted on is emptied.
// 2. Shapes: directions and colours are stored in fewer bytes. When the graphics card has a shape, the copy in the page is dropped.
// Of all that is dropped a zipped copy stays, so the campus comes back after a reset of the graphics card (see keep.js).
// A picture that is painted again while you play needs `texture.userData.live = true`. A shape whose points change needs a `usage` other than static.
import * as THREE from 'three';
import { Batch } from './build.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)),
  idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 200 }) : setTimeout(r, 30)));
const zip = (a) => new Response(new Blob([a]).stream().pipeThrough(new CompressionStream('gzip'))).blob(),
  unzip = async (b) => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const SLOTS = ['map', 'emissiveMap', 'alphaMap', 'roughnessMap', 'aoMap'],
  SMALL = 200 * 200; // smaller pictures are not worth it

const can = (() => {
  const gl = document.createElement('canvas').getContext('webgl2'),
    ok = !!(gl?.getExtension('WEBGL_compressed_texture_s3tc') && gl.getExtension('WEBGL_compressed_texture_s3tc_srgb'));
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return ok && !!(window.OffscreenCanvas && window.createImageBitmap && window.CompressionStream && window.Worker);
})();
// true for a big picture that is made small soon: sent to the graphics card at full size only if you look at it before that
export const later = (t) => can && t.image.width * t.image.height >= 512 * 512 && !t.isCompressedTexture;

export function slim({ R, scene, kept, busy }) {
  const state = { pictures: 0, shapes: 0, saved: 0, done: false },
    shapes = [], // {a: attribute, T: kind of numbers, n: how many, blob}
    pictures = []; // {list: textures, levels: [{width, height, blob}]}
  let down = false;
  const still = async () => {
    do await idle();
    while (down || busy());
  };

  // ---- shapes
  // four numbers for each point, of which the shader reads three: the graphics card wants steps of 4 bytes
  const pack = (a, T, max) => {
    const n = a.count,
      o = new T(n * 4);
    for (let i = 0; i < n; i++) {
      o[i * 4] = Math.round(a.getX(i) * max);
      o[i * 4 + 1] = Math.round(a.getY(i) * max);
      o[i * 4 + 2] = Math.round(a.getZ(i) * max);
    }
    return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(o, 4), 3, 0, true);
  };
  const within = (a, lo, hi) => {
    const v = a.array;
    for (let i = 0; i < v.length; i++) if (!(v[i] >= lo && v[i] <= hi)) return false;
    return true;
  };
  const release = (s) => {
    s.buffer.onUpload(() => {
      s.buffer.array = null;
    });
  };
  async function allShapes() {
    // shapes that share points must change together
    const users = new Map(),
      group = new Map(),
      find = (g) => {
        while (group.get(g) !== g) g = group.get(g);
        return g;
      };
    const no = new Set();
    const take = (o, g) => {
      if (!g || group.has(g)) return;
      group.set(g, g);
      for (const a of [...Object.values(g.attributes), g.index]) {
        if (!a) continue;
        if (users.has(a)) group.set(find(g), find(users.get(a)));
        else users.set(a, g);
      }
      // bodies are used again for new people, and points that move are written again
      const parts = Object.values(g.attributes);
      if (
        !o.isMesh ||
        g.attributes.bi ||
        g.isInstancedBufferGeometry ||
        Object.keys(g.morphAttributes).length ||
        !g.attributes.position?.array
      )
        no.add(g);
      else if (
        parts.some((a) => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage)
      )
        no.add(g);
      // simpler copies for far away use the same points, see fewer() in look.js
      for (const k of g.userData.copies || []) take(o, k);
    };
    scene.traverse((o) => take(o, o.geometry));
    const sets = new Map(),
      bad = new Set([...no].map(find));
    for (const g of group.keys()) (sets.get(find(g)) || sets.set(find(g), []).get(find(g))).push(g);
    for (const [root, list] of sets) {
      if (bad.has(root)) continue;
      const old = new Set();
      for (const g of list) for (const a of [...Object.values(g.attributes), g.index]) if (a) old.add(a);
      if ([...old].reduce((s, a) => s + a.array.byteLength, 0) < 40000) continue;
      await still();
      const fresh = new Map();
      for (const a of old) {
        const name = list.map((g) => Object.keys(g.attributes).find((k) => g.attributes[k] === a)).find(Boolean),
          plain = a.array instanceof Float32Array && a.itemSize === 3;
        let q = a;
        if (name === 'normal' && plain && within(a, -1.001, 1.001)) q = pack(a, Int8Array, 127);
        else if (name === 'color' && plain && within(a, 0, 1)) q = pack(a, Uint16Array, 65535);
        const buffer = q.data || q,
          s = { buffer, T: buffer.array.constructor, n: buffer.array.length, blob: await zip(buffer.array) };
        state.saved += a.array.byteLength;
        fresh.set(a, [q, s]);
      }
      await still();
      for (const g of list) {
        if (!g.boundingSphere) g.computeBoundingSphere();
        if (!g.boundingBox) g.computeBoundingBox();
      }
      for (const g of list) g.dispose();
      for (const g of list) {
        for (const k in g.attributes) g.setAttribute(k, fresh.get(g.attributes[k])[0]);
        if (g.index) g.setIndex(fresh.get(g.index)[0]);
      }
      for (const [, s] of fresh.values()) {
        release(s);
        shapes.push(s);
      }
      state.shapes += list.length;
      await wait(16);
    }
  }

  // ---- pictures
  let worker = null,
    jobs = new Map(),
    id = 0;
  const small = (job, bitmap) =>
    new Promise((ok, no) => {
      worker ||= Object.assign(new Worker(new URL('./bc.js', import.meta.url)), {
        onmessage: ({ data }) => {
          const j = jobs.get(data.id);
          jobs.delete(data.id);
          data.error ? j.no(Error(data.error)) : j.ok(data);
        },
        onerror: (e) => {
          for (const j of jobs.values()) j.no(Error(e.message || 'bc.js'));
          jobs.clear();
        },
      });
      jobs.set(++id, { ok, no });
      worker.postMessage({ id, bitmap, ...job }, [bitmap]);
    });
  const load = (p, levels) => {
    for (const t of p.list) {
      t.dispose();
      t.isCompressedTexture = true;
      t.format = p.alpha ? THREE.RGBA_S3TC_DXT5_Format : THREE.RGB_S3TC_DXT1_Format;
      t.internalFormat = null;
      t.generateMipmaps = false;
      t.flipY = false;
      t.mipmaps = levels;
      t.onUpdate = () => (t.mipmaps = []);
      t.needsUpdate = true;
    }
  };
  const levelsOf = (p) =>
    Promise.all(p.levels.map(async (l) => ({ data: new Uint8Array(await unzip(l.blob)), width: l.width, height: l.height })));
  async function allPictures() {
    const by = new Map(),
      not = new Set();
    scene.traverse((o) => {
      for (const m of [o.material].flat()) {
        if (!m) continue;
        for (const k in m) {
          const t = m[k];
          if (!t?.isTexture || !t.image) continue;
          if (!SLOTS.includes(k)) not.add(t.image);
          else (by.get(t.image) || by.set(t.image, new Set()).get(t.image)).add(t);
        }
        for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture) not.add(m.uniforms[k].value.image);
      }
    });
    const todo = [...by].sort((a, b) => b[0].width * b[0].height - a[0].width * a[0].height);
    for (const [image, set] of todo) {
      const canvas = image instanceof HTMLCanvasElement,
        t = [...set][0];
      if (not.has(image) || !(canvas || image instanceof HTMLImageElement) || image.width * image.height < SMALL) continue;
      if ([...set].some((q) => q.userData.live || q.isCompressedTexture || q.type !== THREE.UnsignedByteType || !q.flipY))
        continue;
      // every texture of this canvas must be known, else one of them would lose its picture
      if (canvas && [...kept.all].some((q) => q.image === image && !set.has(q))) continue;
      await still();
      const versions = [...set].map((q) => q.version),
        size = (v) => Math.max(4, Math.round(v / 4) * 4),
        bitmap = await createImageBitmap(image, {
          premultiplyAlpha: 'none',
          colorSpaceConversion: 'none',
          ...(image.width % 4 || image.height % 4
            ? { resizeWidth: size(image.width), resizeHeight: size(image.height), resizeQuality: 'high' }
            : {}),
        }),
        got = await small({ mips: t.generateMipmaps, linear: t.colorSpace !== THREE.SRGBColorSpace }, bitmap),
        p = { list: [...set], alpha: got.alpha, levels: [] };
      for (const l of got.levels) p.levels.push({ width: l.width, height: l.height, blob: await zip(l.data) });
      await still();
      // painted again in the meantime: leave it alone from now on
      if ([...set].some((q, i) => q.version !== versions[i])) continue;
      if (canvas) {
        for (const q of set) {
          kept.all.delete(q);
          q.source.data = { width: got.w, height: got.h };
        }
        kept.saved.delete(image);
        image.width = image.height = 0;
      }
      for (const q of set) q.userData.size = [got.w, got.h, got.alpha ? 1 : 0.5];
      load(p, got.levels);
      pictures.push(p);
      state.pictures++;
      // send it to the graphics card now, so no turn of the head has to wait for it
      R.initTexture(t);
      await wait(16);
    }
    worker?.terminate();
    worker = null;
  }

  // ---- the graphics card was reset: it asks for everything again before the zipped copies are open. Until then it gets empty things of the same size
  const cv = R.domElement;
  cv.addEventListener('webglcontextlost', () => {
    down = true;
    for (const s of shapes) if (!s.buffer.array) s.buffer.array = new s.T(s.n);
    for (const p of pictures)
      for (const t of p.list) t.mipmaps = [{ data: new Uint8Array(p.alpha ? 16 : 8), width: 4, height: 4 }];
  });
  cv.addEventListener('webglcontextrestored', async () => {
    try {
      for (const s of shapes) {
        s.buffer.array = new s.T(await unzip(s.blob));
        s.buffer.needsUpdate = true;
      }
      for (const p of pictures) load(p, await levelsOf(p));
    } finally {
      down = false;
    }
  });
  state.ready = (async () => {
    if (!window.CompressionStream) return state;
    await wait(1500);
    Batch.clear();
    try {
      if (can) await allPictures();
      await allShapes();
    } catch (e) {
      console.warn('slim.js stopped', e);
    }
    state.done = true;
    return state;
  })();
  return state;
}
