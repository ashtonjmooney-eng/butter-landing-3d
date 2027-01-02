#!/usr/bin/env node
// npm run versions: packs the older versions named in src/versions/list.json into src/versions/archive.b64.
// To keep the version that is online now: add a line with its commit to list.json, run this, then build.
// Versions share most of their lines, so every line is stored once. Photos, voices and three.js are taken from the
// current build when they are the same there. build.mjs checks that nothing they need has gone.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  DIR = join(ROOT, 'src/versions'),
  BIG = /[A-Za-z0-9+/=]{1500,}/g,
  list = JSON.parse(readFileSync(join(DIR, 'list.json'), 'utf8')),
  now = readFileSync(join(ROOT, 'dist/butter_landing_3d_v2.html'), 'utf8'),
  three = readFileSync(join(ROOT, 'vendor/three.r160.min.js'), 'utf8'),
  here = new Set(now.match(BIG)),
  pool = [],
  at = new Map(),
  own = [],
  refs = new Set();
const key = s => s.length + s.slice(0, 24) + s.slice(-24);
const out = list.map(v => {
  let h = execFileSync('git', ['show', v.commit + ':dist/butter_landing_3d_v2.html'], { cwd: ROOT, maxBuffer: 1e9 }).toString();
  if (!h.includes(three)) throw new Error(v.id + ' uses another three.js');
  h = h.replace(/(<script id="verZ"[^>]*>)[^<]*/, '$1'); // versions from 3.0 on carry an archive themselves
  h = h.replace(three, () => '\u0001T\u0002').replace(BIG, s => {
    if (here.has(s)) return refs.add(key(s)), '\u0001' + key(s) + '\u0002';
    let i = own.indexOf(s);
    if (i < 0) i = own.push(s) - 1;
    return '\u0001#' + i + '\u0002';
  });
  const L = h.split('\n'),
    r = [];
  for (let i = 0; i < L.length; ) {
    // the longest run of lines that the pool already has
    let best = -1,
      n = 0;
    for (const p of at.get(L[i]) || []) {
      let k = 0;
      while (i + k < L.length && pool[p + k] === L[i + k]) k++;
      if (k > n) (best = p), (n = k);
    }
    if (n < 1) {
      best = pool.length;
      n = 1;
      pool.push(L[i]);
      at.set(L[i], (at.get(L[i]) || []).concat(best).slice(-60));
    }
    const q = r[r.length - 1];
    if (q && q[0] + q[1] == best) q[1] += n;
    else r.push([best, n]);
    i += n;
  }
  return r.flat();
});
const z = gzipSync(JSON.stringify({ pool: pool.join('\n'), own, v: out }), { level: 9 });
writeFileSync(join(DIR, 'archive.b64'), z.toString('base64'));
writeFileSync(join(DIR, 'needs.json'), JSON.stringify([...refs]));
console.log(`packed ${list.length} versions: ${pool.length} lines, ${own.length} own files, ${(z.length * 1.334 / 1e6).toFixed(2)} MB in the game`);
