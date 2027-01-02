// ---------- passenger cabins of the jets: real seat layouts, seats in the airline's colours, windows that show the wing ----------
// The cabin is built in metres in the aircraft's own frame, moved so that the floor is y = 0 and the camera's window row is z = 0
const CAB_L = {
    A320: { side: [1.44, 0.965, 0.49], mid: [], aisle: [0], xi: 0.8, top: 2.2, bin: 1.6 },
    A330: { side: [2.3, 1.78], mid: [-0.78, -0.26, 0.26, 0.78], aisle: [-1.28, 1.28], xi: 1.72, top: 2.42, bin: 1.66 },
    B777: { side: [2.58, 2.07, 1.56], mid: [-0.51, 0, 0.51], aisle: [-1.04, 1.04], xi: 1.9, top: 2.5, bin: 1.68 },
    // main decks: three, four and three seats beside each other
    A380: { side: [2.92, 2.4, 1.88], mid: [-0.78, -0.26, 0.26, 0.78], aisle: [-1.33, 1.33], xi: 2.15, top: 2.45, bin: 1.72 },
    B747: { side: [2.72, 2.22, 1.72], mid: [-0.75, -0.25, 0.25, 0.75], aisle: [-1.24, 1.24], xi: 2, top: 2.5, bin: 1.7 }
  },
  CAB_P = 0.8; // seat pitch
