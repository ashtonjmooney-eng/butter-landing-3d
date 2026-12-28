// ---------- the wider world: five airports on their own land, with sea between them ----------
// Every airport is built in its own local frame: the runway starts at z=-1500 and runs towards -z, with the runway surface at y=0
const SEA = -5,
  SITES = {
    city: { code: 'HCY', name: 'Harbour City', len: 3000, x: 0, z: 0, ro: 0, y: 0, rw: ['27', '09'], blurb: 'Bridge, needle tower, opera house, port' },
    valley: {
      code: 'MPL',
      name: 'Maple Suburbs',
      len: 3000,
      x: 13000,
      z: -26000,
      ro: -40,
      y: 0,
      rw: ['31', '13'],
      blurb: 'Castle, viaduct, dam, wind turbines'
    },
    island: {
      code: 'SVL',
      name: 'Santa Vela Island',
      len: 2700,
      x: -23000,
      z: -21000,
      ro: 220,
      y: 47,
      rw: ['05', '23'],
      blurb: 'Cliffside runway, hill villages, sea arches'
    },
    bay: {
      code: 'SBY',
      name: 'Southern Bay',
      len: 3200,
      x: -24500,
      z: 10500,
      ro: -70,
      y: 0,
      rw: ['34', '16'],
      blurb: 'Twin runways in the bay, container port'
    },
    lax: {
      code: 'LAX',
      name: 'Los Angeles',
      len: 3382,
      x: 18000,
      z: 6500,
      ro: 20,
      y: 31,
      rw: ['25L', '07R'],
      blurb: 'Four runways between the city and the ocean'
    }
  },
  SKEY = Object.keys(SITES);
SKEY.forEach((k, i) => {
  const s = SITES[k],
    m = -1500 - s.len / 2,
    a = (s.ro * Math.PI) / 180;
  s.i = i;
  s.a = a;
  s.M = [new T.Matrix4().makeRotationY(a).setPosition(s.x - m * Math.sin(a), s.y, s.z - m * Math.cos(a))];
  s.M.push(
    s.M[0]
      .clone()
      .multiply(new T.Matrix4().makeTranslation(0, 0, -(3000 + s.len)))
      .multiply(new T.Matrix4().makeRotationY(Math.PI))
  );
  s.I = s.M.map(q => q.clone().invert());
});
const sLen = k => (k == 'city' || k == 'valley' ? +cfg.len || 3000 : SITES[k].len),
  ownLand = k => k != 'city' && k != 'valley', // built with its own coast, also in the landing sim
  seaL = k => SEA - SITES[k].y, // sea level in the airport's frame
  noB = (a, b, c) => noiseN(a + b * 0.37, b + c);
