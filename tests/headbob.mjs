// Headbob in the hangar: the nose sinks into its gear on the beat and bounces out again, on all four aircraft
import { open, check } from './lib/harness.mjs';
await open(async T => {
  await T.ev(() => {
    window.run = (sec, f) => { for (let i = 0; i < sec * 60; i++) { hudT = 0; shedStep(1 / 60); f && f(shed.s, shed.P); } };
    window.set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); };
    // lowest and highest nose, wheels against the floor, beats counted
    window.watch = sec => {
      const r = { lo: 9, hi: -9, legIn: 9, sink: 0, main: 0, beats: 0, bad: 0 };
      let b = Math.floor(shed.bph);
      run(sec, (s, P) => {
        const S = P.S, y = -s.next * S.ext * 0.6;
        r.lo = Math.min(r.lo, -S.nzG * Math.sin(s.p)); r.hi = Math.max(r.hi, -S.nzG * Math.sin(s.p));
        r.legIn = Math.min(r.legIn, -y);
        r.sink = Math.min(r.sink, s.h + lowOf(P, s, 'n'));
        r.main = Math.max(r.main, Math.abs(s.h + lowOf(P, s, 'm')));
        if (!isFinite(s.p + s.h + s.next + cam.position.x)) r.bad = 1;
        if (Math.floor(shed.bph) > b) { b++; r.beats++; }
      });
      for (const k in r) r[k] = +r[k].toFixed(3);
      return r;
    };
    stageSet('hangar');
  });
  check(await T.ev(() => $('bob').offsetHeight > 0 && $('bobS').offsetHeight == 0 && !shed.bob), 'Headbob is in the hangar, off, with its sliders put away');
  for (const [t, n] of [['2', 'A320'], ['0', 'A330'], ['1', '777'], ['5', 'A380'], ['6', '747'], ['3', 'Concorde']]) {
    const r = await T.ev(t => {
      if (cfg.type != t) document.querySelector(`.hgC[data-t="${t}"]`).click(); // with Headbob still on after the first one
      run(14);
      if (!shed.bob) $('bobOn').click();
      set('bobTr', 90); set('bobIr', 100);
      run(3);
      return watch(4);
    }, t);
    check(!r.bad && r.lo < -0.35 && r.hi > 0.2 && r.legIn < -0.3 && r.sink > -0.02 && r.main < 0.01 && Math.abs(r.beats - 6) <= 1, `${n}: the nose sinks into the leg and bounces out, no wheel goes into the floor (${JSON.stringify(r)})`);
  }
  const q = await T.ev(() => { set('bobIr', 30); run(3); const a = watch(4); set('bobTr', 180); run(1); const b = watch(4); return { a, b, saved: [cfg.bobT, cfg.bobI], text: $('bobTt').textContent + ', ' + $('bobIt').textContent }; });
  check(q.a.lo > -0.35 && q.a.lo < -0.2, `a lower intensity makes a smaller nod (${q.a.lo} m)`);
  check(Math.abs(q.b.beats - 12) <= 1 && Math.abs(q.b.lo - q.a.lo) < 0.03, `twice the tempo gives twice the beats, equally deep (${q.a.beats} then ${q.b.beats} in 4 s)`);
  check(q.saved.join() == '180,30' && q.text == '180 BPM, 30 %', `both are saved and shown (${q.text})`);
  const e = await T.ev(() => { $('bobOn').click(); run(4); return { p: shed.s.p, h: shed.s.h, tl: shed.s.tl, hid: $('bobS').offsetHeight }; });
  check(Math.abs(e.p) < 0.003 && Math.abs(e.h) < 0.03 && Math.abs(e.tl) < 0.001 && !e.hid, 'switched off, the aircraft stands still again');
  for (const [w, h] of [[390, 844], [844, 390], [1280, 720]]) {
    await T.page.setViewportSize({ width: w, height: h });
    await T.page.waitForTimeout(200);
    const o = await T.ev(() => {
      if (!shed.bob) $('bobOn').click();
      const a = $('bob').getBoundingClientRect(), b = $('hang').getBoundingClientRect();
      return a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight && b.top >= 0 && b.bottom <= innerHeight + 1 && (a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
    });
    check(o, `the panels fit and do not overlap at ${w}x${h}`);
  }
  // hiding the UI: nothing may stay but the way back
  const left = () => T.ev(() => [...document.querySelectorAll('.lg, #papi, #mk')].filter(e => e.offsetHeight && e.id != 'bareX' && getComputedStyle(e).visibility != 'hidden').map(e => e.id || e.className).join(' '));
  const key = c => T.ev(c => void document.body.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true, cancelable: true })), c);
  await T.ev(() => $('bareB').click());
  check((await left()) == '' && (await T.ev(() => bare == 1 && $('bareX').classList.contains('on'))), 'the eye button hides every panel in the hangar and shows the way back');
  await key('Escape');
  check(await T.ev(() => !bare && $('hang').offsetHeight > 0 && document.body.dataset.st == 'hangar' && !stBusy), 'Esc brings the UI back and stays in the hangar');
  await T.start('sim', 2, 'city');
  await T.ev(() => { reset(); ready = true; for (let i = 0; i < 60; i++) step(1 / 60); tick(0.01, performance.now()); });
  const before = await left();
  await key('KeyU');
  await T.ev(() => { hudT = 0; tick(0.01, performance.now()); });
  check(before.includes('hud') && (await left()) == '' && (await T.ev(() => mode == 'fly' && !paused)), 'U hides the whole HUD in flight, and the flight goes on');
  await key('Escape');
  check((await T.ev(() => !bare && !paused)) && (await left()) == before, 'Esc brings the HUD back without a pause');
  await T.ev(() => { bareSet(1); $('bareX').click(); });
  check((await left()) == before, 'the button at the top brings it back too');
  await key('KeyU');
  await T.ev(() => { setPause(true); });
  check(await T.ev(() => $('pauseP').offsetHeight > 0), 'the pause window still opens while the HUD is hidden');
  await T.ev(() => { setPause(false); toTitle(); });
  await T.page.waitForFunction(() => demo && document.body.dataset.st == 'home', null, { timeout: 60000 });
  check(await T.ev(() => !bare && !document.body.classList.contains('bare')), 'the main menu always has its UI');
});
