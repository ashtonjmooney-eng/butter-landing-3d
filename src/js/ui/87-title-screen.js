// ---------- title screen: the aircraft fly around the city ----------
let demo = null;
function dropDemo() {
  if (demo) demo.P.forEach(freePlane);
  demo = null;
}
function demoInit() {
  showMap('city');
  setTime(16.4);
  showFar();
  const q = qual;
  demo = { t: 0, shot: 0, st: 0, P: [] };
  [
    [2, 0],
    [0, 3],
    [1, 1]
  ].forEach(([t, l]) => {
    const p = dryAir(clean(() => buildPlane(t, l)));
    world.add(p.root);
    demo.P.push(p);
  });
}
const dPath = (t, k) => {
  const a = t * 0.085 + k * 2.05,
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
function demoStep(dt) {
  const D = demo;
  D.t += dt;
  D.st += dt;
  const LEN = 11;
  if (D.st > LEN) {
    D.st = 0;
    D.shot = (D.shot + 1) % 5;
  }
  const pose = D.P.map((P, k) => {
    const o = dPath(D.t, k),
      s = { x: o.p.x, h: o.p.y, d: -o.p.z, p: o.pit, yaw: o.h, roll: o.bank, t: D.t, tl: 0, ext: 0, next: 0, rev: 0, sp: 0, spin: 0, crashed: 0 };
    posePlane(P, s, true);
    return o;
  });
  world.position.z = 0;
  const sh = D.shot,
    k = [0, 1, 0, 2, 0][sh],
    o = pose[k],
    P = D.P[k],
    f = new V3(-Math.sin(o.h), 0, -Math.cos(o.h)),
    rt2 = new V3(-f.z, 0, f.x),
    L = P.S.L,
    t = D.st / LEN,
    e = new V3(),
    a = o.p.clone();
  a.y += P.S.yc;
  if (sh == 0) {
    e.copy(o.p)
      .addScaledVector(f, lerp(1.1, 0.25, t) * L)
      .addScaledVector(rt2, L * 1.25);
    e.y += L * 0.38;
  } else if (sh == 1) {
    e.copy(o.p)
      .addScaledVector(f, -L * 1.35)
      .addScaledVector(rt2, L * lerp(-0.7, 0.6, t));
    e.y += L * 0.42;
    a.addScaledVector(f, 30);
  } else if (sh == 2) {
    e.copy(o.p)
      .addScaledVector(rt2, -L * 1.05)
      .addScaledVector(f, lerp(0.7, -0.5, t) * L);
    e.y += 2;
  } else if (sh == 3) {
    e.copy(o.p)
      .addScaledVector(f, L * 1.15)
      .addScaledVector(rt2, -L * lerp(0.35, 0.95, t));
    e.y += L * 0.12;
  } else {
    e.set(lerp(300, 120, t), lerp(210, 250, t), -420);
    a.lerp(new V3(150, 60, -1300), 0.55);
  }
  cam.position.copy(e);
  cam.up.set(0, 1, 0);
  cam.lookAt(a);
  const w = box.clientWidth,
    h = box.clientHeight;
  cam.aspect = w / h;
  cam.fov = w < h ? 72 : 48;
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
rn.domElement.addEventListener('webglcontextrestored', () =>
  setTimeout(() => {
    envHr = -9;
    setTime(curHr);
    focus.d = undefined;
  }, 0)
);
