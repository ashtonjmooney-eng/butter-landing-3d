function makeAirport(len, op = {}) {
  const A = new T.Group(),
    E = TH - len,
    mid = TH - len / 2,
    lights = [],
    r = rng(9),
    park = [],
    near = [],
    in0 = op.in || 0;
  drect(A, 0, mid, 90, len + (op.sea || op.noal ? 112 : 240), 0, -60, 0, twMat).material = twMat;
  if (!op.bare) {
    const a = TH - (in0 || 50),
      b = E + 50;
    drect(A, -115, (a + b) / 2, 98, a - b, 0, -59, 0, twMat);
    in0 ? drect(A, 150, (a + b) / 2 - 60, 80, a - b - 300, 0, -59, 0, twMat) : drect(A, 150, mid, 80, len * 0.6, 0, -59, 0, twMat);
  }
  if (!op.notw) for (const s of [-1, 1]) drect(A, s * 62, mid, 24, len + 60, 0, -58, 0, twMat);
  drect(A, 0, mid, 60, len, 0, -50, 0, rwMat);
  const P = (x, D, w, d, c = 0xc9c9c6) => drect(A, x, TH - D, w, d, c, -40),
    Yl = 0xe9b52a;
  // paint
  for (let D = 130; D < len - 130; D += 50) P(0, D, 0.9, 30);
  for (const s of [-1, 1]) {
    P(s * 28.5, len / 2, 0.9, len);
    for (let i = 0; i < 8; i++) for (const D of [30, len - 30]) P(s * (3.4 + i * 3.2), D, 1.7, 34);
    for (const q of [300, len - 300]) P(s * 11, q, 6, 48);
    for (const D of [150, 450, 600, 750])
      for (let j = 0; j < (D < 500 ? 3 : D < 700 ? 2 : 1); j++) for (const q of [D, len - D]) if (len > 2000 || D < 700) P(s * (7 + j * 3), q, 1.8, 22.5);
  }
  for (const [t, D, ro] of [
    [(op.rw || ['27', '09'])[0], 84, 0],
    [(op.rw || ['27', '09'])[1], len - 84, Math.PI]
  ]) {
    const m = new T.MeshStandardMaterial({
      map: tex(256, 384, x => {
        x.fillStyle = '#fff';
        x.font = `bold ${t.length > 2 ? 140 : 215}px Arial`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.scale(1, 1.5);
        x.fillText(t, 128, 134);
      }),
      alphaTest: 0.5,
      ...DEC,
      roughness: 0.8
    });
    const o = add(A, new T.PlaneGeometry(20, 30), m, 0, 0, TH - D, -Math.PI / 2, 0, ro);
    o.castShadow = false;
    o.renderOrder = -39;
    o.userData.keep = 1;
  }
  // taxiway links and lines
  for (const s of op.notw ? [] : [-1, 1]) {
    for (let D = 45; D <= len - 40; D += (len - 85) / Math.max(2, Math.round(len / 700))) {
      drect(A, s * 42, TH - D, 26, 30, 0, -49, 0, twMat);
      P(s * 42, D, 30, 0.35, Yl);
      P(s * 47, D, 0.35, 26, Yl);
      P(s * 47.9, D, 0.35, 26, Yl);
    }
    P(s * 62, len / 2, 0.35, len + 40, Yl);
    for (const e of [-11.4, 11.4]) P(s * 62 + e, len / 2, 0.25, len + 40, Yl);
  }
  // lights
  for (let D = 0; D <= len; D += 60)
    for (const s of [-1, 1]) {
      add(A, Cyl(0.13, 0.2, 0.45, 6), yelM, s * 30.5, 0.22, TH - D);
      add(A, Ball(0.2, 6), G(0xfff1cf), s * 30.5, 0.55, TH - D);
      lights.push([s * 30.5, 0.6, TH - D, D > len - 600 ? '#ffcf60' : '#fff3d8', 1.5]);
    }
  for (let D = 15; D < len; D += 30) lights.push([0, 0.12, TH - D, D > len - 300 ? '#ff4433' : '#fff3d8', 0.75]);
  for (let D = 30; D < 900; D += 30) for (const s of [-1, 1]) for (const k of [9, 10.5, 12]) lights.push([s * k, 0.1, TH - D, '#fff3d8', 0.6]);
  for (let i = -14; i <= 14; i++) {
    lights.push([i * 2.05, 0.35, TH + 3, '#35ff6a', 1.3]);
    lights.push([i * 2.05, 0.35, E - 3, '#ff3322', 1.3]);
  }
  for (const s of op.notw ? [] : [-1, 1])
    for (let D = 0; D < len; D += 42)
      for (const e of [-12.5, 12.5]) {
        lights.push([s * 62 + e, 0.4, TH - D, '#3a6bff', 0.9]);
      }
  // approach lights
  for (let i = 1; i <= (op.noal ? 0 : 24); i++) {
    const z = TH + i * 30,
      wd = i == 10 ? 15 : 2.4;
    if (op.sea && i > 2) for (const k of [-1, 1]) add(A, Cyl(0.35, 0.45, 8, 8), greyM, k * wd * 0.8, -3.4, z);
    if (z < -790) add(A, Box(wd * 2 + 1, 0.12, 0.2), greyM, 0, 0.9, z);
    if (z < -790) for (const k of [-1, 1]) add(A, Cyl(0.06, 0.06, 0.9, 5), greyM, k * wd * 0.8, 0.45, z);
    if (z < -790) for (let x = -wd; x <= wd + 0.1; x += i == 10 ? 2 : 1.2) lights.push([x, 1.1, z, '#fff6e2', 1.4]);
  }
  A.userData.papi = PA.map((a, i) => {
    const x = -52 + i * 5;
    add(A, Box(2.4, 0.8, 1.5), redM, x, 0.7, TH - 310);
    for (const k of [-0.8, 0.8]) add(A, Cyl(0.06, 0.06, 0.4, 5), greyM, x + k, 0.2, TH - 310);
    const m = new T.Mesh(new T.SphereGeometry(0.75, 12, 8), new T.MeshBasicMaterial({ fog: false }));
    m.position.set(x, 0.95, TH - 309);
    m.userData.keep = 1;
    A.add(m);
    return m;
  });
  A.userData.papiB = PA.map((a, i) => {
    const q = A.userData.papi[i],
      m = new T.Mesh(q.geometry, new T.MeshBasicMaterial({ fog: false }));
    m.position.set(-q.position.x, 0.95, -(3000 + len) - q.position.z);
    m.userData.keep = 1;
    A.add(m);
    add(A, Box(2.4, 0.8, 1.5), redM, m.position.x, 0.7, m.position.z - 1);
    return m;
  });
  // terminal side
  const nT = op.bare ? 0 : Math.max(2, Math.floor((len - 300 - in0) / 520));
  for (let i = 0; i < nT; i++) {
    const z = TH - 330 - in0 - i * 520;
    gtBlock(A, i, z, r, lights, park, near);
  }
  // tower
  if (!op.bare) {
    const o = new T.Group();
    o.position.set(-185, 0, TH - 60 - in0);
    A.add(o);
    add(o, Cyl(3.2, 4.6, 30, 16), wallW, 0, 15);
    add(o, Cyl(6.4, 4, 4, 16), wallW, 0, 31);
    add(o, Cyl(7, 6, 4.4, 16), M(0x2b4a5c, { metalness: 0.6, roughness: 0.12 }), 0, 35.2);
    add(o, Cyl(7.3, 7.3, 0.8, 16), wallW, 0, 37.8);
    add(o, Cyl(0.1, 0.16, 8, 6), redM, 1.5, 42);
    add(o, Ball(0.35, 8), G(0xff3322), 1.5, 46);
    lights.push([-183.5, 46, TH - 60 - in0, '#ff3322', 5]);
  }
  // hangars, fire station, radar
  for (let i = 0; i < (op.bare ? 0 : Math.floor((len - in0) / 750)); i++) {
    const z = TH - 500 - in0 - i * 620,
      o = new T.Group();
    o.position.set(178, 0, z);
    A.add(o);
    const g = new T.CylinderGeometry(27, 27, 62, 24, 1, false, 0, Math.PI);
    const h = add(o, g, M([0xb8c2cb, 0x9fb4c4, 0xc9c2b4][i % 3], { metalness: 0.35, roughness: 0.45 }), 0, 0, 0, 0, 0, Math.PI / 2);
    h.scale.x = 0.72;
    add(o, Box(0.5, 15, 44), M(0x2c3540), -31, 7.5, 0);
    for (let k = -18; k <= 18; k += 9) add(o, Box(0.4, 15, 0.5), greyM, -31.4, 7.5, k);
    add(o, Box(0.3, 2.4, 30), [redM, M(0x1f5f99), yelM][i % 3], -31.4, 16.4, 0);
    if (i % 2) park.push({ k: 0, x: 116, z, ry: -Math.PI / 2 });
  }
  if (!op.bare) {
    const o = new T.Group();
    o.position.set(112, 0, TH - 300 - in0);
    A.add(o);
    add(o, Cyl(1.8, 2.6, 13, 8), wallW, 0, 6.5);
    const d = new T.Group();
    d.position.y = 14;
    d.userData.keep = 1;
    o.add(d);
    const sh = new T.CylinderGeometry(7, 7, 3.4, 20, 1, true, -0.75, 1.5);
    sh.translate(0, 0, -6);
    add(d, sh, Object.assign(redM.clone(), { side: T.DoubleSide, userData: {} }));
    add(d, Box(0.5, 0.5, 3), greyM, 0, 0, -0.5);
    A.userData.dish = d;
  }
  for (let D = 300; D < len; D += 300) {
    const n = Math.round((len - D) / 300);
    const o = add(A, Box(1.7, 1.4, 0.2), textM(String(n), '#111', '#fff'), 36, 1.1, TH - D);
    add(A, Box(1.4, 0.5, 0.12), greyM, 36, 0.25, TH - D);
  }
  // perimeter fence line and service road
  if (!op.bare && !in0) for (const s of [-1, 1]) drect(A, s * 236, mid, 7, len + 200, 0x4a4c50, -57);
  bake(A, 500);
  halos(A, lights);
  A.userData.park = park;
  A.userData.near = near;
  return A;
}
function buildAirport(len) {
  if (airport) {
    world.remove(airport);
    airport.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      const m = o.material;
      if (m && m.map) m.map.dispose();
    });
  }
  airport = siteAirport(simMap, len);
  world.add(airport);
  papi = airport.userData.papi;
  setParked(airport.userData.park);
}
