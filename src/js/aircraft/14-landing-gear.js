// ---------- retractable landing gear: skin panels fold open, the legs swing out and lock, and the big panels close again ----------
const bayMat = (() => {
  const m = new T.MeshStandardMaterial({
    map: tex(256, 256, x => {
      x.fillStyle = '#1b1d1a';
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = '#34382f';
      for (let i = 0; i < 5; i++) {
        x.fillRect(0, 18 + i * 52, 256, 9);
        x.fillRect(22 + i * 52, 0, 7, 256);
      }
      x.strokeStyle = '#5a5f52';
      x.lineWidth = 5;
      for (const y of [64, 90, 190]) {
        x.beginPath();
        x.moveTo(0, y);
        x.bezierCurveTo(90, y - 16, 160, y + 18, 256, y);
        x.stroke();
      }
      x.strokeStyle = '#8a4a22';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(0, 130);
      x.lineTo(256, 122);
      x.stroke();
      const g = x.createRadialGradient(128, 128, 20, 128, 128, 170);
      g.addColorStop(0, '#000c');
      g.addColorStop(1, '#0002');
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
    }),
    roughness: 0.9,
    side: T.DoubleSide
  });
  return m;
})();
const doorIn = (() =>
  new T.MeshStandardMaterial({
    map: tex(256, 256, x => {
      x.fillStyle = '#a9ad98';
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) {
        const g = x.createLinearGradient(0, 14 + i * 64, 0, 44 + i * 64);
        g.addColorStop(0, '#6f7364');
        g.addColorStop(0.4, '#c9ccb9');
        g.addColorStop(1, '#777b6b');
        x.fillStyle = g;
        x.fillRect(0, 14 + i * 64, 256, 30);
      }
      x.fillStyle = '#5d6154';
      for (let i = 0; i < 60; i++) x.fillRect(8 + (i % 10) * 26, 10 + ((i / 10) | 0) * 42, 3, 3);
      x.strokeStyle = '#4a4d43';
      x.lineWidth = 8;
      x.strokeRect(0, 0, 256, 256);
    }),
    roughness: 0.6,
    side: T.DoubleSide
  }))();
