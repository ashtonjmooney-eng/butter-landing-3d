// ---------- live glass displays, 1024 px square, drawn the way each maker draws them
const DU = {};
['pfd', 'nd', 'ew', 'sd', 'cd'].forEach(k => (DU[k] = cvT(k == 'cd' ? 512 : 1024, k == 'cd' ? 512 : 1024)));
let duT = {};
const duGo = (k, ms, f) => {
  const n = performance.now();
  if (!f && n - (duT[k] || -1e9) < ms) return null;
  duT[k] = n;
  return DU[k][0];
};
function duData(s) {
  const ap = freeOn ? gPos(s, _c).y : s.h - plane.S.ext,
    ra = freeOn ? Math.max(0, (s.h + low(s, 'm') - gndL(s.x, s.d, s.fr)) * 3.2808) : Math.max(0, (s.h + low(s, 'm')) * 3.2808),
    dist = 1800 - s.d;
  return {
    kt: s.v * 1.944,
    al: Math.max(0, ap * 3.2808),
    ra,
    vs: s.down ? 0 : s.vs,
    p: s.p * 57.3,
    r: s.roll,
    vr: (freeOn ? (s.down ? VR() : vFree(s)) : vref(s)) * 1.944,
    hd: freeOn ? hdgOf(gYaw(s)) : 270 + s.yaw * -57.3,
    dist,
    gs: dist > 60 && !s.down ? clamp((Math.atan2(s.h, dist) * 57.3 - 3) / 0.7, -1.2, 1.2) : 0,
    lc: clamp(s.x / 60, -1.2, 1.2)
  };
}
const tri = (x, ...p) => {
  x.beginPath();
  for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]);
  x.closePath();
  x.fill();
};
function dPFD(s, b7, f) {
  const x = duGo('pfd', 30, f);
  if (!x) return;
  const D = duData(s),
    CX = 470,
    CY = 520,
    k = 10.6,
    G = '#25f07a',
    C = '#3fd4ff',
    Y = '#ffd21f',
    MG = '#ff5cf4';
  x.textBaseline = 'middle';
  x.fillStyle = '#020305';
  x.fillRect(0, 0, 1024, 1024);
  x.save();
  x.beginPath();
  b7 ? x.roundRect(CX - 235, CY - 250, 470, 500, 34) : x.ellipse(CX, CY, 232, 262, 0, 0, 7);
  if (!b7) {
    x.rect(CX - 232, CY - 170, 464, 340);
  }
  x.clip();
  x.translate(CX, CY);
  x.rotate(-D.r);
  x.translate(0, D.p * k);
  let q = x.createLinearGradient(0, -600, 0, 0);
  q.addColorStop(0, b7 ? '#0a55b8' : '#0a6fce');
  q.addColorStop(1, b7 ? '#2b86e0' : '#39a2f2');
  x.fillStyle = q;
  x.fillRect(-700, -1400, 1400, 1400);
  q = x.createLinearGradient(0, 0, 0, 500);
  q.addColorStop(0, b7 ? '#8a5a24' : '#7c4a1e');
  q.addColorStop(1, '#4b2b10');
  x.fillStyle = q;
  x.fillRect(-700, 0, 1400, 1400);
  x.fillStyle = '#fff';
  x.fillRect(-700, -2, 1400, 4);
  sans(x, 25, 700);
  x.textAlign = 'center';
  for (let a = -30; a <= 30; a += 2.5) {
    if (!a) continue;
    const w = a % 10 == 0 ? 74 : a % 5 == 0 ? 40 : 18;
    x.fillRect(-w, -a * k - 1.5, w * 2, 3);
    if (a % 10 == 0) {
      x.fillText(Math.abs(a), -w - 26, -a * k);
      x.fillText(Math.abs(a), w + 26, -a * k);
    }
  }
  x.restore();
  // bank scale and pointer
  x.save();
  x.translate(CX, CY);
  x.strokeStyle = '#fff';
  x.lineWidth = 3.5;
  for (const a of [-45, -30, -20, -10, 0, 10, 20, 30, 45]) {
    x.save();
    x.rotate(a / 57.3);
    x.beginPath();
    x.moveTo(0, -262);
    x.lineTo(0, a % 30 ? -276 : -288);
    x.stroke();
    x.restore();
  }
  x.fillStyle = Y;
  tri(x, 0, -264, -13, -288, 13, -288);
  x.rotate(-D.r);
  x.fillStyle = b7 ? '#fff' : Y;
  tri(x, 0, -258, -14, -234, 14, -234);
  x.restore();
  x.fillStyle = '#000';
  x.strokeStyle = b7 ? '#fff' : Y;
  x.lineWidth = 4.5;
  for (const m of [-1, 1]) {
    x.beginPath();
    x.moveTo(CX + m * 70, CY - 7);
    x.lineTo(CX + m * 190, CY - 7);
    x.lineTo(CX + m * 190, CY + 7);
    x.lineTo(CX + m * 84, CY + 7);
    x.lineTo(CX + m * 84, CY + 32);
    x.lineTo(CX + m * 70, CY + 32);
    x.closePath();
    x.fill();
    x.stroke();
  }
  x.strokeRect(CX - 8, CY - 8, 16, 16);
  x.fillRect(CX - 6, CY - 6, 12, 12);
  // flight director
  x.strokeStyle = b7 ? MG : G;
  x.lineWidth = 5;
  const fy = CY + clamp(-D.gs * 46 + (D.p - 3) * 2, -110, 110),
    fx = CX + clamp(-D.lc * 60, -100, 100);
  x.beginPath();
  x.moveTo(CX - 100, fy);
  x.lineTo(CX + 100, fy);
  x.moveTo(fx, CY - 100);
  x.lineTo(fx, CY + 100);
  x.stroke();
  // speed tape
  const tp = (X, w, v, st, px, nm, al) => {
    x.save();
    x.beginPath();
    x.rect(X, CY - 265, w, 530);
    x.clip();
    x.fillStyle = '#4c5661';
    x.fillRect(X, CY - 265, w, 530);
    x.fillStyle = '#fff';
    sans(x, 30, 600);
    x.textAlign = al;
    for (let a = Math.floor(v / st) * st - st * 9; a < v + st * 9; a += st) {
      if (a < 0) continue;
      const y = CY - (a - v) * px;
      x.fillRect(al == 'right' ? X + w - 16 : X, y - 1.5, 16, 3);
      if (Math.round(a / st) % 2 == 0) x.fillText(nm(a), al == 'right' ? X + w - 22 : X + 24, y);
    }
  };
  tp(62, 118, D.kt, 10, 5.1, a => String(a).padStart(3, '0'), 'right');
  const yv = v => CY - (v - D.kt) * 5.1;
  x.fillStyle = '#ff3528';
  for (let y = yv(D.vr * 0.8); y < CY + 300; y += 22) x.fillRect(166, y, 14, 12);
  x.fillStyle = '#ffab1f';
  x.fillRect(168, yv(D.vr * 0.88), 6, D.vr * 0.08 * 5.1);
  x.restore();
  x.fillStyle = MG;
  tri(x, 180, yv(D.vr) < CY - 265 ? CY - 262 : yv(D.vr), 204, yv(D.vr) - 15, 204, yv(D.vr) + 15);
  x.fillStyle = '#020305';
  x.strokeStyle = b7 ? '#fff' : Y;
  x.lineWidth = 3.5;
  if (b7) {
    x.beginPath();
    x.moveTo(58, CY - 32);
    x.lineTo(150, CY - 32);
    x.lineTo(150, CY - 10);
    x.lineTo(166, CY);
    x.lineTo(150, CY + 10);
    x.lineTo(150, CY + 32);
    x.lineTo(58, CY + 32);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#fff';
    sans(x, 42, 700);
    x.textAlign = 'right';
    x.fillText(Math.round(D.kt), 144, CY + 2);
  } else {
    x.fillStyle = Y;
    x.fillRect(150, CY - 2.5, 58, 5);
    tri(x, 206, CY, 186, CY - 9, 186, CY + 9);
  }
  // altitude tape
  tp(744, 112, D.al, 100, 0.62, a => String(Math.round(a / 100)).padStart(3, '0'), 'left');
  if (D.ra < 1500) {
    x.fillStyle = '#ff3528';
    x.fillRect(840, CY + D.ra * 0.62, 16, 600);
  }
  x.restore();
  x.fillStyle = '#020305';
  x.strokeStyle = b7 ? '#fff' : Y;
  x.beginPath();
  x.rect(752, CY - 34, 126, 68);
  x.fill();
  x.stroke();
  x.fillStyle = b7 ? '#fff' : G;
  sans(x, 44, 700);
  x.textAlign = 'right';
  x.fillText(Math.floor(D.al / 100) || '', 826, CY + 2);
  sans(x, 32, 700);
  x.fillText(String((Math.round(D.al / 20) * 20) % 100).padStart(2, '0'), 870, CY + 2);
  x.fillStyle = '#4c5661';
  x.beginPath();
  x.moveTo(900, CY - 240);
  x.lineTo(946, CY - 240);
  x.lineTo(986, CY - 120);
  x.lineTo(986, CY + 120);
  x.lineTo(946, CY + 240);
  x.lineTo(900, CY + 240);
  x.fill();
  x.fillStyle = '#fff';
  sans(x, 22, 700);
  x.textAlign = 'center';
  for (const [a, l] of [
    [90, 1],
    [160, 2],
    [215, 6]
  ])
    for (const m of [-1, 1]) {
      x.fillRect(902, CY + m * a - 1.5, 18, 3);
      x.fillText(l, 934, CY + m * a);
    }
  x.strokeStyle = Math.abs(D.vs) > 1800 ? '#ffab1f' : G;
  x.lineWidth = 6;
  const v = Math.abs(D.vs),
    vy = (v < 1000 ? v * 0.09 : v < 2000 ? 90 + (v - 1000) * 0.07 : Math.min(230, 160 + (v - 2000) * 0.014)) * Math.sign(D.vs);
  x.beginPath();
  x.moveTo(1010, CY - vy * 0.35);
  x.lineTo(906, CY - vy);
  x.stroke();
  if (v > 200) {
    x.fillStyle = G;
    sans(x, 26, 700);
    x.fillText(Math.round(v / 100), 948, CY - vy + (D.vs > 0 ? -20 : 22));
  }
  // localiser and glide slope
  for (const o of [-2, -1, 1, 2]) {
    x.strokeStyle = '#fff';
    x.lineWidth = 3;
    x.beginPath();
    x.arc(CX + o * 62, 816, 7, 0, 7);
    x.stroke();
    x.beginPath();
    x.arc(722, CY + o * 62, 7, 0, 7);
    x.stroke();
  }
  x.fillStyle = Y;
  x.fillRect(CX - 2.5, 802, 5, 28);
  x.fillRect(708, CY - 2.5, 28, 5);
  if (D.dist > 60 && !s.down) {
    x.fillStyle = MG;
    const gy = CY + D.gs * 124,
      lx = CX - D.lc * 124;
    tri(x, 722, gy - 18, 734, gy, 722, gy + 18, 710, gy);
    tri(x, lx - 18, 816, lx, 804, lx + 18, 816, lx, 828);
  }
  // heading
  x.fillStyle = '#4c5661';
  x.fillRect(CX - 235, 860, 470, 76);
  x.save();
  x.beginPath();
  x.rect(CX - 235, 856, 470, 80);
  x.clip();
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  for (let h = 0; h < 360; h += 5) {
    const w = ((((h - D.hd + 540) % 360) + 360) % 360) - 180;
    if (Math.abs(w) > 26) continue;
    x.fillRect(CX + w * 11 - 1.5, 860, 3, h % 10 ? 13 : 22);
    if (h % 10 == 0) {
      sans(x, h % 30 ? 26 : 34, 700);
      x.fillText(h / 10, CX + w * 11, 908);
    }
  }
  x.restore();
  x.fillStyle = Y;
  x.fillRect(CX - 3, 842, 6, 34);
  // mode annunciator
  x.strokeStyle = '#8a939b';
  x.lineWidth = 2.5;
  if (b7) {
    x.strokeRect(150, 70, 640, 62);
    for (const a of [363, 577]) {
      x.beginPath();
      x.moveTo(a, 70);
      x.lineTo(a, 132);
      x.stroke();
    }
  } else
    for (const a of [212, 420, 624, 810]) {
      x.beginPath();
      x.moveTo(a, 26);
      x.lineTo(a, 186);
      x.stroke();
    }
  const cr = freeOn && !s.down && (s.fs < 3 || s.d < -8000),
    m = cr
      ? [['IDLE', 'SPEED', 'MAN TOGA'][s.tm | 0], 'ALT CRZ', 'NAV']
      : s.down
        ? freeOn && s.tm == 2
          ? ['MAN TOGA', 'SRS', 'RWY']
          : ['SPEED', 'ROLL OUT', '']
        : D.ra < 45
          ? ['IDLE', 'FLARE', 'ALIGN']
          : ['SPEED', 'G/S', 'LOC'],
    bm = cr
      ? [['IDLE', 'SPD', 'THR REF'][s.tm | 0], 'LNAV', 'VNAV PTH']
      : s.down
        ? ['IDLE', 'ROLLOUT', '']
        : D.ra < 45
          ? ['IDLE', 'ROLLOUT', 'FLARE']
          : ['SPD', 'LOC', 'G/S'];
  x.textAlign = 'center';
  x.fillStyle = G;
  sans(x, 32, 600);
  if (b7) {
    bm.forEach((t, i) => x.fillText(t, [256, 470, 684][i], 102));
    sans(x, 34, 700);
    x.fillText(cr ? 'CMD' : 'LAND 3', CX, 214);
  } else {
    m.forEach((t, i) => x.fillText(t, [112, 316, 522][i], 52));
    x.fillStyle = '#fff';
    x.fillText(cr ? '' : 'CAT 3', 716, 52);
    x.fillText(cr ? '' : s.gr < 1 ? 'GEAR' : 'DUAL', 716, 96);
    x.fillText('AP1+2', 918, 52);
    x.fillText('1FD2', 918, 96);
    x.fillText('A/THR', 918, 140);
  }
  if (!s.down && D.ra < 2500) {
    sans(x, 46, 700);
    x.fillStyle = D.ra < 100 ? '#ffab1f' : b7 ? '#fff' : G;
    x.fillText(Math.round(D.ra < 50 ? D.ra : D.ra / 10) * (D.ra < 50 ? 1 : 10), CX, b7 ? 250 : 748);
  }
  x.textAlign = 'left';
  sans(x, 28, 600);
  x.fillStyle = MG;
  x.fillText('IBTR', 28, 912);
  x.fillText('110.30', 28, 946);
  x.fillText((Math.max(0, D.dist - 300) / 1852).toFixed(1) + ' NM', 28, 980);
  x.fillStyle = C;
  x.textAlign = 'right';
  x.fillText(b7 ? 'STD' : 'QNH 1013', 1000, 900);
  sans(x, 32, 700);
  x.fillStyle = MG;
  x.textAlign = 'center';
  x.fillText(Math.round(D.vr), 120, CY - 290);
  x.fillStyle = C;
  x.fillText(cr ? '5000' : '3000', 806, CY - 290);
  DU.pfd[1].needsUpdate = true;
}
function dND(s, b7, f) {
  const x = duGo('nd', 90, f);
  if (!x) return;
  const D = duData(s),
    G = '#25f07a',
    C = '#3fd4ff',
    MG = '#ff5cf4',
    CX = 512,
    CY = 800,
    R = 560,
    hw = h => ((((h - D.hd + 540) % 360) + 360) % 360) - 180;
  x.textBaseline = 'middle';
  x.fillStyle = '#020305';
  x.fillRect(0, 0, 1024, 1024);
  const pm = freeOn ? (Math.abs(1500 - s.d) + Math.abs(s.x) < 9000 ? 0.07 : 0.03) : 0.11,
    yc = Math.cos(s.yaw),
    ys = Math.sin(s.yaw),
    at = (d, l = 0) => (freeOn ? [((l - s.x) * yc + (d - s.d) * ys) * pm, -((d - s.d) * yc - (l - s.x) * ys) * pm] : [(l - s.x) * pm, -(d - s.d) * pm]);
  x.save();
  x.beginPath();
  x.arc(CX, CY, R, Math.PI, 0);
  x.lineTo(1024, 1024);
  x.lineTo(0, 1024);
  x.clip();
  x.translate(CX, CY);
  // terrain and weather returns
  const r = rng(Math.floor(s.d / 900));
  for (let i = 0; i < 26; i++) {
    const a = -2.5 + r() * 1.9,
      q = 160 + r() * 380;
    x.fillStyle = ['#0c5a22', '#0f7a2c', '#7a6a10'][(r() * 2.3) | 0];
    x.globalAlpha = 0.5;
    x.fillRect(Math.cos(a) * q, Math.sin(a) * q, 14 + r() * 70, 6 + r() * 26);
  }
  x.globalAlpha = 1;
  x.setLineDash([14, 14]);
  x.strokeStyle = '#8d979f';
  x.lineWidth = 2.5;
  for (const q of [R / 3, (R * 2) / 3]) {
    x.beginPath();
    x.arc(0, 0, q, Math.PI, 0);
    x.stroke();
  }
  x.setLineDash([]);
  x.strokeStyle = b7 ? MG : G;
  x.lineWidth = 5;
  x.beginPath();
  if (freeOn) {
    x.moveTo(...at(-7500));
    x.lineTo(...at(1500 + len));
    const q = navTo(s),
      a = q.rel / 57.3,
      l = Math.min(q.d * pm, R);
    x.moveTo(0, 0);
    x.lineTo(Math.sin(a) * l, -Math.cos(a) * l);
  } else {
    x.moveTo(...at(s.d));
    x.lineTo(...at(1500 + len + 6e3));
  }
  x.stroke();
  x.strokeStyle = '#fff';
  x.lineWidth = 4;
  x.beginPath();
  for (const o of [-34, 34]) {
    x.moveTo(...at(1500, o));
    x.lineTo(...at(1500 + len, o));
  }
  x.stroke();
  sans(x, 28, 600);
  x.textAlign = 'left';
  for (const [n, d, l] of [
    ['CF27', -2500, 0],
    ['FF27', -200, 0],
    ['TWR', 1560, -330],
    [SITES[freeOn ? frK(s.fr) : simMap].rw[freeOn ? s.fr & 1 : 0], 1500, 60],
    ['MA27', 5600, 60]
  ]) {
    const q = at(d, l);
    x.strokeStyle = G;
    x.lineWidth = 3.5;
    x.beginPath();
    x.moveTo(q[0], q[1] - 11);
    x.lineTo(q[0] + 11, q[1]);
    x.lineTo(q[0], q[1] + 11);
    x.lineTo(q[0] - 11, q[1]);
    x.closePath();
    x.stroke();
    x.fillStyle = b7 ? '#fff' : G;
    x.fillText(n, q[0] + 20, q[1] + 4);
  }
  x.restore();
  x.save();
  x.translate(CX, CY);
  x.strokeStyle = '#fff';
  x.lineWidth = 3.5;
  x.beginPath();
  x.arc(0, 0, R, -2.75, -0.39);
  x.stroke();
  x.textAlign = 'center';
  for (let h = 0; h < 360; h += 5) {
    const w = hw(h);
    if (Math.abs(w) > 66) continue;
    x.save();
    x.rotate(w / 57.3);
    x.beginPath();
    x.moveTo(0, -R);
    x.lineTo(0, -R - (h % 10 ? 12 : 24));
    x.stroke();
    if (h % 10 == 0) {
      x.fillStyle = '#fff';
      sans(x, h % 30 ? 26 : 36, 700);
      x.fillText(h / 10, 0, -R - 46);
    }
    x.restore();
  }
  x.strokeStyle = '#ffd21f';
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(0, -R - 28);
  x.lineTo(0, -R + 16);
  x.stroke();
  if (b7) {
    x.strokeStyle = '#fff';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(0, -10);
    x.lineTo(22, 48);
    x.lineTo(-22, 48);
    x.closePath();
    x.stroke();
  } else {
    x.beginPath();
    x.moveTo(0, -36);
    x.lineTo(0, 54);
    x.moveTo(-42, 4);
    x.lineTo(42, 4);
    x.moveTo(-18, 44);
    x.lineTo(18, 44);
    x.stroke();
  }
  x.restore();
  x.textAlign = 'left';
  sans(x, 31, 600);
  x.fillStyle = '#fff';
  x.fillText('GS', 24, 40);
  x.fillText('TAS', 150, 40);
  x.fillStyle = G;
  x.fillText(Math.round(D.kt), 72, 40);
  x.fillText(Math.round(D.kt * (1 + D.al * 1.5e-5)), 214, 40);
  x.fillText('268/08', 24, 80);
  x.textAlign = 'right';
  x.fillStyle = '#fff';
  x.fillText(freeOn ? SITES[trip.to].code : 'RW' + SITES[simMap].rw[0], 1000, 40);
  x.fillStyle = G;
  x.fillText(((freeOn ? navTo(s).d : Math.max(0, 1500 - s.d)) / 1852).toFixed(1) + ' NM', 1000, 80);
  x.fillText('00:42', 1000, 120);
  x.textAlign = 'left';
  x.fillStyle = C;
  x.fillText('VOR 1', 24, 940);
  x.fillText('BTR', 24, 976);
  x.textAlign = 'right';
  x.fillText('ILS 1', 1000, 940);
  x.fillText('110.30', 1000, 976);
  DU.nd[1].needsUpdate = true;
}
const n1Of = s =>
  s.crashed
    ? 0
    : freeOn && s.rev < 0.05
      ? 22 + s.th * 76
      : s.down
        ? 22 + s.rev * 58
        : clamp(46 + (s.p - 0.05) * 150 - Math.max(0, HV[plane.S.id].v - s.v) * 3, 24, 80);
