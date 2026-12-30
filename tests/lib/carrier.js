// A robot pilot for the aircraft carrier, evaluated inside the page. It only uses what a player has: stick, switches, Launch.
window.CB = {
  // hold the 3.5 degree slope and the centre line. o.hi: metres too high (or too low, negative), o.x: metres to the right
  pilot(o = {}) {
    const D = 1500 + CV.aim - g.d,
      e = g.h - Math.max(0, D) * Math.tan(CV.gs) - (o.hi || 0);
    if (g.phase == 'air') {
      // the stick sets the attitude: centred it holds about 675 feet per minute, which is the slope
      my = clamp(0.5 + e * 0.03 + (g.vs + 675) / 9000, 0.25, 0.75);
      mx = clamp(0.5 - (g.x - (o.x || 0)) * 0.012 - (g.vg ? g.vg[0] * 0.05 : 0), 0.3, 0.7);
    } else my = mx = 0.5;
  },
  // wait on the catapult, press Launch, hands off until until()
  cat(until, n = 3600) {
    ready = true;
    for (let i = 0; i < n && !until(); i++) {
      if (g.cp && g.cp < 4 && simT > 1) cvLaunch();
      my = mx = 0.5;
      step(1 / 60);
    }
    return until();
  },
  fin(until, o = {}, n = 3600) {
    ready = true;
    for (let i = 0; i < n && !until(); i++) {
      this.pilot(typeof o == 'function' ? o() : o);
      step(1 / 60);
    }
    return until();
  },
  start(c) {
    cfg.cvs = c;
    reset();
    ready = true;
  },
  // fly to a heading and a height
  turn(yaw, alt, bank = 0.9) {
    const slow = g.gs || g.fs == 2,
      e = wrapA(g.yaw - yaw),
      want = clamp(e * 2.2, -1, 1) * bank,
      hv = clamp((alt - g.h) * 0.12, -12, 12) - g.vs * 0.00508;
    if (slow) {
      mx = clamp(0.5 + clamp(want, -0.5, 0.5) / 1.55, 0.15, 0.85);
      my = clamp(0.5 - hv * 0.012 - 0.02 * Math.abs(g.roll), 0.2, 0.8);
    } else {
      mx = clamp(0.5 + (want - wrapA(g.roll)) * 0.35, 0.1, 0.9);
      my = clamp(0.5 - hv * 0.02 * Math.sign(Math.cos(g.roll)), 0.12, 0.8);
    }
  },
  // a whole circuit: launch, clean up, left turn, downwind, wheels hook flaps down, left turn, approach, wire
  lap(max = 420) {
    ready = true;
    let st = 0;
    for (let i = 0; i < 60 * max && !g.done && !g.crashed; i++) {
      const up = simT - (g.lt || simT);
      if (g.phase == 'roll') {
        my = mx = 0.5;
        if (g.cp && g.cp < 4 && simT > 1) cvLaunch();
      } else if (st == 0) {
        my = mx = 0.5;
        if (up > 6) setGearSel(0);
        if (up > 10) (setFlap(0), setThrust(1), (st = 1));
      } else if (st == 1) {
        this.turn(Math.PI, 260);
        if (Math.abs(wrapA(g.yaw - Math.PI)) < 0.06) st = 2;
      } else if (st == 2) {
        this.turn(Math.PI, 260);
        if (g.d < -1200) (setFlap(2), setGearSel(1), setHook(1), (st = 3));
      } else if (st == 3) {
        this.turn(Math.PI, 260);
        if (g.d < -3000) st = 4;
      } else if (st == 4) {
        this.turn(clamp(g.x * 0.0012, -0.8, 0.8), Math.min(260, (1500 + CV.aim - g.d) * Math.tan(CV.gs)), 0.5);
        if (Math.abs(g.x) < 25 && Math.abs(wrapA(g.yaw)) < 0.06) st = 5;
      } else this.pilot();
      step(1 / 60);
    }
    return { st, phase: g.phase, wire: g.wire, fpm: Math.round(g.fpm), grade: g.grade, notes: g.notes };
  }
};
