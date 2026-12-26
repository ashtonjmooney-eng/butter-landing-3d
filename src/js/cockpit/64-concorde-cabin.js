// ---------- the cabin: two and two, small windows, and the famous Mach display on the bulkhead ----------
let cabS = null;
function cabinDeck() {
  if (cabS) return cabS;
  const [S, d] = deckScene(),
    U = S.userData,
    cr = PL(0xe6e2d8, 0.6),
    cr2 = PL(0xd2cec4, 0.55),
    bl = PL(0x4a5b80, 0.6, 'h'),
    bl2 = PL(0x3a4766, 0.5),
    car = PL(0x232a3a, 1, 'w'),
    gr = M(0xb9bdc0, { metalness: 0.7, roughness: 0.3 });
  U.l.castShadow = false;
  const ext = (pts, m, L = 12.4, z = -10) => {
    const s = new T.Shape();
    pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    const g = new T.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
    crease(g, 0.7);
    const o = add(d, g, m, 0, 0, z);
    return o;
  };
  for (const s of [-1, 1]) {
    const X = q =>
      q
        .map(([a, b]) => [a * s, b])
        .slice()
        [s > 0 ? 'slice' : 'reverse']();
    // side panels, one window each
    const sh = new T.Shape();
    sh.moveTo(-0.255, -0.36);
    sh.lineTo(0.255, -0.36);
    sh.lineTo(0.255, 0.36);
    sh.lineTo(-0.255, 0.36);
    const h = new T.Path(),
      w = 0.078,
      q = 0.112,
      r = 0.05;
    h.moveTo(-w + r, -q);
    h.lineTo(w - r, -q);
    h.absarc(w - r, -q + r, r, -Math.PI / 2, 0);
    h.lineTo(w, q - r);
    h.absarc(w - r, q - r, r, 0, Math.PI / 2);
    h.lineTo(-w + r, q);
    h.absarc(-w + r, q - r, r, Math.PI / 2, Math.PI);
    h.lineTo(-w, -q + r);
    h.absarc(-w + r, -q + r, r, Math.PI, Math.PI * 1.5);
    sh.holes.push(h);
    const g = crease(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false, curveSegments: 8 }), 0.7),
      ring = slab(0.215, 0.285, 0.022, 0.075, 0.009, [0.16, 0.228, 0.052]),
      n = 24,
      M1 = new T.InstancedMesh(g, cr, n),
      M2 = new T.InstancedMesh(ring, cr2, n),
      D = new T.Object3D();
    for (let i = 0; i < n; i++) {
      D.rotation.set(0, 0, 0);
      D.rotation.order = 'YXZ';
      D.position.set(s * 1.255, 0.02, 2.0 - i * 0.51);
      D.rotation.y = (-s * Math.PI) / 2;
      D.rotation.x = 0.12;
      D.updateMatrix();
      M1.setMatrixAt(i, D.matrix);
      D.translateZ(0.036);
      D.updateMatrix();
      M2.setMatrixAt(i, D.matrix);
    }
    for (const m of [M1, M2]) {
      m.frustumCulled = false;
      d.add(m);
    }
    for (let i = 0; i <= n; i++) BX(d, 0.004, 0.72, 0.004, cr2, s * 1.222, 0.02, 2.255 - i * 0.51, 0, 0, s * 0.12);
    ext(
      [
        [1.3, -0.34],
        [1.24, -0.34],
        [1.2, -0.78],
        [1.1, -0.95],
        [1.3, -0.95]
      ].map(([a, b]) => [a * s, b]),
      PL(0x4a5570, 0.9, 'w')
    );
    ext(
      [
        [1.23, 0.37],
        [1.17, 0.4],
        [0.94, 0.42],
        [0.74, 0.5],
        [0.66, 0.6],
        [0.62, 0.8],
        [1.3, 0.8],
        [1.3, 0.37]
      ].map(([a, b]) => [a * s, b]),
      cr
    );
    BX(d, 0.02, 0.012, 12.4, G(0xfff1d8), s * 0.655, 0.628, -3.8);
    BX(d, 0.012, 0.006, 12.4, gr, s * 0.8, 0.462, -3.8);
    for (let i = 0; i < 13; i++) BX(d, 0.34, 0.004, 0.006, cr2, s * 0.86, 0.446, 2 - i * 0.95, 0, 0, s * -0.26);
    for (let i = 0; i < 13; i++)
      for (const o of [-0.16, 0.16]) {
        add(d, Cyl(0.018, 0.018, 0.012, 14), gr, s * 0.93 + o * 0, 0.417, 1.6 - i * 0.95 + o);
        add(d, Ball(0.012, 10), G(i % 4 ? 0x5a5648 : 0xfff0cc), s * 1.02, 0.408, 1.6 - i * 0.95 + o);
      }
  }
  BX(d, 1.3, 0.03, 12.4, cr, 0, 0.8, -3.8);
  BX(d, 0.36, 0.012, 12.4, G(0xfff4e0), 0, 0.782, -3.8);
  BX(d, 2.6, 0.03, 12.4, car, 0, -0.965, -3.8);
  BX(d, 0.44, 0.006, 12.4, PL(0x39445e, 1, 'w'), 0, -0.946, -3.8);
  // seats
  const st = new T.Group(),
    sm = (w, h, e, m, x, y, z, rx = 0, r = 0.05, b = 0.02) => RS(st, w, h, e, m, x, y, z, rx, 0, 0, r, b);
  for (const o of [-0.235, 0.235]) {
    sm(0.42, 0.44, 0.12, bl, o, -0.5, 0.0, -Math.PI / 2 + 0.06, 0.06, 0.03);
    const b = new T.Group();
    b.position.set(o, -0.5, 0.22);
    b.rotation.x = 0.17;
    st.add(b);
    const c = new T.Group();
    c.rotation.y = Math.PI;
    b.add(c);
    RS(c, 0.42, 0.62, 0.09, bl, 0, 0.28, 0.05, 0, 0, 0, 0.08, 0.035);
    RS(c, 0.4, 0.6, 0.03, bl2, 0, 0.28, -0.04, 0, 0, 0, 0.07, 0.012);
    RS(c, 0.3, 0.17, 0.06, bl, 0, 0.6, 0.075, 0, 0, 0, 0.05, 0.025);
    RS(c, 0.26, 0.2, 0.008, PL(0xf2f0ea, 1, 'w'), 0, 0.6, 0.08, 0, 0, 0, 0.02, 0.002);
    RS(c, 0.33, 0.22, 0.02, PL(0x9a9fa6, 0.4), 0, 0.3, -0.06, 0, Math.PI, 0, 0.02, 0.006);
    BX(c, 0.28, 0.012, 0.03, gr, 0, 0.13, -0.075);
    for (let i = 0; i < 4; i++) BX(c, 0.36, 0.003, 0.004, bl2, 0, 0.1 + i * 0.11, 0.0505);
  }
  for (const o of [-0.47, 0, 0.47]) {
    sm(0.055, 0.32, 0.04, PL(0x8f949b, 0.45), o, -0.3, 0.02, -Math.PI / 2, 0.02, 0.01);
    BX(st, 0.03, 0.18, 0.05, bl2, o, -0.4, 0.1);
  }
  for (const o of [-0.4, 0.4]) for (const z of [-0.15, 0.15]) BX(st, 0.03, 0.4, 0.03, gr, o, -0.75, z);
  bake(st);
  const mats = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const D = new T.Object3D();
      D.position.set(s * 0.735, 0, 1.0 - i * 0.95);
      D.updateMatrix();
      mats.push(D.matrix.clone());
    }
  for (const o of st.children.slice()) {
    const I = new T.InstancedMesh(o.geometry, o.material, mats.length);
    mats.forEach((m, i) => I.setMatrixAt(i, m));
    I.frustumCulled = false;
    d.add(I);
  }
  // bulkhead with the display
  BX(d, 2.6, 1.9, 0.05, cr2, 0, -0.05, -10.2);
  RS(d, 0.62, 1.62, 0.03, PL(0x3a4660, 0.7), 0, -0.14, -10.14, 0, 0, 0, 0.03);
  const [x, t] = cvT(1024, 256),
    mm = new T.MeshBasicMaterial({ map: t });
  U.scr.push(mm);
  for (const z of [-10.12, -3.2]) {
    if (z > -5) RS(d, 1.02, 0.3, 0.05, PL(0x2a2f38, 0.5), 0, 0.62, z, 0, 0, 0, 0.02);
    const o = add(d, new T.PlaneGeometry(z > -5 ? 0.94 : 0.7, z > -5 ? 0.235 : 0.175), mm, 0, z > -5 ? 0.62 : 0.6, z + 0.004);
    o.castShadow = false;
  }
  bake(d);
  d.traverse(o => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  let lt = 0;
  U.tick = (s, n, f) => {
    U.hm.intensity = lerp(1.5, 0.55, n);
    U.l.intensity *= 0.25;
    U.dome.intensity = lerp(0.6, 0.9, n);
    const now = performance.now();
    if (!f && now - lt < 200) return;
    lt = now;
    const A = atm(altOf(s));
    x.fillStyle = '#07090c';
    x.fillRect(0, 0, 1024, 256);
    x.fillStyle = '#ffb84a';
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    mono(x, 118, 1);
    x.fillText('MACH ' + (s.v / A.a).toFixed(2), 512, 86);
    x.fillStyle = '#8fd3ff';
    mono(x, 44, 1);
    x.fillText(`${(Math.round((altOf(s) * 3.2808) / 50) * 50).toLocaleString('en')} ft   ${Math.round(s.v * 3.6)} km/h   ${Math.round(A.T - 273)}°C`, 512, 198);
    t.needsUpdate = true;
  };
  return (cabS = S);
}
// soft interior reflections: a grey cabin with a bright band of windows, redone when daylight changes
let dkEnv = null,
  dkN = -9;
const dkSc = new T.Scene(),
  dkA = new T.MeshBasicMaterial({ side: T.BackSide }),
  dkB = new T.MeshBasicMaterial();
dkSc.add(new T.Mesh(new T.BoxGeometry(6, 4, 6), dkA));
for (const [w, h, e, x, y, z] of [
  [4.6, 1.1, 0.1, 0, 0.7, -2.6],
  [0.1, 1, 3, 2.7, 0.7, -0.8],
  [0.1, 1, 3, -2.7, 0.7, -0.8]
]) {
  const o = new T.Mesh(new T.BoxGeometry(w, h, e), dkB);
  o.position.set(x, y, z);
  dkSc.add(o);
}
const deckEnv = n => {
  if (Math.abs(n - dkN) > 0.06) {
    dkN = n;
    const k = lerp(1, 0.05, n);
    dkA.color.setRGB(0.3, 0.31, 0.32).multiplyScalar(k);
    dkB.color.setRGB(1.5, 1.62, 1.75).multiplyScalar(k);
    const o = dkEnv;
    dkEnv = pm.fromScene(dkSc, 0.04, 0.1, 20);
    if (o) o.dispose();
  }
  return dkEnv.texture;
};
