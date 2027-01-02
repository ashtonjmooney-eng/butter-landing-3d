// ---------- damage you can see: torn tyres, venting struts, scraped and crumpled skin, loose debris, marks on the ground ----------
const tornMemo = {};
function tornTyre(r, w, lvl) {
  const key = r + '_' + w + '_' + lvl;
  if (tornMemo[key]) return tornMemo[key];
  const g = tyreG(r, w),
    p = g.attributes.position,
    I = g.index,
    out = [],
    R = rng(lvl * 7 + 3);
  const seg = Array.from({ length: 32 }, () => R()),
    keep = lvl == 1 ? 0.76 : 0.34;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      z = p.getZ(i),
      a = Math.atan2(z, y),
      q = Math.hypot(y, z),
      n = noiseN(a * 3 + 9, lvl * 5 + p.getX(i) * 3),
      k = q > r * 0.7 ? 1 + (n - 0.5) * (lvl == 1 ? 0.16 : 0.34) : 1;
    p.setXYZ(i, p.getX(i) * (1 + (n - 0.4) * 0.35), y * k, z * k);
  }
  for (let i = 0; i < I.count; i += 3) {
    const a = I.getX(i),
      y = p.getY(a),
      z = p.getZ(a),
      q = Math.hypot(y, z),
      s = Math.floor((Math.atan2(z, y) / 6.2832 + 1) * 32) % 32,
      edge = noiseN(a * 0.7, lvl) * 0.25;
    if (q > r * 0.62 && seg[s] + edge > keep + 0.12) continue;
    out.push(a, I.getX(i + 1), I.getX(i + 2));
  }
  g.setIndex(out);
  g.computeVertexNormals();
  return (tornMemo[key] = g);
}
const tyreD = torn => clamp(torn) * 0.44;
function showTyres(P, s) {
  for (const h of P.wheels) {
    const u = h.userData;
    if (!u.sd) continue;
    const w = u.sd < 0 ? s.wl || 0 : s.wr || 0,
      l = w < 0.05 ? 0 : w < 0.45 ? 1 : w < 0.93 ? 2 : 3;
    if (u.lv !== l) {
      u.lv = l;
      u.t.visible = l < 3;
      u.t.geometry = l == 0 ? u.g0 : l < 3 ? tornTyre(u.r, u.w, l) : u.g0;
    }
    const k = 1 - tyreD(w);
    u.t.scale.set(1 + w * 0.25, k, k);
  }
}
// flaps slide back and rotate down about their own hinge line
const FL_A = { T: ['UP', 'HALF', 'FULL', '', ''], C: ['UP', 'VISOR', '5°', '12.5°', ''], A: ['0', '1', '2', '3', 'FULL'], B: ['UP', '5', '15', '25', '30'], J: ['UP', '5', '10', '20', '30'] },
  SP_N = ['OFF', 'LAND', 'HALF', 'FULL'];
const _fA = new T.Matrix4(),
  _fB = new T.Matrix4(),
  _fC = new T.Matrix4();
function setFlaps(P, k) {
  if (P.fk === k) return;
  P.fk = k;
  const o = 1 - Math.min(1, k * 1.35);
  for (const f of P.flaps) {
    const u = f.userData;
    _fA.makeTranslation(u.A.x, u.A.y + u.ch * 0.035 * o, u.A.z - u.ch * 0.235 * o);
    _fB.makeRotationAxis(u.ax, 0.58 * Math.pow(k, 1.3));
    _fC.makeTranslation(-u.A.x, -u.A.y, -u.A.z);
    f.matrix.copy(_fA).multiply(_fB).multiply(_fC);
    f.matrixWorldNeedsUpdate = true;
  }
}
// elastic structure: wings flex about their roots, the tail bends about the rear pressure frame
const PGRP = {
    wingL: [-1, 1],
    engL: [-1, 1],
    tipL: [-1, 2],
    wingR: [1, 1],
    engR: [1, 1],
    tipR: [1, 2],
    aft: [0, 3],
    fin: [0, 3],
    tailL: [0, 3],
    tailR: [0, 3]
  },
  _xm = new T.Matrix4(),
  _xr = new T.Matrix4(),
  _xt = new T.Matrix4();
