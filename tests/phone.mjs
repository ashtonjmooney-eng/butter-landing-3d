// The phone mode (PHONE in core/00-util.js), tried on a computer with #phone in the address: small pictures, one airport at a time,
// scenery let go after the upload, a fresh start on the way back to the menu, and the light mode after a start that was cut short.
import { open, check } from './lib/harness.mjs';

const TITLE = "typeof mode != 'undefined' && mode == 'title' && demo && !document.getElementById('load').classList.contains('on')";
const FLY = "mode == 'fly' && !document.getElementById('load').classList.contains('on')";
await open(
  async ({ page, ev, errors }) => {
    await page.waitForFunction(TITLE, null, { timeout: 60000 });
    check((await ev('PHONE')) == 1, 'phone mode is on');
    // the watch on the frame time runs without an error and makes the picture less sharp when the phone is slow
    const r = await ev('(() => { const a = ratio; for (let i = 0; i < 46; i++) adapt(40, true); const b = ratio; ratio = a; ad.from = 0; return [a, b]; })()');
    check(r[1] < r[0], `a slow phone gets a smaller picture: ${r[0]} to ${r[1].toFixed(2)}`);
    for (const k of ['city', 'bay']) {
      await ev(`cfg.mode = 'sim'; cfg.map = '${k}'; void fly()`);
      await page.waitForFunction(FLY, null, { timeout: 60000 });
      await ev('for (let i = 0; i < 5; i++) tick(1 / 60, performance.now())');
      const m = await ev('Object.keys(maps).join()');
      check(m == k, 'only this airport is in memory: ' + m);
      const kept = await ev("(() => { let n = 0; maps[simMap].traverse(o => { if (o.type != 'Mesh' && !o.isBatchedMesh) return; const a = o.geometry.attributes.position; if (a) n += a.array.byteLength; }); return n / 1e6; })()");
      check(kept < 40, `the scenery is not kept twice: ${kept.toFixed(0)} MB of it left`);
    }
    await ev("cfg.mode = 'free'; trip.from = 'city'; trip.to = 'lax'; void fly()");
    await page.waitForFunction(FLY, null, { timeout: 60000 });
    await ev('for (let i = 0; i < 5; i++) tick(1 / 60, performance.now())');
    check((await ev('Object.keys(siteG).sort().join()')) == 'city,lax', 'free flight builds the two airports of the route');
    await ev('window.old = 1; toTitle()');
    await page.waitForFunction('!window.old && ' + TITLE, null, { timeout: 60000 });
    check(true, 'back to the menu with a fresh page');
    check((await ev('PHONE')) == 1, 'leaving in the normal way does not count as cut short');
    // pretend the browser closed the page in the middle of a flight: then nothing can be written down any more
    await ev("window.old = 1; Storage.prototype.setItem = () => {}; location.reload()");
    await page.waitForFunction('!window.old && ' + TITLE, null, { timeout: 60000 });
    check((await ev("PHONE + cfg.qual")) == '2low', 'after a start that was cut short the light mode is on');
    check(!errors.length, 'no errors ' + errors.slice(0, 3).join(' | '));
  },
  { w: 390, h: 844, hash: '#phone' }
);
