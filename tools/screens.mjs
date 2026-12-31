// Checks the start page, the buttons in the game, all dialogs and the mini games at many screen sizes, in one browser run.
//
//   npm run screens                         all sizes, prints the faults
//   npm run screens -- --only phone,zoom    only sizes with one of these words in the name
//   npm run screens -- --watch              stays open and checks again after each change to a .css file in game/ui
//   npm run screens -- --game folder --out folder
//
// Prints one line for each fault: where, what, and the sizes that have it. Pictures of every screen go to the out folder.
//   OUTSIDE   part of a button, box or text is off the screen or under the notch
//   OVERLAP   two buttons or boxes lie on each other
//   SMALL     a touch target is smaller than 44 px
//   CUT       text does not fit in its box
//   KEYS      a dialog does not take the focus, or Esc does not close it
// The game loads once. Its frames are stopped while the checks run, so the graphics card has almost nothing to do.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const option = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const game = path.resolve(option('--game', path.join(ROOT, 'game')));
const out = path.resolve(option('--out', path.join(os.tmpdir(), 'pccoe-screens')));
const only = option('--only', '').split(',').filter(Boolean);
const watch = process.argv.includes('--watch');

// name, width, height, touch, safe area [top, right, bottom, left]
const SIZES = [
  ['320x568 phone', 320, 568, 1],
  ['360x800 phone', 360, 800, 1],
  ['390x844 phone notch', 390, 844, 1, [47, 0, 34, 0]],
  ['568x320 phone side', 568, 320, 1],
  ['844x390 phone side notch', 844, 390, 1, [0, 47, 21, 47]],
  ['768x1024 tablet', 768, 1024, 1],
  ['1024x768 tablet', 1024, 768, 1],
  ['1366x768', 1366, 768],
  ['1920x1080', 1920, 1080],
  ['3440x1440', 3440, 1440],
  ['1366x768 zoom 200', 683, 384],
  ['1920x1080 zoom 200', 960, 540],
].filter((s) => !only.length || only.some((w) => s[0].includes(w)));

// ---------- runs in the page: puts a screen up. Each one leaves the page as it was found
const SCREENS = {
  hud: {
    show() {
      const near = window.__near;
      near.fill();
    },
    hide: () => window.__near.empty(),
  },
  menu: {
    show: () => document.getElementById('hub').click(),
    hide: () => document.getElementById('hub').click(),
  },
  drone: {
    show() {
      __g.mode('fly');
    },
    hide: () => __g.mode('walk'),
  },
  message: {
    show() {
      const m = document.getElementById('msg');
      m.textContent = 'Welcome, WWWWWWWWWWWWWW! This is Gate 3. The guards look serious today. Walk to them.';
      m.hidden = false;
    },
    hide: () => (document.getElementById('msg').hidden = true),
  },
  task: {
    show() {
      const t = document.getElementById('task');
      t.hidden = false;
      t.querySelector('b').textContent = '1:28';
      t.querySelector('p').textContent = 'Ring 3 of 9\nRide through the yellow ring';
      const m = document.getElementById('msg');
      m.textContent = 'Go! Ride through all rings before the time is over.';
      m.hidden = false;
    },
    hide() {
      document.getElementById('task').hidden = document.getElementById('msg').hidden = true;
    },
  },
  friend: {
    show() {
      const f = document.getElementById('fbox');
      f.children[0].hidden = false;
      f.children[0].textContent = 'WWWWWWWWWWWWWW';
      f.children[3].hidden = false;
      f.children[3].innerHTML = '<b>WWWWWWWWWWWWWW wants to play table tennis</b><div class="two"><button class="go">Accept</button><button>Not now</button></div>';
    },
    hide() {
      const f = document.getElementById('fbox');
      f.children[0].hidden = f.children[3].hidden = true;
    },
  },
  map: { dialog: 1, show: () => __g.ui.map() },
  jobs: { dialog: 1, show: () => __g.ui.jobs() },
  stamps: { dialog: 1, show: () => __g.ui.book() },
  settings: { dialog: 1, show: () => __g.ui.settings() },
  character: { dialog: 1, show: () => __g.ui.character() },
  howto: { dialog: 1, show: async () => (await import('./ui/howto.js')).howto() },
  shop: { dialog: 1, show: () => document.getElementById('coins').click() },
  friends: { dialog: 1, show: () => dispatchEvent(new Event('friends')) },
  photo: { show: () => __g.ui.photo(true), hide: () => __g.ui.photo(false) },
  talk: {
    dialog: 1,
    show: async () =>
      (await import('./fun/talk.js')).ask({
        name: 'General store',
        text: 'Hello WWWWWWWWWWWWWW! What do you need today? '.repeat(3),
        options: ['ID card, 50 coins', 'Helmet, 120 coins', 'Copy of the notes for the whole class, 20 coins', 'What do I need to get in?', 'Nothing, thank you'].map((t) => ({ t })),
      }),
    hide: async () => (await import('./fun/talk.js')).close(),
  },
};
const PLAY = [
  ['quiz', 'Play the maths quiz', '#quiz .go'],
  ['badminton', 'Play badminton', '.bdm .go'],
  ['tabletennis', 'Play table tennis', '#game .go'],
  ['carrom', 'Play carrom', '.crm .go'],
  ['penalty', 'Penalty shootout', ''],
];

