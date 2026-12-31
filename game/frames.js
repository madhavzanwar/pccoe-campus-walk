// How often a picture is drawn. Each picture costs about the same, so fewer pictures is the only big saving of power and heat.
// Pictures per second: moving or in a match = `most` (60, or the choice in the settings), nothing moves the view = 30,
// start page = 30, a menu is open or another window is in front = 20. Not below 20: a step of the game is at most 0.05 s (game.js), so time would run slow.
const STILL = 30,
  AWAY = 20,
  REST = 2500; // ms without input and without a move of the eye

// state() gives {playing, match}. The steps are whole pictures of the screen, so the movement stays even
export function makeFrames({ cam, state }) {
  const gaps = new Float32Array(24).fill(1000 / 60),
    sorted = new Float32Array(24),
    eye = [0, 0, 0, 0, 0, 0, 0];
  let n = 0,
    last = 0,
    drawn = 0,
    skipped = 0,
    awake = performance.now(),
    free = false;
  const wake = () => (awake = performance.now());
  for (const k of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'touchstart', 'focus', 'resize'])
    addEventListener(k, wake, { passive: true, capture: true });
  const frames = {
    most: 60,
    // milliseconds of one turn of the screen, the best seen so far: when the graphics card is late the browser asks less often
    screen: 1000,
    // every picture the screen can show, for tools that count pictures
    free: () => (free = true),
    // pictures per second that make sense now
    want(now) {
      const { playing, match } = state();
      if (!document.hasFocus()) return Math.min(frames.most, match ? STILL : AWAY);
      if (match) return frames.most;
      if (document.querySelector('dialog[open]')) return AWAY;
      return playing && now - awake < REST ? frames.most : Math.min(frames.most, STILL);
    },
    // asked once for each picture of the screen, with the time that requestAnimationFrame gives: is it time to draw?
    due(now) {
      if (last) gaps[n++ % gaps.length] = Math.min(100, now - last);
      last = now;
      if (free) return true;
      // the usual time between two pictures of the screen: the average without the slow ones
      sorted.set(gaps);
      const middle = sorted.sort()[10];
      let sum = 0,
        k = 0;
      for (const g of gaps) if (g < middle * 1.9) ((sum += g), k++);
      const screen = Math.max(1, sum / k),
        step = 1000 / frames.want(now),
        every = Math.max(1, Math.floor(step / screen + 0.3));
      if (n > gaps.length) frames.screen = Math.min(frames.screen, screen);
      if (++skipped < every && now - drawn < every * screen * 0.95) return false;
      skipped = 0;
      drawn = now;
      return true;
    },
    // milliseconds from one picture to the next that are planned now, never faster than 60 pictures per second (perf.js compares them with the real ones)
    plan: (now) => 1000 / Math.min(60, frames.want(now)),
    // after a picture: a view that moves by itself (tour, train, gamepad) also counts as movement
    after(now) {
      const p = cam.position,
        q = cam.quaternion,
        next = [p.x, p.y, p.z, q.x, q.y, q.z, q.w];
      if (next.some((v, i) => Math.abs(v - eye[i]) > (i < 3 ? 0.002 : 0.0003))) awake = now;
      for (let i = 0; i < 7; i++) eye[i] = next[i];
    },
  };
  return frames;
}
