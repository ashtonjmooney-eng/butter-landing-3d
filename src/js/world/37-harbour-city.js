// ---------- Harbour City ----------
function urban(C, { reg, core, ex, r, L, segs, trA, mh = maxH }) {
  const pal = {
    core: [0x9fb0ba, 0xa9b7bd, 0x74818b, 0xc9d3da, 0xb9a78e, 0x93a0aa, 0xd8dbd8],
    old: [0xb5654a, 0xd8b98a, 0xe6d7bc, 0x9c5a45, 0xc98a62, 0xd9cdb8, 0x8f7a66],
    ind: [0x98a3aa, 0xb0694c, 0xd2c6ae, 0x7f94a3, 0xc8ccd0],
    res: [0xe8dfcf, 0xc9a58a, 0xa9b7b0, 0xd6c3a0, 0xb98872, 0xf0eae0, 0x9fb0bd]
  };
  const roadC = 0x505257,
    hsl = {};
  const tint = c => {
    const k = new T.Color(c),
      h = {};
    k.getHSL(h);
    return k.setHSL(h.h + (r() - 0.5) * 0.03, clamp(h.s * (0.8 + r() * 0.4)), clamp(h.l * (0.88 + r() * 0.24)));
  };
  reg.forEach(([poly, ty, fa]) => {
    decal(C, insetP(poly, -15), roadC, -80);
    const field = (x, z) => {
      const d = Math.hypot(x - core[0], z - core[1]);
      if (ty == 'core' && d < 430) return Math.atan2(z - core[1], x - core[0]);
      return fa + (noiseN(x / 420 + 3, z / 420) - 0.5) * 1.5;
    };
    const bs = { core: x => 5200, old: () => 6000, res: (x, z) => 9500, ind: () => 17000 }[ty];
    const { blocks, segs: sg } = streets(poly, r, { field, block: (x, z) => bs(x, z) * (0.75 + r() * 0.7) });
    sg.forEach(s => segs.push(s));
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length];
      segs.push([a[0], a[1], b[0], b[1], 18]);
    }
    for (const bk of blocks) {
      const c = cen(bk),
        near = ex.some(e => Math.hypot(c[0] - e[0], c[1] - e[1]) < e[2] + 20 || bk.some(q => Math.hypot(q[0] - e[0], q[1] - e[1]) < e[2]));
      const park = !near && r() < (ty == 'ind' ? 0.04 : 0.09);
      decal(C, bk, park ? 0x5f8a42 : near ? 0xb7b0a2 : ty == 'ind' ? 0x8f8f8c : 0xa9a69e, -78);
      const inn = insetP(bk, 3);
      if (inn.length < 3) continue;
      if (!park && ty != 'ind') decal(C, inn, ty == 'res' ? 0x7f9a5e : 0x98958d, -77);
      if (park) {
        const b = obb(bk),
          n = Math.min(26, (Math.abs(area(bk)) / 260) | 0);
        for (let i = 0; i < n; i++) {
          const x = b.c[0] + (r() - 0.5) * b.w,
            z = b.c[1] + (r() - 0.5) * b.w;
          if (inP(inn, x, z)) trA.push([x, 0, z, r() * 6, 0.8 + r() * 0.7, leafs[(r() * 5) | 0]]);
        }
        const f = insetP(bk, 14);
        if (f.length > 2) {
          decal(C, f, 0xc9bfa6, -76);
          const f2 = insetP(bk, 17);
          f2.length > 2 && decal(C, f2, 0x6a9549, -75);
        }
        if (r() < 0.5) add(C, Cyl(5, 5.4, 0.8, 20), conc, c[0], 0.4, c[1]);
        continue;
      }
      if (near) continue;
      for (let i = 0; i < bk.length; i++) {
        const a = bk[i],
          b = bk[(i + 1) % bk.length],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let q = 9; q < l - 6; q += ty == 'core' ? 17 : 22)
          if (r() < 0.55) {
            const k = q / l,
              x = lerp(a[0], b[0], k),
              z = lerp(a[1], b[1], k);
            trA.push([x + (c[0] - x) * 0.03, 0, z + (c[1] - z) * 0.03, r() * 6, 0.55 + r() * 0.3, leafs[(r() * 5) | 0]]);
          }
      }
      for (const lt of lots(inn, r, { core: 900, old: 620, res: 640, ind: 2600 }[ty])) {
        const lc = cen(lt);
        // street frontage: the lot edge that lies on the block outline
        let be = null;
        for (let i = 0; i < lt.length; i++) {
          const a = lt[i],
            b = lt[(i + 1) % lt.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          let d = 1e9;
          for (let j = 0; j < inn.length; j++) {
            const p = inn[j],
              q = inn[(j + 1) % inn.length],
              L2 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
            d = Math.min(d, Math.abs((q[0] - p[0]) * (m[1] - p[1]) - (q[1] - p[1]) * (m[0] - p[0])) / L2);
          }
          if (d < 0.6 && (!be || l > be.l)) be = { l, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
        }
        if (!be || r() < 0.05) continue;
        const u = be.u,
          v = [-u[1], u[0]];
        let x0 = 1e9,
          x1 = -1e9,
          y0 = 1e9,
          y1 = -1e9;
        for (const q of lt) {
          const s = (q[0] - lc[0]) * u[0] + (q[1] - lc[1]) * u[1],
            t = (q[0] - lc[0]) * v[0] + (q[1] - lc[1]) * v[1];
          x0 = Math.min(x0, s);
          x1 = Math.max(x1, s);
          y0 = Math.min(y0, t);
          y1 = Math.max(y1, t);
        }
        let w = (x1 - x0) * (0.8 + r() * 0.17),
          d = (y1 - y0) * (0.72 + r() * 0.22);
        const cx = lc[0],
          cz = lc[1],
          fit = () =>
            [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1]
            ].every(([a, b]) => inP(lt, cx + (u[0] * a * w) / 2 + (v[0] * b * d) / 2, cz + (u[1] * a * w) / 2 + (v[1] * b * d) / 2));
        let k = 0;
        while (!fit() && k++ < 14) {
          w *= 0.93;
          d *= 0.93;
        }
        if (w < 7 || d < 7 || k >= 14) continue;
        const dc = Math.hypot(cx - core[0], cz - core[1]);
        let H;
        if (ty == 'core') H = 11 + 125 * Math.exp(-((dc / 290) ** 2)) * (0.4 + 0.8 * r()) + r() * 16;
        else if (ty == 'old') H = 8 + r() * r() * 24;
        else if (ty == 'ind') H = 7 + r() * 7;
        else H = 7 + r() * r() * 20 + (r() < 0.05 ? 22 : 0);
        const cap = Math.min(mh(cx - w / 2, cz + 20), mh(cx + w / 2, cz + 20));
        H = Math.min(H, cap);
        if (H < 5.5) H = 5.5;
        if (cap < 4.5) continue;
        block(C, cx, cz, Math.atan2(-u[1], u[0]), w, d, H, ty, tint(pal[ty][(r() * pal[ty].length) | 0]), r, L);
      }
    }
  });
  function block(C, x, z, ry, w, d, H, ty, col, r, L) {
    if (H > 15) (C.userData.ob = C.userData.ob || []).push([x, z, w / 2, d / 2, ry, H]);
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    C.add(g);
    const fk = r() * 6,
      F = FAC[{ core: [2, 6, 2, 1, 7, 0], old: [4, 3, 4, 0, 3, 4], ind: [1, 1, 1, 1, 1, 1], res: [0, 5, 4, 5, 7, 1] }[ty][fk | 0]],
      sh = r();
    const box = (ring, a, b, rf = roofL, X = 0, Z = 0) => {
        const sb = a < 1 && b > 9 && ty != 'ind' ? 4.2 : a;
        if (sb > a) add(g, shops(ring, a, sb, r), shopM, X, 0, Z);
        add(g, walls(ring, sb, b, col, r), F, X, 0, Z);
        add(g, capG(ring, b), rf, X, 0, Z);
      },
      par = (w, d, y, X = 0, Z = 0) => {
        for (const [a, b, c, e] of [
          [0, d / 2 - 0.2, w, 0.4],
          [0, -d / 2 + 0.2, w, 0.4],
          [w / 2 - 0.2, 0, 0.4, d],
          [-w / 2 + 0.2, 0, 0.4, d]
        ])
          add(g, Box(c, 1, e), wallT, X + a, y + 0.45, Z + b);
      };
    const wallT = M(col.getHex(), { roughness: 0.8 });
    if (ty == 'ind') {
      add(g, Box(w, H, d), M(col.getHex(), { roughness: 0.65 }), 0, H / 2);
      const n = Math.max(2, (w / 11) | 0);
      for (let i = 0; i < n; i++) {
        const s = new T.Shape();
        s.moveTo(0, 0);
        s.lineTo(0, 2.6);
        s.lineTo(w / n, 0);
        add(g, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), roofL, -w / 2 + (i * w) / n, H, -d / 2);
      }
      // roller doors under a canopy, a coloured band, windows in the saw teeth, vents, pipes, a truck at the door
      const gm = gtM(),
        bc = M([0x2f5d86, 0xa8432e, 0x3f7257, 0xc58a2c, 0x5b6067][(r() * 5) | 0], { roughness: 0.5 });
      for (let i = 0; i < w / 8 - 0.6; i++) {
        const X = -w / 2 + 5 + i * 8;
        add(g, Box(4.4, 4, 0.16), gm.frame, X, 2, d / 2 + 0.04);
        add(g, Box(4, 3.6, 0.2), r() < 0.25 ? gm.black : gm.alu, X, 1.8, d / 2 + 0.06);
        if (r() < 0.16) {
          add(g, Box(2.5, 2.7, 7.4), [gm.white, bc, gm.off][(r() * 3) | 0], X, 2.2, d / 2 + 4.6);
          add(g, Box(2.4, 2.3, 2.1), [gm.white, gm.red, gm.blue][(r() * 3) | 0], X, 1.7, d / 2 + 9.6);
          add(g, Box(2.42, 0.8, 1), gm.van, X, 2.2, d / 2 + 10.2);
          for (const q of [2.4, 6.6, 9.6]) add(g, Box(2.5, 0.9, 1), gm.rub, X, 0.45, d / 2 + q);
        }
      }
      add(g, Box(w * 0.96, 0.2, 2.2), gm.steel, 0, 4.5, d / 2 + 1.1);
      add(g, Box(w + 0.15, 1.3, d + 0.15), bc, 0, H - 0.75, 0);
      add(g, Box(w + 0.2, 0.7, d + 0.2), gm.wall2, 0, 0.35, 0);
      for (let i = 0; i < n; i++) {
        add(g, Box(0.12, 1.7, d * 0.92), gm.van, -w / 2 + (i * w) / n - 0.03, H + 1.35, 0);
        for (let q = 0; q < d / 16; q++) add(g, Cyl(0.55, 0.45, 0.9, 10), gm.alu, -w / 2 + ((i + 0.45) * w) / n, H + 1.9, -d / 2 + 6 + q * 16);
      }
      for (const s of [-1, 1]) for (let q = -d / 2 + 6; q < d / 2; q += 14) add(g, Box(0.16, H, 0.16), gm.alu, s * (w / 2 + 0.1), H / 2, q);
      return;
    }
    let top = H,
      tw = w,
      td = d;
    if (H > 42) {
      const ph = 9 + r() * 8;
      box(rectR(w, d), 0, ph);
      par(w, d, ph);
      tw = w * (0.58 + r() * 0.16);
      td = d * (0.58 + r() * 0.16);
      const k = r();
      if (k < 0.22) {
        const R = Math.min(tw, td) * 0.56;
        box(ngon(R, 20, 0), ph, H);
        top = H;
        tw = td = R * 1.3;
        add(g, Cyl(R * 1.03, R * 1.03, 1.2, 20), wallT, 0, H);
      } else if (k < 0.42) {
        const a = tw / 2,
          b = td / 2,
          c = Math.min(a, b) * 0.38;
        box(
          [
            [-a + c, b],
            [a - c, b],
            [a, b - c],
            [a, -b + c],
            [a - c, -b],
            [-a + c, -b],
            [-a, -b + c],
            [-a, b - c]
          ],
          ph,
          H
        );
      } else if (k < 0.78) {
        const s1 = lerp(ph, H, 0.58),
          s2 = lerp(ph, H, 0.84);
        box(rectR(tw, td), ph, s1);
        box(rectR(tw * 0.78, td * 0.8), s1, s2);
        box(rectR(tw * 0.52, td * 0.56), s2, H);
        tw *= 0.52;
        td *= 0.56;
      } else {
        box(rectR(tw, td), ph, H);
        for (const s of [-1, 1]) add(g, Box(0.6, H - ph, 0.8), wallT, (s * tw) / 2, (H + ph) / 2, td / 2);
        par(tw, td, H);
      }
      if (H > 75) {
        add(g, Cyl(0.12, 0.6, H * 0.16, 6), greyM, 0, top + H * 0.08);
        add(g, Ball(0.5, 6), G(0xff3322), 0, top + H * 0.16);
        L.push([x, top + H * 0.16, z, '#ff3322', 6]);
      } else if (r() < 0.4) add(g, cone(Math.min(tw, td) * 0.6, 8, 4), M(0x4f7f6b, { metalness: 0.4, roughness: 0.4 }), 0, top + 4, 0, 0, Math.PI / 4);
    } else if (sh < 0.2 && w > 16 && d > 16) {
      box(rectR(w, d * 0.48), 0, H, roofM, 0, d * 0.26);
      box(rectR(w * 0.46, d * 0.52), 0, H * (0.8 + r() * 0.2), roofM, -w * 0.27, -d * 0.24);
      tw = w * 0.6;
      td = d * 0.3;
    } else if (ty != 'core' && H < 17 && sh < 0.72) {
      box(rectR(w, d), 0, H * 0.74);
      const s = new T.Shape();
      const rh = Math.min(5.5, d * 0.3);
      s.moveTo(-d / 2 - 0.4, 0);
      s.lineTo(0, rh);
      s.lineTo(d / 2 + 0.4, 0);
      const e = new T.ExtrudeGeometry(s, { depth: w + 0.6, bevelEnabled: false });
      e.rotateY(Math.PI / 2);
      add(g, e, M([0x9a4a35, 0x5b5f68, 0x7a4b38, 0x6d5a4a, 0x4d6660][(r() * 5) | 0]), -w / 2 - 0.3, H * 0.74, 0);
      if (r() < 0.6) add(g, Box(1.1, 3, 1.1), M(0x8a5a48), w * 0.25, H * 0.74 + rh * 0.8, d * 0.1);
      return;
    } else {
      box(rectR(w, d), 0, H, r() < 0.2 ? M(0x6d8f55) : r() < 0.5 ? roofM : roofL);
      par(w, d, H);
    }
    // rooftop plant, tanks, skylights
    const n = 1 + ((r() * 3) | 0);
    for (let i = 0; i < n; i++) add(g, Box(1.6 + r() * 3, 1.2 + r() * 1.6, 1.6 + r() * 2.4), greyM, (r() - 0.5) * tw * 0.55, top + 0.8, (r() - 0.5) * td * 0.5);
    if (r() < 0.16 && H > 14 && H < 50) {
      const a = tw * 0.2,
        b = -td * 0.15;
      add(g, Cyl(1.5, 1.6, 2.8, 10), M(0x7a5638), a, top + 3.6, b);
      add(g, cone(1.8, 1.2, 10), M(0x4a4038), a, top + 5.6, b);
      for (const p of [-1, 1]) for (const q of [-1, 1]) add(g, Cyl(0.1, 0.1, 2.4, 4), dark, a + p, top + 1.2, b + q);
    }
    if (ty == 'old' && r() < 0.5) add(g, Box(w * 0.7, 0.25, 1.6), M([0xb8403a, 0x2f6a58, 0xd9a441][(r() * 3) | 0]), 0, 3.4, d / 2 + 0.8);
  }
}
function roadPaint(C, segs, L) {
  // road paint
  for (const s of segs) {
    const l = Math.hypot(s[2] - s[0], s[3] - s[1]),
      ux = (s[2] - s[0]) / l,
      uz = (s[3] - s[1]) / l,
      ry = Math.atan2(ux, uz);
    if (s[4] >= 14) drect(C, (s[0] + s[2]) / 2, (s[1] + s[3]) / 2, 0.35, l - 8, 0xd9a93a, -74, ry);
    else for (let q = 6; q < l - 6; q += 9) drect(C, s[0] + ux * q, s[1] + uz * q, 0.22, 3.4, 0xdedede, -74, ry);
    for (let q = 12; q < l - 4; q += 34) {
      const w = s[4] * 0.5 - 1;
      L.push([s[0] + ux * q - uz * w, 6.4, s[1] + uz * q + ux * w, '#ffca85', 4.4]);
    }
  }
}
function mkBoats(C) {
  const fleet = []; // boats at sea ride on the waves; the ones on the river lie still
  const boat = (x, z, ry, s, c, y0 = 0) => {
    const g = new T.Group();
    g.position.set(x, y0 + 0.2, z);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    C.add(g);
    const h = new T.Shape();
    [
      [-1.4, 3],
      [1.4, 3],
      [1.5, -1],
      [0, -4.6],
      [-1.5, -1]
    ].forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(g, new T.ExtrudeGeometry(h, { depth: 1.2, bevelEnabled: false }), M(0xf4f5f6, { roughness: 0.35 }), 0, 1.2, 0, Math.PI / 2);
    add(g, Box(1.9, 1, 2.6), M(c), 0, 1.6, 0.6);
    add(g, Box(1.95, 0.5, 1.2), glassM, 0, 1.8, -0.4);
    if (y0) fleet.push([g, 7 * s]);
  };
  const sail = (x, z, ry, c, y0 = 0) => {
    const g = new T.Group();
    g.position.set(x, y0 + 0.2, z);
    g.rotation.y = ry;
    C.add(g);
    const h = new T.Shape();
    [
      [-1.3, 4],
      [1.3, 4],
      [1.6, 0],
      [0, -5.5],
      [-1.6, 0]
    ].forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(g, new T.ExtrudeGeometry(h, { depth: 1.1, bevelEnabled: false }), wallW, 0, 1.1, 0, Math.PI / 2);
    add(g, Cyl(0.09, 0.12, 13, 5), greyM, 0, 7, 0);
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.lineTo(4.6, 0.2);
    s.lineTo(0, 11);
    const e = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
    e.rotateY(-Math.PI / 2);
    add(g, e, M(c), 0, 1.8, 0.15);
    const s2 = new T.Shape();
    s2.moveTo(0, 0);
    s2.lineTo(-4.6, -0.2);
    s2.lineTo(0, 9);
    const e2 = new T.ExtrudeGeometry(s2, { depth: 0.08, bevelEnabled: false });
    e2.rotateY(-Math.PI / 2);
    add(g, e2, wallW, 0, 1.8, -0.2);
    if (y0) fleet.push([g, 9]);
  };
  return { boat, sail, fleet };
}
function buildCity() {
  const C = new T.Group(),
    r = rng(20261),
    L = [],
    segs = [],
    trA = [],
    hw = [];
  terrain(C, cityH, 0);
  const riv = [
      [-2700, -464],
      [480, -655],
      [480, -765],
      [-2700, -595]
    ],
    bay = [
      [470, -540],
      [1235, -540],
      [1235, -3500],
      [4200, -5400],
      [4200, -6900],
      [470, -6900]
    ];
  for (const q of [riv, bay]) {
    decal(C, insetP(q, -7), 0xb9b4a8, -88);
  }
  decal(C, riv, 0, -86, waterMat);
  decal(C, bay, 0, -86, waterMat);
  const core = [-690, -1270],
    reg = [
      // [polygon, type, field angle]
      [
        [
          [-1250, 700],
          [-470, 700],
          [-425, -520],
          [-1250, -472]
        ],
        'res',
        0.35
      ],
      [
        [
          [-440, 700],
          [-20, 700],
          [-45, -548],
          [-395, -524]
        ],
        'res',
        -0.22
      ],
      [
        [
          [10, 700],
          [440, 700],
          [432, -592],
          [-15, -552]
        ],
        'res',
        0.5
      ],
      [
        [
          [470, 700],
          [1150, 700],
          [1150, -470],
          [470, -470]
        ],
        'old',
        0.15
      ],
      [
        [
          [-1250, -735],
          [-470, -782],
          [-440, -1950],
          [-1250, -1950]
        ],
        'core',
        0.2
      ],
      [
        [
          [-440, -784],
          [-70, -800],
          [-120, -1385],
          [-412, -1400]
        ],
        'old',
        -0.35
      ],
      [
        [
          [48, -810],
          [330, -826],
          [340, -1400],
          [130, -1385]
        ],
        'old',
        0.4
      ],
      [
        [
          [-1250, -1980],
          [-440, -1980],
          [-300, -2350],
          [-300, -3400],
          [-1250, -3400]
        ],
        'res',
        0.6
      ],
      [
        [
          [-1250, -3430],
          [-300, -3430],
          [-300, -4900],
          [-1250, -4900]
        ],
        'ind',
        0.1
      ],
      [
        [
          [258, -1440],
          [452, -1440],
          [452, -3000],
          [258, -3000]
        ],
        'ind',
        0.05
      ],
      [
        [
          [258, -3030],
          [452, -3030],
          [452, -5000],
          [258, -5000]
        ],
        'ind',
        -0.05
      ],
      [
        [
          [1265, -200],
          [1800, -200],
          [1700, -1900],
          [1265, -1900]
        ],
        'res',
        -0.4
      ],
      [
        [
          [1265, -1930],
          [1700, -1930],
          [1640, -3200],
          [1265, -3200]
        ],
        'res',
        0.2
      ]
    ];
  const ex = [
    [-420, -930, 104],
    [-530, -1165, 62],
    [-600, -1450, 34],
    [400, -815, 125],
    [545, -1080, 90],
    [500, -1400, 46]
  ];
  const roadC = 0x505257;
  urban(C, { reg, core, ex, r, L, segs, trA });
  drect(C, -12, -811, 18, 150, roadC, -79, Math.atan2(1, -0.07));
  segs.push([-80, -806, 58, -816, 18]); // riverside road joining the approach bridge to the streets
  roadPaint(C, segs, L);
  // low river bridges carry the main streets across
  for (const [x, a, b] of [
    [-455, -505, -790],
    [-30, -560, -800],
    [455, -600, -800],
    [-1250, -460, -745]
  ]) {
    const zc = (a + b) / 2,
      l = a - b;
    drect(C, x, a + 20, 17, 60, roadC, -79);
    drect(C, x, b - 20, 17, 60, roadC, -79);
    add(C, Box(17, 1.2, l), conc, x, 3.4, zc);
    add(C, Box(14, 0.15, l), M(roadC), x, 4.05, zc);
    add(C, Box(0.3, 0.1, l), M(0xd9a93a), x, 4.15, zc);
    for (const s of [-1, 1]) {
      add(C, Box(0.4, 1.1, l), wallW, x + s * 8.3, 4.5, zc);
      const am = Math.abs(x) > 300 ? 13 : 3;
      if (am > 5) {
        const pt = [];
        for (let i = 0; i <= 16; i++) pt.push(new V3(x + s * 8.6, 3 + am * Math.sin((i / 16) * Math.PI), zc + l * (0.44 - (0.88 * i) / 16)));
        add(C, new T.TubeGeometry(new T.CatmullRomCurve3(pt), 24, 0.6, 6), M(0x2f7f86, { roughness: 0.45 }));
        for (let i = 2; i < 15; i++) rod(C, [pt[i].x, 3, pt[i].z], [pt[i].x, pt[i].y, pt[i].z], 0.12, wallW, 4);
      }
      for (let q = b + 14; q < a; q += 26) L.push([x + s * 8, 9, q, '#ffe0b0', 4]);
    }
    for (let q = b + 30; q < a - 10; q += 38) add(C, Box(15, 6, 4), conc, x, 0, q);
  }
  // quays, piers, boats
  const { boat, sail } = mkBoats(C);
  for (let i = 0; i < 34; i++) sail(560 + r() * 600, -600 - r() * 2600, r() * 6, [0xf4f4f4, 0xd2402a, 0x2d6ca2, 0xf2c230][(r() * 4) | 0]);
  for (let i = 0; i < 14; i++) {
    const x = -1500 + r() * 1900;
    boat(x, -580 - (x + 2600) * 0.047 - r() * 24 - 20, Math.PI / 2 + (r() - 0.5) * 0.3, 1.5 + r() * 1.4, [0xd2402a, 0x2d6ca2, 0xe8a820][(r() * 3) | 0]);
  }
  for (let k = 0; k < 4; k++) {
    const z = -1230 - k * 34;
    add(C, Box(66, 0.7, 3), M(0x8a7458), 505, 0.7, z);
    for (let i = 0; i < 7; i++)
      for (const s of [-1, 1])
        if (r() < 0.85) boat(482 + i * 8.6, z + s * 8, s > 0 ? Math.PI : 0, 1.05 + r() * 0.4, [0x3f6f9f, 0xb8403a, 0xd9dde2, 0x2f6a58][(r() * 4) | 0]);
  }
  // landmarks
  decal(
    C,
    [
      [440, -1008],
      [600, -995],
      [655, -1060],
      [645, -1130],
      [590, -1172],
      [440, -1162]
    ],
    0xc4b8a4,
    -76
  );
  decal(
    C,
    [
      [440, -1165],
      [480, -1165],
      [480, -1010],
      [440, -1010]
    ],
    0x7f9a5e,
    -75
  );
  const deck = [],
    B2 = [];
  const L2 = [];
  LM.bridge(C, 846, -1400, L2, deck);
  L2.forEach(q => L.push(q));
  drect(C, 480, -1400, 60, 24, roadC, -76);
  drect(C, 1240, -1400, 90, 24, roadC, -76);
  LM.wheel(C, -530, -1165, L);
  drect(C, -530, -1165, 96, 60, 0xc9c0ae, -76);
  LM.needle(C, -600, -1450, L);
  LM.opera(C, 560, -1082, L);
  LM.port(C, 452, -815, L);
  drect(C, 400, -815, 150, 280, 0x8d8e8c, -77);
  LM.stadium(C, -420, -930, L);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283;
    trA.push([-420 + Math.cos(a) * 104, 0, -930 + Math.sin(a) * 96, i, 0.8, leafs[i % 5]]);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.283;
    trA.push([-600 + Math.cos(a) * 30, 0, -1450 + Math.sin(a) * 30, i, 0.8, leafs[i % 5]]);
  }
  for (let i = 0; i < 1500; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * (1300 + r() * 1500),
      z = 1100 - r() * 7600;
    const h = cityH(x, z);
    if (s > 0 && z > -3400 && x < 1850 && z < -150) continue;
    if (s > 0 && z < -3300) continue;
    if (s < 0 && Math.abs(z - (-464 - (x + 2700) * 0.06 - 60)) < 90) continue;
    (i % 3 ? trA : hw).push([x, h - 0.5, z, r() * 6, 1.2 + r() * 1.2, leafs[(r() * 5) | 0]]);
  }
  for (let i = 0; i < 240; i++) {
    const s = r() < 0.5 ? -1 : 1;
    trA.push([s * (245 + r() * 8), 0, TH - r() * 3400, r() * 6, 0.8 + r() * 0.5, leafs[(r() * 5) | 0]]);
  }
  bake(C, 420);
  forest(C, trA, hw);
  halos(C, L);
  C.userData.tr = [
    new Traffic(
      C,
      segs.filter(s => s[1] > -3000 && Math.abs(s[0]) < 1300),
      420,
      r
    )
  ];
  const br = new T.Group();
  br.position.y = 23.2;
  C.add(br);
  C.userData.tr.push(new Traffic(br, [[846 - 340, -1400, 846 + 340, -1400]], 34, r));
  const lb = new T.Group();
  lb.position.y = 4.1;
  C.add(lb);
  C.userData.tr.push(
    new Traffic(
      lb,
      [
        [-455, -510, -455, -785],
        [-30, -565, -30, -795],
        [455, -605, 455, -795]
      ],
      24,
      r
    )
  );
  anims.push({ map: C, f: t => C.userData.tr.forEach(q => q.step(t)) });
  return C;
}
