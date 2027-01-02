// npm test             check, and all tests that need no browser, at the same time. One line for each, and the output of those that fail.
// npm test -- money    only tests with this word in the name
// Tests of the walls need Chrome: npm run walls
import { spawn } from 'node:child_process';
import path from 'node:path';

const TESTS = [
  ['check'],
  ['preload', '--check'],
  ['build_check'],
  ['quiz_test'],
  ['frames_test'],
  ['collision_test'],
  ['jump_test'],
  ['penalty_test'],
  ['perf_test'],
  ['money_test'],
  ['balance'],
  ['carrom_test', '20'],
  ['badminton_net_test'],
];
const word = process.argv[2] || '';
const run = ([name, ...args]) =>
  new Promise((done) => {
    const t0 = Date.now();
    let text = '';
    const p = spawn(process.execPath, [path.join(import.meta.dirname, name + '.mjs'), ...args], {
      cwd: path.resolve(import.meta.dirname, '..'),
    });
    for (const s of [p.stdout, p.stderr]) s.on('data', (d) => (text += d));
    p.on('close', (code) => {
      console.log(`${code ? 'FAILED' : 'ok    '} ${name}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      if (code) console.log(text.split('\n').slice(-25).join('\n'));
      done(code);
    });
  });
const codes = await Promise.all(TESTS.filter(([n]) => n.includes(word)).map(run));
process.exitCode = codes.some(Boolean) ? 1 : 0;
