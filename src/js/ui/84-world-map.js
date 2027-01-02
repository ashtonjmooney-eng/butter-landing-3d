// ---------- world map: used by the menu, the corner map and the large map. North (heading 360) is +x, east is +z ----------
const WM = { cx: -3600, cz: -8000, R: 38000, N: 380, img: null };
function worldImg() {
  if (WM.img) return WM.img;
  const N = WM.N,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d'),
    im = x.createImageData(N, N),
    D = im.data,
    v = new V3();
  const C = SKEY.map(k => {
    const S = SITES[k],
      m = new V3(0, 0, -2500).applyMatrix4(S.M[0]);
    return [k, S, m, k == 'island' ? 7800 : k == 'bay' ? 12500 : k == 'lax' ? 14500 : 12800];
  });
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const gx = WM.cx + WM.R * (1 - (2 * (j + 0.5)) / N),
        gz = WM.cz + WM.R * ((2 * (i + 0.5)) / N - 1);
      let h = -60,
        kk = '';
      for (const [k, S, m, R] of C) {
        if (Math.hypot(gx - m.x, gz - m.z) > R) continue;
        v.set(gx, 0, gz).applyMatrix4(S.I[0]);
        const f = k == 'bay' ? -30 : k == 'island' ? -23 : k == 'lax' ? -35 : -38;
        let q = siteH[k](v.x, v.z) + S.y;
        if (q < SEA) q = SEA - 55 * clamp((SEA - q) / (SEA - f));
        if (q > h) {
          h = q;
          kk = k;
        }
      }
      const o = (j * N + i) * 4;
      let r, g2, b;
      if (h < SEA) {
        const t = clamp((h + 60) / 55);
        r = lerp(16, 46, t);
        g2 = lerp(62, 122, t);
        b = lerp(104, 160, t);
      } else {
        const t = clamp(h / 700),
          n = noiseN(i * 0.7, j * 0.7) * 14;
        r = lerp(98, 150, t) + n;
        g2 = lerp(142, 142, t) + n;
        b = lerp(84, 128, t) + n;
        if (kk == 'island') {
          const s = clamp((h - 90) / 900);
          r = lerp(88, 138, s) + n;
          g2 = lerp(132, 112, s) + n;
          b = lerp(70, 88, s) + n;
        } else if (kk == 'lax') {
          const s = clamp((h - 40) / 300);
          r = lerp(168, 150, s) + n;
          g2 = lerp(158, 128, s) + n;
          b = lerp(124, 92, s) + n;
        } else if (h > 430) {
          const s = clamp((h - 430) / 250);
          r = lerp(r, 236, s);
          g2 = lerp(g2, 240, s);
          b = lerp(b, 245, s);
        }
      }
      D[o] = r;
      D[o + 1] = g2;
      D[o + 2] = b;
      D[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  return (WM.img = c);
}
function drawMap(x, W, H, o) {
  if (!(W > 4 && H > 4 && o.mpp > 0 && o.mpp < 1e6)) return;
  const mpp = o.mpp,
    X = gz => W / 2 + (gz - o.cz) / mpp,
    Y = gx => H / 2 - (gx - o.cx) / mpp;
  x.save();
  x.fillStyle = '#123a5c';
  x.fillRect(0, 0, W, H);
  const w = (2 * WM.R) / mpp;
  x.imageSmoothingEnabled = true;
  x.drawImage(worldImg(), X(WM.cz - WM.R), Y(WM.cx + WM.R), w, w);
  x.strokeStyle = '#ffffff1f';
  x.lineWidth = 1;
  const st = mpp * W > 45000 ? 10000 : 5000;
  for (let q = Math.ceil((o.cz - (W / 2) * mpp) / st) * st; q < o.cz + (W / 2) * mpp; q += st) {
    x.beginPath();
    x.moveTo(X(q), 0);
    x.lineTo(X(q), H);
    x.stroke();
  }
  for (let q = Math.ceil((o.cx - (H / 2) * mpp) / st) * st; q < o.cx + (H / 2) * mpp; q += st) {
    x.beginPath();
    x.moveTo(0, Y(q));
    x.lineTo(W, Y(q));
    x.stroke();
  }
  const f = o.f || 1,
    v = new V3(),
    pt = (k, a, b, d) => {
      v.set(b, 0, -d).applyMatrix4(SITES[k].M[a]);
      return [X(v.z), Y(v.x)];
    };
  if (o.trail && o.trail.length > 1) {
    x.strokeStyle = '#ffffffb0';
    x.lineWidth = 1.8 * f;
    x.beginPath();
    o.trail.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](X(p[1]), Y(p[0])));
    x.stroke();
  }
  const T1 = o.to,
    mid = pt(T1, 0, 0, 1500 + SITES[T1].len / 2);
  const start = o.p ? [X(o.p.z), Y(o.p.x)] : o.from ? pt(o.from, 0, 0, 1500 + SITES[o.from].len / 2) : null;
  if (start) {
    x.setLineDash([7 * f, 6 * f]);
    x.lineWidth = 2.4 * f;
    x.strokeStyle = '#ffd66b';
    x.beginPath();
    x.moveTo(...start);
    x.lineTo(...mid);
    x.stroke();
    x.setLineDash([]);
  }
  // both run-ins of the destination
  for (const a of [0, 1]) {
    const A = pt(T1, a, 0, 1500),
      B = pt(T1, a, 0, -7500),
      l = pt(T1, a, -620, -7500),
      r = pt(T1, a, 620, -7500);
    x.fillStyle = '#8fdcff3d';
    x.beginPath();
    x.moveTo(...A);
    x.lineTo(...l);
    x.lineTo(...B);
    x.lineTo(...r);
    x.fill();
    x.strokeStyle = '#8fdcffb8';
    x.lineWidth = 1.2 * f;
    x.beginPath();
    x.moveTo(...A);
    x.lineTo(...B);
    x.stroke();
  }
  for (const k of freeOn ? fkeys : SKEY) {
    const S = SITES[k],
      a = pt(k, 0, 0, 1500),
      b = pt(k, 0, 0, 1500 + S.len),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      q = Math.max(l, 17 * f) / l,
      A = [m[0] + (a[0] - m[0]) * q, m[1] + (a[1] - m[1]) * q],
      B = [m[0] + (b[0] - m[0]) * q, m[1] + (b[1] - m[1]) * q],
      on = k == T1;
    if (m[0] < -40 || m[0] > W + 40 || m[1] < -40 || m[1] > H + 40) continue;
    x.lineCap = 'round';
    x.strokeStyle = '#00102acc';
    x.lineWidth = 7 * f;
    x.beginPath();
    x.moveTo(...A);
    x.lineTo(...B);
    x.stroke();
    x.strokeStyle = on ? '#ffd66b' : '#fff';
    x.lineWidth = 3.6 * f;
    x.beginPath();
    x.moveTo(...A);
    x.lineTo(...B);
    x.stroke();
    if (o.labels !== 0) {
      x.font = `700 ${11.5 * f}px system-ui,sans-serif`;
      x.textAlign = 'center';
      x.lineWidth = 3.4 * f;
      x.strokeStyle = '#00102ab0';
      const n = o.long ? names[k] : S.code,
        ty = m[1] + Math.abs(A[1] - m[1]) + 15 * f;
      ((x.lineJoin = 'round'), x.strokeText(n, m[0], ty));
      x.fillStyle = on ? '#ffe08a' : '#fff';
      x.fillText(n, m[0], ty);
    }
  }
  if (o.p) {
    const e = 26 * f,
      cx = clamp(start[0], e, W - e),
      cy = clamp(start[1], e, H - e);
    x.translate(cx, cy);
    x.rotate(o.hd / 57.29578);
    x.fillStyle = '#fff';
    x.strokeStyle = '#00102ae0';
    x.lineWidth = 1.6 * f;
    x.beginPath();
    [
      [0, -13],
      [1.8, -9],
      [1.8, -3.5],
      [12, 3],
      [12, 5.5],
      [1.8, 2.6],
      [1.4, 8.5],
      [4.6, 11],
      [4.6, 12.6],
      [0, 11.4]
    ].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * f, q[1] * f));
    [
      [-4.6, 12.6],
      [-4.6, 11],
      [-1.4, 8.5],
      [-1.8, 2.6],
      [-12, 5.5],
      [-12, 3],
      [-1.8, -3.5],
      [-1.8, -9]
    ].forEach(q => x.lineTo(q[0] * f, q[1] * f));
    x.closePath();
    x.stroke();
    x.fill();
  }
  x.restore();
  // destination off the edge: an arrow on the rim
  if (o.p && (mid[0] < 8 || mid[0] > W - 8 || mid[1] < 8 || mid[1] > H - 8)) {
    const a = Math.atan2(mid[1] - start[1], mid[0] - start[0]),
      R = Math.min(W, H) / 2 - 13 * f;
    x.save();
    x.translate(W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R);
    x.rotate(a);
    x.fillStyle = '#ffd66b';
    x.strokeStyle = '#00102ac0';
    x.lineWidth = 2 * f;
    x.beginPath();
    x.moveTo(9 * f, 0);
    x.lineTo(-6 * f, -7 * f);
    x.lineTo(-3 * f, 0);
    x.lineTo(-6 * f, 7 * f);
    x.closePath();
    x.stroke();
    x.fill();
    x.restore();
  }
}
let mapT = 0,
  trail = [],
  mapBig = false;
