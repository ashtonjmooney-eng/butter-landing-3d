// ---------- F-14: cockpit seen from outside, wings with slats, flaps and spoilers, nozzles, landing gear, launch bar, tail hook, stores ----------
function catCockpit(P, C, l, { gry, blk, ckp, piv }) {
  const p = P.fwd,
    lin = (s0, s1, y1, m, k = 0.035) => {
      // inner wall from the sill down to the floor
      const rows = [];
      for (let i = 0; i <= 16; i++) {
        const s = lerp(s0, s1, i / 16),
          a0 = tcSill(s),
          r = [];
        for (const sd of [-1, 1]) {
          const e = [];
          for (let j = 0; j <= 7; j++) {
            const q = tcBody(s, sd * lerp(a0, 1.72, j / 7), -k);
            e.push([q[0], Math.max(y1, q[1]), q[2]]);
          }
          e.push([0, y1, TCN + s]);
          r.push(...(sd < 0 ? e : e.reverse()));
        }
        rows.push(r);
      }
      tcMesh(p, tcSkin(rows, () => [0.5, 0.5], x => [-x, 0.4], { crease: 0.5 }), m);
    };
  lin(3.85, 7.95, 1.62, ckp);
  const cam_ = M(0x272b2e, { roughness: 0.85 }),
    olive = M(0x4a4f38, { roughness: 0.9 }),
    skin = M(0xa87a5c, { roughness: 0.7 }),
    hel = M(0xd9dad6, { roughness: 0.35 }),
    vis = M(0x101318, { roughness: 0.08, metalness: 0.5 }),
    strap = M(0x20231f, { roughness: 0.9 }),
    yel = M(0xe8b61e, { roughness: 0.6 }),
    crew = piv(p, 0, 0, 0);
  C.crew = crew;
  // coaming over the front panel, windscreen heater line, sight glass
  add(p, Box(0.78, 0.05, 0.62), cam_, 0, 2.54, TCN + 4.42, 0.1);
  add(p, Box(0.7, 0.42, 0.05), blk, 0, 2.33, TCN + 4.76, -0.18);
  add(p, Box(0.3, 0.16, 0.42), cam_, 0, 2.63, TCN + 4.5);
  const hud = add(p, Box(0.2, 0.24, 0.006), new T.MeshPhysicalMaterial({ color: 0x9fd8b0, transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, depthWrite: false }), 0, 2.79, TCN + 4.55, -0.6);
  hud.userData.keep = 1;
  hud.castShadow = false;
  add(p, Box(0.7, 0.5, 0.05), blk, 0, 2.36, TCN + 6.3, -0.15);
  add(p, Box(0.74, 0.05, 0.4), cam_, 0, 2.63, TCN + 6.2, 0.05);
  for (const s of [-1, 1])
    for (const [a, b] of [[4.9, 6.1], [6.35, 7.6]]) {
      add(p, Box(0.17, 0.3, b - a), blk, s * 0.5, 2.05, TCN + (a + b) / 2);
      for (let i = 0; i < 7; i++) add(p, Cyl(0.014, 0.014, 0.03, 8), i % 3 ? cam_ : yel, s * (0.46 + 0.05 * (i % 2)), 2.215, TCN + a + 0.12 + i * 0.15);
    }
  add(p, Box(1.0, 0.72, 0.06), ckp, 0, 2.2, TCN + 7.95);
  // two seats and two people
  for (const [z, k] of [[5.42, 0], [7.02, -0.07]]) {
    const Z = TCN + z,
      y = 1.83 + k,
      Y = y + 0.1;
    add(p, Box(0.46, 0.18, 0.46), olive, 0, y + 0.12, Z - 0.08);
    add(p, Box(0.44, 0.82, 0.13), olive, 0, y + 0.58, Z + 0.23, 0.2);
    add(p, Box(0.4, 0.26, 0.2), blk, 0, y + 1.17, Z + 0.38, 0.12);
    for (const s of [-1, 1]) {
      add(p, Box(0.05, 1.15, 0.2), cam_, s * 0.235, y + 0.72, Z + 0.36, 0.16);
      const lp = add(p, new T.TorusGeometry(0.045, 0.009, 6, 16), yel, s * 0.075, y + 1.285, Z + 0.3, 1.05);
      lp.scale.y = 1.25;
    }
    add(crew, Box(0.4, 0.46, 0.24), olive, 0, Y + 0.52, Z + 0.06, 0.16);
    add(crew, Box(0.34, 0.3, 0.1), strap, 0, Y + 0.5, Z - 0.07, 0.16);
    for (const s of [-1, 1]) {
      rod(crew, [s * 0.21, Y + 0.66, Z + 0.05], [s * 0.3, Y + 0.38, Z - 0.1], 0.055, olive, 10);
      rod(crew, [s * 0.3, Y + 0.38, Z - 0.1], [s * 0.2, Y + 0.42, Z - 0.42], 0.046, olive, 10);
      add(crew, Ball(0.052, 10), blk, s * 0.19, Y + 0.43, Z - 0.46);
      rod(crew, [s * 0.1, Y + 0.22, Z - 0.05], [s * 0.13, Y + 0.36, Z - 0.5], 0.08, olive, 10);
    }
    rod(crew, [0, Y + 0.72, Z + 0.06], [0, Y + 0.86, Z + 0.04], 0.06, skin, 10);
    const h = add(crew, Ball(0.148, 24), hel, 0, Y + 0.98, Z + 0.05);
    h.scale.set(0.93, 1.02, 1.08);
    add(crew, new T.SphereGeometry(0.153, 22, 10, Math.PI * 1.12, Math.PI * 0.76, 1.12, 0.72), vis, 0, Y + 0.98, Z + 0.035).scale.set(0.95, 1.02, 1.08);
    add(crew, Cyl(0.05, 0.062, 0.1, 12), blk, 0, Y + 0.89, Z - 0.12, 1.9);
    rod(crew, [0, Y + 0.86, Z - 0.14], [0.09, Y + 0.6, Z - 0.1], 0.02, blk, 8);
    for (const s of [-1, 1]) add(crew, Ball(0.045, 10), strap, s * 0.138, Y + 0.95, Z + 0.06).scale.set(0.5, 1.2, 1.1);
    // squadron band over the helmet
    add(crew, new T.TorusGeometry(0.1485, 0.011, 6, 24, Math.PI * 0.86).rotateY(Math.PI / 2), M(new T.Color(l.tr || '#c9a227').getHex(), { roughness: 0.5 }), 0, Y + 0.98, Z + 0.05, -0.5).scale.set(2.2, 1.02, 1.08);
  }
  bake(crew);
  // glass and frames. Bows stand where the real ones do: windscreen, between the seats, behind the back seat
  const cl = new T.MeshPhysicalMaterial({ color: 0x8ea2ad, transparent: true, opacity: 0.2, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.7, side: T.FrontSide, depthWrite: false }),
    can = piv(p, 0, 2.86, TCN + 7.95), // the big canopy turns up about its back end
    ws = piv(p, 0, 0, 0),
    sh = (s0, s1, b0, b1, off, m, G, n = 10, k = 14) => {
      const rows = [];
      for (let i = 0; i <= n; i++) {
        const s = lerp(s0, s1, i / n),
          r = [];
        for (let j = 0; j <= k; j++) {
          const q = tcGlass(typeof s0 == 'function' ? 0 : s, lerp(b0, b1, j / k), off);
          r.push(G === can ? [q[0], q[1] - 2.86, q[2] - TCN - 7.95] : q);
        }
        rows.push(r);
      }
      const o = tcMesh(G, tcSkin(rows, () => [0.5, 0.5], (x, y) => [x, y - (G === can ? -0.5 : 2.3)], { crease: 0.2 }), m);
      return o;
    },
    PI2 = Math.PI / 2,
    gl = [];
  C.can = can;
  gl.push(sh(3.55, 4.62, -PI2, PI2, 0, cl, ws, 10, 30), sh(4.66, 7.72, -PI2, PI2, 0, cl, can, 22, 30));
  for (const o of gl) {
    o.userData.keep = 1;
    o.castShadow = false;
    o.renderOrder = 21;
  }
  C.glass = gl;
  // windscreen: flat middle pane between two posts, arch behind it
  for (const s of [-1, 1]) {
    const rows = [];
    for (let i = 0; i <= 10; i++) {
      const q = lerp(3.66, 4.62, i / 10),
        b = s * lerp(0.62, 0.36, i / 10);
      rows.push([tcGlass(q, b - 0.05, 0.008), tcGlass(q, b + 0.05, 0.008)]);
    }
    tcMesh(ws, tcSkin(rows, () => [0.5, 0.5], (x, y) => [x, y - 2.3]), gry);
  }
  sh(4.56, 4.665, -PI2, PI2, 0.012, gry, ws, 2, 30);
  sh(4.66, 4.76, -PI2, PI2, 0.014, gry, can, 2, 30);
  sh(6.12, 6.22, -PI2, PI2, 0.012, gry, can, 2, 30);
  sh(7.66, 8.29, -PI2, PI2, 0.006, gry, can, 6, 30);
  for (const s of [-1, 1]) {
    sh(4.62, 7.75, s * (PI2 - 0.13), s * PI2, 0.012, gry, can, 24, 3);
    sh(3.54, 4.64, s * (PI2 - 0.13), s * PI2, 0.01, gry, ws, 10, 3);
    // mirrors on the front arch
    const q = tcGlass(4.74, s * 0.8, -0.05);
    add(can, Box(0.13, 0.06, 0.02), blk, q[0], q[1] - 2.86, q[2] - TCN - 7.95);
  }
  const q = tcGlass(4.74, 0, -0.05);
  add(can, Box(0.15, 0.05, 0.02), blk, 0, q[1] - 2.86, q[2] - TCN - 7.95);
  bake(can);
  bake(ws);
}
// ---- wing: everything outside the pivot turns together
function catWing(P, C, sd, lo, mt, { gry, piv, blk }) {
  const S = TS,
    X = sd < 0 ? 'L' : 'R',
    [px, pz] = S.pv,
    W = S.wing,
    row = x => {
      const w = secAt(W, x);
      return [x, w[2], w[3], w[4], 2.36];
    },
    at = (q, h, z) => [sd * (q - px), h, z - pz],
    uq = q => 0.01 + ((q - 1.9) / 7.9) * 0.98,
    n = lo ? 7 : 14,
    gW = piv(P['wing' + X], sd * px, 0, pz),
    gT = piv(P['tip' + X], sd * px, 0, pz),
    F = (g, a, b, c0, c1, o = {}) => {
      const r = [a, (a + b) / 2, b].map(row);
      return tcMesh(g, tcFoil(r, c0, c1, at, uq, { n, ...o }), mt.wing);
    },
    H = (q, c, dy = 0) => {
      const r = row(q);
      return new V3(...at(q, 2.36 + dy + 0.012 * 4 * c * (1 - c) * r[2], r[1] + r[2] * c));
    };
  C.sw.push({ g: gW, sd }, { g: gT, sd });
  F(gW, 2.0, 3.42, 0, 1);
  F(gW, 3.42, 6.3, 0.11, 0.735);
  F(gT, 6.3, 9.05, 0.11, 0.735);
  tcMesh(gT, tcFoil([9.05, 9.2, 9.45, 9.62].map(row), 0, 1, at, uq, { n }), mt.wing);
  // moving parts: a group on the hinge line, the piece hangs in it
  const hang = (g, a, b, c0, c1, ch, list, k, o) => {
    const A = H(a, ch, k == 'sp' ? 0.03 : 0),
      B = H(b, ch, k == 'sp' ? 0.03 : 0),
      q = piv(g, A.x, A.y, A.z),
      m = new T.Mesh(
        tcFoil([a, b].map(row), c0, c1, (Q, h, z) => {
          const p = at(Q, h, z);
          return [p[0] - A.x, p[1] - A.y, p[2] - A.z];
        }, uq, { n: lo ? 4 : 8, ...o }),
        mt.wing
      );
    m.castShadow = m.receiveShadow = true;
    m.userData.keep = 1;
    q.add(m);
    const e = { g: q, ax: B.clone().sub(A).multiplyScalar(sd).normalize(), o: A.clone(), ch: row((a + b) / 2)[2], sd };
    list.push(e);
    return e;
  };
  for (const [g, a, b] of [[gW, 3.45, 6.28], [gT, 6.33, 9.03]]) {
    hang(g, a, b, 0, 0.145, 0.13, C.slat);
    hang(g, a, b, 0.725, 1, 0.735, C.flap);
    // dark recess behind the slat and in front of the flap
    for (const [c, d] of [[0.112, 0.004], [0.733, -0.004]]) {
      const A = H(a + 0.02, c),
        B = H(b - 0.02, c),
        r = row((a + b) / 2),
        t = naca(c) * r[3] * r[2] * 1.7;
      beam(g, [A.x, A.y, A.z - d], [B.x, B.y, B.z - d], 0.012, blk, t);
    }
  }
  // spoilers: thin plates on the upper skin
  for (const [g, a, b] of [[gW, 3.75, 4.95], [gW, 5.02, 6.2], [gT, 6.45, 7.6], [gT, 7.67, 8.8]]) {
    const cA = 0.6,
      up = (q, c, e) => {
        const r = row(q);
        return [sd * (q - px), 2.36 + naca(c) * r[3] * r[2] + 0.048 * c * (1 - c) * r[2] + e, r[1] + r[2] * c - pz];
      },
      o0 = up(a, cA, 0.004),
      o1 = up(b, cA, 0.004),
      q = piv(g, ...o0),
      rows = e => [0, 0.5, 1].map(k => [0, 0.33, 0.66, 1].map(t => up(lerp(a, b, k), lerp(cA, 0.725, t), e).map((v, i) => v - o0[i])));
    tcMesh(q, tcSkin(rows(0.007), (p, i, j) => [uq(lerp(a, b, i / 2)), 0.504 + 0.492 * lerp(cA, 0.725, j / 3)], tcUp), mt.wing, 1);
    tcMesh(q, tcSkin(rows(0.0), () => [0.5, 0.5], tcDn), blk, 1);
    C.spo.push({ g: q, ax: new V3(o1[0] - o0[0], o1[1] - o0[1], o1[2] - o0[2]).multiplyScalar(sd).normalize(), sd });
    const f0 = up(a + 0.03, 0.61, -0.004),
      f1 = up(b - 0.03, 0.61, -0.004),
      g0 = up(a + 0.03, 0.72, -0.004),
      g1 = up(b - 0.03, 0.72, -0.004),
      w = tcMesh(g, tcSkin([[f0, f1], [g0, g1]].map(r => r.map(v => [v[0], v[1] + 0.006, v[2]])), () => [0.5, 0.5], tcUp), blk, 1);
    w.visible = false;
    C.spo[C.spo.length - 1].w = w;
  }
  // position light and formation strip on the tip
  const r = row(9.4);
  add(gT, Ball(0.05, 10), G(sd < 0 ? 0xff2020 : 0x20ff50), sd * (9.42 - px), 2.37, r[1] + 0.12 - pz).scale.set(0.8, 0.7, 2.2);
  add(gT, Box(0.012, 0.05, 0.42), G(0x8aa83c), sd * (9.63 - px), 2.37, r[1] + 0.75 - pz);
  bake(gW);
  bake(gT);
}
// ---- nozzle: 18 plates that overlap. One mesh with a closed and an open shape, blended by the state
const catNozTex = {};
function catNozzle(g, sd, lo, { ti, burnt, soot }) {
  const nP = 18,
    col = nP * (lo ? 2 : 6),
    L = 1.12;
  const shape = open => {
    const p = [],
      R1_ = lerp(0.37, 0.535, open),
      rows = [];
    const ro = k => lerp(0.592, R1_, Math.pow(k, 1.25)) + 0.02 * Math.sin(k * Math.PI) * (1 - open);
    for (let i = 0; i <= 7; i++) rows.push([ro(i / 7), (i / 7) * L * lerp(1, 0.94, open), 1]);
    rows.push([ro(1) - 0.02, L * lerp(1, 0.94, open) + 0.004, 0]);
    // inside: throat, then the pipe
    const th = lerp(0.3, 0.47, open);
    rows.push([ro(1) - 0.045, L * 0.93, 0], [lerp(th, ro(1), 0.3), L * 0.6, 0], [th, L * 0.3, 0], [0.5, -0.1, 0], [0.52, -1.0, 0]);
    for (const [r, z, k] of rows)
      for (let j = 0; j <= col; j++) {
        const a = (j / col) * 2 * Math.PI,
          c = (j % (col / nP)) / (col / nP),
          q = r + (k ? 0.012 * (c < 0.5 ? 1 : 0) * smooth(0, 0.3, z / L) : 0);
        p.push(Math.sin(a) * q, Math.cos(a) * q, z);
      }
    return { p, n: rows.length };
  };
  const A = shape(0),
    B = shape(1),
    id = [],
    u = [];
  for (let i = 0; i < A.n; i++) for (let j = 0; j <= col; j++) u.push(j / col, i < 8 ? 0.5 + (i / 7) * 0.5 : lerp(0.5, 0, (i - 7) / (A.n - 8)));
  for (let i = 0; i < A.n - 1; i++)
    for (let j = 0; j < col; j++) {
      const a = i * (col + 1) + j,
        b = a + col + 1;
      id.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const mk = p => {
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      q.setIndex(id);
      return tcWeld(q, 0.85);
    },
    gA = mk(A.p),
    gB = mk(B.p);
  // turn it the right way round: the outer skin must face away from the axis
  {
    const i = 3 * (col + 1) + 1;
    if (gA.attributes.normal.getX(i) * gA.attributes.position.getX(i) + gA.attributes.normal.getY(i) * gA.attributes.position.getY(i) < 0) {
      for (const q of [gA, gB]) {
        const x = q.index.array;
        for (let k = 0; k < x.length; k += 3) {
          const t = x[k + 1];
          x[k + 1] = x[k + 2];
          x[k + 2] = t;
        }
        tcWeld(q, 0.85);
      }
    }
  }
  gA.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  gA.morphAttributes.position = [gB.attributes.position];
  gA.morphAttributes.normal = [gB.attributes.normal];
  const key = lo ? 'l' : 'h',
    m =
      catNozTex[key] ||
      (catNozTex[key] = new T.MeshStandardMaterial({
        metalness: 0.82,
        roughness: 0.42,
        map: tex(1024, 512, (x, w, h) => {
          // lower half of the picture: inside. Upper half: outside, metal coloured by heat
          const g1 = x.createLinearGradient(0, 0, 0, h / 2);
          for (const [k, c] of [[0, '#4e453e'], [0.25, '#7a6a5c'], [0.55, '#9a9088'], [0.8, '#8d8a88'], [1, '#6f6e6d']]) g1.addColorStop(k, c);
          x.fillStyle = g1;
          x.fillRect(0, 0, w, h / 2);
          const g2 = x.createLinearGradient(0, h / 2, 0, h);
          g2.addColorStop(0, '#5a4d43');
          g2.addColorStop(0.35, '#2b2522');
          g2.addColorStop(1, '#171412');
          x.fillStyle = g2;
          x.fillRect(0, h / 2, w, h / 2);
          const r = rng(9);
          for (let i = 0; i < nP * 2; i++) {
            const a = (i / nP / 2) * w;
            x.fillStyle = ['#5c6f9a', '#8a5a3a', '#c0a070', '#3a3634'][(r() * 4) | 0] + '30';
            x.fillRect(a, 0, w / nP / 2, h / 2);
            x.fillStyle = '#1a1512b0';
            x.fillRect(a, 0, 2.5, h / 2);
            x.fillStyle = '#ffffff20';
            x.fillRect(a + 3, 0, 2, h / 2);
          }
          for (let i = 0; i < 500; i++) {
            x.fillStyle = r() < 0.6 ? '#00000022' : '#ffffff14';
            x.fillRect(r() * w, r() * h, 2 + r() * 3, 10 + r() * 70);
          }
        }),
        side: T.DoubleSide
      }));
  const o = new T.Mesh(gA, m);
  o.castShadow = o.receiveShadow = true;
  o.userData.keep = 1;
  o.updateMorphTargets();
  g.add(o);
  add(g, Lathe([[0.585, -0.1], [0.605, -0.08], [0.61, 0.06], [0.592, 0.09]], 40).rotateX(Math.PI / 2), dbl(burnt));
  if (!lo) boltRing(g, 0.607, 0.0, 30, 0.011);
  // the burner far inside: rings that glow, and the hot walls
  const gm = new T.MeshBasicMaterial({ color: 0 }),
    gd = add(g, new T.CircleGeometry(0.5, 32), gm, 0, 0, -0.75),
    hw = new T.MeshBasicMaterial({ color: 0, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
    hp = new T.Mesh(coneG(0.49, 0.44, 1.55, 1), hw);
  hp.position.z = -0.7;
  for (const q of [gd, hp]) {
    q.castShadow = q.receiveShadow = false;
    q.userData.keep = 1;
  }
  g.add(hp);
  const rm = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide });
  if (!lo)
    for (const q of [0.14, 0.27, 0.4]) {
      const k = add(g, new T.RingGeometry(q - 0.017, q + 0.017, 32), rm, 0, 0, -0.7);
      k.castShadow = k.receiveShadow = false;
      k.userData.keep = 1;
    }
  let f1 = null,
    f2 = null;
  if (!lo) {
    f1 = new T.Mesh(coneG(0.47, 0.24, 7.4, 1.5), flameM(0));
    f2 = new T.Mesh(coneG(0.38, 0.05, 5.0, 1.1), flameM(1));
    for (const f of [f1, f2]) {
      f.position.z = 0.3;
      f.frustumCulled = false;
      f.userData.keep = 1;
      f.renderOrder = 24;
      f.material.uniforms.sd.value = sd * 1.7;
      g.add(f);
    }
  }
  return { i: sd < 0 ? 0 : 1, o, gm, rm, hw, hp, f1, f2, g };
}
// a wheel leg part that is stretched between two points
const catLink = (p, r0, r1, m0, m1) => {
  const g = new T.Group();
  g.userData.keep = 1;
  const a = add(g, Cyl(r0, r0, 1, 14).translate(0, 0.5, 0), m0),
    b = add(g, Cyl(r1, r1, 1, 12).translate(0, 0.5, 0), m1);
  a.userData.keep = b.userData.keep = 1;
  p.add(g);
  // A: fixed end, B: end on the leg, l: length of the cylinder
  g.userData.fit = (A, B, l) => {
    _a.copy(B).sub(A);
    const d = Math.max(0.05, _a.length());
    g.position.copy(A);
    g.quaternion.setFromUnitVectors(_b.set(0, 1, 0), _a.divideScalar(d));
    a.scale.y = Math.min(l, d * 0.96);
    b.scale.y = d;
  };
  return g;
};
// inside of a wheel well: white paint, frames, pipes, cable looms, and shade toward the edges
let catBayM;
const catBay = () =>
  catBayM ||
  (catBayM = new T.MeshStandardMaterial({
    roughness: 0.8,
    map: tex(1024, 256, (x, w, h) => {
      const r = rng(4);
      x.fillStyle = '#8f9290';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 11; i++) {
        const a = (i + 0.5) * (w / 11);
        x.fillStyle = '#2b2d2e';
        x.fillRect(a - 26, 0, 44, h);
        x.fillStyle = '#b4b7b4';
        x.fillRect(a + 18, 0, 9, h);
        x.fillStyle = '#5d605f';
        x.fillRect(a + 27, 0, 5, h);
        for (let k = 0; k < 5; k++) {
          x.fillStyle = '#4c4f4f';
          x.beginPath();
          x.arc(a + 42, 28 + k * 50, 7, 0, 7);
          x.fill();
        }
      }
      for (const [y, t, c] of [[34, 7, '#d8dad6'], [52, 5, '#a8652e'], [66, 4, '#2a2c30'], [150, 9, '#c9ccc8'], [172, 5, '#3d6a4a'], [206, 6, '#2a2c30'], [218, 4, '#d8dad6']]) {
        x.fillStyle = '#00000070';
        x.fillRect(0, y + 3, w, t + 3);
        x.fillStyle = c;
        x.fillRect(0, y, w, t);
        x.fillStyle = '#ffffff40';
        x.fillRect(0, y + 1, w, 1.5);
      }
      for (let i = 0; i < 9; i++) {
        const a = r() * w,
          b = 80 + r() * 60;
        x.fillStyle = '#1b1d1f';
        x.fillRect(a, b + 4, 46, 30);
        x.fillStyle = ['#6f7372', '#c2c4c0', '#585c5c'][i % 3];
        x.fillRect(a, b, 44, 28);
      }
      for (const [a, b, c, d] of [[0, 0, 0, 70], [0, h, 0, h - 70], [0, 0, 120, 0], [w, 0, w - 120, 0]]) {
        const g = x.createLinearGradient(a, b, c, d);
        g.addColorStop(0, 'rgba(0,0,0,.92)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      }
      x.fillStyle = 'rgba(0,0,0,.35)';
      x.fillRect(0, 0, w, h);
    })
  }));
// a door cut out of a curved skin: skin(s, a, off) gives points, it turns about the edge a = a0
function catDoor(p, piv, skin, s0, s1, a0, a1, mat, uvf, rot, list, inner) {
  const A = skin(s0, a0, 0),
    B = skin(s1, a0, 0),
    g = piv(p, ...A),
    rows = off => {
      const r = [];
      for (let i = 0; i <= 8; i++) {
        const c = [];
        for (let j = 0; j <= 6; j++) {
          const q = skin(lerp(s0, s1, i / 8), lerp(a0, a1, j / 6), off);
          c.push([q[0] - A[0], q[1] - A[1], q[2] - A[2]]);
        }
        r.push(c);
      }
      return r;
    },
    c = skin((s0 + s1) / 2, (a0 + a1) / 2, 0),
    e = skin((s0 + s1) / 2, (a0 + a1) / 2, 0.1),
    n = [e[0] - c[0], e[1] - c[1]];
  tcMesh(g, tcSkin(rows(0.012), (q, i, j) => uvf(lerp(s0, s1, i / 8), lerp(a0, a1, j / 6)), () => n), mat, 1);
  tcMesh(g, tcSkin(rows(-0.012), () => [0.5, 0.5], () => [-n[0], -n[1]]), inner, 1);
  const bay = [];
  for (let i = 0; i <= 8; i++) {
    const r = [];
    for (let j = 0; j <= 6; j++) r.push(skin(lerp(s0 + 0.02, s1 - 0.02, i / 8), lerp(a0, a1, 0.02 + 0.96 * (j / 6)), 0.006));
    bay.push(r);
  }
  const w = tcMesh(p, tcSkin(bay, (q, i, j) => [i / 8, j / 6], () => n), catBay(), 1);
  w.visible = false;
  list.push({ g, w, ax: new V3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), rot });
}
// skin of an engine body as s, a (0 top, pi/2 outside, pi bottom)
const catNac = sd => (s, a, off) => {
  const [o, i, t, b, e] = tcAt(TCE, s),
    k = 2 / e;
  return [sd * ((o + i) / 2 + spw(Math.sin(a), k) * ((o - i) / 2 + off)), (t + b) / 2 + spw(Math.cos(a), k) * ((t - b) / 2 + off), TCN + s];
};
function catMainGear(P, C, sd, wheels, lo, { gry, whi, piv, mt }) {
  const S = TS,
    X = sd < 0 ? 'L' : 'R',
    p = P['gear' + X],
    px = sd * 2.16,
    py = 1.92,
    g = piv(p, px, py, 0),
    at = (x, y, z) => [sd * (x - 2.16), y - py, z];
  // cylinder, forged ends, hoses
  add(g, Lathe([[0.075, 0], [0.098, 0.004], [0.108, 0.02], [0.108, 0.09], [0.092, 0.11], [0.09, 0.5], [0.105, 0.55], [0.105, 0.66], [0.09, 0.7], [0.1, 0.92], [0.12, 1.0], [0.12, 1.05]], lo ? 12 : 24), whi, 0, -1.02, 0);
  add(g, Cyl(0.085, 0.085, 0.24, 20), whi, -sd * 0.06, 0, 0, 0, 0, Math.PI / 2);
  add(g, Cyl(0.055, 0.055, 0.4, 14), metal, -sd * 0.12, 0, 0, 0, 0, Math.PI / 2);
  rod(g, at(2.16, 1.36, -0.06), at(2.16, 1.36, -0.2), 0.04, metal, 12);
  if (!lo) {
    for (const o of [-0.05, 0, 0.05]) rod(g, at(2.16 + o, 1.86, 0.1), at(2.16 + o, 0.98, 0.115), 0.011, hose, 6);
    for (const y of [1.7, 1.4, 1.1]) add(g, Cyl(0.112, 0.112, 0.03, 20), metal, 0, y - py, 0);
    add(g, Box(0.13, 0.15, 0.06), gry, 0, 1.55 - py, 0.12);
  }
  const mv = piv(g, 0, 0, 0);
  rod(mv, at(2.16, 1.3, 0), at(2.16, 0.55, 0), 0.066, chrome, 18);
  add(mv, Lathe([[0.07, 0], [0.1, 0.02], [0.105, 0.16], [0.07, 0.2]], 18), whi, 0, 0.5 - py, 0);
  const tk = piv(mv, 0, S.tr - py, 0);
  add(tk, Cyl(0.085, 0.085, 0.24, 18), whi, 0, 0, 0, 0, 0, Math.PI / 2);
  add(tk, Cyl(0.05, 0.05, 0.42, 14), metal, sd * 0.2, 0, 0, 0, 0, Math.PI / 2);
  for (let j = 0; j < 4; j++) add(tk, Cyl(S.tr * 0.42, S.tr * 0.42, 0.028, 26), j % 2 ? dark : darkMetal, sd * (0.13 + j * 0.03), 0, 0, 0, 0, Math.PI / 2);
  for (let j = 0; j < 6; j++) add(tk, Cyl(0.03, 0.03, 0.07, 10), metal, sd * 0.1, Math.cos(j * 1.047) * 0.13, Math.sin(j * 1.047) * 0.13, 0, 0, Math.PI / 2);
  // tow and tie-down ring
  add(tk, new T.TorusGeometry(0.04, 0.012, 8, 16), metal, 0, 0.02, 0.1, 0, Math.PI / 2);
  const n0 = wheels.length;
  wheel(tk, sd * (S.track - 2.16), 0, S.tr, S.tw, sd, wheels);
  for (let i = n0; i < wheels.length; i++) wheels[i].userData.sd = sd;
  // torque links at the back
  const lU = piv(g, 0, 0.98 - py, 0.1),
    lL = piv(mv, 0, 0.62 - py, 0.09);
  if (!lo) {
    scissor(lU, [0, 0, 0], [0, -0.19, 0.21], 0.07, 0.025, 0.02, whi);
    scissor(lL, [0, 0, 0], [0, 0.17, 0.22], 0.07, 0.025, 0.02, whi);
    bake(lU);
    bake(lL);
  }
  bake(tk);
  bake(mv);
  bake(g);
  const br = catLink(p, 0.052, 0.034, whi, chrome),
    sb = catLink(p, 0.05, 0.034, whi, chrome);
  // light: the approach strobes sit in the nose; here a small landing gear door on the leg
  const d = [],
    nac = catNac(sd),
    uv = (s, a) => [clamp((s - 5.9) / 12), a / (2 * Math.PI)];
  catDoor(p, piv, nac, 9.55, 11.5, 1.72, 2.2, mt.nac, uv, sd * 1.7, d, doorIn);
  catDoor(p, piv, nac, 9.55, 11.5, 2.72, 2.2, mt.nac, uv, -sd * 1.35, d, doorIn);
  C.gear.push({ n: 'gear' + X, sd, g, mv, tk, lU, lL, br, sb, d, px, py });
}
function catNoseGear(P, C, wheels, lo, l, { gry, whi, piv, blk, ti, mt }) {
  const S = TS,
    p = P.gearN,
    z = S.nzG,
    py = 1.3,
    g = piv(p, 0, py, z);
  add(g, Lathe([[0.06, 0], [0.085, 0.004], [0.092, 0.02], [0.092, 0.08], [0.076, 0.1], [0.076, 0.3], [0.1, 0.34], [0.1, 0.5], [0.085, 0.55], [0.09, 0.68]], lo ? 12 : 24), whi, 0, -0.68, 0);
  add(g, Cyl(0.06, 0.06, 0.52, 16), whi, 0, 0, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    rod(g, [s * 0.22, 0, 0], [s * 0.07, -0.42, 0], 0.028, whi, 10);
    rod(g, [s * 0.09, -0.3, 0.02], [s * 0.09, -0.3, 0.2], 0.035, metal, 12);
  }
  const mv = piv(g, 0, 0, 0);
  rod(mv, [0, -0.35, 0], [0, S.nr - py + 0.05, 0], 0.052, chrome, 16);
  add(mv, Cyl(0.075, 0.075, 0.15, 16), whi, 0, S.nr - py + 0.06, 0);
  add(mv, Cyl(0.04, 0.04, S.nsp + 0.06, 14), metal, 0, S.nr - py, 0, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    const w = wheel(mv, (s * S.nsp) / 2, 0, S.nr, 0.17, s, wheels);
    w.position.y = S.nr - py;
  }
  // holdback fitting behind the axle, launch bar in front of it
  add(mv, Box(0.07, 0.07, 0.2), ti, 0, S.nr - py - 0.05, 0.15);
  add(mv, Cyl(0.03, 0.03, 0.13, 12), ti, 0, S.nr - py - 0.07, 0.25, 0, 0, Math.PI / 2);
  const lb = piv(mv, 0, S.nr - py + 0.02, -0.07);
  for (const s of [-1, 1]) rod(lb, [s * 0.075, 0, 0], [s * 0.03, 0, -0.5], 0.021, whi, 10);
  add(lb, Box(0.1, 0.045, 0.2), whi, 0, 0, -0.52);
  add(lb, Box(0.19, 0.055, 0.06), ti, 0, 0, -0.62);
  add(lb, Cyl(0.03, 0.03, 0.19, 12), metal, 0, 0, 0, 0, 0, Math.PI / 2);
  bake(lb);
  // lights: approach lights for the landing officer (three colours), taxi light
  const ap = [];
  [0xff2a1a, 0xffb020, 0x30ff60].forEach((c, i) => {
    add(g, Cyl(0.045, 0.045, 0.04, 14), blk, 0.16, -0.1 - i * 0.1, -0.16, Math.PI / 2);
    const o = add(g, Cyl(0.036, 0.036, 0.01, 14), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(4) }), 0.16, -0.1 - i * 0.1, -0.186, Math.PI / 2);
    o.userData.keep = 1;
    o.visible = false;
    ap.push(o);
  });
  add(g, Lathe([[0.02, 0.05], [0.055, 0.035], [0.075, -0.01], [0.07, -0.02]], 18).rotateX(Math.PI / 2), whi, -0.15, -0.2, -0.13);
  add(g, Cyl(0.066, 0.066, 0.008, 18), G(0xfff3d6), -0.15, -0.2, -0.148, Math.PI / 2);
  add(g, Box(0.42, 0.42, 0.02), gry, 0, 0.0, 0.1, 0.08);
  const lU = piv(g, 0, -0.62, 0.08),
    lL = piv(mv, 0, S.nr - py + 0.1, 0.07);
  if (!lo) {
    scissor(lU, [0, 0, 0], [0, -0.13, 0.17], 0.05, 0.02, 0.016, whi);
    scissor(lL, [0, 0, 0], [0, 0.13, 0.17], 0.05, 0.02, 0.016, whi);
    bake(lU);
    bake(lL);
    for (const o of [-0.03, 0.03]) rod(g, [o, 0, 0.09], [o, -0.66, 0.1], 0.01, hose, 6);
  }
  bake(mv);
  bake(g);
  const br = catLink(p, 0.045, 0.03, whi, chrome),
    d = [],
    skin = (s, a, off) => tcBody(s, a, off),
    uv = (s, a) => (a <= Math.PI ? [1 - s / S.L, 0.5 - a / Math.PI / 2] : [s / S.L, 1 - (2 - a / Math.PI) / 2]);
  for (const s of [-1, 1]) catDoor(p, piv, skin, 2.75, 4.7, Math.PI + s * 0.46, Math.PI + s * 0.01, mt.fuse, uv, s * 1.55, d, doorIn);
  C.nose = { g, mv, lb, lU, lL, br, d, py, ap };
}
// ---- tail hook
function catHook(P, C, { piv, whi, blk, ti }) {
  const g = piv(P.aft, 0, 1.96, TCN + 16.7),
    L = 2.5,
    st = M(0x1d2023, { roughness: 0.5, metalness: 0.4 });
  add(g, Cyl(0.075, 0.075, 0.3, 16), ti, 0, 0, 0, 0, 0, Math.PI / 2);
  // black and white bands, so the landing officer sees at once that it is down
  for (let i = 0; i < 6; i++) add(g, Cyl(0.047 - i * 0.0016, 0.049 - i * 0.0016, 0.37, 16), i % 2 ? whi : st, 0, 0, 0.12 + (i + 0.5) * 0.37, -Math.PI / 2);
  const h = new T.Group();
  h.position.set(0, 0, L - 0.12);
  g.add(h);
  // the shoe: a broad heel and a hook that opens forward and down
  add(h, Box(0.15, 0.12, 0.2), ti, 0, 0, 0);
  const c = add(h, new T.TorusGeometry(0.075, 0.034, 10, 18, Math.PI * 1.15), ti, 0, -0.085, 0.06, 0, Math.PI / 2, 0);
  c.rotation.set(0, -Math.PI / 2, Math.PI * 0.95);
  c.scale.set(1, 1, 1.9);
  add(h, Box(0.13, 0.05, 0.1), ti, 0, -0.16, -0.01, 0.3);
  bake(g);
  C.hook = g;
  // shock absorber that pushes it down
  C.hd = catLink(P.aft, 0.04, 0.026, whi, chrome);
}
// ---- fuel tanks and missiles
function catStores(P, { gry, whi, blk, ti }) {
  const ml = M(0xb9bdbd, { roughness: 0.5 }),
    ro = (L, r, nose, tail) => {
      const p = [[0, 0]];
      for (let i = 1; i <= 8; i++) p.push([r * Math.pow(Math.sin(((i / 8) * Math.PI) / 2), 0.75), nose * (i / 8)]);
      for (let i = 0; i <= 8; i++) p.push([r * Math.pow(Math.cos((i / 8) * Math.PI * 0.44), 0.7), L - tail + tail * (i / 8)]);
      p.push([0, L]);
      return Lathe(p, 26).rotateX(Math.PI / 2);
    },
    fins = (p, x, y, z, r, s, c, m, rot = Math.PI / 4) => {
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * Math.PI) / 2,
          g = tcFoil([[0, 0, c, 0.03], [s, c * 0.55, c * 0.45, 0.03]], 0, 1, (q, h, zz) => [x + Math.cos(a) * (r + q) - Math.sin(a) * h, y + Math.sin(a) * (r + q) + Math.cos(a) * h, z + zz], () => 0.5, { cam: 0, n: 4 });
        add(p, g, m);
      }
    };
  for (const s of [-1, 1]) {
    const p = P.mid;
    // tank under the engine
    add(p, ro(5.4, 0.31, 1.7, 2.0), gry, s * 1.42, 0.8, TCN + 6.95);
    add(p, Box(0.09, 0.14, 2.0), gry, s * 1.42, 1.11, TCN + 9.6);
    fins(p, s * 1.42, 0.8, TCN + 11.6, 0.12, 0.26, 0.55, gry, 0);
    // glove pylon with a short and a medium range missile
    add(p, tcFoil([[0, 0, 2.2, 0.05], [0.42, 0.35, 1.75, 0.055]], 0, 1, (q, h, z) => [s * (2.72 + h), 2.1 - q, TCN + 8.35 + z], () => 0.5, { cam: 0, n: 8 }), gry);
    add(p, ro(3.66, 0.1, 0.5, 0.3), whi, s * 2.72, 1.56, TCN + 7.7);
    fins(p, s * 2.72, 1.56, TCN + 9.2, 0.1, 0.36, 0.42, whi);
    fins(p, s * 2.72, 1.56, TCN + 11.0, 0.1, 0.26, 0.32, whi);
    add(p, Box(0.1, 0.07, 1.9), gry, s * 2.86, 1.86, TCN + 9.4);
    add(p, ro(2.9, 0.064, 0.2, 0.12), whi, s * 2.99, 1.88, TCN + 7.9);
    add(p, Ball(0.05, 12), blk, s * 2.99, 1.88, TCN + 7.93);
    fins(p, s * 2.99, 1.88, TCN + 8.35, 0.064, 0.17, 0.2, whi);
    fins(p, s * 2.99, 1.88, TCN + 10.25, 0.064, 0.23, 0.5, whi);
    // long range missiles on pallets in the tunnel
    add(p, Box(0.4, 0.16, 3.6), gry, s * 0.36, 1.72, TCN + 10.2);
    add(p, ro(3.95, 0.19, 0.9, 0.25), whi, s * 0.36, 1.45, TCN + 8.1);
    fins(p, s * 0.36, 1.45, TCN + 10.1, 0.18, 0.1, 1.2, whi);
    fins(p, s * 0.36, 1.45, TCN + 11.65, 0.18, 0.1, 0.36, whi);
  }
}
// ---- every moving part from the state
const _tq = new T.Quaternion(),
  _tA = new V3(),
  _tB = new V3();
