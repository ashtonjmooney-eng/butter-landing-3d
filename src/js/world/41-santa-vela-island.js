// ---------- Santa Vela: the cliffside island ----------
function buildIsland() {
  const C = new T.Group(),
    r = rng(4242),
    L = [],
    A = [],
    B = [],
    HS = newHouses();
  const rock = new T.Color(0x6b4636),
    rock2 = new T.Color(0x3f3431),
    dry = new T.Color(0x8a6f45),
    vine = new T.Color(0x4f7a34),
    lush = new T.Color(0x335f2b),
    high = new T.Color(0x3f5a34),
    peak = new T.Color(0x6d5a4c);
  const GP = plate(
    C,
    islandH,
    lines(
      [-7700, -2600, 150],
      [-2600, -900, 62],
      [-900, -300, 30],
      [-300, -90, 14],
      [-78],
      [-77],
      [-60, 90, 50],
      [95],
      [100, 620, 20],
      [640, 1100, 115],
      [305],
      [310]
    ),
    lines(
      [-9700, -5600, 150],
      [-5600, -4500, 60],
      [-4480, -4320, 20],
      [-4303, -4290],
      [-4250, -1450, 33],
      [-1410, -1397],
      [-1380, -900, 22],
      [-880, 3400, 120]
    ),
    (x, z, h, sl, c) => {
      const q = noiseN(x / 38, z / 38),
        q2 = fbmN(x / 160 + 5, z / 160),
        in0 = z < isl.z0 && z > isl.z1;
      if (in0 && x >= isl.xl - 1 && x <= isl.xr(z) + 1) {
        c.set(x > 40 && x < 96 && z < -2060 && z > -3440 ? 0x5f7d3c : 0x86663f)
          .lerp(vine, smooth(0.55, 0.8, q2) * 0.5)
          .multiplyScalar(0.8 + q * 0.38);
        return 1;
      }
      if (h < isl.L + 3) {
        c.copy(rock2).multiplyScalar(0.7 + q * 0.4);
        return 1;
      }
      if (sl > 0.62 && h < 30) {
        c.copy(rock)
          .lerp(rock2, q * 0.7)
          .lerp(vine, smooth(-16, 8, h) * 0.35);
        return 1;
      }
      if (h < 8) {
        c.copy(vine)
          .lerp(dry, q2 * 0.8)
          .multiplyScalar(0.8 + q * 0.35);
        return 1;
      }
      if (in0 && x > -150) {
        c.copy(dry)
          .lerp(rock, 0.35 + q * 0.25)
          .lerp(vine, smooth(0.55, 0.75, q2) * 0.6);
        return 1;
      }
      c.copy(vine)
        .lerp(lush, q2)
        .lerp(high, smooth(250, 600, h));
      if (sl > 0.75) c.lerp(rock, smooth(0.75, 1.25, sl) * 0.75);
      c.lerp(peak, smooth(720, 1050, h + q * 160) * 0.85).multiplyScalar(0.78 + q * 0.42);
      return 1;
    }
  );
  const hAt = GP.hAt;
  GP.userData.keep = 1;
  // contour roads wind along the hillside, joined by a few steep lanes
  const roads = [],
    trace = lv => {
      const P = [];
      for (let z = 300; z > -7200; z -= 34) {
        let x = isl.shore(z) - 60,
          f = 0;
        x = Math.min(x, isl.xl - 20);
        for (let i = 0; i < 260; i++, x -= 9)
          if (isl.inl(x, z) > 70 && islandH(x, z) >= lv) {
            f = 1;
            break;
          }
        if (f) P.push([x, z]);
        else if (P.length > 14) {
          roads.push([lv, P.splice(0)]);
        } else P.length = 0;
      }
      if (P.length > 14) roads.push([lv, P]);
    };
  for (const v of [26, 52, 84, 122, 168, 222, 285, 360]) trace(v);
  for (const q of roads) {
    for (let k = 0; k < 3; k++) q[1] = q[1].map((a, i, p) => (i && i < p.length - 1 ? [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, a[1]] : a));
    drape(C, q[1], 7, 0x5a5c5f, hAt);
    drape(C, q[1], 0.18, 0xe6e2d2, hAt, 0.42);
  }
  for (let k = 0; k < 13; k++) {
    const z = -700 - k * 420 - r() * 160;
    for (let i = 0; i < roads.length; i++) {
      const lo = roads[i],
        P = lo[1].find(p => Math.abs(p[1] - z) < 20);
      const up = roads.filter(q => q[0] > lo[0]).sort((a, b) => a[0] - b[0])[0];
      if (!P || !up) continue;
      const Q = up[1].find(p => Math.abs(p[1] - (z - 70)) < 20);
      if (!Q) continue;
      const n = 8,
        Z = [];
      for (let j = 0; j <= n; j++) Z.push([lerp(P[0], Q[0], j / n), lerp(P[1], Q[1], j / n)]);
      drape(C, Z, 5, 0x66645f, hAt);
    }
  }
  // houses along the roads: thick near the runway, thinner higher up
  const spots = [],
    wallC = [0xf7f3e8, 0xffffff, 0xf3e6cf, 0xefe0c6, 0xf5d9b8, 0xe9eef0],
    roofC = [0xc4592f, 0xb54a28, 0xd0693a, 0xa94a30, 0xc96f45];
  const tryH = (x, z, ry, w, d, h) => {
    const q = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ].map(([a, b]) => hAt(x + a * w * 0.5 * Math.cos(ry) + b * d * 0.5 * Math.sin(ry), z - a * w * 0.5 * Math.sin(ry) + b * d * 0.5 * Math.cos(ry))),
      lo = Math.min(...q),
      hi = Math.max(...q);
    if (
      hi - lo > 7.5 ||
      isl.inl(x, z) < 42 ||
      (x > -112 && z < -1330 && z > -4380) ||
      spots.some(s => Math.abs(s[0] - x) < s[2] + w * 0.6 && Math.abs(s[1] - z) < s[2] + w * 0.6)
    )
      return 0;
    spots.push([x, z, w * 0.55]);
    house(HS, r, x, z, lo - 1.5, hi + 0.2, ry, w, d, h, wallC[(r() * 6) | 0], roofC[(r() * 5) | 0]);
    return 1;
  };
  for (const [lv, P] of roads)
    for (let i = 1; i < P.length - 1; i++) {
      const [x, z] = P[i],
        a = Math.atan2(P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]),
        den = (lv < 130 ? 0.78 : lv < 230 ? 0.55 : 0.3) * (0.55 + 0.9 * noiseN(z / 330, lv / 40));
      L.push(i % 3 ? [0, -999, 0, '#000', 0] : [x + 4, hAt(x + 4, z) + 6, z, '#ffca85', 4.4]);
      for (const s of [-1, 1])
        for (let k = 0; k < 2; k++)
          if (r() < den) {
            const w = 8 + r() * 7,
              d = 7 + r() * 3.5,
              o = s * (8 + d / 2 + k * (13 + r() * 6) + r() * 3);
            tryH(
              x + Math.cos(a) * o,
              z - Math.sin(a) * o + (r() - 0.5) * 16,
              a + Math.PI / 2 + (s > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.25,
              w,
              d,
              r() < 0.5 ? 6.2 : 3.6
            );
          }
    }
  // a church above the runway, a lighthouse on the point, a small marina wall
  {
    const z = -2500;
    let x = -330;
    const y = hAt(x, z);
    add(C, Box(12, 16, 24), wallW, x, y + 3, z);
    const e = add(C, gableG.clone(), M(0xb54a28), x, y + 11, z, 0, Math.PI / 2);
    e.scale.set(26, 5, 14);
    for (const s of [-1, 1]) {
      add(C, Box(5, 26, 5), wallW, x + s * 5.5, y + 10, z + 14);
      add(C, cone4(3.9, 7), M(0xb54a28), x + s * 5.5, y + 26.5, z + 14, 0, Math.PI / 4);
    }
    add(C, Cyl(1.7, 1.7, 0.3, 20), M(0xf4f0e2), x, y + 9, z + 12.2, Math.PI / 2);
    L.push([x, y + 14, z + 20, '#ffdca0', 9]);
  }
  {
    const z = -4150,
      x = isl.shore(z) - 34,
      y = hAt(x, z);
    add(C, Cyl(2.4, 3.6, 22, 18), wallW, x, y + 10, z);
    for (const q of [5, 13]) add(C, Cyl(3.2 - q * 0.05, 3.3 - q * 0.05, 3, 18), redM, x, y + q, z);
    add(C, Cyl(3.4, 3.4, 0.7, 18), greyM, x, y + 21.4, z);
    add(C, Cyl(1.9, 1.9, 3, 14), glassM, x, y + 23.2, z);
    add(C, Ball(1, 12), G2h(0xfff2c0), x, y + 23.2, z);
    add(C, cone(2.4, 2.4, 16), redM, x, y + 25.9, z);
    L.push([x, y + 23.2, z, '#fff2c0', 14]);
  }
  const RK = [];
  for (let z = -900; z > -7000; z -= 7) {
    const x = isl.shore(z) + r() * 16 - 3;
    if (isl.inl(x - 22, z) < 0) continue;
    RK.push([x, isl.L + r() * 1.4 - 1, z + r() * 5, r() * 6, [2 + r() * 5, 1.5 + r() * 3.6, 2 + r() * 5], [0x4a3b34, 0x5d483c, 0x3a3230][(r() * 3) | 0]]);
  }
  for (const [x, z] of [
    [470, -4060],
    [500, -4085],
    [452, -4110],
    [520, -3600],
    [-250, -1010],
    [-300, -970]
  ])
    RK.push([x, isl.L + 4, z, r() * 6, [14 + r() * 8, 16 + r() * 9, 13 + r() * 8], 0x4a3b34]);
  instChunks(C, Ico(1, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), RK, 1600, false);
  // sea arches: the coast road crosses the water in front of the runway shelf on a white viaduct
  const vy = -27,
    path = [];
  for (let i = 0; i <= 46; i++) {
    const a = lerp(2.75, 0.12, i / 46);
    path.push([12 + Math.cos(a) * 205, -1512 + Math.sin(a) * 205]);
  }
  const seg = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
      g = new T.Group();
    g.position.set((a[0] + b[0]) / 2, vy, (a[1] + b[1]) / 2);
    g.rotation.y = ry;
    C.add(g);
    return [g, l];
  };
  for (let i = 0; i < path.length - 1; i++) {
    const [g, l] = seg(path[i], path[i + 1]);
    add(g, Box(l + 0.6, 1.3, 13), wallW, 0, -0.65);
    add(g, Box(l + 0.6, 0.12, 11), M(0x54575a), 0, 0.06);
    add(g, Box(l * 0.5, 0.05, 0.2), M(0xf0ede0), 0, 0.14);
    for (const s of [-1, 1]) add(g, Box(l + 0.6, 1, 0.4), wallW, 0, 0.5, s * 6.3);
  }
  for (let i = 0; i < path.length - 2; i += 2) {
    const [g, l] = seg(path[i], path[i + 2]),
      s = new T.Shape(),
      R = l / 2 - 1.9,
      hh = 17;
    s.moveTo(-l / 2 - 0.4, 0);
    s.lineTo(l / 2 + 0.4, 0);
    s.lineTo(l / 2 + 0.4, -hh);
    s.lineTo(R, -hh);
    s.lineTo(R, -R - 1.6);
    s.absarc(0, -R - 1.6, R, 0, Math.PI, false);
    s.lineTo(-R, -hh);
    s.lineTo(-l / 2 - 0.4, -hh);
    for (const q of [-6, 4.4]) {
      const e = new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 10 });
      add(g, e, wallW, 0, -1.2, q);
    }
    for (const q of [-1, 1]) add(g, Box(2.6, 34, 12.4), wallW, q * (l / 2), -18.5, 0);
    L.push([path[i][0], vy + 7, path[i][1], '#ffd9a0', 5]);
  }
  {
    const e = path[0],
      f = path[46];
    drape(
      C,
      [
        [e[0] - 90, e[1] - 190],
        [e[0] - 46, e[1] - 90],
        [e[0] - 10, e[1] - 24],
        [e[0], e[1]]
      ],
      10,
      0x5a5c5f,
      (x, z) => Math.max(hAt(x, z), vy - 0.4)
    );
    const R = [f];
    for (let z = f[1] - 30; z > -4240; z -= 30) {
      const x = lerp(f[0], Math.max(isl.xr(z) + 34, isl.shore(z) - 70), smooth(0, 120, f[1] - z));
      R.push([x, z]);
    }
    for (let k = 0; k < 4; k++) for (let i = 1; i < R.length - 1; i++) R[i][0] = (R[i - 1][0] + R[i][0] * 2 + R[i + 1][0]) / 4;
    drape(C, R, 10, 0x5a5c5f, hAt, 0.6);
    drape(C, R, 0.2, 0xf0ede0, hAt, 0.7);
    R.forEach((p, i) => i % 2 && L.push([p[0] + 6, hAt(p[0], p[1]) + 7, p[1], '#ffd9a0', 5]));
  }
  // breakwater
  for (let i = 0; i < 22; i++) {
    const x = 214 + i * 4.2,
      z = -1330 + i * 2.2;
    add(C, Box(9, 8, 13), M(i % 2 ? 0x8d8a83 : 0x9b978f, { flatShading: true }), x, isl.L + 1.4, z, 0, 0.4 + r() * 0.3);
  }
  // the shelf itself: retaining wall at the end, columns on the sea side
  for (let x = -72; x <= 92; x += 8.2) add(C, Box(8, 44, 2.5), M(((x / 8) | 0) % 2 ? 0xb9ab94 : 0xafa089), x, -22.2, -1398 + Math.abs(x) * 0.02);
  add(C, Box(176, 1.6, 3), wallW, 9, 0.2, -1400);
  for (let z = -1420; z > -1960; z -= 30)
    for (const x of [101, 122]) {
      add(C, Cyl(1.7, 1.7, 58, 12), wallW, x, -31, z);
    }
  add(C, Box(36, 2.4, 556), M(0x8a7350), 112, -1.3, -1684);
  for (let z = -1440; z > -1950; z -= 30) add(C, Box(38, 2.2, 3), wallW, 112, -3.2, z);
  add(C, Box(0.8, 1.5, 556), wallW, 129.5, 0.6, -1684);
  // ---- the airport on the sea side
  const P = (x, z, w, d, c, o) => drect(C, x, z, w, d, c, o),
    Yl = 0xe9b52a;
  drect(C, 210, -2750, 190, 1330, 0, -59, 0, twMat);
  for (const z of [-2130, -2750, -3370]) {
    drect(C, 75, z, 100, 28, 0, -58, 0, twMat);
    P(75, z, 100, 0.35, Yl, -40);
    P(48, z, 0.35, 26, Yl, -40);
    P(49, z, 0.35, 26, Yl, -40);
  }
  P(128, -2750, 0.35, 1290, Yl, -40);
  const park = [],
    px = 226;
  const near = [];
  for (const [z, l] of [
    [-2560, 250],
    [-2960, 170]
  ]) {
    const o = kitAt(C, 266, z, Math.PI),
      f = kitAt(C, 266, z, Math.PI);
    o.scale.x = f.scale.x = 0.86;
    gtTerminal(o, f, l, r, 3);
    gtShade(o, 1.3);
    gtShade(f, 0.75);
    bake(f);
    f.userData.keep = 1;
    near.push(f);
    for (let q = -l / 2 + 20; q < l / 2; q += 40) L.push([244, 9, z + q, '#ffe2b0', 6]);
  }
  atcTower(C, 264, -2786, 28, 3, L, Math.PI);
  fireHouse(C, 252, -2262, Math.PI, r);
  [
    [0, -2660],
    [1, -2600],
    [0, -2540],
    [3, -2465],
    [1, -2900],
    [0, -2955],
    [4, -3035]
  ].forEach(([k, z]) => {
    park.push({ k, x: px + SPEC[parkKinds[k][0]].nz, z, ry: -Math.PI / 2 });
    standCopy(C, px + 50.5, z - 8, Math.PI, k, 0, near);
  });
  for (const i of [0, 1]) hangar(C, 268, -3170 - i * 84, Math.PI, 2, i ? 'VELA AIR SERVICE' : 'ISLA TECHNICS', L, !i);
  park.push({ k: 0, x: 276, z: -3170, ry: -Math.PI / 2 });
  P(292, -2300, 34, 280, 0x4c4f52, -57);
  const cars = [];
  for (let i = 0; i < 150; i++) {
    const z = -2435 + (i % 50) * 5.4,
      x = 280 + ((i / 50) | 0) * 10.5;
    if (r() < 0.75) cars.push([x, 0.75, z, Math.PI / 2, 1, [0xd9dde0, 0x2b3036, 0xb8322a, 0x2f5f94, 0x8d9499, 0xf0f0ee][(r() * 6) | 0]]);
  }
  instanced(C, Box(1.8, 1.3, 4.2), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }), cars);
  for (let z = -2150; z > -3400; z -= 62) {
    add(C, Cyl(0.16, 0.26, 20, 6), greyM, 240, 10, z);
    add(C, Box(4, 0.5, 0.8), G(0xffe2b0), 239, 20, z);
    L.push([239, 19.6, z, '#ffd9a0', 7]);
  }
  // terraces: dry stone walls that follow the slope, with rows of vines or banana plants between them
  {
    const wl = [],
      vn = [];
    for (let i = 0, n = 0; i < 2400 && n < 150; i++) {
      const x = -130 - r() * 1000,
        z = -300 - r() * 4900;
      if (isl.inl(x, z) < 70 || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + 34)) continue;
      const gx = hAt(x + 6, z) - hAt(x - 6, z),
        gz = hAt(x, z + 6) - hAt(x, z - 6),
        gl = Math.hypot(gx, gz);
      if (gl < 1.6 || gl > 9) continue;
      n++;
      const ux = gx / gl,
        uz = gz / gl,
        ry = Math.atan2(-ux, -uz),
        L0 = 18 + r() * 16,
        vine = r() < 0.6;
      for (let k = -2; k <= 2; k++)
        for (const e of [-0.5, 0, 0.5]) {
          const px_ = x + ux * k * 8.5 - uz * e * L0 * 0.98,
            pz_ = z + uz * k * 8.5 + ux * e * L0 * 0.98,
            y = hAt(px_, pz_);
          wl.push([px_, y, pz_, ry, [L0 / 2 + 0.4, 2.1, 0.7], [0x7d7469, 0x8b8073, 0x6f675d][(r() * 3) | 0]]);
          for (const o of [2.4, 4.6]) {
            const X = px_ + ux * o,
              Z = pz_ + uz * o;
            vn.push([X, hAt(X, Z) + (vine ? 0.5 : 0.9), Z, ry, [L0 / 2, vine ? 1.1 : 2, vine ? 0.8 : 1.7], vine ? [0x5a7a2e, 0x4d6e2a][(r() * 2) | 0] : [0x5f9438, 0x6fa040][(r() * 2) | 0]]);
          }
        }
    }
    const wm = memo('dryW', () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }));
    instChunks(C, Box(1, 1, 1), wm, wl, 900, false);
    instChunks(C, memo('vineG', () => { const g = new T.IcosahedronGeometry(0.62, 1).scale(0.86, 0.9, 0.9), h = g.attributes.position; for (let i = 0; i < h.count; i++) h.setX(i, clamp(h.getX(i) * 1.9, -0.5, 0.5)); g.computeVertexNormals(); return g; }), wm, vn, 900, false);
  }
  // greenery: banana terraces, pines higher up, palms by the terminal
  for (let i = 0, n = 0; i < 40000 && n < (qual == 'low' ? 2000 : 6800); i++) {
    const nr = r() < 0.84,
      x = -60 - (nr ? r() * 1150 : Math.pow(r(), 1.3) * 4300),
      z = nr ? -300 - r() * 5200 : 900 - r() * 8000,
      e = isl.inl(x, z);
    if (e < 45) continue;
    if (x > -98 && z < -1330 && z > -4380) continue;
    const h = hAt(x, z);
    if (h > 820 || fbmN(x / 150 + 3, z / 150) < (h < 300 ? 0.34 : 0.47)) continue;
    if (spots.some(s => Math.abs(s[0] - x) < s[2] + 3 && Math.abs(s[1] - z) < s[2] + 3)) continue;
    n++;
    (h > 300 || r() < 0.22 ? B : A).push([
      x,
      h - 0.5,
      z,
      r() * 6,
      h > 300 ? 1 + r() * 1.3 : 0.6 + r() * 0.95,
      h > 300 ? [0x2c4f2c, 0x355c33, 0x28472b][(r() * 3) | 0] : [0x4d7d32, 0x5c8f3a, 0x3f6f30, 0x6a9a42][(r() * 4) | 0]
    ]);
  }
  bake(C, 900);
  forest(C, A, B);
  placeHouses(C, HS, 900);
  halos(
    C,
    L.filter(q => q[1] > -900)
  );
  C.userData.park = park;
  C.userData.near = near;
  const tr = new Traffic(C, [], 0, r);
  C.userData.noTr = tr;
  return C;
}
const cone4 = (a, h) => new T.ConeGeometry(a, h, 4),
  G2h = c => G(c);
