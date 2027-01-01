// Walks and rides over the court in front of the Architecture college, its steps, the yard, the walk to the Polytechnic and the driveway. Runs in the page of the game:
//   npm run shot -- "$(node -e 'console.log(JSON.stringify([{n:"archfront",only:true,js:"return "+fs.readFileSync("tools/archfront_test.js","utf8")}]))')"
// stops must be empty, through must be empty: nobody gets stuck on a way, nobody walks through a wall
(() => {
  const G = __g,
    me = G.me,
    // along the front from the south corner, metres out of the wall: PLAZA in land.js
    C = (al, out) => [20.9 - 0.763 * al - 0.646 * out, -50 + 0.646 * al - 0.763 * out],
    out = { ways: 0, stops: [], through: [] };
  G.leave();
  const go = (mode, pts) => {
    G.mode(mode);
    [me.x, me.y] = pts[0];
    for (const p of pts.slice(1)) {
      let slow = 0;
      for (let k = 0; k < 900 && Math.hypot(p[0] - me.x, p[1] - me.y) > 0.5; k++) {
        const a = Math.atan2(p[1] - me.y, p[0] - me.x),
          [x, y] = [me.x, me.y];
        me.yaw = a - Math.PI / 2;
        G.move(Math.cos(a) * 0.18, Math.sin(a) * 0.18);
        if (Math.hypot(me.x - x, me.y - y) < 0.05 && ++slow > 25) return [+me.x.toFixed(1), +me.y.toFixed(1)];
      }
    }
    return null;
  };
  const WAYS = {
    'yard, steps, court': ['walk', C(-8, 7), C(-3.4, 6.9), C(0.8, 6.9), C(4, 5)],
    'court, canteen': ['walk', C(20, 5), C(33, 2.4), C(33, -2), C(30, -3)],
    'court, green ground': ['walk', C(19.75, 5), C(19.75, 7.3), C(19.75, 12)],
    'green ground, court': ['walk', C(19.75, 12), C(19.75, 8.6), C(19.75, 5)],
    'green ground, yard, road': ['walk', C(-7.85, 14), C(-7.85, 7), [28, -60]],
    'green ground, yard, road, ride': ['ride', C(-7.85, 14), C(-7.85, 7), [28, -60]],
    'yard, green ground, ride': ['ride', C(-7.85, 5), C(-7.85, 14)],
    'court, walk, lane': ['walk', C(20, 4.6), C(28, 2.4), C(38, 2.4), C(45, 14)],
    'lane up to the sports hall': ['walk', C(45, 20), C(45, 2), C(45, -30)],
    'below the shade': ['walk', C(31.5, 2.6), C(31.5, 4.6), C(32.3, 6.6)],
    'driveway to the car park': ['walk', [33.8, -57], [31, -50], [32.6, -42], [31.2, -38]],
    'driveway, ride': ['ride', [33.8, -57], [31, -50], [32.6, -42], [33.4, -30], [38.9, -5], [39.9, -1.4], [41, 1], [41, 8]],
  };
  for (const [name, [mode, ...pts]] of Object.entries(WAYS)) {
    out.ways++;
    const q = go(mode, pts);
    if (q) out.stops.push([name, ...q]);
  }
  // walls: starts on one side, walks straight at the other side and must not arrive
  const WALLS = {
    'end wall': [C(-1.4, 2.9), C(3, 2.9)],
    'edge above the green ground': [C(10, 6), C(10, 11)],
    'yard and green ground': [C(-5, 7), C(-5, 11)],
    'seats and green ground': [C(28.2, 7.9), C(28.2, 11)],
    channel: [
      [37.2, -40.3],
      [32, -40.3],
    ],
  };
  for (const [name, pts] of Object.entries(WALLS)) if (!go('walk', pts)) out.through.push(name);
  // football: nobody comes nearer to the college than the edge of the court, 8.9 m in front of its wall
  const F = G.mods.find((m) => m.m && m.fr);
  if (F) {
    [me.x, me.y] = C(12, 5);
    let near = 99;
    for (let i = 0; i < 1800; i++) {
      F.update(0.033, i * 0.033);
      if (i % 6 === 0)
        for (const p of F.m.p) {
          const q = F.fr.to(p.x, p.y);
          near = Math.min(near, -0.646 * (q[0] - 20.9) - 0.763 * (q[1] + 50));
        }
    }
    out.footballNearest = +near.toFixed(1);
  }
  const fr = (x, z) => [-8.6 + 0.652 * x + 0.758 * z, -25 + 0.758 * x - 0.652 * z],
    seg = (x, y, a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
    };
  // canteen people: nobody walks through walls or parked things
  const T = G.mods.find((m) => m.test?.WK).test,
    c = fr(15, 10),
    S = G.ctx.solids.filter((s) => Math.hypot(s[0][0] - c[0], s[0][1] - c[1]) < 45),
    touch = {};
  let coffee = 0;
  const min = {};
  me.x = 900;
  for (let k = 0; k < 6000; k++)
    for (const a of T.WK) {
      T.step(a, 0.05);
      if (a.line === 'coffee' && a.carry) coffee++;
      if (k % 4) continue;
      for (const s of S) {
        const d = seg(a.x, a.y, ...s);
        if (d < 0.16) {
          const q = a.line + a.i + ' ' + a.st + ' ' + a.px.toFixed(0) + ',' + a.pz.toFixed(0);
          touch[q] = (touch[q] || 0) + 1;
        }
      }
    }
  out.coffee = coffee;
  out.touch = touch;
  // buying a coffee
  let got = 0;
  addEventListener('campus', (e) => {
    if (e.detail === 'coffee') got = 1;
  });
  const s = G.spots.find((s) => s.label === 'Coffee shop');
  G.startMatch(s);
  document.querySelectorAll('#game button').forEach((b) => b.textContent.toLowerCase().includes('coffee') && b.click());
  out.bought = got;
  G.endMatch();
  out.shop = [s.x.toFixed(2), s.y.toFixed(2)];
  return JSON.stringify(out);
})();
