// ---------- countryside under the long approach: farms, villages, a highway, a river and woods. Built the first time it is needed ----------
const APP = { short: { n: 'Short', d: 850 }, normal: { n: 'Normal', d: 0 }, long: { n: 'Long', d: -6000 } },
  farM = {};
function buildFar(kind) {
  const C = new T.Group(),
    city = kind == 'city',
    r = rng(city ? 911 : 417),
    H = city ? cityH : valleyH,
    L = [],
    A = [],
    B = [],
    segs = [],
    road = 0x505257,
    verge = 0xb3b0a5,
    flat = (x, z) => H(x, z) < 1.2;
  maps[kind].add(C);
  const strip = (P, w, c, o, m) => {
      for (let i = 0; i < P.length - 1; i++) {
        const t = a => {
            const p = P[Math.max(0, a - 1)],
              q = P[Math.min(P.length - 1, a + 1)],
              l = Math.hypot(q.x - p.x, q.z - p.z);
            return [(-(q.z - p.z) / l) * w, ((q.x - p.x) / l) * w];
          },
          n0 = t(i),
          n1 = t(i + 1),
          a = P[i],
          b = P[i + 1];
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
    },
    curve = (q, n) => new T.CatmullRomCurve3(q.map(a => new V3(a[0], 0, a[1]))).getPoints(n);
  const X = city ? 900 : 560,
    riv = curve(
      [
        [-X * 1.05, 3500],
        [-X * 0.55, 3650],
        [-60, 3480],
        [X * 0.35, 3720],
        [X * 0.62, 4100],
        [X * 1.05, 4230]
      ],
      50
    );
  strip(riv, 46, 0xb6ad94, -87);
  strip(riv, 38, 0, -85, waterMat);
  const lake = curve(
    [
      [X * 0.42, 5500],
      [X * 0.8, 5350],
      [X * 0.95, 5800],
      [X * 0.7, 6350],
      [X * 0.35, 6200],
      [X * 0.28, 5800],
      [X * 0.42, 5500]
    ],
    40
  ).map(p => [p.x, p.z]);
  const lc = cen(lake),
    fan = (k, c, o, m) => {
      for (let i = 0; i < lake.length - 1; i++) {
        const q = a => [lc[0] + (a[0] - lc[0]) * k, lc[1] + (a[1] - lc[1]) * k];
        decal(C, [lc, q(lake[i]), q(lake[i + 1])], c, o, m);
      }
    };
  fan(1.05, 0xb6ad94, -87);
  fan(1, 0, -85, waterMat);
  const wet = (x, z, m) => riv.some(q => Math.hypot(q.x - x, q.z - z) < 44 + m) || Math.hypot(x - lc[0], (z - lc[1]) * 0.85) < X * 0.4 + m;
  const hx = z => (city ? -250 : -205) + Math.sin(z / 900) * 70,
    hwy = [];
  for (let z = 1000; z <= 9000; z += 130) hwy.push(new V3(hx(z), 0, z));
  strip(hwy, 17, verge, -82);
  strip(hwy, 14.5, road, -81);
  strip(hwy, 1.1, 0x7f8d5a, -80);
  for (const o of [-7.2, 7.2])
    strip(
      hwy.map(p => new V3(p.x + o, 0, p.z)),
      0.16,
      0xf0ede0,
      -79
    );
  for (let i = 0; i < hwy.length - 1; i++) for (const o of [-4, 4]) segs.push([hwy[i].x + o, hwy[i].z, hwy[i + 1].x + o, hwy[i + 1].z]);
  for (const p of riv.filter((_, i) => i % 1 == 0 && Math.abs(riv[i].x - hx(riv[i].z)) < 40).slice(0, 1)) {
    add(C, Box(34, 1.6, 104), conc, hx(p.z), -0.1, p.z);
    for (const e of [-1, 1]) add(C, Box(0.5, 1.3, 104), wallW, hx(p.z) + e * 16.6, 1.2, p.z);
  }
  // villages
  const HS = { b: [], t: [], r: [], w: [], d: [] },
    pc = [0xe8dcc4, 0xc9785a, 0xdfe6ea, 0xd8b26e, 0xf4f1ea, 0xb65f52, 0xcfd6c4],
    rc = [0x8f3b2e, 0x4a4e57, 0x6b4a35, 0x35524a, 0x7a5a48],
    vil = city
      ? [
          [-520, 1950, 1.25],
          [330, 2350, 1.3],
          [-560, 4550, 1.1],
          [250, 4900, 1],
          [-520, 6300, 1.2],
          [330, 7300, 1.2],
          [-480, 8200, 0.9]
        ]
      : [
          [-390, 1900, 0.9],
          [260, 2300, 1],
          [-400, 4600, 0.95],
          [215, 4950, 0.8],
          [-390, 6700, 0.9],
          [290, 7400, 1]
        ];
  const near = (x, z, m) => vil.some(v => Math.hypot(x - v[0], z - v[1]) < 150 * v[2] + m);
  for (const [vx, vz, k] of vil) {
    const a0 = r() * 0.7 - 0.35,
      ca = Math.cos(a0),
      sa = Math.sin(a0),
      W = (u, v) => [vx + u * ca + v * sa, vz - u * sa + v * ca],
      R = 150 * k;
    const st = [];
    for (let i = -2; i <= 2; i++) {
      st.push([
        [-R, i * 56 * k],
        [R, i * 56 * k]
      ]);
    }
    for (const i of [-1, 0, 1])
      st.push([
        [i * 92 * k, -R * 0.82],
        [i * 92 * k, R * 0.82]
      ]);
    {
      const e = W(hx(vz) < vx ? -R : R, 0);
      st.push(null);
      const q = [hx(e[1]), e[1]],
        l = Math.hypot(q[0] - e[0], q[1] - e[1]);
      if (l > 5) {
        drect(C, (q[0] + e[0]) / 2, e[1], l, 8, road, -81);
        segs.push([q[0], q[1], e[0], e[1]]);
      }
    }
    for (const s of st) {
      if (!s) continue;
      const a = W(...s[0]),
        b = W(...s[1]),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
      drect(C, m[0], m[1], l + 8, 10.5, verge, -80, ry);
      drect(C, m[0], m[1], l + 8, 7.5, road, -79, ry);
      segs.push([...a, ...b]);
      for (let q = 20; q < l; q += 52) L.push([lerp(a[0], b[0], q / l), 6, lerp(a[1], b[1], q / l), '#ffca85', 4.6]);
    }
    for (let i = -2; i <= 2; i++)
      for (const e of [-1, 1])
        for (let u = -R + 10; u < R - 6;) {
          const w = 9 + r() * 6,
            d = 8 + r() * 3,
            h = r() < 0.35 ? 6.4 : 3.9;
          const cu = u + w / 2;
          u += w + 6 + r() * 9;
          if ([-1, 0, 1].some(q => Math.abs(cu - q * 92 * k) < w / 2 + 7)) continue;
          const cv = i * 56 * k + e * (11 + d / 2 + r() * 3),
            [x, z] = W(cu, cv);
          if (!flat(x, z) || wet(x, z, 8) || Math.abs(x - hx(z)) < 30 || h + 4 > maxH(x, z) + 2) continue;
          if (r() < 0.05) continue;
          const c = pc[(r() * 7) | 0],
            k2 = rc[(r() * 5) | 0],
            f = -e * (d / 2 + 0.06),
            pt = (du, dv) => W(cu + du, cv + dv);
          drect(C, x, z, w + 7, d + 9, r() < 0.5 ? 0x7da24f : 0x6d9446, -78, a0);
          HS.b.push([x, h / 2, z, a0, [w, h, d], c]);
          HS.r.push([x, h, z, a0, [w * 1.07, 3.1, d * 1.14], k2]);
          for (let fl = 0; fl < (h > 5 ? 2 : 1); fl++)
            for (let j = 0, n = Math.max(2, (w / 3.4) | 0); j < n; j++) {
              for (const sg of [f, -f]) {
                if (!fl && sg == f && j == n >> 1) {
                  const q = pt(-w / 2 + ((j + 0.5) * w) / n, sg);
                  HS.d.push([q[0], 1.1, q[1], a0, [1.2, 2.2, 0.16], [0x7a3522, 0x2f5a4a, 0x27405f][(r() * 3) | 0]]);
                  continue;
                }
                const q = pt(-w / 2 + ((j + 0.5) * w) / n, sg);
                HS.t.push([q[0], 1.8 + fl * 3, q[1], a0, [1.7, 1.6, 0.1], 0xf4f2ec]);
                HS.w.push([q[0], 1.8 + fl * 3, q[1], a0, [1.35, 1.25, 0.16]]);
              }
            }
          if (r() < 0.55) {
            const q = pt((r() - 0.5) * w, e * (d / 2 + 4 + r() * 3));
            A.push([q[0], 0, q[1], r() * 6, 0.6 + r() * 0.5, leafs[(r() * 5) | 0]]);
          }
        }
    // a church or a water tower marks each village
    if (r() < 0.5) {
      const [x, z] = W(46 * k, 28 * k);
      add(C, Box(9, 8, 17), wallW, x, 4, z, 0, a0);
      add(C, Box(5, 15, 5), wallW, x, 7.5, z - 10, 0, a0);
      add(C, new T.ConeGeometry(4, 8, 4), redM, x, 19, z - 10, 0, a0 + Math.PI / 4);
    } else {
      const [x, z] = W(-46 * k, 28 * k);
      for (const e of [-1, 1]) for (const f of [-1, 1]) add(C, Cyl(0.25, 0.3, 17, 6), greyM, x + e * 2.4, 8.5, z + f * 2.4);
      add(C, Ball(4.6, 18), wallW, x, 20, z);
      L.push([x, 25, z, '#ff3322', 4]);
    }
  }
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
  wn.emissiveIntensity = U.uNight.value * 1.1;
  for (const [k, g, m] of [
    ['b', u1, wm(0xffffff)],
    ['t', u1, wm(0xffffff)],
    ['r', ga, wm(0xffffff)],
    ['d', u1, wm(0xffffff)],
    ['w', u1, wn]
  ])
    instChunks(C, g, m, HS[k], 1100, k == 'b');
  // fields with crop rows, hedges and barns
  const fc = [0x9aa84a, 0xc9b25a, 0x6f9440, 0x86a34c, 0xb79a56, 0x7a8f3f, 0x5f8a3a, 0xa88b4c],
    EX = city ? 1150 : 640;
  for (let z = 1250; z < 8900;) {
    const dz = 150 + r() * 120;
    for (let x = -EX; x < EX;) {
      const w = 130 + r() * 150,
        cx = x + w / 2,
        cz = z + dz / 2;
      x += w + 8;
      if (
        r() < 0.12 ||
        !flat(cx, cz) ||
        !flat(cx - w / 2, cz) ||
        !flat(cx + w / 2, cz) ||
        near(cx, cz, w * 0.55) ||
        wet(cx, cz, w * 0.55) ||
        Math.abs(cx - hx(cz)) < w / 2 + 26
      )
        continue;
      const c = fc[(r() * 8) | 0],
        ry = (r() - 0.5) * 0.05,
        dk = new T.Color(c).multiplyScalar(0.8).getHex(),
        n = Math.min(16, (w / 12) | 0),
        al = r() < 0.5;
      drect(C, cx, cz, w, dz - 8, c, -84, ry);
      if (al) for (let i = 0; i < n; i++) drect(C, cx - w / 2 + ((i + 0.5) * w) / n, cz, (w / n) * 0.36, dz - 12, dk, -83, ry);
      else for (let i = 0; i < n; i++) drect(C, cx, cz - dz / 2 + 4 + ((i + 0.5) * (dz - 8)) / n, w - 4, ((dz - 8) / n) * 0.36, dk, -83, ry);
      if (r() < 0.7) for (let q = 0; q < w; q += 11 + r() * 10) A.push([x - w - 8 + q, 0, z - 2 + r() * 4, r() * 6, 0.45 + r() * 0.55, leafs[(r() * 5) | 0]]);
      if (r() < 0.2) {
        const g = new T.Group();
        g.position.set(cx + w * 0.3, 0, cz + dz * 0.3);
        g.rotation.y = r() * 3;
        C.add(g);
        add(g, Box(12, 6, 18), M([0xa8322a, 0xb9b0a0, 0x7f8a90][(r() * 3) | 0]), 0, 3);
        const o = add(g, ga.clone(), M(0x6b6f76), 0, 6, 0, 0, Math.PI / 2);
        o.scale.set(19, 4.4, 13);
        add(g, Cyl(2.4, 2.4, 12, 14), M(0xc9ced4, { metalness: 0.5, roughness: 0.4 }), 9, 6, -4);
        add(g, Ball(2.4, 14), M(0xc9ced4, { metalness: 0.5, roughness: 0.4 }), 9, 12, -4);
      }
    }
    z += dz;
  }
  // woods
  for (let i = 0, n = 0; i < 14000 && n < (qual == 'low' ? 1100 : 2200); i++) {
    const x = (r() - 0.5) * 2 * (city ? 2300 : 1900),
      z = 1150 + r() * 8600,
      h = H(x, z);
    if (h > 230) continue;
    const d = fbmN(x / 210 + (city ? 0 : 40), z / 210);
    if (d < (h > 3 ? 0.47 : 0.6) || near(x, z, 40) || wet(x, z, 12) || Math.abs(x - hx(z)) < 28) continue;
    n++;
    (h > 70 || r() < 0.35 ? B : A).push([
      x,
      h - 0.5,
      z,
      r() * 6,
      1 + r() * 1.1,
      h > 70 || r() < 0.3 ? [0x2c4f2c, 0x355c33, 0x28472b][(r() * 3) | 0] : leafs[(r() * 5) | 0]
    ]);
  }
  for (let z = 1050; z < 8950; z += 70) for (const e of [-1, 1]) L.push([hx(z) + e * 16, 8, z, '#ffd9a0', 5]);
  bake(C, 1500);
  treeA.forEach(o => instChunks(C, o.geometry, o.material, A, 1000, false));
  treeB.forEach(o => instChunks(C, o.geometry, o.material, B, 1000, false));
  halos(C, L);
  const tr = new Traffic(C, segs, 150, r);
  anims.push({
    map: maps[kind],
    f: t => {
      if (C.visible) tr.step(t);
    }
  });
  return C;
}
function showFar() {
  if (freeOn) return;
  const k = cfg.map;
  if (mode != 'title' && cfg.app == 'long' && !farM[k] && maps[k] && (k == 'city' || k == 'valley')) farM[k] = buildFar(k);
  for (const i in farM) farM[i].visible = i == k && (g ? g.d0 < -500 : cfg.app == 'long') && mode != 'title';
}
const maps = {};
