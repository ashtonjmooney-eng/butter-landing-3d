// Concorde: takeoff numbers, the autopilot climb to Mach 2, one sonic boom, one engine shut down and relit, cockpit clicks.
import { open, check } from './lib/harness.mjs';
await open(async T => {
  await T.start('free', 3);
  const to = await T.ev(() => {
    trip = { from: 'city', to: 'bay' }; cfg.cst = 'rwy'; reset(); setThrust(2);
    let lift = null;
    for (let i = 0; i < 60 * 55; i++) {
      my = g.phase == 'air' ? 0.5 - clamp((2500 - g.vs) * 0.0001, -0.3, 0.3) : g.v > VR() ? (g.p < 0.2 ? 0.12 : 0.45) : 0.5;
      step(1 / 60);
      if (!lift && g.phase == 'air') lift = { kt: Math.round(g.v * 1.944), run: Math.round(g.d - 1548) };
      if (g.agl > 200 && g.gs) setGearSel(0);
    }
    return { lift, agl: g.agl | 0, notes: g.notes };
  });
  check(to.lift && to.lift.kt > 180 && to.lift.kt < 225 && to.agl > 300, `takeoff: lifts at ${to.lift?.kt} kt after ${to.lift?.run} m`);
  const cl = await T.ev(() => {
    apSet(1);
    const L = [];
    let top = 0;
    for (let m = 1; m <= 24; m++) {
      for (let i = 0; i < 3600; i++) step(1 / 60);
      const h = altOf(g), A = atm(h), M = g.v / A.a;
      top = Math.max(top, M);
      if (m % 4 == 0) L.push(`${m} min: M${M.toFixed(2)}, ${Math.round(h * 3.2808)} ft, ${Math.round(casOf(M, A.p) * 1.944)} kt, ${(g.fq / 1000).toFixed(1)} t fuel`);
    }
    return { L, top, ft: altOf(g) * 3.2808, booms: events.filter(e => e.id == 'boom').length };
  });
  cl.L.forEach(l => console.log('        ' + l));
  check(cl.top > 1.98 && cl.top < 2.06 && cl.ft > 50000 && cl.ft < 60500, `climb: top Mach ${cl.top.toFixed(2)} at ${Math.round(cl.ft)} ft`);
  check(cl.booms == 1, `sonic boom heard once (${cl.booms})`);
  const en = await T.ev(() => { engTog(2); for (let i = 0; i < 600; i++) step(1 / 60); const off = [g.o2, g.T2]; engTog(2); for (let i = 0; i < 3600; i++) step(1 / 60); return { off, on: [g.o2, g.T2] }; });
  check(!en.off[0] && en.on[0] && en.on[1] > en.off[1], 'engine 2 stops and relights');
  await T.ev(() => { cfg.cst = 'm2'; reset(); cfg.seat = 'c'; setView('Cockpit'); for (let i = 0; i < 9; i++) tick(0.03, performance.now()); toast(''); });
  for (const [tip, read] of [['Autopilot', 'g.pa'], ['Engine 2: start or stop', 'g.o2'], ['Nose 5° for takeoff', 'g.fs']]) {
    await T.ev(e => { lookS.p = e ? 0.5 : -0.05; lookS.yaw = -0.4; tick(0.001, performance.now()); }, tip.startsWith('Eng'));
    const p = await T.ev(t => {
      const h = decks['conc' + qual].userData.hit.find(h => h.tip == t), v = new V3();
      dCam.updateMatrixWorld(); h.o.updateWorldMatrix(true, false); h.o.getWorldPosition(v).project(dCam);
      return [((v.x + 1) / 2) * box.clientWidth, ((1 - v.y) / 2) * box.clientHeight];
    }, tip);
    const was = await T.ev(read);
    await T.page.mouse.move(...p); await T.page.waitForTimeout(150);
    const said = await T.ev("$('tip').textContent");
    await T.page.mouse.click(...p);
    const now = await T.ev(read);
    check(said == tip && was != now, `cockpit click "${tip}" (pointer over "${said}"): ${read} ${was} to ${now}`);
  }
}, { w: 1440, h: 810 });
