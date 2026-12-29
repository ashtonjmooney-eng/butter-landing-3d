// Every older version in the Versions list starts, flies and gives the screen back.
import { open, check } from './lib/harness.mjs';
const part = process.argv[2]; // "0/2" and "1/2" run half each
await open(async T => {
  check(await T.ev(() => document.querySelector('#verB').offsetHeight >= 40), 'the first screen has a Versions button');
  await T.ev(() => document.querySelector('#verB').click());
  const ids = await T.ev(() => [...document.querySelectorAll('.verR')].map(b => b.dataset.v));
  check(ids.length == (await T.ev(() => VERSIONS.length)) + 1, `the list shows ${ids.length} versions: ${ids.join(' ')}`);
  const [a, n] = (part || '0/1').split('/').map(Number);
  for (const id of ids.slice(1).filter((_, i) => i % n == a)) {
    await T.ev(id => void (verOpen(), verGo(id)), id);
    await T.page.waitForFunction(id => !verBusy && oldV && oldV.id == id, id, { timeout: 60000 });
    // the old game has the same origin, so it can be asked directly
    const f = js => T.ev(js => document.getElementById('verF').contentWindow.eval(js), js),
      till = async (js, s) => {
        for (let i = 0; i < s * 5; i++) {
          if (await f(js)) return;
          await T.page.waitForTimeout(200);
        }
        throw new Error(`version ${id}: ${js} did not come true`);
      };
    await till(`typeof demo != 'undefined' && mode == 'title' && !document.getElementById('load').classList.contains('on')`, 60);
    const btn = await f(`document.getElementById('verO').offsetHeight > 0`);
    await f(`cfg.type = '2'; applyCfg('type'); void fly()`);
    await till(`mode == 'fly' && !!g`, 90);
    const d = await f(`(() => { reset(); ready = true; const d = g.d; for (let i = 0; i < 60; i++) step(1 / 60); tick(0.02, performance.now()); return g.d - d; })()`);
    check(btn && d > 40, `version ${id} starts, flies ${d.toFixed(0)} m in a second, and has its own way back`);
    await f(`parent.postMessage('versions', '*')`);
    await T.page.waitForFunction(() => document.getElementById('verP').classList.contains('on'));
  }
  await T.ev(() => verGo(VER));
  await T.page.waitForFunction(() => !verBusy && !oldV);
  check(await T.ev(() => { for (let i = 0; i < 5; i++) tick(0.02, performance.now()); return mode == 'title' && !document.getElementById('verF') && !document.getElementById('verP').classList.contains('on'); }), 'back to the newest version');
});
