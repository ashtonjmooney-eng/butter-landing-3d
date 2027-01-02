function buildPlane(type, li, lo) {
  if (SPEC[type].conc) return buildConc(li, lo);
  if (SPEC[type].cat) return buildCat(li, lo);
  const S = SPEC[type],
    l = LIV[li],
    mt = liveryTex(S, li, lo),
    P = {},
    wheels = [],
    fans = [],
    revs = [],
    spoil = [],
    flaps = [],
    strobes = [];
  const root = new T.Group();
  PARTS.forEach(n => {
    P[n] = new T.Group();
    P[n].name = n;
    P[n].matrixAutoUpdate = false;
    root.add(P[n]);
  });
  // fuselage
  {
    const ns = 72,
      ts = S.nose ? noseRows(lo) : Array.from({ length: 21 }, (_, j) => (j / 20) * Math.PI),
      nt = ts.length - 1,
      ss = [];
    if (S.nose) ss.push(S.nose.len);
    else for (let i = 0; i <= 16; i++) ss.push(S.nl * Math.pow(i / 16, 1.7) * 0.999 + 0.0005);
    const b1 = S.nl + (S.wing[0][2] - S.nz - S.nl) * 0.62,
      b2 = S.wing[0][2] - S.nz + S.wing[0][3] + S.L * 0.055;
    // a body with a table of its own (A380, 747) needs more rings: the hump ends over the wing, the tail cone is round
    for (let i = 0; i <= (S.sec ? 20 : 2); i++) ss.push(lerp(b1, b2, i / (S.sec ? 20 : 2)));
    for (let i = 0; i <= 26; i++) ss.push(lerp(Math.max(S.ts, b2 + 0.3), S.L, S.sec ? 1 - (1 - i / 26) ** 1.5 : i / 26));
    const pos = [],
      uv = [],
      idx = [],
      n = nt + 1;
    ss.forEach(s => {
      const q = sect(S, s);
      for (const st of [0, 1])
        for (let j = 0; j <= nt; j++) {
          const t = ts[j],
            p = skin0(S, s, t, q);
          pos.push((st ? 1 : -1) * p.x, p.y, S.nz + s);
          uv.push(st ? 1 - s / S.L : s / S.L, skinV(st, t));
        }
    });
    const part = [[], [], []];
    for (let i = 0; i < ss.length - 1; i++) {
      const k = ss[i] < b1 - 0.01 ? 0 : ss[i] < b2 - 0.01 ? 1 : 2;
      for (const st of [0, 1])
        for (let j = 0; j < nt; j++) {
          const a = (i * 2 + st) * n + j,
            b = a + 2 * n;
          st ? part[k].push(a, b, a + 1, b, b + 1, a + 1) : part[k].push(a, a + 1, b, b, a + 1, b + 1);
        }
    }
    const nn = [],
      n0 = pos.length / 3;
    if (S.nose) {
      noseSkin(S, lo, pos, nn, uv, part[0]);
      noseGlass(S, P.fwd, lo);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex([].concat(...part));
    g.computeVertexNormals();
    const N = g.attributes.normal;
    for (let i = 0; i < nn.length; i += 3) N.setXYZ(n0 + i / 3, nn[i], nn[i + 1], nn[i + 2]);
    for (let i = 0; i < ss.length * 2; i++)
      for (const j of [0, nt]) {
        const a = i * n + j,
          y = N.getY(a),
          z = N.getZ(a),
          k = Math.hypot(y, z) || 1;
        N.setXYZ(a, 0, y / k, z / k);
      }
    [P.fwd, P.mid, P.aft].forEach((p, k) => {
      const q = g.clone();
      q.setIndex(part[k]);
      const o = add(p, q, mt.fuse);
      o.userData.keep = 1;
    });
    // parked aircraft never break: they only need closed ends
    const cq = (p, s, d) => {
      if (!lo) return;
      const q = sect(S, s),
        m = add(p, Cyl(q.hw * 0.985, q.hw * 0.985, 0.08, 28), dark, 0, q.yc, S.nz + s + d, Math.PI / 2);
      m.scale.z = q.hh / q.hw;
      add(p, Box(q.hw * 1.85, 0.12, 0.7), strut, 0, q.yc - q.hh * 0.25, S.nz + s + d * 2.2);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7;
        add(p, Box(0.35, 0.05, 0.5 + (i % 3) * 0.3), strut, Math.cos(a) * q.hw * 0.86, q.yc + Math.sin(a) * q.hh * 0.86, S.nz + s + d * 1.5, 0, 0, a);
      }
    };
    cq(P.fwd, b1, -0.4);
    cq(P.mid, b1, 0.4);
    cq(P.mid, b2, -0.4);
    cq(P.aft, b2, 0.4);
    S.b1 = b1;
    S.b2 = b2;
    add(P.aft, Cyl(S.endR * 0.72, S.endR * 0.72, 0.1, 16), dark, 0, S.endY, S.nz + S.L + 0.01, Math.PI / 2);
    const er = Lathe(
      [
        [S.endR * 0.8, 0],
        [S.endR * 0.8, 0.12],
        [S.endR * 0.7, 0.12]
      ],
      20
    );
    er.rotateX(Math.PI / 2);
    add(P.aft, er, metal, 0, S.endY, S.nz + S.L - 0.05);
  }
  // belly fairing: rounded box
  {
    const [z0, z1, y0, y1, w] = S.belly,
      g = new T.SphereGeometry(1, 40, 24),
      p = g.attributes.position,
      u = g.attributes.uv;
    const f = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++)
      (p.setXYZ(i, f(p.getX(i), 0.62) * w, (y0 + y1) / 2 + (f(p.getY(i), 0.62) * (y1 - y0)) / 2, (z0 + z1) / 2 + (f(p.getZ(i), 0.75) * (z1 - z0)) / 2),
        u.setXY(i, u.getX(i) * 6, u.getY(i) * 4));
    g.computeVertexNormals();
    add(P.mid, g, paint(l.belly));
  }
  // antennas, beacons
  for (const [f, s] of [
    [0.2, 1],
    [0.42, 1],
    [0.6, 1],
    [0.3, -1],
    [0.5, -1]
  ]) {
    const q = sect(S, S.L * f);
    const o = foil([
      [0, q.yc + s * q.hh - 0.05 * s, S.nz + S.L * f, 0.42, 0.12],
      [0, q.yc + s * (q.hh + 0.36 * S.R), S.nz + S.L * f + 0.2, 0.2, 0.1]
    ]);
    add(P[f < 0.3 ? 'fwd' : f > 0.55 ? 'mid' : 'mid'], o, paint(l.base));
  }
  for (const [p, y] of [
    ['mid', S.yc + S.hh + 0.06],
    ['mid', S.belly[2] - 0.05]
  ]) {
    add(P[p], Ball(0.11, 10), M(0x7a1512), 0, y, -1);
    strobes.push([add(P[p], Ball(0.17, 8), new T.MeshBasicMaterial({ color: new T.Color(14, 0.6, 0.3) }), 0, y, -1), 'b']);
  }
  // pitot probes and cockpit wipers
  for (const s of [-1, 1]) {
    const q = sect(S, S.nl * 0.5);
    if (S.nose) {
      // three pitot probes on their short masts
      for (const [a, y] of s < 0 ? [S.nose.pitot.slice(0, 2), S.nose.pitot.slice(2)] : [S.nose.pitot.slice(0, 2)]) {
        const p = nosePt(S, a, skinT(S, a, y)),
          v = noseN(S, a, skinT(S, a, y)),
          e = p.clone().addScaledVector(v, 0.11);
        rod(P.fwd, [s * p.x, p.y, S.nz + p.z], [s * e.x, e.y, S.nz + e.z], 0.014, metal);
        rod(P.fwd, [s * e.x, e.y, S.nz + e.z + 0.03], [s * e.x, e.y, S.nz + e.z - 0.17], 0.011, metal);
      }
    } else rod(P.fwd, [s * q.hw * 0.93, q.yc - 0.25, S.nz + S.nl * 0.5], [s * (q.hw * 0.93 + 0.16), q.yc - 0.25, S.nz + S.nl * 0.5 - 0.18], 0.022, metal);
  }
  for (const sd of [-1, 1]) {
    const m = sd < 0,
      sfx = m ? 'L' : 'R',
      W = P['wing' + sfx],
      Tp = P['tip' + sfx],
      full = S.wing,
      xc = S.wing[S.cut][0],
      ii = full.slice(0, S.cut + 1),
      oo = full.slice(S.cut),
      tot = full.slice(1).reduce((a, s, i) => a + Math.hypot(s[0] - full[i][0], s[1] - full[i][1]), 0),
      li0 = ii.slice(1).reduce((a, s, i) => a + Math.hypot(s[0] - ii[i][0], s[1] - ii[i][1]), 0);
    const uvw = (sec, off) => {
        const L = [off];
        for (let i = 1; i < sec.length; i++) L.push(L[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1]));
        return L.map(v => v / tot);
      },
      ui = uvw(ii, 0),
      uo = uvw(oo, li0);
    const uf = (sec, L) => (p, s, i) => [L[i], 0.5 + s * clamp((p[2] - sec[i][2]) / sec[i][3]) * 0.5];
    add(W, foil(ii, uf(ii, ui), m), wingMat);
    const wl = S.wl || (S.id == 'A320' ? 4 : S.id == 'A330' ? 3 : 9),
      wing2 = oo.slice(0, Math.max(2, wl - S.cut + 1));
    add(Tp, foil(wing2, uf(wing2, uo), m), wingMat);
    if (wl < 9) add(Tp, foil(full.slice(wl), 0, m), paint(l.tip));
    add(W, Box(0.15, 0.25, S.wing[S.cut][3] * 0.6), strut, sd * (xc - 0.05), S.wing[S.cut][1], S.wing[S.cut][2] + S.wing[S.cut][3] * 0.45);
    if (S.fence) {
      // the arrow-shaped fence at the A380's wing tip
      const q = full[full.length - 1];
      add(Tp, foil(S.fence.map(f => [q[0] + 0.02, q[1] + f[0], S.nz + f[1], f[2], f[0] ? 0.09 : 0.05]), 0, m), paint(l.tip));
    }
    // engine pylons: the inner engine hangs on the wing, a second one on the outer wing
    for (const [e, Wp] of S.eng2 ? [[S.eng, W], [S.eng2, Tp]] : [[S.eng, W]]) {
    const ws = secAt(full, e.x),
      pyt = ws[1] - ws[4] * ws[3] * 0.25,
      pc = foil(
        [
          [0, e.y + e.r * 0.8, e.z + e.l * 0.32, ws[2] + ws[3] * 0.52 - e.z - e.l * 0.32, 0.09],
          [0, pyt + 0.12, Math.min(ws[2] - 0.1, e.z + e.l * 0.62), ws[3] * 0.62 + Math.max(0, ws[2] - e.z - e.l * 0.62), 0.08]
        ],
        p => [p[2] / 2, p[1] / 2]
      );
    add(Wp, pc, paint(0xc3c9d0), sd * e.x);
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1])
        add(Wp, Cyl(0.02, 0.02, 0.03, 6), metal, sd * e.x + s * 0.13 * e.r, lerp(e.y + e.r, pyt, 0.35), e.z + e.l * 0.6 + i * e.l * 0.08, 0, 0, Math.PI / 2);
    }
    // flap track fairings
    for (const fx of S.flapT) {
      const w = secAt(full, fx),
        g = Ball(1, 16);
      const o = add(fx > xc ? Tp : W, g, paint(0xc3c9d0), sd * fx, w[1] - w[4] * w[3] * 0.42 - 0.12 * S.R, w[2] + w[3] * 0.9);
      o.scale.set(0.17 * S.R, 0.24 * S.R, w[3] * 0.3 + 0.65);
      o.rotation.x = 0.09;
    }
    // flaps, landing setting
    for (const [a, b] of [
      [full[0][0] + 0.45, full[1][0] - 0.12],
      [full[1][0] + 0.15, lerp(full[0][0], full[3][0], S.flapE || 0.74)]
    ]) {
      const parts =
        b > xc
          ? [
              [a, xc - 0.04, W],
              [xc + 0.04, b, Tp]
            ]
          : [[a, b, W]];
      for (const [p, q, g] of parts) {
        const F = x => {
          const w = secAt(full, x);
          return [x, w[1] - 0.05 * w[3] * 0.5, w[2] + w[3] * 0.93, w[3] * 0.27, 0.13, 0];
        };
        const f = new T.Group();
        g.add(f);
        f.userData.keep = 1;
        f.matrixAutoUpdate = false;
        {
          const A = F(p),
            B = F(q);
          f.userData.A = new V3(sd * A[0], A[1], A[2]);
          f.userData.ax = new V3(sd * (B[0] - A[0]), B[1] - A[1], B[2] - A[2]).multiplyScalar(sd).normalize();
          f.userData.ch = (A[3] + B[3]) / 2 / 0.27;
        }
        add(f, foil([F(p), F(q)], 0, m), paint(0xb7bec6));
        flaps.push(f);
      }
    }
    // spoilers
    const spN = S.spN || 5,
      spE = lerp(full[0][0], full[3][0], (S.flapE || 0.74) - 0.02);
    for (let i = 0; i < spN; i++) {
      const xa = lerp(full[0][0] + 1, spE, i / spN),
        xb = lerp(full[0][0] + 1, spE, (i + 0.92) / spN),
        w = secAt(full, (xa + xb) / 2),
        h = new T.Group();
      h.position.set((sd * (xa + xb)) / 2, w[1] + naca(0.7) * w[4] * w[3] * 1.1 + 0.02, w[2] + w[3] * 0.69);
      h.rotation.order = 'YXZ';
      const wa = secAt(full, xa),
        wb = secAt(full, xb);
      h.rotation.y = -sd * Math.atan2(wb[2] + wb[3] * 0.69 - wa[2] - wa[3] * 0.69, xb - xa);
      h.userData.keep = 1;
      add(h, Box(xb - xa, 0.05, w[3] * 0.17), paint(0xd5dade), 0, 0, w[3] * 0.085);
      ((xa + xb) / 2 > xc ? Tp : W).add(h);
      spoil.push(h);
    }
    // static wicks and lights
    for (let i = 0; i < 5; i++) {
      const w = secAt(full, lerp(xc + 1, full[3][0], i / 4));
      rod(Tp, [sd * w[0], w[1], w[2] + w[3] - 0.02], [sd * w[0], w[1] - 0.02, w[2] + w[3] + 0.24], 0.012, dark, 5);
    }
    const tw = full[S.id == 'A330' ? 3 : 3];
    add(Tp, Ball(0.12, 8), G(m ? 0xff2020 : 0x20ff50), sd * tw[0], tw[1], tw[2] + 0.05);
    strobes.push([add(Tp, Ball(0.15, 8), new T.MeshBasicMaterial({ color: new T.Color(16, 16, 18) }), sd * (tw[0] + 0.05), tw[1], tw[2] + tw[3] * 0.9), 's']);
    P['eng' + sfx].add(engine(S, sd, li, fans, revs, lo));
    if (S.eng2) Tp.add(engine(S, sd, li, fans, revs, lo, S.eng2));
    // tailplane
    const t = S.tp,
      ts = [
        [0.25, t.y0 - 0.02, t.r[0], t.r[1], 0.1],
        [t.x * 0.97, t.y1, t.t[0], t.t[1], 0.09],
        [t.x, t.y1 + 0.01, t.t[0] + 0.35, t.t[1] * 0.65, 0.05]
      ];
    add(
      P['tail' + sfx],
      foil(
        ts,
        (p, s) => [
          Math.abs(p[0]) / t.x,
          0.5 + s * clamp((p[2] - lerp(t.r[0], t.t[0], Math.abs(p[0]) / t.x)) / lerp(t.r[1], t.t[1], Math.abs(p[0]) / t.x)) * 0.5
        ],
        m
      ),
      wingMat
    );
    {
      const n0 = wheels.length;
      const [mg, ms] = mainGear(S, sd, wheels);
      P['gear' + sfx].add(mg, ms, mg.userData.ln);
      if (S.bg) {
        for (const o of [mg, ms, mg.userData.ln]) o.position.z = S.wz;
        const b = bodyGear(S, sd, wheels);
        mg.userData.body = b;
        P['gear' + sfx].add(b.g, b.brace);
      }
      for (let i = n0; i < wheels.length; i++) wheels[i].userData.sd = sd;
    }
  }
  // fin with dorsal fillet; art is projected from the side
  {
    const f = S.fin,
      z0 = f.r[0],
      zw = f.t[0] + f.t[1] - z0 + 0.2,
      // sd says which side: at the rear edge x is 0 and its sign means nothing
      uf = (p, sd) => {
        const a = clamp((p[2] - z0) / zw, 0.004, 0.996),
          v = clamp((p[1] - f.y0) / (f.y1 - f.y0), 0.003, 0.997);
        return sd > 0 ? [a * 0.5, v] : [1 - a * 0.5, v];
      };
    const at = k => [0, lerp(f.y0, f.y1, k), lerp(f.r[0], f.t[0], k), lerp(f.r[1], f.t[1], k), 0.1];
    const h = f.y1 - f.y0;
    add(P.fin, foil([at(0), at(0.25), at(0.5), at(0.75), at(0.965), [0, f.y1, f.t[0] + f.t[1] * 0.32, f.t[1] * 0.62, 0.05]], uf), mt.fin);
    add(
      P.fin,
      foil(
        [
          [0, f.y0 - 0.25, f.dorsal, f.r[0] - f.dorsal + f.r[1] * 0.45, 0.045],
          [0, f.y0 + h * 0.075, lerp(f.dorsal, f.r[0], 0.62), f.r[1] * 0.5, 0.05],
          [0, f.y0 + h * 0.17, f.r[0] + (f.t[0] - f.r[0]) * 0.17 - 0.05, f.r[1] * 0.35, 0.05]
        ],
        uf
      ),
      mt.fin
    );
    add(P.fin, Ball(0.12, 8), G(0xffffff), 0, lerp(f.y0, f.y1, 0.98), f.t[0] + f.t[1]);
  }
  P.gearN.add(noseGear(S, wheels, li));
  if (!S.ta) {
    let b = 9;
    for (let q = S.L * 0.6; q <= S.L; q += 0.1) {
      const c = sect(S, q),
        z = S.nz + q,
        a = Math.atan2(c.yc - c.hh, z);
      if (z > 3 && a < b) {
        b = a;
        S.ta = a;
        S.tz = z;
        S.ty = c.yc - c.hh;
      }
    }
  }
  const doors = gearDoors(S, P, mt, l, lo);
  const scar = lo ? null : scarMesh(S);
  if (scar) P.aft.add(scar);
  const inside = lo ? null : wreckInside(S, P, l);
  for (const n of PARTS) bake(P[n]);
  // contact points for the crash solver, plane space
  const w3 = S.wing[3],
    wc = S.wing[S.cut],
    e = S.eng,
    r0 = S.wing[0],
    pts = {
      mid: [
        [0, S.belly[2], S.belly[0] + 1],
        [0, S.belly[2], S.belly[1] - 1],
        [S.hw, S.yc, 0],
        [-S.hw, S.yc, 0],
        [0, S.yc + S.hh, 0]
      ],
      fwd: [
        [0, S.yc - S.drop, S.nz + 0.3],
        [0, S.yc - S.hh, S.nz + S.nl],
        [0, S.yc - S.hh, S.nz + S.b1 - 1],
        [0, S.yc + S.hh, S.nz + S.nl]
      ],
      aft: [
        [0, S.yc - S.hh + 0.25, S.nz + S.b2 + 1],
        [0, sect(S, S.L * 0.86).yc - sect(S, S.L * 0.86).hh, S.nz + S.L * 0.86],
        [0, S.endY - S.endR, S.nz + S.L],
        [0, S.yc + S.hh, S.nz + S.b2 + 2]
      ],
      fin: [
        [0, S.fin.y1, S.fin.t[0] + S.fin.t[1]],
        [0, S.fin.y1, S.fin.t[0]],
        [0, S.fin.y0, S.fin.r[0]],
        [0, S.fin.y0, S.fin.r[0] + S.fin.r[1]]
      ],
      gearN: [
        [0, -S.ext * 0.6, S.nzG],
        [0, S.nhip, S.nzG]
      ]
    };
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R';
    pts['wing' + q] = [
      [sd * (wc[0] - 0.4), wc[1] - 0.2, wc[2]],
      [sd * (wc[0] - 0.4), wc[1] - 0.2, wc[2] + wc[3]],
      [sd * r0[0], r0[1] - 0.3, r0[2] + 1],
      [sd * r0[0], r0[1] - 0.3, r0[2] + r0[3]]
    ];
    pts['tip' + q] = [
      [sd * w3[0], w3[1], w3[2]],
      [sd * w3[0], w3[1], w3[2] + w3[3]],
      [sd * (wc[0] + 0.4), wc[1] - 0.1, wc[2]],
      [sd * (wc[0] + 0.4), wc[1] - 0.1, wc[2] + wc[3]]
    ];
    const ww = S.wing[S.wing.length - 1];
    pts['tip' + q].push([sd * ww[0], ww[1], ww[2] + 0.3]);
    pts['eng' + q] = [
      [sd * e.x, e.y - e.r, e.z + 0.3],
      [sd * e.x, e.y - e.r * 0.8, e.z + e.l],
      [sd * (e.x + e.r), e.y, e.z + e.l * 0.4],
      [sd * (e.x - e.r), e.y, e.z + e.l * 0.4],
      [sd * e.x, e.y + e.r, e.z + e.l * 0.4]
    ];
    pts['tail' + q] = [
      [sd * S.tp.x, S.tp.y1, S.tp.t[0]],
      [sd * S.tp.x, S.tp.y1, S.tp.t[0] + S.tp.t[1]],
      [sd * 0.5, S.tp.y0 - 0.2, S.tp.r[0]],
      [sd * 0.5, S.tp.y0 - 0.2, S.tp.r[0] + S.tp.r[1]]
    ];
    if (S.eng2) {
      const o = S.eng2;
      pts['tip' + q].push([sd * o.x, o.y - o.r, o.z + 0.3], [sd * o.x, o.y - o.r, o.z + o.l * 0.4]);
    }
    const lz = ((S.ax - 1) * S.pitch) / 2,
      wz = S.wz || 0;
    pts['gear' + q] = [
      [sd * S.track, -S.ext, wz - lz],
      [sd * S.track, -S.ext, wz + lz],
      [sd * S.track, S.hip, wz]
    ];
  }
  const com = {};
  for (const n of PARTS) {
    const c = new V3();
    pts[n].forEach(p => c.add(_a.set(...p)));
    com[n] = c.multiplyScalar(1 / pts[n].length);
  }
  com.mid.set(0, S.yc - 0.6, -1);
  return { S, type, li, root, P, inside, torn: inside && mt.fuse.userData.torn, doors, scar, wheels, fans, revs, spoil, flaps, strobes, pts, com };
}

