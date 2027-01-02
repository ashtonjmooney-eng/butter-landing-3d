// ---------- sound ----------
let gwG,
  hsG,
  scG,
  sdG,
  au,
  vol,
  eng,
  lp,
  whine,
  wg,
  bus,
  noiseB,
  rg,
  rf,
  bg_,
  duck = 1,
  lastSay = 0;
const VC = {},
  CLIPS = window.VOICE_CLIPS || {};
const VOICES = {
  captain: { n: 'Captain (deep male)', p: 0.72, r: 1, re: /\b(david|mark|guy|daniel|alex|aaron|fred|arthur|george|eric|christopher|male)\b/i, l: 'en-US' },
  officer: { n: 'First Officer (male)', p: 1.12, r: 1.16, re: /\b(mark|george|ryan|thomas|james|tom|arthur|gordon|male|david|daniel)\b/i, l: 'en-GB' },
  british: { n: 'British (female)', p: 1.02, r: 1, re: /\b(hazel|sonia|libby|susan|kate|serena|martha|female)\b/i, l: 'en-GB' },
  // sounds from FlightGear's A320, see src/assets/voices/airbus/SOURCE.md. At the 200 ft minimum this voice says "two hundred", as it has just said "minimum"
  airbus: { n: 'Airbus GPWS', p: 0.72, r: 1, re: /\b(david|mark|guy|daniel|alex|male)\b/i, l: 'en-US', as: { minimums: '200' } },
  retro: { n: 'Retro computer', p: 0.1, r: 0.85, re: /./, l: 'en-US' }
};
function audio() {
  if (au) {
    au.resume();
    return;
  }
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  au = new A();
  vol = au.createGain();
  const cmp = au.createDynamicsCompressor();
  vol.connect(cmp).connect(au.destination);
  noiseB = au.createBuffer(1, au.sampleRate * 3, au.sampleRate);
  const d = noiseB.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    b = b * 0.97 + w * 0.03;
    d[i] = w * 0.4 + b * 3;
  }
  eng = au.createGain();
  eng.connect(vol);
  const src = () => {
    const n = au.createBufferSource();
    n.buffer = noiseB;
    n.loop = true;
    n.start(0, Math.random() * 2);
    return n;
  };
  lp = au.createBiquadFilter();
  lp.frequency.value = 600;
  const eg = au.createGain();
  eg.gain.value = 0.5;
  src().connect(lp).connect(eg).connect(eng);
  whine = au.createOscillator();
  whine.type = 'sawtooth';
  const wf = au.createBiquadFilter();
  wf.frequency.value = 1500;
  wg = au.createGain();
  wg.gain.value = 0.012;
  whine.connect(wf).connect(wg).connect(eng);
  whine.start();
  rf = au.createBiquadFilter();
  rf.type = 'bandpass';
  rf.frequency.value = 320;
  rf.Q.value = 0.5;
  rg = au.createGain();
  rg.gain.value = 0;
  src().connect(rf).connect(rg).connect(eng);
  const bf = au.createBiquadFilter();
  bf.frequency.value = 130;
  bg_ = au.createGain();
  bg_.gain.value = 0;
  src().connect(bf).connect(bg_).connect(eng);
  {
    const mk = (ty, f, q) => {
      const F = au.createBiquadFilter(),
        G = au.createGain();
      F.type = ty;
      F.frequency.value = f;
      F.Q.value = q;
      G.gain.value = 0;
      src().connect(F).connect(G).connect(vol);
      return G;
    };
    hsG = mk('highpass', 4200, 0.7);
    scG = mk('bandpass', 1500, 1.4);
    {
      const o = au.createOscillator(),
        f = au.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = 212;
      f.frequency.value = 900;
      gwG = au.createGain();
      gwG.gain.value = 0;
      o.connect(f).connect(gwG).connect(vol);
      o.start();
    }
    sdG = mk('bandpass', 330, 1.2);
  }
  // cockpit speaker
  bus = au.createGain();
  const hp = au.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 95;
  const l2 = au.createBiquadFilter();
  l2.frequency.value = 5200;
  const pk = au.createBiquadFilter();
  pk.type = 'peaking';
  pk.frequency.value = 1800;
  pk.gain.value = 2.5;
  const sh = au.createWaveShaper(),
    c = new Float32Array(256);
  for (let i = 0; i < 256; i++) c[i] = Math.tanh((i / 128 - 1) * 1.8);
  sh.curve = c;
  bus.connect(hp).connect(l2).connect(pk).connect(sh).connect(vol);
  for (const v in CLIPS)
    for (const k in CLIPS[v]) {
      const s = atob(CLIPS[v][k]),
        a = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      (VC[v] = VC[v] || {})[k] = null;
      au.decodeAudioData(a.buffer)
        .then(q => {
          VC[v][k] = q;
        })
        .catch(() => {
          delete VC[v][k];
        });
    }
}
function shot(type, f, q, g0, dur, o = {}) {
  if (!au || !cfg.snd) return;
  const n = au.createBufferSource(),
    F = au.createBiquadFilter(),
    v = au.createGain(),
    t = au.currentTime;
  n.buffer = noiseB;
  F.type = type;
  F.frequency.setValueAtTime(f, t);
  if (o.to) F.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  F.Q.value = q;
  v.gain.setValueAtTime(g0, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(F).connect(v).connect(vol);
  n.start(t, Math.random() * 2);
  n.stop(t + dur);
}
if (window.speechSynthesis) speechSynthesis.getVoices();
const beep = (f, d, t0 = 0, ty = 'square') => {
  if (!au) return;
  const o = au.createOscillator(),
    v = au.createGain(),
    t = au.currentTime + t0;
  o.type = ty;
  o.frequency.value = f;
  v.gain.setValueAtTime(0.16, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(v).connect(bus);
  o.start(t);
  o.stop(t + d);
};
function say(c, force) {
  if (!cfg.snd || (!cfg.call && !force) || !au) return;
  const id = cfg.voice,
    V = VOICES[id],
    own = VC[id == 'retro' ? 'captain' : id] || {};
  let clip = own[(V.as && V.as[c]) || c];
  if (clip === undefined && EXTRA.includes(c)) return; // only some voices make these calls
  if (clip === undefined && id == 'airbus') clip = (VC.captain || {})[c];
  if (clip === null) {
    setTimeout(() => say(c, force), 60);
    return;
  }
  duck = 0.45;
  lastSay = performance.now();
  if (clip) {
    if (say.n)
      try {
        say.n.stop();
      } catch (e) {}
    const n = (say.n = au.createBufferSource());
    n.buffer = clip;
    if (id == 'retro') {
      n.playbackRate.value = 0.92;
      const rm = au.createGain(),
        o = au.createOscillator();
      rm.gain.value = 0;
      o.frequency.value = 55;
      o.type = 'square';
      o.connect(rm.gain);
      o.start();
      n.connect(rm).connect(bus);
      n.onended = () => o.stop();
    } else n.connect(bus);
    n.start();
    return;
  }
  if (id == 'retro') beep(1200, 0.05);
  const s = window.speechSynthesis,
    txt =
      {
        v1: 'v one',
        positive: 'positive climb',
        gear: 'too low, gear',
        '1000': 'one thousand',
        '500': 'five hundred',
        '10': 'ten',
        '20': 'twenty',
        '30': 'thirty',
        '40': 'forty',
        '50': 'fifty',
        '100': 'one hundred'
      }[c] || c;
  if (!s) {
    beep({ '10': 900, '20': 800, '30': 700, '40': 600 }[c] || 500, 0.12);
    return;
  }
  const vs = s.getVoices().filter(v => /^en/i.test(v.lang)),
    fem = /\b(zira|hazel|samantha|susan|karen|moira|tessa|kate|serena|victoria|fiona|female|sonia|libby|jenny|aria)\b/i;
  const wantF = id == 'british';
  let v =
    vs.find(v => V.re.test(v.name) && fem.test(v.name) == wantF && (v.lang.replace('_', '-') == V.l || !wantF)) ||
    (wantF ? vs.find(v => fem.test(v.name)) : null);
  if (!v && !wantF && id != 'retro') {
    beep({ '10': 900, '20': 800, '30': 700, '40': 600 }[c] || 500, 0.12);
    return;
  }
  v = v || vs[0];
  s.cancel();
  const u = new SpeechSynthesisUtterance(txt);
  if (v) u.voice = v;
  u.lang = v ? v.lang : V.l;
  u.pitch = V.p;
  u.rate = V.r * 1.1;
  u.volume = cfg.vol / 100;
  s.speak(u);
}
function onEvent(e) {
  if (cvOn) catEvent(e);
  if (e.id == 'call') say(e.c);
  else if (e.id == 'boom') boom(e.k);
  else if (e.id == 'reheat') {
    shot('lowpass', 150, 0.8, 1.9, 0.7, { to: 50 });
    shot('bandpass', 620, 0.7, 0.5, 0.4, { to: 180 });
  } else if (e.id == 'light') shot('lowpass', 190, 0.7, 1.1, 1.1, { to: 70 });
  else if (e.id == 'start') shot('highpass', 2300, 0.6, 0.22, 2.4, { to: 3600 });
  else if (e.id == 'shut') shot('bandpass', 900, 0.8, 0.3, 2.6, { to: 120 });
  else if (e.id == 'touch') {
    // soft landings: a longer, quieter squeal of the tyres and hardly any thump
    const q = e.sf || 0;
    shot('bandpass', 1900 - q * 250, 5, 0.5 + e.r * 0.05 - q * 0.12, 0.45 + q * 0.4, { to: 900 });
    shot('lowpass', 120 + e.r * 20 - q * 30, 1, (0.5 + e.r * 0.35) * (1 - 0.72 * q), 0.35 + e.r * 0.1 + q * 0.2);
  } else if (e.id == 'thump') shot('lowpass', 110, 1, 1 * e.k, 0.35);
  else if (e.id == 'gear') {
    if (e.k) (shot('lowpass', 240, 1, 1, 0.35), shot('bandpass', 900, 3, 0.35, 0.12));
    else {
      shot('lowpass', 170, 1, 0.9, 0.4);
      shot('bandpass', 640, 2, 0.22, 1.6, { to: 420 });
    }
  } else if (e.id == 'burst') {
    shot('lowpass', 1500, 0.8, 2, 0.28, { to: 90 });
    shot('highpass', 2600, 0.7, 0.7, 0.7);
  } else if (e.id == 'scrape') {
    shot('lowpass', 300, 1, 1 + e.k, 0.6, { to: 60 });
    shot('bandpass', 2100, 2, 0.6 + e.k * 0.6, 0.9, { to: 700 });
  } else if (e.id == 'crash') {
    shot('lowpass', 900, 0.6, 2.2, 2.6, { to: 60 });
    shot('bandpass', 2600, 1, 0.7, 1.6, { to: 500 });
  } else if (e.id == 'blast') {
    shot('lowpass', 130, 0.8, 3, 2.6 + e.k, { to: 32 });
    shot('lowpass', 1100, 0.6, 1.6, 1.3, { to: 90 });
    shot('bandpass', 420, 0.7, 0.8, 2.2, { to: 110 });
  } else if (e.id == 'break') {
    shot('lowpass', 260, 1, 1.7, 1.1, { to: 50 });
    shot('bandpass', 1500 + Math.random() * 1800, 3, 0.6, 0.7, { to: 400 });
  }
}
function sound(s, on) {
  if (!au) return;
  const t = au.currentTime,
    S = (v, x, k = 0.06) => v.setTargetAtTime(x, t, k);
  if (performance.now() - lastSay > 900) duck = 1;
  S(vol.gain, cfg.snd && on ? cfg.vol / 100 : 0, 0.05);
  S(eng.gain, duck * (s.crashed ? 0.35 : 1));
  const ty = plane ? plane.type : 0,
    k = s.crashed ? 0 : freeOn && s.rev < 0.05 ? 0.14 + s.th * 1.25 : s.down ? lerp(0.35, 1.1, s.rev) : 0.62 + (s.p - 0.05) * 1.6;
  S(lp.frequency, [560, 420, 560, 560, 560, 390, 500][ty] + k * 620);
  S(whine.frequency, [140, 95, 140, 140, 140, 88, 118][ty] * (1 + k * 1.2));
  S(wg.gain, 0.012 * k);
  S(rg.gain, s.rev * 1.1);
  const gm = s.gr > 0 && s.gr < 1 && !s.crashed;
  S(gwG.gain, gm ? 0.05 : 0, 0.25);
  S(bg_.gain, gm && !s.down ? 0.55 * Math.sin(Math.PI * s.gr) : s.down ? clamp(s.v / 75) * 1.5 + s.brk * 0.5 * clamp(s.v / 30) : 0);
  S(rf.frequency, 220 + s.rev * 220);
  const v = clamp(s.v / 60),
    sc = s.crashed
      ? clamp(s.v / 40) * 0.9
      : Math.max(smooth(0.5, 0.95, Math.max(s.wl || 0, s.wr || 0)) * 0.55, s.down && s.p > plane.S.ta - 0.002 ? 0.4 + 0.5 * (s.ts || 0) : 0) * v;
  S(hsG.gain, (s.lk || 0) * 0.34);
  S(scG.gain, sc * 0.75);
  S(sdG.gain, sc * 1.5);
  wxSound(s, on, t, S);
  if (isC()) {
    S(eng.gain, 0.0);
    S(rg.gain, 0);
    concSnd(s, on, t, S);
  }
  if (cvOn) {
    S(eng.gain, 0);
    S(bg_.gain, 0);
    catSnd(s, on, t, S);
  }
}

