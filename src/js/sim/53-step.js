// Pitch is a rotation with inertia (rate g.q). In the air the flight controls steer it; on the ground the aircraft pivots on the main wheels.
function step(dt) {
  const S = plane.S,
    H = HV[S.id];
  simT += dt;
  g.t = simT;
  if (ready || g.free) wxStep(dt);
  mouseRest(dt);
  wxFeet(dt);
  const stick = () => {
      if (held('up')) my = clamp(my - dt * 0.55);
      if (held('down')) my = clamp(my + dt * 0.55);
    },
    Vt = vref(g),
    fu = S.conc ? 0 : 1 - g.fl,
    trim = (S.trim || 0.05) + 0.05 * fu;
  if (S.cat) {
    if (g.phase == 'air' && !ready) {
      simT -= dt;
      g.t = simT;
      return;
    }
    if (g.phase != 'crash') stick();
    if (held('left')) mx = clamp(mx - dt * 0.9);
    if (held('right')) mx = clamp(mx + dt * 0.9);
    g.sy += (clamp((0.5 - my) * 2, -1, 1) - g.sy) * Math.min(dt * 13, 1);
    g.sx += (clamp((mx - 0.5) * 2, -1, 1) - g.sx) * Math.min(dt * 13, 1);
    cvStep(dt, S);
    stepEnd(dt);
    return;
  }
  if (S.conc) concEng(dt);
  const move = (a, b, r) => a + clamp(b - a, -r * dt, r * dt);
  g.fl = move(g.fl, g.fs / 4, 0.14);
  if (!g.down && g.gr != g.gs) {
    g.gr = move(g.gr, g.gs, 0.115);
    if (g.gr == g.gs) ev('gear', { k: g.gs ? 1 : 2 });
  }
  {
    const m = (a, b) => a + (b - a) * Math.min(dt * 13, 1);
    g.sy = m(g.sy, clamp((0.5 - my) * 2, -1, 1));
    g.sx = m(g.sx, +cfg.ctl || g.free ? clamp((mx - 0.5) * 2, -1, 1) : 0);
  }
  {
    const t = g.sm == 0 ? 0 : g.sm == 1 ? (g.down && (!g.free || g.landed) ? 1 : 0) : g.sm == 2 ? 0.5 : 1;
    g.sp += (t - g.sp) * Math.min(dt * lerp(1.8, 1.15, g.down ? g.sf : 0), 1); // after a soft touchdown they rise gently too
  }
  // wing: springs under lift and landing loads
  g.fv += (-(g.fx - 0.024 * (1 - g.sp * 0.8) * Math.min(1.2, (g.v / Vt) ** 2) * (g.down ? 0.35 : 1)) * 150 - g.fv * 3) * dt;
  g.fx = clamp(g.fx + g.fv * dt, -0.075, 0.075);
  if (g.phase == 'air' && g.free) airFree(dt, S, H, stick);
  else if (g.phase == 'air') {
    if (!ready) {
      g.p = S.trim || 0.05;
      g.q = 0;
      g.vs = -10 * Vt;
      g.p = trim;
      simT -= dt;
      g.t = simT;
      return;
    }
    stick();
    if (held('left')) mx = clamp(mx - dt * 0.8);
    if (held('right')) mx = clamp(mx + dt * 0.8);
    const alt = (g.h + low(g, 'm')) * 3.2808,
      u = 0.5 - my,
      tp = trim - 0.0225 * fu + (u > 0 ? u * 0.24 + (2 * u) ** 3 * 0.1 : u * 0.22),
      dp = g.p - trim,
      lift = dp < 0.115 ? dp : 0.115 - Math.min(0.115, (dp - 0.115) * 0.75);
    g.q += (H.w * H.w * (tp - g.p) - 1.9 * H.w * g.q) * dt;
    g.p += g.q * dt;
    // autothrust holds the approach speed, then closes for the flare: speed bleeds off and the wing slowly gives up lift
    if (alt < 30) g.idle = 1;
    else if (alt > 70) g.idle = 0;
    g.v +=
      ((g.idle ? -(0.42 + 0.28 * g.fl) - Math.max(0, dp) * 7 : clamp((Vt - g.v) * 0.35, -1.6, 2) - Math.max(0, dp - 0.115) * 14) -
        g.sp * (g.idle ? 1.3 : 0.5)) *
      dt;
    g.v = Math.max(g.v, H.v * 0.8);
    g.vs +=
      (lift * 9000 -
        10 * (Vt - g.wmZ) -
        (Vt - g.v) * 32 -
        g.sp * 800 +
        (alt < 30 ? (30 - alt) * (S.ge || 5) : 0) +
        Math.sin(simT / 0.7) * Math.sin(simT / 1.9) * 70 +
        g.wV -
        g.vs) *
      Math.min(dt * H.vs, 1);
    g.roll += ((+cfg.ctl ? (mx - 0.5) * 0.8 : wxAuto()) + wxRoll() - g.roll) * Math.min(dt * H.vs * 1.2, 1);
    g.yaw = -g.roll * 0.2;
    g.yaw = wxLat(dt, 1, alt);
    g.h = Math.min(g.hm, g.h + g.vs * 0.00508 * dt);
    g.d += (g.v * Math.cos(g.cb) + g.sl * Math.sin(g.cb) - g.wH) * dt;
    g.x = clamp(g.x + (Math.sin(g.roll) * g.v * 0.6 + g.dl) * dt, -150, 150);
    g.tl = hangTilt(S) * smooth(0.55, 1, g.gr);
    if (alt < 700 && !g.gs && simT > g.gw) {
      g.gw = simT + 4.2;
      if (alt < 500) ev('call', { c: 'gear' });
      toast('Landing gear is up', gearTip() + ' now.');
    }
    for (const a of CALLS)
      if (alt <= a && g.last > a) {
        ev('call', { c: CALLN[a] || String(a) });
        if (a == 20 && plane.type != 1 && plane.type != 3 && plane.type != 6) g.retard = simT + 0.62;
      }
    if (g.retard && simT > g.retard) {
      g.retard = 0;
      ev('call', { c: 'retard' });
    }
    g.last = alt;
    if (alt > 60 && alt < 900 && (!g.warn || simT > g.warn)) {
      if (g.vs < -1650) {
        ev('call', { c: 'pull up' });
        g.warn = simT + 1.7;
      } else if (g.vs < -1200) {
        ev('call', { c: 'sink rate' });
        g.warn = simT + 2.4;
      } else if (Math.abs(g.roll) > 0.38) {
        ev('call', { c: 'bank angle' });
        g.warn = simT + 2.6;
      }
    }
    if (g.d > 1700 + len) {
      toast('Go around!', 'You flew past the runway. Starting a new approach.');
      const k = g.t;
      reset();
      return;
    }
    if (g.h + low(g) <= 0) touchdown();
  } else if (g.phase == 'roll') {
    if (g.free) takeoffStep(dt, S, H);
    stick();
    if (held('left')) mx = clamp(mx - dt * 0.8);
    if (held('right')) mx = clamp(mx + dt * 0.8);
    if (input.rev && g.sm != 1) revNo();
    const bog = S.ax > 1 && Math.abs(g.tl0) > 0.03,
      k = ((g.v + g.wH * clamp(g.v / 30)) / H.v) ** 2,
      pc = (S.ext * 0.6) / -S.nzG,
      W = 0.042 * (1 + 0.55 * (1 - k)); // W: the nose is heavier than the tail, more so as the wing stops lifting
    const e = cfg.manual ? clamp((0.5 - my) * 2.2, -1, 1) : clamp((W - (g.p > 0.035 ? 0.026 : 0.015)) / (0.058 * Math.max(k, 0.05)), -1, 1);
    g.el += (e - g.el) * Math.min(dt * 3.2, 1);
    // bogies: the trucks keep their tilt while the nose is held up and settle only as far as the player lowers it.
    // Nothing folds by itself: g.tl follows the pitch, from the angle at touchdown (g.p0) to flat just before the nose wheel
    if (!g.truck) {
      const up = g.p0 - pc;
      if (!bog) g.tl = 0;
      else if (up > 0.03) {
        const k = g.tl0 * clamp((g.p - pc) / up / 0.8 - 0.25);
        if (Math.abs(k) < Math.abs(g.tl)) g.tl = k;
      } else g.tl -= Math.sign(g.tl0) * Math.min(Math.abs(g.tl), dt * 0.12); // landed flat: the weight eases them down
      if (!g.tl) {
        g.truck = 1;
        if (bog) {
          ev('thump', { k: 0.4 - 0.22 * g.sf });
          for (const [x, z] of legsAt(S)) for (let i = 0; i < 8; i++) puff('tyre', g.x + x, 0.4, -g.d + z - 1.5, R1(1), 0.8, -g.v * 0.3, 0.7, 1.1);
        }
      }
    }
    // nose: elevator authority fades with speed squared, spoilers lift it a little, brakes and reverse pull it down
    if (g.p < -0.012) {
      g.p += (-0.004 - g.p) * Math.min(dt * 4, 1);
      g.q = 0;
      g.nose = 1;
    } else {
      let a = ((0.058 * g.el + Math.max(0, g.el - 0.6) * 0.13) * k - W - 0.024 * g.brk * clamp(g.v / 20) - 0.006 * g.rev + 0.02 * k * (1 - g.sp) - g.q) / H.tau;
      if (g.p < pc) {
        const c = (pc - g.p) / pc;
        a += (0.066 / H.tau) * c * c * c - g.q * 4 * Math.min(c * 2, 1);
        if (!g.nose) {
          g.nose = 1;
          if (g.p0 > pc) {
            g.pk2 = -g.q * 57.3;
            const hard = g.pk2 > 4.4;
            if (hard) downgrade(1, 'Nose dropped hard');
            g.tr = Math.min(1, g.tr + (hard ? 0.4 : g.pk2 > 2.8 ? 0.2 : cfg.susp == 'real' ? 0.08 : 0.05));
            ev('thump', { k: hard ? 1.3 : g.pk2 > 2.8 ? 0.75 : cfg.susp == 'real' ? 0.45 : 0.32 });
            for (let i = 0; i < 8; i++) puff('tyre', g.x, 0.3, -g.d + S.nzG, R1(1), 0.8, -g.v * 0.3, 0.45, 1);
          }
        }
      }
      g.q += a * dt;
      // the stick is still back from the flare: that may hold the nose up, but never lift it further and drop the tail.
      // Only easing it and pulling again does, or a nose wheel that is already down (touch and go)
      g.el0 = g.nose ? -1 : Math.min(g.el0, g.el);
      if (g.q > 0 && !(g.free && !g.landed) && g.el < g.el0 + 0.1) g.q = 0;
      g.p += g.q * dt;
      if (g.p < -0.006 && g.q < 0) {
        g.p = -0.006;
        g.q *= -0.12;
      }
      const pt = S.ta + (Math.max(0, g.ext) * S.ext) / S.tz;
      if (g.p > pt) {
        const hit = g.q;
        g.p = pt + (g.p - pt) * Math.exp(-dt * 9);
        if (g.q > 0) g.q *= Math.exp(-dt * 14);
        if (simT - (g.tlast || -9) > 0.5 && !g.notes.some(n => /ail strike/.test(n))) {
          const sv = 0.22 + hit * 4.5;
          tailHit(sv);
          downgrade(sv > 0.5 ? 3 : 2, sv > 0.5 ? 'Severe tail strike' : 'Tail strike');
        }
        g.tlast = simT;
        if (g.ts < (g.r >= 5 ? 0.97 : 0.5)) g.ts += (dt * 0.16 * g.v) / 70;
        g.ab += (-0.012 - g.ts * 0.02 - g.ab) * Math.min(dt * 8, 1);
        tailFx(dt, clamp(g.ts));
      } else g.ab -= g.ab * Math.min(dt * 5, 1);
      if (g.tf > 0) {
        g.tf -= dt;
        const [x, y, z] = tailAt(),
          yy = S.ty * Math.cos(g.p) - S.tz * Math.sin(g.p) + 0.1;
        if (Math.random() < dt * 55) puff('fire', x + R1(0.6), Math.max(0.2, yy), z + R1(1.6), R1(0.8), 0.6 + Math.random(), -g.v * 0.8, 0.6 + g.ts * 0.8, 0.4);
        if (Math.random() < dt * 42) puff('smoke', x + R1(0.6), Math.max(0.4, yy), z + 1 + R1(1), R1(1), 1 + Math.random(), -g.v * 0.5, 1, 2.4);
        if (Math.random() < dt * 40) puff('spark', x + R1(0.6), Math.max(0.2, yy), z, R1(2), Math.random() * 2, -g.v * 0.5, 0.3, 0.7);
      }
    }
    // main struts: spring and damper, carrying more as the spoilers dump the lift. The nose strut follows the nose wheel on the ground
    // after a soft touchdown (g.sf) the spring is slack and well damped, and the weight comes onto it over two seconds: no dip, no rebound
    const td = simT - g.tdT,
      hold = g.sf * (1 - smooth(0, 2.4, td)) * 0.85,
      rest = 0.5 * k * (1 - g.sp) - (g.kL || g.kR ? 0.3 * (1 - g.lk) : 0);
    g.ev += (-(g.ext - lerp(rest, 1, hold)) * lerp(70, 16, g.sf) - g.ev * lerp(10, 8.4, g.sf)) * dt;
    if (td < 1.3 && !(g.free && !g.landed)) for (const [lx, lz] of legsAt(S)) for (let n = dt * (S.bg ? 110 : 170) * (1 - td / 1.3); n > 0; n--) if (Math.random() < n) spinSmoke(lx, lz, S);
    g.lk = Math.max(0, g.lk - dt * 0.085);
    gearFx(dt);
    g.ext = clamp(g.ext + g.ev * dt, -0.45, 1);
    g.next = clamp(Math.sin(g.p) / pc, -0.5, 1);
    g.rev += ((input.rev && g.sm == 1 && g.v > 4 ? 1 : 0) - g.rev) * Math.min(dt * 1.2, 1);
    g.brk += ((input.brk ? 1 : 0) - g.brk) * Math.min(dt * 5, 1);
    g.roll += (Math.asin(((tyreD(g.wr) - tyreD(g.wl)) * S.tr) / (2 * S.track)) - g.roll) * Math.min(dt * 3, 1);
    const to = g.free && !g.landed;
    if (!to) wxRollout(dt, k, S, H);
    const off = Math.abs(g.x) > 31 || g.d < 1500 || g.d > 1500 + len,
      past = g.d - 1500 - len;
    let a =
      0.1 +
      (g.free && !g.landed ? 0.16 : 0.62) * k +
      g.rev * (g.v > 30 ? 1.35 : 0.35) +
      g.brk * H.br * wxGrip() * (0.45 + 0.55 * g.sp) * (g.nose ? 1 : 0.55) * (off ? 0.5 : 1) * (1 - 0.3 * (g.wl + g.wr > 0.9 ? (g.wl + g.wr > 1.5 ? 1 : 0.5) : 0)) +
      (off ? 2.2 : 0) +
      0.5 * (g.wl + g.wr);
    g.v = Math.max(0, g.v - a * dt);
    if (to) {
      const wy = wxGround(dt, k, S, H);
      g.yaw += (wy - g.yaw) * Math.min(dt * 2, 1);
      const s = clamp(mx - 0.5 + g.rd * 0.5, -0.5, 0.5) * clamp(g.v / 12) * 0.09;
      g.yaw += (wy - s * 1.2 - g.yaw) * Math.min(dt * 3, 1);
      g.x += s * g.v * dt;
    }
    g.x = clamp(g.x, -95, 95);
    g.d += Math.sqrt(Math.max(0, g.v * g.v - g.lv * g.lv)) * dt;
    g.spin += (g.v * dt) / S.tr;
    if (off && g.v > 4) {
      g.tr = Math.max(g.tr, 0.3 * clamp(g.v / 40));
      if (Math.random() < dt * 50) for (const [x, z] of legsAt(S)) puff('dust', g.x + x, 0.3, -g.d + z, R1(2), 1 + Math.random() * 2, -g.v * 0.25, 1.2, 1.8);
      if (!g.offN && (!g.free || g.landed) && (past > 0 || Math.abs(g.x) > 31)) {
        g.offN = 1;
        g.r = Math.max(g.r, 5);
        g.notes.push(past > 0 ? 'Runway overrun' : 'Runway excursion');
        toast(past > 0 ? 'Runway overrun!' : 'Off the runway!', 'Brake!');
      }
    }
    if (rough() && gndAt(g.x, g.d) < -2.6) {
      g.notes.push('Ran off the edge');
      g.r = 6;
      g.vs = -120;
      startCrash();
      return;
    }
    if (past > 110 && g.v > 38) {
      g.vs = -250;
      g.notes.push('Overrun at high speed');
      g.r = 6;
      startCrash();
      return;
    }
    if (g.rev > 0.3 && Math.random() < dt * 26)
      for (const s of [-1, 1])
        for (const e of S.revOut ? [S.eng, S.eng2] : [S.eng])
          puff('mist', g.x + s * e.x + R1(1), e.y * 0.6, -g.d + e.z + e.l * 0.5, s * 3 + R1(2), 1, -g.v * 0.9 - 9, 0.9, 0.7);
    if (g.brk > 0.5 && g.v > 18 && Math.random() < dt * 14) {
      const q = legsAt(S),
        [x, z] = q[(Math.random() * q.length) | 0];
      puff('tyre', g.x + x, 0.3, -g.d + z + 1, R1(0.5), 0.6, -g.v * 0.3, 0.5, 0.8);
    }

    g.h = -Math.min(low(g, 'm'), g.p < 0.02 ? low(g, 'n') : 1e9);
    g.h = Math.max(g.h, -low(g, 'm'));
    g.vs = 0;
    if (g.v < 0.35 && !g.done && (!g.free || g.landed)) {
      g.v = 0;
      const left = Math.round(1500 + len - g.d);
      finish(
        '',
        `${g.fpm} ft/min · ${g.free ? 'Welcome to ' + names[frK(g.fr)] + ' · ' : ''}${left > 0 ? left + ' m of runway left' : 'stopped ' + -left + ' m past the end'}`
      );
    }
  } else if (g.phase == 'crash') stepCrash(dt);
  wingStep(dt);
  stepEnd(dt);
}
// the shaking and the red-out die down, and the moment is written down for the replay
function stepEnd(dt) {
  g.tr = Math.max(0, g.tr - dt * (g.r > 4 ? 0.62 : 0.8));
  if (g.redT) {
    g.redA = (g.redA || 0) + dt;
    g.red = g.redT * Math.min(1, g.redA / 0.12) * (1 - smooth(0.12, g.r == 6 ? 2.4 : 1.1, g.redA));
    if (g.redA > 2.5) g.redT = 0;
  }
  if (simT - recT >= tx / 30 || (events.length && events[events.length - 1].t == simT)) {
    recT = simT;
    rec.push(snap());
  }
  if (g.cardT && simT > g.cardT && !g.done) {
    g.cardT = 0;
    card('');
  }
}
function snap() {
  const n = FIELDS.length,
    a = new Float32Array(n + (crash ? PARTS.length * 7 : 0));
  FIELDS.forEach((f, i) => (a[i] = g[f]));
  if (crash)
    PARTS.forEach((p, i) => {
      const q = crash.pose[p];
      a.set([q.p.x, q.p.y, q.p.z, q.q.x, q.q.y, q.q.z, q.q.w], n + i * 7);
    });
  return a;
}
