// Worker: makes pictures small for the graphics card (BC1, or BC3 with see-through parts): 4 or 8 times less memory than plain dots.
// In: {id, bitmap, mips, linear}. Out: {id, alpha, w, h, levels: [{data, width, height}]}. The rows are turned round, as three.js expects.
const LIN = new Float32Array(256),
  SRGB = new Uint8Array(4097);
for (let i = 0; i < 256; i++) LIN[i] = i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4;
for (let i = 0; i <= 4096; i++) {
  const v = i / 4096;
  SRGB[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
}
// half the size. Light is averaged, not the stored numbers, so far pictures keep their brightness
function half(p, w, h, linear) {
  const W = Math.max(1, w >> 1),
    H = Math.max(1, h >> 1),
    o = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const x1 = Math.min(w - 1, x * 2 + 1),
        y0 = Math.min(h - 1, y * 2) * w,
        y1 = Math.min(h - 1, y * 2 + 1) * w,
        a = (y0 + Math.min(w - 1, x * 2)) * 4,
        b = (y0 + x1) * 4,
        c = (y1 + Math.min(w - 1, x * 2)) * 4,
        d = (y1 + x1) * 4,
        k = (y * W + x) * 4;
      for (let i = 0; i < 3; i++)
        o[k + i] = linear
          ? (p[a + i] + p[b + i] + p[c + i] + p[d + i] + 2) >> 2
          : SRGB[((LIN[p[a + i]] + LIN[p[b + i]] + LIN[p[c + i]] + LIN[p[d + i]]) * 1024 + 0.5) | 0];
      o[k + 3] = (p[a + 3] + p[b + 3] + p[c + 3] + p[d + 3] + 2) >> 2;
    }
  return [o, W, H];
}
const px = new Float32Array(48),
  al = new Uint8Array(16),
  E = new Float32Array(6),
  P = new Float32Array(12);
const to565 = (r, g, b) => {
  const q = (v, n) => Math.max(0, Math.min(n, Math.round((v * n) / 255)));
  return (q(r, 31) << 11) | (q(g, 63) << 5) | q(b, 31);
};
// the four colours between two ends
function ramp(c0, c1) {
  for (const [c, o] of [
    [c0, 0],
    [c1, 3],
  ]) {
    P[o] = ((c >> 11) * 255) / 31;
    P[o + 1] = (((c >> 5) & 63) * 255) / 63;
    P[o + 2] = ((c & 31) * 255) / 31;
  }
  for (let i = 0; i < 3; i++) {
    P[6 + i] = (2 * P[i] + P[3 + i]) / 3;
    P[9 + i] = (P[i] + 2 * P[3 + i]) / 3;
  }
}
let bits = 0,
  fault = 0;
