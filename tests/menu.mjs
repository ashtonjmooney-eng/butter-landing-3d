// Half a minute: click through the menu the way a player does: Play, hangar, drop, livery, mode, airport, Fly, and back.
import { open, check } from './lib/harness.mjs';
await open(async T => {
  const st = () => T.ev(() => document.body.dataset.st);
  const run = n => T.ev(n => { for (let i = 0; i < n; i++) tick(1 / 60, performance.now()); }, n);
  const click = async q => { await T.ev(q => document.querySelector(q).click(), q); };
  const go = async (q, want) => {
    await click(q);
    await T.page.waitForFunction(w => document.body.dataset.st == w && !stBusy, want, { timeout: 20000 });
    await run(2);
  };
  check(await T.ev(() => ['h1', '#playB'].every(q => document.querySelector('#title ' + q).offsetHeight > 0) && ['#hang', '#modes', '#dock'].every(q => document.querySelector(q).offsetHeight == 0)) && (await st()) == 'home', 'the first screen is only the title and Play');
  for (let i = 0; i < 9; i++) {
    const ok = await T.ev(i => { demo.shot = i; demo.st = demo.hit = 0; for (let k = 0; k < 14; k++) { tick(0.6, performance.now()); if (!isFinite(cam.position.x + cam.fov)) return false; } return demo.shot >= i; }, i);
    if (!ok) check(false, 'film shot ' + i);
  }
  check(true, 'all nine film shots run');
  await go('#playB', 'hangar');
  for (const [t, n] of [['2', 'A320'], ['0', 'A330'], ['1', '777'], ['5', 'A380'], ['6', '747'], ['4', 'F-14'], ['3', 'Concorde']]) {
    await T.ev(t => { if (cfg.type != t) document.querySelector(`.hgC[data-t="${t}"]`).click(); }, t);
    const r = await T.ev(() => {
      let top = 0, low = 9, high = -9, hit = 0, hatch = 0, nose = 0, away = 0, door = 0, jump = 0, prv = cam.position.clone();
      for (let i = 0; i < 60 * 14; i++) {
        const was = shed.s.on;
        tick(1 / 60, performance.now());
        top = Math.max(top, shed.s.h);
        hatch = Math.max(hatch, shed.hatch);
        if (shed.O) away = Math.max(away, Math.abs(shed.O.z));
        door = Math.max(door, shed.door);
        jump = Math.max(jump, cam.position.distanceTo(prv));
        prv.copy(cam.position);
        if (!was && shed.s.on && shed.ph == 'rest') hit = 1;
        if (hit) { low = Math.min(low, shed.s.ext); if (shed.pt > 0.3) high = Math.max(high, shed.s.ext); nose = Math.max(nose, shed.s.next); }
      }
      return { type: shed.P.type, top: +top.toFixed(1), low: +low.toFixed(2), high: +high.toFixed(2), end: +shed.s.ext.toFixed(3), h: +shed.s.h.toFixed(3), hatch: +hatch.toFixed(2), shut: +shed.hatch.toFixed(2), p: +shed.s.p.toFixed(4), away: +away.toFixed(0), door: +door.toFixed(2), doorEnd: +shed.door.toFixed(2), gone: !shed.O, jump: +jump.toFixed(2) };
    });
    if (n != 'A320') check(r.away > 60 && r.door > 0.9 && r.doorEnd < 0.05 && r.gone && r.jump < 2, `the old aircraft drives out first (${r.away} m), the door opens and closes, and the camera never jumps (${r.jump} m a frame)`);
    check(r.type == t && r.top > 25 && r.low < -0.3 && r.high > 0.05 && Math.abs(r.end) < 0.02 && Math.abs(r.h) < 0.05 && Math.abs(r.p) < 0.003 && r.hatch > 0.9 && r.shut < 0.05, `${n} drops through the hatch, sinks and springs on its legs, settles (${JSON.stringify(r)})`);
  }
  const before = await T.ev(() => cfg.liv);
  await click('.hgS:not(.on)');
  await run(5);
  check(await T.ev(b => cfg.liv != b && shed.P.li == cfg.liv && shed.s.on == 1, before), 'a livery shows on the aircraft without a new drop');
  await go('#hang [data-to=modes]', 'modes');
  check(await T.ev(() => !shedOn && !shed.P && world.children.filter(o => o.visible).length > 3), 'the hangar is put away again');
  await go('.md[data-m2=free]', 'setup');
  check(await T.ev(() => cfg.mode == 'free' && document.querySelector('#trip').offsetHeight > 0 && document.querySelector('#maps').offsetHeight == 0), 'Free Flight shows the route map');
  await go('#stH [data-to=modes]', 'modes');
  await go('.md[data-m2=sim]', 'setup');
  check(await T.ev(() => cfg.mode == 'sim' && document.querySelector('#maps').offsetHeight > 0 && document.querySelector('#trip').offsetHeight == 0), 'Landing Simulator shows the airports');
  await click('#go');
  await T.page.waitForFunction(() => mode == 'fly', null, { timeout: 120000 });
  check(await T.ev(() => { reset(); ready = true; for (let i = 0; i < 60; i++) { step(1 / 60); tick(0.001, performance.now()); } return plane.type == +cfg.type && !shedOn && !cam.view?.enabled && sc.environment == envRT.texture; }), 'Fly starts with the chosen aircraft, and the daylight is back');
  // the free mouse: it moves to a button and the stick stays, the keys still fly, and back again the stick follows it smoothly
  const fm = await T.ev(async () => {
    const ptr = (x, y, type = 'pointermove') => box.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerType: 'mouse' }));
    const key = (type, code) => document.body.dispatchEvent(new KeyboardEvent(type, { bubbles: true, code }));
    const W = innerWidth, H = innerHeight, r = {};
    ptr(W * 0.7, H * 0.4);
    r.steers = Math.abs(mx - 0.7) < 0.02 && Math.abs(my - 0.4) < 0.02;
    key('keydown', 'KeyL'); key('keyup', 'KeyL');
    ptr(W * 0.1, H * 0.95); ptr(W * 0.1, H * 0.9, 'pointerdown');
    r.stays = Math.abs(mx - 0.7) < 0.02 && Math.abs(my - 0.4) < 0.02 && $('mouseB').classList.contains('on');
    const y0 = my; key('keydown', 'ArrowUp'); for (let i = 0; i < 12; i++) step(1 / 60); key('keyup', 'ArrowUp');
    r.keys = my < y0 - 0.05;
    Object.assign(g, { d: 1900, h: 0, vs: 0, v: 50, down: 1, phase: 'roll' }); for (let i = 0; i < 90; i++) step(1 / 60);
    r.centre = Math.abs(mx - 0.5) < 0.02;
    const m0 = mx; $('mouseB').click(); ptr(W * 0.2, H * 0.5); r.soft = !mouseOff && Math.abs(mx - m0) < 0.05;
    await new Promise(q => setTimeout(q, 1600)); ptr(W * 0.2, H * 0.5); r.back = Math.abs(mx - 0.2) < 0.02;
    return r;
  });
  check(Object.values(fm).every(Boolean), 'the mouse can be freed from steering and taken back: ' + JSON.stringify(fm));
  // leave while the aircraft still rolls, with every flight button on the screen
  const shown = await T.ev(() => { setView('Cockpit'); Object.assign(g, { d: 1900, h: 0, vs: 0, v: 40, down: 1, phase: 'roll' }); tick(0.03, performance.now()); hudT = 0; tick(0.001, performance.now()); const n = $('roll').offsetHeight; $('rud').classList.add('on'); toTitle(); return n; });
  await T.page.waitForFunction(() => demo && document.body.dataset.st == 'home', null, { timeout: 60000 });
  await run(0.2);
  check(await T.ev(() => !deckSc), 'Main menu goes back to the first screen, without the cockpit in front of it');
  const left = [];
  for (const st of ['home', 'hangar', 'modes', 'setup']) {
    await T.ev(st => stageSet(st), st);
    await run(0.5);
    left.push(...(await T.ev(st => [...document.querySelectorAll('#top, #hud, #cfg, #cfg2, #rud, #roll, #rbar, #mapH, #wheel, #mk')].filter(e => e.offsetHeight).map(e => st + ' #' + e.id), st)));
  }
  check(shown > 0 && !left.length, `no flight buttons stay on any menu page after leaving a rolling aircraft (${left.join(', ') || 'none left'})`);
});
