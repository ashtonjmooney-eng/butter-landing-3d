// ---------- flying from the carrier: F-14 flight, catapult launch, hook and wires ----------
// Everything is worked out in the landing frame, in which the ship stands still: x to the right of the angled deck, d along it (the ramp is at 1500), h above
// the mean deck. The ship's speed is part of the wind (she steers so that the wind comes straight down the angled deck).
// Air: a point mass with real numbers. Mass 24.5 t, wing 52.5 m2, two engines of 60 kN dry and 107 kN with afterburner.
// Gear down (landing): the stick sets pitch and bank, slow and heavy, as in the landing sim. Gear up: the stick asks for g and for a roll rate.
const F14 = { m: 24500, A: 52.5, dry: 120e3, ab: 95e3, on: 0.187, trim: 0.138, w: 2.05 },
  CVW = 13.4, // wind over the deck, m/s (26 knots)
  CPN = ['', 'taxi', 'hook-up', 'ready', 'salute', 'stroke', 'away'];
Object.assign(HV, { F14: { v: 70.5, w: 2.05, vs: 1.9, tau: 0.5, br: 3.4 } });
const fV = new V3(),
  fF = new V3(),
  fU = new V3(),
  fR = new V3(),
  fA = new V3(),
  fT = new V3(),
  fQ = new T.Quaternion(),
  fE = new T.Euler(0, 0, 0, 'YXZ');
