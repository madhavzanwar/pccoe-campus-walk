// Pictures of the game in headless Chrome, with the graphics card. Needs Chrome and "npm install".
//
//   npm run shot -- '<views>' [--out folder] [--game folder]     pictures, plus all of them on one sheet.jpg
//   npm run shot -- '<views>' --fast                             leaves out the games, people, railway and lake: loads much faster
//   npm run shot -- '<views>' --fast --with railway,talav        but builds these too (names: NAMES in game.js)
//   npm run shot -- --list                                       names of ready views
//   npm run memory                                               memory of the browser processes and what the game keeps
//   npm run walls                                                a robot walks 300,000 steps: wentInside must be 0
//
// <views> is a list of names and view objects, for example '["gate1",{"n":"roof","x":0,"y":-60,"X":10,"Y":-10,"h":30,"p":-0.3}]'
//   n name   x,y stand here   X,Y look at   h eye height (over 2 = drone)   p look up or down
//   t 0 morning, 1 evening, 2 night, 3 rain   q quality 0 to 2   js code to run first, with G = window.__g
// A mistake in syntax or imports ends the run at once, before it waits for its turn. 3 runs draw at a time, first come, first served.
// Of the runs that wait with the same --out only two stay: a new one takes the place of the oldest.
// Prints page errors (each one once), shader markers that were not found, and draw calls and triangles of one frame.
// Triangles jump by up to a third between runs, because people move and shadows are not drawn in every frame.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i < 0 ? fallback : args.splice(i, 2)[1];
};
const VIEWS = {
  gate1: { x: -104, y: -126, X: -75, Y: -90, h: 4, p: -0.05 },
  gate2: { x: -44, y: -165, X: -25, Y: -135, h: 1.7, p: 0.12 },
  gate4: { x: 30, y: 206, X: 14, Y: 160, h: 3, p: 0.12 },
  street: { x: -20, y: -172, X: 30, Y: -206, h: 1.7, p: 0.05 },
  green: { x: -26, y: -118, X: -5, Y: -50, h: 1.7 },
  road: { x: 33, y: -72, X: 46, Y: 0, h: 14, p: -0.12 },
  poly: { x: -30, y: -95, X: -60, Y: -62, h: 5, p: 0.05 },
  arch: { x: -8, y: -88, X: 10, Y: -20, h: 3, p: 0.12 },
  mech: { x: -22, y: -84, X: 40, Y: -90, h: 1.7, p: 0.08 },
  boys: { x: 35, y: 215, X: 69, Y: 172, h: 9, p: 0.22 },
  canteen: { x: 2, y: -29, X: 14, Y: -14, h: 1.7 },
  air: { x: -90, y: -190, X: 15, Y: -20, h: 75, p: -0.42 },
  airNorth: { x: 150, y: 120, X: 20, Y: -30, h: 80, p: -0.4 },
};
const outGiven = args.includes('--out');
const out = path.resolve(option('--out', path.join(os.tmpdir(), 'pccoe-shots', String(process.pid)))); // without --out each run has its own folder
const more = option('--with', '').split(',').filter(Boolean);
const fast = args.includes('--fast') && args.splice(args.indexOf('--fast'), 1).length > 0;
const game = path.resolve(option('--game', path.join(ROOT, 'game')));
let views;
if (args.includes('--walls')) {
  const robot = fs.readFileSync(path.join(ROOT, 'tools/robot.js'), 'utf8').trim().replace(/;$/, '');
  views = [{ n: 'walls', js: 'return ' + robot, only: true }];
} else if (args.includes('--memory')) {
  const js = fs.readFileSync(path.join(ROOT, 'tools/memory.js'), 'utf8').trim().replace(/;$/, '');
  // slim.js and keep.js need some seconds
  views = [
    {
      n: 'memory',
      js:
        'const t=performance.now();await __g.slim?.ready;console.warn(`slim.js was ready after ${Math.round((performance.now()-t)/1000)} s`);await new Promise(r=>setTimeout(r,6000));return ' +
        js.slice(js.indexOf('(async')),
      only: true,
    },
  ];
} else if (args.includes('--list') || !args[0]) {
  for (const [name, v] of Object.entries(VIEWS)) console.log(name.padEnd(10), JSON.stringify(v));
  process.exit(0);
} else {
  views = JSON.parse(args[0]).map((v, i) => {
    if (typeof v !== 'string') return { n: 'view' + i, ...v };
    if (!VIEWS[v]) throw new Error(`No view "${v}". See: npm run shot -- --list`);
    return { n: v, ...VIEWS[v] };
  });
}