// ---------- runs in the page: finds the faults
function audit({ touch, safe }) {
  const faults = [];
  const [T, R, B, L] = safe || [0, 0, 0, 0];
  const W = innerWidth, H = innerHeight;
  const talk = document.getElementById('talk');
  const dialogs = [...document.querySelectorAll('dialog[open]')];
  const start = document.getElementById('start');
  const root = talk || dialogs.at(-1) || (start.hidden ? document.body : start);
  const name = (e) => {
    const own = e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '');
    const up = e.id ? '' : (e.parentElement?.closest('[id]')?.id || '');
    const text = (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26);
    return (up ? '#' + up + ' ' : '') + own + (text ? ` "${text}"` : '');
  };
  // what is left of an element after the boxes that cut it. scroll = it can be scrolled into view
  const visible = (e) => {
    let r = e.getBoundingClientRect(), scroll = false;
    r = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    const full = { ...r };
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (/auto|scroll/.test(c.overflowY + c.overflowX)) scroll = true;
      if (c.overflowX !== 'visible' || c.overflowY !== 'visible') {
        const q = p.getBoundingClientRect();
        r = { l: Math.max(r.l, q.left), t: Math.max(r.t, q.top), r: Math.min(r.r, q.right), b: Math.min(r.b, q.bottom) };
      }
      if (c.position === 'fixed') break;
    }
    return { ...r, full, scroll };
  };
  const all = [...root.querySelectorAll('*')].concat(root).filter((e) => {
    if (e.closest('svg') && e.tagName !== 'svg') return false;
    if (e.id === 'c' || /^(SCRIPT|STYLE|LINK|OPTION|BODY)$/.test(e.tagName)) return false;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && !e.closest('#bubbles,.flash,#visor,#dogbite,#faint');
  });
  const isTarget = (e) => /^(BUTTON|SELECT|A|SUMMARY)$/.test(e.tagName) || (e.tagName === 'INPUT' && !/checkbox|radio/.test(e.type)) || e.matches('label.chip,label.sw,label.tog,label.mute,#stick');
  const hasText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const boxes = [];
  for (const e of all) {
    const c = getComputedStyle(e), v = visible(e);
    const seen = v.r - v.l > 2 && v.b - v.t > 2;
    const target = isTarget(e), painted = c.backgroundColor !== 'rgba(0, 0, 0, 0)' && /absolute|fixed/.test(c.position);
    if (target || hasText(e) || (painted && e !== root)) {
      const f = v.full;
      const off = [f.l < L - 1 && 'left', f.t < T - 1 && 'top', f.r > W - R + 1 && 'right', f.b > H - B + 1 && 'bottom'].filter(Boolean);
      if (off.length && !(v.scroll && !off.some((o) => /left|right/.test(o))) && !e.matches('.tz')) faults.push(`OUTSIDE ${name(e)} ${off.join(' ')}`);
    }
    if (target && touch && !e.closest('.cred')) {
      const f = e.getBoundingClientRect();
      if (f.width < 43.5 || f.height < 43.5) faults.push(`SMALL ${name(e)} ${Math.round(f.width)}x${Math.round(f.height)}`);
    }
    if (hasText(e) && !e.closest('.sw') && c.textOverflow !== 'ellipsis' && /hidden|clip/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1) faults.push(`CUT ${name(e)}`);
    if (e.tagName === 'BUTTON' && c.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && !e.matches('#radar,#coins')) faults.push(`CUT ${name(e)}`);
    if (seen && (target || painted) && e !== root && !e.matches('.tz')) boxes.push([e, v]);
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, p] = boxes[i], [b, q] = boxes[j];
      if (a.contains(b) || b.contains(a)) continue;
      // on a phone the card with Play stays over the lower end of the clothes while they scroll
      if (a.closest('#card') && b.closest('#dress')) continue;
      // the question of a friend may cover the place box, the coins and the small map: it goes away with one tap
      if (b.closest('#fbox .card') && a.closest('#where,#radar,#coins')) continue;
      const w = Math.min(p.r, q.r) - Math.max(p.l, q.l), h = Math.min(p.b, q.b) - Math.max(p.t, q.t);
      if (w > 2 && h > 2) faults.push(`OVERLAP ${name(a)} and ${name(b)}`);
    }
  return [...new Set(faults)];
}

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };
const server = http.createServer((req, res) => {
  const file = path.join(game, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(file, (err, body) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
  args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'],
});
const page = await browser.newPage({ viewport: { width: 640, height: 400 } });
let loaded = false;
page.on('pageerror', async (e) => {
  console.log('PAGE ERROR ' + (e.stack || e).toString().slice(0, 500));
  if (loaded || !/Reference|Syntax/.test(String(e.name))) return;
  console.log('THE GAME DID NOT LOAD');
  await browser.close();
  process.exit(1);
});
await page.addInitScript(() => {
  try {
    localStorage.pccoeHow = 1;
    localStorage.pccoeUI = JSON.stringify({ name: 'WWWWWWWWWWWWWW', sound: false, behind: true, behind2: true });
  } catch {}
  // stop and start all frames of the page
  const raf = window.requestAnimationFrame.bind(window), kept = [];
  let still = false;
  window.requestAnimationFrame = (f) => (still ? kept.push(f) : raf((t) => (still ? kept.push(f) : f(t))));
  window.__still = (on) => {
    still = on;
    if (!on) for (const f of kept.splice(0)) raf(f);
  };
});
await page.route(
  (u) => u.hostname !== '127.0.0.1',
  (route) => {
    const url = route.request().url();
    const lib = url.includes('n8ao@') ? 'n8ao/dist/N8AO.js' : url.includes('three@0.180.0/') ? 'three/' + url.split('three@0.180.0/')[1] : null;
    return lib ? route.fulfill({ path: path.join(ROOT, 'node_modules', lib), contentType: 'text/javascript' }) : route.abort();
  },
);
const cdp = await page.context().newCDPSession(page);
const setSize = async ([, width, height, touch, safe]) => {
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: !!touch, maxTouchPoints: touch ? 5 : 1 });
  await cdp.send('Emulation.setEmitTouchEventsForMouse', { enabled: !!touch, configuration: touch ? 'mobile' : 'desktop' }).catch(() => {});
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: !!touch });
  const [top, right, bottom, left] = safe || [0, 0, 0, 0];
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, right, bottom, left } }).catch((e) => console.log('no safe area: ' + e.message));
  await page.waitForTimeout(60);
};
const t0 = Date.now();
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.__ready && window.__g?.ui, null, { timeout: 180000 });
loaded = true;
console.log(`loaded in ${Date.now() - t0} ms`);
await page.waitForTimeout(400);
// your person must be in the picture beside the start page: an empty picture is a very small file
const stage = page.locator('#dress .stage canvas');
let bytes = 0;
for (let i = 0; i < 20 && bytes < 4000; i++) {
  bytes = (await stage.screenshot({ timeout: 10000 })).length;
  if (bytes < 4000) await page.waitForTimeout(300);
}
const empty = bytes < 4000;
console.log(empty ? `FAULT the picture of your person is empty (${bytes} bytes)` : `picture of your person ok (${bytes} bytes)`);

