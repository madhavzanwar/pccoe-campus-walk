// Small helpers to lay roads, walls and rows of things on the map. Map units are metres: x = east, y = north.
export const seg = (x, y, a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return [a[0] + dx * t, a[1] + dy * t];
};
export const dist = (x, y, q) => {
  let m = 1e9;
  for (let i = 0; i < q.length - 1; i++) {
    const p = seg(x, y, q[i], q[i + 1]);
    m = Math.min(m, Math.hypot(x - p[0], y - p[1]));
  }
  return m;
};
export const ribbon = (B, q, w, h, c) => {
  const e = q.map((p, i) => {
    const a = q[Math.max(0, i - 1)],
      b = q[Math.min(q.length - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return [((-dy / l) * w) / 2, ((dx / l) * w) / 2];
  });
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i],
      b = q[i + 1],
      m = e[i],
      n = e[i + 1];
    B.quad(
      [a[0] + m[0], a[1] + m[1], h],
      [a[0] - m[0], a[1] - m[1], h],
      [b[0] - n[0], b[1] - n[1], h],
      [b[0] + n[0], b[1] + n[1], h],
      [0, 0, 1],
      c,
    );
  }
};
export const along = (q, d, f, o = 0) => {
  let r = d / 2;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i],
      b = q[i + 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (r < l) {
      f(a[0] + u[0] * r - u[1] * o, a[1] + u[1] * r + u[0] * o, u);
      r += d;
    }
    r -= l;
  }
};
// a wall along a line of points, with openings gap=[[x,y,radius]]; pr = the Batch it is drawn in
export const fence = (pr, solids, q, h, w, c, cap, gap = [], rail = false) =>
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.max(1, Math.round(l / 2));
    let run = null;
    for (let k = 0; k < n; k++) {
      const s = (l / n) * (k + 0.5),
        x = a[0] + u[0] * s,
        y = a[1] + u[1] * s;
      if (gap.some((g) => Math.hypot(g[0] - x, g[1] - y) < g[2])) {
        run = null;
        continue;
      }
      pr.box(x, y, 0, u, l / n + 0.02, w, h, c);
      pr.box(x, y, h, u, l / n + 0.02, w + 0.12, 0.1, cap);
      if (rail) {
        pr.box(x, y, h + 0.1, u, 0.06, 0.06, 0.6, '#c9ced1');
        for (const z of [0.38, 0.68]) pr.box(x, y, h + z, u, l / n + 0.02, 0.05, 0.05, '#c9ced1', true);
      }
      const e = [
        [x - (u[0] * l) / n / 2, y - (u[1] * l) / n / 2],
        [x + (u[0] * l) / n / 2, y + (u[1] * l) / n / 2],
      ];
      if (run) run[1] = e[1];
      else solids.push((run = e));
    }
  });
