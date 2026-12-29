// Checks the installed Mac app: it updates itself, waits during a flight, and survives broken or missing source files.
// It uses a throwaway copy of the project and its own settings folder, so your project and settings are not touched.
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = '/Applications/Butter Landing 3D.app/Contents/MacOS/Butter Landing 3D';
const TMP = mkdtempSync(join(tmpdir(), 'butter-app-')),
  COPY = join(TMP, 'project');
for (const f of ['src', 'vendor', 'build.mjs']) cpSync(join(ROOT, f), join(COPY, f), { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let failed = 0,
  proc,
  log = '';
const check = (ok, text) => {
  console.log((ok ? '  ok    ' : '  FAIL  ') + text);
  if (!ok) failed++;
};
// start the app and return a function that runs JavaScript in the game page
async function start(port) {
  log = '';
  proc = spawn(APP, ['--quiet', `--project=${COPY}`, `--user-data-dir=${join(TMP, 'data')}`, `--remote-debugging-port=${port}`]);
  proc.stdout.on('data', d => (log += d));
  proc.stderr.on('data', () => {});
  const me = proc;
  me.on('exit', (code, sig) => {
    if (me.quitting) return;
    console.log(`  FAIL  the app closed by itself (${sig || code})`);
    process.exit(1);
  });
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    await sleep(250);
    const l = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => []);
    const p = l.find(p => p.type == 'page' && p.url.startsWith('butter:'));
    if (p) ws = new WebSocket(p.webSocketDebuggerUrl);
  }
  if (!ws) throw new Error('the app window did not open');
  await new Promise(r => (ws.onopen = r));
  let n = 0;
  const wait = new Map();
  ws.onmessage = m => {
    m = JSON.parse(m.data);
    wait.get(m.id)?.(m.result?.result?.value);
  };
  return js =>
    new Promise(r => {
      wait.set(++n, r);
      ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: js, returnByValue: true, awaitPromise: true } }));
      setTimeout(r, 5000);
    });
}
const until = async (f, s = 15) => {
  for (let i = 0; i < s * 4; i++) {
    if (await f()) return true;
    await sleep(250);
  }
  return false;
};
const quit = () => new Promise(r => ((proc.quitting = true), proc.on('exit', r), proc.kill()));
const HTML = join(COPY, 'src', 'index.html'),
  UTIL = join(COPY, 'src', 'js', 'core', '00-util.js');
const html0 = readFileSync(HTML, 'utf8'),
  util0 = readFileSync(UTIL, 'utf8');
const label = t => writeFileSync(HTML, html0.replace('<body ', `<body data-test="${t}" `));
process.on('exit', () => rmSync(TMP, { recursive: true, force: true }));
setTimeout(() => {
  console.log('  FAIL  took longer than 100 s');
  proc.quitting = true;
  proc.kill('SIGKILL');
  process.exit(1);
}, 100000).unref();
try {
  let ev = await start(9341);
  const shows = t => async () => (await ev('document.body.dataset.test')) === t;
  check(await until(async () => (await ev("mode + document.getElementById('load').className")) == 'title'), 'the menu opens');
  await ev("localStorage.setItem('test', 'kept')");

  label('one');
  check(await until(shows('one')), 'a change in src/ shows up by itself');
  check((await ev("localStorage.getItem('test')")) == 'kept', 'settings are kept after an update');

  writeFileSync(UTIL, util0 + '\nconst = 1;\n');
  check(await until(() => log.includes('update failed: src/js/core/00-util.js')), 'a syntax error is reported with its file');
  check(await shows('one')(), 'and the last good version stays');

  writeFileSync(UTIL, util0 + '\nnoSuchThing();\n');
  check(await until(() => log.includes('does not start')), 'a version that cannot start is refused');
  check((await until(shows('one'))) && (await ev('mode')) == 'title', 'and the last good version comes back');

  writeFileSync(UTIL, util0);
  await sleep(4000);
  await ev('fly()');
  check(await until(async () => (await ev('mode')) == 'fly'), 'a flight starts');
  label('two');
  check(await until(() => log.includes('update ready')), 'a change during a flight is noticed');
  await sleep(3000);
  check((await ev('mode')) == 'fly' && (await shows('one')()), 'and does not interrupt the flight');
  await ev('toTitle()');
  check(await until(shows('two')), 'it loads when you go back to the menu');
  // the app saves a version once it has started, a moment after its page appears
  await until(async () => (await ev("mode + document.getElementById('load').className")) == 'title');
  await sleep(1500);
  await quit();

  renameSync(COPY, COPY + '-moved');
  ev = await start(9342);
  check(await until(shows('two')), 'without the project folder, the newest saved version still plays');
  check(await until(() => log.includes('project folder not found')), 'and the app says so');
  await quit();
} catch (e) {
  check(false, 'threw: ' + e);
  await quit();
}
process.exitCode = failed ? 1 : 0;
