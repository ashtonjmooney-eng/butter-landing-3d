// ---------- the jets' engines: nacelle with a rolled lip, twisted fan blades, spinner, vanes, exhaust ----------
// Radii are given as parts of S.eng.r, lengths as parts of S.eng.l. The front looks toward -z.
// long = one long duct round everything (A330); otherwise the hot core sticks out at the back (A320, 777)
const ENG = {
  A330: { blades: 26, chord: 0.2, sweep: 0.02, comp: 0, long: 1 },
  B777: { blades: 22, chord: 0.29, sweep: 0.075, comp: 1 },
  A320: { blades: 18, chord: 0.3, sweep: 0.06, comp: 1 },
  A380: { blades: 24, chord: 0.25, sweep: 0.085, comp: 0 }, // Trent 900: hollow titanium, swept
  B747: { blades: 38, chord: 0.16, sweep: 0, comp: 0, snub: 0.66 } // CF6-80C2: many narrow blades that hold each other with a ring of snubs
};
// all fan blades as one mesh. v runs from the leading edge (-0.5) to the trailing edge (0.5)
function fanBlades(R, E, lo, v0, v1, fat) {
  const pos = [],
    idx = [],
    ns = lo ? 3 : 9,
    nc = lo ? 1 : v1 - v0 < 0.3 ? 1 : 5;
  for (let b = 0; b < E.blades; b++) {
    const a = (b / E.blades) * Math.PI * 2;
    for (const side of [1, -1]) {
      const n0 = pos.length / 3;
      for (let i = 0; i <= ns; i++) {
        const u = i / ns,
          r = R * lerp(0.27, 0.788, u),
          be = lerp(0.5, 1.09, Math.pow(u, 0.8)), // the blade lies flatter toward its tip
          c = R * E.chord * lerp(0.78, 1, Math.sin(Math.min(1, u * 1.25) * 1.57)) * (1 - 0.18 * smooth(0.82, 1, u)),
          z0 = R * (E.sweep * (1.5 * u * u - Math.sin(u * 3.14) * 0.7));
        for (let j = 0; j <= nc; j++) {
          const v = lerp(v0, v1, j / nc),
            k = 1 - 4 * v * v,
            th = R * 0.011 * lerp(1.7, 0.7, u) * Math.sqrt(Math.max(0.02, k)) * side * fat,
            cm = c * 0.07 * k + th,
            t = -v * c * Math.sin(be) + cm * Math.cos(be),
            z = v * c * Math.cos(be) + cm * Math.sin(be) + z0,
            q = a + t / r;
          pos.push(Math.sin(q) * r, Math.cos(q) * r, z);
        }
      }
      for (let i = 0; i < ns; i++)
        for (let j = 0; j < nc; j++) {
          const p = n0 + i * (nc + 1) + j,
            w = p + nc + 1;
          side > 0 ? idx.push(p, w, p + 1, p + 1, w, w + 1) : idx.push(p, p + 1, w, p + 1, w + 1, w);
        }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function engine(S, sd, li, fans, revs, lo, e = S.eng) {
  const l = LIV[li],
    E = ENG[S.id] || ENG.A320,
    g = new T.Group(),
    q = new T.Group();
  q.position.set(e.x * sd, e.y, e.z);
  g.add(q);
  q.userData.keep = 1;
  const R = e.r,
    Ln = e.l,
    seg = lo ? 28 : 64,
    cm = paint((sd > 0 && l.eng2) || l.eng),
    rm = paint(l.ring),
    line_ = M(0x2a2f35, { roughness: 0.7 }),
    smoothP = (pts, n) => new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(n).map(p => [p.x, p.y]),
    la = (p, pts, m, n = seg, uv = [6, 1.5]) => {
      const o = Lathe(pts, n),
        u = o.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * uv[0], u.getY(i) * uv[1]);
      return add(p, o.rotateX(Math.PI / 2), m);
    },
    sc = a => a.map(p => [p[0] * R, p[1] * Ln]),
    // rolled lip: throat, highlight, outside. Lengths here in radii
    lip = smoothP([[0.795, 0.34], [0.805, 0.2], [0.835, 0.07], [0.88, 0], [0.928, 0.035], [0.962, 0.12], [0.985, 0.24]].map(p => [p[0] * R, p[1] * R]), lo ? 8 : 26),
    cowl = smoothP([[0.985 * R, 0.24 * R], ...sc(E.long ? [[1.012, 0.15], [1.025, 0.28], [1.012, 0.42], [0.988, 0.52]] : [[1.014, 0.15], [1.024, 0.27], [1.014, 0.4], [0.985, 0.52]])], lo ? 7 : 22),
    back = E.long
      ? [[0.988, 0.522], [0.955, 0.64], [0.895, 0.78], [0.815, 0.91], [0.752, 0.985], [0.742, 0.985], [0.78, 0.9], [0.85, 0.76], [0.9, 0.62], [0.925, 0.53]]
      : [[0.985, 0.522], [0.962, 0.6], [0.918, 0.7], [0.862, 0.79], [0.832, 0.835], [0.82, 0.835], [0.845, 0.78], [0.885, 0.69], [0.91, 0.6], [0.92, 0.53]],
    rAt = z => {
      const p = [...cowl, ...sc(back.slice(0, 5))];
      for (let i = 1; i < p.length; i++) if (p[i][1] >= z) return lerp(p[i - 1][0], p[i][0], clamp((z - p[i - 1][1]) / Math.max(1e-6, p[i][1] - p[i - 1][1])));
      return p[p.length - 1][0];
    },
    // a joint between two panels, all the way round
    joint = (p, z, w = 0.016) => lo || add(p, new T.CylinderGeometry(rAt(z + w) + 0.004, rAt(z) + 0.004, w, seg, 1, true).rotateX(-Math.PI / 2), line_, 0, 0, z + w / 2);
  la(q, lip, lipM);
  la(q, cowl, cm, seg, [6, 2]);
  joint(q, 0.245 * R);
  joint(q, Ln * 0.33);
  // inside of the inlet: sound lining with its joints, up to the fan and behind it
  const zf = Ln * 0.2;
  la(q, [[R * 0.8, Ln * 0.36], [R * 0.8, zf + 0.1], [R * 0.797, zf - 0.12], [R * 0.795, R * 0.34]], M(0x8f979f, { metalness: 0.55, roughness: 0.42 }));
  if (!lo) for (const z of [R * 0.36, zf - R * 0.17]) add(q, new T.CylinderGeometry(R * 0.7945, R * 0.7945, 0.02, seg, 1, true), Object.assign(line_.clone(), { side: T.BackSide, userData: {} }), 0, 0, z, Math.PI / 2);
  // the sleeve that slides back for reverse thrust
  const rv = new T.Group();
  rv.userData.keep = 1;
  q.add(rv);
  la(rv, smoothP(sc(back.slice(0, 5)), lo ? 6 : 18), cm, seg, [6, 2]);
  la(rv, sc(back.slice(4)), M(0x5d646b, { metalness: 0.55, roughness: 0.42 }));
  const z0 = Ln * (E.long ? 0.8 : 0.68),
    z1 = z0 + Ln * 0.045;
  la(rv, [z0, (z0 + z1) / 2, z1].map(z => [rAt(z) + 0.008, z]), rm);
  joint(rv, Ln * 0.527, 0.022);
  joint(rv, Ln * (E.long ? 0.93 : 0.8));
  bake(rv);
  if (e === S.eng || S.revOut) revs.push([rv, Ln * 0.13]);
  // the grids that show when the sleeve is open
  la(q, sc([[0.95, 0.5], [0.93, 0.6], [0.9, 0.7]]), dark);
  if (!lo) for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    beam(q, [Math.cos(a) * R * 0.955, Math.sin(a) * R * 0.955, Ln * 0.52], [Math.cos(a) * R * 0.91, Math.sin(a) * R * 0.91, Ln * 0.69], 0.05, metal, 0.03);
  }
  // hot end
  if (E.long) {
    la(q, sc([[0.62, 0.6], [0.6, 0.78], [0.52, 0.9], [0.5, 0.9], [0.52, 0.78]]), darkMetal, 36);
    la(q, smoothP(sc([[0.33, 0.8], [0.3, 0.93], [0.2, 1.05], [0.07, 1.12], [0, 1.125]]), 12), darkMetal, 28);
    // folds of the mixer, where hot and cold air meet
    const o = Lathe(sc([[0.6, 0.76], [0.6, 0.8], [0.59, 0.84], [0.58, 0.88], [0.57, 0.915]]), lo ? 24 : 120),
      a = o.attributes.position;
    for (let i = 0; i < a.count && !lo; i++) {
      const x = a.getX(i),
        z = a.getZ(i),
        k = 1 + 0.13 * smooth(0.77, 0.9, a.getY(i) / Ln) * (Math.cos(Math.atan2(x, z) * 12) - 0.3);
      a.setX(i, x * k);
      a.setZ(i, z * k);
    }
    o.computeVertexNormals();
    add(q, o.rotateX(Math.PI / 2), Object.assign(metal.clone(), { side: T.DoubleSide }));
  } else {
    // core: how far the hot end sticks out behind the cowl, 1 = like the A320
    const cz = z => (z > 0.835 ? 0.835 + (z - 0.835) * (e.core || 1) : z),
      hot = a => sc(a.map(p => [p[0], cz(p[1])]));
    la(q, smoothP(hot([[0.7, 0.5], [0.69, 0.62], [0.665, 0.74], [0.6, 0.86], [0.5, 0.98], [0.425, 1.08]]), 20), metal, 44, [4, 1]);
    la(q, hot([[0.425, 1.08], [0.413, 1.08], [0.42, 1.0], [0.43, 0.9]]), darkMetal, 44);
    la(q, smoothP(hot([[0.3, 0.92], [0.29, 1.02], [0.235, 1.14], [0.13, 1.26], [0.03, 1.32], [0, 1.322]]), 14), darkMetal, 28);
    for (const k of lo ? [] : e.core ? [0.8] : [0.8, 0.93]) la(q, [[R * lerp(0.632, 0.546, (k - 0.8) / 0.13) + 0.004, Ln * k], [R * lerp(0.63, 0.544, (k - 0.8) / 0.13) + 0.004, Ln * k + 0.02]], line_, 44);
  }
  add(q, Cyl(R * 0.8, R * 0.8, 0.05, 32), dark, 0, 0, Ln * 0.36, Math.PI / 2);
  add(q, Cyl(R * 0.88, R * 0.88, 0.04, 32), dark, 0, 0, Ln * 0.6, Math.PI / 2);
  // still vanes behind the fan
  if (!lo) for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2,
      o = add(q, Box(0.02, R * 0.46, R * 0.2), M(0x4a5057, { metalness: 0.55, roughness: 0.42 }), Math.sin(a) * R * 0.57, Math.cos(a) * R * 0.57, zf + R * 0.34);
    o.rotation.set(0, -0.3, -a, 'ZYX');
  }
  // fins on the shoulders, latches underneath
  for (const s of S.id == 'A320' ? [-sd] : [-1, 1]) {
    const f = new T.Shape();
    f.moveTo(0, 0);
    f.lineTo(Ln * 0.17, R * 0.2);
    f.lineTo(Ln * 0.2, R * 0.2);
    f.lineTo(Ln * 0.21, 0);
    const o = add(q, new T.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015).rotateY(-Math.PI / 2), cm, s * R * 0.7, R * 0.735, Ln * 0.12);
    o.rotation.z = -s * 0.77;
  }
  if (!lo) for (let i = 0; i < 5; i++) add(q, Box(0.07, 0.02, 0.17), metal, 0, -rAt(Ln * (0.12 + i * 0.075)) - 0.004, Ln * (0.12 + i * 0.075));
  // fan and spinner
  const fan = new T.Group();
  fan.position.z = zf;
  q.add(fan);
  fan.userData.keep = 1;
  add(fan, fanBlades(R, E, lo, -0.5, 0.5, 1), E.comp ? M(0x2b2f34, { metalness: 0.35, roughness: 0.36 }) : M(0x747b83, { metalness: 0.85, roughness: 0.3 }));
  if (E.comp && !lo) add(fan, fanBlades(R, E, lo, -0.508, -0.4, 1.22), M(0xb4bac0, { metalness: 0.9, roughness: 0.24 }));
  if (E.snub && !lo) add(fan, new T.TorusGeometry(R * 0.788 * E.snub, R * 0.011, 6, 76), M(0x747b83, { metalness: 0.85, roughness: 0.3 }), 0, 0, -R * 0.01);
  const hub = [[0, -0.34], [0.045, -0.325], [0.1, -0.275], [0.165, -0.18], [0.225, -0.07], [0.262, 0.03], [0.28, 0.14]],
    hz = r => {
      for (let i = 1; i < hub.length; i++) if (hub[i][0] >= r) return lerp(hub[i - 1][1], hub[i][1], (r - hub[i - 1][0]) / (hub[i][0] - hub[i - 1][0]));
      return 0.14;
    };
  la(fan, hub.map(p => [p[0] * R + 0.0001, p[1] * R]), M(0x1c1f23, { metalness: 0.35, roughness: 0.36 }), lo ? 14 : 36);
  {
    // the white curl that shows ground crew that the fan turns
    const p = [],
      ix = [],
      n = lo ? 8 : 34;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        r = lerp(0.03, 0.2, t),
        w = 0.021 * Math.sqrt(Math.sin(Math.min(1, t * 1.02 + 0.02) * 3.1));
      for (const k of [-1, 1]) {
        const rr = Math.max(0.004, r + k * w),
          a = t * 4.6;
        p.push(Math.cos(a) * rr * R, Math.sin(a) * rr * R, (hz(rr) - 0.006) * R);
      }
      if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    }
    const c = new T.BufferGeometry();
    c.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    c.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    c.setIndex([...ix, ...ix.slice().reverse()]);
    c.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 == 2 ? -1 : 0)), 3));
    add(fan, c, M(0xf2f3f3, { roughness: 0.5 }));
  }
  bake(fan);
  fans.push(fan);
  bake(q);
  return g;
}
