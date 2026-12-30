// The aircraft carrier with the F-14: the way through the menu, four catapults, wires, mistakes, a whole circuit, replay, and back.
// Two browsers side by side, about a minute.
import { readFileSync } from 'node:fs';
import { open, check } from './lib/harness.mjs';
const BOT = readFileSync(new URL('./lib/carrier.js', import.meta.url), 'utf8');
const sane = "['x','d','h','v','p','yaw','roll','q','hk','wp'].every(k => isFinite(g[k]))";
const flight = async T => {
  await T.ev(() => { cfg.cvs = '1'; cfg.wx = 'clear'; setMode('carrier'); });
  await T.fly();
  await T.ev(BOT);
  check(await T.ev(() => cvOn && plane.type == 4 && plane.S.cat && simMap == 'sea' && LIV[plane.li].navy == 1), 'the carrier mode flies the F-14 in navy paint');
  // speeds here are through the air: the ship herself sails into the wind
  // every catapult: locks in, the deflector comes up, the bar holds full power, the shuttle takes it to flying speed
  for (const c of ['1', '2', '3', '4']) {
    const r = await T.ev(c => {
      CB.start(c);
      let jb = 0, held = 0, nz = 0;
      const ids = () => events.map(e => e.id);
      CB.cat(() => { jb = Math.max(jb, g.jb); if (g.cp == 4) held = Math.max(held, g.v); return g.cp == 5; });
      const t0 = simT;
      CB.cat(() => { nz = Math.max(nz, g.nx); return g.lt; });
      const kt = Math.round((g.v + g.wH) / 0.5144), s = +(simT - t0).toFixed(2), low = [1e9];
      CB.cat(() => { low[0] = Math.min(low[0], g.h); return simT - g.lt > 6; });
      return { kt, s, g: +nz.toFixed(1), jb: +jb.toFixed(2), held, low: +low[0].toFixed(1), h: +g.h.toFixed(0), ab: +g.ab1.toFixed(2), crashed: g.crashed, ev: ['latch', 'jbd', 'cat', 'catend'].every(q => ids().includes(q)) };
    }, c);
    check(r.kt > 140 && r.kt < 170 && r.s > 1.4 && r.s < 3.5 && r.g > 1.8 && r.g < 4.6 && r.jb > 0.95 && r.held < 0.5 && r.h > 20 && r.low > -12 && !r.crashed && r.ev, `catapult ${c}: ${JSON.stringify(r)}`);
  }
  // a normal pass: a wire in the middle, a heavy stop, the hook lets go afterwards
  const w = await T.ev(() => {
    CB.start('final');
    CB.fin(() => g.wi || g.done);
    const v = g.v + g.wH, d = g.d, t = simT;
    let nx = 0, pull = 0;
    CB.fin(() => { nx = Math.min(nx, g.nx); pull = Math.max(pull, g.wp); return g.v < 0.3 || g.done; });
    const stop = simT - t, m = g.d - d;
    CB.fin(() => g.done);
    return { wire: g.wire, kt: Math.round(v / 0.5144), stop: +stop.toFixed(1), m: Math.round(m), g: +(-nx).toFixed(1), pull: Math.round(pull), grade: g.grade, notes: g.notes, trap: events.some(e => e.id == 'trap') };
  });
  check(w.wire >= 2 && w.wire <= 3 && w.kt > 125 && w.kt < 145 && w.stop > 1.8 && w.stop < 5 && w.m > 70 && w.m < 115 && w.g > 1.8 && w.g < 4.5 && w.trap, `the wire stops the jet: ${JSON.stringify(w)}`);
  // what goes wrong when it is flown wrong
  for (const [name, js, want] of [
    ['hook up: over the wires and away again', 'setHook(0);CB.fin(()=>g.crashed||g.d>1500+CV.aim+900,()=>(g.d>1700?{hi:60}:{}));', "!g.crashed&&!g.wi&&g.h>8"],
    ['too low: a ramp strike', 'CB.fin(()=>g.crashed||g.done,()=>({hi:g.d>700?-9:0}));', 'g.crashed&&/amp/.test(g.notes)'],
    ['wheels up: no wire, a crash', 'setGearSel(0);CB.fin(()=>g.crashed||g.done);', 'g.crashed&&!g.wi'],
    ['into the sea', 'ready=true;for(let i=0;i<2400&&!g.crashed;i++){my=.8;mx=.5;step(1/60)}', 'g.crashed&&/sea/.test(g.notes)']
  ]) {
    const r = await T.ev(`(()=>{CB.start('final');${js}for(let i=0;i<120;i++)step(1/60);tick(.02,performance.now());return {ok:!!(${want})&&${sane},h:+g.h.toFixed(1),notes:g.notes}})()`);
    check(r.ok, `${name} (${JSON.stringify(r)})`);
  }
  // the ship makes way: the wake belongs to her in every weather, also a clear one
  const s = await T.ev(() => {
    CB.start('1');
    CB.cat(() => g.lt && simT - g.lt > 4);
    tick(0.02, performance.now());
    const a = WU.shp.value.clone(), t = simT;
    CB.cat(() => simT - t > 5);
    tick(0.02, performance.now());
    return { off: Math.hypot(U.uWx.value.z - world.position.x, U.uWx.value.w - world.position.z), kt: Math.round(Math.hypot(WU.shp.value.x - a.x, WU.shp.value.y - a.y) / 5 / 0.5144) };
  });
  check(s.off < 0.01 && s.kt > 15 && s.kt < 35, `the ship leaves her wake behind at ${s.kt} knots`);
};
const rest = async T => {
  // the way a player gets there
  const go = async (q, want) => {
    await T.ev(q => document.querySelector(q).click(), q);
    await T.page.waitForFunction(w => document.body.dataset.st == w && !stBusy, want, { timeout: 20000 });
    await T.ev(() => { for (let i = 0; i < 2; i++) tick(1 / 60, performance.now()); });
  };
  await go('#playB', 'hangar');
  check(await T.ev(() => { document.querySelector('.hgC[data-t="4"]').click(); for (let i = 0; i < 60 * 14; i++) tick(1 / 60, performance.now()); return shed.P.type == 4 && Math.abs(shed.s.h) < 0.05 && [...document.querySelectorAll('.hgS')].filter(b => b.offsetWidth).length == 4; }), 'the F-14 stands in the hangar with its four squadrons');
  await go('#hang [data-to=modes]', 'modes');
  await go('.md[data-m2=carrier]', 'setup');
  const pins = await T.ev(() => { document.querySelector('#deckN .pin[data-c="2"]').click(); return { n: document.querySelectorAll('#deckN .pin').length, c: cfg.cvs, map: document.querySelector('#maps').offsetHeight }; });
  check(pins.n == 6 && pins.c == '2' && pins.map == 0, `the start screen shows the ship with six starts (${JSON.stringify(pins)})`);
  await T.ev(() => document.querySelector('#go').click());
  await T.page.waitForFunction(() => mode == 'fly', null, { timeout: 120000 });
  await T.ev(BOT);
  const b = await T.ev(() => {
    CB.start('2');
    ready = true;
    for (let i = 0; i < 60 * 9; i++) step(1 / 60);
    const wait = g.cp;
    tick(0.02, performance.now());
    const on = !$('catB').hidden;
    $('catB').click();
    CB.cat(() => g.lt);
    const key = c => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { bubbles: true, code: c })); };
    const h = g.hs;
    key(bind.hook);
    return { wait, on, n: g.ct, hook: g.hs != h };
  });
  check(b.wait < 4 && b.on && b.n == 2 && b.hook, `the jet waits for the Launch button, and K moves the hook (${JSON.stringify(b)})`);
  const lap = await T.ev(() => { CB.start('1'); return CB.lap(); });
  check(lap.st == 5 && lap.wire > 0, `one whole circuit from catapult to wire: ${JSON.stringify(lap)}`);
  // the replay shows the same flight, with the ship and the sea in it
  const rep = await T.ev(() => {
    CB.start('final');
    const K = [], ks = ['x', 'd', 'h', 'p', 'roll', 'hk', 'hb', 'wi', 'wp', 'wq', 'wh', 'sw', 'mb'];
    for (let i = 0; i < 60 * 32; i++) { CB.pilot(); step(1 / 60); if (i % 60 == 30) K.push([simT, ks.map(k => +g[k] || 0)]); }
    startReplay();
    rp.play = false;
    const bad = {};
    let nan = 0;
    for (const [t, v] of K) {
      seek(t);
      for (let i = 0; i < 2; i++) tick(0, performance.now());
      const s = sample(t);
      ks.forEach((k, i) => { if (!(Math.abs((+s[k] || 0) - v[i]) < (k == 'd' ? 0.6 : 0.06))) bad[k] = 1; });
      maps.sea.traverse(o => { if (!isFinite(o.matrixWorld.elements[12] + o.matrixWorld.elements[0])) nan++; });
      if (!isFinite(WU.hs.value)) nan++;
    }
    stopReplay();
    return { bad: Object.keys(bad).join(), nan, n: K.length };
  });
  check(!rep.bad && !rep.nan, `the replay matches the flight and draws the ship (${JSON.stringify(rep)})`);
  // and back to an airliner: nothing of the ship may stay
  await T.ev(() => toTitle());
  await T.page.waitForTimeout(800);
  await T.start('sim', 2, 'city');
  const a = await T.ev(() => { ready = true; for (let i = 0; i < 90; i++) step(1 / 60); tick(0.02, performance.now()); return { cvOn: !!cvOn, map: simMap, type: plane.type, navy: !!LIV[plane.li].navy, sea: !!(maps.sea && maps.sea.visible && maps.sea.parent), cat: !$('catB').hidden, ball: $('ballH').offsetWidth }; });
  check(!a.cvOn && a.map == 'city' && a.type == 2 && !a.navy && !a.sea && !a.cat && !a.ball, `an airliner afterwards is as before (${JSON.stringify(a)})`);
  check(await T.ev(() => parkKinds.every((k, i) => k[0] < 4 || !parkL.some(q => q.k == i))), 'no fighter is parked at an airport');
};
await Promise.all([open(flight), open(rest)]);
