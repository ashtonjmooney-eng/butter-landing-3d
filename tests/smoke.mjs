// About a minute or two: every aircraft lands in the landing sim, every camera draws, replay opens and closes.
import { open, check, LAND_BOT } from './lib/harness.mjs';
const NAMES = ['A330', '777', 'A320', 'Concorde', 'F-14', 'A380', '747'];
await open(async T => {
  await T.ev(LAND_BOT);
  await T.start('sim', 2, 'city');
  for (const t of [2, 0, 1, 5, 6, 3]) {
    await T.ev(t => { cfg.type = String(t); applyCfg('type'); loadPlane(); }, t);
    const r = await T.ev(t == 3 ? 'landConc()' : 'landJet()');
    check(r.r <= 2 && r.left > 0, `${NAMES[t]} lands: ${r.fpm} fpm, rating ${r.r}, ${r.left} m of runway left ${r.notes.join(', ')}`);
  }
  await T.ev('reset()');
  for (const v of ['Chase', 'Gear cam', 'Cockpit', 'Side', 'Wing', 'Runway', 'Cabin']) {
    const n = await T.ev(v => { setView(v); for (let i = 0; i < 3; i++) tick(0.03, performance.now()); return rn.info.render.triangles + '/' + view; }, v);
    check(n.endsWith('/' + v), `camera ${v}`);
  }
  for (const t of [2, 0, 1, 5, 6]) {
    const n = await T.ev(t => {
      cfg.type = String(t); applyCfg('type'); loadPlane(); setView('Cabin');
      const o = [];
      for (const c of ['a', 'w']) { cfg.cseat = c; tick(0.03, performance.now()); }
      cfg.cseat = 'a';
      let empty = 0, m = 0;
      jetCabin().traverse(q => q.isMesh && (m++, q.geometry.attributes.position || empty++));
      return { m, empty, on: deckSc === jetCabin(), id: plane.S.id };
    }, t);
    check(n.on && n.m > 40 && !n.empty, `${NAMES[t]} has a passenger cabin (${n.m} parts)`);
  }
  await T.ev("setView('Chase')");
  // the two giants have the size of the real ones: span, length, height in metres (Airbus AC_A380, Boeing D6-58326-1)
  for (const [t, w, l, h] of [[5, 79.75, 72.73, 24.1], [6, 64.92, 70.67, 19.4]]) {
    const r = await T.ev(t => {
      cfg.type = String(t); applyCfg('type'); loadPlane();
      const s = { ...newG(), h: 0, p: 0, roll: 0, yaw: 0, fx: 0, ext: 0, next: 0, tl: 0, gr: 1, down: 1 };
      posePlane(plane, s, false);
      plane.root.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(plane.root);
      return [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y].map(v => +v.toFixed(2));
    }, t);
    check(Math.abs(r[0] / w - 1) < 0.01 && Math.abs(r[1] / l - 1) < 0.01 && Math.abs(r[2] / h - 1) < 0.02, `${NAMES[t]} is as big as the real one: ${r.join(' x ')} m, real ${w} x ${l} x ${h} m`);
  }
  // Settings > Wings flex in flight: the wing moves against the body only while it is on, and flying is the same either way
  const fx = await T.ev(() => {
    const out = [];
    cfg.type = '2'; applyCfg('type'); loadPlane();
    for (const on of [true, false]) {
      cfg.flex = on;
      const r = landJet();
      g.fx = 0.05;
      posePlane(plane, g, false);
      const a = plane.P.mid.matrix.elements, b = plane.P.tipL.matrix.elements;
      out.push([Math.max(...a.map((v, i) => Math.abs(v - b[i]))) > 1e-6, r.fpm]);
    }
    cfg.flex = true;
    return out;
  });
  check(fx[0][0] && !fx[1][0] && fx[0][1] == fx[1][1], `wing flex on: ${fx[0][0] ? 'moves' : 'stiff'}, off: ${fx[1][0] ? 'moves' : 'stiff'}, landing ${fx[0][1]} and ${fx[1][1]} fpm`);
  // Settings > Gear suspension: half a second after the touchdown the smooth struts are still giving way, the realistic ones have settled.
  // The ft/min are the same
  const su = await T.ev(() => {
    const out = [];
    for (const k of ['soft', 'real']) {
      cfg.susp = k;
      const old = step;
      let n = 0, x = 0;
      step = d => { old(d); if (g.phase != 'air' && ++n == 30) x = g.ext; };
      const r = landJet();
      step = old;
      out.push([r.fpm, x]);
    }
    cfg.susp = 'soft';
    return out;
  });
  check(su[0][0] == su[1][0] && su[0][1] > 0.4 && su[1][1] < 0.25, `gear suspension: ${su[0][0]} and ${su[1][0]} fpm, struts still out after half a second: smooth ${su[0][1].toFixed(2)}, realistic ${su[1][1].toFixed(2)}`);
  const gt = await T.ev(() => {
    const n = airport.userData.near, p = cam.position.clone(), out = [n.length, airport.userData.park.length];
    n[0].getWorldPosition(cam.position); cam.position.y = 20; parkStep(); out.push(n[0].visible);
    cam.position.x += 3000; parkStep(); out.push(n[0].visible);
    cam.position.copy(p); parkStep();
    return out;
  });
  check(gt[0] > 2 && gt[1] > 8 && gt[2] && !gt[3], `gates: ${gt[0]} buildings, ${gt[1]} parked aircraft, vehicles show near and hide far away`);
  const m = await T.ev(() => { landConc(); startReplay(); tick(0.03, performance.now()); const a = mode; stopReplay(); return a; });
  check(m == 'replay', 'replay opens');
});
