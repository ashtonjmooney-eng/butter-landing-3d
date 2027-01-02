// ---------- posing planes from a state ----------
const spot = new T.SpotLight(0xfff0d8, 0, 420, 0.42, 0.75, 1.4);
sc.add(spot, spot.target);
nightCbs.push(n => {
  spot.userData.n = n;
});
const _fxm = new T.Matrix4();
function posePlane(P, s, cruise) {
  const S = P.S,
    fx = cfg.flex ? (s.fx || 0) * (S.conc ? 0.25 : 1) : 0; // Settings > Wings flex: only how the wings look
  eul.set(s.p, s.yaw, -s.roll);
  _q.setFromEuler(eul);
  _a.set(s.x, s.h, -s.d);
  _b.set(1, 1, 1);
  for (const n of PARTS) {
    const m = P.P[n].matrix;
    if (s.pose) m.compose(s.pose[n].p, s.pose[n].q, _b);
    else {
      m.compose(_a, _q, _b);
      if (!cruise) bendTip(S, n, s, m.multiply(flexM(S, n, fx, fx, s.ab || 0, _fxm)));
    }
    P.P[n].matrixWorldNeedsUpdate = true;
  }
  if (P.K) return poseCat(P, s, cruise);
  for (const n of ['gearL', 'gearR']) {
    const u = P.P[n].children[0].userData;
    u.mv.position.y = -s.ext * S.ext + (S.short ? S.short * (1 - smooth(0.15, 0.8, cruise ? 0 : s.gr === undefined ? 1 : s.gr)) : 0);
    u.tk.rotation.x = s.tl;
  }
  P.P.gearN.visible = !P.hideNose;
  setGear(P, cruise ? 0 : s.gr === undefined ? 1 : s.gr);
  if (S.bg) {
    // four legs: the strut of the leg that is higher above the runway stretches, as far as it has travel left, so that all wheels stand on it
    const t = trucks(S, s),
      cp = Math.cos(s.p),
      sp = Math.sin(s.p),
      y = t.map(q => truckLow(S, q, cp, sp)),
      m = Math.min(...y),
      free = Math.max(0, 1 - s.ext) * S.ext + 0.12;
    for (const n of ['gearL', 'gearR']) {
      const u = P.P[n].children[0].userData,
        up = [u, u.body];
      up.forEach((q, i) => {
        q.mv.position.y = -s.ext * S.ext - Math.min(y[i] - m, free) * smooth(0.9, 0.99, s.gr === undefined ? 1 : s.gr);
        q.tk.rotation.x = t[i][4] - (i ? q.a : 0);
      });
    }
  }
  const nu = P.P.gearN.children[0].userData;
  nu.mv.position.y = -s.next * S.ext * 0.6;
  nu.fold(nu.mv.position.y);
  P.P.fwd.visible = !P.hideNose;
  P.wheels.forEach(w => (w.rotation.x = -s.spin));
  P.fans.forEach((f, i) => (f.rotation.z = (s.t || 0) * (s.crashed ? 0 : -23) + i));
  P.revs.forEach(([o, z]) => (o.position.z = z * s.rev));
  P.spoil.forEach(o => {
    o.visible = s.sp > 0.03;
    o.rotation.x = -s.sp * 0.85;
  });
  P.flaps.forEach(f => (f.visible = !cruise));
  setFlaps(P, s.fl === undefined ? 1 : s.fl);
  showTyres(P, s);
  if (P.scar) {
    const q = s.ts || 0;
    P.scar.visible = q > 0.04;
    P.scar.material.alphaTest = clamp(1 - q * 0.98, 0.04, 0.96);
  }
  const t = (s.t || 0) % 1.2;
  P.strobes.forEach(([o, k]) => (o.visible = !s.crashed && (k == 'b' ? t < 0.12 : (t > 0.55 && t < 0.6) || (t > 0.68 && t < 0.73))));
  showTorn(P, s);
  if (P.C) poseConc(P, s, cruise);
}
