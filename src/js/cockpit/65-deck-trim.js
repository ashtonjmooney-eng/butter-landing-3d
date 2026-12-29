// ---------- what surrounds the panels: moulded linings, upholstery, fittings, the wall behind the crew, and soft light ----------
// a soft cushion: a rounded box. o.bend wraps its sides forward, o.waist narrows the bottom, q is how square it is
function pillow(w, h, d, o = {}) {
  return memo(['pil', w, h, d, JSON.stringify(o)].join(), () => {
    const n = o.n || 18, // how fine: small numbers for things there are many of
      b = new T.BoxGeometry(2, 2, 2, n, n, o.n ? 3 : 6),
      p = b.attributes.position,
      q = o.q || 5;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const r = Math.pow(Math.pow(Math.abs(x), q) + Math.pow(Math.abs(y), q), -1 / q) || 1,
        m = Math.max(Math.abs(x), Math.abs(y));
      if (m > 0) (x *= lerp(1, r * m, m * m)), (y *= lerp(1, r * m, m * m));
      z *= Math.pow(Math.max(0, 1 - Math.pow(m, 6)), 0.5);
      const k = 1 - (o.waist || 0) * (0.5 - y / 2);
      p.setXYZ(i, (x * w * k) / 2, (y * h) / 2, (z * d) / 2 + (o.bend || 0) * x * x + (o.lean || 0) * y * y);
    }
    b.deleteAttribute('uv1');
    return crease(b.toNonIndexed(), -0.3);
  });
}
// a moulded skin between two rails of points. f(v): how far it stands into the room, v from the first rail to the second
function dkSkin(d, A, B, f, inw, m, nv = 30) {
  const L = [0],
    n = A.length;
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(...A[i].map((c, k) => c - A[i - 1][k])));
  const us = [];
  for (let i = 0; i < n - 1; i++) {
    const c = Math.max(2, Math.ceil((L[i + 1] - L[i]) / 0.06));
    for (let j = 0; j < c + (i == n - 2 ? 1 : 0); j++) us.push([i, j / c]);
  }
  const P = [],
    V = [],
    I = [],
    a = new V3(),
    b = new V3(),
    N = new V3();
  us.forEach(([i, t], c) => {
    a.set(...A[i]).lerp(b.set(...A[i + 1]), t);
    const A0 = a.clone();
    a.set(...B[i]).lerp(b.set(...B[i + 1]), t);
    const B0 = a.clone();
    N.addVectors(A0, B0).multiplyScalar(0.5);
    inw(N);
    N.normalize();
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      a.lerpVectors(A0, B0, v).addScaledVector(N, f(v, L[i] + t * (L[i + 1] - L[i])));
      P.push(a.x, a.y, a.z);
      V.push((L[i] + t * (L[i + 1] - L[i])) * 1.4, v);
      if (c && j) {
        const o = c * (nv + 1) + j;
        I.push(o, o - 1, o - nv - 1, o - 1, o - nv - 2, o - nv - 1);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return add(d, g, dbl(m));
}
const bump1 = (v, a, b) => (v <= a || v >= b ? 0 : Math.sin(((v - a) / (b - a)) * Math.PI) ** 0.8),
  slot1 = (v, c, w = 0.012) => Math.exp(-(((v - c) / w) ** 2));
// linings of one side. R: { lo, hi, ov } rails of the starboard side
function dkLining(d, s, R, lin, lin2, floor) {
  const f = q => [q[0] * s, q[1], q[2]],
    up = v => v.set(-v.x * 0.75, -1, v.z < -0.4 ? 0.45 : 0.05),
    side = v => v.set(-Math.sign(v.x || s), 0.1, v.z < -0.8 ? 1 : 0);
  // the ceiling: a long soft roll beside the overhead panel, a groove, then a flat strip above the windows
  dkSkin(d, R.hi.map(f), R.ov.map(f), v => 0.012 + 0.058 * bump1(v, 0.27, 0.93) + 0.014 * bump1(v, 0.02, 0.24) - 0.012 * slot1(v, 0.255), up, lin);
  // below the windows: a padded sill, a groove, the kick panel
  dkSkin(d, R.lo.map(f), R.lo.map(q => [floor[0] * s, floor[1], Math.max(floor[2], q[2])]), v => 0.03 * bump1(v, 0.0, 0.1) + 0.012 * bump1(v, 0.13, 0.99) - 0.01 * slot1(v, 0.115, 0.008), side, lin2, 40);
}
// ---- pilot seat: moulded shell, upholstery in pieces, sheepskin, harness, armrests and rails
function pilotSeat(d, s, x, c1, c2, wool) {
  const st = new T.Group();
  st.position.set(x, -0.71, 0.15);
  st.scale.setScalar(0.95);
  d.add(st);
  const lt = PL(c1, 0.6, 'h'),
    dk = PL(new T.Color(c1).multiplyScalar(0.62).getHex(), 0.7, 'h'),
    sh = PL(c2, 0.4),
    wl = PL(wool, 1, 'w', { bumpScale: 2.2 }),
    bl = M(0x191c20, { roughness: 0.85 }),
    P = (p, w, h, e, m, X, Y, Z, rx = 0, ry = 0, rz = 0, o) => add(p, pillow(w, h, e, o), m, X, Y, Z, rx, ry, rz),
    F = -Math.PI / 2 + 0.07;
  // seat pan: two thigh pads, a sheepskin middle, side bolsters
  P(st, 0.47, 0.48, 0.12, sh, 0, -0.035, 0, F);
  for (const e of [-1, 1]) {
    P(st, 0.1, 0.46, 0.13, lt, e * 0.2, 0.015, 0, F);
    P(st, 0.165, 0.16, 0.09, lt, e * 0.082, 0.02, -0.165, F - 0.12);
  }
  P(st, 0.33, 0.33, 0.08, wl, 0, 0.018, 0.05, F);
  const b0 = new T.Group(),
    bk = new T.Group();
  b0.position.set(0, 0.03, 0.22);
  b0.rotation.x = 0.16;
  st.add(b0);
  b0.add(bk);
  bk.rotation.y = Math.PI; // +z of bk faces forward
  // hard shell, wrapped round the back
  P(bk, 0.5, 0.7, 0.05, sh, 0, 0.27, -0.005, 0, 0, 0, { bend: 0.075, waist: 0.12, q: 4 });
  P(bk, 0.4, 0.5, 0.03, dk, 0, 0.3, -0.026, 0, 0, 0, { bend: 0.045, waist: 0.1, q: 4 });
  // cushions
  P(bk, 0.3, 0.19, 0.1, wl, 0, 0.09, 0.07, 0, 0, 0, { bend: 0.02 });
  P(bk, 0.31, 0.21, 0.09, wl, 0, 0.285, 0.068, 0, 0, 0, { bend: 0.02 });
  P(bk, 0.33, 0.17, 0.08, lt, 0, 0.475, 0.062, 0, 0, 0, { bend: 0.02 });
  for (const e of [-1, 1]) P(bk, 0.095, 0.56, 0.12, lt, e * 0.19, 0.27, 0.095, 0, e * -0.4, e * 0.03);
  // headrest on two posts
  for (const e of [-1, 1]) rod(bk, [e * 0.06, 0.55, 0.03], [e * 0.06, 0.68, 0.035], 0.0075, kM.al, 14);
  P(bk, 0.29, 0.17, 0.1, lt, 0, 0.69, 0.055, -0.08, 0, 0, { bend: 0.03, q: 4 });
  P(bk, 0.21, 0.12, 0.05, wl, 0, 0.69, 0.095, -0.08, 0, 0, { bend: 0.015 });
  P(bk, 0.25, 0.13, 0.03, sh, 0, 0.69, 0.0, -0.08, 0, 0, { bend: 0.02, q: 4 });
  // the back as the cabin sees it: life vest pocket with its flap, handle, label, bolts
  P(bk, 0.27, 0.17, 0.05, dk, 0, 0.13, -0.05, 0, 0, 0, { bend: 0.015 });
  BX(bk, 0.25, 0.003, 0.006, kM.blk, 0, 0.185, -0.077);
  RS(bk, 0.055, 0.02, 0.003, kM.red, 0, 0.165, -0.078, 0, Math.PI, 0, 0.004, 0.001);
  rod(bk, [-0.07, 0.565, -0.045], [0.07, 0.565, -0.045], 0.007, kM.blk, 12);
  for (const e of [-1, 1]) {
    rod(bk, [e * 0.07, 0.565, -0.045], [e * 0.07, 0.565, -0.015], 0.007, kM.blk, 10);
    for (const y of [0.05, 0.47]) add(bk, Cyl(0.007, 0.008, 0.008, 14), kM.al, e * 0.17, y, -0.024, Math.PI / 2);
    // shoulder straps with adjusters
    const b = new T.Group();
    b.position.set(e * 0.07, 0.57, 0.108);
    bk.add(b);
    BX(b, 0.044, 0.5, 0.003, bl, 0, -0.25, 0.012, 0, 0, e * 0.1);
    BX(b, 0.053, 0.035, 0.007, kM.al, -e * 0.02, -0.34, 0.014, 0, 0, e * 0.1);
    BX(b, 0.044, 0.003, 0.07, bl, 0, 0.0, -0.02);
    // armrest on its pivot
    P(st, 0.07, 0.34, 0.06, lt, e * 0.285, 0.2, 0.04, -Math.PI / 2 + 0.04);
    RS(st, 0.05, 0.3, 0.02, sh, e * 0.285, 0.172, 0.05, -Math.PI / 2 + 0.04, 0, 0, 0.02, 0.005);
    add(st, Cyl(0.034, 0.034, 0.03, 24), sh, e * 0.268, 0.19, 0.225, 0, 0, Math.PI / 2);
    add(st, Cyl(0.012, 0.012, 0.034, 16), kM.al, e * 0.268, 0.19, 0.225, 0, 0, Math.PI / 2);
    // lap belt, rails
    BX(st, 0.15, 0.003, 0.046, bl, e * 0.13, 0.076, 0.11, 0, 0, e * -0.22);
    BX(st, 0.032, 0.03, 0.62, kM.al, e * 0.19, -0.545, 0.02);
    BX(st, 0.012, 0.012, 0.62, kM.blk, e * 0.19, -0.527, 0.02);
    BX(st, 0.05, 0.36, 0.2, kM.grey, e * 0.17, -0.34, 0.03);
    // electric seat switches on the side
    RS(st, 0.05, 0.16, 0.012, kM.kn, e * 0.243, -0.03, 0.02, 0, (e * Math.PI) / 2, Math.PI / 2, 0.008, 0.002);
    for (let i = 0; i < 3; i++) BX(st, 0.01, 0.016, 0.022, i ? kM.kg : kM.al, e * 0.25, -0.03, -0.03 + i * 0.05);
  }
  add(st, Cyl(0.03, 0.032, 0.018, 26), kM.al, 0, 0.082, 0.05, 0.1);
  add(st, Cyl(0.02, 0.02, 0.022, 20), kM.red, 0, 0.083, 0.05, 0.1);
  BX(st, 0.4, 0.05, 0.38, kM.grey, 0, -0.12, 0);
  return st;
}
// a headset on a hook: band, ear cups, microphone, coiled lead
function dkHeadset(d, x, y, z, ry) {
  const h = new T.Group();
  h.position.set(x, y, z);
  h.rotation.y = ry;
  d.add(h);
  add(h, new T.TorusGeometry(0.075, 0.007, 10, 26, Math.PI), kM.blk);
  for (const e of [-1, 1]) {
    add(h, pillow(0.055, 0.075, 0.045, { q: 3 }), kM.rub, e * 0.07, -0.025, 0, 0, Math.PI / 2);
    add(h, Cyl(0.024, 0.026, 0.012, 20), kM.kg, e * 0.093, -0.025, 0, 0, 0, Math.PI / 2);
  }
  rod(h, [0.095, -0.03, 0], [0.07, -0.09, 0.07], 0.0025, kM.al);
  add(h, pillow(0.02, 0.026, 0.02, { q: 2.5 }), kM.rub, 0.066, -0.094, 0.076);
  const c = [[-0.09, -0.06, 0], [-0.1, -0.2, 0.02], [-0.06, -0.36, 0.05], [0.0, -0.44, 0.02], [0.05, -0.5, -0.04]].map(q => new V3(...q));
  add(h, new T.TubeGeometry(new T.CatmullRomCurve3(c), 40, 0.0026, 7), kM.blk);
}
// small things fixed to the shell. o: where they go on the starboard side
function dkFittings(d, U0, s, o) {
  const { lin2 } = o;
  // air outlet: a ball in a ring; reading light on a stalk
  for (const [X, Y, Z] of o.vents) {
    add(d, new T.TorusGeometry(0.036, 0.007, 12, 30), kM.kg, s * X, Y, Z, Math.PI / 2 - 0.25);
    add(d, Ball(0.031, 20), lin2, s * X, Y + 0.006, Z);
    add(d, Cyl(0.014, 0.017, 0.02, 18), kM.rub, s * X, Y - 0.026, Z);
  }
  {
    const p = new T.CatmullRomCurve3([[0, 0, 0], [0.004, -0.04, 0.0], [-0.02, -0.075, -0.02], [-0.045, -0.09, -0.05]].map(q => new V3(s * (o.lamp[0] + q[0]), o.lamp[1] + q[1], o.lamp[2] + q[2])));
    add(d, new T.TubeGeometry(p, 20, 0.0055, 10), kM.blk);
    add(d, Cyl(0.012, 0.022, 0.05, 20), kM.blk, s * (o.lamp[0] - 0.05), o.lamp[1] - 0.105, o.lamp[2] - 0.055, 0.5, 0, s * -0.3);
    add(d, Cyl(0.022, 0.024, 0.01, 20), lin2, s * o.lamp[0], o.lamp[1] + 0.002, o.lamp[2]);
  }
  // grab handle over the side window, with its feet
  const [h0, h1] = o.grab.map(q => new V3(q[0] * s, q[1], q[2])),
    c = new T.CatmullRomCurve3([h0, h0.clone().add(new V3(-s * 0.03, -0.03, 0.012)), h0.clone().lerp(h1, 0.5).add(new V3(-s * 0.042, -0.042, 0)), h1.clone().add(new V3(-s * 0.03, -0.03, -0.012)), h1]);
  add(d, new T.TubeGeometry(c, 30, 0.0095, 12), kM.blk);
  for (const q of [h0, h1]) add(d, Cyl(0.017, 0.02, 0.012, 18), kM.kg, q.x, q.y, q.z);
  dkHeadset(d, s * o.head[0], o.head[1], o.head[2], s * 1.2);
  // tablet with the approach chart, on a clamp under the side window
  if (o.pad) {
    const t = new T.Group();
    t.position.set(s * o.pad[0], o.pad[1], o.pad[2]);
    t.rotation.set(-0.45, -s * 1.0, 0, 'YXZ');
    t.scale.setScalar(0.8);
    d.add(t);
    RS(t, 0.165, 0.228, 0.01, kM.blk, 0, 0, 0, 0, 0, 0, 0.012, 0.003);
    const m = new T.MeshStandardMaterial({ map: chartT(), emissiveMap: chartT(), emissive: 0xffffff, emissiveIntensity: 0.16, color: 0x8a8f94, roughness: 0.25 }),
      q = add(t, new T.PlaneGeometry(0.148, 0.208), m, 0, 0, 0.0008);
    q.userData.keep = 1;
    for (const e of [-1, 1]) RS(t, 0.03, 0.012, 0.02, kM.kg, 0, e * 0.116, 0.006, 0, 0, 0, 0.004, 0.002);
    rod(t, [0, -0.02, -0.012], [0, -0.13, -0.05], 0.009, kM.al, 12);
  }
  // cup with a lid in its holder
  if (o.cup) {
    const [X, Y, Z] = o.cup;
    add(d, new T.TorusGeometry(0.034, 0.004, 10, 28), kM.kn, s * X, Y - 0.005, Z, Math.PI / 2);
    add(d, Cyl(0.031, 0.024, 0.092, 26), kM.wht, s * X, Y + 0.02, Z);
    add(d, Cyl(0.0315, 0.0285, 0.036, 26), PL(0x7a5a3c, 0.9), s * X, Y + 0.022, Z);
    add(d, Cyl(0.03, 0.033, 0.008, 26), kM.wht, s * X, Y + 0.07, Z);
  }
}
// the wall behind the crew: door with peephole and keypad, breaker panels, folding seat, extinguisher, axe, coats
function dkBack(d, U0, z, C, lin, lin2, top) {
  const g = new T.Group();
  g.position.set(0, 0, z);
  g.rotation.y = Math.PI;
  d.add(g);
  const H = top + 1.27;
  RS(g, 0.68, H, 0.03, lin2, 0, top - H / 2, 0.016, 0, 0, 0, 0.03, 0.01);
  RS(g, 0.6, H - 0.07, 0.03, lin, 0, top - H / 2 - 0.02, 0.034, 0, 0, 0, 0.02, 0.008);
  RS(g, 0.44, 0.3, 0.012, lin2, 0, -0.86, 0.042, 0, 0, 0, 0.02, 0.004);
  for (let i = 0; i < 11; i++) BX(g, 0.38, 0.008, 0.006, kM.blk, 0, -0.97 + i * 0.022, 0.046);
  add(g, Cyl(0.012, 0.012, 0.012, 20), kM.al, 0, top - 0.34, 0.04, Math.PI / 2);
  add(g, Cyl(0.026, 0.026, 0.014, 24), kM.al, 0.24, -0.33, 0.042, Math.PI / 2);
  RS(g, 0.11, 0.022, 0.02, kM.al, 0.2, -0.33, 0.07, 0, 0, 0, 0.01, 0.004);
  for (const y of [-0.95, -0.35, 0.22]) add(g, Cyl(0.012, 0.012, 0.09, 14), kM.al, -0.315, y, 0.036);
  for (const e of [-1, 1]) {
    const A = Pnl(g, 420, 620, [e * 0.6, 0.02, 0.05], [0, -e * 0.12, 0], C.lin2, { ppm: 1.6 }),
      r = rng(5 + e);
    A.sec(0, 0, 420, 620, e < 0 ? '122VU' : '123VU');
    const ck = memo('cb', () => {
      const q = Cyl(0.0036, 0.0036, 0.009, 10);
      q.rotateX(Math.PI / 2);
      return q;
    });
    for (let j = 0; j < 15; j++) {
      A.line([[24, 40 + j * 36], [396, 40 + j * 36]], '#b9c2c7', 0.5);
      for (let i = 0; i < 17; i++) {
        if (r() < 0.1) continue;
        const a = 30 + i * 22.4,
          q = 40 + j * 36,
          [X, Y] = A.L(a, q);
        A.rr(a - 5, q - 5, 10, 10, '#0c0e10', 5);
        A.t(['5', '3', '7.5', '10', '15'][(r() * 5) | 0], a, q + 9.5, 4.6);
        add(A.G, ck, r() < 0.06 ? kM.yel : kM.kn, X, Y, 0.0045).scale.setScalar(1.25);
      }
    }
    A.done();
    U0.pn.push(A.m);
  }
  // folded observer seat, extinguisher, axe, torch, coat hooks
  add(g, pillow(0.4, 0.34, 0.09), PL(C.s1, 0.6, 'h'), -0.62, -0.62, 0.08);
  add(g, pillow(0.4, 0.2, 0.08), PL(C.s1, 0.6, 'h'), -0.62, -0.92, 0.075);
  BX(g, 0.03, 0.62, 0.03, kM.al, -0.39, -0.76, 0.05);
  BX(g, 0.03, 0.62, 0.03, kM.al, -0.85, -0.76, 0.05);
  const fx = 0.48;
  add(g, Cyl(0.055, 0.055, 0.3, 28), kM.red, fx, -0.7, 0.1);
  add(g, Ball(0.055, 24), kM.red, fx, -0.55, 0.1);
  add(g, Cyl(0.016, 0.02, 0.06, 16), kM.al, fx, -0.48, 0.1);
  BX(g, 0.012, 0.012, 0.1, kM.blk, fx, -0.455, 0.12);
  for (const y of [-0.62, -0.8]) add(g, new T.TorusGeometry(0.057, 0.004, 8, 28), kM.al, fx, y, 0.1, Math.PI / 2);
  rod(g, [0.72, -0.9, 0.07], [0.72, -0.52, 0.07], 0.012, kM.red, 12);
  BX(g, 0.13, 0.05, 0.012, kM.al, 0.735, -0.53, 0.07);
  for (const e of [0, 1]) add(g, new T.TorusGeometry(0.02, 0.005, 8, 16, 4), kM.al, 0.42 + e * 0.1, 0.42, 0.05, 0, 0, 2.6);
}
// ---- light inside: it comes through the windows, so it fades towards the floor, under the panels and to the back
const dkMats = new Map();
function dkShade(m) {
  if (m.userData.dk) return m;
  m.userData.dk = 1;
  const f = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    f.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDk;').replace('#include <project_vertex>', '#include <project_vertex>\nvDk=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDk;').replace(
      '#include <aomap_fragment>',
      `{vec3 p=vDk;vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
float a=mix(.34,1.,smoothstep(-1.3,-.15,p.y));
a*=mix(1.,.36,smoothstep(-.52,-.92,p.z)*smoothstep(-.2,-.34,p.y));
a*=mix(1.,.6,smoothstep(.15,1.5,p.z));
a*=mix(.78,1.12,clamp(dot(n,normalize(vec3(0.,.25,-1.)))*.5+.5,0.,1.));
a*=mix(1.,.8,smoothstep(.3,.62,p.y));
reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*mix(.5,1.,a);reflectedLight.directDiffuse*=mix(.75,1.,a);}`
    );
  };
  m.customProgramCacheKey = () => 'dk' + m.type + (m.bumpMap ? 1 : 0) + (m.map ? 1 : 0);
  return m;
}
function dkLight(d, U0) {
  U0.pn.forEach(dkShade);
  d.traverse(o => {
    const m = o.material;
    if (!o.isMesh || !m.isMeshStandardMaterial || m.transparent || m.userData.dk) return;
    if (!dkMats.has(m)) dkMats.set(m, dkShade(Object.assign(m.clone(), { userData: { ...m.userData } })));
    o.material = dkMats.get(m);
  });
}
