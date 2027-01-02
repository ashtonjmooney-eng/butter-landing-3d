// ---------- airport gates: the terminal front, the passenger bridge, the markings on the stand and the vehicles round the aircraft ----------
// Local frame of a terminal: x toward the runway, z along the building, y up. The front wall is at x = 22.
// Vehicles are drawn with their front toward -z and stand on y = 0.
// Only three kinds of surface (dull, painted, metal), so everything merges into few draw calls
const gtM = () =>
  memo('gtM', () => ({
    wall: M(0xd9dcde, { roughness: 0.8 }),
    wall2: M(0x9aa1a6, { roughness: 0.8 }),
    frame: M(0x4d545b, { metalness: 0.55, roughness: 0.42 }),
    alu: M(0xb9bfc4, { metalness: 0.55, roughness: 0.42 }),
    white: M(0xeceeee, { roughness: 0.5 }),
    off: M(0xd4d6d3, { roughness: 0.5 }),
    rub: M(0x17181a, { roughness: 0.8 }),
    black: M(0x24272b, { roughness: 0.8 }),
    steel: M(0x7d858c, { metalness: 0.55, roughness: 0.42 }),
    yel: M(0xe8b21e, { roughness: 0.5 }),
    red: M(0xb93222, { roughness: 0.5 }),
    org: M(0xe0641c, { roughness: 0.5 }),
    blue: M(0x2d5f8e, { roughness: 0.5 }),
    navy: M(0x23303f, { roughness: 0.8 }),
    hiv: M(0xd6e31f, { roughness: 0.8 }),
    skin: M(0xb98a68, { roughness: 0.8 }),
    floor: M(0x6c6a66, { roughness: 0.5 }),
    warm: M(0xcfc3ae, { roughness: 0.8 }),
    glow: G(0xfff0d2),
    hall: G(0x4a4132), // the back of the departure hall: dim by day, lit at night
    ceil: G(0x5a5244),
    pane: Object.assign(new T.MeshStandardMaterial({ color: 0x6f8794, metalness: 0.55, roughness: 0.06, transparent: true, opacity: 0.38, depthWrite: false }), { userData: {} }),
    van: M(0x18222b, { metalness: 0.55, roughness: 0.42 })
  }));