function match() {
  bits = 0;
  fault = 0;
  for (let i = 15; i >= 0; i--) {
    const r = px[i * 3],
      g = px[i * 3 + 1],
      b = px[i * 3 + 2];
    let best = 1e9,
      n = 0;
    for (let k = 0; k < 4; k++) {
      const x = r - P[k * 3],
        y = g - P[k * 3 + 1],
        z = b - P[k * 3 + 2],
        d = x * x * 0.6 + y * y * 1.2 + z * z * 0.4;
      if (d < best) {
        best = d;
        n = k;
      }
    }
    fault += best;
    bits = (bits << 2) | n;
  }
}
// the ends lie on the longest line through the colours
function ends() {
  let mr = 0,
    mg = 0,
    mb = 0;
  for (let i = 0; i < 48; i += 3) {
    mr += px[i];
    mg += px[i + 1];
    mb += px[i + 2];
  }
  mr /= 16;
  mg /= 16;
  mb /= 16;
  let rr = 0,
    rg = 0,
    rb = 0,
    gg = 0,
    gb = 0,
    bb = 0;
  for (let i = 0; i < 48; i += 3) {
    const r = px[i] - mr,
      g = px[i + 1] - mg,
      b = px[i + 2] - mb;
    rr += r * r;
    rg += r * g;
    rb += r * b;
    gg += g * g;
    gb += g * b;
    bb += b * b;
  }
  if (rr + gg + bb < 1) {
    E.set([mr, mg, mb, mr, mg, mb]);
    return;
  }
  let x = rr >= gg && rr >= bb ? rr : gg >= bb ? rg : rb,
    y = rr >= gg && rr >= bb ? rg : gg >= bb ? gg : gb,
    z = rr >= gg && rr >= bb ? rb : gg >= bb ? gb : bb;
  for (let k = 0; k < 4; k++) {
    const a = rr * x + rg * y + rb * z,
      b = rg * x + gg * y + gb * z,
      c = rb * x + gb * y + bb * z,
      m = Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) || 1;
    x = a / m;
    y = b / m;
    z = c / m;
  }
  const l = Math.hypot(x, y, z) || 1;
  x /= l;
  y /= l;
  z /= l;
  let lo = 1e9,
    hi = -1e9;
  for (let i = 0; i < 48; i += 3) {
    const t = (px[i] - mr) * x + (px[i + 1] - mg) * y + (px[i + 2] - mb) * z;
    if (t < lo) lo = t;
    if (t > hi) hi = t;
  }
  E.set([mr + x * hi, mg + y * hi, mb + z * hi, mr + x * lo, mg + y * lo, mb + z * lo]);
}
const PART = [1, 0, 2 / 3, 1 / 3];
function colour(view, at) {
  ends();
  let c0 = to565(E[0], E[1], E[2]),
    c1 = to565(E[3], E[4], E[5]);
  ramp(c0, c1);
  match();
  let b0 = bits,
    f0 = fault;
  if (f0 > 40) {
    // second try: the ends that fit these steps best
    let aa = 0,
      ab = 0,
      bb = 0;
    const A = [0, 0, 0],
      B = [0, 0, 0];
    for (let i = 0; i < 16; i++) {
      const a = PART[(b0 >>> (i * 2)) & 3],
        b = 1 - a;
      aa += a * a;
      ab += a * b;
      bb += b * b;
      for (let k = 0; k < 3; k++) {
        A[k] += a * px[i * 3 + k];
        B[k] += b * px[i * 3 + k];
      }
    }
    const d = aa * bb - ab * ab;
    if (Math.abs(d) > 1e-4) {
      const g = (k) => (A[k] * bb - B[k] * ab) / d,
        h = (k) => (B[k] * aa - A[k] * ab) / d,
        q0 = to565(g(0), g(1), g(2)),
        q1 = to565(h(0), h(1), h(2));
      ramp(q0, q1);
      match();
      if (fault < f0) {
        c0 = q0;
        c1 = q1;
        b0 = bits;
      }
    }
  }
  // the first end must be the larger number, else the card reads three colours and a hole
  if (c0 < c1) {
    [c0, c1] = [c1, c0];
    b0 ^= 0x55555555;
  } else if (c0 === c1) b0 = 0;
  view.setUint16(at, c0, true);
  view.setUint16(at + 2, c1, true);
  view.setUint32(at + 4, b0 >>> 0, true);
}
function seeThrough(view, at) {
  let lo = 255,
    hi = 0;
  for (let i = 0; i < 16; i++) {
    if (al[i] < lo) lo = al[i];
    if (al[i] > hi) hi = al[i];
  }
  view.setUint8(at, hi);
  view.setUint8(at + 1, lo);
  let low = 0,
    high = 0;
  if (hi > lo)
    for (let i = 0; i < 16; i++) {
      const t = Math.round(((hi - al[i]) * 7) / (hi - lo)),
        n = t === 0 ? 0 : t === 7 ? 1 : t + 1;
      if (i < 8) low |= n << (i * 3);
      else high |= n << ((i - 8) * 3);
    }
  for (let k = 0; k < 3; k++) {
    view.setUint8(at + 2 + k, (low >> (k * 8)) & 255);
    view.setUint8(at + 5 + k, (high >> (k * 8)) & 255);
  }
}
function pack(p, w, h, alpha) {
  const W = Math.max(1, (w + 3) >> 2),
    H = Math.max(1, (h + 3) >> 2),
    size = alpha ? 16 : 8,
    out = new Uint8Array(W * H * size),
    view = new DataView(out.buffer);
  for (let by = 0, at = 0; by < H; by++)
    for (let bx = 0; bx < W; bx++, at += size) {
      for (let i = 0; i < 16; i++) {
        const k = (Math.min(h - 1, by * 4 + (i >> 2)) * w + Math.min(w - 1, bx * 4 + (i & 3))) * 4;
        px[i * 3] = p[k];
        px[i * 3 + 1] = p[k + 1];
        px[i * 3 + 2] = p[k + 2];
        al[i] = p[k + 3];
      }
      if (alpha) seeThrough(view, at);
      colour(view, at + size - 8);
    }
  return out;
}
let cv = null;
self.onmessage = ({ data: { id, bitmap, mips, linear } }) => {
  try {
    let w = bitmap.width,
      h = bitmap.height;
    cv ||= new OffscreenCanvas(1, 1);
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, -1, 0, h);
    g.drawImage(bitmap, 0, 0);
    bitmap.close();
    let p = g.getImageData(0, 0, w, h).data,
      alpha = false;
    cv.width = cv.height = 1;
    for (let i = 3; i < p.length; i += 4)
      if (p[i] < 250) {
        alpha = true;
        break;
      }
    const levels = [],
      first = [w, h];
    for (;;) {
      levels.push({ data: pack(p, w, h, alpha), width: w, height: h });
      if (!mips || (w === 1 && h === 1)) break;
      [p, w, h] = half(p, w, h, linear);
    }
    self.postMessage(
      { id, alpha, w: first[0], h: first[1], levels },
      levels.map((l) => l.data.buffer),
    );
  } catch (e) {
    self.postMessage({ id, error: String(e) });
  }
};