// Broken files cost no turn
const check = spawnSync(process.execPath, [path.join(import.meta.dirname, 'check.mjs'), '--fast', '--game', game], {
  encoding: 'utf8',
});
if (check.status) {
  console.log(
    check.stdout +
      check.stderr +
      'No pictures: the game cannot load. Mend this first. If another agent is just editing that file, wait a minute, or work in a copy of game/ with --game.',
  );
  process.exit(1);
}

// Only 3 runs draw at the same time. More of them make every run slower, and the whole computer with it.
// Each waiting run has a ticket, a file named <time>-<pid>. The oldest ticket gets the next free place. The long wall test has a place and a queue of its own.
const slots = path.join(os.tmpdir(), 'pccoe-shot-slots');
const memory = args.includes('--memory');
const lane = process.argv.includes('--walls') ? 'walls' : 'draw';
const queue = path.join(os.tmpdir(), 'pccoe-shot-queue', lane);
const waits = path.join(os.tmpdir(), 'pccoe-shot-queue', 'waits.txt'); // seconds waited, seconds drawn
fs.mkdirSync(slots, { recursive: true });
fs.mkdirSync(queue, { recursive: true });
const gone = (pid) => {
  try {
    process.kill(pid, 0);
    return false;
  } catch (e) {
    return e.code === 'ESRCH';
  }
};
// a run renews its place before each picture. After 5 minutes without that it hangs, and the next one takes the place
const isDead = (dir) => {
  try {
    if (!dir.endsWith('walls') && Date.now() - fs.statSync(dir).mtimeMs > 300000) return true;
    return gone(+fs.readFileSync(path.join(dir, 'pid'), 'utf8'));
  } catch {
    try {
      return Date.now() - fs.statSync(dir).mtimeMs > 5000;
    } catch {
      return false;
    }
  }
};
const tickets = () =>
  fs
    .readdirSync(queue)
    .sort()
    .filter((f) => {
      if (!gone(+f.split('-')[1])) return true;
      fs.rmSync(path.join(queue, f), { force: true });
      return false;
    });
