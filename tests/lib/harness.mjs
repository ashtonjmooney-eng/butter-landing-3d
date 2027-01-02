// Opens dist/butter_landing_3d_v2.html in headless Chromium with the game's own rAF loop switched OFF, so a test advances
// time itself: step(1/60) moves the simulation, tick(dt, performance.now()) moves AND draws one frame.
// The game's variables are script globals, so page.evaluate can read and set g, cfg, trip, simT, events... by name.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..', '..');
export const OUT = join(ROOT, 'tests', 'out');
const GAME = pathToFileURL(join(ROOT, 'dist', 'butter_landing_3d_v2.html')).href;
// Linux containers have no GPU: use the software renderer there. Force it anywhere with SOFT_GL=1.
const soft = process.env.SOFT_GL ? process.env.SOFT_GL !== '0' : process.platform === 'linux';
const args = ['--ignore-gpu-blocklist', ...(soft ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])];
const NO_LOOP = `const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==='frame'?0:R(f);`;
export const TRIP_BOT = readFileSync(join(HERE, 'bot.js'), 'utf8');
export const LAND_BOT = readFileSync(join(HERE, 'land.js'), 'utf8');

let failed = 0;
export const check = (ok, text) => {
  console.log((ok ? '  ok    ' : '  FAIL  ') + text);
  if (!ok) failed++;
};

export async function open(fn, { w = 960, h = 540, loop = false, hash = '' } = {}) {
  mkdirSync(OUT, { recursive: true });
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  if (executablePath && !existsSync(executablePath)) throw new Error('CHROMIUM_PATH does not exist: ' + executablePath);
  const browser = await chromium.launch({ args, executablePath });
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 400)));
  page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
  if (!loop) await page.addInitScript(NO_LOOP);
  const T = {
    page,
    errors,
    ev: (js, a) => page.evaluate(js, a),
    // press Fly and wait until the world is built
    async fly() {
      await page.evaluate(() => void fly());
      await page.waitForFunction(() => mode == 'fly', null, { timeout: 240000 });
      await page.waitForTimeout(300);
    },
    // choose mode and aircraft: 0 A330, 1 777, 2 A320, 3 Concorde
    async start(mode_, type, map) {
      await page.evaluate(
        ([m, t, k]) => {
          cfg.type = String(t);
          applyCfg('type');
          if (k) cfg.map = k;
          setMode(m);
        },
        [mode_, type, map]
      );
      await T.fly();
    },
    // draw a few frames so cameras and panels settle, then save tests/out/<name>.png
    async shot(name, js = '') {
      await page.evaluate(`{${js};for(let i=0;i<8;i++)tick(.03,performance.now());typeof toast=='function'&&toast('')}`);
      await page.waitForTimeout(250);
      await page.evaluate('hudT=0;tick(.0001,performance.now())');
      await page.screenshot({ path: join(OUT, name + '.png'), timeout: 120000 });
      console.log('  shot  tests/out/' + name + '.png');
    }
  };
  try {
    await page.goto(GAME + hash, { timeout: 180000 });
    await page.waitForTimeout(400);
    await fn(T);
  } catch (e) {
    check(false, 'threw: ' + String(e).slice(0, 700));
  } finally {
    check(errors.length === 0, 'no page or console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
    await browser.close();
    process.exitCode = failed ? 1 : 0;
  }
}