const cabAt = S => {
  // the window nearest to the back of the wing root, so the wing is in front of the passenger
  const want = S.wing[0][2] + S.wing[0][3] + 1.6 - S.nz,
    k = Math.round((want - S.winS[0]) / S.win);
  return { y: S.winY - 1.02, z: S.nz + S.winS[0] + k * S.win, k };
};
const cabEye = S => {
  const L = CAB_L[S.id];
  return cfg.cseat == 'w' ? { x: -L.side[0] + 0.13, y: 1.13, z: 0.2, p: -0.1, w: 0.8, f: 12 } : { x: L.aisle[0], y: 1.56, z: 1.35, p: -0.12, w: 0, f: 12 };
};
let cabJ = null;
function jetCabin() {
  const S = plane.S,
    li = plane.li,
    key = S.id + li + (qual == 'low');
  if (cabJ && cabJ.key == key) return cabJ.S;
  if (cabJ) {
    cabJ.S.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.isLight && o.shadow) o.shadow.dispose();
    });
    cabJ.own.forEach(o => o.dispose());
  }
  const own = [];
  cabJ = { key, S: cabBuild(S, LIV[li], own), own };
  return cabJ.S;
}
function cabBuild(S, l, own) {
  const [sc_, d] = deckScene(),
    U0 = sc_.userData,
    L = CAB_L[S.id],
    O = cabAt(S),
    yc = (S.ym ?? S.yc) - O.y, // the widest place of the body
    ra = S.hw - 0.1,
    rb = S.hh - 0.1,
    wx = y => ra * Math.sqrt(Math.max(0, 1 - ((y - yc) / rb) ** 2)), // inside of the wall at a height
    wide = L.mid.length > 0,
    WN = S.win,
    r = rng(li_(l)),
    n0 = Math.max(-O.k, -Math.floor(12.4 / WN)),
    n1 = Math.min(Math.floor((S.winS[1] - S.winS[0]) / WN) - O.k, Math.floor(6.6 / WN)),
    zf = n0 * WN - 0.42,
    zb = n1 * WN + 0.42,
    len_ = zb - zf,
    zm = (zf + zb) / 2,
    keepT = t => (own.push(t), t);
  // colours: a dark, calm version of the airline's main colour, and its accent
  const c1 = new T.Color(l.tc),
    h1 = {},
    c2 = new T.Color(l.ring);
  new T.Color(l.fin).getHSL(h1);
  if (h1.l > 0.8 || h1.s < 0.12) c1.getHSL(h1);
  if (h1.l > 0.8) c2.getHSL(h1);
  const fab = new T.Color().setHSL(h1.h, Math.min(0.55, h1.s), clamp(h1.l, 0.13, 0.2)).getHex(),
    fab2 = new T.Color().setHSL(h1.h, Math.min(0.5, h1.s), clamp(h1.l * 1.35, 0.2, 0.3)).getHex(),
    acc = c2.getHex();
  const cr = PL(0xe9e6df, 0.55),
    cr2 = PL(0xd9d6cf, 0.5),
    grey = PL(0x8d9298, 0.5),
    dkg = PL(0x3a3f46, 0.55),
    cloth = PL(fab, 0.92, 'w'),
    cloth2 = PL(fab2, 0.92, 'w'),
    met = kM.al,
    glowW = G(0xfff3df);
  U0.l.castShadow = qual != 'low';
  U0.l.position.set(-7.5, 5.4, -3.2);
  U0.l.target.position.set(0.4, 0.4, -1.6);
  Object.assign(U0.l.shadow.camera, { left: -8, right: 8, top: 3.6, bottom: -3.6, near: 1, far: 17 });
  U0.l.shadow.camera.updateProjectionMatrix();
  U0.l.shadow.normalBias = 0.012;
  U0.dome.position.set(L.aisle[0], 1.9, 0.4);
  U0.dome.distance = 7;
  U0.fl.position.set(0, 1.7, -4);
  U0.fl.distance = 8;
  // many copies of a small group, one draw call per material
  const many = (grp, list, sh = true) => {
    clean(() => bake(grp));
    for (const o of grp.children.filter(o => o.isMesh)) {
      const I = new T.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((m, i) => I.setMatrixAt(i, m));
      I.frustumCulled = false;
      I.castShadow = sh;
      I.receiveShadow = true;
      d.add(I);
    }
  };
  const mat4 = (x, y, z, ry = 0, sx = 1) => new T.Matrix4().makeRotationY(ry).setPosition(x, y, z).multiply(new T.Matrix4().makeScale(sx, 1, 1));
  // ---- side wall: one panel for each window. Rings run from the window outline to the edge of the panel
  const wallLo = 0.34,
    wallHi = L.bin - 0.02;
  {
    const N = 44,
      R = 8,
      hw = 0.115,
      hh = 0.165,
      inn = i => {
        // rounded window outline
        const a = (i / N) * 2 * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a),
          e = 2.9,
          k = Math.pow(Math.pow(Math.abs(c) / hw, e) + Math.pow(Math.abs(s) / hh, e), -1 / e);
        return [c * k, s * k];
      },
      out = i => {
        const a = (i / N) * 2 * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a),
          W2 = WN / 2,
          t = s > 0 ? wallHi - 1.02 : 1.02 - wallLo,
          k = Math.min(W2 / Math.max(1e-6, Math.abs(c)), t / Math.max(1e-6, Math.abs(s)));
        // the points nearest to the corners go right into them, so the panels meet without holes
        const g = Math.atan2(t, W2),
          b = Math.atan2(Math.abs(s), Math.abs(c));
        if (Math.abs(b - g) <= Math.PI / N + 1e-6) return [Math.sign(c) * W2, Math.sign(s) * t];
        return [c * k, s * k];
      },
      soft = i => {
        const a = (i / N) * 2 * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a),
          e = 2.3,
          k = Math.pow(Math.pow(Math.abs(c) / (WN / 2), e) + Math.pow(Math.abs(s) / (s > 0 ? wallHi - 1.02 : 1.02 - wallLo), e), -1 / e);
        return [c * k, s * k];
      },
      P = [],
      I = [],
      uv = [];
    for (let j = 0; j <= R; j++)
      for (let i = 0; i <= N; i++) {
        const a = inn(i % N),
          b = out(i % N),
          m = soft(i % N),
          t = j < 5 ? (j / 4) * 0.27 : 0.27 + ((j - 4) / (R - 4)) * 0.73,
          q = clamp((t - 0.27) / 0.73) ** 2, // round near the window, square only at the edge
          z = lerp(a[0], lerp(m[0], b[0], q), t),
          y = lerp(a[1], lerp(m[1], b[1], q), t),
          v = 1.02 + y,
          dep = 0.075 * (1 - smooth(0, 1, Math.min(1, j / 4))); // the soft funnel round the window
        P.push(wx(v) - 0.055 + dep, v, z);
        uv.push(z * 2, v * 2);
      }
    for (let j = 0; j < R; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          b = a + N + 1;
        I.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    const side = s => {
      const q = g.clone();
      if (s < 0) {
        const p = q.attributes.position,
          n = q.attributes.normal;
        for (let i = 0; i < p.count; i++) (p.setX(i, -p.getX(i)), n.setX(i, -n.getX(i)));
        const x = q.index.array;
        for (let i = 0; i < x.length; i += 3) [x[i + 1], x[i + 2]] = [x[i + 2], x[i + 1]];
      }
      return q;
    };
    const wm = new T.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.55, bumpMap: grainT, bumpScale: 0.35, side: T.DoubleSide });
    own.push(wm);
    const li2 = [];
    for (let k = n0; k <= n1; k++) li2.push(mat4(0, 0, k * WN));
    for (const s of [-1, 1]) {
      const m = new T.InstancedMesh(side(s), wm, li2.length);
      li2.forEach((q, i) => m.setMatrixAt(i, q));
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = true;
      d.add(m);
      // inner bezel, scratch pane, shades. A few are pulled down part of the way
      const bz = new T.Group();
      add(bz, new T.TorusGeometry(0.135, 0.009, 8, 40).scale(0.9, 1.27, 1), cr2, 0, 0, 0, 0, Math.PI / 2);
      bz.children[0].position.set(s * (wx(1.02) - 0.03), 1.02, 0);
      many(bz, li2, false);
      const gl = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.1, depthWrite: false });
      own.push(gl);
      const pn = new T.InstancedMesh(new T.PlaneGeometry(0.26, 0.36), gl, li2.length);
      li2.forEach((q, i) => pn.setMatrixAt(i, mat4(s * (wx(1.02) + 0.0), 1.02, (n0 + i) * WN, (-s * Math.PI) / 2)));
      pn.frustumCulled = false;
      d.add(pn);
      const sh = [];
      for (let k = n0; k <= n1; k++) {
        const q = r();
        if (q > 0.3 || (s < 0 && k > -5 && k < 3)) continue;
        const f = q < 0.08 ? 1 : 0.25 + r() * 0.45,
          m2 = mat4(s * (wx(1.02) - 0.004), 1.02 + 0.18 * (1 - f) + 0.0, k * WN, (-s * Math.PI) / 2);
        sh.push(m2.multiply(new T.Matrix4().makeScale(1, f, 1)));
      }
      if (sh.length) {
        const q = new T.Group();
        add(q, Box(0.27, 0.36, 0.004), cr2);
        add(q, Box(0.09, 0.012, 0.012), cr, 0, -0.165, 0.006);
        many(q, sh);
      }
      // seams between the panels
      const sm = new T.Group();
      for (let i = 0; i < 7; i++) {
        const a = lerp(wallLo, wallHi, i / 7),
          b = lerp(wallLo, wallHi, (i + 1) / 7);
        beam(sm, [s * (wx(a) - 0.0565), a, 0], [s * (wx(b) - 0.0565), b, 0], 0.004, grey, 0.004);
      }
      many(
        sm,
        li2.filter((q, i) => i % 2 == 0).map((q, i) => mat4(0, 0, (n0 + i * 2 - 0.5) * WN)),
        false
      );
    }
  }
  // ---- long parts drawn along the cabin from a cross-section
  const ext = (pts, m, z0 = zf, z1 = zb, cre = 0.8) => {
    const s = new T.Shape();
    pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    const g = new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
    crease(g, cre);
    const o = add(d, g, dbl(m), 0, 0, z0);
    return o;
  };
  const cur = (a, f) => Array.from({ length: a + 1 }, (_, i) => f(i / a));
  for (const s of [-1, 1]) {
    // foot of the wall with its air grille
    ext([...cur(5, t => [s * (wx(wallLo * t) - 0.055 - 0.02 * (1 - t)), wallLo * t]), [s * (wx(wallLo) + 0.05), wallLo], [s * (wx(0) + 0.05), 0]], grey);
    BX(d, 0.012, 0.09, len_, dkg, s * (wx(0.14) - 0.075), 0.14, zm);
    for (let i = 0; i < 4; i++) BX(d, 0.016, 0.006, len_, grey, s * (wx(0.14) - 0.077), 0.108 + i * 0.022, zm);
    // light trough over the windows
    BX(d, 0.05, 0.012, len_, glowW, s * (wx(wallHi) - 0.1), wallHi + 0.028, zm).castShadow = false;
  }
  // the shell above the windows: closes every gap behind the bins and over the ceiling
  {
    const a0 = Math.acos(clamp((wallHi - 0.05 - yc) / rb, -1, 1)),
      arc = (n, k) => cur(n, t => [Math.sin(lerp(-a0, a0, t)) * (ra + k), yc + Math.cos(lerp(-a0, a0, t)) * (rb + k)]);
    ext([...arc(24, -0.012), ...arc(24, 0.05).reverse()], cr2);
    // the galleys behind the end walls are closed all round
    for (const [z0, z1] of [[zf - 1.45, zf - 0.03], [zb + 0.03, zb + 1.45]]) {
      const tube = new T.CylinderGeometry(1, 1, z1 - z0, 40, 1, true).rotateX(Math.PI / 2).scale(ra, rb, 1);
      add(d, tube, dbl(cr2), 0, yc, (z0 + z1) / 2);
      BX(d, ra * 2, 0.02, z1 - z0, dkg, 0, -0.012, (z0 + z1) / 2);
      BX(d, ra * 2, rb * 2, 0.02, cr2, 0, yc, z0 < 0 ? z0 : z1);
    }
  }
  // floor: carpet with the airline's pattern, aisle strips with little lights
  {
    const cp = keepT(
        tex(512, 512, (x, w, h) => {
          x.fillStyle = '#' + new T.Color(fab).multiplyScalar(0.75).getHexString();
          x.fillRect(0, 0, w, h);
          speck(x, w, h, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.16)'], 9000, 1.6);
          x.strokeStyle = '#' + new T.Color(acc).lerp(new T.Color(fab), 0.55).getHexString();
          x.globalAlpha = 0.55;
          x.lineWidth = 3;
          for (let i = -1; i < 5; i++)
            for (const o of [0, 14]) {
              x.beginPath();
              for (let k = 0; k <= 32; k++) x[k ? 'lineTo' : 'moveTo']((k / 32) * w, i * 128 + 64 + o + Math.sin((k / 32) * 6.283) * 26);
              x.stroke();
            }
          x.globalAlpha = 1;
        })
      ),
      m = new T.MeshStandardMaterial({ map: cp, roughness: 1, bumpMap: woolT, bumpScale: 3 });
    own.push(m);
    cp.repeat.set(ra * 2.2, len_ * 1.1);
    const o = add(d, new T.PlaneGeometry(ra * 2, len_).rotateX(-Math.PI / 2), m, 0, 0, zm);
    o.castShadow = false;
    for (const a of L.aisle)
      for (const e of [-1, 1]) {
        BX(d, 0.022, 0.006, len_, dkg, a + e * 0.245, 0.003, zm).castShadow = false;
      }
    const dot = new T.Group();
    add(dot, Box(0.012, 0.003, 0.05), G(0xcdeec6), 0, 0.007, 0);
    const li2 = [];
    for (const a of L.aisle) for (const e of [-1, 1]) for (let z = zf + 0.3; z < zb; z += 0.5) li2.push(mat4(a + e * 0.245, 0, z));
    many(dot, li2, false);
  }
  // ---- overhead bins: side rows, and a double row in the middle of a wide cabin
  const bn = L.bin,
    tp = L.top,
    BL = CAB_P * 1.5,
    prof = (x0, x1, y0, y1) => [
      // from the wall along the bottom, round the front edge, up and back
      [x1, y0 + 0.03],
      [lerp(x1, x0, 0.55), y0],
      ...cur(6, t => [x0 + 0.11 * (1 - Math.sin((t * Math.PI) / 2)), y0 + 0.005 + 0.12 * (1 - Math.cos((t * Math.PI) / 2))]),
      ...cur(6, t => [x0 + 0.018 * Math.sin(t * Math.PI) * -1, lerp(y0 + 0.125, y1 - 0.09, t)]),
      ...cur(5, t => [x0 + 0.12 * (1 - Math.cos((t * Math.PI) / 2)), y1 - 0.09 + 0.09 * Math.sin((t * Math.PI) / 2)]),
      [x1, y1]
    ],
    binSeg = pts => {
      const g = new T.Group(),
        s = new T.Shape();
      pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      add(g, crease(new T.ExtrudeGeometry(s, { depth: BL - 0.012, bevelEnabled: false }), 0.75), dbl(cr));
      return g;
    },
    binZ = [];
  for (let z = zf; z < zb - 0.2; z += BL) binZ.push(z);
  const latch = (g, x, y, s) => {
    RS(g, 0.13, 0.035, 0.012, cr2, x, y, BL / 2, 0, (-s * Math.PI) / 2, 0, 0.012, 0.003);
    BX(g, 0.006, 0.014, 0.09, grey, x - s * 0.007, y, BL / 2);
  };
  for (const s of [-1, 1]) {
    const x1 = wx(bn + 0.1) + 0.02,
      p = prof(L.xi, x1, bn + 0.02, tp - 0.06).map(q => [q[0] * s, q[1]]),
      g = binSeg(p);
    latch(g, s * (L.xi - 0.012), bn + 0.17, s);
    many(g, binZ.map(z => mat4(0, 0, z)));
    // dark gap behind the segments
    BX(d, x1 - L.xi - 0.05, tp - bn - 0.2, len_, dkg, (s * (x1 + L.xi + 0.05)) / 2, (tp + bn) / 2, zm);
  }
  if (wide) {
    const x0 = L.mid[L.mid.length - 1] + 0.04;
    for (const s of [-1, 1]) {
      const p = prof(-x0, 0.0, bn + 0.1, tp - 0.06).map(q => [-q[0] * s, q[1]]),
        g = binSeg(p);
      latch(g, s * (x0 + 0.012), bn + 0.25, -s);
      many(g, binZ.map(z => mat4(0, 0, z)));
    }
    BX(d, x0 * 2 - 0.12, tp - bn - 0.3, len_, dkg, 0, (tp + bn) / 2 + 0.04, zm);
  }
  // ceiling vaults with a light line on each side
  {
    const v = wide
      ? L.aisle.map(a => [a, (L.xi - (L.mid[L.mid.length - 1] + 0.04)) / 2 + 0.06, (a > 0 ? 1 : -1) * (L.xi + L.mid[L.mid.length - 1] + 0.04) * 0.5])
      : [[0, L.xi + 0.08, 0]];
    for (const [, hw, x] of v) {
      ext([...cur(14, t => [x + lerp(-hw, hw, t), tp - 0.05 + 0.1 * Math.sin(t * Math.PI)]), [x + hw, tp + 0.14], [x - hw, tp + 0.14]], cr);
      for (const e of [-1, 1]) {
        const q = BX(d, 0.07, 0.014, len_, glowW, x + e * (hw - 0.1), tp - 0.028, zm);
        q.castShadow = false;
      }
      for (let z = zf + 0.6; z < zb; z += BL) BX(d, hw * 1.6, 0.004, 0.006, cr2, x, tp + 0.035, z).castShadow = false;
    }
  }
  // ---- service panels above each row: reading lights, air outlets, signs, loudspeaker
  const rows = [];
  for (let z = 0.16; z > zf + 1.05; z -= CAB_P) rows.unshift(z);
  for (let z = 0.16 + CAB_P; z < zb - 0.55; z += CAB_P) rows.push(z);
  const signT = keepT(
      tex(256, 64, (x, w, h) => {
        x.fillStyle = '#0a0c0f';
        x.fillRect(0, 0, w, h);
        // no smoking
        x.strokeStyle = '#ff6a4a';
        x.lineWidth = 5;
        x.beginPath();
        x.arc(48, 32, 22, 0, 7);
        x.moveTo(33, 17);
        x.lineTo(63, 47);
        x.stroke();
        x.fillStyle = '#fff';
        x.fillRect(32, 30, 32, 6);
        // fasten seat belt
        x.strokeStyle = '#ffd36a';
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(120, 18);
        x.lineTo(150, 40);
        x.lineTo(180, 18);
        x.moveTo(150, 40);
        x.lineTo(150, 52);
        x.stroke();
        x.strokeRect(138, 30, 24, 16);
        // wifi
        x.strokeStyle = '#8fe0ff';
        for (const q of [8, 17, 26]) {
          x.beginPath();
          x.arc(218, 48, q, -2.4, -0.75);
          x.stroke();
        }
      })
    ),
    signM = new T.MeshBasicMaterial({ map: signT });
  own.push(signM);
  U0.scr.push(signM);
  {
    const psu = n => {
      const g = new T.Group(),
        w = 0.3 + n * 0.13;
      RS(g, w, 0.2, 0.014, cr2, 0, 0, 0, Math.PI / 2, 0, 0, 0.03, 0.004);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.11;
        add(g, Cyl(0.02, 0.022, 0.014, 14), grey, x, -0.012, -0.045);
        add(g, Ball(0.013, 10), r() < 0.3 ? G(0xfff1cf) : kM.wht, x, -0.016, -0.045);
        add(g, new T.TorusGeometry(0.022, 0.005, 6, 16), grey, x, -0.01, 0.04, Math.PI / 2);
        add(g, Cyl(0.01, 0.014, 0.022, 12), dkg, x, -0.016, 0.04);
      }
      for (let i = 0; i < 5; i++) BX(g, 0.07, 0.003, 0.006, dkg, -w / 2 + 0.06, -0.008, -0.05 + i * 0.02);
      return g;
    };
    const A = [];
    for (const z of rows) for (const s of [-1, 1]) A.push(mat4(s * (L.xi + (wx(bn) - L.xi) * 0.52), bn - 0.004, z - 0.3, s > 0 ? 0 : Math.PI));
    many(psu(L.side.length), A, false);
    const B = [];
    if (wide) for (const z of rows) B.push(mat4(0, bn + 0.08, z - 0.3));
    if (wide) many(psu(L.mid.length), B, false);
    const sg = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.05).rotateX(0.5), signM, rows.length * (wide ? 4 : 2));
    let i = 0;
    for (const z of rows)
      for (const x of wide ? [-L.xi - 0.2, L.xi + 0.2, -0.3, 0.3] : [-L.xi - 0.22, L.xi + 0.22]) sg.setMatrixAt(i++, mat4(x, (Math.abs(x) < 1 && wide ? bn + 0.08 : bn) - 0.025, z - 0.42));
    sg.frustumCulled = false;
    d.add(sg);
  }
  // ---- seats
  const seat = hi => {
    const g = new T.Group(),
      nn = hi ? 9 : 4,
      P = (p, w, h, e, m, x, y, z, rx = 0, ry = 0, rz = 0, o = {}) => add(p, pillow(w, h, e, { n: nn, ...o }), m, x, y, z, rx, ry, rz);
    P(g, 0.455, 0.48, 0.14, cloth, 0, 0.43, -0.02, -Math.PI / 2 + 0.06);
    BX(g, 0.42, 0.05, 0.4, dkg, 0, 0.345, 0);
    const b = new T.Group();
    b.position.set(0, 0.44, 0.2);
    b.rotation.x = 0.2;
    g.add(b);
    // front of the backrest, wings of the headrest, the cloth on it
    P(b, 0.45, 0.62, 0.1, cloth, 0, 0.33, -0.02, 0, 0, 0, { bend: -0.02 });
    P(b, 0.4, 0.2, 0.1, cloth2, 0, 0.7, -0.035, 0.06, 0, 0, { bend: -0.03 });
    P(b, 0.31, 0.21, 0.106, PL(0xf1efe9, 0.95, 'w'), 0, 0.71, -0.036, 0.06, 0, 0, { bend: -0.018 });
    // the back shell as the next row sees it
    P(b, 0.452, 0.8, 0.045, grey, 0, 0.39, 0.045, 0, 0, 0, { q: 7 });
    if (hi) {
      RS(b, 0.36, 0.245, 0.014, dkg, 0, 0.6, 0.074, 0, 0, 0, 0.018, 0.004);
      RS(b, 0.4, 0.235, 0.022, cr2, 0, 0.325, 0.084, 0, 0, 0, 0.022, 0.005);
      BX(b, 0.36, 0.004, 0.003, grey, 0, 0.235, 0.086);
      RS(b, 0.055, 0.02, 0.014, dkg, 0, 0.455, 0.095, 0, 0, 0, 0.006, 0.002);
      P(b, 0.36, 0.15, 0.045, cloth2, 0, 0.1, 0.075);
      BX(b, 0.36, 0.012, 0.012, dkg, 0, 0.176, 0.09);
      BX(b, 0.16, 0.17, 0.004, PL(0xdfe6ea, 0.4), -0.05, 0.14, 0.074, 0, 0, 0.03);
      BX(b, 0.13, 0.16, 0.006, PL(acc, 0.4), 0.07, 0.125, 0.077, 0, 0, -0.04);
      add(b, Cyl(0.011, 0.011, 0.02, 12), met, 0.19, 0.5, 0.078, Math.PI / 2);
    } else {
      BX(b, 0.36, 0.24, 0.01, dkg, 0, 0.6, 0.072);
      BX(b, 0.4, 0.23, 0.014, cr2, 0, 0.325, 0.074);
      BX(b, 0.36, 0.14, 0.03, cloth2, 0, 0.1, 0.07);
    }
    // seat belt, legs, life-vest box
    if (hi) {
      BX(g, 0.2, 0.004, 0.045, kM.blk, -0.09, 0.507, 0.03, 0, 0.3, 0.05);
      BX(g, 0.19, 0.004, 0.045, kM.blk, 0.1, 0.507, 0.02, 0, -0.35, -0.05);
      RS(g, 0.055, 0.05, 0.012, met, 0.02, 0.517, -0.01, -Math.PI / 2, 0.2, 0, 0.006, 0.002);
      BX(g, 0.2, 0.06, 0.2, dkg, 0, 0.29, 0);
    }
    for (const q of [-0.16, 0.16]) BX(g, 0.03, 0.33, 0.035, met, 0.13, 0.165, q, q > 0 ? 0.25 : -0.12);
    BX(g, 0.03, 0.02, 0.5, met, 0.13, 0.012, 0);
    return g;
  };
  const arm = hi => {
    const g = new T.Group();
    if (hi) {
      add(g, pillow(0.052, 0.4, 0.05, { n: 8 }), dkg, 0, 0.655, 0.02, -Math.PI / 2);
      RS(g, 0.04, 0.36, 0.05, grey, 0, 0.625, 0.03, -Math.PI / 2, 0, 0, 0.012, 0.004);
      add(g, Cyl(0.011, 0.011, 0.006, 12), met, 0.0, 0.68, -0.1);
    } else BX(g, 0.05, 0.06, 0.4, dkg, 0, 0.645, 0.02);
    BX(g, 0.035, 0.28, 0.06, grey, 0, 0.5, 0.17);
    return g;
  };
  const xs = [...L.side.map(x => -x), ...L.mid, ...L.side],
    A1 = [],
    A0 = [],
    R1_ = [],
    R0 = [],
    scr = [[], [], []];
  // armrest places: between the seats and at both ends of each block
  const blocks = [L.side.map(x => -x).sort((a, b) => a - b), L.mid, L.side.slice().sort((a, b) => a - b)].filter(b => b.length),
    arms = blocks.flatMap(b => [b[0] - 0.24, ...b.slice(1).map((x, i) => (x + b[i]) / 2), b[b.length - 1] + 0.24]);
  rows.forEach(z => {
    const hi = qual != 'low' && z > -5.3 && z < 2.6;
    for (const x of xs) {
      (hi ? A1 : A0).push(mat4(x, 0, z));
      // screens sit in the backs, so the last row before a wall has none in front of it
      const c = Math.cos(0.2),
        s = Math.sin(0.2),
        m = new T.Matrix4().makeRotationX(0.2).setPosition(x, 0.44 + 0.6 * c - 0.0755 * s, z + 0.2 + 0.6 * s + 0.0755 * c);
      scr[r() < 0.4 ? 0 : r() < 0.6 ? 1 : 2].push(m);
    }
    for (const x of arms) (hi ? R1_ : R0).push(mat4(x, 0, z));
  });
  if (A1.length) {
    many(seat(1), A1);
    many(arm(1), R1_);
  }
  if (A0.length) {
    many(seat(0), A0);
    many(arm(0), R0);
  }
  // screens: the moving map, a film menu, the airline's name
  const [mx_, mt_] = cvT(512, 320),
    mapM = new T.MeshBasicMaterial({ map: mt_ }),
    menuM = new T.MeshBasicMaterial({
      map: keepT(
        tex(512, 320, (x, w, h) => {
          x.fillStyle = '#10151d';
          x.fillRect(0, 0, w, h);
          x.fillStyle = '#fff';
          sans(x, 26, 700);
          x.fillText('Films', 24, 42);
          const q = rng(9);
          for (let i = 0; i < 8; i++) {
            const X = 24 + (i % 4) * 118,
              Y = 62 + ((i / 4) | 0) * 126,
              g = x.createLinearGradient(X, Y, X + 104, Y + 112);
            g.addColorStop(0, `hsl(${q() * 360},55%,${35 + q() * 20}%)`);
            g.addColorStop(1, `hsl(${q() * 360},50%,14%)`);
            x.fillStyle = g;
            x.fillRect(X, Y, 104, 112);
            x.fillStyle = 'rgba(255,255,255,.75)';
            x.beginPath();
            x.arc(X + 20 + q() * 64, Y + 24 + q() * 40, 8 + q() * 16, 0, 7);
            x.fill();
            x.fillRect(X + 10, Y + 90, 40 + q() * 40, 7);
          }
        })
      )
    }),
    nameM = new T.MeshBasicMaterial({
      map: keepT(
        tex(512, 320, (x, w, h) => {
          x.fillStyle = l.fin;
          x.fillRect(0, 0, w, h);
          x.save();
          x.translate(w * 0.5 - 65, 34);
          x.scale(130, 130);
          x.beginPath();
          x.rect(0, 0, 1, 1);
          x.clip();
          finArt[l.n](x);
          x.restore();
          x.fillStyle = h1.l > 0.75 ? '#1c2733' : '#fff';
          x.textAlign = 'center';
          x.font = l.font.replace(/\d+px/, '54px');
          x.fillText(l.t, w / 2, 236, w - 40);
          sans(x, 20, 500);
          x.fillText('Welcome on board', w / 2, 276);
        })
      )
    });
  own.push(mt_, mapM, menuM, nameM);
  U0.scr.push(mapM, menuM, nameM);
  [mapM, menuM, nameM].forEach((m, i) => {
    if (!scr[i].length) return;
    const I = new T.InstancedMesh(new T.PlaneGeometry(0.3, 0.1875), m, scr[i].length);
    scr[i].forEach((q, k) => I.setMatrixAt(k, q));
    I.frustumCulled = false;
    d.add(I);
  });
  // ---- walls at both ends, with an opening for each aisle and a curtain
  const wallAt = (z, f) => {
    const g = new T.Group();
    g.position.z = z;
    if (f < 0) g.rotation.y = Math.PI;
    d.add(g);
    const pts = [],
      dw = 0.29;
    for (let i = 0; i <= 14; i++) pts.push([wx((tp * i) / 14) - 0.03, (tp * i) / 14]);
    const sh = new T.Shape();
    sh.moveTo(-pts[0][0], 0);
    for (const a of L.aisle) {
      sh.lineTo(a - dw, 0);
      sh.lineTo(a - dw, 2.02);
      sh.lineTo(a + dw, 2.02);
      sh.lineTo(a + dw, 0);
    }
    for (const p of pts) sh.lineTo(p[0], p[1]);
    for (const p of pts.slice().reverse()) sh.lineTo(-p[0], p[1]);
    add(g, new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), cr2, 0, 0, -0.06);
    // coloured panel with the tail picture on the parts between the aisles
    const art_ = keepT(
        tex(512, 512, x => {
          x.save();
          x.scale(512, 512);
          finArt[l.n](x);
          x.restore();
        })
      ),
      am = new T.MeshStandardMaterial({ map: art_, roughness: 0.5 });
    own.push(am);
    const edge = [-wx(1.2) + 0.12, ...L.aisle.flatMap(a => [a - dw - 0.05, a + dw + 0.05]), wx(1.2) - 0.12];
    for (let i = 0; i < edge.length; i += 2) {
      const w = edge[i + 1] - edge[i],
        x = (edge[i] + edge[i + 1]) / 2;
      if (w < 0.3) continue;
      RS(g, w, 0.62, 0.02, PL(fab, 0.7, 'w'), x, 0.42, 0.02, 0, 0, 0, 0.02, 0.004);
      const q = Math.min(w - 0.1, 0.74),
        o = add(g, new T.PlaneGeometry(q, q), am, x, 1.24, 0.006);
      o.userData.keep = 1;
      RS(g, q + 0.05, q + 0.05, 0.008, met, x, 1.24, 0.003, 0, 0, 0, 0.012, 0.002);
      if (w > 1 && f > 0) {
        const t = add(g, new T.PlaneGeometry(0.62, 0.39), mapM, x, 1.84, 0.031);
        t.userData.keep = 1;
        RS(g, 0.67, 0.44, 0.03, kM.blk, x, 1.84, 0.03, 0, 0, 0, 0.012, 0.004);
      }
    }
    for (const a of L.aisle) {
      // curtain, half drawn, and the dim galley behind it
      const cu = new T.PlaneGeometry(0.34, 1.96, 30, 1),
        p = cu.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 74) * 0.022);
      cu.computeVertexNormals();
      add(g, cu, dbl(cloth2), a + 0.13, 1.0, -0.1);
      rod(g, [a - dw, 1.99, -0.1], [a + dw, 1.99, -0.1], 0.008, met);
      BX(g, 1.5, 2.2, 0.05, PL(0xaeb4b9, 0.4), a, 1.1, -1.25);
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 4; k++) {
          RS(g, 0.24, k == 0 ? 0.92 : 0.33, 0.02, PL(k ? 0xc9ced2 : 0x9aa1a7, 0.35), a - 0.27 + i * 0.27, k == 0 ? 0.52 : 0.86 + k * 0.36, -1.2, 0, 0, 0, 0.012, 0.004);
          BX(g, 0.1, 0.014, 0.02, dkg, a - 0.27 + i * 0.27, k == 0 ? 0.9 : 0.97 + k * 0.36, -1.185);
        }
      BX(g, 1.4, 0.02, 0.05, glowW, a, 2.12, -1.1).castShadow = false;
      // exit sign
      const ex = memo('exitM', () => {
          const m = new T.MeshBasicMaterial({
            map: tex(256, 96, (x, w, h) => {
              x.fillStyle = '#0b7a3b';
              x.fillRect(0, 0, w, h);
              x.fillStyle = '#eafff0';
              x.textAlign = 'center';
              x.textBaseline = 'middle';
              sans(x, 62, 800);
              x.fillText('EXIT', w / 2, h / 2 + 4);
            })
          });
          return m;
        }),
        e = add(g, new T.PlaneGeometry(0.28, 0.105), ex, a, 2.1, 0.036);
      e.userData.keep = 1;
      RS(g, 0.31, 0.135, 0.03, kM.wht, a, 2.1, 0.033, 0, 0, 0, 0.01, 0.003);
    }
  };
  wallAt(zf + 0.02, 1);
  wallAt(zb - 0.02, -1);
  clean(() => bake(d));
  let lt = 0;
  U0.tick = (s, n, f) => {
    // evening: the ceiling lights go down and turn warm
    U0.hm.intensity = lerp(1.05, 0.62, n);
    U0.hm.color.setRGB(lerp(0.92, 1, n), lerp(0.94, 0.82, n), lerp(0.97, 0.72, n));
    U0.l.intensity *= 0.9;
    U0.dome.intensity = lerp(0.9, 1.5, n);
    U0.fl.intensity = lerp(0.8, 1.3, n);
    const now = performance.now();
    if (!f && now - lt < 500) return;
    lt = now;
    cabMap(mx_, s);
    mt_.needsUpdate = true;
  };
  return sc_;
}
const li_ = l => LIV.indexOf(l) * 17 + 3;
// the map on the seat screens: where the aircraft is, its height, speed and the outside temperature
function cabMap(x, s) {
  const w = 512,
    h = 320,
    A = atm(altOf(s));
  x.fillStyle = '#0d3a5c';
  x.fillRect(0, 0, w, h);
  if (freeOn) {
    const v = gPos(s, new V3());
    try {
      drawMap(x, w, 232, { cx: v.x, cz: v.z, mpp: 62, to: trip.to, from: trip.from, f: 1, labels: 0 });
    } catch (e) {}
  } else {
    x.fillStyle = '#4d7a4a';
    x.beginPath();
    x.ellipse(300, 120, 190, 74, 0.2, 0, 7);
    x.fill();
    x.strokeStyle = '#e9eef2';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(300, 118);
    x.lineTo(392, 118);
    x.stroke();
    x.setLineDash([9, 8]);
    x.lineWidth = 3;
    x.strokeStyle = '#ffd66b';
    x.beginPath();
    x.moveTo(20, 118);
    x.lineTo(300, 118);
    x.stroke();
    x.setLineDash([]);
    const X = clamp(300 - (1500 - s.d) / 26, 24, 480);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(X + 15, 118);
    x.lineTo(X - 11, 106);
    x.lineTo(X - 5, 118);
    x.lineTo(X - 11, 130);
    x.fill();
  }
  x.fillStyle = '#0a1420';
  x.fillRect(0, 232, w, 88);
  x.textBaseline = 'middle';
  x.textAlign = 'center';
  [
    ['Height', Math.round(Math.max(0, altOf(s)) / 10) * 10 + ' m'],
    ['Speed', Math.round(s.v * 3.6) + ' km/h'],
    ['Outside', Math.round(A.T - 273) + ' °C']
  ].forEach(([a, b], i) => {
    const X = 85 + i * 171;
    x.fillStyle = '#9fb8cc';
    sans(x, 18, 500);
    x.fillText(a, X, 254);
    x.fillStyle = '#fff';
    sans(x, 29, 700);
    x.fillText(b, X, 289);
  });
}
