// ---------- Maple valley ----------
function buildValley() {
  const C = new T.Group(),
    r = rng(77),
    L = [],
    A = [],
    B = [];
  terrain(C, valleyH, 1);
  const roads = [-290, -120, 120, 250],
    st = [],
    segs = [],
    ex = [
      [440, -1150, 34],
      [-470, -950, 16]
    ];
  for (let z = -1340; z < 760; z += 85 + r() * 85) st.push(z);
  const roadC = 0x54565a;
  // river from the dam, under the viaduct, out of the valley
  const rp = [
      [850, -1470],
      [845, -1330],
      [770, -1130],
      [640, -985],
      [566, -890],
      [520, -760],
      [470, -560],
      [455, -300],
      [500, 0],
      [560, 400],
      [600, 900],
      [640, 1500]
    ],
    cv = new T.CatmullRomCurve3(rp.map(q => new V3(q[0], 0, q[1]))).getPoints(70);
  const strip = (w, c, o, m) => {
    for (let i = 0; i < cv.length - 1; i++) {
      const t = a => {
          const p = cv[Math.max(0, a - 1)],
            q = cv[Math.min(cv.length - 1, a + 1)],
            l = Math.hypot(q.x - p.x, q.z - p.z);
          return [(-(q.z - p.z) / l) * w, ((q.x - p.x) / l) * w];
        },
        n0 = t(i),
        n1 = t(i + 1),
        a = cv[i],
        b = cv[i + 1];
      decal(
        C,
        [
          [a.x - n0[0], a.z - n0[1]],
          [a.x + n0[0], a.z + n0[1]],
          [b.x + n1[0], b.z + n1[1]],
          [b.x - n1[0], b.z - n1[1]]
        ],
        c,
        o,
        m
      );
    }
  };
  strip(21, 0xb6ad94, -88);
  strip(15, 0, -86, waterMat);
  st.forEach(z => {
    const w = 7 + r() * 4;
    drect(C, -15, z, 790, w + 4, 0xb9b6ad, -81);
    drect(C, -15, z, 790, w, roadC, -80);
    for (let x = -405; x < 375; x += 9) drect(C, x, z, 3.4, 0.2, 0xe8e2c8, -74);
    segs.push([-405, z, 375, z]);
  });
  for (const x of roads) {
    drect(C, x, -290, 13, 2140, 0xb9b6ad, -81);
    drect(C, x, -290, 9, 2140, roadC, -80);
    drect(C, x, -290, 0.22, 2140, 0xd9a93a, -74);
    segs.push([x, 780, x, -1355]);
  }
  st.forEach(z => {
    for (let x = -390; x < 380; x += 42) L.push([x, 6, z + 5, '#ffca85', 4.4]);
  });
  const lotsL = [],
    pc = [0xe8dcc4, 0xc9785a, 0xdfe6ea, 0xa8bfa0, 0xd8b26e, 0x9fb4c7, 0xb65f52, 0xf4f1ea],
    rc = [0x8f3b2e, 0x4a4e57, 0x6b4a35, 0x35524a, 0x7a5a48],
    P = { body: [], roof: [], drive: [], door: [], win: [], trim: [], chim: [], gar: [], pool: [], hedge: [], lawn: [] };
  st.forEach(z => {
    for (const e of [-1, 1])
      for (let x = -385 + r() * 20; x < 370;) {
        const t = r(),
          big = t < 0.08,
          two = !big && t < 0.45,
          w = big ? 21 + r() * 6 : two ? 10 + r() * 3 : 8 + r() * 4.5,
          h = big ? 8.6 : two ? 6.8 : 3.8 + r() * 0.6,
          d = big ? 11 + r() * 3 : 7.5 + r() * 2.6,
          cx = x + w / 2,
          fr = 9 + r() * 6,
          hz = z + e * (fr + d / 2);
        x += w + 5 + r() * 10;
        if (
          Math.abs(cx) < 44 + w / 2 ||
          roads.some(q => Math.abs(cx - q) < w / 2 + 8) ||
          st.some(q => q != z && Math.abs(q - hz) < d / 2 + 7) ||
          lotsL.some(q => Math.abs(q[0] - cx) < q[2] + w / 2 && Math.abs(q[1] - hz) < q[3] + d / 2 - 2) ||
          ex.some(q => Math.hypot(cx - q[0], hz - q[1]) < q[2] + w) ||
          h > maxH(cx, hz) + 3
        )
          continue;
        lotsL.push([cx, hz, w / 2 + 2, d / 2 + 5]);
        const ro = e > 0 ? Math.PI : 0,
          f = hz - e * (d / 2 + 0.1),
          c = pc[(r() * 8) | 0],
          k = rc[(r() * 5) | 0];
        const pu = (n, X, Y, Z, s, cl, R = ro) => P[n].push([X, Y, Z, R, s, cl]);
        drect(C, cx, z + e * (fr + d / 2 + 1), w + 6, fr + d + 1, r() < 0.5 ? 0x7da24f : 0x6d9446, -79);
        pu('body', cx, h / 2, hz, [w, h, d], c);
        pu('trim', cx, h + 0.05, hz, [w + 0.5, 0.25, d + 0.7], 0xf4f2ec);
        pu('roof', cx, h, hz, [w * 1.06, big ? 4.6 : 3.3, d * 1.12], k);
        if (!big && r() < 0.55) {
          const sx = cx + (r() < 0.5 ? -1 : 1) * w * 0.25;
          pu('body', sx, h / 2, hz - e * (d / 2 + 1.2), [w * 0.42, h * 0.96, 2.6], c);
          pu('roof', sx, h * 0.96, hz - e * (d / 2 + 0.4), [4.4, 2.1, w * 0.48], k, ro + Math.PI / 2);
        }
        const gx = cx + w * 0.3 * (r() < 0.5 ? 1 : -1),
          gw = big ? 5 : 3.4,
          dl = fr - 4;
        drect(C, gx, z + e * (5 + dl / 2), gw, dl, 0xc2beb4, -76);
        pu('gar', gx, 1.2, f, [gw * 0.85, 2.3, 0.2]);
        const dx = cx + (gx > cx ? -w * 0.1 : w * 0.1);
        pu('door', dx, 1.15, f, [1.2, 2.3, 0.22], [0x7a3522, 0x2f5a4a, 0x27405f, 0xa8322a][(r() * 4) | 0]);
        drect(C, dx, z + e * (5 + dl / 2), 1.2, dl, 0xc9c5bb, -76);
        const rows = big ? 2 : two ? 2 : 1,
          n = Math.max(2, (w / 3.6) | 0);
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < n; i++) {
            const wx = cx - w / 2 + ((i + 0.5) * w) / n;
            if (!j && (Math.abs(wx - gx) < gw / 2 + 0.8 || Math.abs(wx - dx) < 1.5)) continue;
            pu('trim', wx, 1.8 + j * 3.2, f, [1.7, 1.6, 0.12], 0xf4f2ec);
            pu('win', wx, 1.8 + j * 3.2, f - e * 0.05, [1.35, 1.25, 0.14]);
          }
        for (let i = 0; i < n; i++) pu('win', cx - w / 2 + ((i + 0.5) * w) / n, 1.8, hz + e * (d / 2 + 0.08), [1.3, 1.2, 0.14]);
        if (r() < 0.6) pu('chim', cx - w * 0.28, h + 2.4, hz, [0.9, 3, 0.9]);
        if (r() < 0.2) pu('pool', cx, 0.12, hz + e * (d / 2 + 5.5), [7, 0.12, 3.6]);
        // gardens: a tree or two behind the house, sometimes one in front
        for (let i = 0; i < 2; i++) if (r() < 0.62) A.push([cx + (r() - 0.5) * w * 1.3, 0, hz + e * (d / 2 + 4.5 + r() * 5), r() * 6, 0.42 + r() * 0.5, leafs[(r() * 5) | 0]]);
        if (r() < 0.3) A.push([cx + (cx > gx ? 1 : -1) * w * 0.45, 0, z + e * (6.5 + r() * 2), r() * 6, 0.35 + r() * 0.25, leafs[(r() * 5) | 0]]);
        if (r() < 0.4) pu('hedge', cx, 0.6, z + e * 6, [w * 0.5, 1.1, 0.9], 0x3f6b30);
        if (r() < 0.5) L.push([dx, 2.7, f - e * 0.5, '#ffd08a', 2.2]);
      }
  });
  const u1 = Box(1, 1, 1),
    ga = (() => {
      const s = new T.Shape();
      s.moveTo(-0.5, 0);
      s.lineTo(0, 1);
      s.lineTo(0.5, 0);
      const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
      g.translate(0, 0, -0.5);
      g.rotateY(Math.PI / 2);
      return g;
    })(),
    wm = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o)),
    wn = wm(0x223448, { metalness: 0.6, roughness: 0.12, emissive: 0xffc67a, emissiveIntensity: 0 });
  nightCbs.push(n => (wn.emissiveIntensity = n * 1.1));
  for (const [k, g, m] of [
    ['body', u1, wm(0xffffff)],
    ['trim', u1, wm(0xffffff)],
    ['roof', ga, wm(0xffffff)],
    ['win', u1, wn],
    ['door', u1, wm(0xffffff)],
    ['gar', u1, wm(0xe8e8e8)],
    ['chim', u1, wm(0x8a4b3a)],
    ['pool', u1, wm(0x39b5d8, { roughness: 0.1 })],
    ['hedge', u1, wm(0xffffff)]
  ])
    instChunks(C, g, m, P[k], 500, k != 'win');
  const okT = (x, z) =>
    Math.abs(x) > 46 &&
    !roads.some(q => Math.abs(x - q) < 9) &&
    !st.some(q => Math.abs(z - q) < 9) &&
    !lotsL.some(q => Math.abs(x - q[0]) < q[2] && Math.abs(z - q[1]) < q[3]) &&
    !ex.some(q => Math.hypot(x - q[0], z - q[1]) < q[2]);
  for (let i = 0; i < 3600 && A.length < 950; i++) {
    const x = (r() - 0.5) * 790,
      z = 760 - r() * 2100;
    if (okT(x, z) && maxH(x, z) > 4) (r() < 0.8 ? A : B).push([x, 0, z, r() * 6, 0.65 + r() * 0.6, leafs[(r() * 5) | 0]]);
  }
  // farmland and forest on the valley sides
  const fc = [0x9aa84a, 0xc9b25a, 0x6f9440, 0x86a34c, 0xb79a56, 0x7a8f3f];
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (430 + ((i * 53) % 190)),
      z = 700 - (i >> 1) * 250 + r() * 60;
    if (s > 0 && z > -1700 && x < 760) continue;
    if (Math.hypot(x + 640, z + 1200) < 230 || Math.hypot(x + 470, z + 950) < 60) continue;
    const w = 80 + r() * 70,
      d = 90 + r() * 100,
      ry = (r() - 0.5) * 0.4,
      c = fc[(r() * 6) | 0];
    drect(C, x, z, w, d, c, -83, ry);
    for (let k = -w / 2 + 4; k < w / 2; k += 8)
      drect(C, x + k * Math.cos(ry), z - k * Math.sin(ry), 2.4, d - 4, new T.Color(c).multiplyScalar(0.84).getHex(), -82, ry);
    if (r() < 0.4 && Math.abs(x) > 380) {
      const g = new T.Group();
      g.position.set(x + w * 0.4, 0, z);
      g.rotation.y = ry;
      C.add(g);
      add(g, Box(12, 6, 18), M(0xa8322a), 0, 3);
      const e = ga.clone();
      const o = add(g, e, M(0x6b6f76), 0, 6, 0, 0, Math.PI / 2);
      o.scale.set(19, 4.4, 13);
      add(g, Box(4, 4.4, 0.2), wallW, 0, 2.2, 9.05);
      add(g, Cyl(2.4, 2.4, 12, 14), M(0xc9ced4, { metalness: 0.5, roughness: 0.4 }), 9, 6, -4);
      add(g, Ball(2.4, 14), M(0xc9ced4, { metalness: 0.5, roughness: 0.4 }), 9, 12, -4);
    }
  }
  for (let i = 0; i < 5200; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * (400 + Math.pow(r(), 1.4) * 1500),
      z = 1500 - r() * 8600,
      h = valleyH(x, z);
    if (h > 215 + r() * 40) continue;
    const d = fbmN(x / 160, z / 160);
    if (d < (Math.abs(x) < 700 ? 0.56 : 0.42)) continue;
    if (s > 0 && Math.hypot(x - 560, z + 900) < 60) continue;
    if (Math.hypot(x - 850, z + 1500) < 120 || (Math.abs(x - 850) < 240 && z < -1500 && z > -1990 && h < 104)) continue;
    if (Math.hypot(x + 640, z + 1200) < 150) continue;
    if (cv.some(q => Math.hypot(q.x - x, q.z - z) < 28)) continue;
    if (ex.some(q => Math.hypot(x - q[0], z - q[1]) < q[2])) continue;
    (h > 45 || r() < 0.45 ? B : A).push([x, h - 0.6, z, r() * 6, 1 + r() * 1.1, h > 45 ? [0x2c4f2c, 0x355c33, 0x28472b][(r() * 3) | 0] : leafs[(r() * 5) | 0]]);
  }
  for (let i = 0; i < 260; i++) {
    const s = r() < 0.5 ? -1 : 1;
    A.push([s * (245 + r() * 14), 0, TH - r() * 3600, r() * 6, 0.8 + r() * 0.6, leafs[(r() * 5) | 0]]);
  }
  LM.castle(C, -640, -1200, L);
  for (let i = 0; i < 150; i++) {
    const a = r() * 6.283,
      q = 84 + r() * 70;
    B.push([-640 + Math.cos(a) * q * 1.2, 0, -1200 + Math.sin(a) * q, r() * 6, 1 + r() * 0.9, [0x2c4f2c, 0x355c33][i % 2]]);
  }
  LM.viaduct(C, 560, -900, L, A, B);
  LM.dam(C, 850, -1500, L);
  LM.church(C, 440, -1150, L);
  LM.tower(C, -470, -950, L);
  [
    [-1010, -1240],
    [-1090, -1480],
    [-1010, -1740],
    [-1190, -1990],
    [-1060, -2260]
  ].forEach(([x, z], i) => L.push(LM.turbine(C, x, z, valleyH(x, z), i)));
  bake(C, 450);
  forest(C, A, B);
  halos(C, L);
  const tr = new Traffic(C, segs, 90, r);
  anims.push({ map: C, f: t => tr.step(t) });
  return C;
}
