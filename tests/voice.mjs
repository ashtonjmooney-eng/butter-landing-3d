// The Airbus GPWS voice: every clip decodes, calls it lacks come from the captain, other voices keep their own calls,
// and on a landing no height call cuts off the one before it.
import { open, check, LAND_BOT } from './lib/harness.mjs';
await open(async T => {
  await T.ev(() => audio());
  await T.page.waitForFunction(() => VC.airbus && VC.captain && ![...Object.values(VC.airbus), ...Object.values(VC.captain)].includes(null), null, { timeout: 30000 });
  const c = await T.ev(() => ({ made: Object.keys(CLIPS.airbus).sort(), ok: Object.entries(VC.airbus).filter(([, b]) => b && b.duration > 0.3 && b.duration < 2 && Math.max(...b.getChannelData(0)) > 0.2).map(([k]) => k).sort(), cap: Object.keys(VC.captain).length }));
  check(c.made.length == 19 && c.ok.join() == c.made.join() && c.cap == 18, `all ${c.ok.length} Airbus clips decode and are not silent: ${c.ok.join(', ')}`);
  const say_ = await T.ev(() => {
    const who = (voice, c) => {
      cfg.voice = voice;
      const was = say.n;
      say(c, 1);
      if (say.n === was) return 'quiet';
      for (const v in VC) for (const k in VC[v]) if (VC[v][k] === say.n.buffer) return v + ':' + k;
      return '?';
    };
    window.speechSynthesis && (speechSynthesis.speak = () => (window.__spoke = 1));
    const all = ['10', '20', '30', '40', '50', '100', '500', '1000', 'minimums', 'retard', 'pull up', 'sink rate', 'bank angle', 'gear', 'stall', 'v1', 'rotate', 'positive', '400', '300', 'hundred above', 'minimum'];
    const r = { air: all.map(k => who('airbus', k)), cap: all.map(k => who('captain', k)), retro: who('retro', '300'), spoke: !!window.__spoke };
    cfg.voice = 'captain';
    return r;
  });
  const fall = say_.air.filter(k => k.startsWith('captain:')).sort().join();
  check(fall == 'captain:bank angle,captain:positive,captain:rotate' && !say_.air.includes('quiet') && !say_.spoke, `three calls come from the captain, the rest are Airbus (${fall})`);
  check(say_.air[8] == 'airbus:200' && say_.air[21] == 'airbus:minimum', 'Airbus says "minimum" and then "two hundred"');
  check(say_.cap.slice(0, 18).every(k => k.startsWith('captain:')) && say_.cap.slice(18).every(k => k == 'quiet') && say_.retro == 'quiet', 'the other voices say what they said before, and stay quiet for the four extra calls');
  const sel = await T.ev(() => { const s = document.querySelector('select[data-k=voice]'); s.value = 'airbus'; s.dispatchEvent(new Event('input', { bubbles: true })); return { n: [...s.options].map(o => o.text), v: cfg.voice }; });
  check(sel.n.includes('Airbus GPWS') && sel.v == 'airbus', `Settings offers it and keeps the choice: ${sel.n.join(', ')}`);
  await T.page.evaluate(LAND_BOT);
  await T.start('sim', 2, 'city');
  const hi = await T.ev(() => {
    cfg.voice = 'airbus';
    reset(); ready = true; my = mx = 0.5;
    g.hm = 400; g.h = 1100 / 3.2808; g.d -= 3000; g.last = 1100;
    for (let i = 0; i < 60 * 120 && g.phase == 'air' && altOf(g) * 3.2808 > 240; i++) { my = clamp(0.5 - (-750 - g.vs) * 0.0006, 0.1, 0.9); step(1 / 60); }
    const L = events.filter(e => e.id == 'call');
    return { calls: L.map(e => e.c).join(' '), gap: Math.min(...L.slice(1).map((e, i) => e.t - L[i].t)) };
  });
  check(/1000 500 400 300 hundred above/.test(hi.calls) && hi.gap > 0.8, `from 1100 ft: ${hi.calls} (closest two calls ${hi.gap.toFixed(1)} s apart)`);
  for (const [t, n] of [[2, 'A320'], [1, '777'], [3, 'Concorde']]) {
    await T.start('sim', t, 'city');
    const r = await T.ev(t => {
      cfg.voice = 'airbus';
      const R = t == 3 ? landConc() : landJet();
      const L = events.filter(e => e.id == 'call').map(e => [e.c, e.t]), dur = c => (VC.airbus[c == 'minimums' ? '200' : c] || VC.captain[c]).duration;
      return { fpm: R.fpm, calls: L.map(l => l[0]).join(' '), cut: L.slice(0, -1).filter((l, i) => L[i + 1][1] - l[1] < dur(l[0]) - 0.03).map(l => l[0]).join() };
    }, t);
    check(/300 hundred above minimum minimums 100 50 40 30 20/.test(r.calls) && !/300|400|500|hundred|minimum/.test(r.cut), `${n}: ${r.calls} (${r.fpm} fpm${r.cut ? ', cut short: ' + r.cut : ''})`);
  }
});