function flexM(S, n, fl, fr, ab, out) {
  const G = PGRP[n];
  out.identity();
  if (!G) return out;
  if (G[1] == 3) {
    if (Math.abs(ab) < 1e-5) return out;
    const z = S.nz + S.b2,
      y = S.yc;
    return out
      .makeTranslation(0, y, z)
      .multiply(_xr.makeRotationX(ab))
      .multiply(_xt.makeTranslation(0, -y, -z));
  }
  const sd = G[0],
    a = sd < 0 ? fl : fr;
  if (Math.abs(a) < 1e-5) return out;
  const w = S.wing[0],
    c = S.wing[S.cut];
  out
    .makeTranslation(sd * w[0], w[1], 0)
    .multiply(_xr.makeRotationZ(sd * a))
    .multiply(_xt.makeTranslation(-sd * w[0], -w[1], 0));
  if (G[1] == 2)
    out
      .multiply(_xm.makeTranslation(sd * c[0], c[1], 0))
      .multiply(_xr.makeRotationZ(sd * a * 1.5))
      .multiply(_xt.makeTranslation(-sd * c[0], -c[1], 0));
  return out;
}
// scorched, scraped skin under the tail. The texture's alpha is how bad the damage must be before that spot shows
const scarTex = tex(512, 1024, (x, W, H) => {
  x.clearRect(0, 0, W, H);
  const r = rng(41);
  for (let i = 0; i < 420; i++) {
    const u = 0.5 + (r() + r() + r() - 1.5) * 0.46,
      l = H * (0.08 + r() * 0.5),
      y = r() * H - l * 0.3,
      d = 1 - Math.abs(u - 0.5) * 2,
      a = clamp(d * (0.35 + r() * 0.5));
    x.strokeStyle = ['#8d949b', '#b9bfc5', '#5d5f62', '#3a3431', '#a29a90'][(r() * 5) | 0];
    x.globalAlpha = a;
    x.lineWidth = 1 + r() * r() * 9;
    x.beginPath();
    x.moveTo(u * W, y);
    x.lineTo((u + (r() - 0.5) * 0.03) * W, y + l);
    x.stroke();
  }
  for (let i = 0; i < 60; i++) {
    const u = 0.5 + (r() - 0.5) * 0.42,
      y = (0.25 + r() * 0.6) * H,
      q = 20 + r() * 70,
      g = x.createRadialGradient(u * W, y, 0, u * W, y, q);
    g.addColorStop(0, 'rgba(18,15,14,.9)');
    g.addColorStop(1, 'rgba(30,24,20,0)');
    x.globalAlpha = 0.5 + r() * 0.4;
    x.fillStyle = g;
    x.fillRect(u * W - q, y - q, q * 2, q * 2);
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const u = 0.5 + (r() - 0.5) * 0.22,
      y = (0.3 + i * 0.06) * H;
    x.fillStyle = '#0b0908';
    x.beginPath();
    for (let k = 0; k < 13; k++) {
      const a = (k / 13) * 6.283,
        q = 14 + r() * 24;
      x[k ? 'lineTo' : 'moveTo'](u * W + Math.cos(a) * q * 0.8, y + Math.sin(a) * q * 1.7);
    }
    x.fill();
    x.strokeStyle = '#d5dade';
    x.lineWidth = 2.5;
    x.stroke();
    x.strokeStyle = '#6b7075';
    x.lineWidth = 4;
    for (let k = -1; k < 2; k++) {
      x.beginPath();
      x.moveTo(u * W - 16, y + k * 13);
      x.lineTo(u * W + 16, y + k * 13);
      x.stroke();
    }
  }
});
function scarMesh(S) {
  const pos = [],
    uv = [],
    idx = [],
    nn = [],
    n = 16,
    m = 30,
    s0 = S.tz - S.nz - S.L * 0.055,
    s1 = Math.min(S.L * 0.93, s0 + S.L * 0.21);
  for (let j = 0; j <= m; j++) {
    const q = sect(S, lerp(s0, s1, j / m));
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * 1.25,
        w = 1.0035;
      pos.push(Math.sin(a) * q.hw * w, q.yc - Math.cos(a) * q.hh * w - 0.004, S.nz + lerp(s0, s1, j / m));
      uv.push(i / n, 1 - j / m);
    }
  }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const o = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map: scarTex,
      roughness: 0.62,
      metalness: 0.45,
      side: T.DoubleSide,
      alphaTest: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    })
  );
  o.receiveShadow = true;
  o.visible = false;
  o.userData.keep = 1;
  return o;
}
// soft body: every hard contact leaves a dent. Dents are events in time, so a rewound replay un-crumples the skin
let dents = [];
const dentN = {};
function dent(n, c, dir, R, dp) {
  const k = dentN[n] || (dentN[n] = { t: -9, c: 0 });
  if (simT - k.t < 0.07 || k.c >= (qual == 'low' ? 5 : 11)) return;
  k.t = simT;
  k.c++;
  dents.push({ t: simT, n, c: c.clone(), dir: dir.clone(), R, dp, s: Math.random() * 50 });
}
function applyDents(P, t) {
  let n = 0;
  while (n < dents.length && dents[n].t <= t + 1e-4) n++;
  const has = P.dn || 0;
  if (n == has) return;
  if (n < has || P.ds !== dents) {
    for (const o of P.dm || []) {
      const a = o.geometry.attributes;
      a.position.array.set(o.userData.p0);
      a.normal.array.set(o.userData.n0);
      a.position.needsUpdate = a.normal.needsUpdate = true;
    }
    P.dn = 0;
  }
  P.ds = dents;
  const inv = new T.Matrix4(),
    v = new V3(),
    w = new V3(),
    c = new V3(),
    dd = new V3();
  for (let i = P.dn || 0; i < n; i++) {
    const D = dents[i],
      part = P.P[D.n];
    part.updateMatrixWorld(true);
    const pi = part.matrixWorld.clone().invert();
    part.traverse(o => {
      if (!o.isMesh || o.material.isMeshBasicMaterial || o.userData.hub) return;
      const g = o.geometry,
        a = g.attributes.position,
        nn = g.attributes.normal;
      inv.multiplyMatrices(pi, o.matrixWorld);
      if (!g.boundingSphere) g.computeBoundingSphere();
      c.copy(g.boundingSphere.center).applyMatrix4(inv);
      if (c.distanceTo(D.c) > g.boundingSphere.radius + D.R + 1) return;
      if (!o.userData.p0) {
        o.userData.p0 = a.array.slice();
        o.userData.n0 = nn.array.slice();
        (P.dm = P.dm || []).push(o);
      }
      const e = inv.clone().invert(),
        R2 = D.R * D.R;
      c.copy(D.c).applyMatrix4(e);
      dd.copy(D.dir).transformDirection(e);
      let hit = 0;
      for (let k = 0; k < a.count; k++) {
        v.fromBufferAttribute(a, k);
        const q = v.distanceToSquared(c);
        if (q > R2) continue;
        hit = 1;
        const f = (1 - q / R2) ** 2,
          z = noiseN(v.x * 2.3 + v.y * 3.1 + D.s, v.z * 2.3 - v.y * 1.7),
          z2 = noiseN(v.z * 4.1 + D.s, v.x * 4.1 + v.y * 2.9);
        const m = D.dp * f * (0.55 + 0.9 * z);
        a.setXYZ(k, v.x + dd.x * m + (z2 - 0.5) * D.dp * f * 0.5, v.y + dd.y * m + (z - 0.5) * D.dp * f * 0.35, v.z + dd.z * m + (z2 - 0.5) * D.dp * f * 0.45);
        w.fromBufferAttribute(nn, k);
        w.x += (z - 0.5) * 1.3 * f;
        w.y += (z2 - 0.5) * 1.3 * f;
        w.z += (z - z2) * 1.3 * f;
        w.normalize();
        nn.setXYZ(k, w.x, w.y, w.z);
      }
      if (hit) {
        a.needsUpdate = nn.needsUpdate = true;
      }
    });
  }
  P.dn = n;
}
// loose pieces: strips of tread and shards of skin that tumble, bounce and come to rest
let junk = [];
const JN = 110,
  junkM = (() => {
    const a = new T.TorusGeometry(0.5, 0.055, 5, 9, 1.15);
    a.scale(1, 1, 2.6);
    a.translate(-0.42, -0.2, 0);
    const b = new T.BufferGeometry();
    b.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.55, 0.4, 0.05, 0.1, 0.12, 0.02, -0.5, -0.38, 0.09, -0.2, -0.25, -0.05, 0.3], 3));
    b.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 2, 1, 0, 3, 2, 0, 4, 3, 0]);
    b.computeVertexNormals();
    return [
      [a, tyre],
      [b, new T.MeshStandardMaterial({ color: 0xb4bac0, metalness: 0.75, roughness: 0.42, side: T.DoubleSide })]
    ].map(([g, m]) => {
      const o = new T.InstancedMesh(g, m, JN);
      o.count = 0;
      o.frustumCulled = false;
      o.castShadow = true;
      o.receiveShadow = true;
      LF.add(o);
      return o;
    });
  })(),
  _jo = new T.Object3D();
