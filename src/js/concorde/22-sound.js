// ---- sound: four jets with their own spool, the crackle of the jet blast, reheat thunder, the double boom
let cSnd = null;
function concSnd(s, on, t, S) {
  if (!cSnd) {
    const src = (r = 1) => {
        const n = au.createBufferSource();
        n.buffer = noiseB;
        n.loop = true;
        n.playbackRate.value = r;
        n.start(0, Math.random() * 2);
        return n;
      },
      F = (ty, f, q) => {
        const x = au.createBiquadFilter();
        x.type = ty;
        x.frequency.value = f;
        x.Q.value = q;
        return x;
      },
      Gn = v => {
        const x = au.createGain();
        x.gain.value = v;
        return x;
      },
      out = Gn(0);
    out.connect(vol);
    cSnd = { out, e: [] };
    for (let i = 0; i < 4; i++) {
      const o = au.createOscillator(),
        o2 = au.createOscillator(),
        f = F('bandpass', 900, 1.4),
        gn = Gn(0);
      o.type = 'sawtooth';
      o2.type = 'triangle';
      o.connect(f);
      o2.connect(f);
      f.connect(gn).connect(out);
      o.start();
      o2.start();
      cSnd.e.push({ o, o2, f, g: gn });
    }
    const rl = F('lowpass', 160, 0.6),
      rg_ = Gn(0);
    src(0.55).connect(rl).connect(rg_).connect(out);
    const ml = F('bandpass', 430, 0.5),
      mg = Gn(0);
    src().connect(ml).connect(mg).connect(out);
    const cl_ = F('highpass', 900, 0.4),
      am = Gn(0),
      cg = Gn(0),
      lf = src(0.045),
      lh = F('lowpass', 38, 0.7),
      sh = au.createWaveShaper(),
      c = new Float32Array(512);
    for (let i = 0; i < 512; i++) {
      const v = i / 256 - 1;
      c[i] = Math.max(0, v * 2.6 - 0.35);
    }
    sh.curve = c;
    lf.connect(lh).connect(sh).connect(am.gain);
    src(1.1).connect(cl_).connect(am).connect(cg).connect(out);
    const wl = F('bandpass', 1300, 0.5),
      wg_ = Gn(0);
    src().connect(wl).connect(wg_).connect(out);
    Object.assign(cSnd, { rl, rg: rg_, ml, mg, cg, cl: cl_, wg: wg_, wl });
  }
  const C = cSnd,
    ck = ['Cockpit', 'Cabin'].includes(cfg.view) && !s.crashed,
    A = atm(s.hA || 0),
    M_ = s.v / A.a,
    sup = ck || cfg.view != 'Runway' ? 1 : M_ > 1 ? 0.0 : 1;
  let n = 0,
    a = 0,
    j = 0;
  for (let i = 0; i < 4; i++) {
    const v = s['e' + (i + 1)] || 0,
      b = s['a' + (i + 1)] || 0,
      E = C.e[i];
    n += v / 4;
    a += b / 4;
    j += Math.pow(clamp((v - 0.6) / 0.4), 1.6) / 4;
    S(E.o.frequency, 40 + v * (560 + i * 7) * 1.0, 0.08);
    S(E.o2.frequency, 60 + v * (1830 + i * 13), 0.08);
    S(E.f.frequency, 300 + v * 1500, 0.1);
    S(E.g.gain, v < 0.02 ? 0 : (0.01 + 0.018 * v) * (ck ? 0.5 : 1) * (1 - j * 0.4), 0.08);
  }
  const th = j * (0.75 + 0.55 * Math.min(1.4, Math.sqrt(A.p / 101325) + 0.3));
  S(C.out.gain, on ? duck * sup * (s.crashed ? 0.3 : 1) : 0, 0.08);
  S(C.rl.frequency, (ck ? 90 : 120) + th * 110 + a * 70);
  S(C.rg.gain, (0.5 * n + 2.6 * th + 2.4 * a) * (ck ? 0.62 : 1));
  S(C.ml.frequency, 260 + th * 380 + a * 120);
  S(C.mg.gain, (0.1 * n + 0.85 * th + 0.8 * a) * (ck ? 0.35 : 1));
  S(C.cg.gain, (ck ? 0.12 : 1) * (1.1 * th * th + 2.1 * a));
  S(C.wl.frequency, 700 + clamp(s.v / 300) * 900);
  S(C.wg.gain, (ck ? 0.42 : 0.16) * clamp(s.v / 260) * clamp(0.35 + Math.sqrt(A.r / 1.225)) * (s.down ? 0.4 : 1));
}
function boom(h) {
  for (const t of [0, 0.19]) {
    setTimeout(
      () => {
        shot('lowpass', 210, 0.7, 3.2, 0.5, { to: 32 });
        shot('lowpass', 900, 0.5, 0.9, 0.16, { to: 120 });
      },
      t * 1000 + 30
    );
  }
}
