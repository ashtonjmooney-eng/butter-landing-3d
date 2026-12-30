// ---------- air, engines and flight ----------
const _at = {};
function atm(h) {
  h = clamp(h, -100, 22000);
  let T_, p;
  if (h < 11000) {
    T_ = 288.15 - 0.0065 * h;
    p = 101325 * Math.pow(T_ / 288.15, 5.2559);
  } else {
    T_ = 216.65;
    p = 22632 * Math.exp((11000 - h) / 6341.6);
  }
  _at.T = T_;
  _at.p = p;
  _at.r = p / 287.05 / T_;
  _at.a = 20.0468 * Math.sqrt(T_);
  return _at;
}
const casOf = (M_, p) => {
    const q = M_ < 1 ? p * (Math.pow(1 + 0.2 * M_ * M_, 3.5) - 1) : p * ((166.92 * Math.pow(M_, 7)) / Math.pow(7 * M_ * M_ - 1, 2.5) - 1);
    return 340.29 * Math.sqrt(5 * (Math.pow(q / 101325 + 1, 2 / 7) - 1));
  },
  tasOf = (cas, h) => {
    const A = atm(h),
      p = A.p,
      a = A.a,
      qc = 101325 * (Math.pow(1 + (cas * cas) / 5 / 115797, 3.5) - 1);
    let lo = 0,
      hi = 2.6;
    for (let i = 0; i < 18; i++) {
      const m = (lo + hi) / 2;
      (m < 1 ? p * (Math.pow(1 + 0.2 * m * m, 3.5) - 1) : p * ((166.92 * Math.pow(m, 7)) / Math.pow(7 * m * m - 1, 2.5) - 1)) < qc ? (lo = m) : (hi = m);
    }
    return lo * a;
  };
const isC = () => plane && !!plane.S.conc,
  cMass = s => 88500 + (freeOn ? s.fq || 0 : 17000),
  cVref = s => 83.5 * Math.sqrt(cMass(s) / 111185),
  altOf = s => (freeOn ? gPos(s, _fv).y : Math.max(0, s.h));
const CC = { wing: 358.25, dry: 138000, cg: 0 };
const cThr = (M_, p) => {
  const f = M_ < 2.02 ? 1 - 0.35 * M_ + 0.82 * M_ * M_ : 3.64 - (M_ - 2.02) * 16;
  return CC.dry * (p / 101325) * Math.max(0.4, f);
};
const cCD0 = M_ => 0.0076 + 0.0135 * smooth(0.93, 1.1, M_) * (1 - 0.8 * smooth(1.12, 1.95, M_)),
  cK = M_ => lerp(0.3, 0.47, smooth(1, 2, M_));
// lift: a straight slope plus the vortex the wing makes at high angles
const cLs = M_ => (M_ < 1 ? 2.3 + 0.4 * M_ * M_ : 2.7 - 1.0 * clamp(M_ - 1, 0, 1.1)),
  cLv = M_ => 4.4 * Math.max(0, 1 - Math.max(0, M_ - 0.8) * 0.9),
  cCL = (a, M_) => {
    const s = Math.sign(a),
      b = Math.min(Math.abs(a), 0.46);
    return s * (cLs(M_) * b + cLv(M_) * b * b - (b > 0.33 ? (b - 0.33) * 9 : 0));
  },
  cAoA = (cl, M_) => {
    const l = cLs(M_),
      v = cLv(M_);
    return v > 0.05 ? (-l + Math.sqrt(l * l + 4 * v * Math.max(0, cl))) / (2 * v) : cl / l;
  };
