// ---------- crash: rigid bodies joined by breakable joints; whatever is hit hardest lets go first ----------
const eul = new T.Euler(0, 0, 0, 'YXZ');
function mkBody(names, com, v, w, q, pos) {
  const pts = [];
  for (const n of names) if (!(g.gr < 0.985 && n.startsWith('gear'))) for (const p of plane.pts[n]) pts.push({ n, l: new V3(...p).sub(com) });
  const I = new V3(0.4, 0.4, 0.4);
  for (const p of pts) {
    I.x += (p.l.y ** 2 + p.l.z ** 2) / pts.length;
    I.y += (p.l.x ** 2 + p.l.z ** 2) / pts.length;
    I.z += (p.l.x ** 2 + p.l.y ** 2) / pts.length;
  }
  I.multiplyScalar(names.includes('mid') ? 0.32 : 0.55);
  return { names, com: com.clone(), pos: pos.clone(), q: q.clone(), v: v.clone(), w: w.clone(), pts, I, rest: 0 };
}
function startCrash(tail, soft, wing) {
  const com = plane.com.mid;
  eul.set(g.p, g.yaw, -g.roll);
  const q = new T.Quaternion().setFromEuler(eul),
    pos = new V3(g.x, g.h + 0.05, -g.d).add(com.clone().applyQuaternion(q));
  g.crashed = 1;
  g.phase = 'crash';
  crashYaw = g.yaw;
  partG = rough() ? gndAt(g.x, g.d) : 0;
  g.crT = simT;
  g.r = 6;
  g.tr = 1;
  if (!g.redT) {
    g.redT = 0.32;
    g.redA = 0;
  }
  const f = Math.max(-g.vs * 0.00508, 2.6);
  crash = {
    dmg: {},
    broke: {},
    last: -1,
    B: [
      mkBody(
        PARTS.slice(),
        com,
        plane.S.cat ? cvVel(f) : g.free ? new V3(-Math.sin(g.yaw) * g.v, -f, -Math.cos(g.yaw) * g.v) : new V3(Math.sin(g.roll) * g.v * 0.3, -f, -g.v),
        new V3(-g.p * 0.4, 0, -g.roll * 0.6),
        q,
        pos
      )
    ],
    pose: {},
    em: [],
    soft: soft || 1,
    gf: rough(),
    wet: freeOn ? isSea(g.x, g.d, g.fr) : rough() && partG < seaL(simMap) + 0.1,
    tail: tail ? 1 : 0,
    bn: { aft: g.ab, L: cfg.flex ? g.fx : 0, R: cfg.flex ? g.fx : 0 },
    bv: { aft: tail ? -0.7 : (-0.1 * f) / 5, L: -f * 0.09, R: -f * 0.09 }
  };
  PARTS.forEach(n => (crash.dmg[n] = 0));
  if (tail) {
    crash.dmg.aft = 0.35;
  }
  if (wing) crash.dmg[wing < 0 ? 'wingL' : 'wingR'] = 1.4; // torn off at once
  poseParts();
  ev('crash');
  toast('', '');
  card(
    `<b style="color:#ff5c6c">Crashed 💥</b><small>${/sea|building|ground|ship|island|jet|deck|gear|low|hard/.test(g.notes[0]) ? g.notes[0] : g.fpm + ' ft/min' + (g.notes.length ? ' · ' + g.notes[0] : '')}</small>`,
    '#ff5c6c'
  );
  g.cardT = simT + 2.4;
}
const _bm = new T.Matrix4(),
  _bp = new V3(),
  _bq = new T.Quaternion(),
  _bs = new V3();
