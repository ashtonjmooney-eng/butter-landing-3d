// About a minute: a wing that touches the ground scrapes, bends or tears off and explodes, and never on a level landing.
import { open, check } from './lib/harness.mjs';
await open(async T => {
  await T.start('sim', 2, 'city');
  // fly down with a fixed bank and sink rate from a few metres up
  await T.ev(() => {
    window.strike = (t, bank, fpm) => {
      cfg.type = String(t); cfg.ctl = '1'; applyCfg('type'); loadPlane(); reset(); setView('Chase');
      ready = true;
      Object.assign(g, { d: 1750, h: 9, last: 20, idle: 1, roll: bank, p: 0.07 });
      let top = 0, first = '';
      for (let i = 0; i < 60 * 60 && !g.done; i++) {
        if (g.phase == 'air') { my = 0.42; mx = 0.5 + bank / 0.8; g.vs = -fpm; g.x = 0; }
        else { mx = 0.5; my = 0.5; input.brk = 1; }
        step(1 / 60);
        top = Math.max(top, g.wsL, g.wsR);
        if (top && !first) first = g.phase;
      }
      input.brk = 0;
      const o = { ws: +top.toFixed(2), side: g.wsL > g.wsR ? 'L' : 'R', first, r: g.r, phase: g.phase, done: g.done, notes: g.notes.join(), broke: crash ? Object.keys(crash.broke).join() : '',
        blasts: events.filter(e => e.id == 'blast').length, ok: isFinite(g.x + g.h + g.roll + g.v) };
      startReplay(); rp.t = (rp.a + rp.b) / 2; tick(0.03, performance.now()); o.rep = mode; stopReplay();
      return o;
    };
  });
  for (const [t, n] of [[2, 'A320'], [0, 'A330'], [1, '777'], [5, 'A380'], [6, '747'], [3, 'Concorde']]) {
    const a = await T.ev(t => strike(t, 0.03, 180), t);
    check(a.ws == 0 && a.done && a.phase == 'roll', `${n}: a nearly level landing touches no wing (${JSON.stringify(a)})`);
    const b = await T.ev(t => strike(t, 0.38, 160), t);
    check(b.ws > 0 && b.ws < 1 && b.side == 'R' && b.phase == 'roll' && b.done && b.r >= 4 && b.rep == 'replay', `${n}: a gentle banked landing scrapes the wing (${JSON.stringify(b)})`);
    const c = await T.ev(t => strike(t, -0.39, 1150), t);
    check(/wingL/.test(c.broke) && c.blasts >= 1 && c.done && c.ok && c.rep == 'replay', `${n}: a hard one tears the left wing off and it explodes (${JSON.stringify(c)})`);
  }
  // free flight: only the left wing reaches a building
  await T.ev(() => { cfg.type = '2'; applyCfg('type'); setMode('free'); fly(); });
  await T.page.waitForFunction(() => mode == 'fly' && freeOn, null, { timeout: 240000 });
  const f = await T.ev(() => {
    reset(); setFr(0);
    // the tallest building alone, so no neighbour is hit first
    const S = plane.S, U = maps[frK(0)].userData, all = U.ob, o = all.slice().sort((a, b) => b[5] - a[5])[0], r = Math.hypot(o[2], o[3]);
    U.ob = [o];
    Object.assign(g, { phase: 'air', down: 0, free: 1, lift: -99, v: 80, fs: 0, fl: 0, gs: 0, gr: 0, tm: 1, th: 0.4, vs: 0, last: 1e9, yaw: 0, roll: 0, x: o[0] + r * 0.7 + S.wing[S.wing.length - 1][0] * 0.8, d: -o[1] - 60, h: o[5] - 25 });
    my = mx = 0.5; camS.vk = null;
    for (let i = 0; i < 60 * 40 && !g.done; i++) step(1 / 60);
    U.ob = all;
    return { notes: g.notes.join(), broke: crash && Object.keys(crash.broke)[0], phase: g.phase, done: g.done, blasts: events.filter(e => e.id == 'blast').length };
  });
  check(/building/.test(f.notes) && f.phase == 'crash' && f.done, `free flight: hitting a building (${JSON.stringify(f)})`);
  check(f.broke == 'wingL' && f.blasts > 0, 'free flight: the wing that hit it is torn off and explodes');
});
