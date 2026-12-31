// Keeps the list of modules in game/index.html complete, so that the browser asks for all of them at once.
// node tools/preload.mjs          adds the modules that the start page loads but the list does not name, removes files that are gone
// node tools/preload.mjs --check  only says what is missing, exit code 1
import fs from 'node:fs';
import path from 'node:path';

const GAME = path.resolve(import.meta.dirname, '../game'),
  page = path.join(GAME, 'index.html'),
  html = fs.readFileSync(page, 'utf8'),
  list = /for\(const u of `([^`]*)`/.exec(html)[1].split(' '),
  starts = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]),
  found = new Set(),
  walk = (file) => {
    if (found.has(file)) return;
    found.add(file);
    const code = fs.readFileSync(path.join(GAME, file), 'utf8');
    for (const m of code.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w$*\s{},]*?\s*from\s*)?['"](\.[^'"]+)['"]/g))
      walk(path.posix.join(path.posix.dirname(file), m[1]));
  };
starts.forEach(walk);
const missing = [...found].filter((f) => !list.includes(f) && f !== 'game.js'),
  gone = list.filter((f) => !/^(3\/|https:)/.test(f) && !fs.existsSync(path.join(GAME, f)));
if (process.argv.includes('--check')) {
  if (missing.length) console.log('not in the preload list of game/index.html: ' + missing.join(' '));
  if (gone.length) console.log('in the preload list, but no such file: ' + gone.join(' '));
  if (missing.length || gone.length) console.log('run: node tools/preload.mjs');
  process.exit(missing.length || gone.length ? 1 : 0);
}
fs.writeFileSync(page, html.replace(list.join(' '), [...list.filter((f) => !gone.includes(f)), ...missing].join(' ')));
console.log(`added ${missing.length}, removed ${gone.length}`);
