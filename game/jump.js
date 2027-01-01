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
