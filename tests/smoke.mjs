// About a minute or two: every aircraft lands in the landing sim, every camera draws, replay opens and closes.
import { open, check, LAND_BOT } from './lib/harness.mjs';
const NAMES = ['A330', '777', 'A320', 'Concorde'];
await open(async T => {
  await T.ev(LAND_BOT);
  await T.start('sim', 2, 'city');
  for (const t of [2, 0, 1, 3]) {
    await T.ev(t => { cfg.type = String(t); applyCfg('type'); loadPlane(); }, t);
    const r = await T.ev(t == 3 ? 'landConc()' : 'landJet()');
    check(r.r <= 2 && r.left > 0, `${NAMES[t]} lands: ${r.fpm} fpm, rating ${r.r}, ${r.left} m of runway left ${r.notes.join(', ')}`);
  }
  await T.ev('reset()');
  for (const v of ['Chase', 'Gear cam', 'Cockpit', 'Side', 'Wing', 'Runway', 'Cabin']) {
    const n = await T.ev(v => { setView(v); for (let i = 0; i < 3; i++) tick(0.03, performance.now()); return rn.info.render.triangles + '/' + view; }, v);
    check(n.endsWith('/' + v), `camera ${v}`);
  }
  const m = await T.ev(() => { landConc(); startReplay(); tick(0.03, performance.now()); const a = mode; stopReplay(); return a; });
  check(m == 'replay', 'replay opens');
});
