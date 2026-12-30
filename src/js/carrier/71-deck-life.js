// ---------- carrier: who and what stands on deck, the landing officers' platform, and putting the whole ship together ----------
function cvPeople(p, LG) {
  const r = rng(41),
    P = new T.Group();
  P.position.set(0, 0, 170);
  P.userData.keep = 1;
  p.add(P);
  // whoever has work inside the landing area is only there while catapult three or four is in use
  const W = new T.Group(),
    W1 = new T.Group();
  W.position.copy(P.position);
  W.userData.keep = W1.userData.keep = 1;
  p.add(W);
  W.add(W1);
  const at = (x, z, ry, j, k) => cvMan(Math.abs(cvL(x, z)[0]) < 17 && z > 98 ? W1 : P, x, z - 170, ry, j, k),
    J = 'ygbrwnpgybgr';
  // around each catapult: two topside checkers, hook-up crew, directors, always outside the safety lines
  CV.cats.forEach(([a, b], i) => {
    const ry = Math.atan2(a[0] - b[0], a[1] - b[1]),
      c = Math.cos(ry),
      n = Math.sin(ry),
      q = (x, z, f, j, k) => at(a[0] + x * c + z * n, a[1] - x * n + z * c, ry + f, j, k),
      s = i == 0 || i == 2 ? 1 : -1;
    q(-s * 8.8, -9, -s * 1.9 + Math.PI * 0, 'y', 0);
    q(s * 8.4, 3, s * 1.5, 'g', 2);
    q(s * 8.9, 6, s * 1.6, 'g', 0);
    q(s * 9.6, 11, s * 1.8, 'w', 3);
    q(s * 9.2, -4, s * 1.4, 'r', 0);
    if (i < 2) q(-s * 8.8, 9, -s * 1.4, 'g', 2);
    q(s * 10.4, 15, s * 1.7, 'b', 1);
  });
  // groups along the island and the parked aircraft
  for (let i = 0; i < 26; i++) {
    const z = 158 + r() * 118,
      x = 18.6 + r() * 1.4;
    if (z > 200 && z < 253) at(19.4 + r() * 0.7, z, 1.57 + (r() - 0.5) * 1.6, J[(i * 5) % J.length], [0, 0, 3, 1][(r() * 4) | 0]);
    else at(x + r() * 9, z, r() * 6.3, J[(i * 5) % J.length], [0, 0, 3, 1][(r() * 4) | 0]);
  }
  for (const [x, z, f, j, k] of [[18.4, 262, 2, 'b', 1], [19.4, 263.4, 2.2, 'b', 1], [18.8, 201, 0.6, 'r', 0], [19.7, 200.2, -0.6, 'r', 3], [20.4, 201.4, 2.6, 'r', 0], [18.2, 96, 1, 'p', 0], [19.4, 95, -2, 'p', 0], [22, 124, 0.4, 'n', 0], [26, 126, 2.4, 'n', 0], [31, 156, 1, 'b', 0]]) at(x, z, f, j, k);
  bake(P, 60);
  bake(W1, 60);
  // landing officers: a platform hung on the port edge beside the wires, with a windscreen and a net to jump into
  const g = new T.Group();
  g.position.set(-15.2, 0, -30);
  LG.add(g);
  add(g, Box(3.4, 0.2, 7), cvM.dark, -1.4, -0.65, 0);
  cvRail(g, [[-3.0, -0.6, -3.4], [-3.0, -0.6, 3.4]], 1.05, cvM.rail, 1.4);
  add(g, Box(3.0, 1.7, 0.08), cvM.haze, -1.4, 0.25, -3.4);
  add(g, Box(2.7, 0.75, 0.1), cvM.win, -1.4, 0.72, -3.4);
  add(g, Box(1.0, 0.95, 0.5), cvM.dk, -2.3, -0.1, -2.7);
  add(g, Box(0.8, 0.4, 0.04), G(0x1d6a4a), -2.3, 0.2, -2.43, -0.5);
  const o = new T.Group();
  o.position.set(-1.3, -0.55, 0);
  o.userData.keep = 1;
  g.add(o);
  // they look aft, at the aircraft on its way in
  for (const [x, z, f, k] of [[0.7, -1.6, 3.0, 4], [0.1, -0.3, 3.3, 0], [-0.7, 0.7, 3.1, 0], [0.5, 1.3, 2.9, 3], [-0.9, -1.4, 3.6, 0]]) cvMan(o, x, z, f, 'w', k);
  bake(o);
  return [P, W, o];
}
function cvVehicles(p) {
  cvTug(p, 17.4, 163, 0.5);
  cvTug(p, 18.4, 254.5, -0.3);
  cvTug(p, 31.4, 97.5, 0.6);
  cvTug(p, 17.8, 178, 0.9);
  cvBar(p, 27.8, 100.4, 0.5);
  cvBar(p, 16.9, 169.5, 0.4);
  cvFire(p, 18.9, 197.5, 0.15);
  cvCrane(p, 22.4, 291, 0.12);
  // bomb carts, chocks, starter carts
  const r = rng(17);
  for (const [x, z, a] of [[27.4, 200, 1.5], [22.6, 200, 1.5], [25, 200, 1.5], [32.6, 256, 0.1], [22.5, 256, 0.1]]) {
    const g = kitAt(p, x, z, a);
    add(g, Box(0.9, 0.1, 2.6), cvM.yel, 0, 0.42, 0);
    for (const s of [-1, 1]) for (const q of [-0.9, 0.9]) add(g, Cyl(0.18, 0.18, 0.12, 12), cvM.blk, s * 0.45, 0.18, q, 0, 0, Math.PI / 2);
    if (r() < 0.8) for (const s of [-0.22, 0.22]) {
      add(g, Lathe([[0, -1.1], [0.1, -0.85], [0.16, -0.3], [0.16, 0.5], [0.08, 1.0], [0, 1.05]], 14).rotateX(Math.PI / 2), M(0x6b7259), s, 0.64, 0);
      for (let i = 0; i < 4; i++) add(g, Box(0.02, 0.36, 0.26), M(0x6b7259), s, 0.64, 0.95, 0, 0, (i * Math.PI) / 4);
    }
  }
}
// parked aircraft [livery, x, z, heading] in the ship frame, wings swept back, tails toward the water. Clear of the landing area
// and of the spread wings of a jet on any of the four catapults
const CVPARK = [
  [1, 31.2, 116, 0.02],
  [0, 28.6, 160, 0.95],
  [1, 28.6, 174.5, 0.95],
  [2, 28.6, 189, 0.95],
  [3, 28.2, 270, 0.95],
  [0, -34, 266.5, 0.14]
];
let CVS = null; // the moving parts of the ship
const buildSea = () => {
  const C = new T.Group(),
    ship = new T.Group(),
    turn = new T.Group(), // the ship frame inside the landing frame
    L = [];
  C.add(ship);
  // the motion turns about a point amidships at the waterline; the landing frame's place on it
  const o = cvL(0, 0);
  turn.position.set(o[0], 0, o[1]);
  turn.rotation.y = -CV.a;
  ship.add(turn);
  const p = new T.Group();
  turn.add(p);
  cvHull(p);
  p.add(cvOg);
  cvFlat(p);
  cvMarks(p);
  cvIsland(p, L);
  cvArms(p);
  cvLights(p, L);
  cvVehicles(p);
  const LG = CV.LG,
    cats = CV.cats.map((_, i) => cvCat(p, i)),
    lens = cvLens(LG, L);
  LG.userData.keep = 0;
  const near = cvPeople(p, LG),
    shooters = CV.cats.map(([a, b], i) => {
      const ry = Math.atan2(a[0] - b[0], a[1] - b[1]),
        s = i == 0 || i == 2 ? -1 : 1,
        c = Math.cos(ry),
        n = Math.sin(ry),
        x = s * 8.2,
        z = -5;
      return cvShooter(p, a[0] + x * c + z * n, a[1] - x * n + z * c, ry + (s > 0 ? 1.45 : -1.45));
    }),
    wires = CV.wires.map((_, i) => cvWire(LG, i));
  bake(p, 60);
  halos(p, L);
  C.userData.park = CVPARK.map(([l, x, z, ry]) => {
    const q = cvL(x, z);
    return { k: 5 + l, x: q[0], z: q[1], ry: ry - CV.a, y: 0 };
  });
  C.userData.near = near;
  CVS = { waist: near[1].children[0], C, ship, cats, wires, lens, shooters, L };
  const cam0 = { wi: 0 };
  wires.forEach(w => cvWireAt(w, cam0));
  return C;
};
buildMap.sea = buildSea;
// the empty "airport" of the sea: everything stands on the ship
const seaPort = () => {
  const A = new T.Group();
  A.userData.papi = PA.map(() => ({ material: { color: new T.Color() } }));
  A.userData.park = maps.sea.userData.park;
  A.userData.near = maps.sea.userData.near;
  return A;
};
const cvQ = new T.Quaternion(),
  cvP = new V3();