// --- island: sea cliffs on the right, a runway shelf, then steep green hills
const isl = {
  L: -52,
  z0: -1410,
  z1: -4290,
  xl: -78,
  xr: z => 95 + 215 * smooth(-1900, -2050, z) * (1 - smooth(-3450, -3600, z)),
  shore: z =>
    335 +
    90 * (noiseN(z / 260, 3) - 0.5) +
    36 * (noiseN(z / 70, 8) - 0.5) +
    95 * Math.exp(-(((z + 2700) / 900) ** 2)) -
    1150 * smooth(-1480, -1080, z) -
    1500 * smooth(-900, 1500, z) -
    520 * smooth(-4260, -4700, z) -
    1700 * smooth(-5200, -8200, z),
  inl: (x, z) => Math.min(isl.shore(z) - x, (1 - Math.hypot((x + 2900) / 3700, (z + 3000) / 5200) * (1 + 0.12 * (fbmN(x / 900 + 4, z / 900) - 0.5))) * 3300)
};
const islandH = (x, z) => {
  const e = isl.inl(x, z),
    hc = -70 + 48 * smooth(-12, 26, e) + 10 * smooth(26, 120, e);
  const t = isl.xl - x;
  let hl = 0;
  if (t > 0) {
    const rv = ridge(x / 1500 + 7, z / 1500);
    hl =
      17 * smooth(0, 42, t) +
      0.19 * Math.max(0, t - 60) * (0.75 + 0.5 * fbmN(x / 420 + 2, z / 420)) +
      900 * Math.pow(clamp((t - 400) / 3000), 1.35) * (0.62 + 0.75 * rv) +
      (noiseN(x / 120, z / 120) - 0.5) * Math.min(t * 0.1, 22);
    const w = Math.max(smooth(-500, -1700, x), smooth(-4700, -6200, z), smooth(-900, 500, z)),
      q = 1 - Math.hypot((x + 2900) / 3700, (z + 3000) / 5200) + (fbmN(x / 700 + 3, z / 700) - 0.5) * 0.16;
    if (w > 0) hl *= lerp(1, 0.06 + 0.94 * smooth(0, 0.62, q), w);
  }
  const G = hc + (hl - hc) * smooth(60, 420, e),
    xr = isl.xr(z),
    dz = Math.max(z - isl.z0, isl.z1 - z, 0);
  if (dz <= 0) {
    if (x >= isl.xl && x <= xr) return 0;
    if (x < isl.xl) return lerp(hl, G, 0.0);
    return lerp(0, G, smooth(0, 46, x - xr));
  }
  const inn = x < isl.xl ? hl : x <= xr ? 0 : lerp(0, G, smooth(0, 46, x - xr));
  return lerp(inn, G, clamp(dz / (x < isl.xl ? 120 : 13)));
};
// --- bay: two reclaimed strips reaching into the water, the mainland behind, headlands on both sides
const box2 = (x, z, a, b, c, d) => Math.min(x - a, b - x, z - c, d - z);
const bayD = (x, z) => {
  const n = fbmN(x / 420 + 31, z / 420) - 0.5,
    sA = box2(x, z, -124, 124, -3400, -1436),
    sB = box2(x, z, -744, -496, -3700, -2286),
    mn = Math.min(-3070 - z + n * 150, (1 - Math.hypot(x / 6100, (z + 7000) / 5700)) * 5700 + n * 500),
    w = (1 - Math.hypot((x + 4150) / 1500, (z + 2700) / 3500)) * 1500 + n * 420,
    e = (1 - Math.hypot((x - 3900) / 1500, (z + 2700) / 3300)) * 1500 + n * 420,
    p = box2(x, z, 850, 1520, -3300, -1920);
  return Math.max(sA, sB, mn, w, e, p);
};
const bayStrip = (x, z) =>
  z > -3420 && Math.max(box2(x, z, -284, 284, -3600, -1276), box2(x, z, -904, -336, -3800, -2126), box2(x, z, 690, 1680, -3500, -1760)) > 0;
const bayH = (x, z) => {
  const d = bayD(x, z);
  if (d <= 0) return bayStrip(x, z) ? -Math.min(30, -d * 0.95) : -30 * smooth(0, 150, -d);
  const k = Math.max(smooth(-8600, -11500, z), smooth(3300, 5200, Math.abs(x))) * smooth(0, 900, d);
  return k * (18 + 150 * ridge(x / 1400 + 21, z / 1400));
};
// --- coastlines for the two original areas, only used in free flight. The run-in is clear of hills from both ends
const coast = (x, z, cz, rx, rz) =>
  1 -
  smooth(0.86, 1.0, Math.pow(Math.pow(Math.abs(x) / rx, 2.6) + Math.pow(Math.abs(z - cz) / rz, 2.6), 1 / 2.6) + (fbmN(x / 1300 + 17, z / 1300) - 0.5) * 0.22);
