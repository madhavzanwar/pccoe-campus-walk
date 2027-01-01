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

// A short, controlled mantle instead of a second jump impulse. Lift clear
// of the cap before moving across it, then settle both feet onto its top.
const ease = (t) => {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
};
export function mantlePose(plan, t) {
  const up = ease((t - 0.16) / 0.36),
    across = ease((t - 0.52) / 0.32),
    settle = ease((t - 0.84) / 0.16),
    grip = ease(t / 0.16) * (1 - ease((t - 0.62) / 0.24));
  return {
    x: plan.x + (plan.tx - plan.x) * across,
    y: plan.y + (plan.ty - plan.y) * across,
    feet: plan.start + (plan.top + 0.08 - plan.start) * up - 0.08 * settle,
    grip,
    crouch: 0.28 * Math.sin(Math.PI * ease(t)),
    lean: 0.66 * grip,
    knee: 0.2 * Math.sin(Math.PI * ease((t - 0.28) / 0.56)),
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
      t = Math.min(1, t + dt / 0.85);
      return { ...mantlePose(plan, t), done: t >= 1 };
    },
  };
}
