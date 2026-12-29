#!/usr/bin/env node
// Joins src/ into one self-contained HTML file. No dependencies.
//   node build.mjs            build dist/butter_landing_3d_v2.html
//   node build.mjs --watch    rebuild whenever something in src/ changes
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, watch } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist', 'butter_landing_3d_v2.html');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const b64 = p => readFileSync(join(ROOT, p)).toString('base64');
const walk = d => readdirSync(join(ROOT, d)).flatMap(f => (statSync(join(ROOT, d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
// The number at the front of each file name is the load order. All files share ONE script scope, so order matters.
const ordered = (dir, ext) => {
  const files = walk(dir).filter(f => f.endsWith(ext));
  const num = f => {
    const m = basename(f).match(/^(\d+)-/);
    if (!m) throw new Error(`${f}: the file name needs a number prefix, such as 45-name${ext}`);
    return +m[1];
  };
  const seen = new Map();
  for (const f of files) {
    if (seen.has(num(f))) throw new Error(`${f} and ${seen.get(num(f))} have the same number`);
    seen.set(num(f), f);
  }
  return files.sort((a, b) => num(a) - num(b));
};

export function build() {
  // name the file and line when a source file does not parse, then check the joined script for clashes
  const files = ordered('src/js', '.js');
  const parts = files.map(f => {
    const code = read(f);
    new vm.Script(code, { filename: f });
    return code;
  });
  const js = parts.map(p => (p.endsWith('\n') ? p : p + '\n')).join('');
  new vm.Script(js, { filename: 'joined.js' });
  if (/<\/script/i.test(js)) throw new Error('src/js must not contain a closing script tag');
  const css = ordered('src/styles', '.css').map(read).join('');
  const voices = {};
  for (const f of walk('src/assets/voices').filter(f => /\.(mp3|flac)$/.test(f)).sort()) {
    const [voice, clip] = f.split(/[\\/]/).slice(-2);
    (voices[voice] ??= {})[clip.replace(/\.\w+$/, '').replaceAll('_', ' ')] = b64(f);
  }
  // older versions of the game (tools/versions.mjs). They borrow photos and voices from this build
  const list = JSON.parse(read('src/versions/list.json')).map(({ id, date, name, text }) => ({ id, date, name, text }));
  const html = read('src/index.html')
    .replace('/*{{css}}*/', () => css)
    .replace('/*{{three}}*/', () => read('vendor/three.r160.min.js'))
    .replace('/*{{voices}}*/', () => 'window.VOICE_CLIPS=' + JSON.stringify(voices) + ';window.VERSIONS=' + JSON.stringify(list))
    .replace('/*{{archive}}*/', () => read('src/versions/archive.b64'))
    .replace('/*{{js}}*/', () => js)
    .replace(/\{\{img:([^}]+)\}\}/g, (_, p) => 'data:image/jpeg;base64,' + b64('src/assets/' + p));
  if (/\/\*\{\{|\{\{img:/.test(html)) throw new Error('a placeholder in src/index.html was not filled');
  const has = new Set((html.match(/[A-Za-z0-9+/=]{1500,}/g) || []).map(s => s.length + s.slice(0, 24) + s.slice(-24)));
  if (JSON.parse(read('src/versions/needs.json')).some(k => !has.has(k))) throw new Error('a photo or voice that an older version needs has changed: run npm run versions, then build again');
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, html);
  console.log(`built dist/${basename(OUT)}  ${(html.length / 1e6).toFixed(2)} MB from ${files.length} scripts`);
}

const run = () => {
  try {
    build();
    return true;
  } catch (e) {
    console.error('BUILD FAILED\n' + (e.stack || e).split('\n').slice(0, 6).join('\n'));
    return false;
  }
};
const ok = run();
if (process.argv.includes('--watch')) {
  let t;
  watch(join(ROOT, 'src'), { recursive: true }, () => {
    clearTimeout(t);
    t = setTimeout(run, 150);
  });
  console.log('watching src/ …');
} else if (!ok) process.exit(1);