// wing sweep in degrees from the speed, as the real flight computer does: forward up to Mach 0.4, fully back at 0.9. s.sw is the recorded sweep
const catLeg = (n, ext, st, up) => {
  // the leg folds forward and up; gr 1 = down
  n.g.rotation.x = -up * 1.66;
  n.mv.position.y = -ext * st;
};
function catFold(n, mv0, y, zU, zL, l1, l2) {
  // torque links meet at one knee: the two lengths and the gap between the hinges give the angles
  const d = clamp(y, 0.05, l1 + l2 - 0.004),
    a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
    b = Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
  n.lU.rotation.x = zU - a;
  n.lL.rotation.x = b - zL;
}
function poseCat(P, s, cruise) {
  const C = P.K,
    S = TS,
    gr = cruise ? 0 : s.gr === undefined ? 1 : s.gr,
    ab = cruise ? 0 : s.ab1 || 0,
    n = cruise ? 0.7 : s.en1 === undefined ? 0.15 : s.en1,
    sw = ((cruise ? 40 : s.sw === undefined ? 20 : s.sw) - 20) / 57.2958;
  P.P.fwd.visible = !P.hideNose;
  P.P.gearN.visible = !P.hideNose;
  for (const w of C.sw) w.g.rotation.y = -w.sd * sw;
  const fl = s.fl || 0,
    sl = clamp(fl * 2);
  for (const e of C.flap) {
    _tq.setFromAxisAngle(e.ax, fl * 0.61);
    e.g.quaternion.copy(_tq);
    e.g.position.copy(e.o);
    e.g.position.y -= fl * e.ch * 0.03;
    e.g.position.z += fl * e.ch * 0.05;
  }
  for (const e of C.slat) {
    _tq.setFromAxisAngle(e.ax, -sl * 0.3);
    e.g.quaternion.copy(_tq);
    e.g.position.copy(e.o);
    e.g.position.y -= sl * e.ch * 0.035;
    e.g.position.z -= sl * e.ch * 0.05;
  }
  const roll = s.sx || 0,
    sp = s.sp || 0;
  for (const e of C.spo) {
    // roll control: the spoilers on the inner side of the turn rise; on deck all of them
    const a = Math.max(sp, clamp(e.sd * roll * 1.4) * (sw < 0.7 ? 1 : 0));
    _tq.setFromAxisAngle(e.ax, -a * 0.96);
    e.g.quaternion.copy(_tq);
    e.w.visible = a > 0.03;
  }
  // tailplanes move together for pitch and against each other for roll
  const el = -(s.sy || 0) * 0.2 - (s.dn_ || 0);
  C.tlL.rotation.x = el + roll * 0.1;
  C.tlR.rotation.x = el - roll * 0.1;
  const rd = clamp((s.rd || 0) + roll * 0.25, -1, 1) * 0.42;
  for (const r of C.rud) {
    _tq.setFromAxisAngle(r.ax, -rd);
    r.g.quaternion.copy(_tq);
  }
  const bk = cruise ? 0 : s.sb || 0;
  for (const b of C.sb) {
    b.g.rotation.x = b.k * bk * (b.k < 0 ? 1.0 : 0.85);
    b.w.visible = bk > 0.02;
  }
  // nozzles: open at idle, closed at full dry power, wide open with the afterburner
  for (const e of C.eng) {
    const nn = cruise ? 0.7 : e.i ? (s.en2 === undefined ? n : s.en2) : n,
      a = cruise ? 0 : e.i ? (s.ab2 === undefined ? ab : s.ab2) : ab,
      op = Math.max(a, 1 - smooth(0.12, 0.8, nn));
    e.o.morphTargetInfluences[0] = op;
    const h = smooth(0.2, 1, nn);
    e.gm.color.setRGB(0.012 + h * 0.3 + a * 2.6, 0.008 + h * 0.05 + a * 0.95, 0.007 + h * 0.012 + a * 0.2);
    e.rm.color.setRGB(0.03 + h * 0.6 + a * 6, 0.026 + h * 0.1 + a * 3.1, 0.024 + h * 0.02 + a * 1.1);
    e.hw.color.setRGB(h * 0.03 + a * 1.1, h * 0.006 + a * 0.36, a * 0.07);
    e.hp.visible = a > 0.01 || h > 0.3;
    if (e.f1) {
      const l = a * (0.92 + 0.08 * Math.sin((s.t || 0) * 61 + e.i * 2));
      for (const f of [e.f1, e.f2]) {
        f.visible = l > 0.02;
        f.scale.set(lerp(0.8, 1, op), lerp(0.8, 1, op), 0.55 + 0.45 * a);
        f.material.uniforms.l.value = l * (f === e.f1 ? 1 : 1.15);
        f.material.uniforms.m.value = smooth(3000, 14000, s.hA || 0);
      }
    }
  }
  // hook
  const hk = cruise ? 0 : s.hk || 0;
  C.hook.rotation.x = -0.075 + hk * 1.14 - (s.hb || 0);
  C.hd.userData.fit(_tA.set(0, 2.02, TCN + 15.75), _tB.set(0, 1.96 - Math.sin(C.hook.rotation.x) * 0.5 - 0.06, TCN + 16.7 + Math.cos(C.hook.rotation.x) * 0.5), 0.7);
  // main gear
  const up = 1 - smooth(0.12, 0.88, gr),
    dr = smooth(0, 0.15, gr),
    out = gr > 0.004;
  for (const g of C.gear) {
    g.g.visible = g.br.visible = g.sb.visible = out;
    const ext = cruise ? -0.4 : lerp(-0.4, s.ext || 0, clamp(gr * 3 - 2));
    g.g.rotation.x = -up * 1.62;
    g.g.position.x = g.px - g.sd * up * 0.35;
    g.g.position.y = g.py + up * 0.1;
    g.mv.position.y = ext * S.ext;
    // the wheel turns flat on its way in
    g.tk.rotation.z = g.sd * up * 1.45;
    catFold(g, 0, 0.36 - ext * S.ext, 0.835, 0.912, 0.283, 0.278);
    const c = Math.cos(g.g.rotation.x),
      n_ = Math.sin(g.g.rotation.x),
      Y = -0.56;
    _tB.set(g.g.position.x, g.g.position.y + Y * c, Y * n_ - 0.18 * c);
    g.br.userData.fit(_tA.set(g.sd * 2.02, 2.0, -1.25), _tB, 0.62);
    _tB.set(g.g.position.x - g.sd * 0.09, g.g.position.y - 0.42 * c, -0.42 * n_);
    g.sb.userData.fit(_tA.set(g.sd * 1.6, 1.98, 0.12), _tB, 0.4);
    for (const d of g.d) {
      _tq.setFromAxisAngle(d.ax, d.rot * dr);
      d.g.quaternion.copy(_tq);
      d.w.visible = out;
    }
  }
  const N = C.nose,
    ne = cruise ? -0.3 : lerp(-0.3, s.next || 0, clamp(gr * 3 - 2)) * S.ext * 0.6;
  N.g.visible = N.br.visible = out;
  N.g.rotation.x = -up * 1.72;
  N.mv.position.y = ne;
  catFold(N, 0, clamp(0.3 - ne, 0.06, 0.42), 0.918, 0.918, 0.214, 0.214);
  N.lb.rotation.x = lerp(1.32, -0.33 - ne * 0.2, cruise ? 0 : s.lb || 0);
  {
    const c = Math.cos(N.g.rotation.x),
      n_ = Math.sin(N.g.rotation.x);
    _tB.set(0, N.py - 0.38 * c, S.nzG - 0.38 * n_ * -1 * -1 + 0.06 * c);
    N.br.userData.fit(_tA.set(0, 1.27, S.nzG + 1.0), _tB, 0.5);
  }
  for (const d of N.d) {
    _tq.setFromAxisAngle(d.ax, d.rot * dr);
    d.g.quaternion.copy(_tq);
    d.w.visible = out;
  }
  if (C.can) C.can.rotation.x = (s.cn || 0) * 0.55;
  // approach lights: amber = angle of attack right, green = too slow (steep), red = too fast
  const al = s.al === undefined ? 0 : s.al,
    apl = gr > 0.98 && hk > 0.5 && !s.down && !s.crashed;
  N.ap[0].visible = apl && al < -0.35;
  N.ap[1].visible = apl && Math.abs(al) < 0.75;
  N.ap[2].visible = apl && al > 0.35;
  P.wheels.forEach(w => (w.rotation.x = -s.spin));
  showTyres(P, s);
  const t = (s.t || 0) % 1.2;
  P.strobes.forEach(([o]) => (o.visible = !s.crashed && t < 0.12));
}
