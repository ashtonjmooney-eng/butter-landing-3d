// ---------- F-14 Tomcat. Metres, z=0 at the main wheels, nose toward -z. Below, s = metres behind the tip of the nose probe (z = TCN + s) ----------
// Real aircraft: 19.10 m long, 4.88 m tall, span 19.55 m with the wings forward (20 degrees), 11.58 m swept back (68 degrees), track 5.00 m, wheelbase 7.02 m.
// The shape was measured from a three-view drawing and Navy photographs. All tables give the shape at some stations; tcAt() draws a smooth curve through them
const TCN = -11.3;
const TS = {
  id: 'F14',
  eye: [0, 2.95, -5.98], // the pilot's
  cat: 1, // carrier aircraft: launch bar, tail hook, swing wings
  L: 19.1,
  nz: TCN,
  hw: 0.83,
  hh: 0.8,
  yc: 1.95,
  nl: 4.4,
  drop: 0.45,
  ts: 14,
  endY: 2.2,
  endR: 0.2,
  b1: 8.2,
  b2: 13,
  win: 0.5,
  winY: 2.4,
  winS: [0, 0],
  doors: [],
  cargo: [],
  // spread wing, [x, y, leading edge z, chord, thickness]
  wing: [
    [2.0, 2.36, -0.98, 3.6, 0.1],
    [3.4, 2.36, -0.47, 3.02, 0.098],
    [6.3, 2.36, 0.585, 2.13, 0.093],
    [9.2, 2.36, 1.64, 1.24, 0.09],
    [9.62, 2.36, 2.1, 0.82, 0.08]
  ],
  cut: 2,
  fin: { y0: 2.7, y1: 4.96, r: [4.05, 3.15], t: [6.7, 1.1], dorsal: 3 },
  tp: { x: 4.98, y0: 1.88, y1: 1.88, r: [3.9, 3.8], t: [6.7, 0.9] },
  eng: { x: 1.42, y: 1.9, z: -4.5, r: 0.75, l: 11 },
  belly: [-4, 5, 1.14, 2.6, 1.9],
  track: 2.5,
  hip: 1.95,
  ax: 1,
  pitch: 0,
  tr: 0.47,
  tw: 0.29,
  sp: 0.1,
  nzG: -7.02,
  nr: 0.28,
  nsp: 0.42,
  nhip: 1.25,
  ext: 0.46,
  flapT: [],
  R: 0.6,
  ta: 0.19,
  tz: 4.6,
  ty: 0.86,
  trim: 0.12,
  ge: 5,
  pv: [2.72, 0.05] // wing pivot: x, z
};
SPEC.push(TS);
// types 5 and 6: the A380 and the 747, measured in aircraft/09-jumbos.js
for (const S of JUMBO) S.nose = JUMBO_NOSE[S.id];
SPEC.push(...JUMBO);
// smooth curve through a table of rows [s, a, b, c...], without overshoot
function tcAt(tab, s) {
  let i = 1;
  const n = tab.length;
  if (s <= tab[0][0]) return tab[0].slice(1);
  if (s >= tab[n - 1][0]) return tab[n - 1].slice(1);
  while (tab[i][0] < s) i++;
  const a = tab[i - 1],
    b = tab[i],
    h = b[0] - a[0],
    t = (s - a[0]) / h,
    out = [];
  for (let k = 1; k < a.length; k++) {
    const d = (b[k] - a[k]) / h,
      e = i > 1 ? (a[k] - tab[i - 2][k]) / (a[0] - tab[i - 2][0]) : d,
      f = i < n - 1 ? (tab[i + 1][k] - b[k]) / (tab[i + 1][0] - b[0]) : d,
      m0 = e * d <= 0 ? 0 : (2 * e * d) / (e + d),
      m1 = f * d <= 0 ? 0 : (2 * f * d) / (f + d),
      t2 = t * t,
      t3 = t2 * t;
    out.push((2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * m1);
  }
  return out;
}
// front body: [s, top, bottom, half width, height of the widest point, roundness above, roundness below]
const TCF = [
    [0.34, 1.53, 1.5, 0.014, 1.515, 2, 2],
    [0.6, 1.665, 1.405, 0.135, 1.525, 2, 2],
    [1.0, 1.855, 1.3, 0.29, 1.55, 2.05, 2.1],
    [1.6, 2.095, 1.215, 0.475, 1.6, 2.1, 2.25],
    [2.2, 2.285, 1.175, 0.61, 1.65, 2.15, 2.4],
    [3.0, 2.465, 1.155, 0.73, 1.7, 2.2, 2.5],
    [3.6, 2.55, 1.15, 0.775, 1.73, 2.2, 2.6],
    [4.4, 2.62, 1.15, 0.805, 1.75, 2.2, 2.7],
    [5.4, 2.69, 1.15, 0.82, 1.76, 2.2, 2.7],
    [6.4, 2.76, 1.17, 0.83, 1.78, 2.2, 2.7],
    [7.4, 2.86, 1.22, 0.83, 1.82, 2.2, 2.7],
    [8.2, 2.95, 1.31, 0.82, 1.9, 2.2, 2.6],
    [9.2, 2.97, 1.45, 0.77, 2.0, 2.1, 2.5],
    [10.2, 2.93, 1.6, 0.7, 2.05, 2, 2.5],
    [11.5, 2.86, 1.72, 0.6, 2.1, 2, 2.5],
    [13, 2.78, 1.8, 0.46, 2.15, 2, 2.4],
    [14.5, 2.7, 1.86, 0.3, 2.2, 2, 2.4]
  ],
  // canopy: [s, half width where the glass meets the body, top of the glass]
  TCC = [
    [3.5, 0.02, 2.545],
    [3.72, 0.27, 2.62],
    [4.05, 0.41, 2.82],
    [4.4, 0.485, 3.03],
    [4.8, 0.53, 3.19],
    [5.3, 0.555, 3.295],
    [5.8, 0.56, 3.325],
    [6.4, 0.55, 3.3],
    [7.0, 0.515, 3.225],
    [7.6, 0.42, 3.1],
    [8.05, 0.24, 2.985],
    [8.3, 0.03, 2.955]
  ],
  // engine bodies: [s of the top edge, outer x, inner x, top, bottom, squareness, how far the bottom edge lies behind the top edge]
  TCE = [
    [6.0, 1.75, 0.94, 2.32, 1.24, 14, 1.5],
    [6.6, 1.82, 0.93, 2.34, 1.22, 11, 1.2],
    [7.4, 1.93, 0.91, 2.36, 1.2, 8, 0.8],
    [8.4, 2.06, 0.88, 2.4, 1.17, 6, 0.35],
    [9.4, 2.17, 0.84, 2.45, 1.15, 4.6, 0],
    [10.6, 2.28, 0.78, 2.5, 1.14, 3.6, 0],
    [12, 2.36, 0.72, 2.56, 1.14, 3, 0],
    [13.5, 2.38, 0.68, 2.66, 1.17, 2.6, 0],
    [15, 2.32, 0.68, 2.78, 1.28, 2.3, 0],
    [16.2, 2.17, 0.72, 2.8, 1.42, 2.1, 0],
    [17.0, 2.05, 0.76, 2.785, 1.53, 2, 0],
    [17.65, 1.98, 0.8, 2.76, 1.6, 2, 0]
  ],
  // the flat body between the engines with the fixed wing roots: [s, half width, edge height, top, bottom]
  TCB = [
    [6.1, 1.69, 2.31, 2.345, 2.26],
    [7.0, 2.07, 2.335, 2.52, 2.15],
    [8.5, 2.6, 2.35, 2.7, 2.0],
    [10, 3.13, 2.365, 2.78, 1.92],
    [10.75, 3.39, 2.37, 2.8, 1.9],
    [11.2, 3.5, 2.37, 2.8, 1.9],
    [11.8, 3.46, 2.37, 2.8, 1.9],
    [12.5, 3.12, 2.36, 2.79, 1.9],
    [13.2, 2.62, 2.35, 2.77, 1.9],
    [14, 2.2, 2.33, 2.73, 1.92],
    [15, 1.75, 2.3, 2.63, 1.94],
    [15.8, 1.2, 2.29, 2.55, 1.96],
    [16.4, 0.9, 2.28, 2.48, 1.98],
    [17.0, 0.82, 2.26, 2.43, 2.0],
    [17.5, 0.7, 2.25, 2.4, 2.03],
    [18.2, 0.58, 2.24, 2.36, 2.08],
    [19.0, 0.46, 2.22, 2.3, 2.14],
    [19.2, 0.4, 2.22, 2.26, 2.17]
  ];
TS.sec = (S, s) => {
  const q = tcAt(TCF, clamp(s, 0.34, 14.5));
  return { yc: (q[0] + q[1]) / 2, hh: Math.max(0.02, (q[0] - q[1]) / 2), hw: Math.max(0.02, q[2]) };
};
const spw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// a point of the front body. a = 0 on top, a = pi / 2 on the right
function tcBody(s, a, off = 0) {
  const [t, b, w, y, et, eb] = tcAt(TCF, s),
    S = Math.sin(a),
    C = Math.cos(a),
    e = 2 / (C >= 0 ? et : eb);
  return [spw(S, e) * (w + off), y + spw(C, e) * (C >= 0 ? t - y + off : y - b + off), TCN + s];
}
// the angle at which the front body has this half width, on the upper side
const tcSill = s => {
    const w = tcAt(TCC, s)[0],
      q = tcAt(TCF, s);
    return Math.asin(clamp(w / q[2]) ** (q[4] / 2));
  },
  // a point of the glass. b = -pi/2 left sill .. 0 top .. pi/2 right sill
  tcGlass = (s, b, off = 0) => {
    const [w, t] = tcAt(TCC, s),
      y = tcBody(s, tcSill(s))[1];
    return [spw(Math.sin(b), 2 / 2.25) * (w + off), y + Math.abs(Math.cos(b)) ** (2 / 2.25) * (Math.max(0, t - y) + off), TCN + s];
  };
// top of the flat body, with the back of the front body and the round engine tops blended in
const smx = (a, b, k) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / k);
  return lerp(b, a, h) + k * h * (1 - h);
};
function tcTop(x, s) {
  const [e, ye, t] = tcAt(TCB, s),
    u = Math.min(1, Math.abs(x) / e);
  let y = ye + (t - ye) * Math.pow(1 - Math.pow(u, 2.4), 0.62);
  if (s < 14.5) {
    const [ft, , w, fy, et] = tcAt(TCF, s),
      v = Math.abs(x) / w;
    if (v < 1) y = smx(y, fy + (ft - fy) * Math.pow(1 - Math.pow(v, et), 1 / et) + 0.004, 0.09 * Math.min(1, (1 - v) * 4 + 0.05));
  }
  const [o, i, nt, nb, ne] = tcAt(TCE, Math.min(17.65, s)),
    c = (o + i) / 2,
    v = (Math.abs(x) - c) / ((o - i) / 2);
  if (Math.abs(v) < 1 && s < 17.7) y = smx(y, (nt + nb) / 2 + ((nt - nb) / 2) * Math.pow(1 - Math.pow(Math.abs(v), ne), 1 / ne) + 0.004, 0.05 * Math.min(1, (1 - Math.abs(v)) * 4 + 0.05));
  return y;
}
const tcBot = (x, s) => {
  const [e, ye, , b] = tcAt(TCB, s),
    u = Math.min(1, Math.abs(x) / e);
  return ye - (ye - b) * Math.pow(1 - Math.pow(u, 2.6), 0.6);
};
// a skin through rows of points. uvf(p, row, column). The outside is the side that faces away from out(p)
function tcSkin(rows, uvf, out, o = {}) {
  const n = rows[0].length,
    p = [],
    u = [],
    id = [];
  rows.forEach((r, i) => r.forEach((q, j) => (p.push(q[0], q[1], q[2]), u.push(...uvf(q, i, j)))));
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + n;
      if (o.hole && o.hole(i, j)) continue;
      id.push(a, a + 1, b, b, a + 1, b + 1);
    }
  let d = 0;
  const A = new V3(),
    B = new V3(),
    C = new V3(),
    c = new V3();
  for (let i = 0; i < id.length; i += 3) {
    A.fromArray(p, id[i] * 3);
    B.fromArray(p, id[i + 1] * 3);
    C.fromArray(p, id[i + 2] * 3);
    c.copy(A).add(B).add(C).divideScalar(3);
    const q = out(c.x, c.y, c.z);
    B.sub(A);
    C.sub(A);
    B.cross(C);
    d += B.x * q[0] + B.y * q[1] + B.z * (q[2] || 0);
  }
  if (d < 0 != !!o.in)
    for (let i = 0; i < id.length; i += 3) {
      const t = id[i + 1];
      id[i + 1] = id[i + 2];
      id[i + 2] = t;
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  return tcWeld(g, o.crease === undefined ? 0.6 : o.crease);
}
// smooth normals across seams: points at the same place share their direction unless the surface folds there
function tcWeld(g, lim = 0.6) {
  g.computeVertexNormals();
  const p = g.attributes.position,
    n = g.attributes.normal,
    at = new Map(),
    N = n.array.slice();
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 2000) + ',' + Math.round(p.getY(i) * 2000) + ',' + Math.round(p.getZ(i) * 2000);
    at.has(k) ? at.get(k).push(i) : at.set(k, [i]);
  }
  for (const L of at.values()) {
    if (L.length < 2) continue;
    for (const i of L) {
      let x = 0,
        y = 0,
        z = 0;
      for (const j of L)
        if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > lim || N[j * 3] ** 2 + N[j * 3 + 1] ** 2 + N[j * 3 + 2] ** 2 < 0.1) {
          x += N[j * 3];
          y += N[j * 3 + 1];
          z += N[j * 3 + 2];
        }
      const l = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / l, y / l, z / l);
    }
  }
  return g;
}
// part of a thin aerofoil between two fractions of its chord, closed all round.
// sec rows: [q along the span, leading edge z, chord, thickness, height]. at(q, h, z) places a point; uv: q across, the upper side in the top half
function tcFoil(sec, c0, c1, at, uq, o = {}) {
  const N = o.n || 14,
    p = [],
    u = [],
    id = [],
    ks = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N;
    ks.push(lerp(c0, c1, c0 < 0.01 ? k * k * (1.6 - 0.6 * k) : k));
  }
  const ring = [...ks.map(c => [c, 1]), ...(c1 < 1 ? [[c1, 1], [c1, -1]] : []), ...ks.slice().reverse().map(c => [c, -1]), ...(c0 > 0.01 ? [[c0, -1], [c0, 1]] : [])],
    n = ring.length + 1;
  sec.forEach(([q, z, ch, t, y = 0]) => {
    for (let j = 0; j < n; j++) {
      const [c, sd] = ring[j % ring.length],
        cam = (o.cam === undefined ? 0.012 : o.cam) * 4 * c * (1 - c),
        h = Math.max(0.0025, naca(c) * t * ch) * sd + cam * ch - (o.droop || 0) * ch * Math.max(0, 1 - c / 0.3) ** 2;
      p.push(...at(q, y + h, z + c * ch));
      u.push(uq(q), 0.5 + sd * (0.004 + 0.492 * c));
    }
  });
  for (let i = 0; i < sec.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + n;
      id.push(a, a + 1, b, b, a + 1, b + 1);
    }
  for (const [i, f] of [
    [0, 0],
    [sec.length - 1, 1]
  ]) {
    const b = p.length / 3;
    for (let j = 0; j < n - 1; j++) {
      p.push(...p.slice((i * n + j) * 3, (i * n + j) * 3 + 3));
      u.push(0.002, 0.5);
    }
    const lo = N + 1 + (c1 < 1 ? 2 : 0);
    for (let j = 0; j < N; j++) {
      const a = b + j,
        e = b + j + 1,
        c = b + lo + N - j,
        d = b + lo + N - j - 1;
      f ? id.push(a, c, e, e, c, d) : id.push(a, e, c, e, d, c);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  // outward test: the volume of a closed body is positive
  let v = 0;
  const A = new V3(),
    B = new V3(),
    C = new V3(),
    O = new V3(p[0], p[1], p[2]);
  for (let i = 0; i < id.length; i += 3) {
    A.fromArray(p, id[i] * 3).sub(O);
    B.fromArray(p, id[i + 1] * 3).sub(O);
    C.fromArray(p, id[i + 2] * 3).sub(O);
    v += A.dot(B.cross(C));
  }
  if (v < 0)
    for (let i = 0; i < id.length; i += 3) {
      const t = id[i + 1];
      id[i + 1] = id[i + 2];
      id[i + 2] = t;
    }
  g.setIndex(id);
  return tcWeld(g, 0.75);
}
// where a wing point goes when the wing swings back by a radians: about the pivot, level
const tcSwing = (x, z, a, sd = 1) => {
  const [px, pz] = TS.pv,
    dx = Math.abs(x) - px,
    dz = z - pz,
    c = Math.cos(a),
    n = Math.sin(a);
  return [sd * (px + dx * c - dz * n), pz + dx * n + dz * c];
};
const tcMesh = (p, g, m, keep) => {
  const o = add(p, g, m);
  if (keep) o.userData.keep = 1;
  return o;
};
const tcUp = () => [0, 1],
  tcDn = () => [0, -1];
// ---- the aircraft
function buildCat(li, lo) {
  const S = TS,
    l = LIV[li],
    mt = catTex(li, lo),
    P = {},
    wheels = [],
    strobes = [],
    root = new T.Group(),
    C = { eng: [], sw: [], slat: [], flap: [], spo: [], rud: [], gear: [], door: [], sb: [] };
  PARTS.forEach(n => {
    P[n] = new T.Group();
    P[n].name = n;
    P[n].matrixAutoUpdate = false;
    root.add(P[n]);
  });
  const kd = lo ? 0.5 : 1,
    N = (n, m = 4) => Math.max(m, Math.round(n * kd)),
    gry = catPaint(l.base),
    whi = M(0xe6e7e4, { roughness: 0.42, metalness: 0.05 }),
    ti = M(0x8d867c, { metalness: 0.9, roughness: 0.38 }),
    burnt = M(0x57504a, { metalness: 0.85, roughness: 0.46 }),
    soot = M(0x1a1817, { metalness: 0.3, roughness: 0.8 }),
    duct = M(0xd2d4d2, { roughness: 0.5 }),
    blk = M(0x15171a, { roughness: 0.62 }),
    ckp = M(0x4a5054, { roughness: 0.75 }),
    red = M(0x8e1f1c, { roughness: 0.55 }),
    piv = (p, x, y, z) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.userData.keep = 1;
      p.add(g);
      return g;
    };
  // ---- front body: radome, cockpit section with its opening, and the part that runs back over the wing
  {
    const tube = (s0, s1, n, p, m, e = 1) => {
      const rows = [],
        J = N(52, 20);
      for (let i = 0; i <= n; i++) {
        const s = lerp(s0, s1, Math.pow(i / n, e)),
          a0 = s > 3.5 && s < 8.3 ? tcSill(s) : 0,
          r = [];
        for (let j = 0; j <= J; j++) r.push(tcBody(s, lerp(a0, 2 * Math.PI - a0, j / J)));
        rows.push(r);
      }
      const A = rows.map((r, i) => {
        const s = lerp(s0, s1, Math.pow(i / n, e));
        return s > 3.5 && s < 8.3 ? tcSill(s) : 0;
      });
      return tcMesh(
        p,
        tcSkin(rows, (q, i, j) => {
          const s = q[2] - TCN,
            a = lerp(A[i], 2 * Math.PI - A[i], j / J) / Math.PI;
          return a <= 1 ? [1 - s / S.L, 0.5 - a / 2] : [s / S.L, 1 - (2 - a) / 2];
        }, (x, y, z) => [x, y - 1.75, z < TCN + 1.5 ? -0.5 : 0]),
        m,
        1
      );
    };
    tube(0.34, 2.2, N(18), P.fwd, mt.fuse, 1.4);
    tube(2.2, 3.5, N(8), P.fwd, mt.fuse);
    tube(3.5, 8.3, N(34, 16), P.fwd, mt.fuse);
    tube(8.3, 14.4, N(18), P.mid, mt.fuse);
    // the probe on the tip
    add(P.fwd, Cyl(0.009, 0.02, 0.42, 10), metal, 0, 1.515, TCN + 0.16, -Math.PI / 2);
    add(P.fwd, Ball(0.024, 10), metal, 0, 1.515, TCN + 0.35).scale.set(1, 1, 2);
  }
  if (!lo) catCockpit(P, C, l, { gry, blk, ckp, piv });
  else {
    const rows = [];
    for (let i = 0; i <= 12; i++) {
      const s = lerp(3.52, 8.28, i / 12),
        r = [];
      for (let j = 0; j <= 10; j++) r.push(tcGlass(s, lerp(-Math.PI / 2, Math.PI / 2, j / 10)));
      rows.push(r);
    }
    tcMesh(P.fwd, tcSkin(rows, () => [0, 0], (x, y) => [x, y - 2.3]), glassM);
  }
  // camera pod under the nose, angle probes, scoops, gun
  {
    const pod = add(P.fwd, Lathe([[0, -0.62], [0.085, -0.6], [0.112, -0.56], [0.122, -0.48], [0.125, -0.2], [0.125, 0.1], [0.121, 0.24], [0.109, 0.37], [0.088, 0.48], [0.058, 0.57], [0.026, 0.625], [0, 0.64]], 26).rotateX(Math.PI / 2), gry, 0, 1.07, TCN + 2.75);
    pod.scale.set(1.15, 1, 1);
    add(P.fwd, Cyl(0.09, 0.09, 0.02, 24), glassM, 0, 1.07, TCN + 2.125, Math.PI / 2);
    add(P.fwd, Box(0.09, 0.14, 0.5), gry, 0, 1.17, TCN + 2.8);
    for (const s of [-1, 1]) {
      const a = tcBody(2.75, s * 1.75),
        b = tcBody(3.05, s * 1.2);
      rod(P.fwd, a, [a[0] + s * 0.17, a[1] - 0.02, a[2] - 0.05], 0.011, metal);
      add(P.fwd, Cyl(0.017, 0.017, 0.1, 10), metal, a[0] + s * 0.17, a[1] - 0.02, a[2] - 0.05, Math.PI / 2);
      rod(P.fwd, b, [b[0] + s * 0.1, b[1] + 0.02, b[2] - 0.02], 0.012, metal);
      rod(P.fwd, [b[0] + s * 0.1, b[1] + 0.02, b[2] + 0.02], [b[0] + s * 0.1, b[1] + 0.02, b[2] - 0.2], 0.012, metal);
    }
    // muzzle of the gun, on the left side only
    const q = tcBody(3.4, -1.72, -0.03);
    const mz = add(P.fwd, Lathe([[0.075, -0.45], [0.1, -0.2], [0.085, 0.3], [0.02, 0.55]], 18).rotateX(Math.PI / 2), M(0x6b6259, { metalness: 0.8, roughness: 0.45 }), q[0] + 0.03, q[1], q[2]);
    mz.scale.set(0.8, 1, 1);
    add(P.fwd, Cyl(0.06, 0.06, 0.02, 16), blk, q[0] + 0.03, q[1], q[2] - 0.445, Math.PI / 2);
    for (let i = 0; i < 6; i++) add(P.fwd, Cyl(0.016, 0.016, 0.03, 8), metal, q[0] + 0.03 + Math.cos(i * 1.047) * 0.036, q[1] + Math.sin(i * 1.047) * 0.036, q[2] - 0.45, Math.PI / 2);
    // blade aerials
    for (const [s, up] of [[8.9, 1], [2.5, 0]]) {
      const q2 = up ? tcTop(0, s) : tcAt(TCF, s)[1];
      if (up)
        add(P.mid, tcFoil([[0, 0, 0.36, 0.08], [0.24, 0.12, 0.2, 0.08]], 0, 1, (a, h, z) => [h, q2 - 0.01 + a, TCN + s + z], () => 0.5, { cam: 0, n: 6 }), gry);
    }
  }
  // ---- the flat body between the engines, in three pieces so that a crash can part them
  {
    const uvT = q => [clamp(0.5 + q[0] / 7.2), 1 - clamp((q[2] - TCN - 6) / 13.3)],
      J = N(72, 30);
    // directions of the surface at the ends of a piece come from the shape itself, so that no seam shows
    const ends = (g, f, sg, rows, cols) => {
      const p = g.attributes.position,
        n = g.attributes.normal;
      for (const i of [0, rows - 1])
        for (let j = 3; j < cols - 3; j++) {
          const k = i * cols + j,
            x = p.getX(k),
            z = p.getZ(k) - TCN,
            dx = (f(x + 0.004, z) - f(x - 0.004, z)) / 0.008,
            dz = (f(x, z + 0.004) - f(x, z - 0.004)) / 0.008,
            l = Math.hypot(dx, 1, dz);
          n.setXYZ(k, (-dx * sg) / l, sg / l, (-dz * sg) / l);
        }
      return g;
    };
    const xs = (v, e) => e * (Math.abs(v) < 0.8 ? v * 1.1 : Math.sign(v) * (0.88 + 0.12 * Math.sin(((Math.abs(v) - 0.8) / 0.2) * (Math.PI / 2))));
    const deck = (s0, s1, n, p, side = 0) => {
      const up = [],
        dn = [];
      for (let i = 0; i <= n; i++) {
        const s = lerp(s0, s1, i / n),
          e = tcAt(TCB, s)[0],
          a = [],
          b = [],
          w0 = side ? tcAt(TCF, s)[2] * 0.97 : 0;
        for (let j = 0; j <= J; j++) {
          const x = side ? side * lerp(w0, e, Math.sin(((j / J) * Math.PI) / 2)) : xs((j / J) * 2 - 1, e);
          a.push([x, tcTop(x, s), TCN + s]);
          b.push([x, tcBot(x, s), TCN + s]);
        }
        up.push(a);
        dn.push(b);
      }
      tcMesh(p, ends(tcSkin(up, uvT, tcUp), tcTop, 1, n + 1, J + 1), mt.top, 1);
      tcMesh(p, ends(tcSkin(dn, uvT, tcDn), tcBot, -1, n + 1, J + 1), mt.bot, 1);
    };
    // beside the cockpit only the wing roots; behind it the whole back
    deck(6.1, 8.31, N(18, 9), P.mid, -1);
    deck(6.1, 8.31, N(18, 9), P.mid, 1);
    deck(8.31, 14, N(40, 18), P.mid);
    deck(14, 19.2, N(30, 14), P.aft);
    const r = [];
    for (let i = 0; i <= 14; i++) r.push([lerp(-0.4, 0.4, i / 14), 0]);
    tcMesh(P.aft, tcSkin([r.map(q => [q[0], tcTop(q[0], 19.2), TCN + 19.2]), r.map(q => [q[0], tcBot(q[0], 19.2), TCN + 19.2])], () => [0.5, 0.01], () => [0, 0, 1]), burnt);
    // fuel dump pipe and tail light at the very end
    add(P.aft, Cyl(0.045, 0.05, 0.34, 14), ti, 0, 2.235, TCN + 19.28, Math.PI / 2);
    add(P.aft, Cyl(0.03, 0.03, 0.02, 12), blk, 0, 2.235, TCN + 19.455, Math.PI / 2);
    // low fences on the back, bleed air doors behind each intake, seals where the wing slides in
    for (const s of [-1, 1]) {
      for (const [x, a, b] of [[2.02, 9.3, 10.7], [0.98, 10.9, 12.7]]) {
        const pt = [];
        for (let i = 0; i <= 8; i++) pt.push(lerp(a, b, i / 8));
        const w = Math.sign(s);
        const g = tcSkin([pt.map(q => [w * x - 0.012, tcTop(w * x, q) - 0.02, TCN + q]), pt.map((q, i) => [w * x, tcTop(w * x, q) + 0.1 * Math.sin((i / 8) * Math.PI) ** 0.5, TCN + q]), pt.map(q => [w * x + 0.012, tcTop(w * x, q) - 0.02, TCN + q])], () => [0.5, 0.5], () => [1, 0], { crease: 0.9 });
        tcMesh(P.mid, g, dbl(gry));
      }
      const by = tcTop(s * 1.45, 8.35);
      add(P.mid, Box(0.62, 0.03, 0.34), blk, s * 1.42, by - 0.002, TCN + 8.3, 0.1, 0, -s * 0.1);
      const lid = add(P.mid, Box(0.62, 0.02, 0.3), gry, s * 1.42, by + 0.055, TCN + 8.16, 0.36, 0, -s * 0.1);
    }
  }
  // ---- engines: raked intakes, long bodies, nozzles
  for (const sd of [-1, 1]) {
    const X = sd < 0 ? 'L' : 'R',
      E = P['eng' + X],
      J = N(56, 24);
    const ring = (s, k = 0, sq) => {
      const [o, i, t, b, e, rk] = tcAt(TCE, s),
        c = (o + i) / 2,
        w = (o - i) / 2 - k,
        h = (t - b) / 2 - k,
        y = (t + b) / 2,
        r = [];
      for (let j = 0; j <= J; j++) {
        const a = (j / J) * 2 * Math.PI,
          ee = 2 / (sq || e),
          v = spw(Math.cos(a), ee);
        // the intake leans: its top edge slopes down toward the outside
        const lean = -0.05 * smooth(9.4, 6, s),
          u = spw(Math.sin(a), ee) * w;
        r.push([sd * (c + u + v * h * 0.1 * smooth(9.4, 6, s)), y + v * h + lean * u, TCN + s + (rk * (1 - v)) / 2]);
      }
      return r;
    };
    const ss = [6, 6.02, 6.3, 6.6, 7, 7.4, 7.9, 8.4, 8.9, 9.4, 10, 10.6, 11.3, 12, 12.7, 13.5, 14.2, 15, 15.6, 16.2, 16.7, 17.2, 17.65],
      uvN = (q, i, j) => [clamp((q[2] - TCN - 5.9) / 12), sd > 0 ? j / J : 1 - j / J],
      cen = z => tcAt(TCE, z - TCN);
    tcMesh(E, tcSkin(ss.map(s => ring(s)), uvN, (x, y, z) => { const c = cen(z); return [x - (sd * (c[0] + c[1])) / 2, y - (c[2] + c[3]) / 2]; }, { crease: 0.4 }), mt.nac, 1);
    // lip and duct
    const lip = tcSkin([ring(6), ring(5.97, 0.012), ring(6, 0.03)], () => [0.5, 0.5], () => [0, 0, -1]);
    tcMesh(E, lip, gry);
    const dr = [6, 6.4, 7, 7.8].map(s => ring(s, 0.03)),
      cx = sd * 1.4,
      rr = 0.5;
    for (const [z, k] of [[8.9, 0.5], [9.8, 1]]) {
      const b = ring(z, 0.05);
      dr.push(b.map((q, j) => { const a = (j / J) * 2 * Math.PI; return [lerp(q[0], cx + sd * Math.sin(a) * rr, k), lerp(q[1], 1.8 + Math.cos(a) * rr, k), TCN + z]; }));
    }
    tcMesh(E, tcSkin(dr, () => [0.5, 0.5], (x, y, z) => { const c = cen(z); return [x - (sd * (c[0] + c[1])) / 2, y - (c[2] + c[3]) / 2]; }, { in: 1, crease: 0.3 }), duct);
    add(E, new T.CircleGeometry(0.52, 28), blk, cx, 1.8, TCN + 9.75, 0, Math.PI);
    if (!lo) {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * 6.283;
        add(E, Box(0.05, 0.36, 0.02), burnt, cx + Math.sin(a) * 0.3, 1.8 + Math.cos(a) * 0.3, TCN + 9.7, 0, 0.5, -a);
      }
      add(E, Ball(0.13, 14), ti, cx, 1.8, TCN + 9.66).scale.set(1, 1, 1.3);
      // compression ramps hang from the roof of the intake
      for (const [z, a, d, y] of [[6.75, 0.1, 1.25, 2.2], [7.95, 0.2, 1.1, 2.06], [9.0, -0.12, 0.9, 2.0]]) add(E, Box(0.74, 0.025, d), duct, sd * 1.36, y, TCN + z, a, 0, -sd * 0.1);
      for (let i = 0; i < 6; i++) add(E, Box(0.7, 0.004, 0.012), blk, sd * 1.36, 2.02 - i * 0.004, TCN + 7.55 + i * 0.14, 0.2, 0, -sd * 0.1);
    }
    // gap between body and intake is filled by the splitter for the slow air
    add(E, Box(0.1, 0.7, 1.9), gry, sd * 0.86, 1.95, TCN + 8.0);
    // belly fins under the engines
    add(E, tcFoil([[0, 0.05, 2.95, 0.02], [0.42, 0.7, 2.1, 0.015]], 0, 1, (q, h, z) => [sd * (1.72 + q * 0.18 + h), 1.36 - q, TCN + 13.85 + z], () => 0.03, { cam: 0, n: 8 }), gry);
    // nozzle: a ring of overlapping plates that opens for the afterburner
    const nz = piv(E, sd * 1.39, 2.18, TCN + 17.62);
    nz.rotation.y = -sd * 0.017;
    C.eng.push(catNozzle(nz, sd, lo, { ti, burnt, soot }));
    // swing wing, flaps, slats, spoilers
    catWing(P, C, sd, lo, mt, { gry, piv, metal: ti, blk });
    // tail
    const tl = piv(P['tail' + X], sd * 2.2, S.tp.y0, TCN + 17.2),
      tsec = [[2.1, 14.88, 4.2, 0.05], [2.4, 15.2, 3.88, 0.05], [3.7, 16.6, 2.4, 0.042], [4.72, 17.7, 1.23, 0.034], [4.95, 18.05, 0.8, 0.03]].map(q => [q[0], TCN + q[1], q[2], q[3]]);
    tcMesh(tl, tcFoil(tsec, 0, 1, (q, h, z) => [sd * (q - 2.2), h, z - (TCN + 17.2)], q => 0.02 + (0.96 * (q - 2.1)) / 2.9, { cam: 0, n: N(12, 7) }), mt.tail);
    C['tl' + X] = tl;
    add(P['eng' + X], Cyl(0.17, 0.17, 0.05, 20), ti, sd * 2.19, S.tp.y0, TCN + 17.2, 0, 0, Math.PI / 2);
    // fin and rudder, leaning out five degrees
    const cn = 0.087,
      fb = [sd * 1.5, 2.64],
      fz = q => lerp(15.3, 18.0, q / 2.32),
      fe = q => lerp(18.5, 19.08, q / 2.32),
      frow = q => [q, TCN + fz(q), fe(q) - fz(q), lerp(0.055, 0.04, q / 2.3)],
      at = (q, h, z) => [fb[0] + sd * q * Math.sin(cn) + h * Math.cos(cn), fb[1] + q * Math.cos(cn) - sd * h * Math.sin(cn), z],
      uF = q => clamp((q + 0.05) / 2.5),
      uvF = g => {
        // art is painted from the side: across = chord, up = height; the outer face uses the left half
        const p = g.attributes.position,
          u = g.attributes.uv,
          n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) {
          const a = clamp((p.getZ(i) - TCN - 15.2) / 4),
            v = clamp((p.getY(i) - 2.6) / 2.45),
            o = n.getX(i) < 0;
          u.setXY(i, o ? a * 0.5 : 1 - a * 0.5, v);
        }
        return g;
      },
      F = P.fin;
    const rows = [-0.12, 0.15, 0.2].map(frow);
    for (const i of [0, 1]) rows[i][2] = TCN + 17.58 - rows[i][1];
    add(F, uvF(tcFoil(rows, 0, 1, at, uF, { cam: 0, n: N(12, 6) })), mt.fin);
    add(F, uvF(tcFoil([0.2, 0.8, 1.45, 1.98].map(frow), 0, 0.7, at, uF, { cam: 0, n: N(12, 6) })), mt.fin);
    const cap = [1.98, 2.18].map(frow),
      e1 = frow(2.32);
    e1[1] += 0.12;
    e1[2] -= 0.16;
    add(F, uvF(tcFoil([...cap, e1], 0, 1, at, uF, { cam: 0, n: N(12, 6) })), mt.fin);
    const r0 = frow(0.21),
      r1 = frow(1.97),
      h0 = at(0.21, 0, r0[1] + r0[2] * 0.7),
      h1 = at(1.97, 0, r1[1] + r1[2] * 0.7),
      rg = piv(F, ...h0),
      rm = new T.Mesh(uvF(tcFoil([0.21, 1.05, 1.97].map(frow), 0.7, 1, at, uF, { cam: 0, n: 6 })), mt.fin);
    rm.position.set(-h0[0], -h0[1], -h0[2]);
    rm.castShadow = rm.receiveShadow = true;
    rg.add(rm);
    C.rud.push({ g: rg, ax: new V3(...h1).sub(new V3(...h0)).normalize() });
    // small fairing in front of the fin, warning receivers on its edge
    add(F, tcFoil([[-0.06, TCN + 14.7, 2, 0.07], [0.1, TCN + 15.0, 1.2, 0.06], [0.2, TCN + 15.35, 0.5, 0.06]], 0, 1, at, () => 0.03, { cam: 0, n: 8 }), gry);
    for (const [q, k] of [[1.72, 0.05], [2.2, 0.035]]) {
      const a = at(q, 0, TCN + fe(q));
      add(F, Lathe([[0, -0.3], [k, -0.2], [k, 0.06], [0, 0.08]], 14).rotateX(Math.PI / 2), whi, a[0], a[1], a[2] + 0.02);
    }
    // lights
    const w3 = S.wing[3];
    strobes.push([add(F, Ball(0.05, 8), new T.MeshBasicMaterial({ color: new T.Color(14, 0.6, 0.3) }), at(2.3, 0, 0)[0], 4.98, TCN + 18.6), 'b']);
    catMainGear(P, C, sd, wheels, lo, { gry, whi, piv, mt });
  }
  // speed brakes: one plate on top, one below on each side of the hook
  {
    const plate = (x0, x1, s0, s1, up, k) => {
      const g = piv(P.aft, 0, up ? tcTop(0, s0) : tcBot(0, s0), TCN + s0),
        Y = up ? tcTop : tcBot,
        o = up ? 0.012 : -0.012,
        y0 = g.position.y,
        rows = q => {
          const r = [];
          for (let i = 0; i <= 8; i++) {
            const s = lerp(s0, s1, i / 8),
              c = [];
            for (let j = 0; j <= 10; j++) {
              const x = lerp(x0, x1, j / 10);
              c.push([x, Y(x, s) + q - y0, s - s0]);
            }
            r.push(c);
          }
          return r;
        };
      tcMesh(g, tcSkin(rows(o), q => [clamp(0.5 + q[0] / 7.2), 1 - clamp((q[2] + s0 - 6) / 13.3)], up ? tcUp : tcDn), up ? mt.top : mt.bot, 1);
      tcMesh(g, tcSkin(rows(-o * 1.6), () => [0.5, 0.5], up ? tcDn : tcUp), red, 1);
      for (const x of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1]) rod(g, [x, Y(x, s0 + 0.08) - y0 - o * 2.6, 0.08], [x, Y(x, s1 - 0.08) - y0 - o * 2.6, s1 - s0 - 0.08], 0.013, red);
      const w = add(P.aft, Box(x1 - x0 - 0.02, 0.01, s1 - s0 - 0.02), red, (x0 + x1) / 2, up ? tcTop(0, (s0 + s1) / 2) - 0.03 : tcBot(0, (s0 + s1) / 2) + 0.03, TCN + (s0 + s1) / 2);
      w.rotation.x = Math.atan2(Y(0, s0) - Y(0, s1), s1 - s0);
      w.visible = false;
      w.userData.keep = 1;
      C.sb.push({ g, k, w });
      return g;
    };
    plate(-0.56, 0.56, 16.55, 17.75, 1, -1);
    plate(-0.6, -0.14, 16.75, 17.7, 0, 1);
    plate(0.14, 0.6, 16.75, 17.7, 0, 1);
  }
  catHook(P, C, { piv, whi, blk, ti });
  catNoseGear(P, C, wheels, lo, l, { gry, whi, piv, blk, ti, mt });
  if (!lo) catStores(P, { gry, whi, blk, ti });
  const doors = { main: [], nose: [], slots: [], bays: [], skin: [], nth: 1.6 };
  for (const n of PARTS) bake(P[n]);
  const e = S.eng,
    pts = {
      mid: [[0, 1.75, -4], [0, 1.85, 1.5], [1.2, 2.3, 0], [-1.2, 2.3, 0], [0, 2.9, -2]],
      fwd: [[0, 1.5, TCN + 0.4], [0, 1.15, TCN + 3.4], [0, 1.17, TCN + 6.4], [0, 3.2, TCN + 5.8]],
      aft: [[0, 1.9, 3.2], [0, 2.0, 6], [0, 2.2, 7.8], [0, 2.7, 3.5]],
      fin: [[1.7, 4.95, 7.6], [-1.7, 4.95, 7.6], [1.5, 2.7, 4.2], [-1.5, 2.7, 7]],
      gearN: [[0, -0.25, S.nzG], [0, S.nhip, S.nzG]]
    };
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R';
    pts['wing' + q] = [[sd * 5.9, 2.3, 0.45], [sd * 5.9, 2.3, 2.6], [sd * 2.4, 2.2, -0.8], [sd * 2.4, 2.2, 2.4]];
    pts['tip' + q] = [[sd * 9.2, 2.34, 1.7], [sd * 9.6, 2.34, 2.9], [sd * 6.7, 2.3, 0.75], [sd * 6.7, 2.3, 2.7]];
    pts['eng' + q] = [[sd * e.x, 1.16, -2.6], [sd * e.x, 1.16, 2], [sd * 2.2, 1.7, 0], [sd * e.x, 1.6, 7.1], [sd * 1.8, 0.95, 3.6]];
    pts['tail' + q] = [[sd * 4.9, 1.88, 6.6], [sd * 4.9, 1.88, 7.5], [sd * 2.4, 1.85, 4], [sd * 2.4, 1.85, 7.7]];
    pts['gear' + q] = [[sd * S.track, -S.ext, 0], [sd * S.track, 0, 0.1], [sd * S.track, S.hip, 0]];
  }
  const com = {};
  for (const n of PARTS) {
    const c = new V3();
    pts[n].forEach(p => c.add(_a.set(...p)));
    com[n] = c.multiplyScalar(1 / pts[n].length);
  }
  com.mid.set(0, 2.1, -0.6);
  return { S, type: 4, li, root, P, inside: null, torn: null, doors, scar: null, wheels, fans: [], revs: [], spoil: [], flaps: [], strobes, pts, com, K: C };
}
