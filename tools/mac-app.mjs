#!/usr/bin/env node
// Makes "Butter Landing 3D.app" and puts it in /Applications.   npm run app
// Needed once, and again only when app/ changes, the project folder moves, or Electron is updated.
// Changes to the game need nothing: the app rebuilds and reloads them itself (see app/main.mjs).
import { cpSync, createReadStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// To update Electron: change both lines. The checksum is in SHASUMS256.txt on the release page.
const ELECTRON = '45.8.2';
const SHA256 = '4b70082b29acbb746d1a0d4f20290ca7f988f2c07a29a2082b2b3b88bac79b1e';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'Butter Landing 3D';
const ID = 'local.butter-landing-3d';
const TARGET = `/Applications/${NAME}.app`;
const CACHE = join(ROOT, '.app-cache');
const run = (c, ...a) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
const die = t => {
  console.error(t);
  process.exit(1);
};
if (process.platform != 'darwin' || process.arch != 'arm64') die('This makes an app for Macs with Apple silicon only.');

// 1. the game as it is now, kept inside the app as a spare copy
execFileSync(process.execPath, [join(ROOT, 'build.mjs')], { stdio: 'inherit' });

// 2. Electron: the Chromium engine and the window. Downloaded once
const zip = join(CACHE, `electron-v${ELECTRON}-darwin-arm64.zip`);
mkdirSync(CACHE, { recursive: true });
if (!existsSync(zip)) {
  console.log(`downloading Electron ${ELECTRON} (about 120 MB, once) …`);
  execFileSync('curl', ['-fL', '--progress-bar', '-o', zip + '.part', `https://github.com/electron/electron/releases/download/v${ELECTRON}/electron-v${ELECTRON}-darwin-arm64.zip`], { stdio: 'inherit' });
  renameSync(zip + '.part', zip);
}
const hash = createHash('sha256');
for await (const c of createReadStream(zip)) hash.update(c);
if (hash.digest('hex') != SHA256) {
  rmSync(zip);
  die('The Electron download does not match its checksum, so it was deleted. Run this again.');
}

// 3. put the app together
const stage = join(CACHE, 'stage'),
  A = join(stage, `${NAME}.app`),
  C = join(A, 'Contents'),
  R = join(C, 'Resources');
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage);
run('ditto', '-x', '-k', zip, stage);
renameSync(join(stage, 'Electron.app'), A);
renameSync(join(C, 'MacOS', 'Electron'), join(C, 'MacOS', NAME));
rmSync(join(R, 'default_app.asar'));
rmSync(join(R, 'electron.icns'));
for (const f of ['LICENSE', 'LICENSES.chromium.html']) renameSync(join(stage, f), join(R, f));
mkdirSync(join(R, 'app'));
for (const f of ['main.mjs', 'package.json']) cpSync(join(ROOT, 'app', f), join(R, 'app', f));
writeFileSync(join(R, 'app', 'config.json'), JSON.stringify({ project: ROOT }));
cpSync(join(ROOT, 'dist', 'butter_landing_3d_v2.html'), join(R, 'app', 'game.html'));
const set = join(stage, 'icon.iconset');
mkdirSync(set);
for (const n of [16, 32, 128, 256, 512]) for (const k of [1, 2]) run('sips', '-z', n * k, n * k, join(ROOT, 'app', 'icon.png'), '--out', join(set, `icon_${n}x${n}${k == 2 ? '@2x' : ''}.png`));
run('iconutil', '-c', 'icns', set, '-o', join(R, 'icon.icns'));

const plist = join(C, 'Info.plist'),
  version = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;
for (const [k, v] of Object.entries({
  CFBundleName: NAME,
  CFBundleDisplayName: NAME,
  CFBundleExecutable: NAME,
  CFBundleIdentifier: ID,
  CFBundleIconFile: 'icon.icns',
  CFBundleShortVersionString: version,
  CFBundleVersion: version,
  LSApplicationCategoryType: 'public.app-category.games'
}))
  run('plutil', '-replace', k, '-string', v, plist);
run('plutil', '-replace', 'LSSupportsGameMode', '-bool', 'YES', plist);
for (const k of ['ElectronAsarIntegrity', 'NSAudioCaptureUsageDescription', 'NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription', 'NSCameraUsageDescription', 'NSMicrophoneUsageDescription'])
  run('plutil', '-remove', k, plist);
run('codesign', '--force', '--deep', '--sign', '-', A);
run('codesign', '--verify', '--deep', '--strict', A);

// 4. swap it into Applications. Settings and saved versions live elsewhere and are kept
if (existsSync(TARGET)) {
  const id = spawnSync('plutil', ['-extract', 'CFBundleIdentifier', 'raw', join(TARGET, 'Contents', 'Info.plist')]).stdout.toString().trim();
  if (id != ID) die(`${TARGET} is a different app, so it was left alone.`);
  if (spawnSync('pgrep', ['-f', `^${TARGET}/Contents/MacOS/`]).status == 0) die(`${NAME} is open. Quit it (Cmd+Q), then run this again.`);
  rmSync(TARGET, { recursive: true });
}
renameSync(A, TARGET);
rmSync(stage, { recursive: true });
console.log(`\ninstalled ${TARGET}\nIt updates itself when the game's source changes. You only need this again after changing app/ or moving the project folder.`);