const found = new Map();
let shots = 0;
const check = async (screen, size) => {
  const list = await page.evaluate(audit, { touch: !!size[3], safe: size[4] });
  for (const f of list) {
    // the same fault at another size has other numbers
    const key = screen.padEnd(12) + f;
    if (!found.has(key)) found.set(key, []);
    found.get(key).push(size[0]);
  }
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
  fs.writeFileSync(path.join(out, `${screen}-${size[0].replaceAll(' ', '_')}.jpg`), Buffer.from(data, 'base64'));
  shots++;
};
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// the start page, before Play
await page.evaluate(() => {
  __g.stop();
  window.__dress = document.getElementById('dress').innerHTML;
});
let first = true;
const run = async () => {
  found.clear();
  shots = 0;
  const t = Date.now();
  if (!first)
    await page.evaluate(() => {
      document.getElementById('dress').innerHTML = window.__dress;
      document.getElementById('start').hidden = false;
      document.getElementById('hud').hidden = true;
    });
  await page.evaluate(() => __still(true));
  for (const size of SIZES) {
    await setSize(size);
    await check('start', size);
    await page.evaluate(() => {
      const s = document.getElementById('start'), c = document.getElementById('card');
      for (const e of [s, c]) e.scrollTop = e.scrollHeight;
    });
    await check('start end', size);
    await page.evaluate(() => {
      for (const e of [document.getElementById('start'), document.getElementById('card')]) e.scrollTop = 0;
    });
  }
  await setSize(['', 640, 400]);
  if (first) {
    await page.evaluate(() => {
      __still(false);
      document.getElementById('play').click();
    });
    await page.waitForTimeout(1500);
    await page.evaluate(async () => {
      const { bag, keep } = await import('./fun/talk.js');
      bag.coins = 123456;
      keep();
      // everything that can stand on the screen at the same time while walking
      const $ = (i) => document.getElementById(i);
      window.__near = {
        fill() {
          $('door').hidden = false;
          $('door').innerHTML = '<button class="go">Go inside: Central library and reading room</button><button>Lift to the top floor</button>';
          $('jobline').hidden = false;
          $('jobline').textContent = 'Rubbish: 3 of 5\nBring it to a dustbin';
        },
        empty: () => ($('door').hidden = $('jobline').hidden = true),
      };
    });
  } else
    await page.evaluate(() => {
      document.getElementById('dress').replaceChildren();
      document.getElementById('start').hidden = true;
      document.getElementById('hud').hidden = false;
    });
  await page.evaluate(() => {
    document.getElementById('msg').hidden = document.getElementById('cap').hidden = document.getElementById('door').hidden = true;
    __still(true);
  });
  for (const [screen, { show, hide, dialog }] of Object.entries(SCREENS)) {
    for (const size of SIZES) {
      await setSize(size);
      await page.evaluate(`(async()=>{const S={${show.name === 'show' && !/=>/.test(show.toString().slice(0, 14)) ? show.toString() : 'show:' + show.toString()}};await S.show()})()`);
      if (screen === 'drone' || screen === 'map' || screen === 'hud') {
        await page.evaluate(() => new Promise((r) => (__still(false), setTimeout(() => (__still(true), r()), 160))));
        if (screen === 'hud') await page.evaluate(() => __near.fill());
      }
      await page.waitForTimeout(dialog || screen === 'menu' ? 220 : 30);
      await check(screen, size);
      if (dialog) {
        const inside = await page.evaluate(() => !!document.activeElement?.closest('dialog,#talk'));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(20);
        const shut = await page.evaluate(() => !document.querySelector('dialog[open],#talk'));
        for (const f of [!inside && 'KEYS the focus is not in the dialog', !shut && 'KEYS Esc does not close it'].filter(Boolean)) {
          const key = screen.padEnd(12) + f;
          found.set(key, [...(found.get(key) || []), size[0]]);
        }
        await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      }
      if (hide) await page.evaluate(`(async()=>{const S={${/^hide\s*\(/.test(hide.toString()) ? hide.toString() : 'hide:' + hide.toString()}};await S.hide()})()`);
    }
  }
  // the mini games: the first card, then the game itself
  for (const [screen, label, go] of PLAY) {
    for (const size of SIZES) {
      await setSize(size);
      const ok = await page.evaluate(
        async (label) => {
          const G = __g, s = G.spots.find((q) => q.label === label);
          if (!s) return false;
          __still(false);
          if (s.mod?.room && G.room?.id !== s.mod.room) {
            if (G.room) G.leave();
            G.enter(G.ROOMS.find((r) => r.id === s.mod.room));
            await new Promise((r) => setTimeout(r, 120));
          }
          G.startMatch(s);
          await new Promise((r) => setTimeout(r, 350));
          __still(true);
          return true;
        },
        label,
      );
      if (!ok) {
        found.set(`${screen.padEnd(12)}could not start`, [size[0]]);
        break;
      }
      await check(screen, size);
      if (go) {
        await page.evaluate(async (go) => {
          document.querySelector(go)?.click();
          __still(false);
          await new Promise((r) => setTimeout(r, 450));
          __still(true);
        }, go);
        await check(screen + ' on', size);
      }
      await page.evaluate(() => __g.endMatch());
    }
  }
  await page.evaluate(() => __g.room && __g.leave());
  first = false;
  for (const [f, sizes] of [...found].sort()) console.log(`${f}   [${sizes.length === SIZES.length ? 'all' : sizes.join(', ')}]`);
  console.log(`${found.size} faults, ${shots} pictures in ${out}, ${Math.round((Date.now() - t) / 1000)} s`);
};
await run();
if (watch) {
  let timer, busy = false;
  const again = async () => {
    if (busy) return void (timer = setTimeout(again, 500));
    busy = true;
    console.log('\nchecking again');
    await page.evaluate(() => Promise.all([...document.querySelectorAll('link[rel=stylesheet][href*="ui/"]')].map((l) => new Promise((r) => ((l.onload = l.onerror = r), (l.href = l.href.split('?')[0] + '?' + Date.now()))))));
    await run().catch((e) => console.log(e));
    busy = false;
  };
  fs.watch(path.join(game, 'ui'), (_, f) => /\.css$/.test(f || '') && (clearTimeout(timer), (timer = setTimeout(again, 400))));
} else {
  await browser.close();
  server.close();
  process.exitCode = found.size || empty ? 1 : 0;
}
