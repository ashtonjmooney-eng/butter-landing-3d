// About half a minute: after touchdown nothing folds or drops by itself. The stick stays back for 2.5 seconds, then the nose comes down.
import { open, check, LAND_BOT } from './lib/harness.mjs';
await open(async T => {
  await T.ev(LAND_BOT);
  await T.start('sim', 1, 'city');
  for (const [t, n] of [[0, 'A330'], [1, '777'], [5, 'A380'], [6, '747'], [3, 'Concorde']]) {
    await T.ev(t => { cfg.type = String(t); applyCfg('type'); loadPlane(); }, t);
    const r = await T.ev(t => {
      const o = { up: 0, alone: 0, held: 0, drop: 0 };
      let p, tl, h, seen = 0;
      window.pilot = () => {
        if (g.phase != 'roll') return;
        if (!seen) {
          seen = 1;
          // still pulling from the flare, as in the owner's recording
          g.el = g.el0 = 0.62;
          o.tl0 = g.tl;
          o.p0 = g.p;
        } else {
          o.up = Math.max(o.up, g.p - o.p0);
          if (g.p >= p - 1e-6) o.alone = Math.max(o.alone, Math.abs(g.tl - tl)); // trucks moved while the nose did not come down
          o.drop = Math.max(o.drop, h - g.h);
        }
        p = g.p;
        tl = g.tl;
        h = g.h;
        if (simT - g.tdT < 2.5) {
          my = 0.5 - 0.62 / 2.2;
          o.held = g.tl;
          o.pHeld = g.p;
        }
      };
      const l = t == 3 ? landConc() : landJet();
      window.pilot = null;
      return { ...o, end: g.tl, fpm: l.fpm, r: l.r, notes: l.notes.join() };
    }, t);
    const d = x => (x * 57.3).toFixed(1);
    check(r.up < 0.002, `${n}: the tail does not drop after touchdown (nose ${d(r.p0)} degrees, rises ${d(r.up)})`);
    check(Math.abs(r.tl0) > 0.1 && r.alone < 0.002, `${n}: the wheel trucks do not fold by themselves (tilt ${d(r.tl0)} degrees, ${d(r.held)} after 2.5 s with the nose at ${d(r.pHeld)}, largest step alone ${d(r.alone)})`);
    check(r.end == 0 && r.drop < 0.05 && r.r <= 2, `${n}: lowering the nose sets them flat without a jump (${(r.drop * 100).toFixed(1)} cm at most in one step), ${r.fpm} fpm, rating ${r.r} ${r.notes}`);
  }
  // touch and go: land with the stick fully back, let the nose down, then the same pull must lift it again
  await T.ev(() => { cfg.type = '1'; applyCfg('type'); loadPlane(); });
  const u = await T.ev(() => {
    let n = 0, low = 9, top = 0;
    window.pilot = () => {
      if (g.phase != 'roll') return;
      input.rev = input.brk = 0;
      g.v = Math.max(g.v, 68); // keep the speed up, as with take-off power
      if (!n) { n = 1; g.el = g.el0 = 1; }
      my = n == 1 ? 0.6 : 0.02;
      if (n == 1 && g.nose) { n = 2; low = g.p; }
      if (n == 2) top = Math.max(top, g.p);
      if (n == 2 && ++window.tgN > 240) throw 'stop';
    };
    window.tgN = 0;
    try { landJet(); } catch (e) { if (e != 'stop') throw e; }
    window.pilot = null;
    return { low, top };
  });
  check(u.top > u.low + 0.02, `777: after the nose wheel is down, pulling lifts the nose again (${(u.low * 57.3).toFixed(1)} to ${(u.top * 57.3).toFixed(1)} degrees)`);
});
