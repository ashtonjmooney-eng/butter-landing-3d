// The Mac app: a window with its own Chromium engine that shows the game and keeps it up to date.
//
// Every 1.5 s it looks at the project's source files. When they have changed and settled, it runs build.mjs and loads the
// new game. It never interrupts a flight: the new version waits until you are back at the menu (Cmd+R loads it at once).
// A version that does not build or does not start is not used; the last good one stays.
// If the project folder is missing, the app plays the last good version it saved.
import { app, BrowserWindow, Menu, protocol, screen, session, shell } from 'electron';
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const NAME = 'Butter Landing 3D';
const PAGE = 'butter://game/';
// written by tools/mac-app.mjs; --project=/some/folder uses another copy of the project (for tests)
const PROJECT = app.commandLine.getSwitchValue('project') || JSON.parse(readFileSync(join(HERE, 'config.json'), 'utf8')).project;
// for tests: no window on screen and no Dock icon
const QUIET = app.commandLine.hasSwitch('quiet');
const GOOD = join(app.getPath('userData'), 'last-good.html');
const BOUNDS = join(app.getPath('userData'), 'window.json');

let win = null,
  shown = null, // the game now in the window
  good = null, // the newest game that is known to start
  started = false, // did the game in the window start?
  seen = null, // file signature at the last look
  done = null, // file signature of the last build
  working = false;

const read = f => {
  try {
    return readFileSync(f, 'utf8');
  } catch {
    return null;
  }
};
const save = (f, text) => {
  try {
    writeFileSync(f + '.tmp', text);
    renameSync(f + '.tmp', f);
  } catch (e) {
    console.error('could not save ' + f, e);
  }
};
const note = t => {
  if (t) console.log(t);
  if (win && !win.isDestroyed()) win.setTitle(t ? `${NAME} — ${t}` : NAME);
};

// ---- the project
// names, times and sizes of everything the build reads. Empty when the project is not there
function signature() {
  let s = '';
  const add = p => {
    const st = statSync(p);
    if (st.isDirectory()) for (const f of readdirSync(p).sort()) f == '.DS_Store' || add(join(p, f));
    else s += p + st.mtimeMs + '/' + st.size + '\n';
  };
  try {
    for (const p of ['build.mjs', 'src', 'vendor']) add(join(PROJECT, p));
    return s;
  } catch {
    return ''; // also when a file vanishes while we look: the next look will settle it
  }
}
// runs the project's own build.mjs with the Node inside this app, so no separate Node is needed
const build = () =>
  new Promise(res =>
    execFile(
      process.execPath,
      [join(PROJECT, 'build.mjs')],
      { cwd: PROJECT, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 60000 },
      (err, out, errText) => {
        if (err) return res({ error: (errText.split('\n').find(l => l && l != 'BUILD FAILED') || String(err)).slice(0, 160) });
        const dist = join(PROJECT, 'dist');
        const f = readdirSync(dist)
          .filter(f => f.endsWith('.html'))
          .map(f => join(dist, f))
          .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
        const html = f && read(f);
        res(html && html.trimEnd().endsWith('</html>') ? { html } : { error: 'the build made no game file' });
      }
    )
  );

// ---- the window
const ask = js => win.webContents.executeJavaScript(js).catch(() => undefined);
// anything a reload would spoil: a flight, a replay, loading, open settings, typing a map name
const busy = async () =>
  started &&
  (await ask(`(() => {
    const on = i => document.getElementById(i).classList.contains('on');
    return mode != 'title' || on('load') || on('settings') || !!document.querySelector('input.ed');
  })()`)) === true;
async function load(html) {
  shown = html;
  await win.loadURL(PAGE).catch(() => {});
  // the game takes its loading screen away on its last line, so this also catches a script that stopped half way
  return (started = (await ask(`!document.getElementById('load').classList.contains('on')`)) === true);
}
async function show(html) {
  if (await load(html)) {
    good = html;
    save(GOOD, html);
    return true;
  }
  if (good && good !== html) await load(good);
  return false;
}
async function check(force) {
  if (working || !win) return;
  const s = signature();
  if (!force) {
    if (s === done) return;
    if (s !== seen) return void (seen = s); // files are still being written
    if (shown && (await busy())) return note('update ready, it loads when you go back to the menu');
  }
  working = true;
  try {
    const r = s ? await build() : { error: 'project folder not found, playing the saved version' };
    if (!win) return;
    if (r.html && r.html !== shown && !force && shown && (await busy())) return; // a flight began during the build: try again later
    done = seen = s;
    let msg = r.error ? (s ? 'update failed: ' : '') + r.error : '';
    if (r.html && (force || r.html !== shown)) {
      if (!(await show(r.html))) msg = 'the newest version does not start, playing the last good one';
    } else if (!shown) {
      good = read(GOOD) || read(join(HERE, 'game.html'));
      await load(good);
    }
    note(msg);
  } finally {
    working = false;
  }
}

function open() {
  const area = screen.getPrimaryDisplay().workAreaSize;
  const old = JSON.parse(read(BOUNDS) || 'null');
  const fits = old && screen.getAllDisplays().some(d => old.x < d.bounds.x + d.bounds.width && old.x + old.width > d.bounds.x && old.y >= d.bounds.y && old.y < d.bounds.y + d.bounds.height);
  win = new BrowserWindow({
    width: Math.min(1440, area.width),
    height: Math.min(900, area.height),
    ...(fits ? old : {}),
    minWidth: 390,
    minHeight: 390,
    title: NAME,
    backgroundColor: '#0b1626',
    show: !QUIET,
    webPreferences: { spellcheck: false, backgroundThrottling: !QUIET }
  });
  win.on('page-title-updated', e => e.preventDefault());
  win.on('close', () => save(BOUNDS, JSON.stringify(win.getNormalBounds())));
  win.on('closed', () => (win = null));
  // the game is one offline page: it never leaves itself and never opens anything
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('render-process-gone', (e, d) => d.reason != 'clean-exit' && win && shown && load(shown));
  check(true);
}

const menu = () =>
  Menu.buildFromTemplate([
    { role: 'appMenu' },
    { role: 'editMenu' },
    {
      label: 'Game',
      submenu: [
        { label: 'Load Newest Version Now', accelerator: 'Cmd+R', click: () => check(true) },
        { label: 'Show Project Folder', enabled: existsSync(PROJECT), click: () => shell.openPath(PROJECT) },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' }
      ]
    },
    { role: 'windowMenu' }
  ]);

protocol.registerSchemesAsPrivileged([{ scheme: 'butter', privileges: { standard: true, secure: true } }]);
if (QUIET) app.setActivationPolicy('accessory');
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('butter', () => new Response(shown, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }));
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: true }));
    session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(p == 'fullscreen'));
    Menu.setApplicationMenu(menu());
    open();
    setInterval(check, 1500);
  });
}
