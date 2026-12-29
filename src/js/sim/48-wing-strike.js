// ---------- wing strikes: a wing tip or engine that meets the ground, a hill or a building ----------
// g.wsL and g.wsR are the damage of each wing. Below 0.45 it scrapes, above that the tip is bent and burns, at 1 the wing tears off and explodes
const WPARTS = ['tip', 'eng', 'wing'],
  _wgQ = new T.Quaternion(),
  _wgV = new V3(),
  _wgM = new T.Matrix4();
// a hurt tip stays bent upwards about the joint where it can break off
function bendTip(S, n, s, m) {
  const k = n == 'tipL' ? s.wsL : n == 'tipR' ? s.wsR : 0;
  if (!(k > 0.45)) return m;
  const sd = n == 'tipL' ? -1 : 1,
    c = S.wing[S.cut];
  return m
    .multiply(_wgM.makeTranslation(sd * c[0], c[1], 0))
    .multiply(_wgM.makeRotationZ(sd * Math.min(0.5, (k - 0.45) * 0.75 + 0.08)))
    .multiply(_wgM.makeTranslation(-sd * c[0], -c[1], 0));
}
// a point of the aircraft in the runway frame, with the wing flexed as it is now
const wingAt = (n, p) => {
  flexM(plane.S, n, g.fx, g.fx, 0, _wgM);
  return _wgV
    .set(...p)
    .applyMatrix4(_wgM)
    .applyQuaternion(_wgQ)
    .add(_a.set(g.x, g.h, -g.d));
};
function wingStep(dt) {
  const was = g.rpv === undefined ? g.roll : g.rpv;
  g.rpv = g.roll;
  if (g.phase != 'air' && g.phase != 'roll') return;
  wingBurn(dt);
  if (g.phase == 'air' && !ready && !g.free) return;
  if (g.h > 60 && !(g.free && g.agl < 200)) return;
  const gf = rough();
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R';
    let deep = 0,
      part = '',
      at = null;
    _wgQ.setFromEuler(eul.set(g.p, g.yaw, -g.roll));
    for (const k of WPARTS)
      for (const p of plane.pts[k + q]) {
        const w = wingAt(k + q, p),
          y = w.y - (gf ? gndAt(w.x, -w.z) : 0);
        if (y < deep) {
          deep = y;
          part = k;
          at = { p, x: w.x, z: w.z, y: w.y - y };
        }
      }
    if (!part) continue;
    const arm = Math.max(3, Math.abs(at.x - g.x)),
      key = 'ws' + q,
      first = simT - (g['wt' + q] || -9) > 0.5,
      field = Math.abs(g.x) < 330 && g.d > 1100 && g.d < 1500 + len + 400;
    g['wt' + q] = simT;
    if (first) {
      const sink = (g.phase == 'air' ? Math.max(0, -g.vs * 0.00508) : 0) + Math.max(0, ((g.roll - was) / dt) * sd) * arm;
      let sev = 0.1 + sink / 4.6 + (part == 'eng' ? 0.08 : 0);
      if (g.free && !field) sev += 0.75;
      g[key] = Math.max(g[key], Math.min(1.3, sev));
      wingHit(sd, part, at, g[key]);
      if (g[key] >= 1) return wingTorn(sd, g.free && !field ? 'Wing hit the ground' : 'Wing torn off');
    }
    g[key] = Math.min(0.97, g[key] + (dt * 0.14 * g.v) / 70);
    // the ground carries that wing: it can go no lower, and it drags
    g.roll -= sd * Math.min(-deep / arm, 0.9 * dt + 0.004);
    g.rpv = g.roll;
    g.v = Math.max(0, g.v - 1.6 * dt);
    g.tr = Math.max(g.tr, 0.35 + g[key] * 0.4);
    wingSparks(dt, at, g[key]);
  }
}
function wingHit(sd, part, at, k) {
  ev('scrape', { k: Math.min(1.2, k + 0.2) });
  g.tr = Math.min(1, g.tr + 0.3 + k * 0.5);
  const t = part == 'eng' ? 'Engine strike' : k > 0.45 ? 'Severe wing strike' : 'Wing strike';
  if (g.phase == 'roll') downgrade(k > 0.45 ? 3 : 2, t);
  else {
    g.wsN = t;
    if (k < 1) toast(t, 'Level the wings');
  }
  const n = part + (sd < 0 ? 'L' : 'R');
  dent(n, new V3(...at.p), new V3(-sd * 0.3, 1, 0.2), 1.2 + k * 1.6, 0.08 + 0.3 * k);
  for (let i = 0; i < 30 + 90 * k; i++)
    puff('spark', at.x + R1(0.8), at.y + 0.15, at.z + R1(1.2), R1(4 + 5 * k), 1 + Math.random() * (3 + 6 * k), -g.v * (0.3 + Math.random() * 0.6), 0.4, 0.5 + Math.random() * 0.7);
  for (let i = 0; i < 10 * k; i++) scrap(1, at.x + R1(0.8), at.y + 0.3, at.z, R1(5) + sd * 2, 2 + Math.random() * 5, -g.v * (0.5 + Math.random() * 0.3), 0.3 + Math.random() * 0.7);
}
function wingSparks(dt, at, k) {
  const n = (90 + 260 * k) * (g.v / 70) * dt;
  for (let i = 0; i < 14 && (i < n - 1 || Math.random() < n - i); i++)
    puff('spark', at.x + R1(0.5), at.y + 0.1, at.z + R1(1), R1(2 + 4 * k), 1 + Math.random() * (2.5 + 4 * k), -g.v * (0.35 + Math.random() * 0.45), 0.35, 0.5 + Math.random() * 0.6);
  if (Math.random() < dt * (15 + 40 * k)) puff('dust', at.x + R1(0.8), at.y + 0.3, at.z + R1(1), R1(1.6), 1 + Math.random() * 2, -g.v * 0.35, 0.9, 1.8);
  mark('g' + (at.x < g.x ? 'L' : 'R'), at.x, at.z, 0.12 + k * 0.2, GOU, 0.3 + k * 0.4);
}
// a badly hurt wing leaks fuel and burns behind the tip
function wingBurn(dt) {
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R',
      k = g['ws' + q];
    if (k < 0.45) continue;
    _wgQ.setFromEuler(eul.set(g.p, g.yaw, -g.roll));
    const pts = plane.pts['wing' + q],
      w = wingAt('wing' + q, pts[pts.length - 1]),
      x = w.x,
      y = w.y,
      z = w.z,
      v = -g.v * 0.8;
    if (Math.random() < dt * 60) puff('fire', x + R1(0.6), y + R1(0.2), z + R1(0.8), R1(1), 0.5 + Math.random(), v, 0.7 + k * 0.7, 0.45);
    if (Math.random() < dt * 40) puff('smoke', x + R1(0.6), y + 0.3, z + 1 + R1(0.8), R1(1), 1 + Math.random(), v * 0.7, 1.1, 2.6);
    if (Math.random() < dt * 50) puff('leak', x + R1(0.4), y - 0.1, z + 0.5, R1(0.6), -0.5, v * 0.95, 0.5, 0.8);
  }
}
function wingTorn(sd, t) {
  g.fpm = Math.round(Math.max(0, -g.vs));
  g.down = 1;
  g.landed = g.free ? 1 : g.landed;
  g.notes = [t];
  g.r = 6;
  g.redT = 0.32;
  g.redA = 0;
  g[sd < 0 ? 'wsL' : 'wsR'] = 1;
  ev('touch', { r: 6, fpm: g.fpm });
  startCrash(0, 1, sd);
}
// does a wing pass through a building? ob rows: x, z, half width, half depth, turn, height
function wingBuilding(obs) {
  const S = plane.S;
  _wgQ.setFromEuler(eul.set(g.p, g.yaw, -g.roll));
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R';
    for (const n of ['tip' + q, 'wing' + q])
      for (const p of plane.pts[n]) {
        const w = wingAt(n, p);
        let x = w.x,
          z = w.z;
        if (g.fr & 1) {
          x = -x;
          z = -(3000 + len) - z;
        }
        for (const o of obs) {
          if (w.y > o[5]) continue;
          const dx = x - o[0],
            dz = z - o[1];
          if (Math.abs(dx) > 45 || Math.abs(dz) > 45) continue;
          const c = Math.cos(o[4]),
            s = Math.sin(o[4]);
          if (Math.abs(dx * c - dz * s) < o[2] + 0.5 && Math.abs(dx * s + dz * c) < o[3] + 0.5) return sd;
        }
      }
  }
  return 0;
}
// a fireball: the fuel in a torn wing going up
function blast(x, y, z, vx, vz, k) {
  if (crash && crash.wet) k *= 0.5;
  const lo = partG + 0.4;
  y = Math.max(lo, y);
  for (let i = 0; i < 70 * k; i++) {
    const a = Math.random() * 6.283,
      u = Math.random() ** 0.6 * 15 * k;
    puff('fire', x + R1(1.6), Math.max(lo, y + R1(1.2)), z + R1(2), Math.cos(a) * u + vx * 0.5, 2 + Math.random() * 13 * k, Math.sin(a) * u + vz * 0.5, 1 + Math.random() ** 2 * 4.6 * k, 0.4 + Math.random() * 1.2);
  }
  for (let i = 0; i < 55 * k; i++)
    puff('smoke', x + R1(3), y + 1 + Math.random() * 3, z + R1(3), R1(7) + vx * 0.4, 4 + Math.random() * 11, R1(7) + vz * 0.4, 2.2 + Math.random() * 2.4 * k, 3.5 + Math.random() * 3);
  for (let i = 0; i < 110 * k; i++)
    puff('spark', x + R1(1), y + 0.4, z + R1(1), R1(24 * k) + vx * 0.5, 3 + Math.random() * 17 * k, R1(24 * k) + vz * 0.5, 0.5, 0.8 + Math.random() * 1.2);
  for (let i = 0; i < 16 * k; i++) scrap(1, x + R1(1), y + 0.6, z + R1(1), R1(15) + vx * 0.5, 5 + Math.random() * 11, R1(15) + vz * 0.5, 0.6 + Math.random() * 1.3);
  g.tr = 1;
  ev('blast', { k });
}