function poseParts() {
  for (const b of crash.B) {
    const p = b.com.clone().applyQuaternion(b.q).negate().add(b.pos);
    for (const n of b.names) {
      flexM(plane.S, n, crash.bn.L, crash.bn.R, crash.bn.aft, _bm);
      bendTip(plane.S, n, g, _bm).decompose(_bp, _bq, _bs);
      crash.pose[n] = { p: _bp.clone().applyQuaternion(b.q).add(p), q: b.q.clone().multiply(_bq) };
    }
  }
}
// joints give before they break: a hurt joint sags and springs, and keeps its bend once the piece has gone
function bendStep(dt) {
  const c = crash,
    t = { aft: clamp(c.dmg.aft) * (c.tail ? 0.11 : 0.05), L: -clamp(c.dmg.wingL) * 0.1, R: -clamp(c.dmg.wingR) * 0.1 };
  for (const k of ['aft', 'L', 'R']) {
    if (c.broke[k == 'aft' ? 'aft' : 'wing' + k]) {
      c.bv[k] = 0;
      continue;
    }
    c.bv[k] += ((t[k] - c.bn[k]) * 120 - c.bv[k] * 4.5) * dt;
    c.bn[k] = clamp(c.bn[k] + c.bv[k] * dt, -0.16, 0.16);
  }
  if (c.tail && !c.broke.aft) {
    c.dmg.aft += dt * 1.5;
    const m = c.B[0],
      q = new V3(0, plane.S.ty, plane.S.tz).sub(m.com).applyQuaternion(m.q).add(m.pos);
    for (let i = 0; i < 7; i++)
      puff('spark', q.x + R1(0.8), Math.max(0.1, q.y), q.z + R1(1.5), R1(6), 1 + Math.random() * 7, m.v.z * (0.4 + Math.random() * 0.4), 0.6, 0.8);
    puff('fire', q.x + R1(1), Math.max(0.2, q.y), q.z + R1(1.5), R1(2), 1 + Math.random() * 2, m.v.z * 0.6, 1.4, 0.6);
    if (Math.random() < 0.4) scrap(1, q.x + R1(1), 0.4, q.z, R1(7), 3 + Math.random() * 6, m.v.z * 0.7, 0.5 + Math.random() * 0.9);
  }
}
const desc = (n, set) =>
  set.filter(m => {
    for (let k = m; k; k = PARENT[k]) if (k == n) return true;
    return false;
  });
function detach(n) {
  const b = crash.B.find(b => b.names.includes(n)),
    names = desc(n, b.names);
  if (names.length == b.names.length) return;
  crash.broke[n] = simT;
  crash.last = simT;
  const nb_ = Object.keys(crash.broke).length;
  if (nb_ == 3 || nb_ == 6) ripOpen();
  const com = new V3();
  names.forEach(m => com.add(plane.com[m]));
  com.multiplyScalar(1 / names.length);
  const r = com.clone().sub(b.com).applyQuaternion(b.q),
    v = b.v.clone().add(b.w.clone().cross(r)),
    sd = n.endsWith('L') ? -1 : n.endsWith('R') ? 1 : 0;
  v.x += sd * (1.2 + Math.random() * 2.4) + R1(0.5);
  v.y += Math.abs(b.v.y) * 0.25 + 0.6 + Math.random() * 1.6;
  v.z += (n == 'aft' ? 1 : n.startsWith('eng') ? -1 : 0.6) * (1 + Math.random() * 4);
  const nb = mkBody(names, com, v, b.w.clone().add(new V3(R1(0.7), R1(0.7) + sd * -0.3, R1(0.9))), b.q, b.pos.clone().add(r));
  const keep = b.names.filter(m => !names.includes(m));
  b.names = keep;
  b.pts = b.pts.filter(p => keep.includes(p.n));
  crash.B.push(nb);
  const wp = b.pos.clone().add(new V3(...plane.pts[n][plane.pts[n].length - 1]).sub(b.com).applyQuaternion(b.q));
  for (let i = 0; i < 26; i++)
    puff('spark', wp.x + R1(0.6), Math.max(partG + 0.2, wp.y + R1(0.6)), wp.z + R1(0.6), R1(9) + b.v.x, 2 + Math.random() * 8, b.v.z * 0.75 + R1(12), 0.5, 0.9);
  for (let i = 0; i < 9; i++)
    puff('dust', wp.x + R1(1.5), Math.max(partG + 0.4, wp.y), wp.z + R1(1.5), R1(4), 1 + Math.random() * 3, b.v.z * 0.4 + R1(4), 1.7, 1.7);
  if (n.startsWith('eng') || n.startsWith('wing') || n.startsWith('tip'))
    crash.em.push(
      { b: nb, n, k: 'fire', t: simT, dur: n.startsWith('tip') ? 1.5 : 9, l: new V3(...plane.pts[n][0]).sub(com) },
      { b, n: PARENT[n], k: 'fire', t: simT, dur: n.startsWith('tip') ? 1 : 7, l: new V3(...plane.pts[n][plane.pts[n].length - 1]).sub(b.com) }
    );
  if (n == 'aft')
    for (let i = 0; i < 14; i++)
      scrap(1, wp.x + R1(2), 1 + Math.random() * 3, wp.z + R1(1), R1(7), 2 + Math.random() * 6, b.v.z * (0.6 + Math.random() * 0.3), 0.6 + Math.random() * 1.2);
  if (n == 'aft' && crash.tail)
    crash.em.push(
      { b: nb, n, k: 'fire', t: simT, dur: 6, l: new V3(0, -1.2, -3) },
      { b, n: 'mid', k: 'fire', t: simT, dur: 5, l: new V3(0, plane.S.yc - 1, plane.S.nz + plane.S.b2).sub(b.com) }
    );
  if (n == 'aft' || n == 'fwd') crash.em.push({ b: nb, n, k: 'smoke', t: simT, dur: 7, l: new V3() });
  g.tr = Math.min(1, g.tr + 0.22);
  ev('break', { n });
  if (n.startsWith('wing')) {
    // the fuel goes up where the wing was, then again where the wing comes down; the wreck swings and drops to that side
    blast(wp.x, wp.y, wp.z, b.v.x, b.v.z, 1);
    nb.boom = simT;
    // the blast weakens the body on both sides of the wing
    crash.dmg.aft += 0.75;
    crash.dmg.fwd += 0.6;
    b.w.y -= sd * 0.35;
    b.w.z -= sd * 0.5;
  }
}
const _r = new V3(),
  _v = new V3(),
  _rn = new V3(),
  _iq = new T.Quaternion(),
  _dq = new T.Quaternion();
