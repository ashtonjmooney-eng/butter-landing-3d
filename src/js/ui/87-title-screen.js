// ---------- title screen: a film of the aircraft flying, landing and taking off at Harbour City ----------
let demo = null;
function dropDemo() {
  shedHide();
  if (demo) demo.P.forEach(freePlane);
  demo = null;
  puffs = [];
}
function demoInit() {
  showMap('city');
  setTime(16.4);
  showFar();
  puffs = [];
  partG = 0;
  demo = { t: 0, shot: 0, st: 0, P: [], hit: 0 };
  [
    [2, 0],
    [0, 3],
    [1, 1],
    [3, 16]
  ].forEach(([t, l]) => {
    const p = dryAir(clean(() => buildPlane(t, l, PHONE)));
    world.add(p.root);
    demo.P.push(p);
  });
}
const dPath = (t, k) => {
  const a = t * 0.085 + k * 1.55,
    q = o => new V3(-60 + Math.sin(a + o) * 430, 190 + Math.sin((a + o) * 2 + k) * 28 + k * 16, -1080 + Math.cos(a + o) * 560),
    p = q(0),
    n = q(0.01),
    m = q(0.02);
  const h = Math.atan2(-(n.x - p.x), -(n.z - p.z));
  const h2 = Math.atan2(-(m.x - n.x), -(m.z - n.z));
  let dh = h2 - h;
  if (dh > 3) dh -= 6.283;
  if (dh < -3) dh += 6.283;
  return { p, h, bank: clamp(-dh * 26, -0.5, 0.5), pit: Math.atan2(n.y - p.y, Math.hypot(n.x - p.x, n.z - p.z)) + 0.03 };
};
// a landing as a function of the time t in the shot: wheels touch at t = 5
const TD0 = 1840;
function filmLand(P, t) {
  const S = P.S,
    u = t - 5,
    a = Math.max(0, u),
    v = u < 0 ? 70 : Math.max(20, 70 - a * 2.6),
    s = Object.assign(shedS0(), {
      d: TD0 + (u < 0 ? 70 * u : 70 * a - 1.3 * a * a),
      x: u < 0 ? Math.sin(t * 0.9) * 0.5 : 0,
      v,
      down: +(u >= 0),
      t: demo.t,
      fl: 1,
      gr: 1,
      p: u < 0 ? lerp(0.055, 0.088, smooth(-2.6, -0.3, u)) : 0.088 * (1 - smooth(0.7, 3.4, a)),
      roll: u < 0 ? Math.sin(t * 1.7) * 0.022 * clamp(-u) : 0,
      sp: smooth(0.15, 0.8, a),
      rev: smooth(1.2, 2.2, a),
      spin: (70 * a) / S.tr,
      fx: u < 0 ? 0.024 + Math.sin(t * 5) * 0.003 : 0.006 - 0.03 * Math.exp(-a * 1.7) * Math.cos(a * 11),
      ext: u < 0 ? 1 : clamp(0.02 + 0.98 * Math.exp(-a * 9) - 0.34 * Math.exp(-a * 1.9) * Math.sin(a * 7), -0.4, 1),
      tl: S.ax > 1 && !S.conc ? 0.21 * (1 - smooth(0.7, 2.8, a)) : 0
    });
  const pc = (S.ext * 0.6) / -S.nzG;
  s.next = clamp(Math.sin(s.p) / pc, 0, 1);
  s.h = -lowOf(P, s) + (u < 0 ? (3.6 * u * u) / (1.6 - u) : 0);
  s.hA = s.h;
  if (u >= 0 && !demo.hit) {
    demo.hit = 1;
    for (let i = 0; i < 34; i++)
      for (const [x, z] of legsAt(S)) puff('tyre', s.x + x + R1(0.8), 0.4, -s.d + z + R1(1.6) + i * 0.12, R1(1.6), 0.6 + Math.random() * 1.8, -70 * (0.08 + Math.random() * 0.3), 1, 1.7);
  }
  return s;
}
// a take-off: the nose lifts at t = 3, the wheels leave the ground at about 4.6
function filmGo(P, t) {
  const S = P.S,
    pm_ = S.conc ? 0.2 : 0.19,
    a = Math.max(0, t - 4.6),
    s = Object.assign(shedS0(), {
      d: 2350 + 74 * t + 1.1 * t * t,
      v: 74 + 2 * t,
      down: +(a <= 0),
      t: demo.t,
      fl: S.conc ? 0.25 : 0.35,
      gr: 1 - smooth(3.4, 8, a),
      p: pm_ * smooth(2.6, 6.4, t),
      spin: (75 * t) / S.tr,
      fx: 0.024 * smooth(2.5, 5.4, t),
      ext: smooth(2.5, 5, t)
    });
  s.next = clamp((Math.sin(s.p) * -S.nzG) / (S.ext * 0.6), 0, 1);
  s.h = -lowOf(P, Object.assign({}, s, { gr: 1 })) + 1.15 * a * a * (1 + a * 0.1);
  s.hA = s.h;
  if (S.conc) for (let i = 1; i < 5; i++) Object.assign(s, { ['e' + i]: 1, ['a' + i]: 1, ['q' + i]: 1, ['o' + i]: 1 });
  return s;
}
// [kind, aircraft, length in seconds]
const FILM = [
  ['front', 0, 9],
  ['touch', 1, 10.5],
  ['tail', 1, 9],
  ['go', 3, 10],
  ['wing', 2, 9],
  ['track', 0, 10.5],
  ['under', 2, 9],
  ['town', 0, 10],
  ['touch', 2, 10.5]
];
function demoStep(dt) {
  const D = demo;
  D.t += dt;
  D.st += dt;
  simT = D.t;
  if (shedOn) {
    shedStep(dt);
    finalM.uniforms.fade.value = finalM.uniforms.red.value = 0;
    return;
  }
  if (D.st > FILM[D.shot][2]) {
    D.st = D.hit = 0;
    D.shot = (D.shot + 1) % FILM.length;
    puffs = [];
  }
  const [sh, k, LEN] = FILM[D.shot],
    real = sh == 'touch' || sh == 'track' ? filmLand(D.P[k], D.st) : sh == 'go' ? filmGo(D.P[k], D.st) : null,
    pose = D.P.map((P, i) => {
      const o = dPath(D.t, i);
      if (i == k && real) {
        posePlane(P, real);
        return { p: new V3(real.x, real.h, -real.d), h: 0 };
      }
      posePlane(P, { x: o.p.x, h: o.p.y, d: -o.p.z, p: o.pit, yaw: o.h, roll: o.bank, t: D.t, tl: 0, ext: 0, next: 0, rev: 0, sp: 0, spin: 0, crashed: 0 }, true);
      return o;
    });
  world.position.z = 0;
  const o = pose[k],
    P = D.P[k],
    f = new V3(-Math.sin(o.h), 0, -Math.cos(o.h)),
    rt2 = new V3(-f.z, 0, f.x),
    L = P.S.L,
    t = D.st / LEN,
    e = new V3(),
    a = o.p.clone(),
    w = box.clientWidth,
    h = box.clientHeight;
  let fov = w < h ? 72 : 48;
  a.y += P.S.yc;
  const from = (x, y, z) => {
    e.copy(o.p)
      .addScaledVector(f, x * L)
      .addScaledVector(rt2, y * L);
    e.y += z * L;
  };
  if (sh == 'front') from(lerp(1.1, 0.25, t), 1.25, 0.38);
  else if (sh == 'tail') {
    from(-1.35, lerp(-0.7, 0.6, t), 0.42);
    a.addScaledVector(f, 30);
  } else if (sh == 'wing') from(lerp(0.7, -0.5, t), -1.05, 0.03);
  else if (sh == 'under') from(1.15, -lerp(0.35, 0.95, t), 0.12);
  else if (sh == 'touch') {
    // from the grass beside the touchdown zone, the camera follows the aircraft past
    e.set(-47, 2.4, -(TD0 + 46));
    fov = lerp(20, 50, smooth(330, 40, Math.abs(a.z - e.z))) * (w < h ? 1.5 : 1);
  } else if (sh == 'track') {
    // flying beside the main wheels
    from(lerp(0.62, 0.1, t), lerp(1.05, 0.72, t), 0);
    e.y = Math.max(1.7, o.p.y + lerp(5, 1.2, t));
    a.y -= P.S.yc * 0.35;
    fov = w < h ? 62 : 44;
  } else if (sh == 'go') {
    e.set(lerp(36, 41, t), 2.6, -2790);
    fov = lerp(20, 58, smooth(480, 50, Math.abs(a.z - e.z))) * (w < h ? 1.4 : 1);
  } else {
    e.set(lerp(300, 120, t), lerp(210, 250, t), -420);
    a.lerp(new V3(150, 60, -1300), 0.55);
  }
  cam.clearViewOffset();
  cam.position.copy(e);
  cam.up.set(0, 1, 0);
  cam.lookAt(a);
  cam.aspect = w / h;
  cam.fov = fov;
  cam.near = 1;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  finalM.uniforms.fade.value = calm() ? 0 : Math.max(1 - D.st / 0.6, 1 - (LEN - D.st) / 0.6, 0);
  finalM.uniforms.red.value = 0;
  focus(o.p.x, o.p.y + P.S.yc, o.p.z, 0, L);
  spot.intensity = 0;
}
function focus(x, y, z, d, L) {
  const r = L * 0.62 + 4;
  for (const [l, q] of [[sun, r]]) {
    if (l.userData.r != q) {
      l.userData.r = q;
      const c = l.shadow.camera;
      c.left = c.bottom = -q;
      c.right = c.top = q;
      c.far = q * 2 + 700;
      c.updateProjectionMatrix();
    }
  }
  placeSun(sun, x, y, z, d, sunDir);
  // the wide shadow map is only redrawn when the view has moved; in between its matrix scrolls with the world
  const F = focus,
    sh = sunFar.shadow,
    wp = world.position,
    mc = freeOn ? 'free' : simMap + (airport ? airport.id : 0),
    mv =
      F.d === undefined ||
      Math.abs(wp.x - F.wx) > 30 ||
      Math.abs(wp.z - F.wz) > 30 ||
      Math.abs(x - F.x) > 60 ||
      Math.abs(z - F.z) > 60 ||
      F.dir.distanceTo(sunDir) > 0.002 ||
      F.m !== mc;
  sh.autoUpdate = false;
  if (mv || !sh.map) {
    const fx = freeOn && g ? _a.set(-Math.sin(gYaw(g)) * 260, 0, -Math.cos(gYaw(g)) * 260).clone() : null;
    placeSun(sunFar, fx ? x + fx.x : x * 0.5, fx ? SITES[frK(g.fr)].y : 0, fx ? z + fx.z : z - 300, d, sunDir);
    sh.needsUpdate = true;
    F.d = d;
    F.wx = wp.x;
    F.wz = wp.z;
    F.x = x;
    F.z = z;
    F.dir = sunDir.clone();
    F.m = mc;
    F.M = null;
  } else {
    if (!F.M) F.M = sh.matrix.clone();
    sh.matrix.copy(F.M).multiply(F.T.makeTranslation(-(wp.x - F.wx), 0, -(wp.z - F.wz)));
  }
}
focus.T = new T.Matrix4();
// a graphics reset (driver restart, sleep) wipes cached reflections and shadows: rebuild them
rn.domElement.addEventListener('webglcontextrestored', () => {
  decks = {}; // the cockpit is built again at the next look, with its own light
  dkN = -9;
});
rn.domElement.addEventListener('webglcontextrestored', () =>
  setTimeout(() => {
    envHr = -9;
    setTime(curHr);
    focus.d = undefined;
  }, 0)
);