// everything on the ship that moves, from the state s and the time t
function cvGear(s, t) {
  if (!CVS) return;
  const [h, pt, rl] = cvMove(t),
    S = CVS.ship,
    // axes of the ship in the landing frame
    ax = cvP.set(Math.cos(CV.a), 0, Math.sin(CV.a));
  cvQ.setFromAxisAngle(ax, pt);
  S.quaternion.setFromAxisAngle(_wb.set(-Math.sin(CV.a), 0, Math.cos(CV.a)), -rl).premultiply(cvQ);
  const c = cvL(0, 170);
  // turn about the point (c, deck level)
  _wn.set(c[0], 0, c[1]);
  S.position.copy(_wn).sub(_wt.copy(_wn).applyQuaternion(S.quaternion));
  S.position.y += h;
  parkG.position.copy(S.position);
  parkG.quaternion.copy(S.quaternion);
  CVS.cats.forEach((C, i) => {
    const on = s.ct == i + 1,
      z = on ? s.cs || 0 : 0,
      j = on ? s.jb || 0 : 0,
      a = j * 0.9;
    C.s.position.z = -z;
    C.J.rotation.x = -a;
    C.J.position.y = 0.02 + Math.sin(a) * 0.02;
    for (const [r, x] of C.rams) {
      r.visible = j > 0.03;
      if (r.visible) r.userData.fit(_tA.set(x, -0.05, C.z0 + JBL * 0.72), _tB.set(x, Math.sin(a) * JBL * 0.56 - 0.12, C.z0 + Math.cos(a) * JBL * 0.56), 0.62);
    }
    C.hb.visible = on && s.cp >= 2 && s.cp < 5;
    C.hb.position.set(0, 0, 1.55);
    const q = !on ? 0 : s.cp == 3 || (s.cp == 2 && s.jb > 0.9) ? 1 : s.cp >= 4 && s.cp < 6 && s.cq < 3.5 ? 2 : 0;
    CVS.shooters[i].poses.forEach((g, k) => (g.visible = k == q && (on || i < 2)));
  });
  CVS.waist.visible = s.ct > 2 && s.cp > 0;
  for (const w of CVS.wires) cvWireAt(w, s);
  cvSteamM.uniforms.t.value = t;
  CV.spin[0].rotation.y = t * 0.9;
  CV.spin[1].rotation.y = t * 1.25 + 1;
  CV.spin[2].rotation.y = t * 3.1;
  // the flag waves
  {
    const P = CV.flag.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i);
      P.setZ(i, Math.sin(x * 3.6 - t * 9) * 0.16 * (x / 2.4) + Math.sin(x * 6.1 - t * 14) * 0.05 * (x / 2.4));
    }
    P.needsUpdate = true;
  }
  // lift 2 goes down to the hangar and comes back, every minute and a half
  const lc = (t + 60) % 92,
    lf = lc < 9 ? smooth(0, 9, lc) : lc < 34 ? 1 : lc < 43 ? 1 - smooth(34, 43, lc) : 0;
  CV.moveLift.position.y = -9.1 * lf;
  // landing light: the ball depends on where the eye is
  const L = CVS.lens;
  cvP.copy(cam.position).sub(world.position);
  const b = s.fin ? s.mb : cvMeat(cvP.x, cvP.y, -cvP.z), // on an approach it shows what the pilot sees, in every camera
    on = Math.abs(b) < 1.12 ? 1 : 0,
    wo = s.wo ? (t * 1.6) % 1 < 0.55 : 0;
  cvBall.u.a.value = clamp(b, -1, 1);
  cvBall.u.on.value = on && !(s.wo && !wo) ? 1 : 0;
  cvBall.r.color.setRGB(wo ? 6 : 0.16, wo ? 0.35 : 0.02, wo ? 0.2 : 0.015);
  cvBall.g.color.setRGB(s.wo ? 0.03 : 0.35, s.wo ? 0.12 : 2.6, s.wo ? 0.05 : 0.9);
  const P = cvBall.h.geometry.attributes;
  P.position.setY(0, 2.25 + clamp(b, -1, 1) * 1.33);
  P.position.needsUpdate = true;
  if (b < -0.68) P.c.setXYZW(0, 1, 0.05, 0.02, on * 2.6);
  else P.c.setXYZW(0, 1, 0.45, 0.06, on * 2.6);
  P.c.needsUpdate = true;
  cvBall.h.visible = !s.wo && cvP.z > L.position.z - 1500;
}
