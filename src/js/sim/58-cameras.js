// ---------- cameras ----------
const VIEWS = ['Chase', 'Gear cam', 'Cockpit', 'Side', 'Wing', 'Runway', 'Cabin'];
const camS = { vk: null, t: 1, dur: 1, from: null, pos: new V3(), q: new T.Quaternion(), fov: 60 };
const lookQ = (() => {
  const m = new T.Matrix4();
  return (e, a, u) => new T.Quaternion().setFromRotationMatrix(m.lookAt(e, a, u));
})();
function camFor(v, s, P) {
  const S = P.S,
    h = s.h,
    x = s.x,
    e = new V3(),
    a = new V3(),
    up = new V3(0, 1, 0),
    k = S.L / 37.57;
  let body = false,
    fov = +cfg.fov;
  const ax = x,
    z = 0;
  if (v == 'Chase') {
    e.set(ax, h + (S.bg ? S.fin.y1 + 4.5 : 9.5 * k ** 0.8), 34 * k ** 0.9); // over the tall fins of the A380 and the 747, so that the runway stays in sight
    a.set(ax, h + 4.2 * k, -9 * k);
  } else if (v == 'Side') {
    e.set(ax + 37 * k, h + 4.6 * k, 3);
    a.set(ax, h + 4 * k, 0);
  } else if (v == 'Gear cam') {
    body = true;
    const y = S.belly[2] * 0.6;
    e.set(0, y, S.bg ? S.track * 3 : S.track * 2.55);
    a.set(0, y + 0.35 * k, -22);
    fov += 4;
  } else if (v == 'Wing') {
    body = true;
    e.set(-S.hw - 0.35, S.winY + 0.25, S.wing[0][2] + S.wing[0][3] + 3);
    a.set(-S.hw - 9, S.winY - 1.6, -9);
    fov += 8;
  } else if (v == 'Cockpit' || v == 'Cabin') {
    body = true;
    const q = seatOf(),
      P0 = q.p + lookS.p,
      Y0 = lookS.yaw + (q.w || 0),
      jc = v == 'Cabin' && !S.conc ? cabAt(S) : null;
    if (jc) e.set(q.x, jc.y + q.y, jc.z + q.z);
    else if (S.eye) e.set(q.x, S.eye[0], S.nz + S.eye[1]);
    else e.set(q.x, S.conc ? S.yc + (v == 'Cabin' ? 0.3 : 0.95) : S.yc + S.hh * 0.42, S.conc ? (v == 'Cabin' ? -8 : S.nz + 8.9) : S.nz + S.nl * 0.42);
    a.set(e.x - Math.sin(Y0) * Math.cos(P0) * 4, e.y + Math.sin(P0) * 4, e.z - Math.cos(Y0) * Math.cos(P0) * 4);
    fov += q.f;
  } else {
    const zz = Math.floor((s.d - 1500) / 420),
      L = clamp(1780 + Math.max(0, zz) * 420, 0, 1480 + len);
    e.set(53, 3.2, -L + s.d);
    a.set(ax, h + 4 * k, -2);
    const D = e.distanceTo(a);
    fov = clamp(2 * Math.atan((27 * k) / D) * 57.3, 12, 70);
  }
  if (body) {
    eul.set(s.p, s.yaw, -s.roll);
    const q = new T.Quaternion().setFromEuler(eul),
      o = new V3(x, h, 0);
    e.applyQuaternion(q).add(o);
    a.applyQuaternion(q).add(o);
    up.applyQuaternion(q);
  }
  e.y = freeOn ? e.y : Math.max(e.y, (rough() ? gndAt(e.x, s.d - e.z) : 0) + 0.35);
  return { pos: e, q: lookQ(e, a, up), fov };
}
let chaseX = 0,
  chaseY = 0;
