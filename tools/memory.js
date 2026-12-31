// What the running game keeps in memory, in MB: points of the shapes, pictures on the graphics card, canvases, drawing layers. Used by "npm run memory".
(async () => {
  const G = window.__g,
    MB = (v) => +(v / 1e6).toFixed(1),
    top = (o, n) =>
      Object.entries(o)
        .sort((a, b) => b[1] - a[1])
        .slice(0, n)
        .map(([k, v]) => `${k} ${MB(v)}`);
  const seen = new Set(),
    kinds = {},
    textures = new Set(),
    materials = new Set();
  let shapes = 0;
  const add = (k, a) => {
    const buf = a?.isInterleavedBufferAttribute ? a.data.array : a?.array;
    if (!buf || seen.has(buf)) return;
    seen.add(buf);
    shapes += buf.byteLength;
    const key = `${k} ${buf.constructor.name}`;
    kinds[key] = (kinds[key] || 0) + buf.byteLength;
  };
  G.scene.traverse((o) => {
    for (const k in o.geometry?.attributes) add(k, o.geometry.attributes[k]);
    add('index', o.geometry?.index);
    add('instanceMatrix', o.instanceMatrix);
    add('instanceColor', o.instanceColor);
    for (const m of [o.material].flat()) if (m) materials.add(m);
  });
  for (const m of materials) {
    for (const k in m) if (m[k]?.isTexture) textures.add(m[k]);
    for (const k in m.uniforms) if (m.uniforms[k].value?.isTexture) textures.add(m.uniforms[k].value);
  }
  if (G.scene.environment) textures.add(G.scene.environment);
  const canvases = new Set(),
    pictures = {},
    sources = new Set();
  let card = 0;
  for (const t of textures) {
    const i = t.image;
    if (!i || sources.has(t.source)) continue;
    sources.add(t.source);
    const w = t.userData.size?.[0] || i.width || 0,
      h = t.userData.size?.[1] || i.height || 0,
      b =
        w *
        h *
        (t.isCompressedTexture
          ? t.userData.size[2] * 1.33
          : (t.type === 1016 ? 8 : t.type === 1015 ? 16 : 4) * (t.generateMipmaps ? 1.33 : 1));
    card += b;
    const n = `${t.name || (i.src || '').split('/').pop() || i.constructor.name} ${w}x${h}`;
    pictures[n] = (pictures[n] || 0) + b;
    if (i instanceof HTMLCanvasElement) canvases.add(i);
  }
  return JSON.stringify({
    shapes: MB(shapes),
    kinds: top(kinds, 12),
    pictures: MB(card),
    biggest: top(pictures, 30),
    canvases: MB([...canvases].reduce((s, c) => s + c.width * c.height * 4, 0)),
    info: G.R.info.memory,
    programs: G.R.info.programs.length,
    pixels: [G.R.domElement.width, G.R.domElement.height],
  });
})();