const cityF = (x, z) => {
  const m = coast(x, z, 600, 5400, 9900),
    ax = Math.abs(x),
    e = smooth(-7000, -9500, z) * smooth(1000, 2600, ax),
    s = smooth(1500, 3400, x) * (1 - smooth(-3300, -3900, z)),
    w = smooth(1500, 3300, -x),
    b = smooth(1400, 3400, z) * smooth(1150, 2700, ax),
    k = Math.max(e, s * 0.9, w, b);
  return k * (40 + 300 * ridge(x / 1300 + 11, z / 1300)) * m - (1 - m) * 38;
};
const valleyF = (x, z) => {
  const m = coast(x, z, 600, 5600, 9900),
    ax = Math.abs(x),
    t = smooth(620, 2100, ax + fbmN(x / 300, z / 300) * 160 - 60),
    e = smooth(-6700, -8800, z) * smooth(700, 2100, ax),
    k = Math.max(t * (1 - 0.0 * m), e);
  return (k * (70 + 520 * ridge(x / 950 + 3, z / 950)) + smooth(520, 900, ax) * fbmN(x / 180 + 9, z / 180) * 26) * m - (1 - m) * 38;
};
// --- Los Angeles: a flat city, a bluff and a beach to the west, brown hills to the north and the south-west. laxE: metres inland
const laxE = (x, z) => (1 - Math.pow(Math.pow(Math.abs(x) / 8200, 2.6) + Math.pow(Math.abs(z - 1800) / 8400, 2.6), 1 / 2.6)) * 8300 + (noiseN(x / 900 + 5, z / 900) - 0.5) * 130;
const laxH = (x, z) => {
  const e = laxE(x, z);
  if (e < 0) return -36 - 30 * smooth(0, 330, -e);
  const n = smooth(5000, 6700, x) * (70 + 400 * ridge(x / 1500 + 5, z / 1500)),
    s = smooth(4700, 6400, -x) * smooth(1500, -2600, z) * (50 + 210 * ridge(x / 1300 + 9, z / 1300));
  return -36 + 5 * smooth(0, 110, e) + 37 * smooth(110, 260, e) - 6 * smooth(300, 460, e) + (n + s) * smooth(300, 1500, e);
};
const siteH = { city: cityF, valley: valleyF, island: islandH, bay: bayH, lax: laxH };
// a terrain sheet on any grid of lines, with the exact mesh height available for roads and houses
function plate(p, H, xs, zs, colr, mat = terrMat) {
  const nx = xs.length,
    nz = zs.length,
    pos = [],
    col = [],
    br = [],
    idx = [],
    hs = new Float32Array(nx * nz),
    c = new T.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) hs[j * nx + i] = H(xs[i], zs[j]);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i,
        h = hs[k],
        i0 = Math.max(0, i - 1),
        i1 = Math.min(nx - 1, i + 1),
        j0 = Math.max(0, j - 1),
        j1 = Math.min(nz - 1, j + 1),
        sl = Math.hypot((hs[j * nx + i1] - hs[j * nx + i0]) / (xs[i1] - xs[i0]), (hs[j1 * nx + i] - hs[j0 * nx + i]) / (zs[j1] - zs[j0]));
      const b = colr(xs[i], zs[j], h, sl, c);
      pos.push(xs[i], h - 0.15, zs[j]);
      col.push(c.r, c.g, c.b);
      br.push(b);
    }
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i,
        b = a + nx;
      idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
  if (zs[0] < zs[nz - 1])
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = t;
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(nx * nz * 2), 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setAttribute('bare', new T.Float32BufferAttribute(br, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  m.userData.land = 1;
  m.receiveShadow = true;
  m.renderOrder = -90;
  p.add(m);
  const find = (A, v) => {
    let a = 0,
      b = A.length - 1;
    const up = A[b] > A[0];
    while (b - a > 1) {
      const q = (a + b) >> 1;
      A[q] <= v == up ? (a = q) : (b = q);
    }
    return a;
  };
  m.hAt = (x, z) => {
    const i = find(xs, x),
      j = find(zs, z),
      u = clamp((x - xs[i]) / (xs[i + 1] - xs[i])),
      v = clamp((z - zs[j]) / (zs[j + 1] - zs[j])),
      a = hs[j * nx + i],
      b = hs[j * nx + i + 1],
      d = hs[(j + 1) * nx + i],
      e = hs[(j + 1) * nx + i + 1];
    return u >= v ? a + (b - a) * u + (e - b) * v : a + (e - d) * u + (d - a) * v;
  };
  return m;
}
const lines = (...q) => {
  const s = new Set();
  for (const [a, b, st] of q)
    if (st === undefined) (s.add(a), b !== undefined && s.add(b));
    else for (let v = a; v <= b + 0.01; v += st) s.add(Math.round(v));
  return [...s].sort((a, b) => a - b);
};
// colour rules shared by the coasts: sand and rock at the water's edge, rock where it is steep, snow on high ground when asked
const coastCol = snow => (x, z, h, sl, c) => {
  const q = noiseN(x / 70, z / 70);
  if (h < -1.2) {
    c.set(h < -9 ? 0x6e7a66 : 0xcbb98d).multiplyScalar(0.85 + q * 0.25);
    return 1;
  }
  if (h < 6) {
    c.setRGB(1, 1, 1);
    return 0;
  }
  if (snow && h > 250 + q * 90 - sl * 30) c.set(0xf0f4fa);
  else if (h > 150 + q * 70 || sl > 0.95) c.set(0x77756f).multiplyScalar(0.8 + q * 0.35);
  else c.set(snow ? 0x3d5e33 : 0x4d6b3c).multiplyScalar(0.75 + q * 0.5);
  if (h < 60) c.lerp(new T.Color(1, 1, 1), smooth(40, 6, h) * 0.6);
  return 0;
};
const ocean = (() => {
  const g = new T.PlaneGeometry(180000, 180000, 60, 60);
  g.rotateX(-Math.PI / 2);
  const o = new T.Mesh(g, waterD);
  o.receiveShadow = false;
  o.renderOrder = -95;
  o.position.y = SEA;
  o.visible = false;
  noMir(o);
  wets.push(o);
  world.add(o);
  return o;
})();
// draped road: follows the ground mesh, with a small lift
const roadMats = {};
function drape(C, P, w, c, hAt, lift = 0.35) {
  const m =
      roadMats[c] ||
      (roadMats[c] = new T.MeshStandardMaterial({
        color: c,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -30,
        side: T.DoubleSide
      })),
    p = [],
    id = [],
    nn = [];
  P.forEach((q, i) => {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = ((-(b[1] - a[1]) / l) * w) / 2,
      nz = (((b[0] - a[0]) / l) * w) / 2,
      h = Math.max(hAt(q[0] - nx, q[1] - nz), hAt(q[0] + nx, q[1] + nz), hAt(q[0], q[1])) + lift;
    p.push(q[0] - nx, h, q[1] - nz, q[0] + nx, h, q[1] + nz);
    nn.push(0, 1, 0, 0, 1, 0);
    if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(id);
  const o = new T.Mesh(g, m);
  o.receiveShadow = true;
  o.castShadow = false;
  C.add(o);
  return o;
}
// houses on any slope: walls reach down into the hill, tiled roofs, framed windows, a door
const gableG = (() => {
    const s = new T.Shape();
    s.moveTo(-0.5, 0);
    s.lineTo(0, 1);
    s.lineTo(0.5, 0);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5);
    g.rotateY(Math.PI / 2);
    return g;
  })(),
  hipG = (() => {
    const g = new T.ConeGeometry(0.7072, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    g.translate(0, 0.5, 0);
    return g;
  })();
const winLit = (() => {
    const m = new T.MeshStandardMaterial({ color: 0x223448, roughness: 0.12, metalness: 0.6, emissive: 0xffc67a, emissiveIntensity: 0 });
    nightCbs.push(n => (m.emissiveIntensity = n * 1.2));
    return m;
  })(),
  whiteM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
const newHouses = () => ({ b: [], g: [], h: [], t: [], w: [], d: [] });
function house(HS, r, x, z, y0, y1, ry, w, d, h, wall, roof) {
  const ca = Math.cos(ry),
    sa = Math.sin(ry),
    pt = (u, v) => [x + u * ca + v * sa, z - u * sa + v * ca],
    H = y1 - y0 + h;
  HS.b.push([x, y0 + H / 2, z, ry, [w, H, d], wall]);
  const top = y1 + h,
    big = w / d < 1.35;
  (big ? HS.h : HS.g).push([x, top, z, ry, big ? [w * 1.12, 2.6, d * 1.12] : [w * 1.08, 2.7, d * 1.16], roof]);
  const fl = h > 5 ? 2 : 1,
    n = Math.max(2, (w / 3.3) | 0);
  for (let f = 0; f < fl; f++)
    for (let j = 0; j < n; j++)
      for (const s of [-1, 1]) {
        const u = -w / 2 + ((j + 0.5) * w) / n,
          q = pt(u, s * (d / 2 + 0.05));
        if (!f && s > 0 && j == n >> 1) {
          HS.d.push([q[0], y1 + 1.05, q[1], ry, [1.1, 2.1, 0.14], [0x2f5a4a, 0x7a3522, 0x27405f, 0x5a4632][(r() * 4) | 0]]);
          continue;
        }
        HS.t.push([q[0], y1 + 1.75 + f * 3, q[1], ry, [1.5, 1.5, 0.1], 0xf6f3ea]);
        HS.w.push([q[0], y1 + 1.75 + f * 3, q[1], ry, [1.15, 1.15, 0.16]]);
      }
  for (let f = 0; f < fl; f++)
    for (const s of [-1, 1]) {
      const q = pt(s * (w / 2 + 0.05), 0);
      HS.w.push([q[0], y1 + 1.75 + f * 3, q[1], ry + Math.PI / 2, [1.15, 1.15, 0.16]]);
    }
}
function placeHouses(C, HS, ch = 1100) {
  const u = Box(1, 1, 1);
  instChunks(C, u, whiteM, HS.b, ch);
  instChunks(C, gableG, whiteM, HS.g, ch);
  instChunks(C, hipG, whiteM, HS.h, ch);
  instChunks(C, u, whiteM, HS.t, ch, false).forEach(noMir);
  instChunks(C, u, whiteM, HS.d, ch, false).forEach(noMir);
  instChunks(C, u, winLit, HS.w, ch, false).forEach(noMir);
}