const iinv = (b, v) => {
  _iq.copy(b.q).invert();
  v.applyQuaternion(_iq);
  v.x /= b.I.x;
  v.y /= b.I.y;
  v.z /= b.I.z;
  return v.applyQuaternion(b.q);
};
function stepCrash(dt) {
  bendStep(dt);
  const n = Math.max(1, Math.ceil(dt * 120)),
    h = dt / n;
  let moving = 0;
  for (let s = 0; s < n; s++) {
    for (const b of crash.B) {
      if (b.rest > 40) continue;
      b.v.y -= 9.81 * h;
      b.pos.addScaledVector(b.v, h);
      _dq.set((b.w.x * h) / 2, (b.w.y * h) / 2, (b.w.z * h) / 2, 0).multiply(b.q);
      b.q.set(b.q.x + _dq.x, b.q.y + _dq.y, b.q.z + _dq.z, b.q.w + _dq.w).normalize();
      let deep = 0;
      for (const p of b.pts) {
        _r.copy(p.l).applyQuaternion(b.q);
        const y = b.pos.y + _r.y - (crash.gf ? (s == 0 || p.gy === undefined ? (p.gy = gndAt(b.pos.x + _r.x, -(b.pos.z + _r.z))) : p.gy) : 0);
        if (y > 0) continue;
        deep = Math.min(deep, y);
        _v.copy(b.w).cross(_r).add(b.v);
        const vt = Math.hypot(_v.x, _v.z);
        if (_v.y < 0) {
          _rn.set(-_r.z, 0, _r.x);
          const t = iinv(b, _rn.clone()),
            k = 1 + _rn.dot(t),
            j = (-_v.y * (p.n.startsWith('gear') ? 1.02 : 1.12)) / k;
          b.v.y += j;
          b.w.addScaledVector(t, j);
          let bn = p.n,
            q = j > 0.16 ? j * 0.235 : 0;
          if (j > 0.55 && !bn.startsWith('gear')) {
            const up = new V3(0, 1, 0).applyQuaternion(_iq.copy(b.q).invert()),
              dp = clamp(j * 0.085, 0.05, bn == 'mid' || bn == 'aft' || bn == 'fwd' ? 0.62 : 0.34),
              k0 = dents.length;
            dent(bn, _bp.copy(p.l).add(b.com), up, 1.3 + dp * 3.4, dp);
            if (dents.length > k0) p.l.addScaledVector(up, dp * 0.45);
          }
          q += vt * h * (p.n.startsWith('gear') ? 0.006 : 0.017);
          for (let k2 = bn; k2; k2 = PARENT[k2]) {
            crash.dmg[k2] += (q / (STR[k2] || 9)) * (crash.tail && k2 != 'aft' ? 0.3 : 1) * crash.soft;
            q *= 0.42;
          }
          if (vt > 0.05) {
            const mu = p.n.startsWith('gear') ? 0.22 : 0.42,
              dx = -_v.x / vt,
              dz = -_v.z / vt,
              rx = new V3(_r.y * dz, _r.z * dx - _r.x * dz, -_r.y * dx),
              t2 = iinv(b, rx.clone()),
              k3 = 1 + rx.dot(t2),
              jt = Math.min(mu * j, vt / k3);
            b.v.x += dx * jt;
            b.v.z += dz * jt;
            b.w.addScaledVector(t2, jt);
          }
          if (vt > 13 && Math.random() < h * 26)
            puff(
              crash.wet ? 'leak' : 'spark',
              b.pos.x + _r.x,
              (p.gy || 0) + 0.15,
              b.pos.z + _r.z,
              R1(3) + _v.x * 0.5,
              1 + Math.random() * 3.5,
              _v.z * 0.72,
              0.4,
              0.6
            );
          if (vt > 7 && Math.random() < h * 8)
            puff(crash.wet ? 'leak' : 'dust', b.pos.x + _r.x, (p.gy || 0) + 0.4, b.pos.z + _r.z, R1(2), 1 + Math.random() * 2, _v.z * 0.3, 1.3, 2);
        }
      }
      if (deep < 0 && b.boom && simT - b.boom > 0.35) {
        b.boom = 0;
        blast(b.pos.x, b.pos.y, b.pos.z, b.v.x, b.v.z, 1.25);
      }
      if (deep < 0) {
        b.pos.y -= Math.max(deep, -4) * 0.16;
        if (deep < -3) {
          b.v.x *= 0.965;
          b.v.z *= 0.965;
        }
        if (cvOn) cvWet(b, h);
        else if (crash.wet) {
          b.v.multiplyScalar(1 - h * 1.1);
        }
      }
      b.w.multiplyScalar(1 - h * (deep < 0 ? 1.1 : 0.12));
      const e = b.v.length() + b.w.length() * 2;
      if (e < 0.55 && deep < 0) b.rest++;
      else b.rest = 0;
    }
    if (simT - crash.last > 0.11) {
      let best = null,
        m = 1;
      for (const k of PARTS)
        if (k != 'mid' && !crash.broke[k] && crash.dmg[k] >= m) {
          m = crash.dmg[k];
          best = k;
        }
      if (best) detach(best);
    }
  }
  if (crash.gf)
    for (const b of crash.B) {
      const x = b.pos.x,
        d = -b.pos.z,
        q = gndAt(x, d),
        sx = (gndAt(x + 6, d) - gndAt(x - 6, d)) / 12,
        sd = (gndAt(x, d + 6) - gndAt(x, d - 6)) / 12,
        sl = Math.hypot(sx, sd);
      if (sl < 0.05 || b.pos.y - q > 6) continue;
      const nr = _v.set(-sx, 1, sd).normalize(),
        vn = b.v.dot(nr);
      if (vn < 0) {
        b.v.addScaledVector(nr, -vn);
        b.v.multiplyScalar(1 - Math.min(0.55, -vn * 0.012));
        if (vn < -4) for (const n of b.names) if (n != 'mid') crash.dmg[n] += -vn * 0.03 * crash.soft * Math.random();
      }
    }
  if (crash.gf) knock();
  for (const e of crash.em)
    if (simT - e.t < e.dur && Math.random() < dt * 34) {
      const p = e.l.clone().applyQuaternion(e.b.q).add(e.b.pos),
        f = 1 - (simT - e.t) / e.dur;
      p.y = Math.max(partG + 0.5, p.y);
      if (e.k == 'fire' && f > 0.15)
        puff('fire', p.x + R1(0.7), p.y, p.z + R1(0.7), e.b.v.x * 0.6 + R1(1), 2 + Math.random() * 2.5, e.b.v.z * 0.6 + R1(1), 1 + f * 0.9, 0.65);
      if (Math.random() < 0.6) puff('smoke', p.x + R1(0.7), p.y + 1, p.z + R1(0.7), e.b.v.x * 0.4 + 1.5, 3 + Math.random() * 2, e.b.v.z * 0.4, 1.7, 4.2);
    }
  poseParts();
  const m = crash.B[0];
  const o = m.com.clone().applyQuaternion(m.q).negate().add(m.pos);
  g.x = o.x;
  g.h = o.y;
  g.d = -o.z;
  g.v = Math.hypot(m.v.x, m.v.z);
  eul.setFromQuaternion(m.q, 'YXZ');
  g.p = eul.x;
  g.yaw = eul.y;
  g.roll = -eul.z;
  g.vs = 0;
  const all = crash.B.every(b => b.rest > 20);
  if (!g.done && ((all && simT - g.crT > 3) || simT - g.crT > 13)) {
    const n = Object.keys(crash.broke).length,
      w = g.notes[0] || '',
      o = /sea|building|ground|ship|island|jet|deck|gear|low|hard/.test(w);
    finish('', `${o ? w : g.fpm + ' ft/min' + (w ? ' · ' + w : '')}${n ? ` · ${n} part${n > 1 ? 's' : ''} broke off` : ''}`);
  }
}