const scrap = (k, x, y, z, vx, vy, vz, sz) => {
  if (junk.length > JN * 2) junk.shift();
  junk.push({ k, t: simT, x, y: y - partG, z, vx, vy, vz, sz, a: Math.random() * 6, b: Math.random() * 6, w: 6 + Math.random() * 16 });
};
function showJunk(t) {
  const n = [0, 0];
  for (const q of junk) {
    let a = t - q.t;
    if (a < 0 || a > 25) continue;
    let x = q.x,
      y = q.y,
      z = q.z,
      vx = q.vx,
      vy = q.vy,
      vz = q.vz,
      spin = 0,
      on = 1;
    for (let i = 0; i < 6; i++) {
      const tl = (vy + Math.sqrt(vy * vy + 19.62 * Math.max(0, y - 0.05))) / 9.81,
        u = Math.min(a, tl);
      x += vx * u;
      z += vz * u;
      spin += q.w * u * on;
      if (a <= tl) {
        y = y + vy * a - 4.905 * a * a;
        a = 0;
        break;
      }
      a -= tl;
      y = 0.05;
      vy = (9.81 * tl - vy) * 0.36;
      vx *= 0.62;
      vz *= 0.62;
      on *= 0.7;
      if (vy < 0.35) break;
    }
    if (a > 0) {
      const f = (1 - Math.exp(-a * 2.4)) / 2.4;
      x += vx * f;
      z += vz * f;
      y = 0.05;
    }
    if (n[q.k] >= JN) continue;
    _jo.position.set(x, Math.max(0.05, y) + partG, z);
    _jo.rotation.set(q.a + spin, q.b + spin * 0.4, spin * 0.3);
    _jo.scale.setScalar(q.sz);
    _jo.updateMatrix();
    junkM[q.k].setMatrixAt(n[q.k]++, _jo.matrix);
  }
  junkM.forEach((m, i) => {
    m.count = n[i];
    m.visible = n[i] > 0;
    m.instanceMatrix.needsUpdate = true;
  });
}
// marks on the ground: rubber, then bright gouges from bare rims and the tail
let marks = [];
const MN = 900,
  markG = new T.BufferGeometry(),
  mkP = new Float32Array(MN * 18),
  mkC = new Float32Array(MN * 24);
