// npm run live              Serves game/ on http://localhost:8000 and shows changes in the open page as soon as they are saved.
// npm run live -- 8001      another port
// npm run live -- --calm    for several people or agents at once: waits for 5 quiet seconds, and reloads at most every 45 seconds
//
// A change of .css files is shown without a reload. All other changes reload the page and go back to the same place, view and time of day.
// Files with an error are not served: the page keeps the last version that passed tools/check.mjs and shows what is wrong.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const GAME = path.resolve(import.meta.dirname, '../game');
const CHECK = path.join(import.meta.dirname, 'check.mjs');
const args = process.argv.slice(2);
const calm = args.includes('--calm');
const port = +(args.find((a) => /^\d+$/.test(a)) || 8000);
const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  json: 'application/json',
  css: 'text/css',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  mp3: 'audio/mpeg',
};

// Runs in the page. VERSION is the version of the files that the page was made from.
function client(version, calm) {
  const $ = (id) => document.getElementById(id);
  const wait = (ok, then) => {
    const timer = setInterval(() => {
      if (!ok()) return;
      clearInterval(timer);
      then();
    }, 100);
  };

  // go back to where the player was
  const saved = sessionStorage.live;
  sessionStorage.removeItem('live');
  if (saved) {
    const { mode, room, behind, time, ...at } = JSON.parse(saved);
    wait(
      () => window.__early && !$('play').disabled,
      () => {
        $('play').click();
        if (mode !== 'walk') $(mode).click();
        if (behind) $('view').click();
        if (!room) Object.assign(window.__early.me, at);
      },
    );
    wait(
      () => window.__ready,
      () => {
        const g = window.__g;
        const inside = room && g.ROOMS.find((r) => r.id === room);
        if (inside) {
          g.enter(inside);
          Object.assign(g.me, at);
        }
        // the button goes through the times of day one by one
        let left = 40;
        let last;
        const timer = setInterval(() => {
          const now = $('time').textContent;
          if (now === time || !left--) return clearInterval(timer);
          if (now !== last) $('time').click();
          last = now;
        }, 100);
      },
    );
  }

  const reload = () => {
    const g = window.__g;
    if (g && $('start').hidden) {
      const { x, y, h, yaw, pitch, mode } = g.me;
      const behind = $('view').getAttribute('aria-pressed') === 'true';
      sessionStorage.live = JSON.stringify({ x, y, h, yaw, pitch, mode, behind, room: g.room?.id, time: $('time').textContent });
    } else if (saved) sessionStorage.live = saved;
    location.reload();
  };

  const swapStyles = () => {
    for (const old of document.querySelectorAll('link[rel=stylesheet]')) {
      const url = new URL(old.href);
      if (url.origin !== location.origin) continue;
      url.searchParams.set('live', Date.now());
      const fresh = old.cloneNode();
      fresh.href = url.href;
      fresh.onload = () => old.remove();
      old.after(fresh);
    }
  };

  const showProblems = (list) => {
    $('live-problems')?.remove();
    if (!list.length) return;
    const box = document.createElement('pre');
    box.id = 'live-problems';
    box.style.cssText =
      'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;margin:0;padding:12px;max-height:40vh;overflow:auto;white-space:pre-wrap;border-radius:8px;background:#7f1d1d;color:#fff;font:13px/1.5 ui-monospace,monospace';
    box.textContent = 'This page shows the last version without errors.\n' + list.join('\n');
    document.body.append(box);
  };

  let waiting = false;
  new EventSource('/__live').onmessage = (e) => {
    const news = JSON.parse(e.data);
    showProblems(news.problems);
    if (news.version === version) return;
    if (news.onlyStyles && news.before === version) {
      version = news.version;
      return swapStyles();
    }
    if (waiting) return;
    waiting = true;
    // a page that is still loading is not reloaded, except when its start failed or hangs
    wait(
      () =>
        performance.now() > (calm ? 45000 : 0) &&
        (window.__ready || $('play').textContent === 'Try again' || performance.now() > 60000),
      reload,
    );
  };
}

// The files that the page gets, in memory. They change only when the files on the disk have no errors.
const read = () =>
  new Map(
    fs
      .readdirSync(GAME, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile() && !f.name.startsWith('.'))
      .map((f) => {
        const file = path.join(f.parentPath, f.name);
        return [path.relative(GAME, file).split(path.sep).join('/'), fs.readFileSync(file)];
      }),
  );
const check = () =>
  new Promise((done) =>
    execFile(process.execPath, [CHECK, '--fast'], (err, out, bad) =>
      done(
        err
          ? (out + bad)
              .trim()
              .split('\n')
              .filter((line) => !/^\d+ problems$/.test(line))
          : [],
      ),
    ),
  );

let files = read();
let problems = [];
let version = Date.now();
let news = { version, problems };
const pages = new Set();
const tell = (more) => {
  news = { version, problems, ...more };
  for (const page of pages) page.write(`data: ${JSON.stringify(news)}\n\n`);
};

let changed = 0;
let busy = false;
async function update() {
  if (busy) return;
  busy = true;
  let seen;
  do {
    seen = changed;
    try {
      const next = read();
      const found = await check();
      if (seen !== changed) continue; // saved again during the check
      const names = [...new Set([...files.keys(), ...next.keys()])].filter(
        (n) => !files.has(n) || !next.get(n)?.equals(files.get(n)),
      );
      const had = problems.length;
      problems = found;
      if (found.length) {
        console.log(found.join('\n'));
        tell();
      } else if (names.length) {
        const before = version;
        files = next;
        version = Date.now();
        console.log('changed: ' + names.join(', '));
        tell({ before, onlyStyles: names.every((n) => n.endsWith('.css')) });
      } else if (had) tell();
    } catch (e) {
      // a file went away while it was read: the change of the folder starts the next try
      console.log(e.message);
    }
  } while (seen !== changed);
  busy = false;
}

let timer;
fs.watch(GAME, { recursive: true }, () => {
  changed++;
  clearTimeout(timer);
  timer = setTimeout(update, calm ? 5000 : 150);
});

http
  .createServer((req, res) => {
    const send = (code, type, body) => {
      res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    };
    let url;
    try {
      url = decodeURIComponent(req.url.split('?')[0]).slice(1);
    } catch {
      return send(400, 'text/plain', '');
    }
    if (url === '__live') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
      res.write(`retry: 1000\ndata: ${JSON.stringify({ version, problems })}\n\n`);
      pages.add(res);
      return req.on('close', () => pages.delete(res));
    }
    const name = !url || url.endsWith('/') ? url + 'index.html' : url;
    let body = files.get(name);
    if (!body) return send(404, 'text/plain', 'not found');
    if (name === 'index.html')
      body = body.toString().replace('</body>', () => `<script>(${client})(${version}, ${calm})</script></body>`);
    send(200, TYPES[name.split('.').pop()] || 'application/octet-stream', body);
  })
  .on('error', (e) => {
    console.log(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Try: npm run live -- ${port + 1}` : e.message);
    process.exit(1);
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`http://localhost:${port}`);
    update(); // says at once when a file has an error
  });