const came = Date.now();
let ticket;
{
  let time = came;
  if (outGiven) {
    const same = tickets().filter((f) => {
      try {
        return fs.readFileSync(path.join(queue, f), 'utf8') === out;
      } catch {
        return false;
      }
    });
    if (same.length > 1) {
      time = +same[0].split('-')[0];
      for (const f of same.slice(0, -1)) fs.rmSync(path.join(queue, f), { force: true });
    }
  }
  ticket = `${time}-${process.pid}`;
  fs.writeFileSync(path.join(queue, ticket), out);
}
let slot;
process.on('exit', () => {
  fs.rmSync(path.join(queue, ticket), { force: true });
  try {
    if (slot && +fs.readFileSync(path.join(slot, 'pid'), 'utf8') === process.pid)
      fs.rmSync(slot, { recursive: true, force: true });
  } catch {}
});
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));
const log = () => {
  try {
    const l = fs
        .readFileSync(waits, 'utf8')
        .trim()
        .split('\n')
        .slice(-20)
        .map((q) => q.split(' ').map(Number)),
      mean = (k) => Math.round(l.reduce((n, q) => n + q[k], 0) / l.length);
    return `last ${l.length} runs: ${mean(0)} s wait, ${mean(1)} s drawing on average`;
  } catch {
    return 'no earlier runs';
  }
};
for (let told = false; !slot; ) {
  const l = tickets(),
    place = l.indexOf(ticket);
  if (place < 0) {
    console.log('This run was replaced by a newer one with the same --out folder.');
    process.exit(1);
  }
  if (place === 0)
    for (const k of lane === 'walls' ? ['walls'] : [0, 1, 2]) {
      const dir = path.join(slots, String(k));
      if (fs.existsSync(dir) && isDead(dir)) fs.rmSync(dir, { recursive: true, force: true });
      try {
        fs.mkdirSync(dir);
        slot = dir;
        fs.writeFileSync(path.join(dir, 'pid'), String(process.pid));
        break;
      } catch {}
    }
  if (slot) break;
  if (!told) console.log(`waiting: ${place} runs are before this one (${log()})`);
  told = true;
  await new Promise((r) => setTimeout(r, 500));
}
fs.rmSync(path.join(queue, ticket), { force: true });
const renew = () => {
  try {
    fs.utimesSync(slot, new Date(), new Date());
  } catch {}
};
const began = Date.now();
if (lane === 'draw') console.log(`waited ${Math.round((began - came) / 1000)} s (${log()})`);

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  json: 'application/json',
  css: 'text/css',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
};
let stop; // ends the loading at once
const stopped = new Promise((done) => (stop = done));
// The game prepares all shaders and pictures again after each of its 20 late parts, so that a player feels no stops. Once at the end is enough here.
// --fast leaves out the late parts that a picture of buildings and streets does not show. Only the copy that this browser gets is changed.
const KEEP = ['canteen', 'girlscanteen', 'parking.second', 'openpark', ...more];
const quick = (code) => {
  const change = (a, b) => {
    if (code.includes(a)) code = code.replace(a, () => b);
    else console.log(`shot.mjs: game.js has changed, "${a}" is not there. Loading takes longer`);
  };
  if (lane === 'walls') return code;
  change('groundLast();await warm();unstick(from)', 'groundLast();unstick(from)');
  if (fast) {
    change(
      'const hidden=[];for(const[m]of LATE)',
      `{const keep=${JSON.stringify(KEEP)};for(let i=LATE.length;i--;)if(!keep.includes(LATE[i][0]===parking.second?'parking.second':NAMES.get(LATE[i][0])))LATE.splice(i,1)}const hidden=[];for(const[m]of LATE)`,
    );
    change('for(const q of ROOMS)if(q.people?.length)try', 'for(const q of[])try');
  }
  return code;
};
const server = http.createServer((req, res) => {
  const file = path.join(game, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(file, (err, body) => {
    if (err && /\.js$/.test(file)) stop('there is no file ' + path.relative(game, file));
    if (!err && file === path.join(game, 'game.js')) body = quick(String(body));
    res.writeHead(err ? 404 : 200, { 'Content-Type': TYPES[file.split('.').pop()] || 'application/octet-stream' });
    res.end(body);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
  args: [
    ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--mute-audio',
  ],
});
const page = await browser.newPage(
  memory ? { viewport: { width: 1512, height: 860 }, deviceScaleFactor: 2 } : { viewport: { width: 1200, height: 700 } },
);
const seen = new Map();
const report = (text) => {
  text = text.replace(/\[\.WebGL-0x\w+\]/, '[WebGL]').slice(0, 700);
  if (!seen.has(text)) console.log(text);
  seen.set(text, (seen.get(text) || 0) + 1);
};
page.on('pageerror', (e) => {
  report('PAGE ERROR ' + (e.stack || e));
  if (e.name === 'SyntaxError' || /before initialization/.test(e.message) || /module/i.test(e.message)) stop(e.message);
});
page.on(
  'console',
  (m) => ['error', 'warning'].includes(m.type()) && !/ERR_FAILED|GPU stall/.test(m.text()) && report(m.type() + ' ' + m.text()),
);
await page.addInitScript(() => {
  try {
    localStorage.pccoeHow = 1;
  } catch {}
  // A shader change that looks for a marker which is not there does nothing, without an error. Say so. (Shaders for shadows have no light markers, so they do not count.)
  const replace = String.prototype.replace;
  String.prototype.replace = function (a, b) {
    if (
      typeof a === 'string' &&
      a.startsWith('#include <') &&
      !this.includes(a) &&
      this.includes('#include <lights_physical_pars_fragment>')
    )
      console.warn('SHADER MARKER NOT FOUND ' + a + ' for: ' + String(b).slice(0, 120));
    return replace.call(this, a, b);
  };
});
await page.route(
  (u) => u.hostname !== '127.0.0.1',
  (route) => {
    const url = route.request().url();
    const lib = url.includes('n8ao@')
      ? 'n8ao/dist/N8AO.js'
      : url.includes('three@0.180.0/')
        ? 'three/' + url.split('three@0.180.0/')[1]
        : null;
    return lib ? route.fulfill({ path: path.join(ROOT, 'node_modules', lib), contentType: 'text/javascript' }) : route.abort();
  },
);
const t0 = Date.now();
let t1 = t0; // when it was loaded
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const reason = await Promise.race([
  stopped,
  page
    .waitForFunction(() => window.__ready || /could not|Try again/.test(document.getElementById('play').textContent), null, {
      timeout: 90000,
      polling: 100,
    })
    .then(() => '')
    .catch(() => 'not ready after 90 s'),
]);
const ok = !reason && (await page.evaluate(() => !!window.__ready));
t1 = Date.now();
console.log(ok ? `loaded in ${Date.now() - t0} ms` : `THE GAME DID NOT LOAD ${reason}`);
if (ok) {
  await page.evaluate(() => {
    __g.stop();
    document.getElementById('play').click();
  });
  await page.addStyleTag({ content: 'body>*:not(canvas){visibility:hidden!important}canvas#c{visibility:visible!important}' });
  fs.mkdirSync(out, { recursive: true });
  const pictures = [];
  for (const v of views) {
    renew();
    const result = await page.evaluate(async (v) => {
      const G = __g;
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      G.setQ(v.q ?? 0);
      G.setTime(v.t ?? 0);
      const answer = v.js ? await eval('(async()=>{' + v.js + '})()') : undefined;
      if (v.only) return { answer };
      if (v.x !== undefined) {
        const h = v.h ?? 1.7;
        G.mode(h > 2 ? 'fly' : 'walk');
        Object.assign(G.me, { x: v.x, y: v.y, h, pitch: v.p || 0, yaw: Math.atan2(-(v.X - v.x), v.Y - v.y) });
      }
      // wait until the camera stands still and nothing new was made for 8 pictures, at most 1.3 s. Rain comes slowly
      const info = G.R.info,
        t0 = performance.now();
      for (let same = 0, k = 0, old = ''; performance.now() - t0 < 1300 && (k < 20 || same < 8 || v.t === 3 || v.js); k++) {
        await frame();
        const state = [
          info.programs.length,
          info.memory.geometries,
          info.memory.textures,
          ...G.cam.position.toArray().map((q) => q.toFixed(3)),
        ].join();
        same = state === old ? same + 1 : 0;
        old = state;
      }
      await frame();
      info.autoReset = false;
      info.reset();
      for (let k = 0; k < 12; k++) await frame();
      const { calls, triangles } = info.render;
      info.autoReset = true;
      return { calls: Math.round(calls / 12), triangles: Math.round(triangles / 12), answer };
    }, v);
    if (memory) {
      const d = JSON.parse(result.answer);
      for (const k in d)
        console.log(k.padEnd(9), Array.isArray(d[k]) ? d[k].join(k === 'biggest' ? '\n          ' : ', ') : JSON.stringify(d[k]));
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('HeapProfiler.collectGarbage');
      const heap = await cdp.send('Runtime.getHeapUsage');
      console.log(
        'heap     ',
        Math.round(heap.usedSize / 1e6),
        'MB, buffers',
        Math.round((heap.backingStorageSize || 0) / 1e6),
        'MB',
      );
      const all = await browser.newBrowserCDPSession();
      const { processInfo } = await all.send('SystemInfo.getProcessInfo');
      let sum = 0;
      for (const p of processInfo.filter((q) => /renderer|GPU|browser/i.test(q.type))) {
        // macOS: footprint also counts what the graphics card holds. Elsewhere ps shows only the normal memory
        const f = process.platform === 'darwin' ? spawnSync('footprint', [String(p.id)], { encoding: 'utf8' }).stdout : '';
        if (process.env.PARTS) console.log(f.split('\n').slice(0, 34).join('\n'));
        const m = /Footprint: ([\d.]+) (KB|MB|GB)/.exec(f || '');
        const mb = m
          ? m[1] * { KB: 0.001, MB: 1, GB: 1024 }[m[2]]
          : spawnSync('ps', ['-o', 'rss=', '-p', String(p.id)], { encoding: 'utf8' }).stdout / 1024;
        sum += mb;
        console.log('process  ', p.type, Math.round(mb), 'MB');
      }
      console.log('sum      ', Math.round(sum), 'MB');
      continue;
    }
    console.log(v.n, JSON.stringify(result));
    if (v.only) continue;
    const file = path.join(out, v.n + '.png');
    pictures.push([v.n, (await page.screenshot({ path: file })).toString('base64')]);
  }
  if (pictures.length > 1) {
    const sheet = await browser.newPage({ viewport: { width: 1600, height: 100 } });
    await sheet.setContent(
      `<body style="margin:0;display:grid;grid-template-columns:1fr 1fr">${pictures
        .map(
          ([n, b]) =>
            `<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,${b}"><b style="position:absolute;left:6px;top:4px;font:16px sans-serif;background:#fff;padding:2px 5px">${n}</b></div>`,
        )
        .join('')}`,
    );
    await sheet.screenshot({ path: path.join(out, 'sheet.jpg'), fullPage: true, quality: 85, type: 'jpeg' });
    console.log(path.join(out, 'sheet.jpg'));
  } else if (pictures.length) console.log(path.join(out, pictures[0][0] + '.png'));
}
for (const [text, n] of seen) if (n > 1) console.log(`${n} times: ${text.slice(0, 90)}`);
if (lane === 'draw') {
  fs.appendFileSync(waits, `${Math.round((began - came) / 1000)} ${Math.round((Date.now() - began) / 1000)}\n`);
  const sec = (a, b) => ((b - a) / 1000).toFixed(1);
  console.log(`${sec(began, Date.now())} s: Chrome ${sec(began, t0)}, loading ${sec(t0, t1)}, pictures ${sec(t1, Date.now())}`);
}
// Chrome sometimes never answers when it is told to close. Then the run kept its place for minutes. The end of this process stops Chrome too.
await Promise.race([browser.close().catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
process.exit(ok && ![...seen.keys()].some((t) => t.startsWith('PAGE ERROR')) ? 0 : 1);