markG.setAttribute('position', new T.BufferAttribute(mkP, 3));
markG.setAttribute('color', new T.BufferAttribute(mkC, 4));
{
  const nn = new Float32Array(MN * 18);
  for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
  markG.setAttribute('normal', new T.BufferAttribute(nn, 3));
}
const markO = new T.Mesh(
  markG,
  new T.MeshStandardMaterial({
    vertexColors: true,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    ...DEC,
    roughness: 0.8
  })
);
markO.frustumCulled = false;
markO.receiveShadow = true;
markO.renderOrder = -38;
LF.add(markO);
const markL = {};
let markV = -1,
  markR = null;
function mark(ch, x, z, w, c, al) {
  const l = markL[ch];
  if (l && simT - l.t < 0.12) {
    if (Math.abs(l.z - z) < 1.6) return;
    if (marks.length < MN) marks.push({ t: simT, x0: l.x, z0: l.z, x1: x, z1: z, w, c, a0: l.a, a1: al });
  }
  markL[ch] = { t: simT, x, z, a: al };
}
function showMarks(t) {
  let n = 0;
  while (n < marks.length && marks[n].t <= t) n++;
  if (n === markV && markR === marks) return;
  const from = markR === marks && n > markV ? Math.max(0, markV) : 0;
  for (let i = from; i < n; i++) {
    const m = marks[i],
      p = [
        [m.x0 - m.w, m.z0, m.a0],
        [m.x0 + m.w, m.z0, m.a0],
        [m.x1 + m.w, m.z1, m.a1],
        [m.x0 - m.w, m.z0, m.a0],
        [m.x1 + m.w, m.z1, m.a1],
        [m.x1 - m.w, m.z1, m.a1]
      ];
    p.forEach((q, k) => {
      const o = i * 18 + k * 3,
        e = i * 24 + k * 4;
      mkP[o] = q[0];
      mkP[o + 1] = 0.01;
      mkP[o + 2] = q[1];
      mkC[e] = m.c[0];
      mkC[e + 1] = m.c[1];
      mkC[e + 2] = m.c[2];
      mkC[e + 3] = q[2];
    });
  }
  markV = n;
  markR = marks;
  markG.setDrawRange(0, n * 6);
  markG.attributes.position.needsUpdate = markG.attributes.color.needsUpdate = true;
}
const RUB = [0.012, 0.012, 0.013],
  GOU = [0.42, 0.41, 0.4];
