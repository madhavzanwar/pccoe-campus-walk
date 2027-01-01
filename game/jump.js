// Both jumps use the same arc. Keep the feet in world metres, not a distance
// above the ground: walking off a step must not pull the player down with it.
export function makeJump() {
  let feet = 0,
    speed = 0,
    gravity = 0,
    forward = 0;
  const jump = {
    active: false,
    height: 0,
    landed: false,
    dip: 0,
    get feet() {
      return feet;
    },
    // Walk off the far edge without a second push or an instant drop to the road.
    fall(from) {
      jump.reset();
      feet = from;
      speed = 0;
      gravity = 9.81;
      jump.active = true;
    },
    reset() {
      jump.active = jump.landed = false;
      jump.height = jump.dip = forward = 0;
    },
    start(floor, moon, ceiling) {
      if (jump.active || ceiling <= 0) return false;
      feet = floor;
      gravity = moon ? 3.4 : 9.81;
      speed = Math.sqrt(2 * gravity * Math.min(ceiling, moon ? 1.4 : 0.5));
      jump.active = true;
      jump.dip = 0;
      forward = 1.6;
      return true;
    },
    // A standing hop goes a metre forward. Steering takes over at once.
    stride(dt, steering) {
      if (steering) forward = 0;
      return forward * dt;
    },
    update(dt, floor, ceiling) {
      jump.landed = false;
      jump.dip = jump.dip < 0.001 ? 0 : jump.dip * Math.exp(-18 * dt);
      if (!jump.active || !dt) return;
      feet += (speed - (gravity * dt) / 2) * dt;
      speed -= gravity * dt;
      if (feet > floor + ceiling) {
        feet = floor + ceiling;
        speed = Math.min(0, speed);
      }
      jump.height = feet - floor;
      if (jump.height <= 0) {
        jump.reset();
        jump.landed = true;
        jump.dip = 0.045;
      }
    },
  };
  return jump;
}

// Approach until the player is close enough to reach the cap. Plant both
// hands and the leading foot, push off the trailing foot, then stand up.
// Horizontal movement across the cap still waits for the feet to clear it.
const ease = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
export const CLIMB_TIME = 1;
export function mantlePose(plan, t) {
  const d = Math.hypot(plan.tx - plan.x, plan.ty - plan.y),
    approach = d ? Math.max(0, d - 0.48) / d : 0,
    up = ease((t - 0.29) / 0.28),
    across = ease((t - 0.57) / 0.27),
    advance = approach * ease(t / 0.16) + (1 - approach) * across,
    settle = ease((t - 0.84) / 0.16),
    grip = ease((t - 0.06) / 0.16) * (1 - ease((t - 0.42) / 0.17)),
    lean = 0.9 * ease((t - 0.06) / 0.16) * (1 - ease((t - 0.53) / 0.39)),
    crouch = 0.43 * ease((t - 0.02) / 0.19) * (1 - ease((t - 0.68) / 0.32)),
    lead = ease((t - 0.19) / 0.2),
    leadWeight = ease((t - 0.14) / 0.1) * (1 - ease((t - 0.87) / 0.13)),
    trail = ease((t - 0.46) / 0.34),
    trailWeight = ease((t - 0.12) / 0.1) * (1 - ease((t - 0.87) / 0.13));
  return {
    x: plan.x + (plan.tx - plan.x) * advance,
    y: plan.y + (plan.ty - plan.y) * advance,
    feet: plan.start + (plan.top + 0.055 - plan.start) * up - 0.055 * settle,
    approach,
    grip,
    crouch,
    lean,
    lead,
    leadWeight,
    trail,
    trailWeight,
  };
}
export function makeClimb() {
  let plan = null,
    t = 0;
  return {
    get active() {
      return plan != null;
    },
    get plan() {
      return plan;
    },
    get pose() {
      return plan && mantlePose(plan, t);
    },
    start(next) {
      if (plan || !next) return false;
      plan = next;
      t = 0;
      return true;
    },
    reset() {
      plan = null;
      t = 0;
    },
    advance(dt) {
      t = Math.min(1, t + dt / CLIMB_TIME);
      return { ...mantlePose(plan, t), done: t >= 1 };
    },
  };
}
