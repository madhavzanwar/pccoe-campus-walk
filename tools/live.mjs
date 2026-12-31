// npm run live [port]   Serves game/ and reloads the open page when files change. The reload goes back to the same place in the game.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const GAME = path.resolve(import.meta.dirname, '../game');
const port = +(process.argv[2] || 8000);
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

// time of the newest file
function newest(dir = GAME) {
  let time = 0;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    time = Math.max(time, f.isDirectory() ? newest(p) : fs.statSync(p).mtimeMs);
  }
  return time;
}

// Reloads once the files were quiet for 5 seconds, and at most every 45 seconds, so that several people can save at the same time.
const CLIENT = `<script type="module">
let v = null;
setInterval(async () => {
  try {
    const t = +(await (await fetch('/__newest', { cache: 'no-store' })).text());
    if (v === null) v = t;
    if (t === v || Date.now() - t < 5000 || performance.now() < 45000) return;
    const g = window.__g;
    if (g && document.getElementById('start').hidden) {
      const { x, y, h, yaw, pitch, mode } = g.me;
      sessionStorage.live = JSON.stringify({ x, y, h, yaw, pitch, mode });
    }
    location.reload();
  } catch {}
}, 2000);
if (sessionStorage.live) {
  const { mode, ...at } = JSON.parse(sessionStorage.live);
  sessionStorage.removeItem('live');
  const wait = setInterval(() => {
    if (!window.__ready) return;
    clearInterval(wait);
    document.getElementById('play').click();
    __g.mode(mode);
    Object.assign(__g.me, at);
  }, 200);
}
</script></body>`;

http
  .createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const send = (code, type, body) => {
      res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    };
    if (url === '/__newest') return send(200, 'text/plain', String(newest()));
    const file = path.join(GAME, url.endsWith('/') ? url + 'index.html' : url);
    if (!file.startsWith(GAME)) return send(403, 'text/plain', '');
    fs.readFile(file, (err, body) => {
      if (err) return send(404, 'text/plain', 'not found');
      if (file.endsWith('index.html')) body = body.toString().replace('</body>', CLIENT);
      send(200, TYPES[file.split('.').pop()] || 'application/octet-stream', body);
    });
  })
  .listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