// the A380 has reversers on the inner engines only
const revAt = i => plane.S.revOut || i == 1 || i == 2;
function dEW(s, b7, f) {
  const x = duGo('ew', 130, f);
  if (!x) return;
  const n1 = n1Of(s),
    G = '#25f07a',
    C = '#3fd4ff',
    A = '#ffab1f',
    W = '#f2f6f8';
  x.textBaseline = 'middle';
  x.fillStyle = '#020305';
  x.fillRect(0, 0, 1024, 1024);
  const arc = (X, Y, v, mx, rl, R = 104) => {
      x.lineWidth = 5;
      x.strokeStyle = W;
      x.beginPath();
      x.arc(X, Y, R, b7 ? 0 : 2.6, b7 ? 3.7 : 5.95);
      x.stroke();
      x.strokeStyle = '#ff3528';
      x.lineWidth = 9;
      x.beginPath();
      x.arc(X, Y, R, (b7 ? 0 : 2.6) + 3.35 * rl, (b7 ? 0 : 2.6) + 3.35 * rl + 0.05);
      x.stroke();
      const a = (b7 ? 0 : 2.6) + 3.35 * clamp(v / mx);
      if (b7) {
        x.fillStyle = '#5a656e';
        x.beginPath();
        x.moveTo(X, Y);
        x.arc(X, Y, R - 4, 0, a);
        x.fill();
      }
      x.strokeStyle = b7 ? W : G;
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(X + Math.cos(a) * (b7 ? 0 : R * 0.2), Y + Math.sin(a) * (b7 ? 0 : R * 0.2));
      x.lineTo(X + Math.cos(a) * (R + (b7 ? 0 : 10)), Y + Math.sin(a) * (R + (b7 ? 0 : 10)));
      x.stroke();
    },
    bx = (t, X, Y, z = 40) => {
      x.textAlign = 'right';
      sans(x, z, 600);
      x.fillStyle = b7 ? W : G;
      x.fillText(t, X, Y);
      if (b7) {
        x.strokeStyle = W;
        x.lineWidth = 2.5;
        x.strokeRect(X - 104, Y - 26, 112, 50);
      }
    };
  const E4 = !!plane.S.eng2,
    EX = E4 ? (b7 ? [96, 243, 507, 654] : [126, 334, 690, 898]) : [250, b7 ? 620 : 774];
  EX.forEach((X, i) => {
    const v = n1 + [0, 0.1, 0.2, 0.1][i];
    if (E4) {
      // four engines: smaller dials with the figure below (Airbus) or above (Boeing)
      const R = b7 ? 62 : 84,
        eg = 380 + n1 * 3.4 + [0, 4, 7, 2][i],
        nb = (t, y, z = 34, c = b7 ? W : G) => {
          x.textAlign = 'center';
          sans(x, z, 600);
          x.fillStyle = c;
          x.fillText(t, X, y);
        };
      arc(X, b7 ? 168 : 150, v, 110, 0.95, R);
      nb(v.toFixed(1), b7 ? 70 : 206, 36);
      arc(X, b7 ? 388 : 366, eg, 1000, 0.93, b7 ? 56 : 66);
      nb(String(Math.round(eg)), b7 ? 300 : 412, 34);
      nb((60 + n1 * 0.36 + (i % 3) * 0.1).toFixed(1), 498);
      nb(b7 ? ((700 + n1 * 30) / 1000).toFixed(1) : String(Math.round((700 + n1 * 34) / 20) * 20), b7 ? 540 : 548);
      if (s.rev > 0.1 && revAt(i)) nb('REV', b7 ? 30 : 104, 32, s.rev > 0.9 ? G : A);
      return;
    }
    arc(X, 150, v, 110, 0.95);
    bx(v.toFixed(1), X + 118, b7 ? 100 : 196);
    const eg = 380 + n1 * 3.4 + i * 4;
    arc(X, b7 ? 390 : 378, eg, 1000, 0.93, b7 ? 96 : 80);
    bx(String(Math.round(eg)), X + (b7 ? 118 : 44), b7 ? 344 : 392, 38);
    if (s.rev > 0.1) {
      x.fillStyle = s.rev > 0.9 ? G : A;
      x.textAlign = 'center';
      sans(x, 36, 700);
      x.fillText('REV', X, b7 ? 38 : 110);
    }
    if (!b7) {
      x.textAlign = 'center';
      sans(x, 38, 600);
      x.fillStyle = G;
      x.fillText((60 + n1 * 0.36 + i * 0.1).toFixed(1), X, 498);
      x.fillText(Math.round((700 + n1 * 38) / 20) * 20, X, 548);
    } else {
      x.textAlign = 'center';
      sans(x, 34, 600);
      x.fillStyle = W;
      x.fillText((60 + n1 * 0.36).toFixed(1), X, 498);
      x.fillText(((700 + n1 * 38) / 1000).toFixed(1), X, 540);
    }
  });
  const MX = E4 && b7 ? 375 : b7 ? 436 : 512;
  x.textAlign = 'center';
  for (const [t, u, y] of [
    ['N1', '%', 160],
    ['EGT', '°C', 380],
    ['N2', '%', 498],
    ['FF', 'KG/H', 548]
  ]) {
    sans(x, 30, 600);
    x.fillStyle = b7 ? C : W;
    x.fillText(t, MX, y - (y < 400 ? 14 : 0) - (y > 400 ? 0 : 0));
    if (y < 400 && !b7) {
      x.fillStyle = C;
      sans(x, 24, 600);
      x.fillText(u, MX, y + 18);
    }
  }
  x.fillStyle = C;
  sans(x, 32, 600);
  if (!b7) {
    x.textAlign = 'right';
    x.fillText(s.down || (freeOn && s.tm == 2) ? 'TOGA' : 'A/THR', 1000, 40);
  }
  x.strokeStyle = '#8a939b';
  x.lineWidth = 3;
  x.beginPath();
  if (b7) {
    x.moveTo(766, 20);
    x.lineTo(766, 600);
  } else {
    x.moveTo(20, 606);
    x.lineTo(1004, 606);
    x.moveTo(640, 626);
    x.lineTo(640, 1000);
  }
  x.stroke();
  const M = [
    s.down ? 'GND SPLRS ' + (s.sp > 0.5 ? 'DEPLOYED' : s.sm ? 'ARM' : 'OFF') : s.sm == 1 ? 'GND SPLRS ARM' : s.sm ? 'SPEED BRK' : 'GND SPLRS OFF',
    s.gr >= 1 ? 'LDG GEAR DN' : s.gr > 0 ? 'LDG GEAR MOVING' : 'LDG GEAR UP',
    'SIGNS ON',
    'CABIN READY',
    s.brk > 0.2 ? 'BRAKES ON' : 'AUTO BRK MED'
  ];
  if (b7) {
    x.textAlign = 'left';
    sans(x, 28, 600);
    ['', 'PASS SIGNS', 'SEATBELTS ON', s.sm == 1 ? 'SPEEDBRAKE ARM' : s.sm ? 'SPEEDBRAKE EXT' : '', 'AUTOBRAKE 2', s.brk > 0.2 ? 'BRAKES' : ''].forEach(
      (t, i) => {
        x.fillStyle = i > 3 || /EXT/.test(t) ? A : W;
        x.fillText(t, 790, 40 + i * 46);
      }
    );
    x.textAlign = 'center';
    x.fillStyle = C;
    x.fillText('GEAR', 860, 640);
    x.strokeStyle = s.gr >= 1 ? G : s.gr > 0 ? A : W;
    x.lineWidth = 5;
    x.strokeRect(800, 664, 120, 58);
    sans(x, 38, 700);
    x.fillStyle = s.gr >= 1 ? G : s.gr > 0 ? A : W;
    x.fillText(s.gr >= 1 ? 'DOWN' : s.gr > 0 ? '----' : 'UP', 860, 694);
    sans(x, 28, 600);
    x.fillStyle = C;
    x.fillText('FLAPS', 860, 970);
    x.strokeStyle = W;
    x.strokeRect(842, 770, 36, 170);
    x.fillStyle = W;
    x.fillRect(842, 770, 36, 170 * s.fl);
    x.fillStyle = G;
    x.fillRect(826, 770 + 170 * s.fl - 3, 68, 6);
    x.fillText(flN()[Math.round(s.fs)], 934, 770 + 170 * s.fl);
    x.textAlign = 'left';
    x.fillStyle = W;
    sans(x, 32, 600);
    [E4 ? 'TOTAL FUEL   24.6  KGS x1000' : 'TOTAL FUEL   18.4  KGS x1000', E4 ? 'TAT  +21c       GR WT 260.0' : 'TAT  +21c       GR WT 201.0', 'DUCT PRESS  31    31', 'CAB ALT 1200   RATE 0   ΔP 2.1'].forEach((t, i) =>
      x.fillText(t, 60, 690 + i * 74)
    );
  } else {
    x.textAlign = 'left';
    sans(x, 32, 600);
    M.forEach((t, i) => {
      x.fillStyle = /BRAKES|MOVING|GEAR UP|SPEED/.test(t) ? A : G;
      x.fillText(t, 28, 650 + i * 50);
    });
    x.fillStyle = W;
    x.fillText('FOB :', 28, 944);
    x.fillStyle = G;
    x.fillText({ A330: '16 480', A380: '38 200' }[plane.S.id] || '5 860', 126, 944);
    x.fillStyle = C;
    x.fillText('KG', 262, 944);
    x.textAlign = 'center';
    x.fillStyle = W;
    x.fillText('FLAPS', 822, 790);
    x.fillStyle = G;
    sans(x, 48, 700);
    x.fillText(flN()[Math.round(s.fs)], 822, 844);
    x.save();
    x.translate(822, 704);
    x.fillStyle = '#9aa4ac';
    tri(x, -60, 20, 30, -14, 52, 14, -40, 30);
    for (let i = 0; i < 5; i++) {
      x.fillStyle = W;
      x.beginPath();
      x.arc(64 + i * 22, 20 + i * 11, 4, 0, 7);
      x.fill();
    }
    x.strokeStyle = G;
    x.lineWidth = 8;
    x.beginPath();
    x.moveTo(52, 14);
    x.lineTo(60 + s.fl * 92, 20 + s.fl * 46);
    x.stroke();
    x.restore();
  }
  DU.ew[1].needsUpdate = true;
}
function dSD(s, b7, f) {
  const x = duGo('sd', 500, f);
  if (!x) return;
  const D = duData(s),
    G = '#25f07a',
    C = '#3fd4ff',
    W = '#f2f6f8',
    A = '#ffab1f';
  x.textBaseline = 'middle';
  x.fillStyle = '#020305';
  x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = W;
  sans(x, 36, 700);
  x.textAlign = 'left';
  const wh = s.gr > 0;
  x.fillText(wh ? 'WHEEL' : 'CRUISE', 30, 40);
  x.fillRect(30, 62, wh ? 128 : 138, 4);
  x.lineWidth = 5;
  if (wh) {
    const ax = plane.S.ax;
    const bg = plane.S.bg;
    for (const [X, Y, n] of [
      [512, 190, 1],
      ...(bg ? [[150, 430, ax], [874, 430, ax], [396, 430, bg.ax], [628, 430, bg.ax]] : [[230, 430, ax], [794, 430, ax]])
    ]) {
      x.strokeStyle = s.gr >= 1 ? G : A;
      tri(((x.fillStyle = s.gr >= 1 ? G : '#ff3528'), x), X - 36, Y - 84, X + 36, Y - 84, X, Y - 54);
      for (let j = 0; j < n; j++)
        for (const m of [-1, 1]) {
          x.strokeStyle = W;
          x.strokeRect(X + m * (bg ? 72 : 86) - 24, Y + j * 104 - 36, 48, 76);
          if (n > 1 || X != 512) {
            x.fillStyle = G;
            sans(x, 30, 600);
            x.textAlign = 'center';
            x.fillText(Math.round(80 + s.brk * 120 + j * 5), X + (m < 0 ? -1 : 1) * 24, Y + j * 104 + 4);
          }
        }
      x.fillStyle = C;
      sans(x, 26, 600);
      x.textAlign = 'center';
      X != 512 && x.fillText('°C', X, Y - 24);
    }
    x.fillStyle = G;
    for (let i = 0; i < 10; i++) {
      const X = 90 + i * 88 + (i > 4 ? 20 : 0);
      x.strokeStyle = G;
      x.beginPath();
      if (s.sp > 0.05) {
        x.moveTo(X, 820);
        x.lineTo(X, 770);
        x.stroke();
        tri(x, X - 14, 776, X + 14, 776, X, 750);
      } else {
        x.moveTo(X - 22, 820);
        x.lineTo(X + 22, 820);
        x.stroke();
      }
    }
    x.fillStyle = W;
    sans(x, 28, 600);
    x.fillText('GND SPLRS / SPD BRK', 512, 864);
    x.fillStyle = G;
    x.fillText('AUTO BRK  MED', 512, 300);
  } else {
    sans(x, 34, 600);
    [
      ['F.USED', '1240', '1236', 'KG'],
      ['OIL', '14.2', '14.0', 'QT'],
      ['VIB N1', '0.4', '0.5', ''],
      ['VIB N2', '0.6', '0.6', '']
    ].forEach(([a, b, c, u], i) => {
      const y = 150 + i * 84;
      x.textAlign = 'center';
      x.fillStyle = W;
      x.fillText(a, 512, y);
      x.fillStyle = G;
      x.fillText(b, 240, y);
      x.fillText(c, 784, y);
      x.fillStyle = C;
      x.fillText(u, 512, y + 34);
    });
    x.strokeStyle = '#8a939b';
    x.beginPath();
    x.moveTo(30, 520);
    x.lineTo(994, 520);
    x.stroke();
    x.textAlign = 'left';
    x.fillStyle = W;
    ['CAB V/S  +50 FT/MIN', 'CAB ALT  1200 FT', 'ΔP  4.2 PSI', 'CKPT 22   FWD 23   AFT 22'].forEach((t, i) => x.fillText(t, 60, 590 + i * 72));
  }
  x.strokeStyle = '#8a939b';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(20, 900);
  x.lineTo(1004, 900);
  x.stroke();
  x.textAlign = 'left';
  x.fillStyle = W;
  sans(x, 32, 600);
  x.fillText('TAT', 28, 940);
  x.fillText('SAT', 28, 984);
  x.fillStyle = G;
  x.fillText('+' + Math.max(1, Math.round(21 - D.al * 0.0018)), 110, 940);
  x.fillText('+' + Math.max(0, Math.round(20 - D.al * 0.002)), 110, 984);
  x.textAlign = 'center';
  x.fillText('00 H 42', 512, 960);
  x.textAlign = 'right';
  x.fillStyle = W;
  x.fillText('GW', 780, 940);
  x.fillStyle = G;
  x.fillText({ B777: '201 000', B747: '260 000', A330: '178 000', A380: '386 000' }[plane.S.id] || '64 500', 960, 940);
  DU.sd[1].needsUpdate = true;
}
{
  const x = DU.cd[0];
  x.fillStyle = '#030604';
  x.fillRect(0, 0, 512, 512);
  const G = '#38f57a',
    C = '#46d0ff',
    W = '#f0f4f6',
    A = '#ffb340',
    L = (t, X, y, c, al = 'left', z = 27) => {
      x.fillStyle = c;
      x.textAlign = al;
      mono(x, z, 1);
      x.fillText(t, X, y);
    };
  x.textBaseline = 'middle';
  L('APPR', 256, 30, W, 'center', 32);
  ['FINAL', 'QNH', 'TEMP', 'MAG WIND', 'TRANS ALT', 'VAPP'].forEach((t, i) => {
    L(['QNH', 'TEMP', 'MAG WIND', 'TRANS FL', 'VAPP', ''][i], 16, 78 + i * 70, W, 'left', 19);
    L(['1013', '21°', '268°/08', 'FL050', '136', ''][i], 16, 108 + i * 70, C);
  });
  ['FINAL', 'BARO', 'RADIO', 'LDG CONF', ''].forEach((t, i) => {
    L(t, 496, 78 + i * 70, W, 'right', 19);
    L(['ILS27', '200', '[    ]', 'FULL', ''][i], 496, 108 + i * 70, i ? C : G, 'right');
  });
  L('<PREV', 16, 440, W);
  L('NEXT>', 496, 440, W, 'right');
  L('LS TUNED', 16, 490, A);
  DU.cd[1].needsUpdate = true;
}
