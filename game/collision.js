// The rider sits 12 cm behind the model origin. Round the ends of the scooter
// with the same radius as the walker, so it still fits through narrow gaps.
import { seg } from './lay.js';
import { SCOOTER } from './vehicles.js';
export const SEAT = 0.12;
const R = 0.45,
  FRONT = SEAT + SCOOTER.xf - R,
  BACK = SEAT + SCOOTER.xr + R;

// Share the 4 m wall grid with pedestrians. A cell includes the full reach of
// the scooter. Parking attendants and the moving scooter can change cells.
export function wallGrid(solids) {
  const cells = new Map(),
    moving = [],
    empty = [],
    pad = FRONT + R;
  let count = 0,
    last;
  const cell = (x) => Math.floor(x / 4);
  function rebuild() {
    count = solids.length;
    last = solids.at(-1);
    cells.clear();
    moving.length = 0;
    for (const wall of solids) {
      if (wall.moving) {
        moving.push(wall);
        continue;
      }
      const [a, b] = wall,
        x1 = cell(Math.max(a[0], b[0]) + pad),
        y1 = cell(Math.max(a[1], b[1]) + pad);
      for (let x = cell(Math.min(a[0], b[0]) - pad); x <= x1; x++)
        for (let y = cell(Math.min(a[1], b[1]) - pad); y <= y1; y++) {
          const key = x * 8192 + y;
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(wall);
        }
    }
  }
  return (x, y) => {
    if (count !== solids.length || last !== solids.at(-1)) rebuild();
    const fixed = cells.get(cell(x) * 8192 + cell(y)) || empty;
    return moving.length ? fixed.concat(moving) : fixed;
  };
}

// Use the same footprint as push(). Touching a wall from the side is not standing on it.
export function seatAt(nearby, x, y) {
  let top = null;
  for (const s of nearby(x, y)) {
    if (!s.topAt) continue;
    const p = seg(x, y, s[0], s[1]);
    if (Math.hypot(x - p[0], y - p[1]) < R - 1e-6) top = Math.max(top ?? -Infinity, s.topAt(x, y));
  }
  return top;
}

// A mantle is deliberate: face a marked cap within arm's reach, not a
// wall discovered by the camera or a building's visual mesh. Aim for the
// middle of the cap so the feet really have a landing surface.
export function climbTarget(nearby, x, y, yaw, floor, ceiling, clear) {
  if (seatAt(nearby, x, y) != null) return null;
  const fx = -Math.sin(yaw),
    fy = Math.cos(yaw);
  let best = null;
  for (const s of nearby(x, y)) {
    if (!s.topAt || s.lv === 1) continue;
    const [a, b] = s,
      q = seg(x, y, a, b),
      dx = q[0] - x,
      dy = q[1] - y,
      d = Math.hypot(dx, dy);
    if (d < R - 0.015 || d > 0.86 || (dx * fx + dy * fy) / d < 0.78) continue;
    const top = s.topAt(...q),
      h = top - floor;
    if (h < 0.12 || h > 0.85 || h + 0.1 > ceiling || seatAt(nearby, ...q) > top + 0.015) continue;
    // The hands reach the near lip, the feet finish on the centre.
    const nx = dx / d,
      ny = dy / d,
      plan = {
        x,
        y,
        tx: q[0],
        ty: q[1],
        start: floor,
        top,
        nx,
        ny,
        hx: q[0] - nx * 0.25,
        hy: q[1] - ny * 0.25,
        d,
      };
    if ((!best || d < best.d) && clear(plan)) best = plan;
  }
  return best;
}

export function collisions(me, blocks, nearby, level) {
  let fx, fy, ride;
  // Move the whole player by the correction at a contact, keeping the slide along the wall.
  function push(a, b, building) {
    const at = (t, r = R) => {
      const x = me.x + fx * t,
        y = me.y + fy * t,
        p = seg(x, y, a, b),
        dx = x - p[0],
        dy = y - p[1],
        d = Math.hypot(dx, dy);
      if (d >= r - 1e-8 || d < 1e-8) return false;
      if (building?.under?.(p[0], p[1], 1.7) || (level.under && building?.below?.(p[0], p[1]))) return false;
      me.x += dx * (r / d - 1);
      me.y += dy * (r / d - 1);
      return true;
    };
    let hit = at(0, building ? 0.7 : R);
    if (!ride) return hit;
    // Work outwards on mounting or turning so the nose stays on this side of a thin wall.
    hit = at(FRONT / 2) || hit;
    hit = at(FRONT) || hit;
    hit = at(BACK) || hit;
    // A wall can also end against the side, between the two round ends.
    for (const p of [a, b]) {
      const t = (p[0] - me.x) * fx + (p[1] - me.y) * fy;
      if (t > BACK && t < FRONT) hit = at(t) || hit;
    }
    return hit;
  }
  return function hit(feet = -Infinity) {
    ride = me.mode === 'ride';
    fx = ride ? -Math.sin(me.yaw) : 0;
    fy = ride ? Math.cos(me.yaw) : 0;
    let touched = false;
    for (const b of blocks) {
      if (Math.abs(me.x - b.c[0]) > b.r || Math.abs(me.y - b.c[1]) > b.r) continue;
      for (let i = 0; i < b.p.length; i++) touched = push(b.p[i], b.p[(i + 1) % b.p.length], b) || touched;
    }
    const reach = ride ? FRONT + R : R;
    for (const s of nearby(me.x, me.y)) {
      if (level.under ? !s.lv : s.lv === 1) continue;
      const a = s[0],
        b = s[1];
      if (
        me.x < Math.min(a[0], b[0]) - reach ||
        me.x > Math.max(a[0], b[0]) + reach ||
        me.y < Math.min(a[1], b[1]) - reach ||
        me.y > Math.max(a[1], b[1]) + reach
      )
        continue;
      // Never bypass the building loop or an unmarked solid, even during Moon jump.
      if (s.topAt && me.mode === 'walk' && feet >= s.topAt(me.x, me.y)) continue;
      // Ignore the back faces of a parked box. Otherwise a nearby corner can shove the player sideways.
      if (s.parked && (b[0] - a[0]) * (me.y - a[1]) > (b[1] - a[1]) * (me.x - a[0])) continue;
      touched = push(a, b) || touched;
    }
    return touched;
  };
}
