// ---------- the pilot's cockpit of the F-14. Metres from the pilot's eye: x right, y up, -z forward ----------
// Windscreen, arch and rails use the outline of the glass outside (tcGlass), so the view fits the aircraft. The green symbols of the head-up display
// are worked out from directions in the world, so the horizon line lies on the real horizon and the round mark shows where the jet is really going.
const TSEAT = { x: 0, y: 0, z: 0, p: -0.165, f: 13 };
const HUDW = [0.4, 0.37, -0.045, -0.9], // width, height, height of the middle, distance
  HGRN = '#7dffa0';
// point of the glass outline seen from the eye
const tcEye = (s, b, off = 0) => {
  const q = tcGlass(s, b, off);
  return [q[0], q[1] - TS.eye[1], q[2] - TS.eye[2]];
};
function catDeck() {
  const key = 'F14' + qual;
  if (decks[key]) return decks[key];
  const [S, d] = deckScene(),
    U = S.userData,
    pan = 0x2b2f33,
    pan2 = 0x353a3f,
    tub = PL(0x4b545b, 0.72),
    dark = PL(0x1b1e21, 0.9, 'h'),
    pad = PL(0x141618, 0.95, 'h'),
    fr = new T.MeshStandardMaterial({ color: 0x23272a, roughness: 0.62, side: T.DoubleSide }),
    hz = M(0xe0b31a, { roughness: 0.5 }),
    upd = [],
    live = []; // [canvas, texture, draw(x, s), milliseconds]
  U.hit = [];
  const hit = (p, w, h, z, X, Y, Z, act, tip) => {
    const o = new T.Mesh(Box(w, h, z), kM.blk);
    o.position.set(X, Y, Z);
    o.visible = false;
    o.userData.keep = 1;
    p.add(o);
    U.hit.push({ o, act, tip });
  };
  const lv = (w, h, ms, f) => {
    const [x, t] = cvT(w, h);
    t.userData.deck = 1;
    live.push({ x, t, f, ms, n: 0 });
    return t;
  };
  // ---- frames: a strip along the glass with an outer edge, a padded inner face and two sides
  const strip = (a, b, n, th, m = fr) => {
    // a(i), b(i): the two edges as [s, bow angle]
    const P = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const p = a(i / n),
        q = b(i / n);
      P.push(...tcEye(p[0], p[1], 0), ...tcEye(p[0], p[1], -th), ...tcEye(q[0], q[1], -th), ...tcEye(q[0], q[1], 0));
      if (i) for (let k = 0; k < 3; k++) I.push(i * 4 - 4 + k, i * 4 + k, i * 4 - 3 + k, i * 4 + k, i * 4 + 1 + k, i * 4 - 3 + k);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    const q = g.toNonIndexed();
    q.computeVertexNormals();
    return add(d, q, m);
  };
  const H = Math.PI / 2;
  for (const s of [-1, 1]) {
    // posts of the flat windscreen pane, foot frame, canopy rails
    strip(
      t => [lerp(3.6, 4.6, t), s * (lerp(0.62, 0.36, t) - 0.055)],
      t => [lerp(3.6, 4.6, t), s * (lerp(0.62, 0.36, t) + 0.055)],
      14,
      0.028
    );
    strip(
      t => [lerp(3.58, 4.62, t), s * (H - 0.1)],
      t => [lerp(3.58, 4.62, t), s * H],
      14,
      0.03
    );
    strip(
      t => [lerp(4.7, 6.4, t), s * (H - 0.09)],
      t => [lerp(4.7, 6.4, t), s * H],
      16,
      0.045
    );
  }
  strip(
    t => [4.6, lerp(-H, H, t)],
    t => [4.67, lerp(-H, H, t)],
    40,
    0.016
  );
  strip(
    t => [4.67, lerp(-H, H, t)],
    t => [4.71, lerp(-H, H, t)],
    40,
    0.026,
    new T.MeshStandardMaterial({ color: 0x30363a, roughness: 0.7, side: T.DoubleSide })
  );
  strip(
    t => [6.12, lerp(-H, H, t)],
    t => [6.24, lerp(-H, H, t)],
    30,
    0.05
  );
  // three mirrors on the arch, the spare compass, a grab handle on each side
  const mir = new T.MeshStandardMaterial({ color: 0xb9c6cf, roughness: 0.04, metalness: 1, envMapIntensity: 1.2 });
  for (const b of [-0.78, 0, 0.78]) {
    const q = tcEye(4.72, b, -0.055),
      G = new T.Group();
    G.position.set(q[0], q[1], q[2] + 0.02);
    G.rotation.set(0.12, -q[0] * 0.55, -b * 0.6);
    G.scale.setScalar(0.86);
    d.add(G);
    RS(G, b ? 0.115 : 0.15, 0.052, 0.016, kM.blk, 0, 0, 0, 0, 0, 0, 0.012, 0.004);
    add(G, new T.PlaneGeometry(b ? 0.1 : 0.135, 0.04), mir, 0, 0, 0.0015);
  }
  {
    const q = tcEye(4.7, 0.42, -0.045),
      G = new T.Group();
    G.position.set(q[0], q[1], q[2] + 0.02);
    d.add(G);
    RS(G, 0.056, 0.05, 0.05, kM.blk, 0, 0, 0.01, 0, 0, 0, 0.014, 0.004);
    const t = lv(128, 96, 200, (x, s) => {
      x.fillStyle = '#07090a';
      x.fillRect(0, 0, 128, 96);
      x.fillStyle = '#eef2f0';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      sans(x, 34, 700);
      for (let h = 0; h < 360; h += 10) {
        const w = ((((h - cvHdg(s) + 540) % 360) + 360) % 360) - 180;
        if (Math.abs(w) > 26) continue;
        x.fillRect(64 + w * 3 - 1.5, 62, 3, h % 30 ? 12 : 22);
        if (h % 30 == 0) x.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || h / 10, 64 + w * 3, 34);
      }
      x.fillStyle = '#ff7a1f';
      x.fillRect(62.5, 0, 3, 96);
    });
    const m = add(G, new T.PlaneGeometry(0.044, 0.033), new T.MeshBasicMaterial({ map: t }), 0, 0, 0.0125);
    m.userData.keep = 1;
    m.castShadow = false;
    U.scr.push(m.material);
  }
  for (const s of [-1, 1]) {
    const a = tcEye(4.74, s * 1.02, -0.045),
      b = tcEye(4.74, s * 1.26, -0.045);
    rod(d, a, b, 0.0065, kM.kg, 10);
    for (const q of [a, b]) add(d, Ball(0.009, 12), kM.blk, ...q);
  }
  // ---- coaming over the panel, with the projector of the head-up display
  {
    const n = 18,
      P = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1,
        k = 1 - u * u,
        f = tcEye(3.72, u * 1.5, -0.02);
      P.push(f[0], Math.min(f[1], -0.42) - 0.02, f[2]);
      P.push(u * 0.45, -0.215 - 0.05 * u * u - 0.01 * k, -0.92);
      P.push(u * 0.43, -0.192 - 0.05 * Math.pow(Math.abs(u), 2.4), -0.7);
      P.push(u * 0.425, -0.2 - 0.05 * Math.pow(Math.abs(u), 2.4), -0.645);
      P.push(u * 0.42, -0.222 - 0.05 * Math.pow(Math.abs(u), 2.4), -0.636);
      if (i) for (let q = 0; q < 4; q++) I.push(i * 5 - 5 + q, i * 5 - 4 + q, i * 5 + q, i * 5 + q, i * 5 - 4 + q, i * 5 + 1 + q);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    add(d, g, Object.assign(pad.clone(), { side: T.DoubleSide }));
    RS(d, 0.17, 0.05, 0.16, kM.blk, 0, -0.222, -0.68, 0.03, 0, 0, 0.02, 0.008);
    add(d, new T.CylinderGeometry(0.05, 0.055, 0.014, 36), kM.kn, 0, -0.2, -0.765);
    add(d, new T.CircleGeometry(0.046, 36), new T.MeshPhysicalMaterial({ color: 0x0b1a12, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.5 }), 0, -0.1925, -0.765, -Math.PI / 2);
  }
  // ---- approach lights: slow (green), right (amber ring), fast (red). They sit left of the head-up display, as on the real aircraft
  {
    const G = new T.Group();
    G.position.set(-0.19, -0.115, -0.72);
    G.rotation.set(-0.12, 0.26, 0);
    G.scale.setScalar(1.12);
    d.add(G);
    RS(G, 0.036, 0.092, 0.03, kM.blk, 0, 0, 0, 0, 0, 0, 0.007, 0.003);
    const mk = (s, y, c) => {
      const m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
      const o = add(G, s.isBufferGeometry ? s : new T.ShapeGeometry(s, 20), m, 0, y, 0.0015);
      o.userData.keep = 1;
      o.castShadow = false;
      return m;
    };
    const chev = k => {
        const s = new T.Shape();
        s.moveTo(-0.012, 0.009 * k);
        s.lineTo(-0.0068, 0.009 * k);
        s.lineTo(0, -0.0015 * k);
        s.lineTo(0.0068, 0.009 * k);
        s.lineTo(0.012, 0.009 * k);
        s.lineTo(0, -0.0095 * k);
        return s;
      },
      ring = new T.RingGeometry(0.0056, 0.0098, 32);
    const a = mk(chev(1), 0.027, 0x0c2a12),
      b = mk(ring, 0, 0x33200a),
      c = mk(chev(-1), -0.027, 0x330a08);
    upd.push(s => {
      const on = !s.down && s.gr >= 1 && !s.crashed,
        q = s.al,
        set = (m, k, r, g, b_) => m.color.setRGB(k ? r : r * 0.03, k ? g : g * 0.03, k ? b_ : b_ * 0.03);
      set(a, on && q < -0.35, 0.3, 3.4, 0.6);
      set(b, on && q > -0.75 && q < 0.75, 3.6, 1.9, 0.15);
      set(c, on && q > 0.35, 4, 0.35, 0.2);
    });
  }
  // warning lights on the coaming: wheels, hook, brakes, automatic throttle
  {
    const t = lv(512, 64, 180, (x, s) => {
      x.fillStyle = '#08090a';
      x.fillRect(0, 0, 512, 64);
      sans(x, 22, 800);
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      const low_ = !s.down && s.h < 500 && s.fs == 2,
        bl = (s.t * 3) % 1 < 0.6;
      [
        ['WHEELS', low_ && s.gr < 1 && bl, '#ff4b38'],
        ['HOOK', low_ && s.hk < 1 && bl, '#ff4b38'],
        ['BRAKES', s.brk > 0.5, '#ffb02e'],
        ['AUTO THR', s.tm == 1 && !s.down, '#5dff8a']
      ].forEach(([n, on, c], i) => {
        x.fillStyle = on ? c : '#15181a';
        x.fillRect(i * 128 + 5, 6, 118, 52);
        x.fillStyle = on ? '#120a04' : '#4b5257';
        x.fillText(n, i * 128 + 64, 34);
      });
    });
    const G = new T.Group();
    G.position.set(0.21, -0.176, -0.668);
    G.rotation.set(-0.16, -0.16, 0);
    d.add(G);
    RS(G, 0.15, 0.026, 0.02, kM.blk, 0, 0, 0, 0, 0, 0, 0.004, 0.002);
    const m = add(G, new T.PlaneGeometry(0.142, 0.018), new T.MeshBasicMaterial({ map: t }), 0, 0, 0.0012);
    m.userData.keep = 1;
    m.castShadow = false;
    U.scr.push(m.material);
  }
  // ---- main instrument panel
  const A = Pnl(d, 800, 560, [0, -0.505, -0.625], [-0.2, 0, 0], pan);
  A.sec(6, 6, 226, 548);
  A.sec(236, 6, 328, 86);
  A.sec(236, 96, 328, 458);
  A.sec(568, 6, 226, 548);
  // air combat panel
  A.t('ACM', 400, 15, 4.2, '#eef2f4', 'center', 700);
  A.rr(362, 26, 76, 54, '#1a1c1e', 2, '#9a9a9a');
  A.t('MASTER ARM', 400, 32, 3.6);
  A.tog(400, 56, -1, 1.5);
  A.guard(400, 58, 20, 34);
  A.t('SAFE', 400, 76, 3);
  for (const [i, n] of ['GUN', 'SW', 'SP/PH', 'BRSIT', 'VSL', 'PAL'].entries()) {
    const X = i < 3 ? 254 + i * 34 : 482 + (i - 3) * 32;
    A.kor(X + (i < 3 ? 6 : 0), 52, n, i < 3 ? '' : 'SEL', '', 20);
  }
  // the two round-cornered tubes in the middle: attitude above, situation below
  const vt = lv(640, 640, 33, (x, s) => catVDI(x, s)),
    ht = lv(640, 640, 90, (x, s) => catHSD(x, s));
  A.t('VERTICAL DISPLAY', 400, 104, 3.4);
  A.scr(400, 196, 176, 168, vt, { bz: 13, m: kM.kn });
  A.t('HORIZONTAL SITUATION', 400, 302, 3.4);
  A.scr(400, 392, 168, 162, ht, { bz: 13, m: kM.kn });
  for (const [X, Y, n] of [
    [262, 118, 'BRT'],
    [262, 154, 'CONT'],
    [538, 118, 'TEST'],
    [538, 154, 'PITCH'],
    [262, 324, 'BRT'],
    [262, 360, 'CONT'],
    [538, 324, 'HDG'],
    [538, 360, 'CRS']
  ]) {
    A.knob(X, Y + 9, 7.5, (X * Y) % 5, 'rnd');
    A.t(n, X, Y - 6, 3.4);
  }
  // angle of attack: a moving tape left of the upper tube
  const tape = (X, Y, w, h, title, f, ms = 90) => {
    A.scr(X, Y, w, h, lv(Math.round(w * 5), Math.round(h * 5), ms, f), { bz: 5, m: kM.kn });
    A.t(title, X, Y - h / 2 - 9, 3.6);
  };
  tape(262, 236, 26, 84, 'AOA', (x, s) => {
    x.fillStyle = '#0a0b0c';
    x.fillRect(0, 0, 130, 420);
    const u = catUnits(s),
      k = 19;
    x.textAlign = 'right';
    x.textBaseline = 'middle';
    sans(x, 30, 700);
    for (let i = 0; i <= 30; i++) {
      const y = 210 - (i - u) * k;
      if (y < -20 || y > 440) continue;
      x.fillStyle = '#eef2ee';
      x.fillRect(66, y - 1.5, i % 5 ? 14 : 26, 3);
      if (i % 5 == 0) x.fillText(i, 58, y);
    }
    x.fillStyle = '#ffb02e';
    x.fillRect(100, 210 - (16 - u) * k, 22, 2 * k);
    x.fillStyle = '#fff';
    tri(x, 128, 196, 128, 224, 94, 210);
  });
  // wing sweep
  tape(538, 236, 26, 84, 'SWEEP', (x, s) => {
    x.fillStyle = '#0a0b0c';
    x.fillRect(0, 0, 130, 420);
    x.textAlign = 'left';
    x.textBaseline = 'middle';
    sans(x, 27, 700);
    for (let i = 20; i <= 68; i += 4) {
      const y = 30 + ((i - 20) / 48) * 360;
      x.fillStyle = '#eef2ee';
      x.fillRect(48, y - 1.5, (i - 20) % 12 ? 12 : 22, 3);
      if ((i - 20) % 12 == 0) x.fillText(i, 78, y);
    }
    x.fillStyle = '#ffb02e';
    const y = 30 + ((s.sw - 20) / 48) * 360;
    tri(x, 4, y - 15, 4, y + 15, 42, y);
  });
  A.t('MISSILE', 262, 432, 3.4);
  A.tog(262, 446, 1, 1.2);
  A.t('CMPTR', 538, 432, 3.4);
  A.tog(538, 446, -1, 1.2);
  A.t('EMERG STORES JETT', 400, 502, 3.6);
  A.rr(378, 510, 44, 30, '#d9a514', 3, '#a0a0a0');
  A.rr(382, 514, 36, 22, '#17181a', 2);
  A.knob(400, 525, 8, 0.4, 'rnd', kM.red);
  // left: radar height, speed, height, climb
  const ring = (n, a0, a1, v0, v1, l) => Array.from({ length: n + 1 }, (_, i) => [lerp(v0, v1, i / n), lerp(a0, a1, i / n), l ? l(lerp(v0, v1, i / n)) : '']);
  const dSpd = dial(A, 168, 74, 44, { sc: [[80, 20, ''], [100, 40, 1], [150, 85, ''], [200, 130, 2], [300, 185, 3], [400, 225, 4], [500, 258, 5], [600, 288, 6], [700, 315, 7], [800, 340, 8]], mn: 5, t: 'KNOTS', u: '× 100' }),
    dAlt = dial(A, 168, 182, 44, { sc: ring(10, 0, 360, 0, 1000, v => (v == 1000 ? '' : v / 100)), mn: 5, t: 'ALT', u: '100 FT', ty: -0.34, uy: 0.56 }),
    dRad = dial(A, 58, 66, 34, { sc: [[0, 0, 0], [100, 60, 1], [200, 110, 2], [400, 170, 4], [600, 210, 6], [1000, 260, 10], [5000, 318, 50]], mn: 2, t: 'RADAR', u: 'FT × 100' }),
    dVs = dial(A, 58, 160, 34, { sc: [[-6, -270, 6], [-4, -240, 4], [-2, -180, 2], [-1, -135, 1], [0, -90, 0], [1, -45, 1], [2, 0, 2], [4, 60, 4], [6, 90, 6]], mn: 2, t: 'CLIMB', u: '1000 FPM' }),
    altD = lv(200, 64, 120, (x, s) => {
      x.fillStyle = '#050607';
      x.fillRect(0, 0, 200, 64);
      x.fillStyle = '#f1f5f2';
      x.textAlign = 'right';
      x.textBaseline = 'middle';
      mono(x, 54, 1);
      x.fillText(Math.round(Math.max(0, catAlt(s)) / 20) * 20, 192, 36);
    });
  A.scr(168, 198, 34, 11, altD, { bz: 2, m: kM.blk });
  upd.push(s => {
    const kt = catAir(s) * 1.944,
      ft = Math.max(0, catAlt(s));
    dSpd.set(clamp(kt, 80, 800));
    dAlt.set(ft % 1000);
    dRad.set(clamp((s.h + low(s)) * 3.2808, 0, 5000));
    dVs.set(clamp((s.down ? 0 : s.vs) / 1000, -6, 6));
  });
  // engines: three pairs of tapes, then nozzles and pressures
  const et = lv(900, 620, 90, (x, s) => catEng(x, s));
  A.t('ENGINES', 118, 246, 4, '#eef2f4', 'center', 700);
  A.scr(118, 318, 180, 122, et, { bz: 9, m: kM.kn });
  for (const i of [0, 1]) {
    const n = dial(A, 52 + i * 44, 432, 17, { sc: [[0, -130, 0], [1, 130, 5]], mn: 5, t: 'NOZ', ls: 0.26 }),
      o = dial(A, 52 + i * 44, 488, 17, { sc: [[0, -130, 0], [100, 130, 100]], mn: 5, t: 'OIL', ls: 0.24 }),
      h = dial(A, 142 + i * 44, 432, 17, { sc: [[0, -130, 0], [4, 130, 4]], mn: 4, t: 'HYD', ls: 0.26 });
    upd.push(s => {
      const e = i ? s.en2 : s.en1,
        a = i ? s.ab2 : s.ab1;
      n.set(Math.max(a, 1 - smooth(0.12, 0.8, e)));
      o.set(22 + e * 30);
      h.set(3 + 0.06 * Math.sin(s.t * 1.3 + i));
    });
  }
  A.t('L', 52, 406, 3.6);
  A.t('R', 96, 406, 3.6);
  A.kor(142, 490, 'L FIRE', '', '', 20);
  A.kor(186, 490, 'R FIRE', '', '', 20);
  A.t('F-14   NS HALCYON', 118, 540, 3.2, '#8b959b');
  // right: spare horizon, compass, push meter, clock, fuel, moving surfaces
  {
    const D = dial(A, 632, 74, 44, { sc: [[0, 0, ''], [30, 30, ''], [60, 60, ''], [90, 90, ''], [270, 270, ''], [300, 300, ''], [330, 330, '']], nd: 0 }),
      b = new T.Mesh(new T.SphereGeometry(0.0395, 40, 28), new T.MeshStandardMaterial({ map: ballT(), roughness: 0.45, emissiveMap: ballT(), emissive: 0xffffff, emissiveIntensity: 0.12 }));
    b.userData.keep = 1;
    b.rotation.order = 'ZXY';
    b.position.set(D.X, D.Y, -0.02);
    b.scale.z = 0.72;
    A.G.add(b);
    add(A.G, new T.RingGeometry(0.0362, 0.045, 48), new T.MeshStandardMaterial({ color: 0x0a0b0c, roughness: 0.6 }), D.X, D.Y, 0.0052);
    for (const e of [-1, 1]) BX(A.G, 0.014, 0.002, 0.0012, amM, D.X + e * 0.016, D.Y, 0.0088);
    A.t('STANDBY', 632, 124, 3.2);
    upd.push(s => b.rotation.set(s.p, -Math.PI / 2, s.roll));
  }
  const dG = dial(A, 738, 60, 31, { sc: ring(12, -210, 90, -4, 8, v => (v % 2 ? '' : v)), mn: 2, t: 'G' }),
    dCk = dial(A, 738, 142, 28, { sc: ring(12, 0, 360, 0, 12, v => (v == 0 ? 12 : v == 12 ? '' : v % 3 ? '' : v)), mn: 5, nl: 0.55 }),
    ckm = dCk.mk(0.84, 0.0012, needM, 0.0032),
    dHd = dial(A, 632, 184, 46, { sc: ring(12, 0, 360, 0, 360, () => ''), mn: 3, nd: 0 }),
    card_ = new T.Group();
  card_.position.set(dHd.X, dHd.Y, 0.002);
  card_.userData.keep = 1;
  A.G.add(card_);
  {
    const t = tex(256, 256, x => {
      x.fillStyle = '#0b0c0d';
      x.fillRect(0, 0, 256, 256);
      x.translate(128, 128);
      x.fillStyle = '#f0f3ef';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      sans(x, 26, 700);
      for (let i = 0; i < 72; i++) {
        x.save();
        x.rotate((i * 5) / 57.2958);
        x.fillRect(-1.2, -124, 2.4, i % 2 ? 8 : 15);
        if (i % 6 == 0) x.fillText(['N', 3, 6, 'E', 12, 15, 'S', 21, 24, 'W', 30, 33][i / 6], 0, -92);
        x.restore();
      }
    });
    add(card_, new T.CircleGeometry(0.043, 48), new T.MeshStandardMaterial({ map: t, roughness: 0.6, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12 }));
  }
  const shipN = dHd.mk(0.74, 0.004, amM, 0.0034, 0.7); // points at the ship
  BX(A.G, 0.0022, 0.012, 0.0012, kM.wht, dHd.X, dHd.Y + 0.041, 0.006);
  A.t('SHIP: AMBER', 632, 236, 3.2);
  A.t('CLOCK', 738, 177, 3.2);
  upd.push(s => {
    const h = cvHdg(s);
    dG.set(clamp(s.nz, -4, 8));
    card_.rotation.z = h / 57.2958;
    shipN.rotation.z = -(cvBrg(s)[0] - h) / 57.2958;
    const c = +cfg.time + s.t / 3600;
    dCk.set(c % 12);
    ckm.rotation.z = -(c % 1) * Math.PI * 2;
  });
  A.t('FUEL   LB', 682, 256, 4, '#eef2f4', 'center', 700);
  A.scr(682, 286, 176, 40, lv(880, 200, 300, (x, s) => catFuel(x, s)), { bz: 7, m: kM.kn });
  A.t('SURFACES', 682, 324, 4, '#eef2f4', 'center', 700);
  A.scr(682, 372, 176, 72, lv(880, 360, 110, (x, s) => catSurf(x, s)), { bz: 7, m: kM.kn });
  A.t('CABIN', 610, 424, 3.2);
  const cab = dial(A, 610, 448, 19, { sc: [[0, -130, 0], [50, 130, 50]], mn: 5, ls: 0.24 });
  cab.set(8);
  for (const [i, n] of ['L GEN', 'R GEN', 'OXY LOW', 'LADDER', 'CANOPY', 'WSHLD HOT', 'FUEL LOW', 'START'].entries()) A.kor(652 + (i % 4) * 34, 438 + ((i / 4) | 0) * 38, '', n, n == 'LADDER' ? '' : '', 26, ' ');
  A.t('CAUTION', 703, 416, 3.2);
  A.t('HARD LANDING LIMIT 25 FPS', 682, 540, 3, '#8b959b');
  A.done();
  U.pn.push(A.m);
  U.scr.push(...A.scrs);
  // ---- slanted panels by the knees: landing gear on the left, hook on the right
  const L = Pnl(d, 150, 250, [-0.462, -0.545, -0.5], [-0.18, 0.62, 0], pan2),
    R = Pnl(d, 150, 250, [0.462, -0.545, -0.5], [-0.18, -0.62, 0], pan2);
  L.sec(4, 4, 142, 150, 'LANDING GEAR');
  L.sec(4, 158, 142, 88, 'LAUNCH BAR');
  R.sec(4, 4, 142, 150, 'ARRESTING HOOK');
  R.sec(4, 158, 142, 88, 'HYD ISOLATION');
  const lever = (P, X, Y, m, wheel) => {
    const g = new T.Group(),
      [a, b] = P.L(X, Y);
    g.position.set(a, b, 0.004);
    g.userData.keep = 1;
    P.G.add(g);
    BX(g, 0.012, 0.012, 0.075, kM.al, 0, 0, 0.037);
    if (wheel) {
      const w = add(g, new T.TorusGeometry(0.016, 0.0085, 12, 28), m, 0, 0, 0.078, 0, H);
      w.scale.set(1, 1, 1);
      add(g, Cyl(0.01, 0.01, 0.02, 16), m, 0, 0, 0.078, 0, 0, H);
    } else RS(g, 0.062, 0.026, 0.02, m, 0, 0, 0.088, 0, 0, 0, 0.008, 0.004);
    bake(g);
    return g;
  };
  L.rr(22, 30, 24, 92, '#0c0d0e', 6, '#404040');
  L.t('UP', 34, 24, 4);
  L.t('DOWN', 34, 130, 4);
  L.scr(96, 76, 62, 74, lv(310, 370, 150, (x, s) => catGear(x, s)), { bz: 6, m: kM.kn });
  R.rr(104, 30, 24, 92, '#0c0d0e', 6, '#404040');
  R.t('UP', 116, 24, 4);
  R.t('DOWN', 116, 130, 4);
  R.rr(18, 34, 66, 60, '#d9a514', 3, '#909090');
  for (let i = 0; i < 6; i++) {
    R.x.save();
    R.x.beginPath();
    R.x.rect(18, 34, 66, 60);
    R.x.clip();
    R.x.fillStyle = '#141414';
    R.x.translate(18 + i * 15, 64);
    R.x.rotate(0.7);
    R.x.fillRect(-3.4, -70, 6.8, 140);
    R.x.restore();
  }
  R.rr(24, 40, 54, 48, '#17191b', 2);
  R.t('HOOK', 51, 54, 9, '#f2f5f6', 'center', 800);
  R.t('BY-PASS', 51, 72, 5);
  L.kor(46, 206, 'NORM', 'LOCK', '', 26);
  L.tog(104, 206, 1, 1.7);
  L.t('ABORT', 104, 184, 3.6);
  L.t('EXTEND', 104, 230, 3.6);
  R.tog(46, 206, 1, 1.7);
  R.tog(104, 206, 1, 1.7);
  R.t('T.O. / LDG', 46, 184, 3.4);
  R.t('FLT', 46, 230, 3.4);
  R.t('PUMP', 104, 184, 3.6);
  const gl = lever(L, 34, 48, kM.wht, 1),
    hl = lever(R, 116, 48, hz);
  const mv = (o, P, Y0, Y1, k) => (o.position.y += (P.L(0, lerp(Y0, Y1, k))[1] - o.position.y) * 0.3);
  upd.push(s => {
    mv(gl, L, 48, 108, s.gs);
    mv(hl, R, 48, 108, s.hs);
  });
  hit(L.G, 0.05, 0.11, 0.1, L.L(34, 76)[0], L.L(34, 76)[1], 0.05, () => setGearSel(g.gs ? 0 : 1), 'Landing gear');
  hit(R.G, 0.075, 0.11, 0.11, R.L(116, 76)[0], R.L(116, 76)[1], 0.05, () => setHook(g.hs ? 0 : 1), 'Arresting hook');
  for (const P of [L, R]) {
    P.done();
    U.pn.push(P.m);
    U.scr.push(...(P.scrs || []));
  }
  // ---- side consoles
  const cons = (sd, secs) => {
    const P = Pnl(d, 170, 900, [sd * 0.455, -0.655, 0.03], [-H + 0.04, 0, 0], pan2, { ppm: 3 });
    let y = 6;
    for (const [n, h, f] of secs) {
      P.sec(4, y, 162, h, n);
      f && f(P, y);
      y += h + 4;
    }
    return P;
  };
  const rows = (n, k, st) => (P, y) => {
    const r = rng(n * 7 + k);
    for (let i = 0; i < n * k; i++) {
      const X = 24 + (i % n) * (122 / Math.max(1, n - 1)),
        Y = y + 26 + ((i / n) | 0) * 34;
      r() < 0.55 ? P.tog(X, Y, r() < 0.5 ? 1 : -1, 1.25) : P.knob(X, Y, 6.5, r() * 5 - 2.5, r() < 0.5 ? 'bar' : 'rnd');
      P.t(st[i % st.length], X, Y - 14, 3.2);
    }
  };
  const Lc = cons(-1, [
      ['', 120, null],
      ['THROTTLE', 268, null],
      ['AFCS', 96, rows(4, 2, ['PITCH', 'ROLL', 'YAW', 'ENGAGE', 'ACL', 'VEC', 'HDG', 'ALT'])],
      ['UHF 1', 92, rows(4, 2, ['VOL', 'SQL', 'MODE', 'PRESET', 'MHZ', 'KHZ', 'TONE', 'ADF'])],
      ['TACAN', 92, rows(4, 2, ['10', '1', 'X/Y', 'MODE'])],
      ['INLET RAMPS', 92, rows(3, 2, ['L AUTO', 'R AUTO', 'TEST'])],
      ['ICS', 96, rows(4, 2, ['VOL', 'HOT MIC', 'ALR', 'SW'])]
    ]),
    Rc = cons(1, [
      ['MASTER GEN', 118, rows(4, 2, ['L GEN', 'R GEN', 'EMERG', 'TEST'])],
      ['COMPASS', 92, rows(4, 2, ['HDG', 'SYNC', 'LAT', 'MODE'])],
      ['AIR COND', 122, rows(4, 3, ['TEMP', 'MODE', 'L BLEED', 'R BLEED', 'RAM AIR', 'PRESS'])],
      ['INTERIOR LIGHTS', 122, rows(4, 3, ['INST', 'CONSL', 'FLOOD', 'CAUT'])],
      ['EXTERIOR LIGHTS', 122, rows(4, 3, ['POS', 'TAIL', 'FORM', 'A-COLL', 'TAXI', 'HOOK BYP'])],
      ['HUD / VDI', 122, rows(4, 3, ['T.O.', 'CRUISE', 'A/A', 'A/G', 'LDG', 'DECLUT'])],
      ['CANOPY', 118, rows(3, 2, ['OPEN', 'HOLD', 'CLOSE'])]
    ]);
  for (const P of [Lc, Rc]) {
    P.done();
    U.pn.push(P.m);
  }
  // throttles: two grips side by side, the flap lever outside them, the wing sweep handle inside
  {
    const Q = new T.Group();
    Q.position.set(-0.455, -0.65, -0.13);
    d.add(Q);
    RS(Q, 0.15, 0.25, 0.03, kM.blk, 0, 0.006, 0, -H, 0, 0, 0.02, 0.006);
    for (const x of [-0.05, -0.014, 0.022, 0.056]) BX(Q, 0.007, 0.004, 0.2, kM.rub, x, 0.009, 0);
    const mk = (x, h, f) => {
      const g_ = new T.Group();
      g_.position.set(x, -0.1, 0);
      g_.userData.keep = 1;
      Q.add(g_);
      BX(g_, 0.007, h + 0.1, 0.018, kM.al, 0, (h + 0.1) / 2, 0);
      f(g_, h + 0.1);
      bake(g_);
      return g_;
    };
    const grip = sd => (p, y) => {
        RS(p, 0.042, 0.062, 0.05, kM.blk, sd * 0.014, y + 0.02, 0.025, 0, 0, 0, 0.014, 0.008);
        add(p, Cyl(0.006, 0.006, 0.008, 14), kM.kg, sd * 0.03, y + 0.03, 0.0, 0, 0, H);
        BX(p, 0.012, 0.008, 0.012, kM.red, sd * 0.012, y + 0.053, 0.004);
      },
      t1 = mk(-0.014, 0.075, grip(-1)),
      t2 = mk(0.022, 0.075, grip(1)),
      fl = mk(-0.05, 0.05, (p, y) => RS(p, 0.02, 0.03, 0.06, kM.wht, 0, y, 0.03, 0, 0, 0, 0.008, 0.004)),
      sw = mk(0.056, 0.035, (p, y) => RS(p, 0.018, 0.022, 0.04, hz, 0, y, 0.02, 0, 0, 0, 0.007, 0.003));
    upd.push(s => {
      const a = lerp(0.42, -0.5, clamp(s.th / 2));
      t1.rotation.x = t2.rotation.x = a;
      fl.rotation.x = lerp(-0.4, 0.4, s.fl);
      sw.rotation.x = lerp(-0.45, 0.4, (s.sw - 20) / 48);
    });
    hit(Q, 0.08, 0.13, 0.24, 0.004, 0.06, 0, () => setThrust(g.tm >= 3 ? 0 : g.tm + 1), 'Throttles: idle, auto, full, afterburner');
    hit(Q, 0.028, 0.1, 0.2, -0.056, 0.05, 0, () => setFlap(g.fs == 2 ? 0 : g.fs + 1), 'Flaps');
  }
  // ---- stick: a pistol grip with trigger, bomb button and trim hat
  {
    const st = new T.Group();
    st.position.set(0, -1.06, -0.3);
    st.userData.keep = 1;
    d.add(st);
    rod(st, [0, 0, 0], [0, 0.2, 0.012], 0.016, kM.kn, 18);
    rod(st, [0, 0.2, 0.012], [0, 0.29, 0.0], 0.013, kM.kn, 18);
    add(st, new T.SphereGeometry(0.03, 20, 12, 0, 7, 0, 1.6), kM.rub, 0, 0, 0).scale.set(1.8, 1, 1.8);
    const gp = Lathe(
      [
        [0, 0.15],
        [0.017, 0.149],
        [0.023, 0.138],
        [0.0235, 0.115],
        [0.018, 0.09],
        [0.0195, 0.066],
        [0.0185, 0.04],
        [0.021, 0.018],
        [0.0235, 0.006],
        [0.018, 0]
      ],
      26
    );
    gp.scale(0.95, 1, 1.25);
    add(st, gp, M(0x15171a, { roughness: 0.55 }), 0, 0.27, 0.004, -0.12);
    RS(st, 0.05, 0.034, 0.04, kM.blk, 0, 0.415, 0.0, 0.35, 0, 0, 0.012, 0.006);
    add(st, Cyl(0.0065, 0.0072, 0.009, 16), kM.red, -0.013, 0.422, 0.014, 0.6);
    add(st, Cyl(0.0055, 0.008, 0.009, 16), kM.kg, 0.012, 0.424, 0.012, 0.6);
    add(st, Ball(0.0052, 12), kM.kn, 0.0, 0.408, 0.021);
    BX(st, 0.009, 0.026, 0.008, kM.red, 0, 0.385, -0.03, 0.25);
    BX(st, 0.014, 0.012, 0.03, kM.kn, -0.02, 0.37, 0.0);
    bake(st);
    upd.push(s => st.rotation.set(0.02 + s.sy * 0.13, 0, -s.sx * 0.15));
  }
  // ---- tub: walls, floor, pedals, the pilot's side of the seat
  for (const s of [-1, 1]) {
    dkPatch(d, [s * 0.545, -0.655, -0.62], [s * 0.545, -0.655, 0.75], [s * 0.52, -0.45, 0.75], [s * 0.49, -0.45, -0.72], 0, tub, 8);
    dkPatch(d, [s * 0.37, -1.3, -0.95], [s * 0.37, -1.3, 0.6], [s * 0.37, -0.66, 0.6], [s * 0.37, -0.66, -0.6], 0, dark, 4);
    dkPatch(d, [s * 0.385, -0.222, -0.683], [s * 0.385, -0.82, -0.565], [s * 0.55, -0.82, -0.52], [s * 0.492, -0.262, -0.68], 0, dark, 4);
    // canopy hook openings along the rail and the hoses
    for (let i = 0; i < 5; i++) RS(d, 0.05, 0.028, 0.012, kM.blk, s * 0.512, -0.51, -0.42 + i * 0.24, 0, -s * H, 0, 0.006, 0.002);
    rod(d, [s * 0.5, -0.56, -0.5], [s * 0.505, -0.56, 0.6], 0.008, kM.kg, 8);
    RS(d, 0.1, 0.13, 0.02, kM.al, s * 0.16, -1.03, -0.93, -0.35, 0, 0, 0.012, 0.004);
    for (let i = 0; i < 4; i++) BX(d, 0.09, 0.006, 0.006, kM.rub, s * 0.16, -1.075 + i * 0.03, -0.908 - i * 0.011);
    rod(d, [s * 0.16, -1.1, -0.95], [s * 0.16, -1.25, -1.02], 0.014, kM.kg, 10);
  }
  BX(d, 0.78, 0.02, 1.7, dark, 0, -1.3, -0.2);
  BX(d, 0.8, 0.7, 0.02, dark, 0, -1.0, -1.05);
  RS(d, 0.26, 0.3, 0.2, tub, 0, -0.93, -0.62, -0.12, 0, 0, 0.02, 0.008);
  // knee-high centre pedestal
  {
    const P = Pnl(d, 210, 170, [0, -0.865, -0.515], [-0.5, 0, 0], pan2, { bare: 1 });
    P.sec(3, 3, 204, 164, 'CTR DIR / CVPAD');
    rows(4, 3, ['CH A', 'CH B', 'TACAN', 'DEST', 'STEER', 'AWL', 'VEC', 'MAN'])(P, 6);
    P.done();
    U.pn.push(P.m);
  }
  // ---- head-up display: symbols projected on the windscreen
  {
    const [x, t] = cvT(800, 740);
    t.colorSpace = T.NoColorSpace;
    t.userData.deck = 1;
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide });
    m.color.setRGB(0.55, 2.6, 0.9);
    const o = add(d, new T.PlaneGeometry(HUDW[0], HUDW[1]), m, 0, HUDW[2], HUDW[3]);
    o.userData.keep = 1;
    o.castShadow = o.receiveShadow = false;
    o.renderOrder = 7;
    U.hud = { x, t, m };
    upd.push((s, n) => {
      m.color.setRGB(0.42, 2.1, 0.66).multiplyScalar(lerp(1.15, 0.5, n));
      catHUD(x, s);
      t.needsUpdate = true;
    });
  }
  bake(d);
  dkLight(d, U);
  d.traverse(o => {
    if (!o.isMesh) return;
    const b = o.material.isMeshBasicMaterial || o.material.transparent;
    o.castShadow = !b;
    o.receiveShadow = !b;
  });
  U.tick = (s, n, f) => {
    for (const q of upd) q(s, n);
    const now = performance.now();
    for (const q of live)
      if (f || now - q.n > q.ms) {
        q.n = now;
        q.f(q.x, s);
        q.t.needsUpdate = true;
      }
  };
  return (decks[key] = S);
}
// ---- numbers for the instruments. The ship heads west into the wind; her angled deck points 8.5 degrees further left
const cvHdg = s => ((((262 - s.yaw * 57.2958) % 360) + 360) % 360),
  catAlt = s => (s.h - CV.sea) * 3.2808,
  catAir = s => (s.down ? s.v + s.wH * Math.cos(s.yaw) : s.v),
  // the F-14's own units: 15 is right for the approach
  catUnits = s => clamp(15 + (s.aoa - F14.on) * 57.2958 * 1.0928, 0, 30),
  // compass bearing and distance (nautical miles) to the ramp
  cvBrg = s => {
    const x = -s.x,
      z = 1500 - s.d;
    return [(262 + Math.atan2(x, z) * 57.2958 + 360) % 360, Math.hypot(x, z) / 1852];
  };
