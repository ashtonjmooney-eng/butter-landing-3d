// ---------- Los Angeles: four runways between the city and the ocean, laid out like the real airport ----------
// Local frame: runway 25L starts at z=-1500. "a" is metres west of that threshold, x is metres north of its centreline
const LAZ = a => TH - a;
// ground colours: beach, dunes and sea bed are given, the rest is dry grass and brown hills
const laxCol = (x, z, h, sl, c) => {
  const q = noiseN(x / 70, z / 70);
  if (h < -30) {
    c.set(h < -44 ? 0x6e7a66 : 0xa88e60).multiplyScalar(0.88 + q * 0.2);
    return 1;
  }
  if (h < -0.6) {
    c.set(0xa8966a)
      .lerp(new T.Color(0x6f7446), smooth(0.45, 0.75, q))
      .multiplyScalar(0.85 + q * 0.3);
    return 1;
  }
  c.setRGB(0.4, 0.4, 0.4);
  return 0;
};
// two city blocks of 400 by 400 m, drawn from above. The same list builds the solid houses near the runways
const LATILE = [];
function laTile(v) {
  if (LATILE[v]) return LATILE[v];
  const r = rng(515 + v * 9),
    N = LOWT ? 512 : 1024,
    k = N / 400,
    H = [],
    pal = ['#857d73', '#9b948a', '#6f6b68', '#aca69c', '#8a7464', '#bdb9b1', '#7a736a', '#94786a'],
    lamp = [];
  const map = tex(N, N, x => {
    // canvas up is +z
    const R = (cx, cz, w, d, c) => {
        x.fillStyle = c;
        x.fillRect((cx - w / 2) * k, (400 - cz - d / 2) * k, w * k, d * k);
      },
      blob = (cx, cz, q, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.arc(cx * k, (400 - cz) * k, q * k, 0, 7);
        x.fill();
      };
    R(200, 200, 400, 400, '#8f8a7e');
    for (let bz = 0; bz < 4; bz++)
      for (let bx = 0; bx < 2; bx++) {
        const X = bx * 200 + 100,
          Z = bz * 100 + 50;
        R(X, Z, 188, 90, '#a9a69c');
        R(X, Z, 184, 86, '#857f68');
        if (v && bz == 1 + bx) {
          // shops and a car park
          R(X, Z, 184, 86, '#65666a');
          for (let i = 0; i < 4; i++) {
            const w = 34 + r() * 8,
              d = 30 + r() * 12,
              cx = X - 69 + i * 46,
              c = ['#d9d8d3', '#c4c2bb', '#e4e2dc', '#b0a99c'][i];
            H.push([cx, Z + 22, w, d, 6 + r() * 4, c, 1]);
            R(cx, Z + 22, w, d, c);
            for (let j = 0; j < 5; j++) R(cx - w * 0.35 + r() * w * 0.7, Z + 12 + r() * 20, 2.5, 2.5, '#8d8f90');
          }
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 60; i++) if (r() < 0.6) R(X - 88 + i * 3, Z - 10 - j * 13, 1.8, 4.4, ['#d8dde2', '#23272c', '#a92a25', '#2a5b96', '#8c939b', '#fff'][(r() * 6) | 0]);
          continue;
        }
        for (const s of [-1, 1])
          for (let i = 0; i < 12; i++) {
            const cx = X - 85.5 + i * 15.5,
              w = 10.5 + r() * 2.6,
              d = 13 + r() * 6,
              cz = Z + s * (36 - d / 2 + (r() - 0.5) * 3),
              c = pal[(r() * pal.length) | 0];
            R(cx, Z + s * 22, 14.6, 42, ['#717a55', '#86825f', '#948c74', '#687250', '#9a9484'][(r() * 5) | 0]);
            R(cx + 5.5, Z + s * 30, 3, 26, '#b5b2a8');
            R(cx + 0.8, cz - 0.8, w, d, '#00000050');
            R(cx, cz, w, d, c);
            R(cx, cz + d / 4, w, d / 2, '#ffffff18');
            H.push([cx, cz, w, d, 3.2 + (r() < 0.25 ? 2.8 : 0), c, 0]);
            if (r() < 0.12) R(cx, Z + s * 7, 7, 4, '#4fb4cc');
            if (r() < 0.6) blob(cx - 5 + r() * 9, Z + s * (6 + r() * 6), 2 + r() * 2.4, ['#3f5228', '#4b5c30', '#35461f'][(r() * 3) | 0]);
          }
      }
    for (let i = 0; i < 4; i++) {
      R(200, i * 100, 400, 9, '#5a5b5e');
      R(200, i * 100 + (i ? 0 : 0.5), 400, 0.5, '#b9a869');
      for (let q = 14; q < 400; q += 27) {
        blob(q + r() * 5, i * 100 + (r() < 0.5 ? 7 : -7), 2.4 + r() * 1.4, '#3a4a24');
        if (r() < 0.7) R(q, i * 100 + 3.4, 4.4, 1.8, ['#d8dde2', '#23272c', '#a92a25', '#8c939b'][(r() * 4) | 0]);
        lamp.push([q, i * 100]);
      }
    }
    R(400, 200, 9, 400, '#5a5b5e');
    R(0, 200, 9, 400, '#5a5b5e');
    R(200, 200, 11, 400, '#55565a');
    R(200, 200, 0.6, 400, '#c9a94a');
    R(200, 400, 400, 9, '#5a5b5e');
  });
  map.anisotropy = 16;
  const em = tex(512, 512, x => {
    x.fillStyle = '#000';
    x.fillRect(0, 0, 512, 512);
    const q = 512 / 400,
      dot = (a, b, s, c, g) => {
        const G1 = x.createRadialGradient(a * q, 512 - b * q, 0, a * q, 512 - b * q, s * q);
        G1.addColorStop(0, c);
        G1.addColorStop(1, '#000');
        x.globalAlpha = g;
        x.fillStyle = G1;
        x.fillRect((a - s) * q, 512 - (b + s) * q, s * 2 * q, s * 2 * q);
      };
    x.globalCompositeOperation = 'lighter';
    lamp.forEach(([a, b]) => dot(a, b, 9, '#ffb766', 0.75));
    H.forEach(h => r() < 0.4 && dot(h[0] + (r() - 0.5) * h[2], h[1] - h[3] / 2, 4, '#ffe0a8', 0.9));
  });
  const m = new T.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0, roughness: 0.92, ...DEC });
  mulG(m, wpos, s =>
    s
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n{float a=texture2D(nzT,vW.xz/2300.).r,b=texture2D(nzT,vW.xz/610.+.3).g;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.75)*mix(.72,1.2,a)*mix(.84,1.14,b)*mix(vec3(1.06,1.,.92),vec3(.94,1.,1.06),b);}')
  );
  nightCbs.push(n => (m.emissiveIntensity = n * 3.2));
  return (LATILE[v] = { m, H });
}
// open ground, roads and works where no blocks go: [x0, x1, a0, a1]
const LAFREE = [
  [-690, 2140, -430, 5200],
  [-260, 520, -980, -430],
  [-3500, -1650, 2250, 4500],
  [900, 1270, -1500, -430],
  [2140, 2600, 850, 1650],
  [860, 1720, -4700, -3650],
  [150, 660, -4100, -3500],
  [4300, 5200, -5700, -4400]
];
function buildLax() {
  const C = new T.Group(),
    r = rng(90045),
    L = [],
    segs = [],
    park = [],
    palms = [],
    trees = [],
    cars = [],
    roads = [];
  const ground = plate(
    C,
    laxH,
    lines([-9000, -4200, 240], [-4000, 4600, 215], [4700, 9000, 172]),
    lines([-7000, -6750, 50], [-6720, -5760, 24], [-5700, -4600, 110], [-4400, 10800, 400]),
    laxCol,
    terrDry
  );
  ground.receiveShadow = true;
  const RW = [
      [0, 0, 3382],
      [243, -291, 3939],
      [1626, 1596, 3135],
      [1834, 1561, 2721]
    ],
    mh = (x, z) => Math.min(...RW.map(([X, a, l]) => z > TH - a - l / 2 ? maxH(x - X, z + a) : maxH(X - x, -(3000 + l) - z - a)));
  // ---- the city from above, with solid houses near the airport
  const quads = [[], []],
    hb = [],
    hh = [],
    hf = [];
  for (let i = -20; i < 13; i++)
    for (let j = -15; j < 26; j++) {
      const x = i * 400,
        z = j * 400,
        a0 = TH - z - 400,
        a1 = TH - z;
      if (LAFREE.some(q => x < q[1] && x + 400 > q[0] && a0 < q[3] && a1 > q[2])) {
        // blocks that only touch the edge of an open area are left out as well
        continue;
      }
      if ([[0, 0], [400, 0], [0, 400], [400, 400], [200, 200]].some(q => laxE(x + q[0], z + q[1]) < 480 || laxH(x + q[0], z + q[1]) > 0.05)) continue;
      const v = (i * 7 + j * 3 + 99) % 3 == 0 ? 1 : 0;
      quads[v].push([x, z]);
      const near = Math.hypot(Math.max(0, Math.abs(x + 1000) - 1500), Math.max(0, z < -4600 ? -4600 - z : z - 1500)) < (LOWT ? 600 : 1400) || (!LOWT && x > -1700 && x < 2100 && z < 5400 && z > 0);
      if (!near) continue;
      for (const h of laTile(v).H) {
        const X = x + h[0],
          Z = z + h[1];
        if (mh(X, Z) < h[4] + 3 || Math.abs(Z - LAZ(-1340)) < 42 || Math.abs(X + 560) < 40 || Math.abs(Z - LAZ(1256)) < 24 || Math.abs(X - 2700) < 24) continue;
        hb.push([X, h[4] / 2, Z, 0, [h[2], h[4], h[3]], h[6] ? 0xd8d2c6 : [0xe8dfcf, 0xd9c7aa, 0xf0eae0, 0xc9b79c, 0xbfc6c4, 0xe2cdb4][(r() * 6) | 0]]);
        h[6] ? hf.push([X, h[4] + 0.3, Z, 0, [h[2] + 0.8, 0.7, h[3] + 0.8], h[5]]) : hh.push([X, h[4], Z, 0, [h[2] * 1.12, 1.9, h[3] * 1.1], h[5]]);
      }
      for (let q = 0; q < 14; q++) (r() < 0.55 ? palms : trees).push([x + 14 + r() * 370, 0, z + ((r() * 4) | 0) * 100 + (r() < 0.5 ? 7.5 : -7.5), r() * 6, 0.7 + r() * 0.5, r() < 0.5 ? 0x7d8a45 : 0x66763a]);
    }
  quads.forEach((Q1, v) => {
    const p = [],
      n = [],
      u = [],
      id = [];
    Q1.forEach(([x, z], i) => {
      p.push(x, 0, z, x + 400, 0, z, x + 400, 0, z + 400, x, 0, z + 400);
      n.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
      u.push(0, 0, 1, 0, 1, 1, 0, 1);
      id.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(id);
    const o = new T.Mesh(g, laTile(v).m);
    o.renderOrder = -84;
    o.receiveShadow = true;
    o.userData.keep = 1;
    C.add(noMir(o));
  });
  const u1 = Box(1, 1, 1);
  instChunks(C, u1, whiteM, hb, 900);
  instChunks(C, hipG, whiteM, hh, 900);
  instChunks(C, u1, whiteM, hf, 900);
  // ---- streets of taller buildings: hotels on Century, El Segundo, Westchester
  urban(C, {
    reg: [
      [[[1050, 1450], [1240, 1450], [1240, -1080], [1050, -1080]], 'core', 0],
      [[[930, 1450], [990, 1450], [990, -1080], [930, -1080]], 'core', 0],
      [[[2170, -2380], [2560, -2380], [2560, -3120], [2170, -3120]], 'old', 0]
    ],
    core: [1100, 150],
    ex: [[2300, -2572, 60]],
    r,
    L,
    segs: [],
    trA: trees,
    mh: (x, z) => Math.min(mh(x, z), 62)
  });
  // ---- main roads and freeways
  const road = (x0, z0, x1, z1, w, tr = 1) => {
    const l = Math.hypot(x1 - x0, z1 - z0),
      ry = Math.atan2(x1 - x0, z1 - z0),
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      n = Math.max(1, Math.round((w - 6) / 7.4)),
      k = Math.cos(ry),
      s = Math.sin(ry);
    drect(C, cx, cz, w + 5, l, 0xa5a298, -80, ry);
    drect(C, cx, cz, w, l, w > 40 ? 0x77777a : 0x505257, -79, ry);
    drect(C, cx, cz, w > 40 ? 1.2 : 0.5, l, w > 40 ? 0xc9c7c0 : 0xd9a93a, -74, ry);
    for (let q = 1; q < n; q++)
      for (const e of [-1, 1]) {
        const o = (e * q * w) / 2 / n;
        for (let b = -l / 2 + 8; b < l / 2; b += 24) drect(C, cx + o * k + b * s, cz - o * s + b * k, 0.25, 6, 0xe8e8e4, -74, ry);
      }
    if (tr) for (let q = 0; q < n; q++) segs.push([x0 + (q * 4 + 1) * k, z0 - (q * 4 + 1) * s, x1 + (q * 4 + 1) * k, z1 - (q * 4 + 1) * s], [x0 - (q * 4 + 1) * k, z0 + (q * 4 + 1) * s, x1 - (q * 4 + 1) * k, z1 + (q * 4 + 1) * s]);
    for (let q = -l / 2 + 20; q < l / 2; q += 55) L.push([cx + q * s + (w / 2) * k, 9, cz + q * k - (w / 2) * s, '#ffcf90', 5]);
    roads.push([x0, z0, x1, z1, w]);
  };
  road(1020, LAZ(1235), 1020, 6000, 30);
  road(1100, LAZ(1256), 4700, LAZ(1256), 26);
  road(500, LAZ(1256), 1000, LAZ(1256), 26, 0);
  road(-170, LAZ(1256), -4700, LAZ(1256), 26);
  road(-430, LAZ(4550), -430, 5600, 24);
  road(-560, LAZ(900), -560, 7600, 46);
  road(-5200, LAZ(-1340), 4700, LAZ(-1340), 54);
  road(-4700, LAZ(-370), 4400, LAZ(-370), 22);
  road(2090, LAZ(-300), 2090, LAZ(4450), 20);
  road(2700, 5200, 2700, LAZ(4300), 24);
  road(-420, LAZ(4400), 2100, LAZ(4400), 18);
  road(-3800, LAZ(4590), 3600, LAZ(4590), 13);
  for (const [x, a] of [
    [485, 1256],
    [-155, 1256]
  ]) {
    // Sepulveda dives under the runways
    const s = x > 0 ? 1 : -1;
    add(C, Box(6, 7, 44), conc, x - s * 3, 0.4, LAZ(a));
    for (const q of [-7.5, 7.5]) add(C, Box(0.4, 3.4, 12), dark, x + s * 0.1, 1.8, LAZ(a) + q);
  }
  for (let q = 0; q < 46; q++) for (const s of [-1, 1]) palms.push([1020 + s * 20, 0, LAZ(1180) + q * 62, r() * 6, 1.15 + r() * 0.35, 0x788642]);
  for (let q = 0; q < 40; q++) for (const s of [-1, 1]) palms.push([1160 + q * 36, 0, LAZ(1256) + s * 17, r() * 6, 1.05 + r() * 0.4, 0x788642]);
  // ---- airfield ground: concrete, taxiways and the green painted islands
  const slab = (x0, x1, a0, a1, o = -59) => drect(C, (x0 + x1) / 2, LAZ((a0 + a1) / 2), x1 - x0, a1 - a0, 0, o, 0, twMat),
    Yl = 0xe9b52a,
    tw = (x0, a0, x1, a1, w = 25) => {
      const z0 = LAZ(a0),
        z1 = LAZ(a1),
        l = Math.hypot(x1 - x0, z1 - z0),
        ry = Math.atan2(x1 - x0, z1 - z0),
        cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2,
        k = Math.cos(ry),
        s = Math.sin(ry);
      drect(C, cx, cz, w, l + w * 0.6, 0, -58, ry, twMat);
      drect(C, cx, cz, 0.45, l, Yl, -40, ry);
      for (let q = -l / 2; q <= l / 2; q += 45) for (const e of [-1, 1]) L.push([cx + s * q + (e * w * k) / 2, 0.4, cz + k * q - (e * w * s) / 2, '#3a6bff', 0.9]);
    },
    green = (x0, x1, a0, a1) => {
      drect(C, (x0 + x1) / 2, LAZ((a0 + a1) / 2), x1 - x0 + 2, a1 - a0 + 2, 0xd9d9d0, -56);
      const o = drect(C, (x0 + x1) / 2, LAZ((a0 + a1) / 2), x1 - x0, a1 - a0, 0x5c9c84, -55);
      return o;
    };
  slab(350, 780, 1290, 4080);
  slab(1130, 1520, 1290, 4080);
  slab(780, 1130, 2240, 4080);
  slab(480, 820, -330, 1200);
  slab(430, 1360, 4080, 4270);
  tw(122, 20, 122, 3560);
  tw(372, -280, 372, 4100);
  tw(455, 1290, 455, 4060);
  tw(1412, 1300, 1412, 4060);
  tw(1498, 1330, 1498, 4650);
  tw(1730, 1620, 1730, 4300);
  for (const a of [30, 3340]) tw(0, a, 122, a);
  for (const a of [-250, 60, 3200, 3610]) tw(122, Math.max(20, Math.min(3560, a)), 372, a);
  for (const a of [1500, 2250, 2780]) {
    tw(10, a - 190, 122, a);
    tw(253, a - 160, 372, a);
    tw(122, a + 90, 243, a + 90);
  }
  for (const a of [1620, 2900, 3700, 4640]) tw(1498, a, 1626, a);
  for (const a of [1600, 2850, 3560, 4250]) tw(1626, a, 1834, a);
  for (const a of [2560, 2960, 3530, 4040]) tw(372, a, 1498, a, 27);
  for (const [a0, a1] of [
    [1330, 1620],
    [1680, 2010],
    [2070, 2500],
    [2620, 2900],
    [3020, 3470],
    [3590, 3980]
  ]) {
    green(402, 426, a0, a1);
    green(1444, 1466, a0, a1);
  }
  for (const x of [520, 1000]) green(x, x + 300, 2990, 3006);
  // ---- terminals
  const glassW = M(0x86aebf, { metalness: 0.55, roughness: 0.14 }),
    roofW = M(0xf0f1f0, { roughness: 0.5 }),
    narrow = parkKinds.map((k, i) => (SPEC[k[0]].id == 'A320' ? i : -1)).filter(i => i >= 0),
    wide = parkKinds.map((k, i) => (SPEC[k[0]].id == 'A320' ? -1 : i)).filter(i => i >= 0);
  const hall = (x0, x1, a0, a1, h = 11) => {
    const w = x1 - x0,
      d = a1 - a0,
      X = (x0 + x1) / 2,
      Z = LAZ((a0 + a1) / 2);
    add(C, Box(w, 4.4, d), wallW, X, 2.2, Z);
    add(C, walls(rectR(w - 1, d - 1), 4.4, h - 0.6, 0xa9bcc4, r), FAC[2], X, 0, Z);
    for (let q = -d / 2 + 3; q < d / 2; q += 8) for (const s of [-1, 1]) add(C, Box(0.5, h - 5, 0.5), wallW, X + s * (w / 2 - 0.3), 4.4 + (h - 5) / 2, Z + q);
    for (let q = -w / 2 + 3; q < w / 2; q += 8) for (const s of [-1, 1]) add(C, Box(0.5, h - 5, 0.5), wallW, X + q, 4.4 + (h - 5) / 2, Z + s * (d / 2 - 0.3));
    add(C, Box(w + 2.4, 1.3, d + 2.4), roofW, X, h, Z);
    add(C, Box(w + 0.6, 0.5, d + 0.6), roofL, X, h + 0.75, Z);
    for (let i = 0, n = (w * d) / 420; i < n; i++) add(C, Box(3 + r() * 6, 1.4 + r() * 1.6, 3 + r() * 5), r() < 0.5 ? roofW : greyM, X + (r() - 0.5) * (w - 10), h + 1.6, Z + (r() - 0.5) * (d - 10));
  };
  // a gate on a wall at x, a. t: which way the wall faces (0 north, PI south, -PI/2 east, PI/2 west)
  const gate = (x, a, t, big, p = 0.8) => {
    const o = new T.Group();
    o.position.set(x, 0, LAZ(a));
    o.rotation.y = t;
    C.add(o);
    const full = r() < p,
      list = big ? wide : narrow,
      k = list[(r() * list.length) | 0],
      Sx = SPEC[parkKinds[k][0]],
      jx = 21 - Sx.nz,
      jz = -8,
      dr = Sx.doors[big ? 1 : 0],
      hy = full ? Sx.winY - 0.35 : 4.6,
      dx = full ? jx + Sx.nz + dr[0] : 24,
      dz = full ? jz + Sx.hw + 1.3 : 6;
    add(o, Box(9, 3, 3.4), wallW, 4.5, 5.2, 2);
    add(o, Cyl(2.5, 2.5, 5, 12), wallW, 11, 4.6, 2);
    add(o, Cyl(0.5, 0.5, 4, 8), greyM, 11, 2, 2);
    beam(o, [11, 4.8, 2], [dx, hy, dz + 1.2], 3, wallW, 2.7);
    beam(o, [11, 5.1, 2], [dx, hy + 0.35, dz + 1.2], 3.06, glassM, 0.9);
    add(o, Box(3.4, 3, 2.6), greyM, dx, hy, dz + 0.4);
    const mx = lerp(11, dx, 0.75),
      mz = lerp(2, dz + 1.2, 0.75);
    add(o, Box(1, hy - 1, 1), greyM, mx, hy / 2 - 0.4, mz);
    add(o, Box(3, 1, 1.2), dark, mx, 0.5, mz);
    drect(o, 45, jz, 62, 0.4, Yl, -39);
    drect(o, 21, jz, 0.4, 7, 0xd8403a, -39);
    if (full) {
      o.updateMatrix();
      const v = new V3(jx, 0, jz).applyMatrix4(o.matrix);
      park.push({ k, x: v.x, z: v.z, ry: Math.PI / 2 + t });
      // ground crew: tug, belt loader, baggage carts, a fuel truck
      add(o, Box(4.6, 1.5, 2.4), wallW, 14, 1, jz);
      add(o, Box(1.8, 0.8, 2), glassM, 13.6, 2, jz);
      const sx = 30 + r() * 6;
      add(o, Box(1.6, 0.9, 5), yelM, sx, 0.8, jz - 7);
      beam(o, [sx, 1.4, jz - 10], [sx, 2.6, jz - 4], 0.9, dark, 0.25);
      for (let i = 0; i < 4; i++) {
        add(o, Box(1.5, 0.3, 2.6), greyM, sx + 5, 0.6, jz - 14 + i * 3.1);
        add(o, Box(1.3, 0.9, 2.2), [redM, wallW, M(0x2a5b96), yelM][(r() * 4) | 0], sx + 5, 1.2, jz - 14 + i * 3.1);
      }
      if (r() < 0.6) {
        add(o, Box(9, 2.2, 2.5), wallW, sx + 12, 2, jz - 13);
        add(o, Box(2.2, 2.4, 2.5), [redM, yelM, M(0x2f7f4f)][(r() * 3) | 0], sx + 18, 1.7, jz - 13);
      }
    }
  };
  const mast = (x, a) => {
    add(C, Cyl(0.2, 0.36, 26, 7), greyM, x, 13, LAZ(a));
    add(C, Box(3.4, 0.5, 3.4), greyM, x, 26, LAZ(a));
    L.push([x, 25.6, LAZ(a), '#ffe2b4', 17]);
  };
  for (const a of [1330, 1492, 1690, 1885, 2080]) {
    hall(500, 742, a - 14, a + 14);
    hall(742, 806, a - 52, a + 52, 15);
    add(C, Cyl(24.2, 24.2, 4.4, 24), wallW, 500, 2.2, LAZ(a));
    add(C, walls(ngon(24, 24), 4.4, 10.6, 0xa9bcc4, r), FAC[2], 500, 0, LAZ(a));
    add(C, Cyl(26, 26, 1.4, 24), roofW, 500, 11.2, LAZ(a));
    for (let x = 540; x < 735; x += 47) {
      a > 1340 && gate(x, a - 14, -Math.PI / 2, 0);
      gate(x + 6, a + 14, Math.PI / 2, 0);
    }
    gate(476, a, Math.PI, 0, 0.7);
    mast(520, a + 95);
  }
  for (const a of [1560, 1790, 2010]) {
    hall(1174, 1372, a - 14, a + 14);
    hall(1110, 1174, a - 56, a + 56, 15);
    for (let x = 1212; x < 1370; x += 47) {
      gate(x, a - 14, -Math.PI / 2, 0);
      gate(x, a + 14, Math.PI / 2, 0);
    }
    gate(1372, a, 0, 0, 0.7);
    mast(1350, a + 105);
  }
  // the international terminal: a long hall under white waves
  hall(560, 1270, 2316, 2362, 14);
  hall(850, 1070, 2250, 2316, 17);
  for (let i = 0; i < 9; i++) {
    const w = 78,
      x = 915 + (i - 4) * 74,
      up = 12 * Math.exp(-(((i - 4) / 2.2) ** 2)),
      s = new T.Shape();
    s.moveTo(-w / 2, 0);
    s.quadraticCurveTo(-4, 17, w / 2, 5);
    s.lineTo(w / 2, 3.8);
    s.quadraticCurveTo(-4, 15.4, -w / 2, -1.2);
    const d = i > 2 && i < 6 ? 118 : 56;
    add(C, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }), M(0xf6f7f8, { roughness: 0.32, metalness: 0.15 }), x, 15 + up, LAZ(i > 2 && i < 6 ? 2368 : 2367));
    add(C, walls(rectR(w - 6, d - 12), 9, 18.5 + up, 0xa9bcc4, r), FAC[2], x, 0, LAZ(i > 2 && i < 6 ? 2309 : 2339));
  }
  for (let x = 610; x < 1260; x += 80) {
    (x < 800 || x > 1120) && gate(x, 2316, -Math.PI / 2, 1);
    gate(x, 2362, Math.PI / 2, 1);
  }
  // the west gates in the middle of the field
  hall(640, 1150, 2742, 2782, 15);
  {
    const s = new T.Shape();
    s.moveTo(-30, 0);
    s.quadraticCurveTo(0, 10, 30, 0);
    s.lineTo(30, -1);
    s.quadraticCurveTo(0, 8.6, -30, -1);
    const g = new T.ExtrudeGeometry(s, { depth: 516, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    add(C, g, M(0xf6f7f8, { roughness: 0.32, metalness: 0.15 }), 637, 15, LAZ(2762));
  }
  for (let x = 690; x < 1140; x += 78) {
    gate(x, 2742, -Math.PI / 2, 1, 0.7);
    gate(x, 2782, Math.PI / 2, 1, 0.7);
  }
  for (const x of [600, 760, 920, 1080, 1240]) for (const a of [2430, 2655, 2880]) mast(x, a);
  // ---- inside the horseshoe: roads on two levels, garages, the Theme Building, the tower
  drect(C, 957, LAZ(1740), 300, 980, 0x55575b, -57);
  drect(C, 957, LAZ(1740), 196, 860, 0x9b9a92, -56);
  const deck = new T.Group();
  deck.position.y = 6.2;
  C.add(deck);
  for (const [x, z, w, d] of [
    [832, LAZ(1740), 20, 960],
    [1086, LAZ(1740), 20, 960],
    [959, LAZ(2212), 274, 20]
  ]) {
    add(C, Box(w, 1, d), conc, x, 5.6, z);
    add(C, Box(w - 1.6, 0.1, d - (w > 100 ? 1.6 : 0)), M(0x505257), x, 6.15, z);
    for (const s of [-1, 1]) w > 100 ? add(C, Box(w, 1, 0.4), wallW, x, 6.6, z + (s * d) / 2) : add(C, Box(0.4, 1, d), wallW, x + (s * w) / 2, 6.6, z);
    for (let q = -Math.max(w, d) / 2 + 10; q < Math.max(w, d) / 2; q += 30) add(C, Box(1.4, 5.4, 1.4), conc, w > 100 ? x + q : x, 2.7, w > 100 ? z : z + q);
    for (let q = -Math.max(w, d) / 2 + 10; q < Math.max(w, d) / 2; q += 40) L.push([w > 100 ? x + q : x, 11, w > 100 ? z : z + q, '#ffe0b0', 5]);
  }
  for (const [x, a] of [
    [900, 1360],
    [1014, 1360],
    [900, 1580],
    [1014, 1580],
    [900, 1830],
    [1014, 1830],
    [900, 1955],
    [1014, 1955],
    [900, 2080],
    [1014, 2080]
  ]) {
    add(C, Box(74, 14, 86), M(0x33363a), x, 7, LAZ(a));
    for (let k = 1; k <= 5; k++) add(C, Box(80, 1.25, 92), conc, x, k * 2.9, LAZ(a));
    for (const s of [-1, 1]) for (const e of [-1, 1]) add(C, Box(6, 18, 6), wallW, x + s * 37, 9, LAZ(a) + e * 43);
    for (let i = 0; i < 5; i++) for (let q = 0; q < 30; q++) if (r() < 0.6) cars.push([x - 30 + i * 15, 15.2, LAZ(a) - 40 + q * 2.8, Math.PI / 2, 1, carCols[(r() * carCols.length) | 0]]);
  }
  {
    const g = new T.Group();
    g.position.set(957, 0, LAZ(1705));
    C.add(g);
    const W = M(0xfafaf6, { roughness: 0.35 });
    const arch = (R, H, t, w) => {
      const s = new T.Shape(),
        n = 26,
        y = q => H * (1 - q * q),
        P1 = [],
        P2 = [];
      for (let i = 0; i <= n; i++) {
        const q = -1 + (2 * i) / n;
        P1.push([q * R, y(q)]);
        P2.unshift([q * (R - w), Math.max(-0.2, (H - w * 0.55) * (1 - q * q))]);
      }
      P1.concat(P2).forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
      const G1 = new T.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false });
      G1.translate(0, 0, -1.7);
      add(g, G1, W, 0, 0, 0, 0, t);
    };
    arch(50, 41, 0.62, 4.6);
    arch(50, 41, -0.62, 4.6);
    arch(30, 25, 0.62, 3);
    arch(30, 25, -0.62, 3);
    add(g, Cyl(5, 5, 24, 20), W, 0, 12);
    add(g, Lathe([[0.1, 17.4], [12, 17.8], [21, 20.4], [21.4, 21.4]], 40), W);
    add(g, Cyl(20.6, 20, 3.6, 40), glassW, 0, 23);
    add(g, Lathe([[21.6, 24.6], [21.2, 25.6], [12, 27], [0.1, 27.4]], 40), W);
    add(g, Cyl(26, 26, 5, 40, 1), M(0xc9beaa), 0, 2.5);
    add(g, Cyl(26, 26, 0.6, 40), conc, 0, 5);
    for (let i = 0; i < 8; i++) L.push([957 + Math.cos(i * 0.785) * 24, 8, LAZ(1705) + Math.sin(i * 0.785) * 24, ['#7a6bff', '#38c8ff', '#ff5fc0'][i % 3], 11]);
    for (let i = 0; i < 14; i++) palms.push([957 + Math.cos(i * 0.449) * 40, 0, LAZ(1705) + Math.sin(i * 0.449) * 40, i, 0.9, 0x6f8040]);
  }
  {
    const x = 957,
      z = LAZ(1470),
      cab = M(0x2b4a5c, { metalness: 0.6, roughness: 0.12 });
    add(C, Box(26, 12, 26), wallW, x, 6, z);
    add(C, Cyl(4.6, 6.4, 62, 20), wallW, x, 31, z);
    for (let y = 16; y < 60; y += 9) add(C, Cyl(5.9 - y * 0.022, 6 - y * 0.022, 1, 20), greyM, x, y, z);
    for (const t of [0, Math.PI / 2]) {
      // the crossed white frames that carry the cab
      const s = new T.Shape();
      [
        [-13, 74],
        [-5, 50],
        [5, 50],
        [13, 74],
        [10, 74],
        [3.4, 54],
        [-3.4, 54],
        [-10, 74]
      ].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
      const g = new T.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false });
      g.translate(0, 0, -1.2);
      add(C, g, wallW, x, 0, z, 0, t);
    }
    add(C, Cyl(9, 7, 5, 24), wallW, x, 65, z);
    add(C, Cyl(9.6, 9.6, 1, 24), roofW, x, 68, z);
    add(C, Cyl(9.6, 8.2, 5.4, 12), cab, x, 71.5, z);
    add(C, Cyl(11, 11, 0.8, 24), roofW, x, 74.6, z);
    add(C, Cyl(5, 9, 3, 24), roofW, x, 76.4, z);
    add(C, Cyl(0.12, 0.2, 9, 6), redM, x, 82, z);
    L.push([x, 87, z, '#ff3322', 6]);
  }
  // the people mover on its white bridge
  for (let z = LAZ(2190); z < 700; z += 32) {
    add(C, Box(7, 1.6, 32.2), roofW, 1066, 17, z);
    for (const s of [-1, 1]) add(C, Box(0.3, 1.2, 32.2), wallW, 1066 + s * 3.4, 18.2, z);
    add(C, Cyl(1, 1.3, 16, 10), conc, 1066, 8, z);
  }
  for (const z of [LAZ(2110), LAZ(1690), LAZ(300)]) {
    add(C, Box(16, 7, 62), glassW, 1066, 20.5, z);
    add(C, Box(20, 1, 68), roofW, 1066, 24.4, z);
  }
  // letters and light columns at the entrance
  {
    const z = LAZ(1120),
      W = M(0xffffff, { roughness: 0.4 }),
      bar = (x0, y0, x1, y1) => beam(C, [x0, y0, z], [x1, y1, z], 2, W, 3);
    const l0 = 972;
    add(C, Box(2.2, 10.4, 3), W, l0, 5.9, z);
    add(C, Box(7, 2.2, 3), W, l0 + 3, 1.8, z);
    bar(l0 + 9, 0.8, l0 + 13.4, 11);
    bar(l0 + 17.8, 0.8, l0 + 13.4, 11);
    add(C, Box(5, 1.8, 2.8), W, l0 + 13.4, 4.4, z);
    bar(l0 + 20.6, 0.8, l0 + 28.6, 11);
    bar(l0 + 28.6, 0.8, l0 + 20.6, 11);
    add(C, Box(34, 0.8, 7), conc, l0 + 13, 0.4, z);
    for (const q of [0, 13, 25]) L.push([l0 + q, 6, z + 6, '#ffffff', 9]);
    const cols = ['#5a6bff', '#38c8ff', '#b85cff', '#ff5fa8', '#4affc0'],
      pm1 = cols.map(c => {
        const m = new T.MeshStandardMaterial({ color: 0xe6eef0, roughness: 0.2, metalness: 0.1, emissive: c, emissiveIntensity: 0 });
        nightCbs.push(n => (m.emissiveIntensity = n * 1.6));
        return m;
      });
    const pyl = (x, zz, h, i) => {
      add(C, Cyl(1.7, 1.7, h, 14), pm1[i % 5], x, h / 2, zz);
      add(C, Cyl(1.9, 1.9, 0.5, 14), greyM, x, h, zz);
      L.push([x, h * 0.6, zz, cols[i % 5], 14]);
    };
    for (let i = 0; i < 15; i++) {
      const t = (i / 15) * 6.283;
      if (Math.abs(Math.sin(t)) > 0.3) pyl(1020 + Math.sin(t) * 48, LAZ(1185) + Math.cos(t) * 48, 31, i);
    }
    for (let i = 0; i < 11; i++) pyl(1020, LAZ(1085) + i * 62, 22 - i * 1.4, i);
  }
  // ---- hangars, cargo, remote stands, car parks
  const box = (x, a, w, d, h, c, rf = roofW) => {
    add(C, Box(w, h, d), M(c), x, h / 2, LAZ(a));
    add(C, Box(w + 1.4, 1, d + 1.4), rf, x, h, LAZ(a));
    for (let i = 0; i < (w * d) / 1500; i++) add(C, Box(4, 1.6, 4), greyM, x + (r() - 0.5) * (w - 12), h + 1, LAZ(a) + (r() - 0.5) * (d - 12));
  };
  for (const [x, a, w, d, h, c, rf] of [
    [690, 3120, 150, 130, 27, 0xdadcdc, roofW],
    [690, 3330, 150, 170, 30, 0xc9ced2, roofW],
    [930, 3240, 170, 210, 32, 0xe8e9e7, roofW],
    [1180, 3130, 130, 110, 24, 0x7c8084, M(0x4d5054)],
    [1180, 3330, 130, 150, 27, 0x8a8f94, M(0x4d5054)]
  ]) {
    box(x, a, w, d, h, c, rf);
    for (let q = -d / 2 + 14; q < d / 2; q += 26) add(C, Box(0.6, h - 7, 24), M(0x5d6a76), x - w / 2 - 0.2, (h - 7) / 2, LAZ(a) + q);
    for (let q = -d / 2 + 20; q < d / 2; q += 34) add(C, Box(w, 2, 3), glassM, x, h + 1.2, LAZ(a) + q);
  }
  for (let i = 0; i < 6; i++) {
    box(760, -240 + i * 235, 74, 200, 13, [0xd2cfc6, 0xb9c1c6, 0xe0ddd4][i % 3]);
    for (let q = -90; q <= 90; q += 15) add(C, Box(0.3, 5, 9), M(0x7c8790), 722.8, 2.5, LAZ(-240 + i * 235) + q);
    for (let q = 0; q < 9; q++) add(C, Box(2.6, 2.8, 12), [wallW, redM, M(0x2a5b96), yelM][(r() * 4) | 0], 806, 1.9, LAZ(-320 + i * 235 + q * 18));
    if (i % 2) park.push({ k: wide[i % wide.length], x: 660, z: LAZ(-240 + i * 235), ry: -Math.PI / 2 });
  }
  for (let i = 0; i < 4; i++) box(-320, 1750 + i * 330, 90, 240, 14, [0xc9c4b8, 0xdadad4, 0xaeb7bc, 0xd8cdb8][i]);
  for (let i = 0; i < 5; i++) for (const x of [640, 1180]) if (r() < 0.75) park.push({ k: wide[(r() * wide.length) | 0], x, z: LAZ(3640 + i * 88), ry: x < 900 ? Math.PI / 2 : -Math.PI / 2 });
  for (const [k, x, a] of [
    [wide[0], 122, 260],
    [narrow[0], 372, 760],
    [narrow[1 % narrow.length], 372, 900],
    [wide[1 % wide.length], 1498, 2380]
  ])
    park.push({ k, x, z: LAZ(a), ry: Math.PI });
  for (const [x0, x1, a0, a1] of [
    [1330, 1600, -380, 1130],
    [1660, 2050, 120, 1130],
    [860, 990, 620, 1040],
    [1130, 1310, 250, 1080]
  ]) {
    drect(C, (x0 + x1) / 2, LAZ((a0 + a1) / 2), x1 - x0, a1 - a0, 0x5d5f62, -78);
    for (let x = x0 + 12; x < x1 - 8; x += 17)
      for (let a = a0 + 8; a < a1 - 8; a += 2.9) {
        if ((a - a0) % 150 < 14) continue;
        if (r() < 0.45) cars.push([x + (r() < 0.5 ? 2.6 : -2.6), 0, LAZ(a), Math.PI / 2, 1, carCols[(r() * carCols.length) | 0]]);
      }
    for (let a = a0 + 40; a < a1; a += 110) for (let x = x0 + 30; x < x1; x += 90) L.push([x, 10, LAZ(a), '#ffdcae', 6]);
  }
  instChunks(C, carFar.geometry, carFar.material, LOWT ? cars.filter((q, i) => i % 3 == 0) : cars, 420, false).forEach(noMir);
  // the burger stand under the approach, where people watch the landings
  {
    const x = 2330,
      z = LAZ(1072);
    drect(C, x, z, 74, 66, 0x5d5f62, -77);
    add(C, Box(16, 4.6, 24), M(0xf6f3ea), x, 2.3, z);
    add(C, Box(17.4, 1.2, 25.4), redM, x, 4.9, z);
    add(C, Cyl(0.35, 0.35, 15, 8), wallW, x + 22, 7.5, z + 18);
    add(C, Box(0.8, 3.6, 10), textM('BURGERS', '#c8202a', '#fff'), x + 22, 13, z + 18);
    for (let i = 0; i < 6; i++) palms.push([x - 30 + i * 12, 0, z - 28, i, 1.1, 0x788642]);
  }
  // ---- stadium, forum, dome
  {
    const g = new T.Group();
    g.position.set(1283, 0, 2706);
    C.add(g);
    drect(g, 0, 0, 640, 620, 0x7d7f80, -78);
    const sh = new T.SphereGeometry(1, 48, 12, 0, 6.2832, 0, Math.PI / 2);
    add(g, sh, M(0xe9eef0, { roughness: 0.25, metalness: 0.35 }), 0, 13, 0).scale.set(128, 34, 168);
    add(g, new T.TorusGeometry(1, 0.045, 8, 60), wallW, 0, 15, 0, Math.PI / 2).scale.set(132, 172, 90);
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * 6.283;
      add(g, Box(2, 15, 2), wallW, Math.cos(t) * 128, 7, Math.sin(t) * 168);
    }
    drect(g, 0, 260, 200, 70, 0x3f7f92, -77);
    const f = new T.Group();
    f.position.set(1841 - 1283, 0, -183);
    g.add(f);
    add(f, Cyl(58, 58, 20, 48), M(0xa8432f), 0, 10);
    add(f, Cyl(63, 63, 3, 48), M(0xb84c34), 0, 21);
    add(f, Cyl(20, 60, 5, 48), roofW, 0, 25);
    for (let i = 0; i < 40; i++) add(f, Box(1.6, 20, 1.6), M(0xc25a40), Math.cos(i * 0.157) * 62, 10, Math.sin(i * 0.157) * 62);
    add(C, new T.SphereGeometry(1, 40, 12, 0, 6.2832, 0, Math.PI / 2), M(0xc9d2d6, { roughness: 0.3, metalness: 0.4, flatShading: true }), 402, 0, 2235).scale.set(86, 40, 100);
    drect(C, 402, 2235, 240, 260, 0x86888a, -78);
  }
  // ---- downtown, brought closer than it is so it stands on the horizon
  {
    const dx = 4760,
      dz = 3560;
    drect(C, dx, dz, 900, 1000, 0x7c7b78, -83);
    for (let i = -4; i <= 4; i++) {
      drect(C, dx, dz + i * 110, 900, 16, 0x505257, -82);
      drect(C, dx + i * 100, dz, 16, 1000, 0x505257, -82);
    }
    for (let i = -4; i < 4; i++)
      for (let j = -4; j < 4; j++) {
        const x = dx + i * 100 + 50,
          z = dz + j * 110 + 55,
          q = Math.exp(-((i + 0.5) ** 2 + (j + 0.5) ** 2) / 6),
          h = 26 + r() * 40 + q * (70 + r() * 150),
          w = 42 + r() * 26,
          d = 42 + r() * 30,
          k = [2, 6, 2, 7, 1][(r() * 5) | 0];
        if (r() < 0.06) continue;
        add(C, walls(rectR(w, d), 0, h, [0xa9b7bd, 0x74818b, 0xc9d3da, 0xb9a78e, 0x93a0aa][(r() * 5) | 0], r), FAC[k], x, 0, z);
        add(C, capG(rectR(w, d), h), roofL, x, 0, z);
        add(C, Box(w * 0.5, 7, d * 0.5), greyM, x, h + 3, z);
        if (h > 120) L.push([x, h + 9, z, '#ff3322', 8]);
      }
    // a round crowned tower and a glass sail with a spire
    add(C, walls(ngon(27, 20), 0, 285, 0xd8d3c6, r), FAC[7], dx + 20, 0, dz - 20);
    add(C, walls(ngon(22, 20), 285, 306, 0xe8e4da, r), FAC[6], dx + 20, 0, dz - 20);
    add(C, Cyl(23, 23, 2, 20), roofL, dx + 20, 306, dz - 20);
    add(C, walls(rectR(38, 66), 0, 290, 0x8fa6b2, r), FAC[2], dx - 80, 0, dz + 70);
    const s = new T.Shape();
    s.moveTo(-33, 0);
    s.quadraticCurveTo(0, 42, 33, 0);
    const g = new T.ExtrudeGeometry(s, { depth: 38, bevelEnabled: false });
    g.rotateY(Math.PI / 2);
    add(C, g, M(0x8fa6b2, { metalness: 0.5, roughness: 0.2 }), dx - 99, 290, dz + 70);
    add(C, Cyl(0.4, 1.6, 50, 8), greyM, dx - 80, 330, dz + 70);
    L.push([dx - 80, 356, dz + 70, '#ff3322', 9]);
  }
  // ---- the refinery and the power station by the beach
  {
    drect(C, -2575, LAZ(3375), 1800, 2200, 0x8c8576, -83);
    const tk = [],
      tp = [];
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 8; j++) {
        if (i > 3 && i < 8 && j > 2 && j < 6) continue;
        const x = -3340 + j * 218,
          a = 2420 + i * 190,
          R = 26 + r() * 20,
          h = 12 + r() * 6;
        tk.push([x, h / 2, LAZ(a), 0, [R, h, R], [0xe6e4dc, 0xd3cbb6, 0xf0efea][(r() * 3) | 0]]);
        tp.push([x, h + 0.7, LAZ(a), 0, [R * 1.01, 1.6, R * 1.01], 0xc9c8c2]);
        drect(C, x, LAZ(a), 130, 130, 0x9d9480, -82);
      }
    instChunks(C, Cyl(1, 1, 1, 24), whiteM, tk, 900, false);
    instChunks(C, Cyl(0.15, 1, 1, 24), whiteM, tp, 900, false);
    for (let i = 0; i < 44; i++) {
      const x = -2580 + (r() - 0.5) * 560,
        z = LAZ(3390) + (r() - 0.5) * 640,
        h = 14 + r() * r() * 62;
      add(C, Cyl(1.6 + r() * 2.4, 2 + r() * 2.6, h, 10), r() < 0.6 ? greyM : wallW, x, h / 2, z);
      if (r() < 0.5) add(C, Box(18 + r() * 24, 9 + r() * 9, 12), M(0x8d9396), x + 14, 6, z);
      if (h > 26) for (let y = 10; y < h; y += 9) add(C, Cyl(4, 4, 0.5, 8), M(0x77705f), x, y, z);
      L.push([x, h + 1, z, r() < 0.7 ? '#ffdca0' : '#ff5540', 6]);
    }
    for (let i = 0; i < 9; i++) add(C, Box(560, 1, 5), M(0x9aa0a2), -2580, 6, LAZ(3100 + i * 72));
    for (let i = 0; i < 3; i++) {
      const x = -860 - i * 60,
        z = LAZ(4480);
      for (let k = 0; k < 5; k++) add(C, Cyl(3.6 - k * 0.3, 3.9 - k * 0.3, 15, 14), k % 2 ? redM : wallW, x, 7.5 + k * 15, z);
      L.push([x, 77, z, '#ff3322', 7]);
    }
    box(-920, 4430, 200, 46, 24, 0xc3c0b6);
  }
  // ---- beach: huts, towers, palms; boats and tankers on the sea
  const SY = seaL('lax'),
    { boat, sail, fleet } = mkBoats(C),
    shoreZ = x => {
      let z = -5200;
      while (laxE(x, z) > 60 && z > -9000) z -= 10;
      return z;
    };
  for (let i = 0; i < 16; i++) {
    const x = -3000 + i * 400,
      z = shoreZ(x),
      y = laxH(x, z);
    add(C, Box(4, 2.6, 4), M(0x6fb1c4), x, y + 3.4, z);
    add(C, Box(5.4, 0.3, 5.4), roofW, x, y + 4.9, z);
    for (const s of [-1, 1]) for (const e of [-1, 1]) add(C, Box(0.3, 3, 0.3), wallW, x + s * 1.7, y + 1, z + e * 1.7);
  }
  for (let i = 0; i < 40; i++) sail(-3500 + r() * 8000, -7300 - r() * 3600, r() * 6, [0xf4f4f4, 0xd2402a, 0x2d6ca2, 0xf2c230][(r() * 4) | 0], SY);
  for (let i = 0; i < 18; i++) boat(-3500 + r() * 8000, -7100 - r() * 2600, r() * 6, 1.5 + r() * 2, [0xd2402a, 0x2d6ca2, 0xe8a820][(r() * 3) | 0], SY);
  for (const [x, z, t] of [
    [-2600, -8300, 0.5],
    [-3700, -9100, 1.4]
  ]) {
    const g = new T.Group(),
      h = new T.Shape();
    g.position.set(x, SY, z);
    g.rotation.y = t;
    C.add(g);
    [
      [-17, 120],
      [17, 120],
      [18, -90],
      [0, -130],
      [-18, -90]
    ].forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(g, new T.ExtrudeGeometry(h, { depth: 11, bevelEnabled: false }), M(0x7a2a22), 0, 9, 0, Math.PI / 2);
    add(g, Box(30, 16, 14), wallW, 0, 17, 98);
    add(g, Box(32, 3, 6), glassM, 0, 23, 92);
    for (let i = 0; i < 6; i++) add(g, Box(3, 1.6, 26), M(0x9aa0a2), 0, 10, -70 + i * 28);
    fleet.push([g, 250]);
  }
  afloat(C, fleet);
  // scrub on the hills and by the dunes
  for (let i = 0, n = 0; i < 9000 && n < (LOWT ? 500 : 1400); i++) {
    const x = (r() - 0.5) * 16000,
      z = 9800 - r() * 16000,
      h = laxH(x, z);
    if (h < 14 || laxE(x, z) < 300 || fbmN(x / 300, z / 300) < 0.5) continue;
    n++;
    trees.push([x, h - 0.6, z, r() * 6, 0.7 + r() * 0.8, [0x5d6a35, 0x6b7440, 0x4e5c30][(r() * 3) | 0]]);
  }
  bake(C, 700);
  plant(C, 3, palms, 700, false);
  plant(C, 0, trees, 800, false);
  halos(C, L);
  const tr = new Traffic(C, segs, LOWT ? 260 : 750, r),
    t2 = new Traffic(
      deck,
      [
        [832, LAZ(1270), 832, LAZ(2205)],
        [1086, LAZ(1270), 1086, LAZ(2205)]
      ],
      34,
      r
    );
  anims.push({
    map: C,
    f: t => {
      tr.step(t);
      t2.step(t);
    }
  });
  C.userData.park = park;
  C.userData.rw = RW;
  return C;
}
// the other three runways
function laxRunways(A) {
  for (const [x, a, l, n] of [
    [243, -291, 3939, ['25R', '07L']],
    [1626, 1596, 3135, ['24L', '06R']],
    [1834, 1561, 2721, ['24R', '06L']]
  ]) {
    const g = new T.Group();
    g.position.set(x, 0, -a);
    g.add(makeAirport(l, { bare: 1, notw: 1, rw: n }));
    A.add(g);
  }
}
