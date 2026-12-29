// About a minute: the Tab wheel, a landing in every weather, how crab grows with crosswind, wind in replay, and one free flight in rain.
// Gusts differ on every run, so the figures move a little; the limits are wide enough for that.
import { open, check, LAND_BOT, TRIP_BOT } from './lib/harness.mjs';
await open(async T => {
  const key = async (k, js) => { await T.page.keyboard.press(k); return T.ev(js); };
  await T.ev(LAND_BOT);
  await T.start('sim', 2, 'city');
  await T.ev(() => { reset(); ready = true; for (let i = 0; i < 60; i++) step(1 / 60); });
  check(await key('Tab', 'wheelOn == 1 && whPg'), 'Tab opens the wheel');
  check((await key('Digit1', 'whPg')) == 'weather', '1 opens the weather page');
  check((await key('Digit4', 'cfg.wx + cfg.wsp')) == 'storm32', '4 chooses Storm with its own 32 kt crosswind');
  check((await key('Escape', 'whPg')) == 'root', 'Escape goes back');
  check((await key('Tab', 'wheelOn')) == 0, 'Tab closes the wheel');
  const land = (w, l, ctl) =>
    T.ev(([w, l, ctl]) => {
      cfg.ctl = String(ctl);
      wxPick(w);
      if (l != null) wxLevel(l);
      const r = landJet();
      return { ...r, x: Math.round(g.x) };
    }, [w, l, ctl]);
  const say = r => `${r.fpm} fpm, rating ${r.r}, ${r.x} m off the centreline ${r.notes.join(', ')}`;
  const calm = await land('clear', 0, 0);
  check(calm.fpm == 202 && calm.r == 1, `no wind lands exactly as it did before there was weather: ${say(calm)}`);
  for (const w of ['clear', 'cloudy', 'rain', 'storm', 'fog', 'snow', 'tornado', 'hurricane']) {
    const r = await land(w, null, 0);
    check(r.r <= (w == 'hurricane' ? 6 : 4), `${w}: ${say(r)}`);
  }
  const lazy = await T.ev(() => { window.noFeet = 1; cfg.ctl = '0'; cfg.wx = 'clear'; wxLevel(2); landJet(); window.noFeet = 0; return { yaw: g.yaw * 57.3, x: g.x }; });
  check(Math.abs(lazy.yaw) > 5 && Math.abs(lazy.x) > 12, `without rudder the nose stays crooked: ${lazy.yaw.toFixed(1)} degrees, ${lazy.x.toFixed(0)} m off the centreline`);
  // Settings > Assists: nobody touches the rudder, and the aircraft straightens itself before and after touchdown
  const as = await T.ev(() => {
    const o = wxTouch,
      out = [];
    let c = 0,
      x = 0;
    wxTouch = q => ((c = g.cb * 57.3), (x = g.x), o(q));
    window.noFeet = 1;
    window.pilot = () => { if (cfg.ctl == '1' && g.phase == 'air') mx = clamp(0.5 + (-0.06 * g.x - g.dl) / (0.6 * g.v) / 0.8, 0.2, 0.8); else mx = 0.5; };
    cfg.asl = true;
    cfg.wx = 'clear';
    for (const [ctl, l] of [['0', 0], ['0', 2], ['0', 4], ['1', 2], ['1', 4]]) {
      cfg.ctl = ctl;
      wxLevel(l);
      const r = landJet();
      out.push({ ctl, l, c, yaw: g.yaw * 57.3, x0: x, x: g.x, fpm: r.fpm, r: r.r, n: r.notes.join() });
    }
    wxTouch = o;
    window.noFeet = 0;
    window.pilot = null;
    cfg.asl = false;
    cfg.ctl = '0';
    return out;
  });
  for (const a of as)
    check(Math.abs(a.c) < 5 && Math.abs(a.yaw) < 3 && Math.abs(a.x) < 15 && a.r <= 2 && (a.l || a.fpm == 202), `assist, controls ${a.ctl}, crosswind ${a.l}: nose ${a.c.toFixed(1)} degrees at touchdown, ${a.yaw.toFixed(1)} at the end, ${a.x0.toFixed(0)} m off at touchdown, ${a.x.toFixed(0)} m at the end, ${a.fpm} fpm, rating ${a.r} ${a.n}`);
  const crab = await T.ev(() => [0, 1, 2, 3, 4].map(l => { cfg.wx = 'clear'; wxLevel(l); reset(); ready = true; for (let i = 0; i < 180; i++) step(1 / 60); return Math.abs(g.yaw * 57.3); }));
  check(crab.every((c, i) => !i || c > crab[i - 1] + 2), `crab angle for the five presets: ${crab.map(c => c.toFixed(1)).join(', ')} degrees`);
  const rep = await T.ev(() => { wxPick('snow'); landJet(); wxPick('clear'); startReplay(); for (let i = 0; i < 4; i++) tick(0.03, performance.now()); const a = [mode, snowM.visible]; stopReplay(); return a.join(); });
  check(rep == 'replay,true', 'replay shows the weather that was flown');
  // the sea: higher in more wind, really lifted, and the setting brings the first water back
  const sea = await T.ev(() => {
    const hs = [0, 2, 4].map(l => { cfg.wx = 'clear'; wxLevel(l); reset(); ready = true; for (let i = 0; i < 60; i++) step(1 / 60); tick(0.01, performance.now()); return WU.hs.value; }),
      e = document.querySelector('[data-k="water"]'),
      pick = v => { e.value = v; e.dispatchEvent(new Event('input')); tick(0.01, performance.now()); return ocean.material == (v == 'og' ? waterD.userData.og : waterD) && ocean.geometry == (v == 'og' ? flatGeo : seaGeo) && wets.every(o => (o.material.userData.wet ? '3d' : 'og') == v) && !!mirSee() == (v != 'og'); };
    return { hs, og: pick('og'), d3: pick('3d') };
  });
  check(sea.hs[0] < sea.hs[1] && sea.hs[1] < sea.hs[2], `wave height grows with the wind: ${sea.hs.map(h => h.toFixed(1)).join(', ')} m`);
  check(sea.og && sea.d3, 'Settings > Water switches to OG Water and back');
  await T.ev(() => { cfg.type = '3'; applyCfg('type'); loadPlane(); wxPick('rain'); });
  const c = await T.ev(() => ({ ...landConc(), x: Math.round(g.x) }));
  check(c.r <= 4, `Concorde in rain, 18 kt crosswind: ${say(c)}`);
});
await open(async T => {
  await T.ev(TRIP_BOT);
  await T.start('free', 2);
  const r = JSON.parse(await T.ev(() => { trip = { from: 'city', to: 'bay' }; trail = []; wxPick('rain'); reset(); return bot(); }));
  check(r.done && r.at == 'bay' && r.r <= 4, `free flight in rain, city to bay: ${r.fpm} fpm, rating ${r.r}, ${r.notes.join(', ')}`);
});
// one broken pixel (NaN) in the mirror picture shows as black blocks in a white ball on wet ground. Parked jets far away once made them
await open(async T => {
  await T.start('sim', 2, 'lax');
  const n = await T.ev(() => {
    const bad = R => {
      const a = new Uint16Array(R.width * R.height * 4);
      rn.readRenderTargetPixels(R, 0, 0, R.width, R.height, a);
      return a.some((v, i) => i % 4 < 3 && ((v >> 10) & 31) == 31);
    };
    wxPick('hurricane');
    setView('Chase');
    reset();
    ready = true;
    let mirror = 0, screen = 0, seen = 0;
    for (let i = 0; i < 120; i++) {
      tick(1 / 60, performance.now());
      if (mirOn) (seen++, (mirror += bad(mirRT)));
      if (i % 4 == 0) screen += bad(rt);
    }
    return { mirror, screen, seen };
  });
  check(n.seen == 120 && !n.mirror && !n.screen, `no broken pixels on wet ground: ${n.mirror} of ${n.seen} mirror pictures, ${n.screen} of 30 screens`);
}, { w: 1440, h: 810 });