function wipeDamage() {
  clearFelled();
  dents = [];
  rips = [];
  junk = [];
  marks = [];
  for (const k in dentN) delete dentN[k];
  for (const k in markL) delete markL[k];
}
// where the tail skin meets the ground
const tailAt = () => {
  const S = plane.S;
  return [g.x, 0.1, -g.d + S.tz * Math.cos(g.p)];
};
function tailFx(dt, k) {
  const [x, y, z] = tailAt(),
    v = g.v / 70,
    n = (60 + 260 * k) * v * dt;
  for (let i = 0; i < n || Math.random() < n - i; i++) {
    if (i > 14) break;
    puff(
      'spark',
      x + R1(0.7),
      y,
      z + R1(1.4),
      R1(2 + 4 * k),
      1 + Math.random() * (2.5 + 5 * k),
      -g.v * (0.35 + Math.random() * 0.45),
      0.35 + k * 0.3,
      0.5 + Math.random() * 0.6
    );
  }
  if (k > 0.35 && Math.random() < dt * 70 * k)
    puff('fire', x + R1(0.8), y + 0.15, z + R1(1.2), R1(1.2), 0.8 + Math.random() * 1.8, -g.v * 0.55, 0.7 + k * 0.8, 0.35 + k * 0.35);
  if (Math.random() < dt * (20 + 50 * k))
    puff(k > 0.4 ? 'smoke' : 'dust', x + R1(0.8), y + 0.3, z + R1(1), R1(1.6), 1 + Math.random() * 2, -g.v * 0.35, 0.8 + k * 0.7, 1.6 + k * 1.6);
  if (k > 0.3 && Math.random() < dt * 9 * k)
    scrap(1, x + R1(0.6), 0.2, z, R1(4), 2 + Math.random() * 4, -g.v * (0.5 + Math.random() * 0.3), 0.35 + Math.random() * 0.6);
  mark('t', x, z, 0.22 + k * 0.35, GOU, 0.25 + k * 0.5);
}
function tailHit(sev) {
  const S = plane.S;
  g.ts = Math.max(g.ts, Math.min(1.3, sev));
  g.tr = Math.min(1, g.tr + 0.25 + sev * 0.5);
  ev('scrape', { k: sev });
  const [x, y, z] = tailAt();
  for (let i = 0; i < 30 + 110 * sev; i++)
    puff(
      'spark',
      x + R1(1),
      0.15,
      z + R1(1.5),
      R1(4 + 6 * sev),
      1.5 + Math.random() * (3 + 6 * sev),
      -g.v * (0.3 + Math.random() * 0.6),
      0.4 + sev * 0.25,
      0.6 + Math.random() * 0.7
    );
  if (sev > 0.45) {
    for (let i = 0; i < 16 * sev; i++)
      puff('fire', x + R1(1.2), 0.3, z + R1(2), R1(2.5), 1 + Math.random() * 3, -g.v * (0.5 + Math.random() * 0.3), 1 + sev, 0.5 + Math.random() * 0.5);
    for (let i = 0; i < 7 * sev; i++) scrap(1, x + R1(1), 0.3, z, R1(6), 3 + Math.random() * 5, -g.v * (0.5 + Math.random() * 0.3), 0.4 + Math.random() * 0.8);
    g.tf = 2.5 + sev * 3;
  }
  dent('aft', new V3(0, S.ty, S.tz), new V3(0, 1, -0.15), 1.6 + sev * 2.2, 0.06 + 0.3 * sev);
}
// tyres wearing to the rim, struts venting
function gearFx(dt) {
  const S = plane.S;
  for (const sd of [-1, 1]) {
    const L = sd < 0,
      on = L ? g.bL : g.bR,
      x = g.x + sd * S.track,
      z = -g.d;
    if (g.lk > 0.02 && (L ? g.kL : g.kR)) {
      for (let n = dt * 110 * g.lk; n > 0; n--)
        if (Math.random() < n) {
          const e = Math.random() < 0.5 ? -1 : 1;
          puff(
            'leak',
            x + e * 0.15,
            S.hip * (0.34 + Math.random() * 0.16),
            z + R1(0.12),
            e * (5 + Math.random() * 7),
            0.6 + R1(1.4),
            -g.v * (0.72 + Math.random() * 0.1),
            0.42 + 0.3 * g.lk,
            0.7 + Math.random() * 0.7
          );
        }
    }
    if (!on) {
      if (g.brk > 0.6 && g.v > 8) {
        mark('w' + sd, x, z + (S.wz || 0), S.sp * 0.5 + 0.2, RUB, 0.28);
        if (S.bg) mark('b' + sd, g.x + sd * S.bg.x, z + S.bg.z, S.sp * 0.5 + 0.2, RUB, 0.28);
      }
      continue;
    }
    let w = L ? g.wl : g.wr;
    const run = g.v * dt;
    if (w < 1) {
      w = Math.min(1, w + (run / (330 - Math.min(200, (g.fpm - 850) * 0.35))) * (1 + g.brk * 0.8));
      if (Math.random() < run * 0.09)
        for (let i = 0; i < 2; i++)
          scrap(
            0,
            x + R1(0.7),
            0.4,
            z + R1(0.6),
            R1(5) + sd * 2,
            2 + Math.random() * 6,
            -g.v * (0.35 + Math.random() * 0.45),
            S.tr * (0.7 + Math.random() * 0.9)
          );
      if (Math.random() < dt * 46) puff('tyre', x + R1(0.6), 0.3, z + 0.6, R1(2), 0.8 + Math.random() * 1.6, -g.v * 0.35, 0.9, 1.5);
    }
    L ? (g.wl = w) : (g.wr = w);
    const rim = smooth(0.5, 0.95, w);
    if (g.v > 1.5) {
      mark('w' + sd, x, z, rim > 0.4 ? S.sp * 0.42 : S.sp * 0.5 + 0.2, rim > 0.4 ? GOU : RUB, rim > 0.4 ? 0.55 * rim : 0.5);
      const n = rim * (70 + g.v * 4.2) * dt;
      for (let i = 0; i < n; i++)
        if (Math.random() < n - i)
          puff(
            'spark',
            x + ((Math.random() < 0.5 ? -1 : 1) * S.sp) / 2 + R1(0.12),
            0.08,
            z + R1(S.ax * 0.5) + 0.3,
            R1(2.4),
            0.6 + Math.random() * 4.4,
            -g.v * (0.3 + Math.random() * 0.5),
            0.4,
            0.4 + Math.random() * 0.6
          );
      if (rim > 0.6 && Math.random() < dt * 18 * clamp(g.v / 25)) puff('fire', x + R1(0.5), 0.12, z + 0.4, R1(1), 0.5 + Math.random(), -g.v * 0.6, 0.45, 0.28);
    }
  }
}
function gearHit(f, r) {
  const S = plane.S,
    both = f > 1080 || (r == 5 && f > 980),
    lo = Math.abs(g.roll) > 0.03 ? Math.sign(g.roll) : Math.random() < 0.5 ? -1 : 1;
  if (f > 700 || r == 5) {
    g.lk = clamp((f - 560) / 500, 0.45, 1);
    g.kL = f > 850 || lo < 0;
    g.kR = f > 850 || lo > 0;
    g.notes.push('Strut leaking');
  }
  if (f > 880 || r == 5) {
    g.bL = both || lo < 0;
    g.bR = both || lo > 0;
    if (g.bL) g.wl = 0.12;
    if (g.bR) g.wr = 0.12;
    g.notes.push(both ? 'Tyres burst' : 'Tyre burst');
    ev('burst');
    for (const s of [-1, 1])
      if (s < 0 ? g.bL : g.bR) {
        for (let i = 0; i < 9; i++)
          scrap(
            0,
            g.x + s * S.track + R1(0.8),
            0.5,
            -g.d + R1(0.8),
            R1(9) + s * 2,
            3 + Math.random() * 8,
            -g.v * (0.3 + Math.random() * 0.5),
            S.tr * (0.6 + Math.random() * 1.1)
          );
        for (let i = 0; i < 26; i++)
          puff('tyre', g.x + s * S.track + R1(1), 0.5, -g.d + R1(1), R1(8), 1 + Math.random() * 4, -g.v * (0.3 + Math.random() * 0.3), 1.3, 1.6);
      }
  }
}
// the tyres are dragged up to speed: thick, slow clouds that hang over the runway behind the aircraft
function spinSmoke(lx, lz, S) {
  const n = Math.random();
  puff('spin', g.x + lx + R1(S.sp * 0.5), 0.3 + n * 0.5, -g.d + lz + R1(1.4), R1(1.1) + Math.sign(lx) * 0.6, 0.6 + n * 1.8, -g.v * (0.12 + n * 0.3), S.tr * (1.7 + Math.random() * 1.7), 2.6 + n * 1.8);
}
function touchdown() {
  const S = plane.S,
    f = (g.fpm = Math.round(Math.max(0, -g.vs)));
  g.down = 1;
  g.phase = 'roll';
  g.tdT = simT;
  g.tl0 = g.tl;
  g.p0 = g.p;
  g.el = g.el0 = clamp((0.5 - my) * 2.2, -1, 1);
  g.notes = [];
  g.cap = 0;
  // soft landings: the struts take over at exactly the sink rate and give way slowly, instead of being kicked
  // Settings > Gear suspension: Realistic has the firm struts at every touchdown
  const firm = cfg.susp == 'real',
    sf = (g.sf = firm ? 0 : 1 - smooth(140, 420, f));
  g.ev = lerp(-Math.max(0.4, f / 196.85) * 0.8, -f / 196.85, sf) / S.ext;
  let r = LIM.findIndex(l => f <= l);
  if (r < 0) r = 6;
  const cap = (n, t) => {
    r = Math.max(r, n);
    g.notes.push(t);
  };
  if (g.p < -0.022) {
    cap(4, 'Nose wheel first');
    if (f > 800 && g.p < -0.05) r = 6;
  }
  let sev = 0;
  {
    const over = g.p - S.ta - (S.ext / S.tz) * 0.55;
    if (over > 0) {
      sev = 0.18 + f / 1250 + over * 7 + Math.max(0, g.q) * 1.1;
      cap(sev > 0.5 ? 5 : 4, sev > 0.5 ? 'Severe tail strike' : 'Tail strike');
    }
  }
  const ro = Math.abs(g.roll);
  if (ro > 0.21) {
    cap(4, 'Wing low');
    if (ro > 0.36 || f > 1000) r = 6;
  }
  if (g.d < 1500) {
    cap(5, 'Undershoot');
    if (g.d < 1290 || (rough() && g.d < 1400)) r = 6;
  }
  if (g.d > 1500 + len) {
    cap(5, 'Past the runway end');
    r = 6;
  }
  if (Math.abs(g.x) > 29) {
    cap(5, 'Off the runway');
    if (Math.abs(g.x) > 50) r = 6;
  }
  const hurt = Math.max(g.wsL, g.wsR);
  if (hurt) cap(hurt > 0.45 ? 5 : 4, g.wsN || 'Wing strike');
  const side = wxTouch(cap);
  g.r = r;
  g.tr = clamp([0, firm ? 0.1 : 0.06, firm ? 0.27 : 0.25, 0.47, 0.67, 0.82, 1][r] * (1 - 0.5 * sf) + (f / 12e3) * (1 - 0.6 * sf) + side);
  g.redT = 0.3 * smooth(420, 1300, f);
  if (r == 6) g.redT = 0.32;
  ev('touch', { r, fpm: f, sf });
  for (const [lx, lz] of legsAt(S)) {
    for (let i = 0; i < 30; i++)
      puff('tyre', g.x + lx + R1(0.8), 0.4, -g.d + lz + R1(1.5) + i * 0.15, R1(1.5), 0.6 + Math.random() * 1.6, -g.v * (0.1 + Math.random() * 0.35), 0.7 + f / 900, 1.5);
    for (let i = 0; i < 22; i++) spinSmoke(lx, lz, S);
  }
  g.fv -= (f / 1000) * 0.62 * (1 - 0.5 * sf);
  if (g.gr < 0.985) {
    g.notes = ['Landed with the gear up'];
    g.r = 6;
    startCrash(0, f < 520 ? 0.16 : f < 900 ? 0.45 : 1);
    return;
  }
  if (sev) tailHit(sev);
  if (sev >= 1) {
    g.notes = ['Tail broke off'];
    g.r = 6;
    startCrash(1);
    return;
  }
  if (r < 6)
    gearHit(
      f,
      LIM.findIndex(l => f <= l)
    );
  legsAt(S).forEach(([x, z]) => {
    const k = (Math.abs(x) < S.track ? 'b' : 'w') + Math.sign(x);
    mark(k, g.x + x, -g.d + z + 3, S.sp * 0.5 + 0.2, RUB, 0.1);
    mark(k, g.x + x, -g.d + z - 1, S.sp * 0.5 + 0.2, RUB, 0.75);
  });
  if (r == 6) startCrash(0, 1, ro > 0.21 ? Math.sign(g.roll) : 0);
  else {
    card(`<b style="color:${RAT[r][1]}">${RAT[r][0]}</b><small>${f} ft/min${g.notes.length ? ' · ' + g.notes.join(' · ') : ''}</small>`, RAT[r][1], r < 2);
    g.cardT = simT + 2.6;
    hint();
  }
}
function hint() {
  const S = plane.S;
  toast(
    matchMedia('(pointer:coarse)').matches
      ? 'Hold Reverse and Brakes to slow down'
      : (bind.rev ? 'Hold ' + keyName(bind.rev) + ': reverse thrust  ·  ' : '') + (bind.brk ? 'Hold ' + keyName(bind.brk) + ': brakes' : ''),
    S.ax > 1 && cfg.manual && Math.abs(g.tl0) > 0.03
      ? 'Ease the nose down and the wheels settle with it. It is heavy, so stay gentle'
      : cfg.manual
        ? 'Ease the nose down. It is heavy, so stay gentle'
        : 'Stop before the end of the runway'
  );
}
function downgrade(n, t) {
  if (g.notes.includes(t)) return;
  g.notes.push(t);
  g.r = Math.min(5, g.r + n);
  toast(t, 'Rating reduced');
}
function finish(t, sub) {
  if (g.done) return;
  $('next').hidden = g.crashed;
  g.done = 1;
  ev('stop');
  const r = g.r,
    st = [5, 4, 3, 3, 2, 1, 0][r];
  results(RAT[r][0], RAT[r][1], st, sub);
}
