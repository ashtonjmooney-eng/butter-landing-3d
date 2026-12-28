// ---------- terrain ----------
const valleyH = (x, z) => {
  const ax = Math.abs(x),
    t = smooth(620, 2100, ax + fbmN(x / 300, z / 300) * 160 - 60),
    e = smooth(-6700, -8800, z),
    b = Math.max(smooth(1500, 3200, z) * smooth(560, 1900, ax), smooth(9300, 11000, z));
  let k = Math.max(t, e, b * 0.9);
  let h = k * (70 + 520 * ridge(x / 950 + 3, z / 950)) + smooth(520, 900, ax) * fbmN(x / 180 + 9, z / 180) * 26;
  // gorge for the arch dam at (850,-1500), lake behind it
  const dx = x - 850,
    dz = z + 1500,
    near = smooth(620, 330, Math.hypot(dx, dz * 0.8));
  if (near > 0) {
    const fr = smooth(260, -20, dz),
      wall = clamp((Math.abs(dx) - 26) * 1.45, 0, 150) * fr;
    let g = wall + fbmN(x / 60, z / 60) * 12 * Math.min(1, wall / 30);
    if (dz < -10) {
      const lw = 95 + Math.min(140, -dz * 0.5);
      g = clamp((Math.abs(dx) - lw) * 1.1 + 96, 40, 175);
      const back = smooth(-330, -520, dz);
      g = lerp(g, 170, back);
    }
    h = lerp(h, g, near);
  }
  const vx = x - 560,
    vz = z + 900;
  const fl = smooth(170, 90, Math.hypot(vx, vz));
  h *= 1 - fl;
  return h;
};
const cityH = (x, z) => {
  const ax = Math.abs(x),
    e = smooth(-7000, -9500, z),
    s = smooth(1500, 3400, x) * (1 - smooth(-3300, -3900, z)),
    w = smooth(1500, 3300, -x),
    b = Math.max(smooth(1400, 3400, z) * smooth(1150, 2700, ax), smooth(9300, 11000, z));
  const k = Math.max(e, s * 0.9, w, b);
  return k * (40 + 300 * ridge(x / 1300 + 11, z / 1300));
};
function terrain(p, H, snow, r) {
  const nx = 130,
    nz = 360,
    X = i => {
      const u = (i / nx) * 2 - 1;
      return Math.sign(u) * (Math.abs(u) * 1300 + Math.pow(Math.abs(u), 3.2) * 4900);
    },
    Z = j => {
      const u = j / nz;
      return 11300 - u * 21100;
    },
    pos = [],
    col = [],
    idx = [],
    c = new T.Color(),
    hs = [];
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = X(i),
        z = Z(j),
        h = H(x, z);
      hs.push(h);
      pos.push(x, h - 0.15, z);
    }
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const k = j * (nx + 1) + i,
        h = hs[k],
        x = pos[k * 3],
        z = pos[k * 3 + 2],
        sl = Math.abs((hs[k + 1] || h) - (hs[k - 1] || h)) / Math.max(20, X(Math.min(nx, i + 1)) - X(Math.max(0, i - 1))),
        q = noiseN(x / 70, z / 70);
      if (h < 6) c.setRGB(1, 1, 1);
      else if (snow && h > 250 + q * 90 - sl * 30) c.set(0xf0f4fa);
      else if (h > 150 + q * 70 || sl > 0.95) c.set(0x77756f).multiplyScalar(0.8 + q * 0.35);
      else c.set(snow ? 0x3d5e33 : 0x4d6b3c).multiplyScalar(0.75 + q * 0.5);
      if (h >= 6 && h < 60) {
        const w = new T.Color(1, 1, 1);
        c.lerp(w, smooth(40, 6, h) * 0.6);
      }
      col.push(c.r, c.g, c.b);
    }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      (i + j) % 2 ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b + 1, b, a, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new T.Mesh(g, terrMat);
  m.receiveShadow = true;
  m.renderOrder = -90;
  p.add(m);
  return m;
}
