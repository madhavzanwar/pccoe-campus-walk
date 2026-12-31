// How hard the game works the computer: pictures per second, load of the graphics card and of the processor, in usual situations.
//   npm run load                          this version
//   npm run load -- --game folder         another copy of game/
//   npm run load -- --only walk,menu      some situations
//   npm run load -- --hz 60               a slower screen (standard is 120 Hz)
// The graphics card is measured on macOS only: the system counts its time for each program, so other programs do not matter much.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const option = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const game = path.resolve(option('--game', path.join(ROOT, 'game'))),
  hz = +option('--hz', 120),
  only = option('--only', '').split(',').filter(Boolean),
  seconds = 4;
const TYPES = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};
const server = http.createServer((q, r) => {
  const f = path.join(game, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, b) => {
    r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    r.end(b);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({
  channel: process.env.CHROME ? undefined : 'chrome',
  executablePath: process.env.CHROME,
  args: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--mute-audio',
    '--disable-gpu-vsync',
    '--disable-frame-rate-limit',
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
  ],
});
const page = await browser.newPage({ viewport: { width: 1512, height: 860 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)));
await page.route(
  (u) => u.hostname !== '127.0.0.1',
  (route) => {
    const url = route.request().url(),
      lib = url.includes('n8ao@')
        ? 'n8ao/dist/N8AO.js'
        : url.includes('three@0.180.0/')
          ? 'three/' + url.split('three@0.180.0/')[1]
          : null;
    return lib ? route.fulfill({ path: path.join(ROOT, 'node_modules', lib), contentType: 'text/javascript' }) : route.abort();
  },
);
// a screen with `hz` pictures per second. If the last picture took too long the next one waits for the following turn of the screen, as on a real one
await page.addInitScript((hz) => {
  const step = 1000 / hz;
  let list = [],
    id = 0,
    due = performance.now(),
    busy = false;
  // timers and not the clock of the browser: without a window that clock is slow or uneven
  const run = () => {
    const now = performance.now();
    // a little late is still this picture of the screen, more than one step late has missed some
    if (now > due + step) due += Math.floor((now - due) / step) * step;
    const l = list,
      t = due;
    due += step;
    busy = false;
    list = [];
    window.__turns = (window.__turns || 0) + 1;
    for (const [, f] of l) f(t);
  };
  const go = () => setTimeout(run, Math.max(0, due - performance.now()));
  window.requestAnimationFrame = (f) => {
    list.push([++id, f]);
    if (!busy) ((busy = true), go());
    return id;
  };
  window.cancelAnimationFrame = (n) => (list = list.filter((q) => q[0] !== n));
}, hz);

const cdp = await browser.newBrowserCDPSession();
const used = async () => {
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
  let cpu = 0,
    gpu = process.platform === 'darwin' ? 0 : NaN;
  for (const p of processInfo.filter((q) => /renderer|GPU/i.test(q.type))) {
    cpu += p.cpuTime;
    if (p.type === 'GPU' && process.platform === 'darwin') {
      const text = execFileSync('ioreg', ['-r', '-c', 'AGXDeviceUserClient', '-d', '1', '-l'], {
        encoding: 'utf8',
        maxBuffer: 1e8,
      });
      for (const part of text.split('+-o '))
        if (part.includes(`"pid ${p.id},`)) for (const m of part.matchAll(/"accumulatedGPUTime"=(\d+)/g)) gpu += m[1] / 1e9;
    }
  }
  return { cpu, gpu };
};
const count = () => page.evaluate(() => [window.__g?.R.info.render.frame ?? 0, window.__pictures ?? 0, window.__turns ?? 0]);
console.log(`${'situation'.padEnd(26)}pictures/s  graphics card  for one picture  processor (100 % = one core)  screen`);
const measure = async (name) => {
  await page.waitForTimeout(700);
  const t = performance.now(),
    [, n, u] = await count(),
    a = await used();
  await page.waitForTimeout(seconds * 1000);
  const [, m, w] = await count(),
    b = await used(),
    s = (performance.now() - t) / 1000,
    g = b.gpu - a.gpu;
  console.log(
    `${name.padEnd(26)}${((m - n) / s).toFixed(0).padStart(10)}${((g / s) * 100).toFixed(0).padStart(13)} %${(m > n ? ((g / (m - n)) * 1000).toFixed(1) : '-').padStart(14)} ms${(((b.cpu - a.cpu) / s) * 100).toFixed(0).padStart(11)} %${((w - u) / s).toFixed(0).padStart(28)} Hz`,
  );
};
let failed = false;
try {
  await measure('empty page');
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => window.__ready && window.__g?.ui, null, { timeout: 60000 });
  await page.evaluate(async () => {
    // counts the finished pictures of the main eye
    const make = () => {
      const c = __g.comp;
      if (!c || c.counted) return;
      c.counted = true;
      const old = c.render;
      c.render = function (...q) {
        window.__pictures = (window.__pictures || 0) + 1;
        return old.apply(this, q);
      };
    };
    setInterval(make, 100);
    await __g.slim?.ready;
  });
  const want = (n) => !only.length || only.includes(n);
  if (want('start')) await measure('start page');
  await page.evaluate(() => document.getElementById('play').click());
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    __g.speed.set('0');
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
  });
  const go = (x, y, X, Y, T = 0) =>
    page.evaluate(
      ([x, y, X, Y, T]) => {
        __g.setTime(T);
        Object.assign(__g.me, { x, y, h: 1.7, pitch: 0.03, yaw: Math.atan2(-(X - x), Y - y) });
      },
      [x, y, X, Y, T],
    );
  if (want('walk')) {
    // the first steps after Play make some shaders and shapes ready: not counted
    await go(49.8, 70, 47, -50);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(3500);
    await go(49.8, 70, 47, -50);
    await measure('walking');
    await page.keyboard.up('KeyW');
  }
  await go(49.8, 0, 47, -50);
  await page.waitForTimeout(6000);
  if (want('stand')) await measure('standing still');
  if (want('rain')) {
    await go(49.8, 0, 47, -50, 3);
    await page.waitForTimeout(6000);
    await measure('standing still, rain');
    await go(49.8, 0, 47, -50);
  }
  if (want('menu')) {
    await page.evaluate(() => __g.ui.settings());
    await measure('settings open');
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  }
  if (want('away')) {
    await page.evaluate(() => {
      document.hasFocus = () => false;
      dispatchEvent(new Event('blur'));
    });
    await measure('another window in front');
  }
} catch (e) {
  failed = true;
  console.log(String(e).slice(0, 400));
} finally {
  await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
  server.close();
  process.exit(failed ? 1 : 0);
}