// a sheet that follows a surface y(x,z), pushed out by off
function skinPatch(xs, zf, Y, off, m, uvf, nx = 8, nz = 10) {
  const p = [],
    u = [],
    id = [];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const a = lerp(xs[0], xs[1], i / nx),
        [z0, z1] = zf(i / nx),
        z = lerp(z0, z1, j / nz);
      p.push(a, Y(a, z) - off, z);
      const q = uvf ? uvf(a, z) : [i / nx, j / nz];
      u.push(q[0], q[1]);
    }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      xs[1] > xs[0] ? id.push(a, a + 1, b, b, a + 1, b + 1) : id.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  g.computeVertexNormals();
  const o = new T.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  o.userData.keep = 1;
  return o;
}
function gearDoors(S, P, mt, l, lo) {
  const D = { main: [], nose: [], slots: [], bays: [] },
    [z0, z1, y0, y1, w] = S.belly,
    ym = (y0 + y1) / 2,
    h = (y1 - y0) / 2,
    zc = (z0 + z1) / 2,
    zl = (z1 - z0) / 2,
    by = (x, z) => ym - h * Math.pow(Math.max(0.0005, 1 - Math.pow(Math.abs(x) / w, 1 / 0.31) - Math.pow(Math.abs(z - zc) / zl, 1 / 0.375)), 0.31);
  const bodyP = lo ? paint(l.belly) : paint(l.belly).clone();
  if (!lo) bodyP.side = T.DoubleSide;
  // where the wheels end up when stowed
  const stow = S.tr + 0.24,
    L = S.hip - S.tr,
    sh = Math.max(0, S.track - L - stow),
    hz = ((S.ax - 1) * S.pitch) / 2 + S.tr + 0.26,
    zg = S.wz || 0, // where the wing gear stands
    xi = S.bg ? S.track - L - S.sp / 2 - S.tw / 2 : 0.09, // four legs: the wheels lie further out and the legs need not slide
    xo = Math.min(w * 0.955, S.bg ? S.track - L + S.tr + 0.24 : stow + S.tr + 0.16);
  S.gsh = S.bg ? 0 : sh;
  for (const sd of [-1, 1]) {
    const xs = [sd * xi, sd * xo],
      zf = () => [zg - hz, zg + hz];
    const bay = skinPatch([sd * (xi - 0.025), sd * (xo + 0.025)], () => [zg - hz - 0.025, zg + hz + 0.025], by, 0.016, bayMat);
    P.mid.add(bay);
    D.bays.push(bay);
    const g = new T.Group();
    g.userData.keep = 1;
    g.matrixAutoUpdate = false;
    P.mid.add(g);
    g.add(skinPatch(xs, zf, by, 0.034, bodyP, (x, z) => [x * 0.6, z * 0.6]));
    g.add(skinPatch(xs, () => [zg - hz + 0.03, zg + hz - 0.03], by, -0.03, doorIn));
    for (const z of [zg - hz * 0.6, zg, zg + hz * 0.6]) rod(g, [sd * (xi + 0.07), by(xi + 0.07, z) + 0.03, z], [sd * lerp(xi, xo, 0.55), by(lerp(xi, xo, 0.55), z) + 0.07, z], 0.03, metal, 6);
    g.children.forEach(o => (o.userData.keep = 1));
    D.main.push({ g, x: sd * xi, y: by(xi, zg) - 0.03, s: -sd });
    if (S.bg) {
      // the body gear: a long door over its wheels that closes again, and an open slot round the leg
      const b = S.bg,
        kb = b.hip / 2.85,
        hw = b.sp / 2 + S.tw / 2 + 0.1,
        x0 = sd * (b.x - hw),
        x1 = sd * Math.min(w * 0.95, b.x + hw),
        far = b.dir > 0 ? b.z + b.hip - S.tr + ((b.ax - 1) * b.pitch) / 2 + S.tr + 0.2 : zg + hz + 0.05,
        near = b.z + b.dir * 0.42 * kb,
        za = Math.min(near, far),
        zb = Math.max(near, far),
        h = new T.Group();
      const bb = skinPatch([x0, x1], () => [za, zb], by, 0.016, bayMat),
        sl = skinPatch([sd * (b.x - 0.4 * kb), sd * (b.x + 0.4 * kb)], () => [b.z - 0.4 * kb, b.z + 0.4 * kb], by, 0.03, bayMat);
      P.mid.add(bb, sl);
      D.bays.push(bb);
      D.slots.push(sl);
      h.userData.keep = 1;
      h.matrixAutoUpdate = false;
      P.mid.add(h);
      h.add(skinPatch([x0, x1], () => [za, zb], by, 0.034, bodyP, (x, z) => [x * 0.6, z * 0.6]));
      h.add(skinPatch([x0, x1], () => [za + 0.03, zb - 0.03], by, -0.03, doorIn));
      for (const t of [0.15, 0.5, 0.85]) {
        const z = lerp(za, zb, t);
        rod(h, [x1 * 0.97, by(Math.abs(x1 * 0.97), z) + 0.03, z], [lerp(x1, x0, 0.55), by(Math.abs(lerp(x1, x0, 0.55)), z) + 0.07, z], 0.03, metal, 6);
      }
      h.children.forEach(o => (o.userData.keep = 1));
      D.main.push({ g: h, x: x1, y: by(Math.abs(x1), (za + zb) / 2) - 0.03, s: sd });
    }
    // slot under the wing root for the leg itself
    const W = S.wing,
      yw = (x, z) => {
        const q = secAt(W, Math.max(W[0][0], Math.abs(x))),
          c = clamp((z - q[2]) / q[3], 0.02, 0.985);
        return q[1] - naca(c) * q[4] * q[3] * 0.92;
      },
      k = S.hip / 2.85,
      sx = [sd * w * 0.93, sd * (S.track + 0.22 * k)],
      zt = x => {
        const q = secAt(W, x);
        return q[2] + q[3] * 0.97;
      };
    const slot = skinPatch(
      sx,
      t => {
        const a = lerp(hz, 0.5 * k, smooth(0, 0.75, t)),
          xx = Math.abs(lerp(sx[0], sx[1], t));
        return [zg - a, Math.min(zg + a, zt(Math.max(W[0][0], xx)))];
      },
      (x, z) => Math.min(yw(x, z), Math.abs(x) < w * 0.99 ? by(Math.min(Math.abs(x), w * 0.985), z) + 0.25 : 9),
      0.035,
      bayMat,
      null,
      12,
      8
    );
    P['wing' + (sd < 0 ? 'L' : 'R')].add(slot);
    D.slots.push(slot);
  }
  // nose: two long panels at the front that close again, two small ones round the leg that stay open
  const fy = (x, z) => {
      return skinLow(S, z - S.nz, x);
    },
    fuv = (x, z) => {
      const s = z - S.nz,
        t = skinT(S, s, fy(x, z)) / Math.PI;
      return x > 0 ? [1 - s / S.L, 1 - (0.5 + t / 2)] : [s / S.L, 1 - t / 2];
    },
    e = S.nsp * 0.725 + 0.07,
    zr = S.nzG,
    zf = zr - S.nhip - S.nr + 0.02,
    zm = zr - S.nr * 0.95,
    ze = zr + S.nr * 1.25;
  const skin = lo ? mt.fuse : mt.fuse.clone();
  if (!lo) skin.side = T.DoubleSide;
  const nb = skinPatch([-e - 0.02, e + 0.02], () => [zf - 0.02, ze + 0.02], fy, 0.016, bayMat, null, 8, 16);
  P.gearN.add(nb);
  D.bays.push(nb);
  for (const sd of [-1, 1])
    for (const [a, b, k] of [
      [zf, zm, 0],
      [zm + 0.02, ze, 1]
    ]) {
      const g = new T.Group();
      g.userData.keep = 1;
      g.matrixAutoUpdate = false;
      P.gearN.add(g);
      g.add(skinPatch([sd * 0.008, sd * e], () => [a, b], fy, 0.032, skin, fuv, 6, 10));
      g.add(skinPatch([sd * 0.02, sd * (e - 0.01)], () => [a + 0.015, b - 0.015], fy, -0.02, doorIn, null, 6, 10));
      const zz = (a + b) / 2;
      D.nose.push({ g, x: sd * e, y: fy(e, zz) - 0.02, s: sd, stay: k });
    }
  // how far the nose leg must swing for its wheels to clear the closed panels
  let th = 1.5;
  const nl = S.nhip - S.nr;
  for (; th < 2.1; th += 0.02) {
    const y = S.nhip - nl * Math.cos(th),
      z = zr + 0.1 - nl * Math.sin(th);
    if (y - S.nr > Math.max(fy(e * 0.8, z), fy(e * 0.8, z - S.nr)) + 0.06) break;
  }
  D.nth = th;
  D.skin = lo ? [] : [bodyP, skin];
  return D;
}
// two-link side stay between the leg and the airframe
function stayLinks(S, sd, x, hip, k, y) {
  const g = new T.Group();
  g.userData.keep = 1;
  const f = k * (S.fat || 1),
    s0 = [-sd * 0.13 * k, y(1.45) - hip],
    kn = [x - sd * 0.86 * k, y(2.2)],
    s1 = [x - sd * 1.25 * k, y(2.72)],
    p0 = [x + s0[0], hip + s0[1]],
    l1 = Math.hypot(kn[0] - p0[0], kn[1] - p0[1]),
    l2 = Math.hypot(s1[0] - kn[0], s1[1] - kn[1]),
    mk = l => {
      const q = new T.Group();
      q.userData.keep = 1;
      add(q, Box(0.09 * f, 0.15 * f, l), strut);
      for (const e of [-1, 1]) add(q, Cyl(0.085 * f, 0.085 * f, 0.2 * f, 14), metal, 0, 0, (e * l) / 2, 0, 0, Math.PI / 2);
      bake(q);
      g.add(q);
      return q;
    },
    a = mk(l1),
    b = mk(l2);
  const side = Math.sign((p0[0] - s1[0]) * (kn[1] - s1[1]) - (p0[1] - s1[1]) * (kn[0] - s1[0])) || 1;
  g.userData.ik = (cx, sx, shf) => {
    const q = [x + s0[0] * cx - s0[1] * sx + shf, hip + s0[0] * sx + s0[1] * cx];
    let dx = q[0] - s1[0],
      dy = q[1] - s1[1],
      d = Math.hypot(dx, dy) || 0.01;
    dx /= d;
    dy /= d;
    const D = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.002),
      m = (l2 * l2 - l1 * l1 + D * D) / (2 * D),
      h = Math.sqrt(Math.max(0, l2 * l2 - m * m)) * side,
      K = [s1[0] + dx * m - dy * h, s1[1] + dy * m + dx * h];
    for (const [o, u, v] of [
      [a, q, K],
      [b, K, s1]
    ]) {
      o.position.set((u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0);
      _a.set(v[0] - u[0], v[1] - u[1], 0).normalize();
      o.quaternion.setFromUnitVectors(_b.set(0, 0, 1), _a);
    }
  };
  return g;
}
// a leg under the body of the A380 or the 747. It folds along the body: backward (dir 1) or forward (dir -1)
function bodyGear(S, sd, wheels) {
  const b = S.bg,
    g = mainGear({ ...S, track: b.x, hip: b.hip, ax: b.ax, pitch: b.pitch, sp: b.sp }, sd, wheels, 1),
    brace = new T.Group(),
    k = b.hip / 2.85,
    ln = stayLinks(S, -1, 0, b.hip, k, q => (b.hip * q) / 2.85);
  g.position.z = b.z;
  brace.userData.keep = 1;
  brace.position.set(sd * b.x, 0, b.z);
  brace.rotation.y = (-b.dir * Math.PI) / 2; // its x axis now points the way the leg folds
  brace.add(ln);
  ln.userData.ik(1, 0, 0);
  return { g, brace, ln, mv: g.userData.mv, tk: g.userData.tk, a: 0 };
}
const _gA = new T.Matrix4(),
  _gB = new T.Matrix4(),
  _gC = new T.Matrix4();
