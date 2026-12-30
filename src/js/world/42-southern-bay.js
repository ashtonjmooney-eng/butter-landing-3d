// ---------- Southern Bay: twin runways reaching into the harbour ----------
function buildBay() {
  const C = new T.Group(),
    r = rng(8080),
    L = [],
    segs = [],
    trA = [],
    hw = [];
  plate(
    C,
    bayH,
    lines(
      [-6600, -900, 105],
      [-900, -780, 30],
      [-778],
      [-756],
      [-744, -496],
      [-484],
      [-462],
      [-440, -160, 56],
      [-146],
      [-134],
      [-124, 124],
      [134],
      [146],
      [170, 800, 70],
      [828],
      [840],
      [850, 1520],
      [1530],
      [1542],
      [1600, 6600, 105]
    ),
    lines(
      [-13000, -8200, 220],
      [-8200, -3760, 110],
      [-3700, -1960, 55],
      [-2286],
      [-2274],
      [-2262],
      [-1920],
      [-1908],
      [-1896],
      [-1800, -1480, 64],
      [-1436],
      [-1424],
      [-1408],
      [-1380, 1100, 110]
    ),
    coastCol(0)
  );
  const both = (x, z) => Math.min(maxH(x, z), maxH(-x, -(3000 + 3200) - z), maxH(x + 620, z + 850));
  const reg = [
    [
      [
        [340, -3180],
        [1900, -3400],
        [1900, -4680],
        [340, -4680]
      ],
      'ind',
      0.08
    ],
    [
      [
        [340, -4720],
        [2300, -4720],
        [2300, -6300],
        [420, -6300]
      ],
      'old',
      0.3
    ],
    [
      [
        [900, -6350],
        [2300, -6350],
        [2300, -7700],
        [900, -7700]
      ],
      'core',
      0.15
    ],
    [
      [
        [-2500, -3420],
        [-1000, -3320],
        [-1000, -4950],
        [-2500, -4950]
      ],
      'res',
      0.35
    ],
    [
      [
        [-2300, -5000],
        [-1000, -5000],
        [-1000, -5900],
        [-2300, -5900]
      ],
      'res',
      -0.25
    ],
    [
      [
        [-3850, -3000],
        [-3180, -3000],
        [-3180, -1900],
        [-3850, -1900]
      ],
      'res',
      0.1
    ],
    [
      [
        [3050, -3000],
        [3700, -3000],
        [3700, -1900],
        [3050, -1900]
      ],
      'res',
      -0.2
    ]
  ];
  urban(C, { reg, core: [1600, -7000], ex: [], r, L, segs, trA, mh: both });
  roadPaint(C, segs, L);
  // sea walls round the strips and the port
  const RK = [],
    wall = (a, b, c, d) => {
      const l = Math.hypot(c - a, d - b),
        n = (l / 4.6) | 0,
        nx = (d - b) / l,
        nz = -(c - a) / l;
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 2; k++)
          RK.push([
            lerp(a, c, (i + r()) / n) + nx * (1.5 + k * 4),
            -1.2 - k * 3.4,
            lerp(b, d, (i + r()) / n) + nz * (1.5 + k * 4),
            r() * 6,
            [2.2 + r() * 2, 1.6 + r() * 1.4, 2.2 + r() * 2],
            [0x8a8378, 0x77716a, 0x9b9488][(r() * 3) | 0]
          ]);
    };
  for (const [x0, x1, z0, z1] of [
    [-124, 124, -3060, -1436],
    [-744, -496, -3060, -2286]
  ]) {
    wall(x0, z1, x0, z0);
    wall(x1, z0, x1, z1);
    wall(x1, z1, x0, z1);
  }
  instChunks(C, Ico(1, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), RK, 1600, false);
  // perimeter road over the water's edge, tunnel lights
  for (const [x, z0, z1] of [
    [112, -1450, -3080],
    [-112, -1450, -3080],
    [-508, -2300, -3080],
    [-732, -2300, -3080]
  ])
    drect(C, x, (z0 + z1) / 2, 7, z0 - z1, 0x54575a, -57);
  drect(C, 0, -1450, 230, 7, 0x54575a, -57);
  drect(C, -620, -2300, 230, 7, 0x54575a, -57);
  // the port: three berths and a yard full of boxes
  drect(C, 1185, -2610, 670, 1380, 0x8a8c8c, -77);
  for (const z of [-2170, -2500, -2830]) LM.port(C, 1448, z, L);
  const box = [],
    cc = [0xb8322a, 0x2f5f94, 0xe08a22, 0x3f7f4f, 0xd9dde0, 0x7a3f8f, 0xc9a227, 0x8a4a3a];
  for (let bx = 0; bx < 4; bx++)
    for (let bz = 0; bz < 9; bz++) {
      const X = 890 + bx * 118,
        Z = -1980 - bz * 136;
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 8; j++) {
          const n = (r() * 5.4) | 0;
          for (let k = 0; k < n; k++) box.push([X + i * 13.2, 1.35 + k * 2.62, Z - j * 3, 0, [12.4, 2.6, 2.5], cc[(r() * 8) | 0]]);
        }
      for (const e of [-1, 1]) {
        add(C, Box(0.7, 19, 0.7), M(0xe2a020), X - 9, 9.5, Z - 10 + e * 13);
        add(C, Box(0.7, 19, 0.7), M(0xe2a020), X + 90, 9.5, Z - 10 + e * 13);
      }
      add(C, Box(100, 1.6, 1.6), M(0xe2a020), X + 40, 19, Z - 23);
      add(C, Box(100, 1.6, 1.6), M(0xe2a020), X + 40, 19, Z + 3);
      add(C, Box(8, 2.4, 30), wallW, X + r() * 80, 20.6, Z - 10);
      L.push([X - 20, 24, Z, '#ffe6b8', 9]);
    }
  instChunks(C, Box(1, 1, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), box, 1500, false);
  // ships at anchor, sails, ferries
  const { boat, sail, fleet } = mkBoats(C);
  for (let i = 0; i < 46; i++) {
    const x = -2600 + r() * 5400,
      z = 1400 - r() * 4300;
    if ((bayD(x, z) < -90 && Math.abs(x) > 190 && Math.abs(x + 620) > 170) || (z > -1200 && Math.abs(x) > 260))
      sail(x, z, r() * 6, [0xf4f4f4, 0xd2402a, 0x2d6ca2, 0xf2c230][(r() * 4) | 0], SEA);
  }
  for (let i = 0; i < 26; i++) {
    const x = -2600 + r() * 5000,
      z = 900 - r() * 3600;
    if (bayD(x, z) < -60 && Math.abs(x) > 170) boat(x, z, r() * 6, 1.4 + r() * 2, [0xd2402a, 0x2d6ca2, 0xe8a820][(r() * 3) | 0], SEA);
  }
  for (const [x, z, ry] of [
    [1900, -900, 0.4],
    [-1500, -300, 1.9],
    [700, 900, 2.7]
  ]) {
    const g = new T.Group();
    g.position.set(x, SEA, z);
    g.rotation.y = ry;
    C.add(g);
    const h = new T.Shape();
    [
      [-13, 85],
      [13, 85],
      [14, -60],
      [0, -96],
      [-14, -60]
    ].forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(g, new T.ExtrudeGeometry(h, { depth: 12, bevelEnabled: false }), M(ry > 2 ? 0x7a2a22 : 0x24384e), 0, 10, 0, Math.PI / 2);
    add(g, Box(24, 15, 14), wallW, 0, 17, 68);
    add(g, Box(26, 3, 6), glassM, 0, 22, 62);
    add(g, Cyl(2, 2.4, 9, 12), redM, 0, 29, 70);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++) {
        const n = 1 + ((r() * 4) | 0);
        for (let k = 0; k < n; k++) add(g, Box(7.4, 2.6, 12), M(cc[(r() * 8) | 0]), (j - 1) * 7.8, 11.4 + k * 2.7, -52 + i * 12.6);
      }
    fleet.push([g, 180]);
  }
  afloat(C, fleet);
  // trees: parks, headlands, airport edge
  for (let i = 0, n = 0; i < 9000 && n < (qual == 'low' ? 900 : 2100); i++) {
    const x = (r() - 0.5) * 12000,
      z = 700 - r() * 12000,
      h = bayH(x, z);
    if (h < -0.05 || bayD(x, z) < 70) continue;
    if (reg.some(q => inP(q[0], x, z)) || (Math.abs(x) < 460 && z > -6400) || (x < -300 && x > -960 && z > -5200) || (x > 820 && x < 1560 && z > -3400))
      continue;
    if (fbmN(x / 240, z / 240) < 0.46) continue;
    n++;
    (i % 3 ? trA : hw).push([x, h - 0.4, z, r() * 6, 0.9 + r() * 1.1, leafs[(r() * 5) | 0]]);
  }
  {
    const k = trA.filter((q, i) => (i * 0.618) % 1 < 0.58);
    trA.length = 0;
    trA.push(...k);
  }
  bake(C, 1300);
  forest(C, trA, hw, 800, false);
  halos(C, L);
  const tr = new Traffic(C, segs, 300, r);
  anims.push({ map: C, f: t => tr.step(t) });
  return C;
}
// coast version of an original area, with extra woods past the far end
function coastPlate(k) {
  const C = maps[k],
    p = new T.Group(),
    H = siteH[k],
    xs = lines([-6600, -1400, 150], [-1300, 1300, 65], [1400, 6600, 150]),
    zs = lines([-10400, -7400, 190], [-7300, 1500, 88], [1600, 11400, 175]);
  p.add(new T.Object3D());
  const G = plate(p, H, xs, zs, coastCol(k == 'valley'));
  G.hAt;
  const r = rng(99),
    A = [],
    B = [];
  for (let i = 0, n = 0; i < 9000 && n < 1300; i++) {
    const x = (r() - 0.5) * 9000,
      z = -5100 - r() * 4600,
      h = H(x, z);
    if (h < -0.05 || h > 260 || Math.abs(x) < 150 || (k == 'city' && x > 250 && x < 4400 && z > -7000) || fbmN(x / 260 + 8, z / 260) < 0.5) continue;
    n++;
    (h > 50 || i % 4 == 0 ? B : A).push([x, h - 0.5, z, r() * 6, 1 + r() * 1.1, h > 50 ? [0x2c4f2c, 0x355c33, 0x28472b][(r() * 3) | 0] : leafs[(r() * 5) | 0]]);
  }
  forest(p, A, B, 900, false);
  return p;
}
const buildMap = { city: () => buildCity(), valley: () => buildValley(), island: () => buildIsland(), bay: () => buildBay(), lax: () => buildLax() };
// airports: the shared kit, with options per place
const apOpt = { city: {}, valley: { look: 1 }, island: { bare: 1, notw: 1, noal: 1 }, bay: { in: 1560, sea: 1, look: 2 }, lax: { bare: 1, notw: 1 } };
function siteAirport(k, L) {
  if (k == 'sea') return seaPort(); // the aircraft carrier: src/js/carrier
  const s = SITES[k],
    A = makeAirport(L, { ...apOpt[k], rw: s.rw });
  if (k == 'bay') {
    const g = new T.Group();
    g.position.set(-620, 0, -850);
    A.add(g);
    const b = makeAirport(2400, { bare: 1, sea: 1, rw: ['34L', '16R'], ow: 1 });
    g.add(b);
    A.userData.papiX = b.userData.papi;
    drect(g, 300, -3000, 520, 26, 0, -59, 0, twMat);
  }
  if (k == 'lax') {
    laxRunways(A);
    A.userData.park = maps.lax.userData.park.slice();
    A.userData.near = maps.lax.userData.near;
  }
  if (k == 'island') {
    A.userData.park = maps.island.userData.park.slice();
    A.userData.near = maps.island.userData.near;
  }
  return A;
}
