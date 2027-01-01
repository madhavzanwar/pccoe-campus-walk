// Keyboard, mouse, touch and gamepad. game.js asks read() for the wish of the player and moves `me` itself.
// For other modules: `key` holds the pressed keys by e.code (key.KeyW = 1), `stick` the touch stick (-1 to 1). Both may be set to 0 from outside.
// A gamepad button sends real keydown and keyup events, so a game that listens to keys works with a gamepad too.
import { store } from './ui/store.js';

const LOOK = [0.0042, 0.0036], // radians for one pixel, sideways and up
  FINGER = 1.35, // a finger has less room than a mouse
  PAD_LOOK = [2.7, 1.9], // radians a second with the right stick
  STICK = 46, // pixels from the middle of the touch stick to full speed
  WASD = { KeyA: [0, -1], KeyD: [0, 1], KeyW: [1, -1], KeyS: [1, 1] }; // axis of the left stick, direction
// Standard gamepad: button number -> key. OUT: outdoors and in rooms, GAME: in a match.
const OUT = { 0: 'KeyE', 2: 'Tab', 3: 'KeyV', 4: 'KeyF', 8: 'KeyC', 9: 'KeyM', 10: 'ShiftLeft', 12: 'Space', 13: 'KeyG', 14: 'KeyH', 15: 'KeyP' };
const GAME = { 0: 'Space', 1: 'Escape', 2: 'ShiftLeft', 3: 'Enter', 9: 'KeyP', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const TYPING = /^(INPUT|TEXTAREA|SELECT)$/;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Speed v goes softly to `to`. k = how fast, per second. Gives [new speed, way in this step], the same way at 30 and at 120 pictures a second.
export const glide = (v, to, k, dt) => {
  const e = Math.exp(-k * dt);
  return [to + (v - to) * e, to * dt + ((v - to) * (1 - e)) / k];
};
const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const reduced = () => calm.matches;

// 0 inside the dead zone, then from 0 up to 1
const live = (x, y, dead) => {
  const l = Math.hypot(x, y),
    k = l > dead ? Math.min(1, (l - dead) / (0.95 - dead)) / l : 0;
  return [x * k, y * k];
};

// o: {cv canvas, me, knob the #stick element, say, playing(), match(), tour()}
export function makeInput({ cv, me, knob, say, playing, match, tour }) {
  const key = {},
    stick = { x: 0, y: 0 },
    pad = { x: 0, y: 0, lx: 0, ly: 0, up: 0, run: 0 },
    held = new Map(); // what the gamepad holds down: button -> key
  let look = null, // the pointer that turns the view: {id, x, y}
    thumb = null, // the finger on the stick: {id, x, y} = middle of the stick
    pads = false,
    odd = false,
    want = false, // the player wants a locked mouse
    wasBox = false;

  const box = () => document.querySelector('dialog[open],#talk');
  const locked = () => document.pointerLockElement === cv;
  const needsMouse = () => !!(box() || match() || document.body.classList.contains('photo'));
  const send = (type, code) => {
    const e = new KeyboardEvent(type, { code, key: code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase(), bubbles: true, cancelable: true });
    (code === 'Tab' ? window : cv).dispatchEvent(e);
  };
  const letGo = () => {
    for (const code of held.values()) send('keyup', code);
    held.clear();
    for (const k in pad) pad[k] = 0;
  };
  const endStick = () => {
    thumb = null;
    stick.x = stick.y = 0;
    knob.style.transform = knob.style.display = knob.firstElementChild.style.transform = '';
  };
  // A key that is released in another window never sends keyup, so everything is let go when the page loses the focus
  const clear = () => {
    for (const k in key) key[k] = 0;
    look = null;
    endStick();
    letGo();
  };
  addEventListener('blur', clear);
  addEventListener('pagehide', clear);
  document.addEventListener('visibilitychange', () => document.hidden && clear());
  addEventListener('focusin', (e) => TYPING.test(e.target.tagName) && clear());

  // ---------- keyboard
  addEventListener('keydown', (e) => {
    if (!playing() || TYPING.test(e.target?.tagName || '')) return;
    // with Cmd held, macOS sends no keyup for the other keys
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    // Leave keyboard focus on HUD buttons until the player asks to move or return to the view.
    if ((WASD[e.code] || e.code === 'Escape') && !box() && !needsMouse()
      && !document.querySelector('#menu.open') && e.target.closest?.('#hud button')) cv.focus();
    key[e.code] = 1;
    if (/^(Arrow|Space)/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault();
    if (e.code === 'KeyL' && !e.repeat && !match()) lock();
  });
  addEventListener('keyup', (e) => {
    key[e.code] = 0;
    // both Shift keys down: Windows reports only one of them going up
    if (/^Shift/.test(e.code) && !e.shiftKey) key.ShiftLeft = key.ShiftRight = 0;
    if (/^(Meta|OS)/.test(e.code)) for (const k in key) key[k] = 0;
  });
  // After a click on a button Space must not press it again. With the keyboard (detail 0) the button keeps the focus
  addEventListener('click', (e) => {
    const b = e.detail && e.target.closest?.('#hud button');
    if (b && playing() && !b.closest('#game') && document.activeElement === b && !box()) cv.focus();
  });

  // ---------- mouse and touch
  const turn = (dx, dy, k = 1) => {
    const s = (store.mouse || 1) * k;
    me.yaw -= dx * LOOK[0] * s;
    me.pitch = clamp(me.pitch - dy * LOOK[1] * s * (store.invert ? -1 : 1), -1.4, 1.4);
  };
  const moveStick = (e) => {
    let x = e.clientX - thumb.x,
      y = e.clientY - thumb.y;
    const l = Math.hypot(x, y);
    // the stick comes along when the thumb goes far away
    if (l > STICK * 1.4) {
      const k = 1 - (STICK * 1.4) / l;
      thumb.x += x * k;
      thumb.y += y * k;
      x -= x * k;
      y -= y * k;
    }
    const [a, b] = live(x / STICK, y / STICK, 0.18);
    stick.x = a;
    stick.y = -b;
    knob.style.transform = `translate(${thumb.x - thumb.cx}px,${thumb.y - thumb.cy}px)`;
    knob.firstElementChild.style.transform = `translate(${a * 36}px,${b * 36}px)`;
  };
  cv.addEventListener('pointerdown', (e) => {
    if (!playing()) return;
    cv.focus();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch {}
    if (match() || locked()) return; // the games read the pointer themselves
    if (want && e.pointerType === 'mouse' && !needsMouse()) return lock(true);
    if (e.pointerType === 'touch' && !thumb && !tour() && e.clientX < innerWidth * 0.45) {
      knob.style.transform = '';
      knob.style.display = 'block';
      const r = knob.getBoundingClientRect();
      thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
      moveStick(e);
    } else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY, k: e.pointerType === 'touch' ? FINGER : 1 };
  });
  cv.addEventListener('pointermove', (e) => {
    if (match()) return;
    if (locked()) {
      // some browsers send one huge jump right after the lock
      if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) turn(e.movementX, e.movementY);
    } else if (thumb?.id === e.pointerId) moveStick(e);
    else if (look?.id === e.pointerId) {
      turn(e.clientX - look.x, e.clientY - look.y, look.k);
      look.x = e.clientX;
      look.y = e.clientY;
    }
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'])
    cv.addEventListener(t, (e) => {
      if (thumb?.id === e.pointerId) endStick();
      if (look?.id === e.pointerId) look = null;
    });
  knob.style.pointerEvents = 'none'; // the finger goes through to the canvas, so the stick can start anywhere on the left
  cv.addEventListener('contextmenu', (e) => playing() && e.preventDefault());
  for (const t of ['gesturestart', 'touchmove']) cv.addEventListener(t, (e) => e.cancelable && e.preventDefault(), { passive: false });

  // ---------- locked mouse: key L, or the button in the settings. Esc is handled by the browser
  const refused = () => {
    want = false;
    say('The browser did not lock the mouse. Drag to look around, or try again in a moment.', 4);
  };
  function lock(on = !locked()) {
    if (!on) {
      want = false;
      return document.exitPointerLock?.();
    }
    if (!cv.requestPointerLock) return refused();
    want = true;
    try {
      const p = cv.requestPointerLock();
      if (p?.catch) p.catch(refused);
      else document.addEventListener('pointerlockerror', refused, { once: true });
    } catch {
      refused();
    }
  }
  document.addEventListener('pointerlockchange', () => {
    look = null;
    if (locked()) say('The mouse is locked. Press Esc or L to free it.', 3);
    // a dialog or a game took the mouse: the next click on the picture locks it again
    else if (!needsMouse() && document.hasFocus()) want = false;
  });

  // ---------- gamepad
  addEventListener('gamepadconnected', (e) => {
    pads = true;
    if (e.gamepad && e.gamepad.mapping !== 'standard' && !odd) {
      odd = true;
      say('This gamepad has unknown buttons. Use the keyboard.', 4);
    } else if (playing()) say('Gamepad connected.', 2);
  });
  addEventListener('gamepaddisconnected', letGo);
  const current = () => {
    let best = null;
    try {
      for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.mapping === 'standard' && !(best?.timestamp >= g.timestamp)) best = g;
    } catch {}
    return best;
  };
  // buttons while a dialog is open: cross pad = next or previous, A = press, B = close
  const inBox = (b, i) => {
    if (i === 1) return b.close?.();
    const list = [...b.querySelectorAll('button,input,select,a[href]')].filter((q) => q.offsetParent && !q.disabled),
      now = document.activeElement,
      at = list.indexOf(now);
    if (i === 0) return at < 0 ? list[0]?.focus() : now.click();
    if (i < 12 || i > 15) return;
    if (now.type === 'range' && i > 13) {
      now[i === 15 ? 'stepUp' : 'stepDown']();
      return now.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const d = i === 13 || i === 15 ? 1 : -1;
    list[at < 0 ? 0 : (at + d + list.length) % list.length]?.focus();
  };
  const hold = (id, on, code) => {
    if (on && !held.has(id)) {
      held.set(id, code);
      send('keydown', code);
    } else if (!on && held.has(id)) {
      send('keyup', held.get(id));
      held.delete(id);
    }
  };
  let before = [];
  const poll = (dt) => {
    const g = pads && document.hasFocus() ? current() : null;
    if (!g) {
      if (held.size || pad.x || pad.y || pad.run || pad.up) letGo();
      before = [];
      return;
    }
    const down = (i) => (g.buttons[i]?.value || 0) > 0.4 || !!g.buttons[i]?.pressed,
      b = box(),
      m = match();
    for (let i = 0; i < 16; i++) {
      const on = down(i);
      if (on === !!before[i]) continue;
      before[i] = on;
      if (!on) hold(i, false);
      else if (!playing()) i === 0 && !b && document.getElementById('play').click();
      else if (b) inBox(b, i);
      else {
        const code = (m ? GAME : OUT)[i];
        if (code) hold(i, true, code);
      }
    }
    const free = playing() && !b,
      [x, y] = live(g.axes[0] || 0, g.axes[1] || 0, 0.16),
      [lx, ly] = live(g.axes[2] || 0, g.axes[3] || 0, 0.12);
    // the games know only keys, so there the left stick presses W A S D
    for (const code in WASD) hold(code, free && !!m && [x, y][WASD[code][0]] * WASD[code][1] > 0.45, code);
    const go = free && !m;
    pad.x = go ? x : 0;
    pad.y = go ? -y : 0;
    pad.up = go ? (g.buttons[7]?.value || 0) - (g.buttons[6]?.value || 0) : 0;
    pad.run = go && me.mode !== 'fly' && down(7) ? 1 : 0;
    if (go && !tour()) {
      const s = (store.mouse || 1) * Math.hypot(lx, ly) * dt; // slow near the middle
      me.yaw -= lx * PAD_LOOK[0] * s;
      me.pitch = clamp(me.pitch - ly * PAD_LOOK[1] * s * (store.invert ? -1 : 1), -1.4, 1.4);
    }
  };

  return {
    key,
    stick,
    lock,
    clear,
    // once a frame, before anything moves
    frame(dt) {
      const b = !!box();
      if (b && !wasBox) clear();
      wasBox = b;
      if (locked() && needsMouse()) document.exitPointerLock();
      poll(dt);
    },
    // f forward, s to the right, t turn left, up for the drone: -1 to 1. Diagonal is not faster than straight
    read() {
      let f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) + stick.y + pad.y,
        s = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + stick.x + pad.x;
      const l = Math.max(1, Math.hypot(f, s));
      return {
        f: f / l,
        s: s / l,
        t: (key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0),
        up: clamp((key.Space ? 1 : 0) - (key.KeyC ? 1 : 0) + pad.up, -1, 1),
        fast: !!(key.ShiftLeft || key.ShiftRight || pad.run),
      };
    },
  };
}
