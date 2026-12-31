// Find your way in the code without reading whole files.
//   npm run map                      all files: size, what they are for, what they export
//   npm run map -- floor             outline of one file: every top-level name, its lines, and which files use it
//   npm run map -- floor buildFloor  only that piece of code, laid out for reading
//   npm run map -- --find rise       where a name is defined and used
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'acorn';
import prettier from 'prettier';

const GAME = path.resolve(import.meta.dirname, '../game');
const files = fs.readdirSync(GAME, { recursive: true }).filter((f) => f.endsWith('.js')).sort();
const read = (f) => fs.readFileSync(path.join(GAME, f), 'utf8');
const args = process.argv.slice(2);
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const names = (p) =>
  !p ? [] : p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap((q) => names(q.value || q.argument)) : p.type === 'ArrayPattern' ? p.elements.flatMap(names) : p.type === 'AssignmentPattern' ? names(p.left) : [];

// top-level pieces: {name, exported, kind, start, end, from, to, note}
function pieces(src) {
  const notes = new Map();
  const tree = parse(src, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    locations: true,
    onComment: (block, text, a, b, from, to) => notes.set(to.line, text.trim()),
  });
  const list = [];
  for (const node of tree.body) {
    const exported = node.type.startsWith('Export');
    const d = exported && node.declaration ? node.declaration : node;
    const base = { exported, start: node.start, end: node.end, from: node.loc.start.line, to: node.loc.end.line, note: notes.get(node.loc.start.line - 1) || '' };
    if (d.type === 'VariableDeclaration')
      for (const v of d.declarations) {
        const kind = /Function/.test(v.init?.type) ? 'function' : 'value';
        const own = d.declarations.length > 1 ? { start: v.start, end: v.end, from: v.loc.start.line, to: v.loc.end.line } : {};
        for (const name of names(v.id)) list.push({ ...base, ...own, name, kind });
      }
    else if (d.id) list.push({ ...base, name: d.id.name, kind: d.type === 'ClassDeclaration' ? 'class' : 'function' });
    else if (node.type === 'ExportDefaultDeclaration') list.push({ ...base, name: 'default', kind: 'value' });
  }
  return list;
}
const importsOf = (src) => [...src.matchAll(/import\s*(?:([\w$]+)\s*,?\s*)?(?:\*\s*as\s*([\w$]+)|\{([^}]*)\})?\s*(?:from\s*)?'(\.[^']+)'/g)].map((m) => ({ all: !!m[2], names: (m[3] || '').split(',').map((s) => s.trim().split(/\s+as\s+/)[0]), def: !!m[1], file: m[4] }));
const pick = (word) => {
  const w = word.replace(/^game\//, '').replace(/\.js$/, '');
  const hit = files.find((f) => f === w + '.js') || files.filter((f) => path.basename(f) === w + '.js')[0];
  if (!hit) {
    console.log(`No file "${word}". Similar: ${files.filter((f) => f.includes(w)).join(', ') || 'none'}`);
    process.exit(1);
  }
  return hit;
};

if (args[0] === '--find') {
  const word = new RegExp(`(?<![\\w$.])${args[1].replace(/\$/g, '\\$')}(?![\\w$])`);
  for (const f of files) {
    const src = read(f);
    for (const p of pieces(src).filter((q) => q.name === args[1])) console.log(`DEFINED ${f}:${p.from}-${p.to}`);
    const lines = src.split('\n').flatMap((l, i) => (word.test(l) ? [[i + 1, l]] : []));
    for (const [n, l] of lines.slice(0, 6)) {
      const at = l.search(word);
      console.log(`  ${f}:${n}: ${at > 60 ? '…' : ''}${l.slice(Math.max(0, at - 60), at + 80).trim()}`);
    }
    if (lines.length > 6) console.log(`  ${f}: ${lines.length - 6} more lines`);
  }
} else if (!args[0]) {
  for (const f of files) {
    const src = read(f);
    const head = src.match(/^(?:import[^\n]*\n)*\/\/ ?([^\n]*)/)?.[1] || '';
    const out = pieces(src).filter((p) => p.exported).map((p) => p.name);
    console.log(`${f.padEnd(28)} ${String(Math.round(src.length / 1000)).padStart(3)}k  ${cut(head, 90)}${out.length ? `  [${cut(out.join(' '), 90)}]` : ''}`);
  }
} else {
  const f = pick(args[0]);
  const src = read(f);
  const list = pieces(src);
  if (args[1]) {
    const found = list.filter((p) => p.name === args[1]);
    if (!found.length) {
      console.log(`${f} has no top-level "${args[1]}". It has: ${list.map((p) => p.name).join(' ')}`);
      process.exit(1);
    }
    for (const p of found) {
      let code = src.slice(p.start, p.end);
      const whole = /^(export|const|let|var|function|async|class)\b/.test(code);
      try {
        code = await prettier.format(whole ? code : 'const ' + code, { parser: 'babel', printWidth: 130, singleQuote: true });
      } catch {}
      console.log(`// game/${f}:${p.from}-${p.to}${p.note ? '\n// ' + p.note : ''}\n${code}`);
    }
  } else {
    const users = new Map();
    for (const g of files) {
      if (g === f) continue;
      for (const i of importsOf(read(g))) {
        if (path.normalize(path.join(path.dirname(g), i.file.split('?')[0])) !== f) continue;
        for (const n of i.all ? ['*'] : [...i.names, i.def ? 'default' : ''].filter(Boolean)) users.set(n, [...(users.get(n) || []), g]);
      }
    }
    console.log(`game/${f}, ${src.split('\n').length} lines, ${src.length} bytes${users.get('*') ? `, imported whole by ${users.get('*').join(' ')}` : ''}`);
    let last = '';
    for (const p of list) {
      const by = users.get(p.name);
      if (p.note === last) p.note = '';
      else last = p.note;
      console.log(`${`${p.from}-${p.to}`.padStart(9)}  ${p.exported ? 'export ' : ''}${p.kind === 'value' ? '' : p.kind + ' '}${p.name}${p.note ? '  // ' + cut(p.note, 100) : ''}${by ? `  <- ${by.join(' ')}` : ''}`);
    }
  }
}