const setBig = v => {
  mapBig = v;
  $('mapH').classList.toggle('big', v);
  $('mapB').setAttribute('aria-expanded', v);
  mapT = 0;
};
// distance, bearing and time to the chosen airport
function navTo(s) {
  const p = gPos(s),
    S = SITES[trip.to],
    m = new V3(0, 0, -1500 - S.len / 2).applyMatrix4(S.M[0]),
    d = Math.hypot(m.x - p.x, m.z - p.z),
    br = (((Math.atan2(m.z - p.z, m.x - p.x) * 57.29578) % 360) + 360) % 360,
    hd = hdgOf(gYaw(s));
  return { p, m, d, br, hd, rel: ((br - hd + 540) % 360) - 180 };
}
function freeHud(s) {
  const n = navTo(s),
    t = performance.now(),
    k = frK(s.fr),
    rw = 1500 - s.d,
    fin = k == trip.to && !s.down && rw > -200 && rw < 13000 && Math.abs(s.x) < 420 + rw * 0.22 && Math.abs(s.yaw) < 0.6;
  $('navA').style.display = fin || s.down ? 'none' : '';
  $('navA').style.transform = `rotate(${n.rel.toFixed(0)}deg)`;
  const nv = (!fin && !s.down) || s.crashed;
  $('app').classList.toggle('nav', nv);
  if (nv) {
    $('papi').classList.add('off');
    $('rwn').textContent = 'To ' + names[trip.to];
    $('rwl').textContent = (n.d / 1000).toFixed(1) + ' km';
    $('rwl').style.color = '';
    const D0 = SITES[trip.from],
      a = new V3(0, 0, -1500 - D0.len / 2).applyMatrix4(D0.M[0]);
    $('rwp').style.width = clamp(1 - n.d / Math.max(1000, Math.hypot(a.x - n.m.x, a.z - n.m.z))) * 100 + '%';
    $('rwp').style.background = '#ffd66b';
  }
  const agl = Math.max(0, (s.h + low(s, 'm') - gndL(s.x, s.d, s.fr)) * 3.2808),
    msl = n.p.y * 3.2808,
    ra = agl < 1000;
  $('alt').textContent = s.down ? 0 : Math.round(ra ? agl : msl / 10) * (ra ? 1 : 10);
  $('altL').textContent = ra ? 'Height' : 'Altitude';
  // floating marker over the destination
  const mk = $('mk'),
    q = _a.set(n.m.x + world.position.x, SITES[trip.to].y + 150, n.m.z + world.position.z).project(cam),
    W = box.clientWidth,
    H = box.clientHeight,
    vis =
      q.z < 1 &&
      ((q.x + 1) / 2) * W > (q.y > -0.1 && H > 560 ? $('mapH').offsetWidth + 90 : 80) &&
      ((q.x + 1) / 2) * W < W - (H > 560 ? 70 : $('mapH').offsetWidth + 80) &&
      Math.abs(q.y) < 0.8 &&
      !mapBig &&
      !s.down &&
      n.d > 2600 &&
      !s.crashed;
  mk.classList.toggle('on', vis);
  if (vis) {
    mk.style.transform = `translate(${(((q.x + 1) / 2) * W).toFixed(1)}px,${(((1 - q.y) / 2) * H).toFixed(1)}px) translate(-50%,-100%)`;
    $('mkT').textContent = names[trip.to];
    $('mkD').textContent = (n.d / 1000).toFixed(1) + ' km';
  }
  if (t - mapT < (mapBig ? 120 : 100)) return;
  mapT = t;
  const L = trail[trail.length - 1];
  if (mode == 'fly' && (!L || Math.hypot(L[0] - n.p.x, L[1] - n.p.z) > 250)) {
    trail.push([n.p.x, n.p.z]);
    if (trail.length > 900) trail.shift();
  }
  const c = $('mapC'),
    r = Math.min(2, devicePixelRatio || 1),
    cw = c.clientWidth,
    ch = c.clientHeight;
  if (!cw) return;
  if (c.width != Math.round(cw * r)) {
    c.width = Math.round(cw * r);
    c.height = Math.round(ch * r);
  }
  const x = c.getContext('2d'),
    near = n.d < 9000;
  x.setTransform(1, 0, 0, 1, 0, 0);
  drawMap(
    x,
    c.width,
    c.height,
    mapBig
      ? { cx: WM.cx, cz: WM.cz, mpp: (2 * WM.R * 0.93) / c.width, to: trip.to, p: n.p, hd: n.hd, f: r * 1.15, long: 1, trail }
      : {
          cx: n.p.x,
          cz: n.p.z,
          mpp: (near ? 15000 : s.v > 420 ? 170000 : s.v > 210 ? 70000 : 26000) / c.width,
          to: trip.to,
          p: n.p,
          hd: n.hd,
          f: r * 0.92,
          trail
        }
  );
  const mins = n.d / Math.max(60, s.v) / 60;
  $('mapT').innerHTML =
    `<b>${String(Math.round(n.hd) % 360 || 360).padStart(3, '0')}°</b><span>${s.down ? (s.crashed ? (n.d / 1000).toFixed(0) + ' km to go' : n.d < 4000 ? 'At ' + SITES[trip.to].code : (n.d / 1000).toFixed(0) + ' km to go') : (n.d / 1000).toFixed(1) + ' km<i> · ' + (mins < 1 ? '&lt;1' : Math.round(mins)) + ' min</i>'}</span>`;
  $('mapH').setAttribute(
    'aria-label',
    `Map. Heading ${Math.round(n.hd)} degrees. ${names[trip.to]} is ${(n.d / 1000).toFixed(1)} kilometres away, ${Math.abs(n.rel) < 8 ? 'straight ahead' : Math.abs(Math.round(n.rel)) + ' degrees to the ' + (n.rel > 0 ? 'right' : 'left')}`
  );
}
$('mapB').onclick = () => setBig(!mapBig);