function concEng(dt) {
  const S = plane.S,
    free = freeOn && g.free,
    h = altOf(g),
    A = atm(h),
    m = g.v / A.a;
  g.hA = h;
  g.gy = gndAt(g.x, g.d);
  if (!free) {
    const t = g.crashed ? 0 : g.phase == 'air' ? (g.idle ? 0.04 : clamp(0.42 + (g.p - S.trim) * 2.5, 0.1, 0.8)) : g.rev * 0.85;
    g.th += clamp(t - g.th, -dt * 0.5, dt * 0.5);
  }
  g.agl = Math.max(0, (g.h + low(g, 'm') - g.gy) * 3.2808);
  let ff = 0,
    egt = 0;
  const dem = g.down && g.rev > 0.05 ? Math.max(g.th, g.rev * 0.88) : g.th;
  for (let i = 1; i < 5; i++) {
    const e = 'e' + i,
      a = 'a' + i;
    let n = g[e];
    const on = g['o' + i] && (!free || g.fq > 5) && !g.crashed;
    if (!on) n = Math.max(0, n - dt * (n > 0.4 ? 0.1 : 0.035));
    else if (n < 0.6) {
      const w = n < 0.22 ? 0.028 : n < 0.27 ? 0.014 : 0.055;
      if (n < 0.24 && n + w * dt >= 0.24) ev('light', { k: i });
      n += w * dt;
    } else {
      const tg = 0.62 + 0.38 * Math.pow(clamp(dem), 0.75) + (g['a' + i] > 0.5 ? 0.01 : 0);
      n += clamp(tg - n, -dt * 0.16, dt * (n < 0.8 ? 0.13 : 0.22));
    }
    g[e] = n;
    const want = g['q' + i] && n > 0.955 && on && (!free || dem > 0.9);
    const r = g[a];
    if (want && r < 0.02 && !(g.lit > simT)) {
      g.lit = simT + 0.28;
      g[a] = 0.05;
      ev('reheat', { k: i });
    } else if (want && r >= 0.02) g[a] = Math.min(1, r + dt * 1.5);
    else if (!want) g[a] = Math.max(0, r - dt * 2.6);
    const T1 = on || n > 0.6 ? cThr(m, A.p) * Math.pow(clamp((n - 0.6) / 0.4), 1.7) + 2500 * clamp(n / 0.6) : 0;
    ff += n > 0.24 && on ? Math.max(0.3, T1 * 2.5e-5 * (1 + 0.12 * m)) * (1 + g[a] * (m > 0.8 ? 0.6 : 0.75)) : 0;
    g['T' + i] = T1 * (1 + g[a] * lerp(0.22, 0.34, smooth(0.8, 1.4, m)));
  }
  g.ff = ff;
  if (free) g.fq = Math.max(0, g.fq - ff * dt);
  CC.cg += (lerp(53.5, 59, smooth(0.9, 2, m)) - (CC.cg || 53.5)) * Math.min(1, dt * 0.05);
  if (!CC.cg) CC.cg = 53.5;
  // the sound barrier
  if (free && !g.down) {
    if (m >= 1 && g.mm < 1 && g.mm > 0 && !g.b1) {
      g.b1 = 1;
      g.tr = Math.max(g.tr, 0.42);
      ev('boom', { k: h });
      toast('Mach 1', 'Through the sound barrier');
    }
    if (m < 0.97) g.b1 = 0;
    if (m >= 2 && g.mm < 2 && g.mm > 0 && !g.b2) {
      g.b2 = 1;
      toast('Mach 2', 'Twice the speed of sound');
    }
    g.mm = m;
  }
}
const cThrust = () => g.T1 + g.T2 + g.T3 + g.T4;
// what the autothrottle aims for, as true airspeed
function cTarget(s) {
  const h = altOf(s),
    A = atm(h),
    a = A.a,
    m = s.v / a;
  if (s.fs >= 3) return cVref(s) * 1.02;
  if (s.fs == 2 || s.gs) return tasOf(Math.max(125, cVref(s) * 1.25), h);
  if (h < 2600) return tasOf(154, h);
  const rh = s.q1 || s.q2 || s.q3 || s.q4;
  if (m > 1.02 || (rh && h > 7600)) return Math.min(tasOf(270, h), 2.02 * a);
  return Math.min(tasOf(196, h), 0.95 * a);
}
function concTakeoff(dt) {
  const S = plane.S,
    tg = g.tm == 2 ? 1 : g.tm == 1 ? 0.5 : 0;
  g.th += clamp(tg - g.th, -dt * 0.6, dt * 0.6);
  if (g.landed) return;
  const m = cMass(g),
    A = atm(g.hA || 0),
    va = g.v + g.wH,
    q = 0.5 * A.r * va * va,
    M_ = va / A.a,
    cl = cCL(g.p + 0.015, M_) * 0.92;
  g.v = Math.max(0, g.v + ((cThrust() - q * CC.wing * (cCD0(M_) + 0.022 + cK(M_) * cl * cl)) / m - 0.1) * dt);
  const vr = cVref(g) * 0.985 - g.wH;
  const asy = (g.T1 + g.T2 - g.T3 - g.T4) / 6e5;
  g.yaw += -asy * dt * 0.12 * clamp(g.v / 40);
  if (g.v > vr - 8) g.q += Math.max(0, g.el) * 0.05 * dt * smooth(0.235, 0.17, g.p);
  if (g.v > vr - 6 && !g.c1) {
    g.c1 = 1;
    ev('call', { c: 'v1' });
  }
  if (g.v > vr && !g.c2) {
    g.c2 = 1;
    ev('call', { c: 'rotate' });
    toast('Rotate', matchMedia('(pointer:coarse)').matches ? 'Drag up, smoothly, to about 13 degrees' : 'Move the mouse up, smoothly, to about 13 degrees');
  }
  if (g.tm == 2 && !g.wf && g.v > 4 && !g.o1 + !g.o2 + !g.o3 + !g.o4 > 0) {
    g.wf = 1;
    toast('Engine off', 'Start all four engines before you take off');
  }
  if (g.fs == 0 && g.tm == 2 && !g.ws) {
    g.ws = 1;
    toast('Nose is up', 'Lower it to 5° so you can see the runway');
  }
  if (g.v > 45 && q * CC.wing * cCL(g.p + 0.03, M_) > m * 9.81 * 1.0 && !g.done) {
    wxLift();
    g.phase = 'air';
    g.down = 0;
    g.landed = 0;
    g.wasUp = 1;
    g.nose = g.truck = 0;
    g.offN = 0;
    g.vs = 30;
    g.ap = 0;
    g.lift = simT;
    g.last = 1e9;
    g.idle = 0;
    g.cap = 0;
    g.p0 = 0;
    g.pk2 = 0;
  }
}
function concDyn(dt, S, H, alt, rwy) {
  const m = cMass(g),
    h = g.hA,
    A = atm(h),
    r = A.r,
    pr = A.p,
    a0 = A.a,
    M_ = g.v / a0,
    q = 0.5 * r * g.v * g.v * CC.wing,
    cr = Math.cos(g.roll),
    gam = Math.asin(clamp(g.vs / (196.85 * Math.max(40, g.v)), -0.9, 0.9)),
    V = cVref(g);
  const cln = (m * 9.81) / q,
    aL = cAoA(Math.min(cln, 0.98), M_),
    sl = clamp(150 / g.v, 0.2, 1.05);
  let u = 0.5 - my;
  if (g.pa) {
    // autopilot: climb on the speed schedule, level through Mach 1, then climb again as the fuel burns off
    const cs = casOf(M_, pr),
      tc = h < 2600 ? 154 : 196;
    let w;
    if (g.fs > 1 && alt > 1200) setFlap(0);
    if (h < 8300 && M_ < 1) w = clamp((cs - tc) * 230 + 4300, -200, 4600);
    else if (M_ < 1.7) w = clamp((cs - 247) * 170, 60, 3800);
    else w = clamp(Math.max((M_ - 1.95) * 26000, (cs - 257) * 170), 60, 3800);
    if (h > 16900) w = clamp((17100 - h) * 3, -600, 400);
    if (M_ > 2.03) w = Math.max(w, 600);
    g.pw = (g.pw || 0) + clamp(w - (g.pw || 0), -500 * dt, 500 * dt);
    const e = (g.pw - g.vs) / (196.85 * g.v);
    g.ui = clamp((g.ui || 0) + e * dt * 1.4, -0.25, 0.25);
    u = clamp((e * 3 + g.ui) / sl, -0.42, 0.42);
  }
  const fl = alt < 60 && g.ap > 0.5 ? 0 : 0,
    up = (u > 0 ? u * 0.3 + (2 * u) ** 3 * 0.07 : u * 0.34) * sl,
    upS = u > 0 ? u * 0.24 + (2 * u) ** 3 * 0.1 : u * 0.22,
    tp = lerp(aL + up, S.trim + upS, g.ap);
  const wn = H.w * lerp(1, 0.75, clamp(M_ - 1));
  g.q += (wn * wn * (tp - g.p) - 1.9 * wn * g.q) * dt;
  g.p += g.q * dt;
  // thrust
  const cas = casOf(M_, pr);
  let tgt = cTarget(g);
  const flare = g.ap > 0.6 && alt < 35 && rwy < 700;
  if (flare && !g.idle) {
    g.idle = 1;
    if (g.tm == 1) {
      g.tm = 0;
      cfgHud(g, 1);
    }
  } else if (alt > 90) g.idle = 0;
  const al = g.p - gam,
    cl = cCL(al, M_),
    br = g.sp * (1 - smooth(0.9, 1.2, M_) * 0.7),
    D = q * (cCD0(M_) + cK(M_) * cl * cl + 0.021 * g.gr + 0.0035 * clamp(g.fl * 4 - 1, 0, 2) * 0.5 + br * 0.03) + br * 42000 * (pr / 101325) * 2;
  let av = 0;
  for (let i = 1; i < 5; i++) if (g['e' + i] > 0.6) av += cThr(M_, pr);
  const rh = g.q1 || g.q2 || g.q3 || g.q4;
  const w =
    g.tm == 2
      ? 1
      : g.tm == 0
        ? 0
        : clamp(Math.pow(clamp((D + m * (clamp((tgt - g.v) * 0.22, -1.5, 1.4) + 9.81 * Math.sin(gam))) / Math.max(1, av)), 0.62) * 1.02);
  const wantR = g.tm == 1 && rh && h > 7000 && M_ < 1.72 && g.v < tgt - 4;
  g.th += clamp((wantR ? 1 : w) - g.th, -dt * 0.5, dt * 0.45);
  if (g.tm == 1 && M_ > 1.72 && rh && !g.rx) {
    g.rx = 1;
    for (let i = 1; i < 5; i++) g['q' + i] = 0;
    toast('Mach 1.7', 'Reheat off. From here she accelerates on dry power');
    cfgHud(g, 1);
  }
  const aF = (cThrust() * Math.cos(al) - D) / m - 9.81 * Math.sin(gam),
    dp = g.p - S.trim,
    aS = (g.idle ? -0.95 - Math.max(0, dp) * 7 : clamp((V - g.v) * 0.35, -1.6, 2) - Math.max(0, dp - 0.115) * 14) - g.sp * (g.idle ? 1.3 : 0.5);
  g.v += lerp(aF, aS, g.tm == 2 ? 0 : g.ap) * dt;
  g.v = clamp(g.v, 48, 2.25 * a0);
  // flight path
  const L = q * cl * cr,
    k = M_ > 1 ? 1.8 : 1,
    dg = ((L - m * 9.81 * Math.cos(gam)) / (m * g.v)) * k,
    gust = Math.sin(simT / 0.7) * Math.sin(simT / 1.9) * 50 * smooth(3000, 300, alt),
    lt = dp < 0.115 ? dp : 0.115 - Math.min(0.115, (dp - 0.115) * 0.75),
    vS = lt * 9000 - 10 * (V - g.wmZ) - (V - g.v) * 32 - g.sp * 800 + (alt < 30 ? (30 - alt) * S.ge : 0) + gust + g.wV,
    vF = clamp(g.vs + (dg * 196.85 * g.v * Math.cos(gam) + g.wV * 0.8) * dt, -24000, 16000);
  g.vs = lerp(vF, g.vs + (vS - g.vs) * Math.min(dt * H.vs, 1), g.ap);
  if (alt < 120 && g.ap < 0.5 && g.vs < -600) g.vs += (120 - alt) * 3 * dt;
  const st = clamp((al - 0.29) / 0.05);
  if (st > 0.1 && alt > 60 && g.ap < 0.5 && (!g.wst || simT - g.wst > 3)) {
    g.wst = simT;
    ev('call', { c: 'stall' });
    toast('Stick shaker', 'Lower the nose and add thrust');
  }
  // the limits a crew would watch
  if ((M_ > 2.06 || cas > 283) && (!g.wv || simT > g.wv)) {
    g.wv = simT + 5;
    toast('Overspeed', M_ > 2.06 ? 'Mach 2.04 is the limit. Climb or reduce thrust' : 'Climb or reduce thrust');
    for (let i = 0; i < 3; i++) beep(1900, 0.09, i * 0.16);
  }
  if (g.fs > 0 && cas > (g.fs > 2 ? 141 : 170) && (!g.wn || simT > g.wn)) {
    g.wn = simT + 14;
    toast('Raise the nose', `Too fast for this nose setting${bind.flapB ? ' (' + keyName(bind.flapB) + ')' : ''}`);
  }
  const mz = mx - 0.5,
    dz = Math.sign(mz) * Math.max(0, Math.abs(mz) - 0.03),
    rt = clamp(dz * lerp(1.5, 0.86, g.ap), -0.62, 0.62);
  g.roll += (rt + wxRoll() - g.roll) * Math.min(dt * H.vs * lerp(0.95, 1.2, g.ap), 1);
  const asy = (g.T1 + g.T2 - g.T3 - g.T4) / 6e5,
    yr = ((-9.81 * Math.tan(g.roll)) / g.v) * 1.55;
  g.yaw -= g.cb;
  g.yaw += lerp(yr - asy * 0.05, (-0.6 * g.roll - g.yaw) * 1.1, g.ap) * dt;
  g.yaw = wrapA(wxLat(dt, g.ap, alt));
  g.h += g.vs * 0.00508 * dt;
  const ceil = 19200 - SITES[frK(g.fr)].y;
  if (g.h > ceil) {
    g.h = ceil;
    g.vs = Math.min(g.vs, 0);
  }
  const gs = g.v * Math.cos(gam);
  g.d += (gs * Math.cos(g.yaw) + g.sl * Math.sin(g.yaw) - g.wH) * dt;
  g.x += (g.sl * Math.cos(g.yaw) + g.wX - gs * Math.sin(g.yaw)) * dt;
}
const cFuel = () => +cfg.fuel || 40;
function concInit() {
  for (let i = 1; i < 5; i++) {
    g['o' + i] = 1;
    g['e' + i] = 0.62;
    g['a' + i] = 0;
    g['q' + i] = freeOn ? 1 : 0;
    g['T' + i] = 0;
  }
  g.fq = cFuel() * 1000;
  g.pa = 0;
  g.mm = 0;
  g.rx = 0;
  g.hA = 0;
  g.ff = 0;
  g.agl = 0;
  g.gy = 0;
  CC.cg = 53.5;
  txSet(1);
  if (!freeOn) {
    g.fs = cfg.setup ? 3 : g.fs > 1 ? 1 : 0;
    g.fl = g.fs / 4;
    g.p = CS.trim;
    g.v = cVref(g);
    g.vs = -10 * g.v;
    g.th = 0.45;
    for (let i = 1; i < 5; i++) g['e' + i] = 0.86;
  } else {
    g.p = 0;
    if (cfg.cst != 'rwy') {
      const hi = cfg.cst == 'm2',
        D = SITES[trip.to],
        m = new V3(0, 0, -1500 - D.len / 2).applyMatrix4(D.M[0]),
        F = SITES[trip.from],
        f = new V3(0, 0, -1500 - F.len / 2).applyMatrix4(F.M[0]),
        n = Math.hypot(m.x - f.x, m.z - f.z) || 1,
        ux = (m.x - f.x) / n,
        uz = (m.z - f.z) / n,
        R = hi ? 230000 : 90000,
        X = m.x - ux * R,
        Z = m.z - uz * R,
        I = SITES[trip.to].I[0],
        p = new V3(X, 0, Z).applyMatrix4(I),
        dv = new V3(ux, 0, uz).transformDirection(I);
      g.fr = SITES[trip.to].i * 2;
      len = D.len;
      const h = hi ? 16600 : 8800,
        a = atm(h).a;
      Object.assign(g, {
        x: p.x,
        d: -p.z,
        h: h - D.y,
        hA: h,
        yaw: Math.atan2(-dv.x, -dv.z),
        v: (hi ? 2.0 : 0.95) * a,
        mm: hi ? 2.0 : 0.95,
        vs: 0,
        p: 0.06,
        down: 0,
        phase: 'air',
        wasUp: 1,
        lift: -99,
        cp: 1,
        ca: 1,
        gs: 0,
        gr: 0,
        fs: 0,
        fl: 0,
        tm: 1,
        th: hi ? 0.8 : 0.6,
        nose: 0,
        truck: 0,
        rx: hi ? 1 : 0,
        last: 1e9
      });
      for (let i = 1; i < 5; i++) {
        g['e' + i] = 0.97;
        g['q' + i] = hi ? 0 : 1;
      }
      g.pa = 1;
      toast(
        hi ? 'Mach 2 at 54,000 feet' : 'Mach 0.95 at 29,000 feet',
        hi ? 'Autopilot is flying. Start down about 200 km out: autopilot off, thrust to Idle, nose down gently.' : 'Reheat is on. Watch her go through Mach 1.'
      );
    }
  }
}
// time compression for the long climb
let tx = 1;
const txSet = n => {
  tx = n;
  document.querySelectorAll('#segX button').forEach(b => b.classList.toggle('on', +b.dataset.i == n));
};
function engTog(i) {
  if (mode != 'fly' || paused || !isC() || g.crashed || g.done) return;
  const k = 'o' + i;
  g[k] = g[k] ? 0 : 1;
  click();
  ev(g[k] ? 'start' : 'shut', { k: i });
  toast(g[k] ? `Starting engine ${i}` : `Engine ${i} shut down`, g[k] ? 'Air on, turning. It lights at about 24% and settles at idle' : 'Fuel valve closed');
  cfgHud(g, 1);
}
function rhSet(v, i) {
  if (cvOn) return setThrust(v ? 3 : 2);
  if (mode != 'fly' || paused || !isC() || g.crashed || g.done) return;
  if (i) g['q' + i] = v === undefined ? +!g['q' + i] : v;
  else for (let k = 1; k < 5; k++) g['q' + k] = v;
  click();
  if (v === 1 && freeOn && g.th < 0.9 && g.tm != 2) toast('Reheat armed', 'It lights when the throttles are fully forward');
  cfgHud(g, 1);
}
const rhAny = () => +!!((cvOn && g.tm == 3) || g.q1 || g.q2 || g.q3 || g.q4);
function apSet(v) {
  if (mode != 'fly' || paused || !isC() || !freeOn || g.crashed || g.done) return;
  if (g.down) {
    toast('Autopilot', 'Available once you are airborne');
    return;
  }
  g.pa = v;
  g.pw = g.vs;
  g.ui = 0;
  click();
  if (v) {
    if (g.tm != 1) {
      g.tm = 1;
    }
    if (altOf(g) < 15000 && !rhAny() && g.v / atm(altOf(g)).a < 1.7) {
      for (let k = 1; k < 5; k++) g['q' + k] = 1;
      g.rx = 0;
    }
    toast('Autopilot on', 'She climbs, goes supersonic and cruises at Mach 2. You steer. Speed time up with ×2 to ×8.');
  } else toast('Autopilot off', 'You have the pitch again');
  cfgHud(g, 1);
}
// panel at the right of the screen
function concHud(s, force) {
  const C = isC();
  document.body.dataset.ac = C ? 'conc' : cvOn ? 'cat' : 'jet';
  if (!C) return;
  const A = atm(freeOn ? altOf(s) : s.h);
  $('mach').textContent = (s.v / A.a).toFixed(2);
  if (freeOn && !s.down) $('spd').textContent = Math.round(casOf(s.v / A.a, A.p) * 1.944);
  document.querySelectorAll('#segE button').forEach((b, i) => {
    const n = s['e' + (i + 1)] || 0,
      a = s['a' + (i + 1)] || 0;
    b.firstElementChild.style.height = clamp(n) * 100 + '%';
    b.firstElementChild.style.background = a > 0.3 ? 'linear-gradient(#ffe0a0,#ff6a1f)' : n < 0.6 ? '#ffb84d' : '#34c759';
    b.classList.toggle('off', !s['o' + (i + 1)]);
    b.lastElementChild.textContent = Math.round(n * 100);
  });
  if (performance.now() - (concHud.t || 0) < 120 && !force) return;
  concHud.t = performance.now();
  const r = +!!(s.q1 || s.q2 || s.q3 || s.q4);
  document.querySelectorAll('#segH button').forEach((b, i) => b.classList.toggle('on', i == r));
  document.querySelectorAll('#segP button').forEach((b, i) => b.classList.toggle('on', i == +!!s.pa));
  $('fuT').textContent = (s.fq / 1000).toFixed(1) + ' t · ' + Math.round((s.ff || 0) * 3.6) + ' t/h';
}
