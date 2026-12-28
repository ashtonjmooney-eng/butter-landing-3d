// Simple scripted landings for the landing sim. Both return {fpm, r, notes, left, t}. r indexes RAT (0 = Butter, 6 = Crashed).
// The jets: hold the glide path with a stick solved from the flight model, then ease to the target sink rate below 34 ft.
// the pilot's feet: rudder in the last 16 ft to straighten the nose, then steering on the runway. No wind, no rudder
window.feet = () => {
  if (window.pilot) pilot(); // a test can steer sideways too
  const a = (g.h + low(g, 'm')) * 3.2808,
    air = g.phase == 'air';
  let r = 0;
  if (Math.abs(g.wX) > 0.5 && !window.noFeet) r = air ? (a < 16 && Math.abs(g.cb) > 0.02 ? Math.sign(g.cb) : 0) : (g.yaw + g.yr * 0.3 - clamp(g.x * 0.004 + g.lv * 0.02, -0.09, 0.09)) * 12;
  kbX = 1;
  input.rr = r > 0.15 ? 1 : 0;
  input.rl = r < -0.15 ? 1 : 0;
  if (g.done) input.rr = input.rl = 0;
};
window.landJet = (sink = -150) => {
  reset();
  ready = true;
  my = mx = 0.5;
  for (let i = 0; i < 60 * 150 && !g.done; i++) {
    const a = (g.h + low(g, 'm')) * 3.2808;
    if (g.phase == 'air') {
      const V = vref(g),
        want = a > 40 ? -10 * V : sink,
        trim = 0.05 + 0.05 * (1 - g.fl),
        off = (want + 10 * V + (V - g.v) * 32 + g.sp * 800 - (a < 30 ? (30 - a) * 5 : 0)) / 9000 + 0.0225 * (1 - g.fl);
      let lo = 0,
        hi = 1;
      for (let k = 0; k < 20; k++) {
        const m = (lo + hi) / 2,
          u = 0.5 - m;
        (u > 0 ? u * 0.24 + (2 * u) ** 3 * 0.1 : u * 0.22) > off ? (lo = m) : (hi = m);
      }
      my = lo;
    } else {
      input.rev = 1;
      input.brk = g.nose ? 1 : 0;
      my = 0.45;
    }
    feet();
    step(1 / 60);
  }
  input.rev = input.brk = 0;
  return { fpm: Math.round(g.fpm), r: g.r, notes: g.notes, left: Math.round(1500 + len - g.d), t: simT | 0 };
};
// Concorde: PI control of the sink rate, flare from `flare` feet
window.landConc = (flare = 60) => {
  reset();
  ready = true;
  my = mx = 0.5;
  let I = 0;
  for (let i = 0; i < 60 * 150 && !g.done; i++) {
    const a = (g.h + low(g, 'm')) * 3.2808;
    if (g.phase == 'air') {
      const want = a > flare ? -10 * cVref(g) + clamp(((1800 - g.d) * 0.0524 - g.h) * 20, -300, 300) : -120,
        e = want - g.vs;
      I = clamp(I + e * 3e-6, -0.2, 0.2);
      my = clamp(0.5 - e * 0.00035 - I, 0.02, 0.98);
    } else {
      input.rev = 1;
      input.brk = g.nose ? 1 : 0;
      my = 0.45;
    }
    feet();
    step(1 / 60);
  }
  input.rev = input.brk = 0;
  return { fpm: Math.round(g.fpm), r: g.r, notes: g.notes, left: Math.round(1500 + len - g.d), t: simT | 0 };
};
