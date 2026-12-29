function makeAirport(len, op = {}) {
  const A = new T.Group(),
    E = TH - len,
    mid = TH - len / 2,
    lights = [],
    r = rng(9),
    park = [],
    near = [],
    in0 = op.in || 0;
  edgeOn = !op.sea;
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
    gtBlock(A, i, z, r, lights, park, near, op.look || 0);
  }
  // tower, fire station, and what stands between the terminals
  const cars = [];
  if (!op.bare) {
    const K = op.look || 0;
    atcTower(A, -185, TH - 60 - in0, [38, 31, 44][K], K, lights);
    drect(A, -168, TH - 100 - in0, 26, 130, 0, -59, 0, twMat);
    fireHouse(A, -170, TH - 142 - in0, 0, r);
    for (let i = 0; i < nT - 1; i++) {
      const z = TH - 590 - in0 - i * 520;
      drect(A, -174, z, 26, 262, 0, -59, 0, twMat);
      if ((i + K) % 2) deckPark(A, -206, z, 0, 118, r, cars);
      else {
        cargoShed(A, -188, z, 0, 176, r, ['HARBOUR AIR CARGO', 'MAPLE FREIGHT', 'BAY CARGO'][K]);
        park.push({ k: 2 + (i % 3), x: -122, z: z - 34, ry: Math.PI / 2 });
        P(-110, TH - z + 34, 60, 0.35, Yl);
      }
    }
    // hangars, each on its own concrete with a way to the taxiway. Fuel tanks and a freight shed stand between them
    const nH = Math.floor((len - in0) / 750);
    for (let i = 0; i < nH; i++) {
      const z = TH - 500 - in0 - i * 620,
        op_ = i % 2 == 0;
      hangar(A, 178, z, Math.PI, (i + K) % 3, ['OCEANIC TECHNICS', 'NORTHWIND ENGINEERING', 'AERO SERVICE'][(i + K) % 3], lights, op_);
      drect(A, 128, z, 44, 74, 0, -59, 0, twMat);
      drect(A, 92, z, 40, 26, 0, -59, 0, twMat);
      P(100, TH - z, 60, 0.35, Yl);
      park.push(op_ ? { k: 0, x: 186, z, ry: -Math.PI / 2 } : { k: 0, x: 116, z, ry: -Math.PI / 2 });
      if (i == nH - 1) continue;
      if (i % 2) {
        drect(A, 136, z - 310, 52, 130, 0, -59, 0, twMat);
        cargoShed(A, 160, z - 310, Math.PI, 110, r, 'AIR CARGO');
      } else fuelFarm(A, 190, z - 310, Math.PI);
    }
    A.userData.dish = radarMast(A, 178, TH - 250 - in0);
  }
  // wind socks near both touchdown zones, on the side away from the slope lights
  if (!op.ow) {
    A.userData.sock = [windSock(A, 44, TH - 400), windSock(A, -44, E + 400)];
    // boards: the runway in white on red at every hold line, the way in black on yellow beside the taxiway
    const R = (op.rw || ['27', '09']).join('-');
    if (!op.notw)
      for (const s of [-1, 1])
        for (let D = 45, i = 1; D <= len - 40; D += (len - 85) / Math.max(2, Math.round(len / 700)), i++) {
          const n = (s < 0 ? 'A' : 'B') + i;
          for (const q of [-1, 1]) taxiSign(A, s * 47.5, TH - D + q * 18.5, 0, [[n, 'b'], [R, 'r']]);
          taxiSign(A, s * 77.5, TH - D + 19, Math.PI / 2, [[n[0], 'b'], [s < 0 ? n + '→' : '←' + n, 'y']]);
        }
  }
  for (let D = 300; D < len; D += 300) {
    const n = Math.round((len - D) / 300);
    const o = add(A, Box(1.7, 1.4, 0.2), textM(String(n), '#111', '#fff'), 36, 1.1, TH - D);
    add(A, Box(1.4, 0.5, 0.12), greyM, 36, 0.25, TH - D);
  }
  // perimeter fence line and service road
  if (!op.bare && !in0) for (const s of [-1, 1]) drect(A, s * 236, mid, 7, len + 200, 0x4a4c50, -57);
  edgeOn = 1;
  bake(A, 500);
  if (cars.length) instChunks(A, carFar.geometry, carFar.material, cars, 300, false);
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