const hinge = (d, a) => {
  _gA.makeTranslation(d.x, d.y, 0);
  _gB.makeRotationZ(a);
  _gC.makeTranslation(-d.x, -d.y, 0);
  d.g.matrix.copy(_gA).multiply(_gB).multiply(_gC);
  d.g.matrixWorldNeedsUpdate = true;
};
function setGear(P, gr) {
  if (P.gk === gr) return;
  P.gk = gr;
  const S = P.S,
    D = P.doors,
    open = smooth(0, 0.17, gr) * (1 - smooth(0.83, 1, gr)),
    fwd = S.bg && S.bg.dir < 0, // 747: the body gear goes up first and comes down last
    w = smooth(0.15, fwd ? 0.68 : 0.86, gr),
    wb = smooth(fwd ? 0.34 : 0.15, 0.86, gr),
    out = gr > 0.004;
  for (const n of ['gearL', 'gearR']) {
    const sd = n == 'gearL' ? -1 : 1,
      g = P.P[n].children[0],
      u = g.userData,
      a = (-sd * (1 - w) * Math.PI) / 2,
      c = Math.cos(a),
      s = Math.sin(a),
      px = sd * S.track,
      py = S.hip,
      shf = -sd * S.gsh * (1 - w) * (1 - w);
    g.rotation.z = a;
    g.position.set(px - (px * c - py * s) + shf, py - (px * s + py * c), S.wz || 0);
    g.visible = out;
    const lk = gr > 0.985;
    u.ss.visible = lk && out;
    u.ln.visible = !lk && w > 0.42;
    if (!lk) u.ln.userData.ik(c, s, shf);
    if (u.body) {
      const b = u.body,
        t = ((1 - wb) * Math.PI) / 2,
        h = S.bg.hip;
      b.a = -S.bg.dir * t;
      b.g.rotation.x = b.a;
      b.g.position.set(0, h - h * Math.cos(b.a), S.bg.z - h * Math.sin(b.a));
      b.g.visible = out;
      b.brace.visible = out && wb > 0.3;
      b.ln.userData.ik(Math.cos(t), Math.sin(t), 0);
    }
  }
  {
    const g = P.P.gearN.children[0],
      a = (1 - smooth(0.19, 0.84, gr)) * D.nth,
      c = Math.cos(a),
      s = Math.sin(a),
      py = S.nhip,
      pz = S.nzG + 0.1;
    g.rotation.x = a;
    g.position.set(0, py - (py * c - pz * s), pz - (py * s + pz * c));
    g.visible = out;
  }
  D.main.forEach(d => hinge(d, d.s * open * 1.42));
  D.nose.forEach(d => hinge(d, d.s * (d.stay ? smooth(0, 0.17, gr) : open) * 1.62));
  D.slots.forEach(o => (o.visible = out));
}
