// ---------- cameras for the F-14 and the carrier. Positions are in the frame of cameraStep: the jet is at (s.x, s.h, 0) ----------
// Chase follows the nose through loops and rolls, the Hook camera hangs under the belly, Tail sits on the fins and shows the wings swing,
// Deck stands next to the catapult, then on the landing officer's platform, and in open sky the jet flies past it.
const cvC = { D: new V3(0, 0, -1), U: new V3(0, 1, 0), on: 0 };
function cvCam(v, s, P, dt) {
  const q = new T.Quaternion().setFromEuler(eul.set(s.p, s.yaw, -s.roll, 'YXZ')),
    F = new V3(0, 0, -1).applyQuaternion(q),
    U_ = new V3(0, 1, 0).applyQuaternion(q),
    o = new V3(s.x, s.h, 0),
    Y = new V3(0, 1, 0);
  let e,
    a,
    up = Y,
    fov = +cfg.fov;
  if (v == 'Gear cam' || v == 'Wing') {
    if (v == 'Gear cam') {
      // behind the tail, between the nozzles: the hook, the wheels and the wire that runs back on both sides
      e = new V3(0.7, 1.25, 12.6);
      a = new V3(-0.05, 0.85, 3);
      fov -= 4;
    } else {
      e = new V3(0, 6.5, 11.4);
      a = new V3(0, 1.7, -5);
      fov += 4;
    }
    e.applyQuaternion(q).add(o);
    a.applyQuaternion(q).add(o);
    e.y = Math.max(e.y, gndAt(e.x, s.d - e.z) + 0.4);
    up = U_;
  } else if (v == 'Cockpit') {
    const t = seatOf(),
      p = t.p + lookS.p,
      y = lookS.yaw;
    e = new V3(...TS.eye);
    a = new V3(-Math.sin(y) * Math.cos(p) * 4, Math.sin(p) * 4, -Math.cos(y) * Math.cos(p) * 4).add(e);
    e.applyQuaternion(q).add(o);
    a.applyQuaternion(q).add(o);
    up = U_;
    fov += t.f;
  } else {
    const w = smooth(0.25, 0.8, Math.abs(F.y)),
      fl = new V3(F.x, 0, F.z);
    if (fl.lengthSq() < 1e-6) fl.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw));
    const d0 = fl.normalize().multiplyScalar(1 - w).addScaledVector(F, w).normalize(),
      u0 = Y.clone().lerp(U_, smooth(0.55, 0.95, Math.abs(F.y))).normalize();
    if (!cvC.on || camS.vk === null) {
      cvC.D.copy(d0);
      cvC.U.copy(u0);
      cvC.on = 1;
    }
    const k = 1 - Math.exp(-dt * (v == 'Side' ? 9 : 3.6));
    if (cvC.D.dot(d0) < -0.98) cvC.D.addScaledVector(U_, 0.1);
    cvC.D.lerp(d0, k).normalize();
    cvC.U.lerp(u0, k * 0.8).normalize();
    const R = new V3().crossVectors(cvC.D, cvC.U).normalize();
    if (v == 'Side') {
      e = o.clone().addScaledVector(R, 21).addScaledVector(cvC.U, 3.1).addScaledVector(cvC.D, 1.5);
      a = o.clone().addScaledVector(cvC.U, 1.7).addScaledVector(cvC.D, -0.4);
      up = cvC.U;
    } else if (v == 'Runway') {
      // ship-fixed places, in landing-frame metres
      const lz = p => new V3(p[0], p[1], p[2] + s.d),
        ct = s.ct && s.cp && (s.cp < 6 || s.t - s.lt < 7),
        c = cvH(s.x, -s.d);
      a = o.clone().addScaledVector(U_, 1.6);
      if (ct) {
        const t = cvTrack(s.ct - 1),
          sd = s.ct == 1 || s.ct == 3 ? -1 : 1,
          m = t.L * 0.36;
        e = lz([t.A[0] + t.u[0] * m - t.u[1] * sd * 13, 2.1, t.A[1] + t.u[1] * m + t.u[0] * sd * 13]);
      } else if (s.d > -2300 && s.d < 2300 && Math.abs(s.x) < 900 && s.h < 500) e = lz([-20.4, 2.6, -1500 - 30]);
      else {
        // open sky: a new place every seven seconds, a little ahead of the jet
        const n = Math.floor(s.t / 7);
        if (cvC.n !== n) {
          cvC.n = n;
          const h = s.v * 3.3;
          cvC.at = [s.x + F.x * h + (n % 2 ? 26 : -26) * F.z, Math.max(-14, s.h + F.y * h + (n % 2 ? -7 : 9)), -s.d + F.z * h - (n % 2 ? 26 : -26) * F.x];
        }
        e = lz(cvC.at);
      }
      fov = clamp(2 * Math.atan(11 / Math.max(6, e.distanceTo(a))) * 57.3, 7, 66);
    } else {
      // chase: falls back under the push of the catapult and comes closer when the wire holds the jet
      const n = clamp(s.nx || 0, -2.2, 2.6),
        dn = s.down ? 1 : 0;
      e = o
        .clone()
        .addScaledVector(cvC.D, -(19.5 + n * 1.5))
        .addScaledVector(cvC.U, 5 + dn * 0.4);
      a = o.clone().addScaledVector(cvC.D, 7).addScaledVector(cvC.U, 1.5);
      up = cvC.U;
    }
    e.y = Math.max(e.y, gndAt(e.x, s.d - e.z) + (s.crashed ? 1.5 : 0.8));
  }
  return { pos: e, q: lookQ(e, a, up), fov };
}