const cvAxes = () => {
  fQ.setFromEuler(fE.set(g.p, g.yaw, -g.roll, 'YXZ'));
  fF.set(0, 0, -1).applyQuaternion(fQ);
  fU.set(0, 1, 0).applyQuaternion(fQ);
  fR.set(1, 0, 0).applyQuaternion(fQ);
};
// point of the aircraft (model metres) in the landing frame
const cvPt = (x, y, z, o = new V3()) => o.set(x, y, z).applyQuaternion(fQ).add(fT.set(g.x, g.h, -g.d));
const cvHookTip = (s, o = new V3()) => {
  const a = -0.075 + s.hk * 1.14 - (s.hb || 0);
  return o.set(0, 1.96 - Math.sin(a) * 2.5 - 0.12 * Math.cos(a), TCN + 16.7 + Math.cos(a) * 2.5);
};
// track of catapult i in the landing frame: start, direction, length, heading
const cvTrack = i => {
  const [a, b] = CV.cats[i],
    A = cvL(...a),
    B = cvL(...b),
    L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  return { A, u, L, yaw: Math.atan2(-u[0], -u[1]) };
};
const BAR = 0.82; // the launch bar reaches this far in front of the nose wheel
// put the aircraft on its catapult with the shuttle s metres down the track
function cvOnTrack(s) {
  const t = cvTrack(g.ct - 1),
    b = s - BAR + TS.nzG;
  g.x = t.A[0] + t.u[0] * b;
  g.d = -(t.A[1] + t.u[1] * b);
  g.yaw = t.yaw;
}
function cvInit() {
  const cat = cvCatN();
  Object.assign(g, { fs: cat ? 2 : 2, fl: 1, sm: 1, gs: 1, gr: 1, hm: 1e9, d0: 0, sw: 20, wk: 9, wu: 1, cv: 1, tl: 0, ga: [0, 0, 0, 0], pass: 0, gm: 0 });
  if (cat) {
    Object.assign(g, { ct: cat, cp: 1, cq: 0, cs: 0, tx0: -11, phase: 'roll', down: 1, v: 2.6, vs: 0, p: 0, ext: 0, next: 0, hs: 0, hk: 0, tm: 0, th: 0, en1: 0.15, en2: 0.15 });
    cvOnTrack(g.tx0);
    g.h = -low(g) + cvY(g.x, g.d, 0);
    ready = true;
  } else cvFinal(cfg.cvs == 'far' ? 5600 : 1500);
  g.last = 1e9;
  toast(
    cat ? `Catapult ${g.ct}` : 'Hook, wheels and flaps are down',
    cat ? 'The yellow shirt guides you on. The launch bar locks into the shuttle by itself.' : 'Keep the amber ball level with the green lights. Aim for the third wire.'
  );
}
// place the jet on the slope, D metres behind the wires' aim point
function cvFinal(D) {
  Object.assign(g, { phase: 'air', down: 0, landed: 0, ct: 0, cp: 0, cs: 0, jb: 0, lb: 0, wi: 0, wp: 0, wu: 1, wk: 9, wo: 0, hs: 1, hk: 1, hb: 0, gs: 1, gr: 1, fs: 2, fl: 1, sm: 1, ext: 1, next: 1, sw: 20, tm: 1, ab1: 0, ab2: 0, roll: 0, yaw: 0, p: F14.trim, q: 0, x: 0, lt: 0, bolt: 0, ga: [0, 0, 0, 0], pass: 0, wrd: 0, tdT: 0, done: 0 });
  g.d = 1500 + CV.aim - D;
  g.h = D * Math.tan(CV.gs);
  g.th = 0.3;
  g.en1 = g.en2 = 0.42;
  const v = 70.6,
    s = (v - CVW) * Math.tan(CV.gs);
  g.va = new V3(0, -s, -Math.sqrt(v * v - s * s));
  g.v = v;
  g.vs = -s / 0.00508;
  g.rt = [0, 0, 0];
}
const cvRho = h => Math.exp(-Math.max(0, h) / 9300);
// thrust in newtons at power n, burner a
const cvThrust = (n, a, h, M) => (4e3 + (F14.dry - 4e3) * Math.pow(clamp((n - 0.15) / 0.85), 1.25) + F14.ab * a) * Math.pow(cvRho(h), 0.75) * (1 + 0.22 * Math.max(0, M - 0.3));
// lift and drag numbers at angle of attack a
function cvAero(a, M) {
  const k = clamp((g.sw - 20) / 48),
    c0 = 0.02 + 0.55 * g.fl,
    ca = lerp(4.9, 3.2, k),
    as = lerp(0.3, 0.38, k);
  let cl = c0 + ca * Math.min(a, as) + (a > as ? (a - as) * 0.9 : 0);
  if (a > as + 0.22) cl -= (a - as - 0.22) * 3.2;
  if (a < -0.22) cl = c0 - 0.22 * ca + (a + 0.22);
  cl *= 1 - g.sp * 0.5;
  const cd =
    0.021 + 0.045 * g.gr + 0.038 * g.fl + 0.006 * g.hk + 0.06 * g.sb + 0.05 * g.sp + 0.03 * smooth(0.92, 1.1, M) * (1 - 0.35 * k) + lerp(0.066, 0.17, k) * cl * cl + Math.max(0, a - as) * 0.9;
  return [cl, cd];
}
// the lever follows the selected power, the engines follow the lever
function cvEngines(dt, want) {
  const t = g.tm == 3 ? 2 : g.tm == 2 ? 1 : g.tm == 0 ? 0 : want;
  g.th += clamp(t - g.th, -dt * 1.1, dt * 1.3);
  for (const i of [1, 2]) {
    const n = 0.15 + 0.85 * Math.min(1, g.th),
      e = 'en' + i,
      a = 'ab' + i;
    g[e] += clamp((n - g[e]) * 2.6, -0.4, 0.16 + 0.42 * g[e]) * dt;
    const b = g.th > 1.02 && g[e] > 0.93 ? clamp((g.th - 1) * 1.02) : 0,
      was = g[a];
    // the second engine lights a moment after the first
    if (!(b && i == 2 && g.ab1 < 0.25)) g[a] += clamp(b - g[a], -dt * 2.6, dt * 1.5);
    if (was < 0.05 && g[a] >= 0.05 && b) ev('reheat', { k: i });
  }
}
function cvAuto(dt, S, A) {
  // wing sweep follows the Mach number, as the real computer did it; landing gear or flaps keep the wings forward
  const M = g.mch || 0,
    sw = g.gs || g.fs ? 20 : M < 0.42 ? 20 : lerp(20, 68, smooth(0.42, 0.98, M));
  g.sw += clamp(sw - g.sw, -8 * dt, 8 * dt);
  g.fl += clamp(g.fs / 2 - g.fl, -0.16 * dt, 0.16 * dt);
  if (!g.down && g.gr != g.gs) {
    g.gr += clamp(g.gs - g.gr, -0.2 * dt, 0.2 * dt);
    if (Math.abs(g.gr - g.gs) < 1e-6) {
      g.gr = g.gs;
      ev('gear', { k: g.gs ? 1 : 2 });
    }
  }
  const hk = g.hs ? 1 : 0;
  if (g.hk != hk) {
    g.hk += clamp(hk - g.hk, -0.55 * dt, 0.9 * dt);
    if (Math.abs(g.hk - hk) < 1e-6) g.hk = hk;
  }
  const sb = g.sm == 2 ? 0.5 : g.sm == 3 ? 1 : 0,
    sp = g.sm == 1 && g.down && g.cp == 0 && g.th < 0.4 ? 1 : 0;
  g.sb += clamp(sb - g.sb, -0.7 * dt, 0.7 * dt);
  g.sp += (sp - g.sp) * Math.min(1, dt * 4);
}
// ---- in the air
function cvAir(dt, S) {
  const V = g.va,
    t = simT,
    up = 0.5 - my;
  cvAxes();
  const v = Math.max(5, V.length()),
    H = g.h + 19.5,
    rho = 1.225 * cvRho(H),
    M = (g.mch = v / (340 - 0.0036 * Math.min(H, 11000))),
    a = Math.atan2(-V.dot(fU), V.dot(fF)),
    b = Math.asin(clamp(V.dot(fR) / v, -1, 1)),
    qS = 0.5 * rho * v * v * F14.A,
    W = F14.m * 9.81,
    [cl, cd] = cvAero(a, M),
    L = qS * cl,
    pa = g.gs || g.fs == 2, // landing: the stick sets the attitude
    gam = Math.asin(clamp(V.y / v, -1, 1));
  g.aoa = a;
  g.al = pa ? clamp((a - F14.on) / 0.026, -2, 2) * -1 : 0; // below 0: slow, above 0: fast
  // automatic throttle: holds the angle of attack on the approach, the speed when clean
  const Tm = cvThrust(1, 0, H, M),
    vt = pa ? HV.F14.v * (1 + 0.24 * (1 - g.fl)) : g.vh || 150,
    acc = pa ? clamp((vt - v) * 0.3 + (a - F14.on) * 9 * g.fl, -2.2, 3.4) : clamp((vt - v) * 0.25, -3, 4),
    need = (F14.m * (acc + 9.81 * Math.sin(gam)) + qS * cd) / Math.max(0.6, Math.cos(a)),
    want = Math.pow(clamp((need - 4e3) / Math.max(1e4, Tm - 4e3)), 0.8);
  cvEngines(dt, want);
  const Th = (cvThrust(g.en1, g.ab1, H, M) + cvThrust(g.en2, g.ab2, H, M)) / 2;
  // attitude
  if (pa) {
    const since = g.lt ? t - g.lt : 99,
      base = F14.trim + 0.075 * (1 - smooth(9, 16, since)) * (since < 90 ? 1 : 0),
      tp = base + (up > 0 ? up * 0.3 + (2 * up) ** 3 * 0.09 : up * 0.36) - Math.max(0, a - 0.33) * 1.4,
      w = F14.w;
    const pn = wrapA(g.p),
      rn_ = wrapA(g.roll);
    if (pn != g.p) g.p = pn;
    if (rn_ != g.roll) g.roll = rn_;
    g.q += (w * w * (tp - g.p) - 1.9 * w * g.q) * dt;
    g.q = clamp(g.q, -0.5, 0.4);
    g.p += g.q * dt;
    const tr = clamp((mx - 0.5) * 1.55, -0.8, 0.8) * (g.lt && t - g.lt < 2 ? 0.4 : 1) + wxRoll() * 0.6;
    g.rr = lerp(g.rr || 0, clamp((tr - g.roll) * 1.9, -0.9, 0.9), Math.min(1, dt * 4.5));
    g.roll += g.rr * dt;
    // bank turns the nose, the fin turns it into the airflow, the rudder pushes it aside
    const yr = (-9.81 * Math.tan(clamp(g.roll, -1.2, 1.2))) / v - 0.95 * b - g.rd * 0.17;
    g.yr += (yr - g.yr) * Math.min(1, dt * 3.2);
    g.yaw += g.yr * dt;
    g.rt = [g.rr, g.q, g.yr];
  } else {
    const r = g.rt || (g.rt = [0, 0, 0]),
      sx = g.sx,
      sy = g.sy,
      e = Math.sign(sx) * Math.pow(Math.abs(sx), 1.6),
      lv_ = fU.y > 0.3 ? Math.cos(gam) / Math.max(0.34, fU.y / Math.max(0.2, Math.cos(g.p))) : fU.y,
      gx = Math.min(6.6, (qS * 1.75) / W),
      nzc = lv_ + (sy > 0 ? Math.pow(sy, 1.5) * Math.max(0.3, gx - lv_) : sy * 2.6),
      nz = L / W;
    const P = e * lerp(1.5, 2.9, smooth(80, 200, v)),
      Q = (9.81 / v) * (nzc - fU.y + (nzc - nz) * 0.7) - Math.max(0, a - 0.36) * 5 + Math.max(0, -0.14 - a) * 5,
      Y = (9.81 / v) * fR.y - 1.3 * b - g.rd * 0.12;
    r[0] += (P - r[0]) * Math.min(1, dt * 3.6);
    r[1] += (clamp(Q, -0.4, 0.6) - r[1]) * Math.min(1, dt * 3.8);
    r[2] += (Y - r[2]) * Math.min(1, dt * 3);
    const n = Math.hypot(r[0], r[1], r[2]);
    if (n > 1e-6) fQ.multiply(new T.Quaternion().setFromAxisAngle(fT.set(r[1] / n, r[2] / n, -r[0] / n), n * dt)).normalize();
    // the same attitude can be written in two ways; take the one that is close to the last, so loops and rolls run on smoothly
    fE.setFromQuaternion(fQ, 'YXZ');
    const near = (q, o) => o + wrapA(q - o),
      A = [near(fE.x, g.p), near(fE.y, g.yaw), near(-fE.z, g.roll)],
      B = [near(Math.PI - fE.x, g.p), near(fE.y + Math.PI, g.yaw), near(-fE.z + Math.PI, g.roll)],
      df = q => Math.abs(q[0] - g.p) + Math.abs(q[1] - g.yaw) + Math.abs(q[2] - g.roll),
      C = df(A) <= df(B) ? A : B;
    [g.p, g.yaw, g.roll] = C;
    g.q = r[1];
    g.yr = r[2];
    g.rr = r[0];
  }
  // forces
  cvAxes();
  const vh = fV.copy(V).divideScalar(v),
    lf = fA.copy(fU).addScaledVector(vh, -fU.dot(vh)).normalize(),
    ax = new V3()
      .addScaledVector(lf, L)
      .addScaledVector(vh, -qS * cd)
      .addScaledVector(fF, Th)
      .addScaledVector(fR, -qS * 0.75 * b)
      .divideScalar(F14.m);
  g.nz = clamp(ax.dot(fU) / 9.81, -4, 9);
  g.nx += (clamp(ax.dot(fF) / 9.81, -3, 3) - g.nx) * Math.min(1, dt * 6);
  ax.y -= 9.81;
  V.addScaledVector(ax, dt);
  // rough air shakes the wings, and gusts push
  V.x -= (g.wdX || 0) * 0;
  g.v = V.length();
  // the ship leaves a hole in the air behind her: first a little lift, then a sink just before the ramp
  const s = cvH(g.x, -g.d),
    bz = s[1] - 333.5,
    bur = bz > 0 && bz < 700 && Math.abs(s[0]) < 60 && g.h < 70 ? (-0.8 * Math.exp(-(((bz - 120) / 90) ** 2)) + 0.6 * Math.exp(-(((bz - 430) / 150) ** 2))) * (1 - smooth(30, 60, Math.abs(s[0]))) : 0,
    gx_ = V.x + g.wX,
    gy_ = V.y + g.wV * 0.00508 * 0.6 + bur,
    gz_ = V.z + g.wH;
  g.x += gx_ * dt;
  g.h += gy_ * dt;
  g.d -= gz_ * dt;
  g.vs = gy_ / 0.00508;
  g.vg = [gx_, gy_, gz_];
  g.ux = gx_;
  g.uz = gz_;
  g.ext += (1 - g.ext) * Math.min(dt * 2.5, 1);
  g.next += (1 - g.next) * Math.min(dt * 2.5, 1);
  g.spin += ((g.v * dt) / S.tr) * clamp(1 - (t - (g.lt || 0)) / 6) * (g.lt ? 1 : 0);
  if (g.h > 14000) {
    g.h = 14000;
    V.y = Math.min(0, V.y);
  }
  // shaking near the stall and at high g
  g.tr = Math.max(g.tr, 0.28 * smooth(0.29, 0.42, a) * clamp(v / 90) + 0.1 * smooth(5, 7, g.nz));
  cvCalls(a);
  cvTouch(S);
}
// ---- what the aircraft can hit
const CVHIT = [
  [0, 1.4, -10.6],
  [0, 0.95, -5],
  [0, 0.95, 1],
  [-1.4, 1.1, 6],
  [1.4, 1.1, 6]
];
function cvTouch(S) {
  const t = simT;
  // the hook first: it hangs below and behind the wheels
  cvHook(0);
  if (g.phase != 'air') return;
  const sw = ((g.sw - 20) / 57.3) * 0.9,
    pts = [...CVHIT, [-9.5 * Math.cos(sw), 2.1, 0.5 + 9.5 * Math.sin(sw)], [9.5 * Math.cos(sw), 2.1, 0.5 + 9.5 * Math.sin(sw)]],
    o = new V3();
  const dive = n => {
    g.notes = [n];
    g.fpm = Math.round(Math.max(0, -g.vs));
    startCrash();
  };
  for (const q of pts) {
    cvPt(...q, o);
    const k = cvH(o.x, o.z),
      y = cvY(o.x, -o.z, t);
    if (o.y < CV.sea + 0.3) return dive(g.wrd ? 'Rolled off the deck into the sea' : 'Came down in the sea');
    if (cvDeck(k[0], k[1], 0.4)) {
      if (o.y < y - 0.4) return dive(k[1] > 318 && Math.cos(g.yaw) > 0.3 ? 'Ramp strike: too low' : "Hit the ship's side");
      const [x0, x1, z0, z1] = CV.isl;
      if (k[0] > x0 - 1 && k[0] < x1 + 1 && k[1] > z0 - 3 && k[1] < z1 + 9 && o.y < (Math.hypot(k[0] - 25.6, k[1] - z0 - 20) < 4 ? 44 : k[1] > z1 ? 15 : 15.5)) return dive('Hit the island');
      if (o.y < 4.4) for (const [, x, z] of CVPARK) if (Math.hypot(k[0] - x, k[1] - z) < 6) return dive('Hit a parked jet');
    }
  }
  // wheels on the deck
  const c = cvH(g.x, -g.d),
    lo = low(g),
    y = cvY(g.x, g.d, t);
  if (!cvDeck(c[0], c[1], -0.2)) return;
  if (g.h + lo > y) return;
  if (g.gr < 0.985) {
    g.h = y - lo;
    g.notes = ['Landed with the gear up'];
    g.fpm = Math.round(Math.max(0, -g.vs));
    startCrash(0, g.vs > -500 ? 0.16 : 0.6);
    return;
  }
  cvDown(S);
}
// speed over the deck from the air speed, and back
const cvToDeck = () => {
  const [x, , z] = g.vg,
    s = Math.sin(g.yaw),
    c = Math.cos(g.yaw);
  g.v = Math.max(0, -x * s - z * c);
  g.lv = x * c - z * s;
};
const cvToAir = () => {
  const s = Math.sin(g.yaw),
    c = Math.cos(g.yaw);
  g.vg = [-s * g.v + c * g.lv, 0, -c * g.v - s * g.lv];
  g.va = new V3(g.vg[0] - g.wX, 0, g.vg[2] - g.wH);
  g.phase = 'air';
  g.down = 0;
  g.v = g.va.length();
  g.rr = 0;
  g.rt = [0, g.q, 0];
};
function cvDown(S) {
  const f = (g.fpm = Math.round(Math.max(0, -g.vs)));
  cvToDeck();
  g.phase = 'roll';
  g.down = 1;
  g.tdT = simT;
  g.nose = 0;
  g.lt = 0;
  g.ev = (-Math.max(0.5, f / 196.85) / S.ext) * 0.62;
  g.q -= 0.12 + f / 6000;
  g.notes = [];
  g.a0 = g.d - 1500;
  g.tr = clamp(0.2 + f / 1800);
  ev('touch', { r: f < 500 ? 1 : f < 900 ? 2 : 4, fpm: f });
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) puff('tyre', g.x + s * S.track + R1(0.5), cvY(g.x, g.d, simT) + 0.3, -g.d + R1(1.2) + i * 0.12, R1(1.5), 0.6 + Math.random() * 1.6, CVW * 0.5 + g.v * 0.05, 0.7 + f / 1100, 1.4);
  for (const s of [-1, 1]) {
    mark('w' + s, g.x + s * S.track, -g.d + 3, 0.26, RUB, 0.1);
    mark('w' + s, g.x + s * S.track, -g.d - 1, 0.26, RUB, 0.6);
  }
  const bad = Math.abs(wrapA(g.roll)) > 0.3 ? 'Wing low' : f > 1750 ? 'Came down too hard' : Math.abs(wrapA(g.yaw)) > 0.45 ? 'Landed across the deck' : g.p < -0.03 ? 'Nose wheel first' : '';
  if (bad) {
    g.notes = [bad];
    startCrash(0, 1);
    return;
  }
  if (g.p > S.ta + 0.045) tailHit(0.3);
  // on every landing the pilot goes to full power, in case the hook misses
  if (g.tm < 2) {
    g.tm = 2;
    cfgHud(g, 1);
  }
}
// ---- the hook. Its tip hits the deck, bounces, and catches a wire if it passes low enough
function cvHook() {
  cvAxes();
  const t = simT,
    o = cvPt(...cvHookTip({ hk: g.hk, hb: 0 }, new V3()).toArray(), new V3()),
    k = cvH(o.x, o.z),
    on = cvDeck(k[0], k[1]),
    y = on ? cvY(o.x, -o.z, t) : -99,
    free = o.y - y; // height of the tip if nothing held it up
  if (g.hk < 0.6 || !on) {
    g.hz = Math.max(0.02, free);
    g.hbv = 0;
    g.hb = 0;
    g.ht = -o.z;
    return;
  }
  const dt = Math.max(1e-4, t - (g.hT || t - 1 / 60)),
    lim = Math.max(free, 0.02);
  if (g.hz === undefined || g.hz > 3) g.hz = lim;
  if (free > 0.02 && !g.hbv && g.hz >= free - 0.02) g.hz = free;
  else {
    // thrown up by the deck, pushed down by its shock absorber
    if (g.hz >= 0.05 || g.hbv > 0) g.hbv = (g.hbv || 0) - 46 * dt;
    g.hz += (g.hbv || 0) * dt;
    if (g.hz <= lim) {
      const hit = Math.max(0, -(g.hbv || 0), g.hz < 0.021 && !g.hdn ? -g.vs * 0.00508 : 0);
      g.hz = lim;
      if (hit > 0.7) {
        g.hbv = hit * 0.34;
        ev('hook', { k: clamp(hit / 5) });
      } else g.hbv = 0;
    }
  }
  if (free <= 0.02 && !g.hdn) {
    g.hdn = 1;
    g.hz = 0.02;
    g.hbv = Math.max(0.35, -g.vs * 0.00508 * 0.36);
    ev('hook', { k: 1 });
    for (let i = 0; i < 26; i++) puff('spark', o.x + R1(0.1), y + 0.05, o.z, R1(3), 1 + Math.random() * 3, 6 + Math.random() * 14, 0.4, 0.5);
  }
  g.hT = t;
  // the angle that lifts the tip to that height
  const need = g.hz - free;
  g.hb = need > 0 ? clamp(need / 2.05, 0, 1.0) * (1 + 0.25 * clamp(need / 2)) : 0;
  const d = -o.z,
    was = g.ht === undefined ? d : g.ht;
  g.ht = d;
  if (g.hdn && !g.wi && (g.down || free < 0.3)) {
    if (g.hz < 0.05 && g.v > 8 && Math.random() < 0.75) puff('spark', o.x + R1(0.08), y + 0.04, o.z, R1(1.5), 0.4 + Math.random() * 1.6, 3 + Math.random() * 8, 0.3, 0.45);
  }
  if (g.wi || g.bolt == 2 || (!g.down && g.gr < 0.98)) return;
  for (let i = 0; i < 4; i++) {
    const w = 1500 + CV.wires[i];
    if (was < w && d >= w && Math.abs(o.x) < CV.wb - 1.4) {
      if (g.hz < 0.135 && Math.cos(g.yaw) > 0.8) return cvCatch(i, o);
      g.miss = (g.miss || 0) + 1;
    }
  }
}
function cvCatch(i, o) {
  if (g.phase == 'air') {
    if (g.h + low(g) > cvY(g.x, g.d, simT) + 1.6) return;
    cvDown(TS);
    if (g.phase != 'roll') return;
  }
  g.wi = i + 1;
  g.wire = i + 1;
  g.wk = 0;
  g.wp = 0;
  g.wq = o.x;
  g.wh = 0.1;
  g.wu = 1;
  g.wx0 = o.x;
  g.hbv = 0;
  // the engine below the deck is set for the weight: it lets out the same length of rope at any speed
  const Lm = 93,
    e = Math.sqrt(Lm * Lm + CV.wb * CV.wb) - CV.wb;
  g.wf = (0.5 * g.v * g.v + 3.6 * Lm) / e;
  ev('trap', { k: 1, i });
  toast('');
  g.tr = 1;
  card(`<b style="color:#69db7c">Wire ${i + 1}</b><small>${['The first wire', 'The second wire', 'The third wire, just right', 'The fourth wire'][i]}</small>`, '#69db7c', i == 2);
  g.cardT = simT + 2.4;
}
// ---- on the deck
function cvRoll(dt, S) {
  const t = simT,
    c = Math.cos(g.yaw),
    s = Math.sin(g.yaw);
  if (g.cp && g.cp < 6) return cvCatStep(dt, S);
  const air = g.v + g.wH * c,
    M = air / 340,
    H = 20;
  g.mch = M;
  cvEngines(dt, 0);
  const Th = (cvThrust(g.en1, g.ab1, H, M) + cvThrust(g.en2, g.ab2, H, M)) / 2,
    qS = 0.5 * 1.225 * Math.max(0, air) ** 2 * F14.A,
    a = g.p,
    [cl, cd] = cvAero(a, M),
    L = qS * cl,
    N = clamp(1 - L / (F14.m * 9.81));
  g.aoa = a;
  g.brk += ((input.brk || (g.stp && !g.cp) ? 1 : 0) - g.brk) * Math.min(dt * 5, 1);
  let ax = (Th - qS * cd) / F14.m - 9.81 * N * (0.018 + g.brk * 0.34 * wxGrip()) * Math.sign(g.v || 1),
    ay = 0;
  // the wire. Both halves pull along themselves with the same force, so the pull grows as the V closes
  if (g.wi && g.hs && g.wu > 0.9) {
    cvAxes();
    const o = cvPt(...cvHookTip({ hk: g.hk, hb: g.hb }, new V3()).toArray(), new V3()),
      p = Math.max(0, -o.z - 1500 - CV.wires[g.wi - 1]),
      l1 = Math.hypot(p, CV.wb + o.x),
      l2 = Math.hypot(p, CV.wb - o.x),
      T1 = (g.wf / 2) * clamp(g.wk / 0.12) * (g.stp ? 0 : 1) * (1 + 6 * smooth(101, 108, p));
    g.wp = p;
    g.wq = o.x;
    g.wh = clamp(o.y - cvY(o.x, -o.z, t), 0.06, 1.2);
    const pull = T1 * (p / l1 + p / l2),
      side = T1 * ((-CV.wb - o.x) / l1 + (CV.wb - o.x) / l2);
    ax -= pull * Math.sign(Math.max(0.01, g.v));
    ay += side * 0.55;
    // the pull at the tail also swings the nose toward the way it is being held
    g.yr += (-(side * 0.03) - Math.sin(g.yaw) * pull * 0.09 - g.yr * 1.6) * dt;
    g.tr = Math.max(g.tr, 0.55 * clamp(pull / 25));
  } else g.yr += (-g.rd * 0.22 * smooth(1, 14, g.v) - g.yr) * Math.min(1, dt * 4);
  if (g.wi) g.wk += dt;
  g.nx += (clamp(ax / 9.81, -4, 4) - g.nx) * Math.min(1, dt * 14);
  g.nz = N;
  g.v += ax * dt;
  if (g.stp) {
    // pulled back a little by the stretched rope, then at rest
    const q = t - g.stp;
    g.v = q < 1.5 ? -1.25 * Math.sin((q / 1.5) * Math.PI) : 0;
  } else if (g.v <= 0.05 && g.tdT) {
    g.v = 0;
    g.stp = t;
    g.tm = 0;
    cfgHud(g, 1);
    ev('thump', { k: 0.5 });
  } else if (g.v < 0) g.v = 0;
  // tyres hold sideways; heading and speed across the deck
  const am = 6.5 * N * wxGrip() + 0.4;
  g.lv += (clamp(-g.lv * 6, -am, am) + ay) * dt;
  g.yaw += g.yr * dt;
  g.x += (-s * g.v + c * g.lv) * dt;
  g.d += (c * g.v + s * g.lv) * dt;
  g.spin += (g.v * dt) / S.tr;
  // pitch: the wire and the brakes pull the nose down; at flying speed the tailplane holds it up
  const pc = (S.ext * 0.6) / -S.nzG,
    dk = cvMove(t)[1] * Math.cos(g.yaw);
  if (!g.wi && air > 56) {
    const tp = F14.trim * 0.8 + (0.5 - my) * 0.25;
    g.q += (F14.w * F14.w * (tp - g.p) - 1.9 * F14.w * g.q) * dt;
  } else g.q += ((g.p > pc ? -0.55 - 1.5 * Math.max(0, -g.nx) : (-0.012 * Math.max(0, -g.nx) + dk - g.p) * 60 - g.q * 9) - 0) * dt;
  g.p += g.q * dt;
  if (g.p < pc && !g.nose) {
    g.nose = 1;
    ev('thump', { k: clamp(-g.q * 4, 0.3, 1.2) });
    g.q *= 0.4;
    for (let i = 0; i < 16; i++) puff('tyre', g.x + R1(0.35), cvY(g.x, g.d - S.nzG, simT) + 0.12 + Math.random() * 0.25, -g.d + S.nzG + i * 0.16, R1(1.6), 0.3 + Math.random() * 0.9, 2 + Math.random() * 9 - 0.3 * i, 0.3 + Math.random() * 0.4, 0.35 + Math.random() * 0.8);
  }
  if (g.p < -0.022) {
    g.p = -0.022;
    g.q = Math.max(0, g.q);
  }
  g.ev += (-(g.ext - 0.45 * clamp(L / (F14.m * 9.81))) * 60 - g.ev * 9) * dt;
  g.ext = clamp(g.ext + g.ev * dt, -0.55, 1);
  g.next = clamp((Math.sin(g.p) / pc) * 1, -0.6, 1);
  const rl = Math.asin(clamp(cvMove(t)[2], -0.1, 0.1));
  g.roll += (rl - g.roll) * Math.min(1, dt * 4);
  const y = cvY(g.x, g.d, t);
  g.h = y - Math.min(low(g, 'm'), g.p < 0.02 ? low(g, 'n') : 1e9);
  g.h = Math.max(g.h, y - low(g, 'm'));
  g.vs = 0;
  cvHook();
  // the wire is drawn to where the hook is now
  if (g.wi && g.hs && g.wu > 0.9) {
    const o = cvPt(...cvHookTip({ hk: g.hk, hb: g.hb }, new V3()).toArray(), new V3());
    g.wp = Math.max(0, -o.z - 1500 - CV.wires[g.wi - 1]);
    g.wq = o.x;
    g.wh = clamp(o.y - cvY(o.x, -o.z, t) + 0.05, 0.06, 1.2);
  }
  // off the deck: flying, or falling
  const q = cvH(g.x, -g.d);
  if (!cvDeck(q[0], q[1], 0.2) || (L > F14.m * 9.81 * 1.03 && !g.wi)) {
    const fly = L > F14.m * 9.81 * 0.55;
    cvToAir();
    if (!g.cp) {
      if (!fly) g.wrd = 1;
      else {
        g.bolt = 1;
        g.lt = simT;
        g.pass++;
      }
    } else g.lt = simT;
    g.hdn = 0;
    g.hz = undefined;
    g.tdT = 0;
    g.h += 0.03;
    if (g.bolt == 1) {
      g.bolt = 0;
      ev('call', { c: 'bolter, bolter, bolter' });
      toast('Bolter: the hook missed the wires', 'Hold the climb. Turn left, fly round the ship and try again.');
    }
    return;
  }
  // stopped: hook up, the wire is pulled back, the pass is graded
  if (g.stp) {
    const e = t - g.stp;
    if (e > 1.7 && g.hs) {
      g.hs = 0;
      cfgHud(g, 1);
      ev('gear', { k: 2 });
    }
    if (e > 2.1) g.wu = Math.max(0, g.wu - dt * 2.2);
    if (e > 2.5 && g.wi) {
      g.wp = Math.max(0, g.wp - dt * (5 + 9 * smooth(2.5, 4, e)));
      if (g.wp < 0.4) {
        g.wi = 0;
        g.wk = 9;
      }
    }
    if (e > 2.6 && !g.done) cvGrade();
  }
}
// ---- the catapult
function cvLaunch() {
  if (!cvOn || !g || g.crashed || g.done || mode != 'fly' || paused) return;
  if (!g.cp || g.cp > 3) return;
  if (g.goL) return;
  g.goL = 1;
  click();
  if (g.cp == 3) cvGo();
  cfgHud(g, 1);
}
function cvGo() {
  g.tm = 3;
  g.cq0 = simT;
  cfgHud(g, 1);
  toast('Full power, afterburner', 'The holdback bar holds the jet. Watch the catapult officer.');
}
function cvCatStep(dt, S) {
  const L = cvTrack(g.ct - 1).L,
    t = simT;
  cvEngines(dt, 0);
  g.cq += dt;
  const next = n => {
    g.cp = n;
    g.cq = 0;
  };
  let nose = 0;
  if (g.cp == 1) {
    // rolls up to the shuttle, slower and slower
    const left = -g.tx0;
    g.v = clamp(left * 0.9 + 0.12, 0.12, 2.6);
    g.tx0 = Math.min(0, g.tx0 + g.v * dt);
    g.spin += (g.v * dt) / S.tr;
    g.lb += clamp((left < 4 ? 0.8 : 0) - g.lb, -dt, dt * 0.8);
    nose = -0.05 * smooth(1, 0, left);
    if (g.tx0 >= -0.005) {
      g.tx0 = 0;
      g.v = 0;
      next(2);
    }
  } else if (g.cp == 2) {
    // the bar drops into the shuttle, the holdback is fitted, the deflector rises, the shuttle takes up the slack
    const w = g.lb;
    g.lb = Math.min(1, g.lb + dt * 0.6);
    if (w < 1 && g.lb >= 1) {
      ev('latch', { k: 1 });
      toast('Launch bar locked in the shuttle', 'The blast deflector rises behind you.');
    }
    if (g.cq > 0.5) {
      if (!g.jb) ev('jbd');
      g.jb = Math.min(1, g.jb + dt * 0.42);
    }
    if (g.cq > 3.0) {
      const c = g.cs;
      g.cs = Math.min(0.16, g.cs + dt * 0.5);
      if (!c) ev('latch', { k: 0.6 });
    }
    nose = -0.35 * smooth(3, 3.4, g.cq);
    if (g.cq > 3.6) {
      next(3);
      if (g.goL) cvGo();
      else toast('Ready to launch', matchMedia('(pointer:coarse)').matches ? 'Tap Launch' : `Press ${keyName(bind.brk)} or the Launch button`);
      cfgHud(g, 1);
    }
  } else if (g.cp == 3) {
    nose = -0.35;
    // full power: the nose is pulled down on its strut and the whole jet trembles
    if (!g.goL && (g.tm > 1)) {
      g.goL = 1;
      cvGo();
    }
    if (g.goL) {
      const e = t - (g.cq0 || t);
      nose = -0.35 - 0.3 * clamp(g.en1);
      g.tr = Math.max(g.tr, 0.1 + 0.16 * g.ab1);
      // control check: stick round the corners, rudder left and right
      const w = smooth(0.6, 0.9, e) * (1 - smooth(2.6, 2.9, e));
      g.sy = lerp(g.sy, Math.sin((e - 0.7) * 5.2), w);
      g.sx = lerp(g.sx, Math.cos((e - 0.7) * 5.2) * 0.9, w);
      g.rd = lerp(g.rd, Math.sin((e - 0.7) * 6.1), w);
      if (e > 3.1 && g.en1 > 0.96 && g.ab2 > 0.85) {
        next(4);
        toast('', '');
      }
    }
  } else if (g.cp == 4) {
    nose = -0.65;
    g.tr = Math.max(g.tr, 0.26);
    if (g.cq > 1.25) {
      next(5);
      g.v = 0;
      ev('cat');
      g.tr = 0.9;
    }
  } else if (g.cp == 5) {
    // steam: hard at first, a little less as the pistons run away from it. Set for the weight: 150 knots of airspeed at the end
    const s = g.cs,
      ve = 77.5 - g.wH * Math.cos(g.yaw),
      a = (ve * ve) / (2 * (L - 0.16)),
      f = clamp(g.cq / 0.07) * (1.17 - (0.34 * s) / L);
    g.v += a * f * dt;
    g.cs = s + g.v * dt;
    g.spin += (g.v * dt) / S.tr;
    g.nx += (Math.min(4, (a * f) / 9.81) - g.nx) * Math.min(1, dt * 14);
    g.tr = Math.max(g.tr, 0.5);
    nose = -0.5;
    for (let i = 0; i < 2; i++) if (Math.random() < dt * 80) {
      const o = cvTrack(g.ct - 1),
        z = Math.random() * g.cs;
      puff('steam', o.A[0] + o.u[0] * z + R1(0.15), 0.15, o.A[1] + o.u[1] * z, R1(0.7), 0.7 + Math.random() * 1.2, CVW * 0.7, 0.8 + Math.random() * 1.1, 1.2 + Math.random() * 1.2);
    }
    if (g.cs >= L) {
      g.cs = L;
      next(6);
      ev('catend');
      g.cy = simT;
      g.lt = simT;
      g.tr = 0.8;
      g.lv = 0;
      g.q = 0.05;
      g.nose = 1;
      for (let i = 0; i < 46; i++) {
        const o = cvTrack(g.ct - 1);
        puff('steam', o.A[0] + o.u[0] * L + R1(1), 0.4, o.A[1] + o.u[1] * L + R1(2), R1(3), 1.5 + Math.random() * 4, CVW * 0.6 + R1(3), 1.5 + Math.random() * 1.4, 3.2);
      }
    }
  }
  if (g.cp < 6) cvOnTrack(g.cp == 1 ? g.tx0 : g.cs);
  if (g.cp < 5) g.nx += (0 - g.nx) * Math.min(1, dt * 5);
  const [, pt, rl] = cvMove(t);
  g.ev += (-(g.ext - (g.cp == 5 ? -0.12 : 0)) * 60 - g.ev * 9) * dt;
  g.ext = clamp(g.ext + g.ev * dt, -0.5, 1);
  g.next += (nose - g.next) * Math.min(1, dt * 8);
  g.p = Math.asin(((g.next * 0.6 - g.ext) * S.ext) / -S.nzG) + pt * Math.cos(g.yaw);
  g.roll = rl * Math.cos(g.yaw);
  g.h = cvY(g.x, g.d, t) - low(g, 'm');
  g.vs = 0;
  g.aoa = g.p;
  g.mch = (g.v + g.wH) / 340;
}
// ---- calls, help and marks during the pass
function cvCalls(a) {
  const D = 1500 - g.d, // metres to the ramp
    t = simT,
    say_ = (c, gap = 4) => {
      if (g.sayT && t - g.sayT < gap) return 0;
      g.sayT = t;
      ev('call', { c });
      return 1;
    };
  // after the launch
  if (g.lt && !g.pc && g.vs > 500 && g.h > 25) {
    g.pc = 1;
    toast('Climbing away', (bind.gear ? keyName(bind.gear) + ' raises the wheels, ' : 'Raise the wheels, ') + 'then flaps up. The wings sweep back by themselves as you speed up.');
  }
  const fin = D > -40 && D < 9000 && Math.abs(g.x) < 60 + Math.max(0, D) * 0.25 && Math.abs(wrapA(g.yaw)) < 0.6 && g.h < 900;
  g.fin = fin ? 1 : 0;
  if (!fin) {
    if (D > 200 || D < -300) g.ball = 0;
    if (g.ga[3] && D < -300) g.ga = [0, 0, 0, 0];
    g.wo = 0;
    return;
  }
  const eye = cvMeat(g.x, g.h + CV.eye[0], g.d + CV.eye[1]),
    lx = g.x / (18 + Math.max(0, D) * 0.02);
  g.mb = eye;
  if (D < 2600 && D > 250 && !g.ball && g.hs && g.gs) {
    g.ball = 1;
    ev('call', { c: 'call the ball' });
  }
  if (D < 3200 && D > 120 && (!g.gs || !g.hs || g.fs < 2) && (!g.gw || t > g.gw)) {
    g.gw = t + 6;
    const w = !g.gs ? 'Wheels are up' : !g.hs ? 'Hook is up' : 'Flaps are up';
    toast(w, !g.gs ? gearTip() : !g.hs ? `Press ${keyName(bind.hook)} to lower the hook` : `Press ${keyName(bind.flap)}`);
    ev('call', { c: !g.gs ? 'gear' : !g.hs ? 'hook' : 'flaps' });
  }
  if (D < 1250 && D > 0 && g.gs) {
    const G = g.ga;
    G[0] += Math.min(1.4, Math.abs(eye)) / 60;
    G[1] += Math.min(1.4, Math.abs(lx) * 3) / 60;
    G[2] += Math.min(1.4, Math.abs(g.al) * 0.6) / 60;
    G[3] += 1 / 60;
    const w = D < 420 ? 'c' : 'm';
    g['e' + w] = lerp(g['e' + w] || 0, eye, 0.03);
    // the landing officer talks
    if (D < 1000 && D > 160) {
      if (eye < -0.62) say_('power', 2.4);
      else if (eye > 0.85) say_("you're high", 3.6);
      else if (g.x > 5.5 + D * 0.006) say_('come left', 3.6);
      else if (g.x < -5.5 - D * 0.006) say_('right for lineup', 3.6);
    }
    if (D < 520 && D > 25 && !g.wo && (eye < -1.5 || g.vs < -1500 || Math.abs(g.x) > 13 + D * 0.03 || !g.gs)) {
      g.wo = 1;
      ev('call', { c: 'wave off, wave off' });
      toast('Wave off!', 'Full power and climb. Fly round and try again.');
    }
  }
}
// marks out of five, in the landing officer's words
function cvGrade() {
  const G = g.ga,
    n = Math.max(0.5, G[3]),
    e = [G[0] / n, G[1] / n, G[2] / n],
    w = g.wire,
    off = Math.abs(g.wx0 || 0),
    sc = 100 - e[0] * 46 - e[1] * 34 - e[2] * 16 - [0, 26, 6, 0, 10][w] - Math.max(0, off - 1.5) * 3.4 - Math.max(0, g.fpm - 900) * 0.03 - (g.wo ? 45 : 0),
    say_ = [];
  let r = g.wo ? 4 : sc > 84 ? 0 : sc > 70 ? 1 : sc > 54 ? 2 : sc > 38 ? 3 : 4;
  if (g.wo) say_.push('ignored the wave-off');
  for (const [k, q] of [
    ['em', 'in the middle'],
    ['ec', 'in close']
  ]) {
    const v = g[k] || 0;
    if (Math.abs(v) > 0.3) say_.push((Math.abs(v) > 0.65 ? '' : 'a little ') + (v > 0 ? 'high ' : 'low ') + q);
  }
  if (off > 2.2) say_.push(`${off.toFixed(1)} m ${g.wx0 > 0 ? 'right' : 'left'} of the line`);
  if (r == 0 && say_.length) r = 1;
  g.r = r;
  g.notes = say_;
  const N = ['Perfect pass', 'OK pass', 'Fair pass', 'No grade', 'Dangerous pass'][r],
    W = ['', 'first', 'second', 'third', 'fourth'][w];
  g.grade = N;
  g.done = 1;
  ev('stop');
  if (!say_.length) say_.push('on the ball all the way');
  results(N, RAT[r][1], [5, 4, 3, 2, 1][r], `${W[0].toUpperCase() + W.slice(1)} wire · ${g.fpm} ft/min`);
}
// ---- one step
function cvStep(dt, S) {
  cvAuto(dt, S);
  // shuttle and deflector go back after a launch
  if (g.cp == 6) {
    const e = simT - (g.cy || 0);
    g.cq = e;
    g.jb = Math.max(0, g.jb - dt * (e > 1.5 ? 0.5 : 0));
    g.lb = Math.max(0, g.lb - dt * 1.4);
    if (e > 4) g.cs = Math.max(0, g.cs - dt * 9);
    if (e > 5 && !g.cs && !g.jb) g.cp = g.ct = 0;
  }
  // a missed wire that still moves dies out
  if (g.phase == 'air') cvAir(dt, S);
  else if (g.phase == 'roll') cvRoll(dt, S);
  else if (g.phase == 'crash') {
    stepCrash(dt);
    if (g.wi) g.wk += dt;
  }
  if (g.cq < 90) g.cq += 0;
}
// ---- for the crash code: speed of the jet over the deck, and the sea that runs past the ship
function setHook(n) {
  if (!cvOn || mode != 'fly' || paused || g.crashed || g.done || g.wi) return;
  if (n != g.hs) {
    g.hs = n;
    click();
    ev('gear', { k: 0 });
    g.gw = simT + 4;
  }
  cfgHud(g, 1);
}
const cvVel = f => {
  const d = g.phase == 'roll' || g.down,
    s = Math.sin(g.yaw),
    c = Math.cos(g.yaw);
  return d || !g.vg ? new V3(-s * g.v + c * g.lv, -f * 0.3, -c * g.v - s * g.lv) : new V3(g.vg[0], Math.min(-1, g.vg[1]), g.vg[2]);
};
const cvFlow = (() => {
  const a = cvL(0, 0),
    b = cvL(0, 100);
  return [((b[0] - a[0]) / 100) * CV.v, ((b[1] - a[1]) / 100) * CV.v];
})();
function cvWet(b, h) {
  if (gndAt(b.pos.x, -b.pos.z) > -5) return;
  const k = Math.min(1, h * 1.6);
  b.v.x += (cvFlow[0] - b.v.x) * k;
  b.v.z += (cvFlow[1] - b.v.z) * k;
  b.v.y *= 1 - h * 1.1;
}