function cameraStep(s, P, v, dt, rt_) {
  if ((s.crashed && v != 'Side' && v != 'Runway') || (P.S.cat && v == 'Cabin')) v = 'Chase';
  let c;
  if (s.crashed && v == 'Chase') {
    camS.cx = camS.cx === undefined ? s.x : lerp(camS.cx, s.x, 1 - Math.exp(-dt * 3));
    camS.cy = camS.cy === undefined ? Math.max(partG, s.h) : lerp(camS.cy, Math.max(partG, s.h), 1 - Math.exp(-dt * 3));
    c = camFor(v, { ...s, x: camS.cx, h: camS.cy, p: 0, roll: 0, yaw: 0 }, P);
    // while the wreck slides, the camera drifts round to its right side and closer, so the broken body can be seen
    const t = smooth(0.2, 1, clamp(((s.t || 0) - g.crT) / 9)),
      a = 1.12 * t,
      R = c.pos.z * lerp(1, 0.8, t);
    c.pos.set(camS.cx + 5 * (1 - t) + Math.sin(a) * R, camS.cy + lerp(c.pos.y + 4 - camS.cy, P.S.hh * 2 + 5, t), Math.cos(a) * R);
    v = 'Crash';
    c.q = lookQ(c.pos, new V3(camS.cx, camS.cy + 2.5, lerp(-7, P.S.nz * 0.25, t)), new V3(0, 1, 0));
  } else {
    camS.cx = camS.cy = undefined;
    c = P.S.cat ? cvCam(v, s, P, dt) : camFor(v, s, P);
  }
  if (freeOn) {
    c = freeCam(c, s, v, dt);
    c.pos.y = Math.max(c.pos.y, gndL(c.pos.x, s.d - c.pos.z, s.fr) + 0.4);
  }
  const rel = new V3(s.x, 0, 0);
  // a crash never cuts: from every view, inside or outside, the camera is drawn out in one slow, soft move
  const cr = v == 'Crash';
  if (camS.vk === null) {
    camS.vk = v;
    camS.t = 1;
  } else if (camS.vk !== v) {
    const cut = !cr && (v == 'Cockpit' || v == 'Cabin' || camS.vk == 'Cockpit' || camS.vk == 'Cabin' || calm());
    camS.from = { pos: camS.pos.clone().sub(rel), q: camS.q.clone(), fov: camS.fov };
    camS.arc = !cr ? 0.35 : camS.vk == 'Chase' ? 0 : camS.vk == 'Cockpit' || camS.vk == 'Cabin' ? 0.8 : 0.5;
    camS.dur = cr ? (camS.vk == 'Chase' ? 2.2 : 3) : 0.65;
    camS.vk = v;
    camS.t = cut ? 1 : 0;
  }
  if (camS.t < 1) {
    camS.t = Math.min(1, camS.t + rt_ / camS.dur);
    let k = camS.t;
    k = k * k * k * (k * (k * 6 - 15) + 10);
    const f = camS.from,
      p = f.pos.clone().add(rel).lerp(c.pos, k),
      b = Math.sin(k * Math.PI) * camS.arc;
    p.x += b * 9;
    p.y = Math.max(1.4, p.y + b * 3);
    c.pos.copy(p);
    c.q = f.q.clone().slerp(c.q, k);
    c.fov = lerp(f.fov, c.fov, k);
  }
  camS.pos.copy(c.pos);
  camS.q.copy(c.q);
  camS.fov = c.fov;
  cam.position.copy(c.pos);
  cam.quaternion.copy(c.q);
  const sh = calm() ? 0 : (((s.tr * s.tr + Math.min(0.3, (s.wBu || 0) * 0.026) * clamp(s.v / 40)) * cfg.shake) / 100) * (cr || v == 'Chase' || v == 'Side' || v == 'Runway' ? 1 : 0.42),
    t = ((s.t || 0) + (s.wBu ? wxClk : 0)) * 15,
    N = i => (noiseN(t + i * 31, i * 7.7) - 0.5) * 2;
  if (sh > 0.0005) {
    cam.position.x += N(1) * sh * 0.62;
    cam.position.y += N(2) * sh * 0.62;
    _dq.setFromEuler(eul.set(N(3) * sh * 0.03, N(4) * sh * 0.026, N(5) * sh * 0.036));
    cam.quaternion.multiply(_dq);
  }
  if (freeOn) {
    cam.position.applyMatrix4(_K);
    cam.quaternion.premultiply(_Kq);
  }
  const w = box.clientWidth,
    h = box.clientHeight;
  cam.far = freeOn && s.h > 2500 ? 900000 : freeOn || ocean.visible ? 70000 : 14000;
  cam.aspect = w / h;
  cam.fov = clamp(c.fov * (w < h ? 1.28 : 1), 8, 115);
  cam.near =
    v == 'Gear cam' || v == 'Wing'
      ? 0.25
      : v == 'Cabin'
        ? (P.S.conc ? 1.4 : 0.35)
        : v == 'Cockpit'
          ? freeOn && !s.down
            ? 1.5
            : 0.6
          : freeOn && s.h > 4000
            ? 7
            : freeOn && s.h > 70
              ? 3
              : 0.8;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
const mq = matchMedia('(prefers-reduced-motion:reduce)'),
  calm = () => mq.matches;