const GRN = ['#02120a', '#0b5a34', '#3ae08a', '#a9ffd0'];
function catVDI(x, s) {
  const W = 640,
    k = 9.5; // pixels for one degree
  x.save();
  x.fillStyle = GRN[0];
  x.fillRect(0, 0, W, W);
  x.translate(W / 2, W / 2);
  x.rotate(-s.roll);
  const y = Math.asin(clamp(Math.sin(s.p), -1, 1)) * 57.2958 * k,
    up = Math.cos(s.p) < 0 ? -1 : 1;
  if (up < 0) x.rotate(Math.PI);
  x.fillStyle = grd(x, 0, y - 700, 0, y, [0, '#0a4a2c'], [1, '#1f9a60']);
  x.fillRect(-900, y - 1800, 1800, 1800);
  x.fillStyle = grd(x, 0, y, 0, y + 700, [0, '#04160d'], [1, '#0a3a24']);
  x.fillRect(-900, y, 1800, 1800);
  // ground texture: rows that come closer
  x.fillStyle = '#1c7a4c';
  for (let i = 1; i < 9; i++) {
    const q = ((i + ((s.t * 0.7) % 1)) / 9) ** 2;
    for (let j = -7; j <= 7; j++) x.fillRect(j * (30 + q * 190) - 8 * (0.4 + q), y + 14 + q * 330, 16 * (0.4 + q) * 1.6, 3 + q * 7);
  }
  x.strokeStyle = GRN[3];
  x.fillStyle = GRN[3];
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(-900, y);
  x.lineTo(900, y);
  x.stroke();
  x.lineWidth = 3;
  sans(x, 24, 700);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let a = -80; a <= 80; a += 10) {
    if (!a) continue;
    const q = y - a * k;
    if (Math.abs(q) > 460) continue;
    x.beginPath();
    for (const e of [-1, 1]) {
      x.moveTo(e * 46, q);
      x.lineTo(e * 104, q);
    }
    x.stroke();
    x.fillText(Math.abs(a), 0, q);
  }
  x.restore();
  // fixed aircraft mark, heading, angle of attack, thrust
  x.strokeStyle = '#eafff2';
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(230, 320);
  x.lineTo(282, 320);
  x.lineTo(301, 342);
  x.lineTo(320, 320);
  x.lineTo(339, 342);
  x.lineTo(358, 320);
  x.lineTo(410, 320);
  x.stroke();
  x.fillStyle = '#04140ccc';
  x.fillRect(0, 0, W, 62);
  x.fillStyle = '#d8ffe6';
  sans(x, 27, 700);
  const h = cvHdg(s);
  for (let i = 0; i < 360; i += 5) {
    const w = ((((i - h + 540) % 360) + 360) % 360) - 180;
    if (Math.abs(w) > 30) continue;
    x.fillRect(320 + w * 10 - 1.5, 46, 3, i % 10 ? 8 : 16);
    if (i % 10 == 0) x.fillText(String(i / 10).padStart(2, '0'), 320 + w * 10, 28);
  }
  tri(x, 308, 78, 332, 78, 320, 62);
}
function catHSD(x, s) {
  const W = 640,
    c = 320,
    [b, nm] = cvBrg(s),
    h = cvHdg(s),
    rg = [2, 5, 10, 20, 50, 100, 200].find(r => r > nm * 1.1) || 400,
    R = 235,
    rad = a => ((a - h) * Math.PI) / 180;
  x.fillStyle = '#020c08';
  x.fillRect(0, 0, W, W);
  x.strokeStyle = GRN[2];
  x.fillStyle = GRN[3];
  x.lineWidth = 3;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  sans(x, 28, 700);
  for (let i = 0; i < 72; i++) {
    const a = rad(i * 5),
      q = i % 2 ? 10 : 20;
    x.beginPath();
    x.moveTo(c + Math.sin(a) * R, c - Math.cos(a) * R);
    x.lineTo(c + Math.sin(a) * (R + q), c - Math.cos(a) * (R + q));
    x.stroke();
    if (i % 6 == 0) x.fillText(['N', 3, 6, 'E', 12, 15, 'S', 21, 24, 'W', 30, 33][i / 6], c + Math.sin(a) * (R + 44), c - Math.cos(a) * (R + 44));
  }
  x.globalAlpha = 0.35;
  x.beginPath();
  x.arc(c, c, R / 2, 0, 7);
  x.stroke();
  x.globalAlpha = 1;
  // the ship, her angled deck and the way in
  const a = rad(b),
    r = (nm / rg) * R,
    X = c + Math.sin(a) * r,
    Y = c - Math.cos(a) * r,
    q = rad(262);
  x.save();
  x.translate(X, Y);
  x.rotate(q);
  x.setLineDash([12, 10]);
  x.beginPath();
  x.moveTo(0, 14);
  x.lineTo(0, 900);
  x.stroke();
  x.setLineDash([]);
  x.rotate(CV.a);
  x.fillRect(-7, -22, 14, 44);
  tri(x, -7, -22, 7, -22, 0, -36);
  x.restore();
  x.strokeStyle = '#eafff2';
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(c, c - 20);
  x.lineTo(c, c + 18);
  x.moveTo(c - 20, c);
  x.lineTo(c + 20, c);
  x.moveTo(c - 9, c + 16);
  x.lineTo(c + 9, c + 16);
  x.stroke();
  x.fillStyle = '#d8ffe6';
  tri(x, c - 11, 52, c + 11, 52, c, 78);
  sans(x, 30, 700);
  x.textAlign = 'left';
  x.fillText(nm.toFixed(1) + ' NM', 16, 30);
  x.fillText(String(Math.round(b) % 360).padStart(3, '0') + '°', 16, 66);
  x.textAlign = 'right';
  x.fillText('RNG ' + rg, 624, 30);
  x.fillText('WIND ' + Math.round(Math.hypot(s.wX, s.wH) * 1.944), 624, 612);
}
function catEng(x, s) {
  x.fillStyle = '#0a0b0c';
  x.fillRect(0, 0, 900, 620);
  x.textBaseline = 'middle';
  const col = (X, title, u, lab, f, red) => {
    x.fillStyle = '#eef2ee';
    x.textAlign = 'center';
    sans(x, 34, 700);
    x.fillText(title, X, 28);
    sans(x, 24, 600);
    x.fillText(u, X, 592);
    lab.forEach((v, i) => {
      const y = 540 - (i / (lab.length - 1)) * 460;
      x.fillStyle = '#eef2ee';
      x.fillRect(X - 14, y - 2, 28, 4);
      sans(x, 26, 700);
      x.fillText(v, X, y - 18);
    });
    for (const i of [0, 1]) {
      const v = clamp(f(i ? s.en2 : s.en1, i ? s.ab2 : s.ab1, i)),
        q = X + (i ? 44 : -92);
      x.fillStyle = '#1c2022';
      x.fillRect(q, 80, 48, 460);
      x.fillStyle = v > red ? '#ff6a3a' : '#f2f5f0';
      x.fillRect(q, 540 - v * 460, 48, v * 460);
      x.fillStyle = '#ff4030';
      x.fillRect(q - 4, 540 - red * 460, 56, 5);
    }
  };
  col(150, 'RPM', '% × 10', [0, 2, 4, 6, 8, 10], (e, a) => 0.6 + e * 0.38 + a * 0.01, 1);
  col(450, 'EGT', '°C × 100', [2, 4, 6, 8, 10, 12], (e, a, i) => 0.22 + e * 0.52 + a * 0.05 + 0.004 * Math.sin(s.t * 2 + i), 0.9);
  col(750, 'FF', 'LB/H × 1000', [0, 3, 6, 9, 12], (e, a) => 0.06 + e * e * 0.62 + a * 0.3, 1);
}
function catFuel(x, s) {
  x.fillStyle = '#0a0b0c';
  x.fillRect(0, 0, 880, 200);
  const f = Math.max(1200, 14200 - s.t * 4 - (s.ab1 > 0.5 ? 60 : 0));
  x.textBaseline = 'middle';
  for (const [i, n, v] of [
    [0, 'LEFT', f * 0.49],
    [1, 'RIGHT', f * 0.51],
    [2, 'TOTAL', f]
  ]) {
    x.fillStyle = '#9aa4a8';
    x.textAlign = 'center';
    sans(x, 30, 700);
    x.fillText(n, 147 + i * 293, 36);
    x.fillStyle = '#f4f8f4';
    mono(x, 84, 1);
    x.fillText(Math.round(v / 100) * 100, 147 + i * 293, 122);
  }
}
function catSurf(x, s) {
  x.fillStyle = '#0a0b0c';
  x.fillRect(0, 0, 880, 360);
  x.textBaseline = 'middle';
  x.textAlign = 'center';
  // the aircraft from above, with the wings where they are
  x.save();
  x.translate(170, 190);
  x.fillStyle = '#e8ede9';
  x.beginPath();
  [[0, -160], [12, -110], [18, -40], [44, -10], [46, 90], [30, 120], [-30, 120], [-46, 90], [-44, -10], [-18, -40], [-12, -110]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
  x.fill();
  for (const k of [-1, 1]) {
    x.save();
    x.translate(k * 42, 4);
    x.rotate(k * ((s.sw - 20) / 57.3));
    x.beginPath();
    [[0, -12], [k * 104, 26], [k * 104, 44], [0, 42]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
    x.fill();
    x.restore();
    x.beginPath();
    [[k * 30, 84], [k * 78, 128], [k * 74, 148], [k * 28, 124]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
    x.fill();
  }
  x.restore();
  const row = (y, n, v, c = '#f4f8f4') => {
    x.textAlign = 'left';
    x.fillStyle = '#9aa4a8';
    sans(x, 34, 700);
    x.fillText(n, 390, y);
    x.textAlign = 'right';
    x.fillStyle = c;
    x.fillText(v, 850, y);
  };
  row(48, 'WING SWEEP', Math.round(s.sw) + '°');
  row(114, 'FLAPS', Math.round(s.fl * 35) + '°');
  row(180, 'SLATS', s.fl > 0.05 ? 'OUT' : 'IN');
  row(246, 'SPEED BRAKE', s.sb > 0.05 ? Math.round(s.sb * 60) + '°' : 'IN', s.sb > 0.05 ? '#ffb02e' : '#f4f8f4');
  row(312, 'SPOILERS', s.sp > 0.1 ? 'UP' : 'DOWN');
}
function catGear(x, s) {
  x.fillStyle = '#0a0b0c';
  x.fillRect(0, 0, 310, 370);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (const [n, X, Y] of [
    ['NOSE', 155, 76],
    ['LEFT', 78, 220],
    ['RIGHT', 232, 220]
  ]) {
    const up = s.gr <= 0,
      dn = s.gr >= 1;
    x.fillStyle = '#e8ede9';
    x.fillRect(X - 58, Y - 44, 116, 88);
    if (dn) {
      x.fillStyle = '#17191a';
      x.beginPath();
      x.arc(X, Y + 6, 27, 0, 7);
      x.fill();
      x.fillRect(X - 5, Y - 34, 10, 30);
      x.fillStyle = '#2aa84a';
      x.fillRect(X - 58, Y + 38, 116, 6);
    } else if (up) {
      x.fillStyle = '#17191a';
      sans(x, 44, 800);
      x.fillText('UP', X, Y + 2);
    } else {
      x.save();
      x.beginPath();
      x.rect(X - 58, Y - 44, 116, 88);
      x.clip();
      x.fillStyle = '#c22a1a';
      for (let i = -3; i < 6; i++) {
        x.beginPath();
        x.moveTo(X - 58 + i * 34, Y + 44);
        x.lineTo(X - 41 + i * 34, Y + 44);
        x.lineTo(X + 9 + i * 34, Y - 44);
        x.lineTo(X - 8 + i * 34, Y - 44);
        x.fill();
      }
      x.restore();
    }
    x.fillStyle = '#9aa4a8';
    sans(x, 24, 700);
    x.fillText(n, X, Y + 62);
  }
  const L = s.lb > 0.5;
  x.fillStyle = L ? '#2aa84a' : '#2a2e30';
  x.fillRect(40, 312, 230, 46);
  x.fillStyle = L ? '#06180b' : '#7b8488';
  sans(x, 28, 800);
  x.fillText('LAUNCH BAR', 155, 336);
}
// ---- head-up display
const _hq = new T.Quaternion(),
  _hv = new V3();
function catHUD(x, s) {
  const W = 800,
    H = 740,
    ppm = W / HUDW[0];
  x.clearRect(0, 0, W, H);
  _hq.setFromEuler(eul.set(s.p, s.yaw, -s.roll, 'YXZ')).invert();
  // a direction in the world to a place on the glass
  const at = (X, Y, Z) => {
    _hv.set(X, Y, Z).applyQuaternion(_hq);
    if (_hv.z > -0.15) return null;
    const k = HUDW[3] / _hv.z;
    return [W / 2 + _hv.x * k * ppm, H / 2 - (_hv.y * k - HUDW[2]) * ppm];
  };
  x.strokeStyle = x.fillStyle = '#fff';
  x.lineWidth = 3.8;
  x.lineCap = 'round';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  sans(x, 27, 700);
  const flip = Math.cos(s.p) < 0 ? Math.PI : 0,
    hd = s.yaw + flip,
    seg = (...p) => {
      x.beginPath();
      p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
      x.stroke();
    };
  // pitch ladder, every five degrees, fixed to the horizon
  const dir = (el, dz) => {
    const c = Math.cos(el),
      a = hd + dz / Math.max(0.12, c);
    return at(-Math.sin(a) * c, Math.sin(el), -Math.cos(a) * c);
  };
  const dn = s.down ? 1 : 0;
  for (let e = -85; e <= 85; e += 5) {
    if (dn && Math.abs(e) > 6) continue;
    const el = e / 57.2958;
    for (const k of [-1, 1]) {
      const a = dir(el, -k * (e ? 0.055 : 0.03)),
        b = dir(el, -k * (e ? 0.11 : 0.19));
      if (!a || !b) continue;
      x.setLineDash(e < 0 ? [11, 9] : []);
      seg(a, b);
      x.setLineDash([]);
      if (e) {
        const c = dir(el - Math.sign(e) * 0.012, -k * 0.11),
          t = dir(el, -k * 0.128);
        if (c) seg(b, c);
        if (t) x.fillText(Math.abs(e), t[0], t[1]);
      }
    }
  }
  // where the jet is going (seen from the deck), with the bracket for the angle of attack
  if (!s.down && s.v > 30) {
    const v = at(s.ux || 0, s.vs * 0.00508, s.uz || -1);
    if (v) {
      const vx = clamp(v[0], 40, W - 40),
        vy = clamp(v[1], 60, H - 60);
      x.beginPath();
      x.arc(vx, vy, 13, 0, 7);
      x.stroke();
      seg([vx - 13, vy], [vx - 34, vy]);
      seg([vx + 13, vy], [vx + 34, vy]);
      seg([vx, vy - 13], [vx, vy - 26]);
      if (s.gr > 0.5) {
        const y = vy + clamp((catUnits(s) - 15) * 11, -80, 80);
        seg([vx - 46, y - 28], [vx - 58, y - 28], [vx - 58, y + 28], [vx - 46, y + 28]);
        seg([vx - 58, y], [vx - 46, y]);
      }
    }
  }
  // heading along the top, speed left, height right
  const h = cvHdg(s);
  x.save();
  x.beginPath();
  x.rect(230, 0, 340, 80);
  x.clip();
  for (let i = 0; i < 360; i += 5) {
    const w = ((((i - h + 540) % 360) + 360) % 360) - 180;
    if (Math.abs(w) > 20) continue;
    seg([400 + w * 12, 48], [400 + w * 12, i % 10 ? 56 : 64]);
    if (i % 10 == 0) x.fillText(String(i / 10).padStart(2, '0'), 400 + w * 12, 30);
  }
  x.restore();
  seg([392, 80], [400, 69], [408, 80]);
  sans(x, 42, 700);
  x.textAlign = 'right';
  x.fillText(Math.round(catAir(s) * 1.944), 150, 326);
  x.textAlign = 'left';
  x.fillText(Math.round(catAlt(s) / 10) * 10, 652, 326);
  sans(x, 27, 700);
  x.textAlign = 'right';
  x.fillText('M ' + (s.mch || 0).toFixed(2), 150, 366);
  x.fillText('G ' + (s.nz || 0).toFixed(1), 150, 398);
  x.fillText('α ' + catUnits(s).toFixed(0), 150, 430);
  x.textAlign = 'left';
  if (!s.down) x.fillText('VS ' + Math.round(s.vs / 50) * 50, 652, 366);
  const [, nm] = cvBrg(s);
  if (!s.down) x.fillText(nm.toFixed(1) + ' NM', 652, 398);
  if (s.hs) x.fillText('HOOK', 652, 430);
  // the bank scale at the bottom
  x.save();
  x.translate(400, 540);
  for (const a of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) {
    const r = a / 57.2958,
      q = a % 30 ? 10 : 18;
    seg([Math.sin(r) * 150, Math.cos(r) * 150], [Math.sin(r) * (150 + q), Math.cos(r) * (150 + q)]);
  }
  x.rotate(s.roll + flip);
  tri(x, -9, 132, 9, 132, 0, 147);
  x.restore();
  x.textAlign = 'center';
  sans(x, 26, 700);
  if (s.wo && (s.t * 3) % 1 < 0.6) x.fillText('WAVE OFF', 400, 200);
  if (s.cp == 3) x.fillText('READY', 400, 200);
}