// a side view (points z, y) as wide as w, centred on x = 0
const gtSide = (p, pts, w, m, x = 0, b = 0.03) => {
  const s = new T.Shape();
  pts.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
  const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1 });
  g.translate(0, 0, -w / 2 + b);
  g.rotateY(-Math.PI / 2);
  return add(p, crease(g, 0.6), m, x);
};
const gtWheel = (p, x, z, r, w) => {
  const m = gtM(),
    g = memo('gtw' + r + '_' + w, () => {
      const t = Lathe([[r * 0.55, -w / 2], [r * 0.9, -w / 2], [r, -w * 0.32], [r, w * 0.32], [r * 0.9, w / 2], [r * 0.55, w / 2]], 14),
        h = Lathe([[0, -w * 0.3], [r * 0.3, -w * 0.32], [r * 0.56, -w * 0.47], [r * 0.56, w * 0.47], [r * 0.3, w * 0.32], [0, w * 0.3]], 10);
      return [t.rotateZ(Math.PI / 2), h.rotateZ(Math.PI / 2)];
    });
  add(p, g[0], m.rub, x, r, z);
  add(p, g[1], m.off, x, r, z);
};
const wheels4 = (p, x, z0, z1, r, w) => {
  for (const s of [-1, 1]) for (const z of [z0, z1]) gtWheel(p, s * x, z, r, w);
};
// hand rail along points [x,y,z], with posts of height h
const gtRail = (p, pts, h, m, posts = 1) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i],
      b = pts[i + 1],
      up = (q, k) => [q[0], q[1] + h * k, q[2]];
    rod(p, up(a, 1), up(b, 1), 0.024, m, 6);
    rod(p, up(a, 0.52), up(b, 0.52), 0.016, m, 5);
    const n = posts ? Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.3)) : 1;
    for (let k = i ? 1 : 0; k <= n; k++) {
      const q = a.map((v, j) => lerp(v, b[j], k / n));
      rod(p, q, up(q, 1), 0.02, m, 5);
    }
  }
};
// ---- people in work clothes. pose 0 stands, 1 walks, 2 signals with both arms up
function gtMan(p, x, z, ry, pose = 0) {
  const m = gtM(),
    g = new T.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  p.add(g);
  const st = pose == 1 ? 0.22 : 0.04;
  for (const s of [-1, 1]) {
    rod(g, [s * 0.09, 0.9, 0], [s * 0.1, 0.46, -s * st * 0.6], 0.078, m.navy, 6);
    rod(g, [s * 0.1, 0.48, -s * st * 0.6], [s * 0.1, 0.09, -s * st], 0.062, m.navy, 6);
    add(g, Box(0.1, 0.09, 0.27), m.rub, s * 0.1, 0.05, -s * st - 0.05);
    const sh = [s * 0.22, 1.42, 0],
      el = pose == 2 ? [s * 0.42, 1.62, -0.05] : [s * 0.29, 1.15, s * st * 0.5 + 0.03],
      ha = pose == 2 ? [s * 0.34, 1.95, -0.1] : [s * 0.27, 0.9, s * st - 0.1];
    rod(g, sh, el, 0.052, m.hiv, 6);
    rod(g, el, ha, 0.043, m.hiv, 6);
    add(g, Ball(0.05, 5), m.skin, ...ha);
    if (pose == 2) rod(g, ha, [ha[0], ha[1] + 0.42, ha[2] - 0.04], 0.025, G(0xff7a2a), 7);
  }
  add(g, pillow(0.42, 0.62, 0.25, { n: 4, q: 3.2, waist: 0.14 }), m.hiv, 0, 1.18, 0);
  add(g, Box(0.4, 0.05, 0.235), m.off, 0, 1.08, 0);
  add(g, Cyl(0.05, 0.055, 0.1, 8), m.skin, 0, 1.52, 0);
  add(g, Ball(0.105, 9).scale(0.92, 1.15, 1), m.skin, 0, 1.64, 0);
  add(g, new T.SphereGeometry(0.118, 9, 4, 0, 7, 0, 1.5).scale(0.95, 1, 1.05), pose == 2 ? m.org : m.navy, 0, 1.67, 0);
  for (const s of [-1, 1]) add(g, Cyl(0.05, 0.05, 0.04, 10), m.red, s * 0.105, 1.63, 0, 0, 0, Math.PI / 2);
}
const gtCone = (p, x, z) => {
  const m = gtM();
  add(p, Box(0.36, 0.035, 0.36), m.rub, x, 0.018, z);
  add(p, Cyl(0.03, 0.135, 0.66, 12), m.org, x, 0.36, z);
  add(p, Cyl(0.063, 0.088, 0.15, 12, true), m.white, x, 0.42, z);
};
const gtBags = (p, x0, x1, y, z0, z1, hgt, r) => {
  const m = gtM(),
    cs = [m.navy, m.black, m.red, m.blue, m.steel, m.warm];
  for (let h = 0; h < hgt; h += 0.3)
    for (let z = z0 + 0.28; z < z1 - 0.1; z += 0.5)
      for (let x = x0 + 0.33; x < x1; x += 0.66) if (r() < 0.86) add(p, Box(0.58, 0.26, 0.42), cs[(r() * 6) | 0], x + r() * 0.05, y + h + 0.14, z, 0, (r() - 0.5) * 0.3);
};
// ---- vehicles
const GSE = {
  tractor(p) {
    const m = gtM();
    gtSide(p, [[-1.55, 0.3], [-1.55, 0.86], [-1.45, 0.96], [-0.35, 1.02], [-0.3, 0.62], [0.25, 0.62], [0.3, 0.9], [1.35, 0.9], [1.45, 0.8], [1.45, 0.3]], 1.3, m.white);
    gtSide(p, [[-1.62, 0.26], [-1.62, 0.5], [1.52, 0.5], [1.52, 0.26]], 1.36, m.black, 0, 0.02);
    wheels4(p, 0.6, -1.02, 0.95, 0.33, 0.22);
    add(p, pillow(0.5, 0.44, 0.13, { n: 5 }), m.black, -0.28, 0.72, 0.05, -Math.PI / 2);
    add(p, pillow(0.5, 0.5, 0.12, { n: 5 }), m.black, -0.28, 1.0, 0.3, -0.12);
    add(p, new T.TorusGeometry(0.18, 0.018, 6, 18), m.black, -0.28, 1.12, -0.32, -0.9);
    rod(p, [-0.28, 0.8, -0.48], [-0.28, 1.12, -0.32], 0.025, m.black);
    for (const s of [-1, 1]) {
      rod(p, [s * 0.58, 0.98, -0.4], [s * 0.56, 1.92, -0.2], 0.03, m.black, 6);
      rod(p, [s * 0.58, 0.88, 0.5], [s * 0.56, 1.92, 0.46], 0.03, m.black, 6);
      add(p, Cyl(0.085, 0.085, 0.04, 14), m.glow, s * 0.45, 0.74, -1.56, Math.PI / 2);
      add(p, Box(0.12, 0.09, 0.03), m.red, s * 0.5, 0.72, 1.47);
    }
    add(p, Box(1.26, 0.05, 0.95), m.white, 0, 1.95, 0.12);
    add(p, Box(1.1, 0.75, 0.02), m.pane, 0, 1.45, -0.3, -0.2);
    add(p, Cyl(0.06, 0.07, 0.11, 10), m.org, 0.3, 2.03, 0.2);
    add(p, Box(0.16, 0.1, 0.24), m.steel, 0, 0.42, 1.62);
  },
  cart(p, r) {
    // covered baggage cart
    const m = gtM();
    add(p, Box(1.5, 0.1, 2.9), m.steel, 0, 0.5, 0);
    add(p, Box(1.56, 0.07, 2.96), m.yel, 0, 0.42, 0);
    wheels4(p, 0.62, -1, 1, 0.2, 0.14);
    for (const s of [-1, 1]) for (const z of [-1.4, 0, 1.4]) rod(p, [s * 0.72, 0.5, z], [s * 0.72, 1.85, z], 0.025, m.steel, 6);
    gtSide(p, [[-1.5, 1.83], [-1.5, 1.88], [0, 1.95], [1.5, 1.88], [1.5, 1.83]], 1.62, m.blue, 0, 0);
    for (const z of [-1.43, 1.43]) add(p, Box(1.44, 1.3, 0.03), m.blue, 0, 1.2, z);
    gtBags(p, -0.72, 0.6, 0.55, -1.35, 1.35, 0.6 + r() * 0.5, r);
    rod(p, [0, 0.42, -1.45], [0, 0.38, -2.3], 0.035, m.steel, 6);
  },
  dolly(p) {
    // roller dolly with an aluminium container
    const m = gtM();
    add(p, Box(2.3, 0.12, 1.75), m.steel, 0, 0.46, 0);
    for (let i = 0; i < 7; i++) add(p, Cyl(0.04, 0.04, 2.2, 8), m.alu, 0, 0.54, -0.72 + i * 0.24, 0, 0, Math.PI / 2);
    wheels4(p, 0.95, -0.6, 0.6, 0.2, 0.14);
    const s = new T.Shape();
    [[-1.0, 0.6], [0.56, 0.6], [1.0, 1.02], [1.0, 2.2], [-1.0, 2.2]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(p, new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }).translate(0, 0, -0.75), m.alu);
    for (const z of [-0.77, 0.77]) {
      for (const x of [-0.98, -0.25, 0.4]) add(p, Box(0.05, 1.56, 0.03), m.steel, x, 1.4, z);
      for (const y of [0.63, 1.4, 2.17]) add(p, Box(1.6, 0.05, 0.03), m.steel, -0.2, y, z);
    }
    add(p, Box(0.02, 0.35, 0.6), m.white, -1.01, 1.6, 0);
    rod(p, [0, 0.42, -0.85], [0, 0.38, -1.75], 0.035, m.steel, 6);
  },
  belt(p, r, o) {
    // belt loader: the belt rises from the back to the cargo door in front
    const m = gtM(),
      y1 = o.y;
    gtSide(p, [[-2.6, 0.36], [-2.6, 0.72], [2.6, 0.72], [2.6, 0.36]], 1.9, m.white);
    gtSide(p, [[-0.9, 0.7], [-0.98, 1.06], [-0.4, 1.1], [0.35, 1.1], [0.35, 0.7]], 0.85, m.white, -0.5);
    wheels4(p, 0.8, -1.75, 1.75, 0.36, 0.24);
    add(p, pillow(0.45, 0.42, 0.12, { n: 5 }), m.black, -0.52, 1.18, 0.05, -Math.PI / 2);
    add(p, pillow(0.45, 0.46, 0.1, { n: 5 }), m.black, -0.52, 1.4, 0.28, -0.1);
    add(p, new T.TorusGeometry(0.17, 0.018, 6, 16), m.black, -0.52, 1.45, -0.35, -0.9);
    const a = [0.42, 0.78, 3.4],
      b = [0.42, y1, -3.7];
    beam(p, a, b, 0.86, m.steel, 0.22);
    beam(p, [a[0], a[1] + 0.13, a[2]], [b[0], b[1] + 0.13, b[2]], 0.62, m.rub, 0.05);
    for (const s of [-1, 1]) {
      beam(p, [a[0] + s * 0.4, a[1] + 0.13, a[2]], [b[0] + s * 0.4, b[1] + 0.13, b[2]], 0.07, m.yel, 0.12);
      rod(p, [0.42 + s * 0.3, 0.7, -1.2], [0.42 + s * 0.3, lerp(a[1], b[1], 0.8), -2.25], 0.05, m.alu, 8);
    }
    gtRail(p, [[a[0] + 0.45, a[1] + 0.1, 2.6], [b[0] + 0.45, b[1] + 0.05, -3]], 0.7, m.yel);
    add(p, Cyl(0.13, 0.13, 0.8, 12), m.rub, 0.42, y1, -3.75, 0, 0, Math.PI / 2);
    for (const k of [0.25, 0.5, 0.78]) add(p, pillow(0.55, 0.32, 0.42, { n: 3, q: 7 }), [m.navy, m.red, m.black][(k * 4) | 0] || m.navy, 0.42, lerp(a[1], b[1], k) + 0.33, lerp(a[2], b[2], k), 0.15);
    for (const s of [-1, 1]) add(p, Cyl(0.08, 0.08, 0.04, 12), m.glow, s * 0.78, 0.58, -2.62, Math.PI / 2);
  },
  loader(p, r, o) {
    // container loader: two platforms on scissors
    const m = gtM(),
      y1 = o.y;
    gtSide(p, [[-4.1, 0.4], [-4.1, 0.95], [4.1, 0.95], [4.1, 0.4]], 2.5, m.white);
    for (const z of [-3, 1.2, 2.2, 3.2]) for (const s of [-1, 1]) gtWheel(p, s * 1.2, z, 0.42, 0.3);
    const deck = (z0, z1, y) => {
      add(p, Box(2.9, 0.26, z1 - z0), m.off, 0, y - 0.13, (z0 + z1) / 2);
      for (let z = z0 + 0.2; z < z1; z += 0.34) add(p, Cyl(0.05, 0.05, 2.5, 7), m.steel, 0, y + 0.02, z, 0, 0, Math.PI / 2);
      for (const s of [-1, 1]) add(p, Box(0.12, 0.14, z1 - z0), m.yel, s * 1.42, y + 0.05, (z0 + z1) / 2);
      for (const s of [-1, 1])
        for (const f of [-1, 1]) {
          const h = y - 1.2;
          if (h > 0.2) beam(p, [s * 0.95, 0.95, (z0 + z1) / 2 - f * 0.9], [s * 0.95, y - 0.26, (z0 + z1) / 2 + f * 0.9], 0.1, m.steel, 0.18);
        }
    };
    deck(-4.6, -2.4, y1);
    deck(-2.3, 3.6, Math.min(y1, 1.9));
    gtRail(p, [[1.36, y1, -2.5], [1.36, y1, -4.4]], 1.05, m.yel);
    gtSide(p, [[-4.5, y1 + 0.1], [-4.5, y1 + 1.0], [-3.7, y1 + 1.0], [-3.6, y1 + 0.1]], 0.7, m.black, -1.75);
    const c = new T.Group();
    c.position.set(0, Math.min(y1, 1.9) - 0.5, 1.4);
    p.add(c);
    const s = new T.Shape();
    [[-1.0, 0.6], [0.56, 0.6], [1.0, 1.02], [1.0, 2.2], [-1.0, 2.2]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(c, new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }).translate(0, 0, -0.75), m.alu);
    for (const z of [-0.77, 0.77]) for (const x of [-0.98, -0.25, 0.4]) add(c, Box(0.05, 1.56, 0.03), m.steel, x, 1.4, z);
  },
  tug(p, r, o) {
    // pushback tug with its tow bar to the nose wheel
    const m = gtM();
    gtSide(p, [[-2.9, 0.34], [-2.9, 0.98], [-2.7, 1.1], [-0.9, 1.14], [2.6, 1.14], [2.9, 1.0], [2.9, 0.34]], 2.5, m.yel, 0, 0.06);
    gtSide(p, [[-2.98, 0.3], [-2.98, 0.55], [2.98, 0.55], [2.98, 0.3]], 2.56, m.black, 0, 0.03);
    gtSide(p, [[-2.55, 1.1], [-2.35, 1.86], [-1.15, 1.86], [-1.05, 1.1]], 1.35, m.van, -0.45, 0.04);
    gtSide(p, [[-2.42, 1.84], [-2.42, 1.93], [-1.08, 1.93], [-1.08, 1.84]], 1.45, m.yel, -0.45, 0.03);
    for (const z of [-2.44, -1.1]) for (const s of [-1, 1]) rod(p, [-0.45 + s * 0.68, 1.1, z + (z < -2 ? 0 : 0.02)], [-0.45 + s * 0.68, 1.86, z + (z < -2 ? 0.14 : -0.04)], 0.035, m.yel, 6);
    for (const s of [-1, 1]) for (const z of [-1.75, 1.75]) gtWheel(p, s * 1.1, z, 0.52, 0.38);
    for (let i = 0; i < 9; i++) add(p, Box(1.7, 0.03, 0.05), m.black, 0, 1.17, 0.3 + i * 0.22);
    for (const s of [-1, 1]) for (const z of [-2.93, 2.93]) add(p, Cyl(0.09, 0.09, 0.05, 12), z < 0 ? m.glow : m.red, s * 0.95, 0.78, z, Math.PI / 2);
    add(p, Cyl(0.07, 0.08, 0.13, 10), m.org, -0.45, 2.0, -1.6);
    const L = o.bar || 4.5;
    rod(p, [0, 0.5, -3], [0, 0.42, -3 - L], 0.065, m.red, 10);
    for (const s of [-1, 1]) gtWheel(p, s * 0.3, -3 - L * 0.45, 0.17, 0.1);
    add(p, Box(0.62, 0.12, 0.16), m.red, 0, 0.42, -3 - L);
  },
  gpu(p, r, o) {
    // ground power unit with the cable to the aircraft
    const m = gtM();
    gtSide(p, [[-1.5, 0.5], [-1.5, 1.6], [-1.35, 1.72], [1.35, 1.72], [1.5, 1.6], [1.5, 0.5]], 1.5, m.org, 0, 0.04);
    add(p, Box(1.3, 0.14, 3.2), m.black, 0, 0.44, 0);
    wheels4(p, 0.66, -1, 1, 0.26, 0.18);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) add(p, Box(0.03, 0.035, 0.95), m.black, s * 0.76, 0.82 + i * 0.08, 0.6);
      add(p, Box(0.02, 0.55, 0.8), m.white, s * 0.755, 1.1, -0.65);
      add(p, Box(0.02, 0.3, 0.5), m.black, s * 0.765, 1.16, -0.65);
    }
    add(p, Cyl(0.06, 0.06, 0.3, 10), m.steel, 0.4, 1.85, 1);
    rod(p, [0, 0.42, -1.6], [0, 0.32, -2.5], 0.04, m.black, 6);
    if (o.to) {
      const c = new T.CatmullRomCurve3([[0.5, 0.75, 1.52], [0.6, 0.2, 1.9], [0.4, 0.05, 2.6], ...o.to].map(q => new V3(...q)));
      add(p, new T.TubeGeometry(c, 60, 0.035, 6), m.yel);
    }
  },
  truck(p, r, o) {
    // high-lift catering truck: the box stands at the height of the aircraft's door
    const m = gtM(),
      y = o.y - 0.15;
    gtSide(p, [[-4, 0.55], [-4, 0.85], [3.6, 0.85], [3.6, 0.55]], 1.1, m.black, 0, 0);
    gtSide(p, [[-3.95, 0.55], [-3.98, 1.35], [-3.65, 1.5], [-3.3, 2.3], [-2.2, 2.34], [-2.15, 0.55]], 2.25, m.white, 0, 0.05);
    gtSide(p, [[-3.6, 1.5], [-3.28, 2.2], [-2.55, 2.22], [-2.55, 1.5]], 2.3, m.van, 0, 0.01);
    add(p, Box(1.95, 0.78, 0.03), m.van, 0, 1.86, -3.5, -0.42);
    for (const s of [-1, 1]) {
      add(p, Cyl(0.1, 0.1, 0.05, 12), m.glow, s * 0.85, 0.95, -4.03, Math.PI / 2);
      add(p, Box(0.1, 0.3, 0.16), m.black, s * 1.26, 1.85, -3.45);
      for (const z of [2.0]) gtWheel(p, s * 0.92, z, 0.48, 0.5);
      gtWheel(p, s * 1.05, -3.0, 0.48, 0.3);
      for (const f of [-1, 1]) beam(p, [s * 0.75, 0.95, 0.9 - f * 1.7], [s * 0.75, y - 0.1, 0.9 + f * 1.7], 0.1, m.steel, 0.2);
      for (const z of [-1.6, 3.2]) rod(p, [s * 1.1, 0.7, z], [s * 1.1, 0.04, z], 0.06, m.steel, 8);
      for (const z of [-1.6, 3.2]) add(p, Cyl(0.16, 0.16, 0.05, 12), m.steel, s * 1.1, 0.03, z);
    }
    add(p, Box(2.4, 2.2, 5.6), m.white, 0, y + 1.1, 0.9);
    for (const s of [-1, 1]) for (let z = -1.7; z < 3.8; z += 0.55) add(p, Box(0.02, 2.1, 0.05), m.off, s * 1.21, y + 1.1, z);
    for (const s of [-1, 1]) add(p, Box(0.015, 0.8, 2.6), m.blue, s * 1.215, y + 1.2, 0.9);
    // the platform over the cab, with its rails
    add(p, Box(2.2, 0.1, 2.1), m.steel, 0, y, -2.95);
    gtRail(p, [[1.05, y, -1.95], [1.05, y, -3.95]], 1.05, m.yel);
    gtRail(p, [[-1.05, y, -1.95], [-1.05, y, -3.95]], 1.05, m.yel);
  },
  fuel(p, r, o) {
    // hydrant dispenser: hose from the pit, lift platform under the wing
    const m = gtM();
    gtSide(p, [[-3, 0.5], [-3.02, 1.2], [-2.75, 1.35], [-2.4, 2.1], [-1.4, 2.14], [-1.35, 0.5]], 2.1, m.white, 0, 0.05);
    gtSide(p, [[-2.7, 1.35], [-2.38, 2.0], [-1.7, 2.02], [-1.7, 1.35]], 2.15, m.van, 0, 0.01);
    add(p, Box(1.8, 0.7, 0.03), m.van, 0, 1.7, -2.6, -0.45);
    add(p, Box(1.9, 0.16, 5.8), m.black, 0, 0.62, 0);
    gtSide(p, [[-1.2, 0.7], [-1.2, 1.35], [2.8, 1.35], [2.8, 0.7]], 2.05, m.white, 0, 0.04);
    for (const s of [-1, 1]) {
      gtWheel(p, s * 0.98, -2.1, 0.42, 0.26);
      gtWheel(p, s * 0.98, 1.7, 0.42, 0.3);
      add(p, Box(0.02, 0.4, 1.1), m.steel, s * 1.03, 1.02, 0.1);
      for (let i = 0; i < 3; i++) add(p, Cyl(0.12, 0.12, 0.03, 14), m.white, s * 1.045, 1.05, -0.25 + i * 0.33, 0, 0, Math.PI / 2);
    }
    add(p, Cyl(0.42, 0.42, 0.5, 18), m.red, 0, 1.75, 0.1, 0, 0, Math.PI / 2);
    const y = Math.min(o.y - 2.1, 2.2);
    add(p, Box(1.6, 0.08, 1.6), m.steel, 0, y, 1.9);
    for (const f of [-1, 1]) for (const s of [-1, 1]) beam(p, [s * 0.6, 1.35, 1.9 - f * 0.6], [s * 0.6, y - 0.05, 1.9 + f * 0.6], 0.07, m.steel, 0.12);
    gtRail(p, [[0.78, y, 1.12], [0.78, y, 2.68], [-0.78, y, 2.68], [-0.78, y, 1.12]], 1.05, m.yel);
    for (const s of [-1, 1]) add(p, new T.TubeGeometry(new T.CatmullRomCurve3([[s * 0.4, y + 0.2, 2.5], [s * 0.45, y + 1.0, 2.7], [s * 0.4, o.y - 0.12, 2.3]].map(q => new V3(...q))), 16, 0.05, 7), m.rub);
    // the pit and its hose
    add(p, new T.TubeGeometry(new T.CatmullRomCurve3([[1.05, 0.8, 0.6], [1.7, 0.25, 0.7], [2.3, 0.08, 1.2], [2.9, 0.1, 2.1]].map(q => new V3(...q))), 24, 0.06, 7), m.rub);
    add(p, Cyl(0.34, 0.34, 0.03, 20), m.steel, 3, 0.016, 2.3);
    add(p, Cyl(0.13, 0.16, 0.3, 12), m.red, 2.95, 0.16, 2.2);
    rod(p, [3.2, 0, 2.5], [3.2, 1.5, 2.5], 0.018, m.org, 6);
    add(p, Box(0.36, 0.26, 0.012), m.org, 3.38, 1.38, 2.5);
  },
  van(p, r, o) {
    const m = gtM(),
      c = o.c || m.white;
    gtSide(p, [[-2.45, 0.42], [-2.48, 0.95], [-2.2, 1.08], [-1.45, 1.86], [-1.2, 1.94], [2.3, 1.94], [2.42, 1.8], [2.45, 0.42]], 1.86, c, 0, 0.06);
    gtSide(p, [[-1.92, 1.16], [-1.36, 1.74], [-0.5, 1.76], [-0.5, 1.12]], 1.9, m.van, 0, 0.01);
    add(p, Box(1.55, 0.84, 0.03), m.van, 0, 1.45, -1.86, -0.83);
    add(p, Box(1.4, 0.5, 0.03), m.van, 0, 1.5, 2.45);
    wheels4(p, 0.83, -1.5, 1.45, 0.34, 0.24);
    add(p, Box(1.8, 0.2, 0.12), m.black, 0, 0.55, -2.5);
    for (const s of [-1, 1]) {
      add(p, Box(0.3, 0.14, 0.04), m.glow, s * 0.68, 0.85, -2.5);
      add(p, Box(0.1, 0.36, 0.03), m.red, s * 0.82, 1.1, 2.48);
      add(p, Box(0.06, 0.18, 0.14), m.black, s * 1.02, 1.28, -1.5);
      add(p, Box(0.012, 0.12, 4), m.org, s * 0.935, 0.9, 0.2);
    }
    add(p, Box(0.9, 0.08, 0.2), m.org, 0, 1.99, -0.9);
  },
  mast(p, r, o) {
    const m = gtM(),
      h = o.h || 24;
    add(p, Box(1.2, 0.7, 1.2), m.wall2, 0, 0.35, 0);
    add(p, Cyl(0.14, 0.3, h, 10), m.alu, 0, h / 2 + 0.7, 0);
    add(p, Box(3.6, 0.12, 0.5), m.steel, 0, h + 0.7, 0);
    for (let i = 0; i < 5; i++) {
      add(p, Box(0.55, 0.42, 0.2), m.black, -1.45 + i * 0.72, h + 0.98, -0.2, 0.6);
      add(p, Box(0.48, 0.34, 0.03), m.glow, -1.45 + i * 0.72, h + 0.92, -0.3, 0.6);
    }
    for (let y = 2; y < h; y += 0.4) add(p, Box(0.3, 0.025, 0.05), m.steel, 0, y, 0.32);
  }
};
const gse = (p, n, x, z, ry, r, o = {}) => {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  p.add(g);
  GSE[n](g, r, o);
  return g;
};
// ---- one tunnel of a passenger bridge between the floor points a and b
function gtTunnel(p, a, b, w, h) {
  const m = gtM(),
    A = new V3(...a),
    B = new V3(...b),
    L = A.distanceTo(B),
    g = new T.Group();
  g.position.copy(A);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(A, B, new V3(0, 1, 0))); // -z runs to b
  p.add(g);
  const z = -L / 2;
  add(g, Box(w, 0.26, L), m.white, 0, -0.13, z);
  add(g, Box(w * 0.94, 0.02, L), m.floor, 0, 0.012, z);
  add(g, Box(w + 0.1, 0.18, L), m.white, 0, h, z);
  add(g, Box(w * 0.55, 0.12, L - 0.4), m.off, 0, h + 0.14, z);
  add(g, Box(0.12, 0.02, L - 0.6), m.glow, 0, h - 0.1, z);
  const n = Math.max(2, Math.round(L / 1.25));
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.04);
    add(g, Box(0.08, 0.95, L), m.white, x, 0.47, z);
    add(g, Box(0.08, 0.42, L), m.white, x, h - 0.28, z);
    add(g, Box(0.03, h - 1.36, L), m.pane, x, 0.95 + (h - 1.36 - 0.05) / 2, z);
    for (let i = 0; i <= n; i++) add(g, Box(0.13, h, i % n ? 0.07 : 0.24), i % n ? m.off : m.steel, x + s * 0.02, h / 2, (-L * i) / n);
    for (const y of [0.2, 0.42, 0.64]) add(g, Box(0.03, 0.05, L - 0.3), m.off, x + s * 0.05, y, z);
    add(g, Box(0.1, 0.12, L), m.steel, s * (w / 2 + 0.06), h + 0.02, z);
  }
  return { g, L };
}
// ---- the passenger bridge: rot = where it turns, door = the middle of the aircraft's door on the outside (floor height)
function gtBridge(o, q, rot, door, no) {
  const m = gtM(),
    f0 = 4.75,
    C = [door[0], door[1], door[2] + 2.75], // middle of the turning cab
    dir = new V3(C[0] - rot[0], 0, C[2] - rot[1]).normalize(),
    at = (t, y) => [lerp(rot[0], C[0], t), y === undefined ? lerp(f0, C[1], t) : y, lerp(rot[1], C[2], t)];
  // fixed walkway out of the building, on two legs
  gtTunnel(o, [21.6, 5.0, rot[1]], [rot[0] - 1.6, f0, rot[1]], 2.7, 2.75);
  for (const s of [-1, 1]) add(o, Cyl(0.16, 0.16, 4.5, 10), m.steel, 28.5, 2.25, rot[1] + s * 1.0);
  add(o, Box(0.3, 0.3, 2.6), m.steel, 28.5, 4.42, rot[1]);
  // the round room on its column
  add(o, Cyl(2.15, 2.15, 2.75, 28), m.white, rot[0], f0 + 1.3, rot[1]);
  add(o, Cyl(2.18, 2.18, 1.1, 28, true), m.van, rot[0], f0 + 1.55, rot[1]);
  for (let i = 0; i < 14; i++) add(o, Box(0.07, 1.2, 0.07), m.off, rot[0] + Math.cos((i * 6.283) / 14) * 2.19, f0 + 1.55, rot[1] + Math.sin((i * 6.283) / 14) * 2.19);
  add(o, Cyl(2.35, 2.35, 0.2, 28), m.steel, rot[0], f0 + 2.78, rot[1]);
  add(o, Cyl(2.3, 1.2, 0.45, 28), m.steel, rot[0], f0 - 0.3, rot[1]);
  add(o, Cyl(0.55, 0.62, 4.3, 18), m.wall, rot[0], 2.15, rot[1]);
  add(o, Cyl(1.0, 1.05, 0.35, 18), m.wall2, rot[0], 0.17, rot[1]);
  for (let i = 0; i < 6; i++) add(o, Box(0.42, 0.16, 0.012), i % 2 ? m.black : m.yel, rot[0] + 0.62, 0.6 + i * 0.16, rot[1], 0, Math.PI / 2);
  // three tunnels that slide into each other, the widest at the aircraft
  gtTunnel(o, at(0.1), at(0.5), 2.35, 2.45);
  gtTunnel(o, at(0.34, lerp(f0, C[1], 0.34) - 0.1), at(0.74, lerp(f0, C[1], 0.74) - 0.1), 2.62, 2.68);
  gtTunnel(o, at(0.6, lerp(f0, C[1], 0.6) - 0.2), at(0.93, lerp(f0, C[1], 0.93) - 0.2), 2.9, 2.92);
  // wheels under the outer tunnel: two hydraulic legs, a cross beam and a turning bogie
  {
    const t = 0.72,
      P = at(t),
      g = new T.Group();
    g.position.set(P[0], 0, P[2]);
    g.rotation.y = Math.atan2(-dir.x, -dir.z);
    o.add(g);
    const y = P[1] - 0.45;
    for (const s of [-1, 1]) {
      add(g, Cyl(0.24, 0.24, 2.9, 14), m.white, s * 1.78, y + 1.1, 0);
      add(g, Cyl(0.17, 0.17, y - 0.5, 14), m.alu, s * 1.78, (y + 0.9) / 2, 0);
      add(g, Cyl(0.29, 0.29, 0.14, 14), m.steel, s * 1.78, y + 2.55, 0);
      add(g, Box(0.5, 0.24, 0.5), m.steel, s * 1.55, y + 0.1, 0);
    }
    add(g, Box(3.5, 0.34, 0.5), m.steel, 0, y - 0.1, 0);
    add(g, Box(4.0, 0.42, 0.62), m.yel, 0, 1.02, 0);
    add(g, Cyl(0.4, 0.4, 0.2, 18), m.steel, 0, 0.75, 0);
    add(g, Box(1.7, 0.3, 0.8), m.yel, 0, 0.6, 0);
    for (const s of [-1, 1]) {
      gtWheel(g, s * 0.62, 0, 0.52, 0.36);
      gtWheel(g, s * 1.12, 0, 0.52, 0.36);
      for (let i = 0; i < 4; i++) add(g, Box(0.24, 0.42, 0.012), i % 2 ? m.black : m.yel, s * (1.08 + i * 0.24), 1.02, -0.32);
      // guard bars round the wheels
      gtRail(g, [[s * 1.5, 0.12, -0.95], [s * 1.5, 0.12, 0.95]], 0.55, m.yel);
    }
  }
  // cable trays and the loops of hanging cable
  for (const s of [-1, 1]) {
    const n = new V3(-dir.z, 0, dir.x).multiplyScalar(s * 1.52);
    for (let i = 0; i < 9 && s > 0; i++) {
      const a = at(0.12 + i * 0.053),
        b = at(0.12 + (i + 1) * 0.053),
        P = (v, y) => new V3(v[0] + n.x, v[1] + y, v[2] + n.z);
      add(o, new T.TubeGeometry(new T.CatmullRomCurve3([P(a, 2.35), P(at(0.133 + i * 0.053), 1.35), P(at(0.16 + i * 0.053), 1.35), P(b, 2.35)]), 14, 0.035, 5), m.rub);
    }
  }
  // the cab turns to the aircraft: a round back, windows, and the folding hood against the door
  const cy = C[1] - 0.2,
    c = new T.Group();
  c.position.set(C[0], cy, C[2]);
  o.add(c);
  add(c, Cyl(2.05, 2.05, 0.3, 24), m.white, 0, -0.15, 0);
  add(c, Cyl(2.1, 2.1, 0.2, 24), m.white, 0, 2.95, 0);
  add(c, new T.CylinderGeometry(2.0, 2.0, 2.85, 22, 1, true, -1.05, 2.1), dbl(m.white), 0, 1.4, 0);
  add(c, Box(3.7, 0.3, 1.9), m.white, 0, -0.15, -1.0);
  add(c, Box(3.7, 0.22, 1.9), m.white, 0, 2.95, -1.0);
  for (const s of [-1, 1]) {
    add(c, Box(0.1, 1.0, 1.9), m.white, s * 1.8, 0.5, -1.0);
    add(c, Box(0.04, 1.4, 1.8), m.pane, s * 1.8, 1.7, -1.0);
    add(c, Box(0.1, 0.5, 1.9), m.white, s * 1.8, 2.65, -1.0);
    for (const z of [-0.08, -1.0, -1.92]) add(c, Box(0.14, 2.9, 0.1), m.steel, s * 1.8, 1.4, z);
  }
  // hood: five folds, each a little smaller, leaning on the fuselage
  for (let i = 0; i < 6; i++) {
    const z = -1.98 - i * 0.15,
      k = i % 2 ? 0 : 0.09;
    for (const s of [-1, 1]) add(c, Box(0.3 - k, 2.7, 0.13), m.rub, s * (1.68 + k / 2), 1.42, z + (i > 3 ? 0.03 : 0));
    add(c, Box(3.66 - k * 2, 0.32 - k, 0.13), m.rub, 0, 2.86 - k / 2, z - (i > 3 ? 0.04 : 0));
  }
  add(c, Box(3.3, 0.16, 0.95), m.steel, 0, -0.1, -2.4);
  add(c, Box(3.3, 0.14, 0.1), m.rub, 0, -0.08, -2.9);
  add(c, Box(0.9, 1.15, 0.3), m.off, -1.2, 0.58, -1.6);
  add(c, Box(0.7, 0.25, 0.32), m.black, -1.2, 1.22, -1.62, 0.4);
  add(c, Box(1.4, 0.02, 1.2), m.glow, 0, 2.82, -0.8);
  for (const s of [-1, 1]) {
    add(c, Box(0.3, 0.22, 0.16), m.black, s * 1.45, 3.16, -1.8, 0.5);
    add(c, Box(0.24, 0.16, 0.03), m.glow, s * 1.45, 3.12, -1.9, 0.5);
  }
  add(c, Cyl(0.09, 0.1, 0.16, 10), m.org, 0, 3.12, 0);
  add(c, Box(1.1, 0.8, 1.0), m.off, 0.3, -0.75, -0.4); // power and air box under the cab
  add(c, new T.TorusGeometry(0.42, 0.075, 8, 22), m.yel, 0.3, -0.75, 0.2);
  // stairs from the cab down to the stand, straight away from the aircraft
  {
    const x0 = C[0] + 2.55,
      z0 = C[2] + 0.2,
      n = Math.max(8, Math.round(cy / 0.2)),
      Z = i => z0 + 0.6 + i * 0.27,
      Y = i => cy * (1 - i / n);
    add(o, Box(1.3, 0.1, 1.3), m.steel, x0 - 0.05, cy - 0.05, z0);
    for (let i = 1; i < n; i++) add(o, Box(0.95, 0.04, 0.28), m.steel, x0, Y(i), Z(i));
    for (const s of [-1, 1]) {
      beam(o, [x0 + s * 0.5, cy - 0.12, Z(0)], [x0 + s * 0.5, 0.05, Z(n)], 0.05, m.white, 0.24);
      gtRail(o, [[x0 + s * 0.5, cy, Z(0)], [x0 + s * 0.5, 0.1, Z(n)]], 0.95, m.yel);
      rod(o, [x0 + s * 0.48, 0, Z(0)], [x0 + s * 0.48, cy - 0.1, Z(0)], 0.05, m.steel, 8);
      gtWheel(o, x0 + s * 0.35, Z(n) - 0.1, 0.12, 0.08);
    }
    gtRail(o, [[x0 + 0.55, cy, z0 + 0.6], [x0 + 0.55, cy, z0 - 0.6], [x0 - 0.6, cy, z0 - 0.6]], 0.95, m.yel);
  }
  // number on the round room
  const sg = gtSign(no, '#e9b52a', '#15181c', 2.2, 1.1);
  sg.position.set(rot[0] + 2.32, f0 + 2.25 + 1.2, rot[1]);
  sg.rotation.y = Math.PI / 2;
  o.add(sg);
}
// a lit sign, one texture for each text
const gtSigns = {};
function gtSign(s, bg, fg, w, h) {
  const k = s + bg + w,
    m =
      gtSigns[k] ||
      (gtSigns[k] = new T.MeshBasicMaterial({
        color: 0xd8d8d8,
        map: tex(256, Math.round((256 * h) / w), (x, W, H) => {
          x.fillStyle = bg;
          x.fillRect(0, 0, W, H);
          x.fillStyle = fg;
          x.font = `bold ${H * 0.74}px Arial`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(s, W / 2, H * 0.55, W * 0.92);
        })
      })),
    o = new T.Mesh(memo('sg' + w + '_' + h, () => new T.PlaneGeometry(w, h)), m);
  o.userData.keep = 1;
  return o;
}
// ---- the building: service level, glass departure hall with a room behind it, and a wide roof edge
// ---- three roofs, so that no two airports share a terminal
const gtPlant = (o, m, y, z) => {
  add(o, Box(5, 1.9, 8), m.alu, -9, y + 0.7, z);
  for (let i = 0; i < 2; i++) {
    add(o, Cyl(1.05, 1.05, 0.35, 18), m.steel, -9, y + 1.75, z - 2 + i * 4);
    add(o, Cyl(0.9, 0.9, 0.05, 18), m.black, -9, y + 1.95, z - 2 + i * 4);
  }
  for (let i = 0; i < 7; i++) add(o, Box(0.06, 1.2, 0.7), m.frame, -6.48, y + 0.8, z - 3 + i);
  beam(o, [-9, y + 0.5, z + 4], [-9, y + 0.4, z + 12], 1.1, m.alu, 0.7);
};
const gtEnds = (o, L, m, y0, y1) => {
  for (const s of [-1, 1]) {
    add(o, Box(29, y1 - y0, 0.12), m.pane, 7.5, (y0 + y1) / 2, (s * L) / 2);
    for (let x = -7; x < 22; x += 3) add(o, Box(0.09, y1 - y0, 0.3), m.frame, x, (y0 + y1) / 2, (s * L) / 2);
  }
};
const gtRoofs = [
  // Harbour City: one long wave
  (o, L, m, n, dz, y0, y1) => {
    const X = 22,
      z0 = -L / 2,
      z1 = L / 2;
    // roof: a long shallow curve with standing seams, a deep eave on ribs, plant on top
    const rf = (y, t = 0.34) => {
        const s = new T.Shape(),
          E = 27.4;
        s.moveTo(-26, 12.9 + y);
        s.quadraticCurveTo(2, 21 + y, E, 14.6 + y);
        s.lineTo(E, 14.6 + y - t * 0.5);
        s.quadraticCurveTo(2, 21 + y - t * 1.6, -26, 12.9 + y - t);
        return s;
      },
      top = x => {
        const t = (x + 26) / 53.4;
        return (1 - t) * (1 - t) * 12.9 + 2 * t * (1 - t) * 21 + t * t * 14.6;
      };
    add(o, crease(new T.ExtrudeGeometry(rf(0), { depth: L + 7, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -L / 2 - 3.5), 0.5), m.white);
    for (let z = -L / 2 - 3; z <= L / 2 + 3; z += 2.4)
      for (let k = 0; k < 8; k++) {
        const a = -26 + k * 6.67,
          b = a + 6.67;
        beam(o, [a, top(a) + 0.03, z], [b, top(b) + 0.03, z], 0.05, m.off, 0.09);
      }
    add(o, Box(0.35, 0.42, L + 7), m.alu, 27.45, 14.45, 0);
    for (let i = 0; i <= n / 2; i++) {
      const z = z0 + i * 2 * dz;
      beam(o, [X - 0.2, y1 - 0.2, z], [27.1, 14.35, z], 0.16, m.frame, 0.34);
      rod(o, [X + 0.1, 11.4, z], [25.2, 13.95, z], 0.06, m.frame, 8);
    }
    add(o, Box(5.2, 0.08, L), m.white, 24.6, 14.12, 0, 0, 0, 0.07);
    for (const s of [-1, 1]) {
      // glazed gable
      add(o, Box(43, 3.4, 0.3), m.wall2, 0, 14.6, (s * L) / 2 - s * 0.5);
      add(o, Box(29, y1 - y0, 0.12), m.pane, 7.5, (y0 + y1) / 2, (s * L) / 2);
      for (let x = -7; x < 22; x += 3) add(o, Box(0.09, y1 - y0, 0.3), m.frame, x, (y0 + y1) / 2, (s * L) / 2);
    }
    for (let z = z0 + 14; z < z1 - 8; z += 27) {
      const y = top(-9);
      add(o, Box(5, 1.9, 8), m.alu, -9, y + 0.7, z);
      for (let i = 0; i < 2; i++) {
        add(o, Cyl(1.05, 1.05, 0.35, 18), m.steel, -9, y + 1.75, z - 2 + i * 4);
        add(o, Cyl(0.9, 0.9, 0.05, 18), m.black, -9, y + 1.95, z - 2 + i * 4);
      }
      for (let i = 0; i < 7; i++) add(o, Box(0.06, 1.2, 0.7), m.frame, -6.48, y + 0.8, z - 3 + i);
      beam(o, [-9, y + 0.5, z + 4], [-9, y + 0.4, z + 12], 1.1, m.alu, 0.7);
      add(o, Box(9, 0.35, 3.2), m.frame, 7, top(7) + 0.12, z + 6, 0, 0, -0.06);
      add(o, Box(8.6, 0.38, 2.8), m.van, 7, top(7) + 0.14, z + 6, 0, 0, -0.06);
    }
  },
  // Maple Suburbs: a row of pitched roofs on timber
  (o, L, m, n, dz, y0, y1) => {
    const N = 16,
      w = (L + 4) / N,
      tim = M(0x9b6b40, { roughness: 0.8 }),
      sl = M(0x4c5358, { roughness: 0.8 }),
      up = [],
      lo = [],
      Y = 13.3,
      R = 18.4;
    for (let i = 0; i < N; i++) {
      const z = -(L + 4) / 2 + i * w;
      up.push([z, Y + 0.4], [z + w / 2, R + 0.4]);
      lo.push([z, Y], [z + w / 2, R]);
    }
    up.push([(L + 4) / 2, Y + 0.4]);
    lo.push([(L + 4) / 2, Y]);
    gtSide(kitAt(o, 0.7, 0), [...up, ...lo.reverse()], 53.6, sl, 0, 0);
    for (let i = 0; i < N; i++) {
      const z = -(L + 4) / 2 + i * w,
        c = z + w / 2;
      // gable of glass at the front, boards at the back
      gtSide(kitAt(o, 22, 0), [[z + 0.2, Y], [c, R - 0.1], [z + w - 0.2, Y]], 0.05, m.pane, 0, 0);
      gtSide(kitAt(o, -22, 0), [[z, Y - 0.2], [c, R], [z + w, Y - 0.2]], 0.3, tim, 0, 0);
      for (const k of [-0.25, 0, 0.25]) add(o, Box(0.14, (R - Y) * (1 - Math.abs(k) * 2), 0.09), m.frame, 22, Y + ((R - Y) * (1 - Math.abs(k) * 2)) / 2, c + k * w);
      // glued beams: along both slopes at the front edge, on slanting posts
      for (const s of [-1, 1]) {
        beam(o, [27.2, Y - 0.25, c + (s * w) / 2], [27.2, R - 0.2, c], 0.34, tim, 0.62);
        beam(o, [22.1, Y - 0.25, c + (s * w) / 2], [22.1, R - 0.2, c], 0.26, tim, 0.42);
        // seams of the metal roof
        for (let X = -25; X < 27; X += 2.6) beam(o, [X, Y + 0.44, c + (s * w) / 2], [X, R + 0.44, c], 0.06, sl, 0.1);
      }
      beam(o, [21.6, 4.9, z], [27.1, Y - 0.3, z], 0.4, tim, 0.5);
      beam(o, [21.8, Y - 0.35, z], [27.3, Y - 0.35, z], 0.34, tim, 0.5);
      add(o, Box(53, 0.12, 0.7), m.alu, 0.7, Y + 0.44, z);
      if (i % 4 == 1) {
        add(o, Box(3.4, 1.7, 3), m.alu, -12, Y + 2.4, z);
        add(o, Cyl(0.9, 0.9, 0.3, 16), m.black, -12, Y + 3.4, z);
      }
    }
    add(o, Box(30, 0.3, L), tim, 6.4, y1 + 0.02, 0);
    gtEnds(o, L, m, y0, y1);
  },
  // Southern Bay: white shells that open toward the aircraft
  (o, L, m, n, dz, y0, y1) => {
    const N = 8,
      w = (L + 3) / N,
      hgt = x => lerp(2.2, 7.6, smooth(-26, 28, x)),
      Y = 13.3;
    for (let i = 0; i < N; i++) {
      const c = -(L + 3) / 2 + (i + 0.5) * w,
        g = new T.BoxGeometry(56, 0.45, w - 0.5, 14, 1, 16),
        P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const x = P.getX(k),
          u = P.getZ(k) / (w / 2),
          out = Math.max(0, x - 18) / 10;
        P.setX(k, x + out * out * 5 * (1 - u * u));
        P.setY(k, P.getY(k) + Y + 0.2 + hgt(x) * (1 - u * u));
      }
      g.computeVertexNormals();
      add(o, g, m.white, 1, 0, c);
      // the glass under the shell follows its curve
      const a = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 8 - 1;
        a.push([c + u * (w / 2 - 0.4), Y + 0.05 + hgt(21) * (1 - u * u)]);
      }
      gtSide(kitAt(o, 22, 0), [[a[0][0], Y - 0.1], ...a, [a[16][0], Y - 0.1]], 0.05, m.pane, 0, 0);
      for (let k = 1; k < 8; k++) {
        const u = k / 4 - 1,
          h = hgt(21) * (1 - u * u);
        add(o, Box(0.16, h, 0.1), m.frame, 22, Y + h / 2, c + u * (w / 2 - 0.4));
      }
      gtSide(kitAt(o, -21.6, 0), [[a[0][0], Y - 0.2], ...a.map(q => [q[0], Y + (q[1] - Y) * 0.36]), [a[16][0], Y - 0.2]], 0.3, m.wall, 0, 0);
      // each valley rests on a leaning white mast and drains into it
      for (const e of i ? [-1] : [-1, 1]) {
        const z = c + (e * w) / 2;
        beam(o, [22.6, 0, z], [27.6, Y, z], 0.55, m.white, 0.8);
        add(o, Box(54, 0.35, 0.9), m.alu, 1, Y + 0.05, z);
      }
      if (i % 2) gtPlant(o, m, Y + 1.6, c - w / 2);
    }
    gtEnds(o, L, m, y0, y1);
  },
  // Santa Vela: white walls under one long roof of terracotta tiles
  (o, L, m, n, dz, y0, y1) => {
    const E = L / 2 + 3,
      tl = M(0xb4553a, { roughness: 0.8 }),
      wh = M(0xf1ede3, { roughness: 0.8 }),
      pr = [[-26, 13.1], [-1, 19.2], [28, 12.9]];
    const s = new T.Shape();
    [...pr, [28, 12.5], [-1, 18.8], [-26, 12.7]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(o, new T.ExtrudeGeometry(s, { depth: E * 2, bevelEnabled: false }).translate(0, 0, -E), tl);
    for (let z = -E + 0.4; z < E; z += 1.55) for (let i = 0; i < 2; i++) beam(o, [pr[i][0], pr[i][1] + 0.05, z], [pr[i + 1][0], pr[i + 1][1] + 0.05, z], 0.34, tl, 0.16);
    add(o, Cyl(0.35, 0.35, E * 2, 8), tl, -1, 19.3, 0, Math.PI / 2);
    for (const q of [-1, 1]) gtSide(kitAt(o, 0, q * (L / 2 - 0.2), Math.PI / 2), [[-22, y1 - 0.3], [-22, 13.7], [1, 18.8], [22, 14.1], [22, y1 - 0.3]], 0.4, wh, 0, 0);
    // a loggia: white posts and beams in front of the glass
    for (let i = 0; i <= n / 2; i++) {
      const z = -L / 2 + i * 2 * dz;
      add(o, Box(0.5, 13, 0.5), wh, 26.6, 6.5, z);
      beam(o, [22, 12.7, z], [27.2, 12.7, z], 0.3, tl, 0.4);
    }
    add(o, Box(0.6, 0.7, L + 1), wh, 26.6, 12.6, 0);
    for (let z = -L / 2 + 12; z < L / 2; z += 34) {
      add(o, Box(2.4, 2.4, 2.4), wh, -8, 18.6, z);
      add(o, cone(2.1, 1.1, 4), tl, -8, 20.3, z, 0, Math.PI / 4);
    }
    gtEnds(o, L, m, y0, y1);
  }
];
function gtTerminal(o, f, L, r, look = 0) {
  const m = gtM(),
    X = 22,
    z0 = -L / 2,
    z1 = L / 2,
    y0 = 4.7,
    y1 = 13.4,
    st = 3.1,
    n = Math.round(L / st),
    dz = L / n;
  // body and rear
  add(o, Box(30, y0, L), m.wall, 6.6, y0 / 2, 0);
  add(o, Box(14, y1 - y0, L), m.wall, -15, (y0 + y1) / 2, 0);
  add(o, Box(1, y0, L), m.wall2, -21.5, y0 / 2, 0);
  // slab edges
  add(o, Box(1.5, 0.5, L + 0.6), m.white, X - 0.55, y0 + 0.25, 0);
  add(o, Box(44, 0.3, L), m.floor, 0, y0 + 0.4, 0);
  add(o, Box(30, 0.3, L), m.white, 6, y1 - 0.1, 0);
  add(o, Box(29, 0.04, L - 0.6), m.ceil, 6.6, y1 - 0.28, 0);
  // hall behind the glass
  add(o, Box(0.3, y1 - y0, L), m.hall, -7.6, (y0 + y1) / 2, 0);
  for (let z = z0 + 9; z < z1; z += 12.4) {
    add(o, Cyl(0.42, 0.42, y1 - y0, 14), m.white, 13, (y0 + y1) / 2, z);
    add(o, Box(18, 0.1, 0.5), m.glow, 8, y1 - 0.32, z + 3);
    add(o, Box(18, 0.1, 0.5), m.glow, 8, y1 - 0.32, z - 3);
    add(o, Box(0.1, 2.6, 7), [m.navy, m.blue, m.wall2, m.org][(r() * 4) | 0], -7.4, y0 + 2, z);
    add(o, Box(0.12, 0.8, 5), m.glow, -7.35, y0 + 4.1, z);
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 6; k++) {
        const x = 16.5 + i * 2.4,
          zz = z + 2 + k * 0.68;
        add(f, Box(0.5, 0.08, 0.58), m.navy, x, y0 + 0.98, zz);
        add(f, Box(0.08, 0.55, 0.58), m.navy, x - 0.27, y0 + 1.25, zz);
        if (k % 3 == 0) add(f, Box(0.4, 0.42, 0.06), m.alu, x, y0 + 0.75, zz);
      }
    for (let k = 0; k < 3; k++) {
      // travellers, seen only through the glass
      const x = 12 + r() * 8,
        zz = z - 5 + r() * 10,
        c = [m.navy, m.red, m.warm, m.blue, m.black][(r() * 5) | 0];
      add(f, Cyl(0.16, 0.13, 0.85, 7), m.black, x, y0 + 0.97, zz);
      add(f, Cyl(0.2, 0.18, 0.62, 8), c, x, y0 + 1.68, zz);
      add(f, Ball(0.115, 8), m.skin, x, y0 + 2.14, zz);
    }
  }
  // curtain wall: posts, rails, panes that each lie at their own small angle
  for (let i = 0; i <= n; i++) {
    const z = z0 + i * dz;
    add(o, Box(0.34, y1 - y0 - 0.4, 0.09), m.frame, X + 0.05, (y0 + y1) / 2 + 0.2, z);
  }
  for (const y of [y0 + 0.55, 7.7, 10.6, y1 - 0.1]) add(o, Box(0.2, 0.12, L), m.frame, X, y, 0);
  for (let i = 0; i < n; i++)
    for (const [a, b] of [[y0 + 0.55, 7.7], [7.7, 10.6], [10.6, y1 - 0.1]]) add(o, Box(0.03, b - a - 0.1, dz - 0.09), m.pane, X - 0.02, (a + b) / 2, z0 + (i + 0.5) * dz, 0, (r() - 0.5) * 0.008, (r() - 0.5) * 0.008);
  // service level: piers, doors, shutters, louvres, lamps, bollards
  for (let i = 0; i <= n / 2; i++) add(o, Box(0.5, y0, 0.7), m.wall2, X - 0.15, y0 / 2, z0 + i * 2 * dz);
  for (let i = 0; i < n / 2; i++) {
    const z = z0 + (i + 0.5) * 2 * dz,
      k = r();
    if (k < 0.34) {
      // roller shutter
      add(o, Box(0.16, 3.7, 4.3), m.frame, X - 0.34, 1.95, z);
      for (let y = 0.15; y < 3.6; y += 0.24) add(o, Box(0.1, 0.2, 4), m.alu, X - 0.27, y + 0.1, z);
      add(o, Box(0.4, 0.45, 4.4), m.steel, X - 0.15, 3.95, z);
      for (const s of [-1, 1]) {
        add(o, Cyl(0.11, 0.11, 1.05, 10), m.yel, X + 0.7, 0.52, z + s * 2.2);
        add(o, Cyl(0.114, 0.114, 0.16, 10), m.black, X + 0.7, 0.72, z + s * 2.2);
      }
    } else if (k < 0.62) {
      // staff door, windows
      add(o, Box(0.12, 2.2, 1.1), m.blue, X - 0.36, 1.1, z - 1.5);
      add(o, Box(0.14, 0.08, 1.3), m.frame, X - 0.34, 2.24, z - 1.5);
      add(o, Box(0.05, 0.14, 0.04), m.alu, X - 0.27, 1.05, z - 1.1);
      add(o, Box(0.14, 1.3, 2.3), m.frame, X - 0.38, 2.0, z + 0.9);
      add(o, Box(0.1, 1.12, 1.02), m.van, X - 0.34, 2.0, z + 0.35);
      add(o, Box(0.1, 1.12, 1.02), m.van, X - 0.34, 2.0, z + 1.45);
      add(o, Box(1.0, 0.08, 1.5), m.steel, X + 0.1, 2.5, z - 1.5);
    } else if (k < 0.82) {
      // louvres and pipes
      add(o, Box(0.1, 2.0, 3.2), m.frame, X - 0.38, 2.5, z);
      for (let y = 1.6; y < 3.45; y += 0.18) add(o, Box(0.16, 0.03, 3.1), m.alu, X - 0.3, y, z, 0, 0, 0.6);
      add(o, Cyl(0.09, 0.09, y0, 8), m.alu, X - 0.15, y0 / 2, z + 2.2);
    } else {
      // open baggage bay, dark inside, with a belt
      add(o, Box(0.06, 3.4, 5.0), m.black, X - 0.385, 1.75, z);
      add(o, Box(1.6, 0.12, 0.9), m.rub, X + 0.3, 0.85, z);
      for (const s of [-1, 1]) add(o, Box(1.6, 0.2, 0.05), m.alu, X + 0.3, 0.87, z + s * 0.48);
      for (const s of [-1, 1]) add(o, Box(0.06, 0.8, 0.06), m.alu, X + 0.95, 0.4, z + s * 0.45);
      gtBags(o, X - 0.4, X + 0.8, 0.9, z - 0.35, z + 0.4, 0.2, r);
    }
    if (i % 2) {
      add(o, Box(0.28, 0.22, 0.4), m.black, X + 0.05, 4.15, z);
      add(o, Box(0.2, 0.04, 0.32), m.glow, X + 0.08, 4.02, z);
    }
  }
  add(o, Box(0.16, 0.3, L), m.red, X - 0.32, 0.15, 0).castShadow = false;
  gtRoofs[look](o, L, m, n, dz, y0, y1);
}
// ---- markings of one stand. zc = centre line, S = the aircraft's figures, nose = x of its nose
function gtMarks(o, zc, S, nose, no, wide) {
  const P = (x, z, w, d, c, k = -37, ry = 0) => drect(o, x, z, w, d, c, k, ry),
    Y = 0xe3ad22,
    W = 0xd6d7d3,
    R = 0xb8352a,
    x0 = nose + (S.nzG - S.nz),
    hw = wide ? 25.5 : 21,
    xe = 96;
  // lead-in line with a dark edge, turning bar and stop marks for three types
  P((x0 - 2 + 118) / 2, zc, 120 - x0, 0.75, 0x2b2d2f, -39);
  P((x0 - 2 + 118) / 2, zc, 120 - x0, 0.22, Y, -38);
  [[0, S.id[0] == 'B' ? S.id.slice(1) : S.id], [3.1, wide ? 'A320' : 'A319'], [-2.6, wide ? '787' : '737']].forEach(([d, t]) => {
    P(x0 + d, zc, 0.22, 2.6, Y, -38);
    const q = gtPaint(t, Y, 1.5, 0.75);
    q.position.set(x0 + d + 0.05, 0.012, zc + 2.3);
    o.add(q);
  });
  const nm = gtPaint(no, Y, 4.6, 2.3, 1);
  nm.position.set(xe - 9, 0.012, zc);
  o.add(nm);
  // red safety line round the aircraft, wing tips in the corners
  const c = [[36.5, -hw], [xe, -hw], [xe, hw], [36.5, hw]],
    ln = (a, b, w, col, k) => {
      const dx = b[0] - a[0],
        dz = b[1] - a[1];
      P((a[0] + b[0]) / 2, zc + (a[1] + b[1]) / 2, Math.hypot(dx, dz) + w, w, col, k, -Math.atan2(dz, dx));
    };
  for (let i = 0; i < 3; i++) {
    ln(c[i], c[i + 1], 0.42, W, -38);
    ln(c[i], c[i + 1], 0.2, R, -37);
  }
  // no-parking field where the bridge turns
  for (let i = 0; i < 12; i++) ln([42.5 + i * 1.5, 8.2], [44 + i * 1.5, 16.8], 0.16, R, -37);
  for (const [a, b] of [[[42.5, 8.2], [60, 8.2]], [[60, 8.2], [61.5, 16.8]], [[61.5, 16.8], [44, 16.8]], [[44, 16.8], [42.5, 8.2]]]) ln(a, b, 0.2, R, -37);
  // white boxes for waiting vehicles beside the stand
  for (let i = 0; i < 4; i++) {
    const x = 42 + i * 5.4,
      z = -hw + 1;
    for (const [a, b] of [[[x, z], [x, z + 7]], [[x + 5.4, z], [x + 5.4, z + 7]], [[x, z], [x + 5.4, z]]]) ln(a, b, 0.14, W, -37);
  }
  // fuel pits
  for (const z of [-9.5, 9.5]) {
    add(o, Cyl(0.42, 0.42, 0.02, 20), gtM().steel, 78, 0.012, zc + z);
    P(78, zc + z, 1.7, 1.7, R, -38);
    P(78, zc + z, 1.4, 1.4, 0x74767a, -37);
  }
}
const gtPM = {};
function gtPaint(s, col, w, h, ring) {
  const k = s + w + (ring || ''),
    m =
      gtPM[k] ||
      (gtPM[k] = new T.MeshStandardMaterial({
        map: tex(256, 128, x => {
          x.clearRect(0, 0, 256, 128);
          x.fillStyle = x.strokeStyle = '#' + new T.Color(col).getHexString();
          x.font = `bold ${ring ? 84 : 96}px Arial`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(s, 128, 70, 190);
          if (ring) {
            x.lineWidth = 7;
            x.beginPath();
            x.ellipse(128, 64, 120, 58, 0, 0, 7);
            x.stroke();
          }
        }),
        alphaTest: 0.5,
        ...DEC,
        roughness: 0.85
      })),
    o = new T.Mesh(memo('pt' + w, () => new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2).rotateY(Math.PI / 2)), m);
  o.renderOrder = -36;
  o.receiveShadow = true;
  o.userData.keep = 1;
  return o;
}
// ---- a whole stand. q: place of the gate along the building. Returns the parked aircraft
function gtStand(o, q, k, no, r, empty) {
  const m = gtM(),
    K = parkKinds[k],
    S = SPEC[K[0]],
    wide = S.R > 2.4 || S.hw > 2.4,
    zc = q - 7,
    nose = 50.5,
    X = s => nose + s,
    dr = S.doors[wide ? 1 : 0],
    sill = S.winY - 0.19 - dr[2] / 2,
    lz = zc + S.hw, // left side of the fuselage
    rz = zc - S.hw,
    gearX = nose - S.nz,
    noseG = nose + S.nzG - S.nz;
  gtMarks(o, zc, S, nose, no, wide);
  gtBridge(o, q, [39.5, zc + 15.5], empty ? [51, 3.6, zc + 7.5] : [X(dr[0]), sill - 0.06, lz + 0.12], no);
  // docking display on the front of the building, on the centre line
  add(o, Box(0.35, 1.3, 2.1), m.black, 23.2, 8.2, zc);
  add(o, Box(1, 0.12, 0.12), m.frame, 22.6, 8.6, zc);
  const dg = gtSign(S.id[0] == 'B' ? S.id.slice(1) : S.id, '#0a0c0e', '#ffc93c', 1.9, 0.6);
  dg.position.set(23.4, 8.4, zc);
  dg.rotation.y = Math.PI / 2;
  o.add(dg);
  const gn = gtSign(no, '#1d2733', '#f3f5f6', 3, 1.5);
  gn.position.set(22.6, 12.2, zc + 6);
  gn.rotation.y = Math.PI / 2;
  o.add(gn);
  if (empty) {
    gse(o, 'van', 44.7, zc - (wide ? 25.5 : 21) + 4.6, Math.PI, r);
    for (let i = 0; i < 3; i++) gse(o, 'cart', 50.1 + i * 5.4, zc - (wide ? 25.5 : 21) + 4.4, 0, r);
    return null;
  }
  // chocks at every wheel, cones at the nose, wing tips and tail
  for (const s of [-1, 1]) {
    const e = ((S.ax - 1) * S.pitch) / 2 + S.tr;
    for (const f of [-1, 1]) {
      add(o, Box(0.22, 0.2, 0.9), m.yel, gearX + (S.wz || 0) + f * (e + 0.14), 0.1, zc + s * S.track, 0, 0, 0);
      if (S.bg) add(o, Box(0.22, 0.2, 0.9), m.yel, gearX + S.bg.z + f * (((S.bg.ax - 1) * S.bg.pitch) / 2 + S.tr + 0.14), 0.1, zc + s * S.bg.x, 0, 0, 0);
    }
    add(o, Box(0.18, 0.16, 0.7), m.yel, noseG + s * (S.nr + 0.1), 0.08, zc);
    const tip = S.wing[S.wing.length - 1];
    gtCone(o, nose + tip[2] - S.nz + 1, zc + s * (tip[0] + 0.6));
    for (const e of [S.eng, S.eng2]) if (e) gtCone(o, nose + e.z - S.nz - 1.6, zc + s * e.x);
  }
  gtCone(o, nose - 1.6, zc);
  gtCone(o, X(S.L) + 1.5, zc);
  // tug in front of the nose
  gse(o, 'tug', noseG - 3 - 4.6 - S.nr - 0.2, zc, -Math.PI / 2, r, { bar: 4.5 });
  gtMan(o, noseG - 5.4, zc + 1.7, Math.PI / 2, 0);
  // power from the unit by the nose, on the right side
  gse(o, 'gpu', noseG - 4.6, rz - 3.6, -Math.PI / 2, r, { to: [[2.2, 0.04, 2.2], [3.4, 0.05, 0.2], [3.4 + S.hw, 0.35, -3.2], [3.6 + S.hw, S.yc - S.hh * 0.96, -3.6]] });
  // baggage or containers on the right side
  const cg = S.cargo[0],
    cx = X(cg[0]),
    cs = S.yc - S.hh * 0.8;
  if (wide) {
    gse(o, 'loader', cx, rz - 5.1, Math.PI, r, { y: cs });
    for (let i = 0; i < 3; i++) gse(o, 'dolly', cx - 5.6 - i * 3.4, rz - 9.4, Math.PI / 2, r);
    gse(o, 'tractor', cx - 5.6 - 3 * 3.4 - 0.6, rz - 9.4, Math.PI / 2, r);
  } else {
    gse(o, 'belt', cx + 0.42, rz - 4.1, Math.PI, r, { y: cs + 0.15 });
    for (let i = 0; i < 2; i++) gse(o, 'cart', cx + 1.4 + i * 3.9, rz - 9.2, Math.PI / 2, r);
    gse(o, 'tractor', cx - 2.7, rz - 9.2, Math.PI / 2, r);
  }
  const c2 = S.cargo[1];
  if (c2) {
    gse(o, 'belt', X(c2[0]) + 0.42, rz - 4.1, Math.PI, r, { y: cs + 0.2 });
    gse(o, 'cart', X(c2[0]) + 1.2, rz - 9.2, Math.PI / 2, r);
    gtMan(o, X(c2[0]) - 1.4, rz - 6.2, 0.4, 1);
  }
  gtMan(o, cx - 1.6, rz - 5.4, 2.6, 1);
  gtMan(o, cx + 2.2, rz - 7.4, 1.2, 0);
  // catering at the front right door (narrow) or at the second (wide)
  gse(o, 'truck', X(S.doors[0][0]) + 0.1, rz - 4.4, Math.PI, r, { y: S.winY - 0.19 - S.doors[0][2] / 2 });
  // fuel under the right wing
  const fw = S.wing[2] || S.wing[1],
    fz = Math.max(S.eng.x + S.eng.r + 3.2, S.hw + 6);
  gse(o, 'fuel', nose + S.eng.z - S.nz + 9, zc - fz, Math.PI / 2, r, { y: fw[1] + 0.05 });
  gtMan(o, nose + S.eng.z - S.nz + 8.5, zc - fz - 2, 0, 0);
  // waiting vehicles on the white boxes
  const hw = wide ? 25.5 : 21;
  gse(o, 'van', 44.7, zc - hw + 4.6, Math.PI, r, { c: r() < 0.5 ? m.white : m.yel });
  if (r() < 0.7) gse(o, 'cart', 50.1, zc - hw + 4.4, 0, r);
  if (r() < 0.6) gse(o, 'tractor', 55.6, zc - hw + 4.2, Math.PI, r);
  return { k, x: -205 + nose - S.nz, z: zc, ry: Math.PI / 2 };
}
// ---- one building with its four stands. fine: a group for the small things, hidden from far away
function gtBlock(A, i, z, r, lights, park, near, look) {
  const m = gtM(),
    o = new T.Group(),
    f = new T.Group();
  for (const g of [o, f]) {
    g.position.set(-205, 0, z);
    A.add(g);
  }
  f.userData.keep = 1;
  gtTerminal(o, f, 250, r, look);
  // concrete up to the wall, the road in front of the building
  drect(A, -173, z, 24, 262, 0, -59, 0, twMat);
  drect(o, 32.6, 0, 6.6, 262, 0x3b3d40, -39);
  for (const x of [29.5, 35.7]) drect(o, x, 0, 0.16, 262, 0xd6d7d3, -38);
  for (let k = -128; k <= 128; k += 6) drect(o, 32.6, k, 0.14, 3, 0xd6d7d3, -38);
  for (const zc of [-91, -35, 21, 77]) for (let k = 0; k < 9; k++) drect(o, 32.6, zc + 4 + k * 0.9, 5.4, 0.45, 0xd6d7d3, -37);
  [-84, -28, 28, 84].forEach((q, j) => {
    const full = r() < 0.88,
      wide = Math.abs(q) > 60,
      k = wide ? 2 + ((r() * 3) | 0) : (r() * 2) | 0,
      p = gtStand(f, q, k, 'ABCDEFG'[i % 7] + (j * 2 + 1 + (i % 2)), r, !full);
    if (p) park.push({ ...p, z: p.z + z });
  });
  for (const k of [-119, -63, -7, 49, 105]) {
    gse(o, 'mast', 37.6, k, -Math.PI / 2, r, { h: 21 });
    lights.push([37.4 - 205, 21.8, z + k, '#ffd9a0', 7]);
  }
  // glass, lamps, indoor things and everything small throw no shadow of their own: that halves the work
  gtShade(o, 1.3);
  gtShade(f, 0.75);
  bake(f);
  for (const g of [o, f]) g.updateMatrixWorld(true);
  near.push(f);
}
const gtShade = (g, min) =>
  g.traverse(q => {
    if (!q.isMesh) return;
    const G2 = q.geometry;
    if (!G2.boundingSphere) G2.computeBoundingSphere();
    if (q.material === gtM().pane || q.material.isMeshBasicMaterial || G2.boundingSphere.radius < min) q.castShadow = false;
  });
// ---- stands for airports with many gates (Los Angeles, Santa Vela). One stand is built for each kind of aircraft,
// and every gate shows the same meshes again, so ninety gates need no more memory than six
const standT = {};
function standCopy(C, x, z, ry, k, empty, near) {
  const L = standT[k + (empty ? 'e' : '')] || (standT[k + (empty ? 'e' : '')] = (() => {
      const g = new T.Group();
      gtStand(g, -1, k, 'B' + (k * 2 + 1 + (empty ? 1 : 0)), rng(k + 5), empty);
      gtShade(g, 0.9);
      bake(g);
      return g.children.slice();
    })()),
    o = kitAt(C, x, z, ry);
  for (const m of L) o.add(m.clone());
  o.userData.keep = 1;
  near.push(o);
}
