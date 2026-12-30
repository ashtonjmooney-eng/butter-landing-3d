// ---------- sounds of the F-14 and of the flight deck. All of them are made from noise and simple tones, like the rest of the game ----------
let tSnd = null;
function catSnd(s, on, t, S) {
  if (!tSnd) {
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
      G = (v = 0) => {
        const x = au.createGain();
        x.gain.value = v;
        return x;
      },
      out = G(),
      c = (tSnd = { out, e: [] });
    out.connect(vol);
    const way = (r, ty, f, q) => {
      const a = F(ty, f, q),
        b = G();
      src(r).connect(a).connect(b).connect(out);
      return [a, b];
    };
    // two engines, each a little out of tune with the other, so they beat slowly against each other
    for (let i = 0; i < 2; i++) {
      const a = au.createOscillator(),
        b = au.createOscillator(),
        f = F('bandpass', 1400, 2.2),
        v = G();
      a.type = 'sawtooth';
      b.type = 'triangle';
      a.connect(f);
      b.connect(f);
      f.connect(v).connect(out);
      a.start();
      b.start();
      c.e.push({ a, b, f, v });
    }
    c.low = way(0.5, 'lowpass', 150, 0.6);
    c.mid = way(1, 'bandpass', 480, 0.5);
    c.hiss = way(1.2, 'bandpass', 2600, 0.6);
    c.wind = way(1, 'bandpass', 1300, 0.5);
    c.steam = way(1.3, 'highpass', 1900, 0.5);
    c.rope = way(0.9, 'bandpass', 700, 5);
    c.deck = way(0.7, 'lowpass', 210, 0.7);
    // the crackle of the afterburners: noise that only comes through in short bursts
    const am = G(),
      cg = G(),
      sh = au.createWaveShaper(),
      w = new Float32Array(512);
    for (let i = 0; i < 512; i++) w[i] = Math.max(0, (i / 256 - 1) * 2.8 - 0.3);
    sh.curve = w;
    src(0.05).connect(F('lowpass', 44, 0.7)).connect(sh).connect(am.gain);
    src(1.15).connect(F('highpass', 820, 0.4)).connect(am).connect(cg).connect(out);
    c.cr = cg;
  }
  const C = tSnd,
    ck = cfg.view == 'Cockpit' && !s.crashed,
    out = ck ? 0.5 : 1,
    n = (s.en1 + s.en2) / 2 || 0,
    a = (s.ab1 + s.ab2) / 2 || 0,
    j = Math.pow(clamp((n - 0.35) / 0.65), 1.7),
    air = s.down ? Math.max(0, s.v) + s.wH : s.v,
    // the deck camera hears the jet fade as it flies away
    far = cfg.view == 'Runway' && mode != 'title' ? clamp(90 / Math.max(90, cam.position.distanceTo(_a.set(s.x, s.h, 0)))) : 1;
  S(C.out.gain, on ? duck * (s.crashed ? 0.25 : 1) * (0.12 + 0.88 * far) : 0, 0.06);
  C.e.forEach((e, i) => {
    const v = (i ? s.en2 : s.en1) || 0,
      q = i ? 1.013 : 1;
    S(e.a.frequency, (170 + v * 780) * q, 0.09);
    S(e.b.frequency, (520 + v * 2300) * q, 0.09);
    S(e.f.frequency, 700 + v * 2100, 0.1);
    S(e.v.gain, v < 0.03 ? 0 : (0.02 + 0.03 * v) * (1 - 0.5 * j) * (ck ? 0.7 : 1), 0.08);
  });
  S(C.low[0].frequency, 90 + j * 110 + a * 60);
  S(C.low[1].gain, (0.42 * n + 1.1 * j + 1.7 * a) * (ck ? 0.5 : 1));
  S(C.mid[0].frequency, 300 + j * 420 + a * 90);
  S(C.mid[1].gain, (0.13 * n + 0.42 * j + 0.5 * a) * (ck ? 0.34 : 1));
  S(C.hiss[1].gain, (0.05 * n + 0.09 * j) * out * out);
  S(C.cr.gain, (0.2 * j * j + 1.6 * a) * (ck ? 0.14 : 1));
  S(C.wind[0].frequency, 600 + clamp(air / 330) * 1300);
  S(C.wind[1].gain, (ck ? 0.3 : 0.14) * Math.pow(clamp(air / 330), 1.3) + 0.16 * clamp(s.gr) * clamp(air / 110) + 0.3 * (s.sb || 0) * clamp(air / 200));
  // steam along the catapult track, the rope running out of its sheaves, tyres and rolling wheels
  const st = s.cp == 5 ? 1 : s.cp > 1 && s.cp < 5 ? 0.16 : s.cp == 6 ? 0.3 * clamp(1 - (s.cq || 0) / 3) : 0;
  S(C.steam[1].gain, st * 0.5 * (ck ? 0.5 : 1), 0.04);
  S(C.rope[0].frequency, 260 + clamp(s.v / 62) * 900);
  S(C.rope[1].gain, s.wi && s.v > 0.4 && s.down ? 1.5 * clamp(s.v / 45) : 0, 0.04);
  S(C.deck[1].gain, s.down && !s.crashed ? clamp(Math.abs(s.v) / 40) * 1.5 : 0, 0.05);
}
// one-off sounds; they start at the moment the event happens
function catEvent(e) {
  if (e.id == 'latch') {
    shot('bandpass', 1750, 7, 0.9 * e.k, 0.16);
    shot('lowpass', 330, 1, 1.1 * e.k, 0.22);
  } else if (e.id == 'jbd') {
    shot('bandpass', 260, 2.4, 0.7, 2.4, { to: 420 });
    shot('highpass', 3000, 0.6, 0.12, 2.2);
  } else if (e.id == 'cat') {
    shot('lowpass', 150, 0.8, 2.6, 0.9, { to: 46 });
    shot('highpass', 1700, 0.5, 0.9, 2.6, { to: 3400 });
    shot('bandpass', 700, 1.2, 0.9, 0.3);
  } else if (e.id == 'catend') {
    // the pistons run into the water brake
    shot('lowpass', 210, 0.9, 3, 0.5, { to: 44 });
    shot('bandpass', 980, 5, 1, 0.3);
    shot('highpass', 1500, 0.5, 0.7, 1.7, { to: 3800 });
  } else if (e.id == 'trap') {
    shot('lowpass', 180, 0.9, 2.4, 0.6, { to: 42 });
    shot('bandpass', 1350, 6, 1.1, 0.35, { to: 700 });
    shot('bandpass', 430, 3, 0.9, 2.4, { to: 120 });
  } else if (e.id == 'hook') {
    shot('bandpass', 2600, 6, 0.55 * (e.k || 1), 0.12);
    shot('lowpass', 420, 1, 0.6 * (e.k || 1), 0.12);
  }
}
