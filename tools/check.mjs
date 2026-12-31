// npm run check   Finds broken files in about a second, without a browser:
// syntax, imports of names that do not exist, and the two copies of the ground height in game/land.js.
//   --game <folder>  another copy of game/      --fast  not the ground height and the preload list (shot.mjs does this before each run)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse } from 'acorn';

const args = process.argv.slice(2);
const GAME = path.resolve(args.includes('--game') ? args[args.indexOf('--game') + 1] : path.join(import.meta.dirname, '../game'));
const problems = [];
const files = fs.readdirSync(GAME, { recursive: true }).filter((f) => f.endsWith('.js'));
const trees = new Map();
for (const f of files) {
  try {
    trees.set(
      f,
      parse(fs.readFileSync(path.join(GAME, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true }),
    );
  } catch (e) {
    problems.push(`${f}:${e.loc?.line}: ${e.message}`);
  }
}

const names = (p) =>
  !p
    ? []
    : p.type === 'Identifier'
      ? [p.name]
      : p.type === 'ObjectPattern'
        ? p.properties.flatMap((q) => names(q.value || q.argument))
        : p.type === 'ArrayPattern'
          ? p.elements.flatMap(names)
          : p.type === 'AssignmentPattern'
            ? names(p.left)
            : [];
const exportsOf = (tree) => {
  const set = new Set();
  let all = false;
  for (const n of tree.body) {
    if (n.type === 'ExportDefaultDeclaration') set.add('default');
    else if (n.type === 'ExportAllDeclaration') all = true;
    else if (n.type === 'ExportNamedDeclaration') {
      for (const s of n.specifiers) set.add(s.exported.name);
      for (const d of n.declaration?.declarations || []) for (const x of names(d.id)) set.add(x);
      if (n.declaration?.id) set.add(n.declaration.id.name);
    }
  }
  return all ? null : set;
};
const known = new Map([...trees].map(([f, t]) => [f, exportsOf(t)]));
for (const [f, tree] of trees) {
  for (const n of tree.body) {
    if (!n.source || !n.source.value.startsWith('.')) continue;
    const target = path.normalize(path.join(path.dirname(f), n.source.value.split('?')[0]));
    const at = `${f}:${n.loc.start.line}`;
    if (!fs.existsSync(path.join(GAME, target))) {
      problems.push(`${at}: there is no file ${target}`);
      continue;
    }
    const has = known.get(target);
    if (!has) continue;
    for (const s of n.specifiers || []) {
      const name =
        s.type === 'ImportDefaultSpecifier'
          ? 'default'
          : s.type === 'ImportSpecifier'
            ? s.imported.name
            : s.type === 'ExportSpecifier'
              ? s.local.name
              : null;
      if (name && !has.has(name)) problems.push(`${at}: ${target} does not export "${name}"`);
    }
  }
}

// land.js has the ground height twice, in JavaScript and for the graphics card. Both must give the same numbers.
if (!args.includes('--fast')) {
  try {
    const { rise, GLSL } = await import(path.join(GAME, 'land.js'));
    const js = GLSL.replace(/const float LH\[\d+\]=float\[\d+\]\((.*?)\);/, 'const LH=[$1];')
      .replace(/vec3 wp/g, 'wp')
      .replace(/float (\w+)\(([^)]*)\)\{/g, (_, name, args) => `function ${name}(${args.replace(/float /g, '')}){`)
      .replace(/\b(float|int) /g, 'let ')
      .replace(/(\d)\.(?!\d)/g, '$1.0')
      .replace(/\bint\(/g, 'Math.trunc(')
      .replace(/\b(max|min|abs)\(/g, 'Math.$1(');
    const card = new Function(
      `const smoothstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fract=(x)=>x-Math.floor(x);${js};return landRise`,
    )();
    let worst = 0;
    let where;
    for (let x = -120; x <= 116; x += 1.3)
      for (let y = -145; y <= 208; y += 1.3) {
        const d = Math.abs(rise(x, y) - card({ x, y: 0, z: -y }));
        if (!(d <= worst)) [worst, where] = [d, [x.toFixed(1), y.toFixed(1)]];
      }
    for (const [x, y] of [
      [-700, 40],
      [-528, 624],
      [0, 700],
      [300, -300],
      [600, 600],
      [1200, 0],
      [-300, 250],
      [170, 30],
    ]) {
      const d = Math.abs(rise(x, y) - card({ x, y: 0, z: -y }));
      if (!(d <= worst)) [worst, where] = [d, [x, y]];
    }
    if (!(worst < 0.001))
      problems.push(`land.js: rise() and landRise() differ by ${worst.toFixed(3)} m at ${where}. Change both in the same way`);
  } catch (e) {
    problems.push('land.js: could not compare rise() with landRise(): ' + e.message);
  }
}

// Files that import each other can stop the game although each one is right. So load them once, as the browser does.
if (!problems.length) {
  const r = spawnSync(process.execPath, [path.join(import.meta.dirname, 'build_check.mjs'), '--load', '--game', GAME], {
    encoding: 'utf8',
  });
  if (r.status) problems.push((r.stdout + r.stderr).trim().split('\n')[0]);
}

for (const p of problems) console.log(p);
// only a warning: files come and go while several agents work. "npm test" counts it as an error
if (!problems.length && !args.includes('--fast') && !args.includes('--game')) {
  const lines = spawnSync(process.execPath, [path.join(import.meta.dirname, 'preload.mjs'), '--check'], {
    encoding: 'utf8',
  }).stdout.trim();
  if (lines) console.log('warning: ' + lines.replaceAll('\n', '\nwarning: '));
}
console.log(problems.length ? `${problems.length} problems` : `ok, ${files.length} files`);
process.exitCode = problems.length ? 1 : 0;
