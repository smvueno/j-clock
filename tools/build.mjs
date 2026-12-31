// Builds the published site into dist/: the landing page at the root, the clock under app/.
// No dependencies. `node tools/build.mjs [outDir]`
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { workerSource } from './worker.mjs';

const root = join(import.meta.dirname, '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const hash = (c) => createHash('sha256').update(c).digest('hex').slice(0, 16);
const fill = (s, values) =>
  s.replace(/\{\{(\w+)\}\}/g, (all, k) => {
    if (!(k in values)) throw new Error('No value for ' + all);
    return values[k];
  });

/* words.txt to one object, and every language must have every word */
const words = () => {
  const lines = read('src/lang/words.txt').split('\n').filter((l) => l && l[0] !== '#').map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).split('|')]);
  for (const [k, v] of lines) if (v.length !== lines[0][1].length) throw new Error(`${k} has ${v.length} words, not ${lines[0][1].length}`);
  return JSON.stringify(Object.fromEntries(lines));
};

export function build(out = join(root, 'dist'), version = JSON.parse(read('package.json')).version, check = true) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'app'), { recursive: true });

  // The clock: one HTML file with everything inside.
  const digits = read('src/digits.json');
  const js = ['state', 'words', 'colours', 'zone', 'sound', 'alerts', 'face', 'booms', 'sky', 'share', 'stats', 'newyear', 'time', 'awake', 'update', 'settings', 'install', 'start'].map((n) => read(`src/js/${n}.js`)).join('');
  const page = read('src/index.html')
    .replace('/*CSS*/', () => '\n' + read('src/app.css'))
    .replace('/*JS*/', () => `\n'use strict';\n// Digit outlines, 1000 units tall. w = the one fixed width every digit of that font gets.\nconst FONTS=${digits};\n// Words, see src/lang/words.txt\nconst WORDS=${words()};\n${js}`);
  const assets = readdirSync(join(root, 'src/assets')).sort();
  const raw = new Map(assets.map((f) => [f, readFileSync(join(root, 'src/assets', f))]));
  const id = version + '-' + hash(page + [...raw].map(([f, c]) => f + hash(c)).join());
  const html = fill(page, { BUILD: id, VERSION: version });
  const files = [['index.html', html], ...raw];
  for (const [f, c] of files) writeFileSync(join(out, 'app', f), c);
  writeFileSync(join(out, 'app/sw.js'), workerSource(id, files.map(([f, c]) => [f, hash(c)])));

  // The landing page shows the real digits, so it borrows two fonts from the clock.
  const pick = JSON.parse(digits).filter((f) => f.id === 'clear' || f.id === 'digital');
  if (existsSync(join(root, 'site/index.html'))) {
    cpSync(join(root, 'site'), out, { recursive: true, filter: (f) => !f.endsWith('MAP.md') });
    writeFileSync(join(out, 'index.html'), read('site/index.html').replace('/*DIGITS*/', () => JSON.stringify(pick)).replaceAll('{{VERSION}}', version));
  }
  writeFileSync(join(out, '.nojekyll'), '');

  // Every local file a page points at must exist.
  if (check) for (const p of ['index.html', 'app/index.html', 'newyear/index.html'].filter((f) => existsSync(join(out, f)))) {
    for (const [, ref] of readFileSync(join(out, p), 'utf8').matchAll(/\b(?:src|href|poster)="(?!https?:|#|mailto:|data:|\$\{)([^"]+)"/g)) {
      const f = join(out, p, '..', ref.replace(/[?#].*/, ''));
      if (!existsSync(f)) throw new Error(`${p} points at a missing file: ${ref}`);
    }
  }
  return id;
}

if (process.argv[1] === import.meta.filename) console.log('built', build(process.argv[2]));
