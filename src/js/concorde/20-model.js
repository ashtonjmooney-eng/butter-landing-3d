// ---------- Concorde. Metres, z=0 at the main gear, nose toward -z. Figures from the production aircraft: 61.66 m long, 25.6 m span, 12.2 m tall ----------
const CS = {
  id: 'CONC',
  conc: 1,
  L: 61.66,
  nz: -36,
  hw: 1.44,
  hh: 1.66,
  yc: 5.62,
  nl: 11.5,
  drop: 0.45,
  ts: 43,
  endY: 6.62,
  endR: 0.1,
  win: 0.51,
  winY: 6.02,
  winS: [13.2, 45.2],
  doors: [
    [11.2, 0.76, 1.68],
    [27.0, 0.76, 1.6],
    [45.9, 0.62, 1.25]
  ],
  cargo: [[31.5, 1.5]],
  wing: [
    [1.38, 4.78, -18.5, 32.1, 0.03],
    [1.8, 4.74, -15, 28.6, 0.03],
    [2.3, 4.7, -11.8, 25.4, 0.03],
    [3.1, 4.66, -8.4, 22, 0.03],
    [4, 4.63, -5.4, 19, 0.03],
    [5, 4.6, -3, 16.6, 0.029],
    [6.5, 4.55, -0.5, 14.1, 0.027],
    [8.5, 4.47, 2.4, 11.2, 0.025],
    [10.5, 4.36, 5.3, 8.3, 0.0235],
    [11.8, 4.27, 7.9, 5.7, 0.022],
    [12.5, 4.21, 10.3, 3.3, 0.022],
    [12.8, 4.18, 12.2, 1.4, 0.022]
  ],
  cut: 7,
  fin: { y0: 7.1, y1: 12.2, r: [8.3, 11.1], t: [15.1, 3.5], dorsal: 1.6 },
  tp: { x: 3, y0: 5, y1: 5, r: [12, 1.6], t: [12, 1.6] },
  eng: { x: 5.75, y: 3.72, z: 1.2, r: 0.92, l: 14 },
  belly: [-6.5, 7, 3.8, 5.3, 2.05],
  track: 3.86,
  hip: 4.12,
  ax: 2,
  pitch: 1.68,
  tr: 0.74, // the owner wants the gear bigger than on the real aircraft (0.6, nose 0.395)
  tw: 0.48,
  sp: 0.82,
  fat: 1.35, // legs, bogies and struts thicker by this much
  nzG: -18.19,
  nr: 0.5,
  nsp: 0.68,
  nhip: 4.05,
  ext: 0.42,
  flapT: [],
  R: 1,
  ta: 0.236,
  tz: 15.2,
  ty: 3.35,
  trim: 0.155,
  ge: 13,
  short: 0.7
};
SPEC.push(CS);
// nose and cabin profile. The visor is a separate skin that sits on top
const cN = { tip: CS.yc - 0.45, hinge: 7.0 };
const cBot = s => {
    const t = clamp(s / 10.8);
    return cN.tip - (cN.tip - (CS.yc - CS.hh)) * (1 - Math.pow(1 - t, 1.75));
  },
  cVis = s => {
    const t = clamp(s / 11.6);
    return cN.tip + (CS.yc + CS.hh - cN.tip) * (1 - Math.pow(1 - t, 1.32));
  },
  cTop = s =>
    s < 4.3
      ? cVis(s)
      : s < 7.05
        ? lerp(cVis(4.3), CS.yc + 0.36, smooth(4.3, 7.05, s))
        : s < 8.5
          ? lerp(CS.yc + 0.36, cVis(8.5), Math.pow((s - 7.05) / 1.45, 0.92))
          : cVis(s),
  cWid = s => CS.hw * (1 - Math.pow(1 - clamp(s / 11), 1.72));
const cSec = (top, s) => {
  const a = top(s),
    b = cBot(s);
  return { yc: (a + b) / 2, hh: Math.max(0.008, (a - b) / 2), hw: Math.max(0.008, cWid(s)) };
};
CS.sec = (S, s) => {
  if (s < 11.6) return cSec(cTop, Math.max(0, s));
  let yc = S.yc,
    hh = S.hh,
    hw = S.hw;
  if (s > S.ts) {
    const t = clamp((s - S.ts) / (S.L - S.ts)),
      b = Math.pow(t, 1.55),
      top = S.yc + S.hh - (S.yc + S.hh - S.endY - S.endR) * Math.pow(t, 2.6),
      bot = S.yc - S.hh + (S.endY - S.endR - S.yc + S.hh) * b;
    yc = (top + bot) / 2;
    hh = Math.max(S.endR, (top - bot) / 2);
    hw = lerp(S.hw, S.endR, Math.pow(t, 1.7));
  }
  return { yc, hh, hw };
};
const cPt = (s, a, off = 0, top) => {
  const q = top ? cSec(top, s) : sect(CS, s);
  return [Math.sin(a) * (q.hw + off), q.yc + Math.cos(a) * (q.hh + off), CS.nz + s];
};
// a patch of skin between stations s0..s1 and angles a0(s)..a1(s)
function cSkin(s0, s1, a0, a1, off, m, top, ns = 14, na = 10, uvf) {
  const p = [],
    u = [],
    id = [];
  const A0 = typeof a0 == 'function' ? a0 : () => a0,
    A1 = typeof a1 == 'function' ? a1 : () => a1;
  for (let j = 0; j <= ns; j++) {
    const s = lerp(s0, s1, j / ns);
    for (let i = 0; i <= na; i++) {
      const a = lerp(A0(j / ns), A1(j / ns), i / na),
        q = cPt(s, a, off, top);
      p.push(...q);
      u.push(...(uvf ? uvf(s, a) : [s * 0.5, a * 0.7]));
    }
  }
  for (let j = 0; j < ns; j++)
    for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i,
        b = a + na + 1;
      id.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(id);
  g.computeVertexNormals();
  {
    const n = g.attributes.normal,
      c = sect(CS, (s0 + s1) / 2).yc;
    let d = 0;
    for (let i = 0; i < n.count; i++) d += n.getX(i) * p[i * 3] + n.getY(i) * (p[i * 3 + 1] - c);
    if (d < 0) {
      for (let i = 0; i < id.length; i += 3) {
        const t = id[i + 1];
        id[i + 1] = id[i + 2];
        id[i + 2] = t;
      }
      g.setIndex(id);
      g.computeVertexNormals();
    }
  }
  const o = new T.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const cFuv = (s, a) => {
  const t = Math.abs(a) / Math.PI;
  return a > 0 ? [1 - s / CS.L, 1 - (0.5 + t / 2)] : [s / CS.L, 1 - t / 2];
};
// ---- paint
function concArt(li, W) {
  const S = CS;
  const l = LIV[li],
    H = W / 4,
    h2 = H / 2,
    px = W / S.L,
    py = h2 / ((Math.PI * (S.hw + S.hh)) / 2),
    K = W / 4096;
  const mk = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c;
    },
    cm = mk(),
    cb = mk(),
    x = cm.getContext('2d'),
    b = cb.getContext('2d');
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);
  x.fillStyle = l.base;
  x.fillRect(0, 0, W, H);
  const V = (s, y) => {
    const q = sect(S, s);
    return Math.acos(clamp((y - q.yc) / q.hh, -1, 1)) / Math.PI;
  };
  for (const st of [0, 1]) {
    const X = s => (st ? W - s * px : s * px),
      Y = (s, y) => st * h2 + V(s, y) * h2,
      Yt = t => st * h2 + t * h2;
    for (const q of [x, b]) {
      q.save();
      q.beginPath();
      q.rect(0, st * h2, W, h2);
      q.clip();
    }
    x.save();
    x.setTransform(st ? -W : W, 0, 0, h2, st ? W : 0, st * h2);
    art[l.n](x, rng(5 + st));
    x.restore();
    const poly = (q, p, f, s, w) => {
        q.beginPath();
        p.forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
        q.closePath();
        if (f) {
          q.fillStyle = f;
          q.fill();
        }
        if (s) {
          q.strokeStyle = s;
          q.lineWidth = w * K;
          q.stroke();
        }
      },
      rect = (s, y, w, h, n = 0.36) =>
        [
          [-0.5, -n],
          [-0.5, n],
          [-n, 0.5],
          [n, 0.5],
          [0.5, n],
          [0.5, -n],
          [n, -0.5],
          [-n, -0.5]
        ].map(([a, c]) => [X(s + a * w), Y(s + a * w, y + c * h)]),
      text = (t, s, y, h, f, c, ls = 0, al = 'left') => {
        if (!t) return;
        x.save();
        x.translate(X(s), Y(s, y));
        x.scale((px * h) / 100, (py * h) / 100);
        x.font = f;
        x.letterSpacing = ls + 'px';
        x.fillStyle = c;
        x.textBaseline = 'middle';
        x.textAlign = st ? (al == 'left' ? 'right' : 'left') : al;
        if (al == 'center') x.textAlign = 'center';
        x.fillText(t, 0, 0);
        x.restore();
      },
      line = (q, c, w, p, d) => {
        q.strokeStyle = c;
        q.lineWidth = w * K;
        q.lineCap = 'round';
        q.setLineDash(d ? d.map(v => v * K) : []);
        q.beginPath();
        p.forEach((v, i) => q[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
        q.stroke();
        q.setLineDash([]);
      };
    text(l.t, 14.2, S.winY + 0.62, 0.86, l.font, l.tc, l.ls);
    text('CONCORDE', 12.0, S.winY - 0.72, 0.26, '600 100px "Helvetica Neue",Arial,sans-serif', '#3d4854', 18, 'center');
    text(l.reg, 48.2, S.yc + 0.15, 0.5, '700 100px "Helvetica Neue",Arial,sans-serif', l.rc || (l.fin != l.base ? '#ffffff' : '#3b4654'), 6, 'center');
    const seam = (p, dbl) => {
      line(x, '#26303c3c', 1.5, p);
      line(b, '#303030', 2.4, p);
      const v = Math.abs(p[0][0] - p[p.length - 1][0]) < 2;
      for (const d of dbl ? [-5, 5] : [4]) {
        const q = p.map(a => (v ? [a[0] + d * K, a[1]] : [a[0], a[1] + d * K]));
        line(x, '#26303c30', 2.2, q, [0.1, 8]);
        line(b, '#cfcfcf', 2.6, q, [0.1, 8]);
      }
    };
    for (const s of [2.1, 4.3, 7.0, 10.2, 14.5, 18.2, 22.4, 26.2, 30.4, 34.6, 38.8, 43, 47, 51, 55.4, 58.8])
      seam(
        [
          [X(s), Yt(0)],
          [X(s), Yt(1)]
        ],
        1
      );
    for (const t of [0.16, 0.33, 0.6, 0.8]) {
      const p = [];
      for (let s = 8.6; s < 58; s += 1.2) p.push([X(s), Yt(t)]);
      seam(p, 0);
    }
    for (const [s, w, h] of S.doors) {
      const y = S.winY - 0.16,
        p = rect(s, y, w, h, 0.42);
      poly(x, p, null, '#2f3a47c8', 2.6);
      poly(b, p, null, '#1c1c1c', 4);
      poly(x, rect(s, S.winY + 0.05, 0.13, 0.2), '#0d1218');
      poly(x, rect(s + w * 0.28, y - 0.28, 0.2, 0.07), '#6a747e');
      poly(x, rect(s, y - h / 2 - 0.06, w, 0.05), '#c0432c55');
    }
    if (st)
      for (const [s, w] of S.cargo) {
        const p = rect(s, S.yc - S.hh * 0.55, w, 1);
        poly(x, p, null, '#2f3a4799', 2.4);
        poly(b, p, null, '#1c1c1c', 4);
      }
    for (let s = S.winS[0]; s < S.winS[1]; s += S.win) {
      if (S.doors.some(d => Math.abs(d[0] - s) < d[1] / 2 + 0.2)) continue;
      poly(x, rect(s, S.winY, 0.23, 0.33, 0.3), '#c9cfd6');
      poly(x, rect(s, S.winY, 0.15, 0.235, 0.28), '#0a0f16');
      poly(x, rect(s, S.winY + 0.07, 0.1, 0.05, 0.3), '#3c5266');
      poly(b, rect(s, S.winY, 0.19, 0.28, 0.3), '#4a4a4a');
    }
    // twin static plates, vents and small stencils that sit near the front door
    for (const [s, y] of [
      [9.1, S.yc - 0.95],
      [9.65, S.yc - 0.95]
    ]) {
      const p = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283;
        p.push([X(s + Math.cos(a) * 0.17), Y(s, y + Math.sin(a) * 0.17)]);
      }
      poly(x, p, '#2a2f35', '#aab2ba', 2.4);
      poly(b, p, '#404040');
    }
    const r = rng(12 + st);
    for (let i = 0; i < 46; i++) {
      const s = 8.5 + r() * 47,
        y = S.yc - 1.3 + r() * 1.0;
      x.globalAlpha = 0.55;
      poly(x, rect(s, y, 0.12 + r() * 0.25, 0.03 + r() * 0.02, 0.5), r() < 0.2 ? '#b43a2a' : '#5b6672');
      x.globalAlpha = 1;
      if (i % 5 == 0) {
        const p = rect(s, y + 0.12, 0.35 + r() * 0.3, 0.22 + r() * 0.2, 0.4);
        poly(x, p, null, '#2f3a4766', 1.7);
        poly(b, p, null, '#3c3c3c', 2.6);
      }
    }
    // soft dirt and heat staining along the belly and behind the gear
    for (let i = 0; i < 150; i++) {
      const s = 17 + r() * 40,
        t = 0.72 + r() * 0.27;
      x.strokeStyle = '#4a443c';
      x.globalAlpha = 0.018 + r() * 0.03;
      x.lineWidth = (2 + r() * 9) * K;
      x.beginPath();
      x.moveTo(X(s), Yt(t));
      x.lineTo(X(s + 1 + r() * 5), Yt(t + 0.01));
      x.stroke();
    }
    x.globalAlpha = 1;
    for (const q of [x, b]) q.restore();
  }
  const F = 1024,
    cf = document.createElement('canvas');
  cf.width = F;
  cf.height = F;
  const f = cf.getContext('2d');
  f.fillStyle = l.fin;
  f.fillRect(0, 0, F, F);
  for (const st of [0, 1]) {
    f.save();
    f.beginPath();
    f.rect((st * F) / 2, 0, F / 2, F);
    f.clip();
    f.setTransform(st ? -F / 2 : F / 2, 0, 0, F, st ? F : 0, 0);
    finArt[l.n](f);
    f.strokeStyle = '#2a333d66';
    f.lineWidth = 0.004;
    f.beginPath();
    f.moveTo(0.7, 1);
    f.lineTo(0.86, 0);
    f.moveTo(0.3, 0.8);
    f.lineTo(1, 0.8);
    f.moveTo(0.45, 0.52);
    f.lineTo(1, 0.52);
    f.moveTo(0.62, 0.26);
    f.lineTo(1, 0.26);
    f.stroke();
    f.restore();
  }
  return [cm, cb, cf];
}
function concTex(li, lo) {
  const S = CS,
    key = 'CONC' + li + (lo || qual == 'low' ? 'l' : '');
  if (texCache[key]) return texCache[key];
  const W = lo || qual == 'low' ? 4096 : 8192 > rn.capabilities.maxTextureSize ? 4096 : 8192,
    art = concArt(li, W),
    ct = (i, d) => {
      const t = new T.CanvasTexture(art[i]);
      t.anisotropy = 16;
      if (!d) t.colorSpace = T.SRGBColorSpace;
      return letGo(t, () => concArt(li, W)[i]);
    };
  const fuse = new T.MeshPhysicalMaterial({
      map: ct(0),
      bumpMap: ct(1, 1),
      bumpScale: 1.4,
      roughness: 0.3,
      metalness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.15
    }),
    fin = new T.MeshPhysicalMaterial({ map: ct(2), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.15 });
  tornSkin(fuse);
  return (texCache[key] = { fuse, fin });
}
// ---- wing: thin ogival delta with a cut for the elevons, painted white with fine panel lines
const cwTex = {};
function cwMat(li) {
  const l = LIV[li];
  if (cwTex[li]) return cwTex[li];
  const N = qual == 'low' ? 1024 : 2048,
    mk = k =>
      tex(
        N,
        N,
        (x, W, H) => {
          x.fillStyle = k ? '#808080' : l.base;
          x.fillRect(0, 0, W, H);
          const r = rng(6);
          if (!k)
            for (let i = 0; i < 900; i++) {
              x.fillStyle = r() < 0.5 ? '#1c243004' : '#ffffff06';
              x.fillRect(r() * W, r() * H, 10 + r() * 90, 6 + r() * 40);
            }
          const ln = (a, b, c, d, w) => {
            x.strokeStyle = k ? '#2e2e2e' : '#26303c42';
            x.lineWidth = (w * N) / 2048;
            x.setLineDash([]);
            x.beginPath();
            x.moveTo(a * W, b * H);
            x.lineTo(c * W, d * H);
            x.stroke();
            x.setLineDash([0.1, (9 * N) / 2048]);
            x.lineCap = 'round';
            x.lineWidth = (3 * N) / 2048;
            x.strokeStyle = k ? '#cccccc' : '#26303c38';
            const o = 5 / 2048;
            x.beginPath();
            x.moveTo((a + (a == c ? o : 0)) * W, (b + (a == c ? 0 : o)) * H);
            x.lineTo((c + (a == c ? o : 0)) * W, (d + (a == c ? 0 : o)) * H);
            x.stroke();
          };
          for (let i = 1; i < 18; i++) ln(i / 18, 0, i / 18, 1, 2.4);
          for (let i = 1; i < 14; i++) ln(0, i / 14, 1, i / 14, 2.4);
          for (let i = 0; i < 70; i++) {
            const a = r(),
              b = r(),
              w = 0.015 + r() * 0.03,
              h = 0.01 + r() * 0.02;
            x.setLineDash([]);
            x.strokeStyle = k ? '#3a3a3a' : '#26303c40';
            x.lineWidth = (2 * N) / 2048;
            x.strokeRect(a * W, b * H, w * W, h * H);
          }
        },
        { data: !!k }
      );
  return (cwTex[li] = new T.MeshPhysicalMaterial({
    map: mk(0),
    bumpMap: mk(1),
    bumpScale: 0.45,
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.05
  }));
}
// closed loft through sections [x,y,z0,z1,fullLE,fullChord,thickness]: the part of the aerofoil between z0 and z1
function cLoft(sec, mirror, N = 22, wash = 1) {
  const pts = [],
    uv = [],
    idx = [],
    n = N * 2;
  for (const [x, y, z0, z1, le, ch, t] of sec) {
    for (let j = 0; j <= n; j++) {
      const up = j <= N,
        k = up ? j / N : (n - j) / N,
        e = z0 <= le + 0.001 ? k * k * 0.5 + k * 0.5 * k : k,
        z = lerp(z0, z1, z0 <= le + 0.001 ? Math.pow(k, 1.7) : k),
        c = clamp((z - le) / ch),
        h = naca(c) * t * ch * (up ? 1 : -1) * (up ? 1.0 : 0.92),
        droop =
          wash * -0.55 * Math.pow(1 - c, 3) * smooth(7, 1.5, x) * 0 -
          0.9 * wash * Math.pow(Math.max(0, 1 - c), 4) * smooth(1.3, 3.2, x) * smooth(11.5, 6, x) * 0.35;
      pts.push(x, y + h + droop, z);
      uv.push(z / 9, x / 9 + (up ? 0 : 0.5));
    }
  }
  for (let i = 0; i < sec.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j,
        b = a + n + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  for (const [i, f] of [
    [0, 1],
    [sec.length - 1, 0]
  ]) {
    const o = pts.length / 3;
    for (let j = 0; j <= n; j++) {
      pts.push(...pts.slice((i * (n + 1) + j) * 3, (i * (n + 1) + j) * 3 + 3));
      uv.push(0.01, 0.01);
    }
    for (let j = 1; j < n; j++) f ? idx.push(o, o + j, o + j + 1) : idx.push(o, o + j + 1, o + j);
  }
  // blunt face at the cut
  for (let i = 0; i < sec.length - 1; i++) {
    const a = i * (n + 1) + N,
      b = a + n + 1;
  }
  if (mirror) {
    for (let i = 0; i < pts.length; i += 3) pts[i] *= -1;
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i];
      idx[i] = idx[i + 1];
      idx[i + 1] = t;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const cHinge = x => (x < 4.05 ? 2.05 : x < 7.45 ? 0 : x < 12.0 ? lerp(2.0, 1.35, (x - 7.45) / 4.55) : 0),
  cAt = x => secAt(CS.wing, x),
  cPart = (x, k) => {
    const w = cAt(x),
      te = w[2] + w[3],
      h = te - Math.max(cHinge(x), 0.02);
    return k ? [x, w[1], h - 0.1, te, w[2], w[3], w[4]] : [x, w[1], w[2], h, w[2], w[3], w[4]];
  };
// ---- exhaust: reheat flame, hot gas shimmer, condensation. All are functions of time, so replays match
const flameM = core =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { l: { value: 0 }, t: U.uT, sd: { value: 0 }, n: U.uNight, m: { value: 0 } },
    vertexShader: `varying vec3 N0,V0;varying float k;varying vec2 q;uniform float t,l,sd,m;void main(){k=uv.y;q=uv;vec3 p=position;float w=k*k;p.xy*=1.+.10*w*sin(k*21.-t*70.+sd*3.)+.06*w*sin(uv.x*25.+t*53.+sd);p.xy*=mix(1.,.72+.5*k,m);p.z*=.35+.65*l;vec4 e=modelViewMatrix*vec4(p,1.);N0=normalize(normalMatrix*normal);V0=normalize(-e.xyz);gl_Position=projectionMatrix*e;}`,
    fragmentShader: core
      ? `varying vec3 N0,V0;varying float k;varying vec2 q;uniform float l,t,n,sd,m;void main(){float f=clamp(abs(dot(normalize(N0+1e-5),V0)),0.,1.);float d=pow(.5+.5*cos(k*38.-.5),4.)*exp(-k*2.6);vec3 c=mix(vec3(.45,.62,1.),vec3(1.,.55,.26),smoothstep(.0,.55,k));c=mix(c,vec3(1.,.9,.78),d);float a=pow(f,1.5)*(exp(-k*2.4)*1.3+d*2.6)*(1.-smoothstep(.75,1.,k));gl_FragColor=vec4(c*a*l*(2.6+n*1.4),1.);}`
      : `varying vec3 N0,V0;varying float k;varying vec2 q;uniform float l,t,n,sd,m;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float f=clamp(abs(dot(normalize(N0+1e-5),V0)),0.,1.);float z=N(vec2(q.x*9.+sd,k*7.-t*26.))*.6+N(vec2(q.x*21.,k*17.-t*44.+sd))*.4;vec3 c=mix(vec3(.24,.42,1.),vec3(1.,.42,.12),smoothstep(.02,.34,k));c=mix(c,vec3(1.,.20,.10),smoothstep(.35,.95,k));float a=pow(f,1.9)*pow(max(0.,1.-k),1.35)*(.45+.95*z)*smoothstep(0.,.03,k);gl_FragColor=vec4(c*a*l*(1.75+n*1.2),1.);}`
  });
const coneG = (r0, r1, L, p = 1) => {
  const g = new T.CylinderGeometry(1, 1, 1, 28, 26, true),
    a = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < a.count; i++) {
    const k = 0.5 - a.getY(i),
      R = lerp(r0, r1, Math.pow(k, p)),
      x = a.getX(i),
      z = a.getZ(i);
    a.setXYZ(i, x * R, z * R, k * L);
    u.setY(i, k);
  }
  g.computeVertexNormals();
  return g;
};
const heatSc = new T.Scene(),
  heatM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { l: { value: 0 } },
    vertexShader:
      'varying vec3 N0,V0;varying float k;void main(){k=uv.y;vec4 e=modelViewMatrix*vec4(position,1.);N0=normalize(normalMatrix*normal);V0=normalize(-e.xyz);gl_Position=projectionMatrix*e;}',
    fragmentShader:
      'varying vec3 N0,V0;varying float k;uniform float l;void main(){float f=clamp(abs(dot(normalize(N0+1e-5),V0)),0.,1.);gl_FragColor=vec4(vec3(f*f*(1.-k)*smoothstep(0.,.015,k)*.5*l),1.);}'
  }),
  heatPl = [-1, 1].map(s => {
    const o = new T.Mesh(coneG(1.5, 4.2, 52, 0.75), heatM);
    o.matrixAutoUpdate = false;
    o.frustumCulled = false;
    heatSc.add(o);
    return o;
  });
let heatOn = 0,
  heatRT = null;
const vapM = tb =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { l: { value: 0 }, t: U.uT, low: U.uSkyLow, n: U.uNight, tb: { value: tb || 0 } },
    vertexShader:
      'varying vec3 N0,V0,P0;varying float k;void main(){k=uv.y;P0=position;vec4 e=modelViewMatrix*vec4(position,1.);N0=normalize(normalMatrix*normal);V0=normalize(-e.xyz);gl_Position=projectionMatrix*e;}',
    fragmentShader:
      'varying vec3 N0,V0,P0;varying float k;uniform float l,t,n,tb;uniform vec3 low;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float f=clamp(abs(dot(normalize(N0+1e-5),V0)),0.,1.);vec3 p=P0*vec3(.8,.8,.35);p.z-=t*22.;float z=N(p*1.1)*.6+N(p*2.7)*.4;float a=l*smoothstep(0.,.25,k)*(1.-smoothstep(.5,1.,k))*mix(mix(.35,1.,1.-f),f*f*.75,tb)*smoothstep(.15,.8,z+l*.25);gl_FragColor=vec4(mix(low,vec3(1.),.75)*(1.-n*.85),clamp(a,0.,.85));}'
  });
// ---- the aircraft
function buildConc(li, lo) {
  const S = CS,
    l = LIV[li],
    mt = concTex(li, lo),
    P = {},
    wheels = [],
    fans = [],
    revs = [],
    spoil = [],
    flaps = [],
    strobes = [],
    root = new T.Group();
  PARTS.forEach(n => {
    P[n] = new T.Group();
    P[n].name = n;
    P[n].matrixAutoUpdate = false;
    root.add(P[n]);
  });
  const wm = cwMat(li),
    wht = paint(l.base),
    ti = M(0x6d6459, { metalness: 0.85, roughness: 0.42 }),
    ti2 = M(0x3b3530, { metalness: 0.8, roughness: 0.5 }),
    hot = M(0x2b2522, { metalness: 0.7, roughness: 0.6 }),
    nac = wm;
  const C = {};
  S.b1 = 15.2;
  S.b2 = 47.6;
  // fuselage: fixed shell, and the drooping nose ahead of the hinge
  const tube = (ss, m, p) => {
      const n = 30,
        pos = [],
        uv = [],
        id = [],
        N = n + 1;
      ss.forEach(s => {
        const q = sect(S, s);
        for (const st of [0, 1])
          for (let j = 0; j <= n; j++) {
            const t = (j / n) * Math.PI;
            pos.push((st ? 1 : -1) * Math.sin(t) * q.hw, q.yc + Math.cos(t) * q.hh, S.nz + s);
            uv.push(st ? 1 - s / S.L : s / S.L, 1 - (st * 0.5 + (j / n) * 0.5));
          }
      });
      for (let i = 0; i < ss.length - 1; i++)
        for (const st of [0, 1])
          for (let j = 0; j < n; j++) {
            const a = (i * 2 + st) * N + j,
              b = a + 2 * N;
            st ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1);
          }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(id);
      g.computeVertexNormals();
      const A = g.attributes.normal;
      for (let i = 0; i < ss.length * 2; i++)
        for (const j of [0, n]) {
          const a = i * N + j,
            y = A.getY(a),
            z = A.getZ(a),
            k = Math.hypot(y, z) || 1;
          A.setXYZ(a, 0, y / k, z / k);
        }
      const o = add(p, g, m);
      o.userData.keep = 1;
      return o;
    },
    rg = (a, b, n, e = 1) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, Math.pow(i / n, e)));
  const nose = new T.Group();
  nose.userData.keep = 1;
  const hy = S.yc + 0.12,
    hz = S.nz + cN.hinge;
  nose.position.set(0, hy, hz);
  const nI = new T.Group();
  nI.position.set(0, -hy, -hz);
  nose.add(nI);
  P.fwd.add(nose);
  C.nose = nose;
  tube([...rg(0.004, cN.hinge, 30, 1.5)], mt.fuse, nI);
  {
    const o = cSkin(6.9, 7.7, -Math.PI, Math.PI, -0.03, wht, null, 4, 40);
    nI.add(o);
  }
  rod(nI, [0, cN.tip, S.nz + 0.05], [0, cN.tip, S.nz - 0.75], 0.022, metal, 10);
  add(nI, Cyl(0.002, 0.022, 0.16, 10), metal, 0, cN.tip, S.nz - 0.82, -Math.PI / 2);
  for (const s of [-1, 1]) {
    const q = cPt(5.4, s * 1.35, 0);
    rod(nI, q, [q[0] + s * 0.1, q[1], q[2]], 0.03, metal);
    rod(nI, [q[0] + s * 0.1, q[1], q[2] + 0.05], [q[0] + s * 0.1, q[1], q[2] - 0.38], 0.017, metal);
  }
  const shell = new T.Group();
  shell.userData.keep = 1;
  P.fwd.add(shell);
  C.shell = shell;
  tube([cN.hinge, 7.05, 7.2, 7.4, 7.6, 7.8, 8.0, 8.2, 8.4, 8.55, 8.8, 9.2, 9.8, 10.5, 11.2, 11.8, 13, 14.2, S.b1], mt.fuse, shell);
  tube([S.b1, 24, 33, S.ts, 45.5, S.b2], mt.fuse, P.mid);
  tube(rg(S.b2, S.L, 24), mt.fuse, P.aft);
  {
    const m = add(shell, new T.CircleGeometry(1, 40), wht, 0, 0, 0, 0, Math.PI),
      q = sect(S, 7.02);
    m.position.set(0, q.yc, S.nz + 7.03);
    m.scale.set(q.hw * 0.99, q.hh * 0.99, 1);
  }
  // windscreen and cabin side windows, set into black seals
  const seal = M(0x0c0e11, { roughness: 0.6 });
  for (const s of [-1, 1]) {
    const pane = (s0, s1, a0, a1) => {
      shell.add(
        cSkin(
          s0 - 0.05,
          s1 + 0.05,
          k => s * (typeof a0 == 'function' ? a0(k) : a0) - s * 0.035,
          k => s * (typeof a1 == 'function' ? a1(k) : a1) + s * 0.035,
          0.006,
          seal
        )
      );
      shell.add(
        cSkin(
          s0,
          s1,
          k => s * (typeof a0 == 'function' ? a0(k) : a0),
          k => s * (typeof a1 == 'function' ? a1(k) : a1),
          0.012,
          glassM
        )
      );
    };
    pane(7.22, 8.38, 0.045, k => lerp(0.6, 0.52, k));
    pane(
      7.26,
      8.4,
      k => lerp(0.7, 0.62, k),
      k => lerp(1.1, 0.95, k)
    );
    pane(
      8.62,
      9.12,
      k => lerp(0.98, 0.86, k),
      k => 1.18
    );
    pane(
      9.28,
      9.72,
      k => lerp(0.9, 0.92, k),
      k => lerp(1.16, 1.1, k)
    );
    // small nose strakes under the side windows
    const q = cPt(9.9, s * 1.78, 0),
      g = new T.BufferGeometry();
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          q[0] - s * 0.05,
          q[1],
          q[2] - 0.75,
          q[0] + s * 0.32,
          q[1] + 0.02,
          q[2] + 0.45,
          q[0] - s * 0.03,
          q[1],
          q[2] + 0.55,
          q[0] - s * 0.05,
          q[1] - 0.03,
          q[2] - 0.75,
          q[0] + s * 0.32,
          q[1] - 0.01,
          q[2] + 0.45,
          q[0] - s * 0.03,
          q[1] - 0.03,
          q[2] + 0.55
        ],
        3
      )
    );
    g.setIndex([0, 1, 2, 2, 1, 0, 3, 4, 5, 5, 4, 3, 0, 1, 4, 4, 1, 0, 0, 4, 3, 3, 4, 0]);
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2));
    g.computeVertexNormals();
    add(shell, g, wht);
  }
  // the glazed visor: rises out of the nose to give the smooth supersonic line
  const vis = new T.Group();
  vis.userData.keep = 1;
  nI.add(vis);
  C.vis = vis;
  {
    const A = k => lerp(1.02, 1.12, k),
      fr = new T.Group();
    vis.add(fr);
    fr.add(cSkin(4.25, 5.75, -1.02, 1.02, 0.012, mt.fuse, cVis, 10, 20, cFuv));
    const vg = (C.vglass = new T.MeshPhysicalMaterial({
      color: 0x0d161f,
      roughness: 0.05,
      metalness: 0.5,
      clearcoat: 1,
      transparent: true,
      opacity: 0.88,
      side: T.DoubleSide,
      envMapIntensity: 1.5
    }));
    const gl = cSkin(5.75, 8.52, k => -A(k), A, 0.01, vg, cVis, 16, 24);
    gl.userData.keep = 1;
    vis.add(gl);
    C.vgl = gl;
    for (const a of [-1.06, -0.52, 0, 0.52, 1.06]) fr.add(cSkin(5.7, 8.56, a - 0.035, a + 0.035, 0.022, wht, cVis, 14, 2));
    for (const [s0, s1] of [
      [5.7, 5.82],
      [7.05, 7.12],
      [8.46, 8.58]
    ])
      fr.add(cSkin(s0, s1, -1.09, 1.09, 0.022, wht, cVis, 2, 24));
    fr.traverse(o => {
      if (o.isMesh) o.material = o.material;
    });
    bake(fr);
    fr.userData.keep = 1;
  }
  for (const s of [-1, 1]) {
    const q = sect(S, 10.2);
    add(shell, Ball(0.07, 8), metal, s * q.hw * 0.99, q.yc - 0.5, S.nz + 10.2);
  }
  for (const [f, k] of [
    [14.8, 1],
    [23.5, 1],
    [36, 1],
    [20.5, -1],
    [39.5, -1]
  ]) {
    const q = sect(S, f);
    add(
      f < 15.2 ? shell : P.mid,
      foil([
        [0, q.yc + k * (q.hh - 0.04), S.nz + f, 0.5, 0.1],
        [0, q.yc + k * (q.hh + 0.34), S.nz + f + 0.28, 0.2, 0.09]
      ]),
      wht
    );
  }
  for (const [y, z] of [
    [S.yc + S.hh + 0.05, -4],
    [S.belly[2] - 0.04, -1]
  ]) {
    add(P.mid, Ball(0.1, 10), M(0x7a1512), 0, y, z);
    strobes.push([add(P.mid, Ball(0.16, 8), new T.MeshBasicMaterial({ color: new T.Color(14, 0.6, 0.3) }), 0, y, z), 'b']);
  }
  // belly between the gear bays
  {
    const [z0, z1, y0, y1, w] = S.belly,
      g = new T.SphereGeometry(1, 40, 24),
      p = g.attributes.position,
      u = g.attributes.uv,
      f = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++)
      (p.setXYZ(i, f(p.getX(i), 0.62) * w, (y0 + y1) / 2 + (f(p.getY(i), 0.62) * (y1 - y0)) / 2, (z0 + z1) / 2 + (f(p.getZ(i), 0.75) * (z1 - z0)) / 2),
        u.setXY(i, u.getX(i) * 6, u.getY(i) * 4));
    g.computeVertexNormals();
    add(P.mid, g, paint(l.belly));
  }
  C.elv = [];
  C.eng = [];
  const tw = [3.1, 4.05];
  for (const sd of [-1, 1]) {
    const m = sd < 0,
      x = m ? 'L' : 'R',
      W = P['wing' + x],
      Tp = P['tip' + x],
      xs = [1.38, 1.55, 1.8, 2.05, 2.3, 2.7, 3.1, 3.55, 4, 4.05, 4.07, 4.5, 5, 5.7, 6.5, 7.44, 7.46, 8, 8.5],
      xo = [8.5, 9.2, 9.9, 10.5, 11.2, 11.8, 11.99, 12.01, 12.3, 12.5, 12.65, 12.8];
    add(
      W,
      cLoft(
        xs.map((q, i) => (i ? cPart(q) : [0.95, ...cPart(1.38).slice(1)])),
        m
      ),
      dbl(wm)
    ).userData.keep = 1;
    add(
      Tp,
      cLoft(
        xo.map(q => cPart(q)),
        m
      ),
      dbl(wm)
    ).userData.keep = 1;
    {
      const w = cAt(12.8);
      add(Tp, Ball(0.12, 10), wht, sd * 12.8, w[1], w[2] + 0.9).scale.set(0.5, 0.35, 6.5);
    }
    // elevons: inner, middle and outer, each on its own hinge
    for (const [a, b, p, k] of [
      [1.3, 4.02, W, 0],
      [7.47, 8.46, W, 1],
      [8.54, 9.9, Tp, 1],
      [9.98, 11.92, Tp, 2]
    ]) {
      const g = new T.Group();
      g.userData.keep = 1;
      const A = cPart(a, 1),
        B = cPart(b, 1),
        o = new V3(sd * a, A[1], A[2]),
        ax = new V3(sd * (b - a), B[1] - A[1], B[2] - A[2]).normalize().multiplyScalar(sd);
      g.position.copy(o);
      const e = new T.Mesh(
        cLoft(
          [a, (a + b) / 2, b].map(q => cPart(q, 1)),
          m,
          10
        ),
        dbl(wm)
      );
      e.position.copy(o).negate();
      e.castShadow = e.receiveShadow = true;
      g.add(e);
      p.add(g);
      C.elv.push({ g, ax, sd, k });
      const f = add(p, Ball(1, 14), wht, (sd * (a + b)) / 2, cAt((a + b) / 2)[1] - 0.1, (A[2] + B[2]) / 2 - 0.35);
      f.scale.set(0.15, 0.17, 1.25);
    }
    // paired nacelle: raked two-dimensional intakes, ramps, splitter, blending into two round nozzles
    const E = P['eng' + x],
      ex = S.eng.x,
      secs = [
        [1.0, 3.62, 0.86, 1.5, 9],
        [2.2, 3.6, 0.9, 1.52, 9],
        [5, 3.62, 0.92, 1.53, 8],
        [8, 3.7, 0.86, 1.52, 7],
        [10.5, 3.8, 0.78, 1.5, 5],
        [12.2, 3.9, 0.7, 1.44, 4],
        [13.2, 3.95, 0.66, 1.4, 3.2]
      ],
      box = (S0, sh, inn, mm) => {
        const n = 56,
          p = [],
          u = [],
          id = [];
        S0.forEach(([z, y, hh, hw, e]) => {
          for (let j = 0; j <= n; j++) {
            const a = (j / n) * 6.2832,
              c = Math.cos(a),
              q = Math.sin(a),
              X = Math.sign(c) * Math.abs(c) ** (2 / e) * hw,
              Y = Math.sign(q) * Math.abs(q) ** (2 / e) * hh;
            p.push(sd * ex + X, y + Y, z - (sh ? (Y / hh) * sh * (z < 3 ? 1 : 0) : 0));
            u.push((j / n) * 5, z / 2.4);
          }
        });
        for (let i = 0; i < S0.length - 1; i++)
          for (let j = 0; j < n; j++) {
            const a = i * (n + 1) + j,
              b = a + n + 1;
            inn ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1);
          }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
        g.setIndex(id);
        g.computeVertexNormals();
        return add(E, g, mm);
      };
    box(secs, 0.75, 0, nac);
    const din = dbl(M(0x4a4f55, { roughness: 0.55, metalness: 0.3 }));
    box(
      [
        [1.0, 3.62, 0.86, 1.5, 9],
        [1.05, 3.62, 0.82, 1.46, 9],
        [4.2, 3.62, 0.78, 1.42, 8]
      ],
      0.75,
      1,
      din
    );
    BX(E, 2.9, 1.6, 0.05, kM.rub, sd * ex, 3.62, 4.2);
    BX(E, 0.1, 1.62, 3.1, nac, sd * ex, 3.62, 2.6);
    {
      const g = Box(0.1, 1.62, 0.9);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) (p.setX(i, 0), p.setZ(i, p.getZ(i) - p.getY(i) * 0.92));
      add(E, g, metal, sd * ex, 3.62, 0.75);
    }
    for (const o of [-1, 1]) {
      const X = sd * ex + o * 0.75;
      BX(E, 1.32, 0.05, 1.9, ti, X, 4.12, 2.3, 0.24);
      BX(E, 1.32, 0.05, 1.5, ti, X, 4.06, 3.7, -0.16);
      for (let i = 0; i < 5; i++) BX(E, 1.0, 0.012, 0.03, kM.rub, X, 2.735 + i * 0.001, 5 + i * 0.35);
      RS(E, 0.75, 0.5, 0.02, nac, X, 2.7, 7.2, Math.PI / 2, 0, 0, 0.05);
      add(E, Cyl(0.05, 0.05, 0.02, 10), metal, X + 0.4, 2.7, 8.1);
      // jet pipe, primary petals, variable buckets
      const N = new T.Group();
      N.position.set(X, 3.95, 13.1);
      E.add(N);
      N.userData.keep = 1;
      const la = (p, mm, n = 36) => {
          const g = Lathe(p, n);
          g.rotateX(Math.PI / 2);
          return add(N, g, mm);
        },
        st = new T.Group();
      N.add(st);
      const la2 = (p, mm, n = 36) => {
        const o = la(p, mm, n);
        st.add(o);
        return o;
      };
      la2(
        [
          [0.7, -0.4],
          [0.695, 0.2],
          [0.68, 0.75],
          [0.665, 1.02],
          [0.63, 1.02],
          [0.6, 0.2],
          [0.585, -0.2]
        ],
        ti
      );
      boltRing(st, 0.693, 0.12, 30, 0.014);
      boltRing(st, 0.682, 0.7, 30, 0.014);
      la2(
        [
          [0.585, -0.3],
          [0.55, 0.1],
          [0.5, 0.42]
        ],
        dbl(ti2)
      );
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 6.283;
        BX(st, 0.02, 0.05, 0.62, hot, Math.cos(a) * 0.535, Math.sin(a) * 0.535, 0.12, 0, 0, a);
      }
      bake(st);
      st.userData.keep = 1;
      const gm = new T.MeshBasicMaterial({ color: 0 }),
        gd = add(N, new T.CircleGeometry(0.5, 30), gm, 0, 0, 0.02);
      gd.castShadow = gd.receiveShadow = false;
      gd.userData.keep = 1;
      const rm = new T.MeshBasicMaterial({ color: 0, wireframe: false, side: T.DoubleSide });
      for (const q of [0.17, 0.31, 0.44]) {
        const o = add(N, new T.RingGeometry(q - 0.018, q + 0.018, 30), rm, 0, 0, 0.06);
        o.castShadow = o.receiveShadow = false;
        o.userData.keep = 1;
      }
      const bk = [];
      for (const v of [1, -1]) {
        const g = new T.Group();
        g.userData.keep = 1;
        g.position.set(0, 0, 1.02);
        N.add(g);
        const c = new T.CylinderGeometry(0.665, 0.575, 1.32, 26, 4, true, 0, Math.PI);
        c.rotateX(-Math.PI / 2);
        c.rotateZ(v > 0 ? 0 : Math.PI);
        const p = c.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, -p.getZ(i) + 0.66);
        const id = c.index;
        for (let i = 0; i < id.count; i += 3) {
          const t = id.getX(i);
          id.setX(i, id.getX(i + 1));
          id.setX(i + 1, t);
        }
        c.computeVertexNormals();
        const y0 = p.getY(8);
        add(g, c, dbl(ti));
        for (const s of [-1, 1]) add(g, Cyl(0.1, 0.1, 0.05, 18), ti2, s * 0.675, 0, 0.05, 0, 0, Math.PI / 2);
        for (let i = 0; i < 5; i++)
          rod(
            g,
            [Math.cos(0.35 + i * 0.61) * 0.672, v * Math.sin(0.35 + i * 0.61) * 0.672, 0.08],
            [Math.cos(0.35 + i * 0.61) * 0.585, v * Math.sin(0.35 + i * 0.61) * 0.585, 1.28],
            0.012,
            ti2,
            6
          );
        bake(g);
        bk.push(g);
      }
      let f1 = null,
        f2 = null;
      if (!lo) {
        f1 = new T.Mesh(coneG(0.5, 0.3, 8.6, 1.6), flameM(0));
        f2 = new T.Mesh(coneG(0.4, 0.05, 5.4, 1.1), flameM(1));
        for (const f of [f1, f2]) {
          f.position.z = 0.12;
          f.frustumCulled = false;
          f.userData.keep = 1;
          f.renderOrder = 24;
          f.material.uniforms.sd.value = X * 1.7;
          N.add(f);
        }
      }
      C.eng.push({ i: sd < 0 ? (o < 0 ? 0 : 1) : o < 0 ? 2 : 3, N, gm, rm, bk, f1, f2, X, inb: sd * o < 0 });
    }
    const mg0 = wheels.length;
    const [mg, ms] = mainGear(S, sd, wheels);
    P['gear' + x].add(mg, ms, mg.userData.ln);
    for (let i = mg0; i < wheels.length; i++) wheels[i].userData.sd = sd;
    add(Tp, Ball(0.1, 8), G(m ? 0xff2020 : 0x20ff50), sd * 12.5, cAt(12.5)[1], 10.4);
    strobes.push([add(Tp, Ball(0.14, 8), new T.MeshBasicMaterial({ color: new T.Color(16, 16, 18) }), sd * 12.75, cAt(12.7)[1], 13.4), 's']);
    if (!lo) {
      const pt = [];
      for (const w of S.wing.slice(0, 11)) pt.push(new V3(sd * (w[0] * 0.93), w[1] + 0.55 + w[0] * 0.05, w[2] + 1.2));
      pt.push(new V3(sd * 11.6, 4.9, 22), new V3(sd * 11.4, 5.0, 38));
      const g = new T.TubeGeometry(new T.CatmullRomCurve3(pt), 60, 1, 14),
        u = g.attributes.uv,
        p = g.attributes.position,
        cv = new T.CatmullRomCurve3(pt);
      for (let i = 0; i <= 60; i++) {
        const c = cv.getPointAt(i / 60),
          R = 0.12 + 0.85 * Math.pow(i / 60, 0.8);
        for (let j = 0; j <= 14; j++) {
          const k = i * 15 + j;
          p.setXYZ(k, c.x + (p.getX(k) - c.x) * R, c.y + (p.getY(k) - c.y) * R * 0.6, c.z + (p.getZ(k) - c.z) * R);
          u.setXY(k, j / 14, i / 60);
        }
      }
      g.computeVertexNormals();
      const o = new T.Mesh(g, C.vapM || (C.vapM = vapM(1)));
      o.userData.keep = 1;
      o.frustumCulled = false;
      o.renderOrder = 23;
      W.add(o);
      (C.vap = C.vap || []).push(o);
    }
    P['tail' + x].add(new T.Group());
  }
  // fin with dorsal, two rudders and their actuator fairings
  {
    const f = S.fin,
      z0 = f.r[0],
      zw = f.t[0] + f.t[1] - z0 + 1.0,
      uf = p => {
        const a = clamp((p[2] - z0) / zw, 0.004, 0.996),
          v = clamp((p[1] - f.y0) / (f.y1 - f.y0), 0.003, 0.997);
        return p[0] <= 0 ? [a * 0.5, v] : [1 - a * 0.5, v];
      },
      at = (k, c0, c1) => {
        const z = lerp(f.r[0], f.t[0], k),
          c = lerp(f.r[1], f.t[1], k);
        return [0, lerp(f.y0, f.y1, k), z + c * c0, c * (c1 - c0), 0.034];
      };
    const F = (k0, k1, c0, c1, t = 0.036) =>
      foil(
        [0, 0.5, 1].map(q => {
          const k = lerp(k0, k1, q),
            a = at(k, c0, c1);
          a[4] = t * (c0 > 0 ? 1.2 : 1);
          return a;
        }),
        uf
      );
    add(P.fin, F(0, 1, 0, 0.8, 0.04), mt.fin);
    C.rud = [];
    for (const [a, b] of [
      [0.03, 0.5],
      [0.515, 0.985]
    ]) {
      const g = new T.Group(),
        h = at(a, 0.785, 1),
        h2 = at(b, 0.785, 1),
        o = new V3(0, h[1], h[2]);
      g.position.copy(o);
      g.userData.keep = 1;
      const e = new T.Mesh(F(a, b, 0.785, 1, 0.04), mt.fin);
      e.position.copy(o).negate();
      e.castShadow = true;
      g.add(e);
      P.fin.add(g);
      C.rud.push({ g, ax: new V3(0, h2[1] - h[1], h2[2] - h[2]).normalize() });
    }
    add(
      P.fin,
      foil(
        [
          [0, f.y0 - 0.22, f.dorsal - 1.2, 9, 0.02],
          [0, f.y0 + 0.35, f.dorsal + 4.6, 4.4, 0.03],
          [0, f.y0 + 1.0, f.r[0] + 1.15, 3.0, 0.03]
        ],
        uf
      ),
      mt.fin
    );
    for (const k of [0.26, 0.74]) {
      const a = at(k, 0.7, 1);
      for (const s of [-1, 1]) add(P.fin, Ball(1, 14), mt.fin, s * 0.12, a[1], a[2] + 0.2).scale.set(0.12, 0.13, 1.15);
    }
    add(P.fin, Ball(0.09, 8), G(0xffffff), 0, f.y1 - 0.12, f.t[0] + f.t[1]);
    BX(P.fin, 0.05, 0.06, 3.4, wht, 0, f.y1 + 0.01, f.t[0] + 1.75);
  }
  add(P.aft, Cyl(0.05, 0.1, 0.5, 14), metal, 0, S.endY, S.nz + S.L + 0.2, Math.PI / 2);
  for (const s of [-1, 1]) {
    rod(P.aft, [s * 0.1, S.yc - 1.2, 15.6], [s * 0.1, 3.92, 16.3], 0.05, strut);
    const w = add(P.aft, tyreG(0.2, 0.13), tyre, s * 0.14, 3.92, 16.3);
  }
  P.gearN.add(noseGear(S, wheels, li));
  const doors = gearDoors(S, P, mt, l, lo);
  const inside = lo ? null : wreckInside(S, P, l);
  for (const n of PARTS) bake(P[n]);
  bake(nI);
  bake(shell);
  if (!lo) {
    C.cone = new T.Mesh(coneG(1.5, 13, 9, 0.55), vapM());
    C.cone.position.set(0, 5.2, 1);
    C.cone.frustumCulled = false;
    C.cone.renderOrder = 25;
    P.mid.add(C.cone);
    C.trail = new T.Mesh(coneG(0.8, 9, 900, 0.5), vapM(1));
    C.trail.position.set(0, 4.2, 24);
    C.trail.frustumCulled = false;
    C.trail.renderOrder = 22;
    P.mid.add(C.trail);
    C.glow = new T.Mesh(
      new T.PlaneGeometry(16, 34),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { l: { value: 0 }, t: U.uT },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float l,t;void main(){vec2 p=u-vec2(.5,.62);float a=exp(-dot(p*vec2(3.2,2.6),p*vec2(3.2,2.6))*3.);gl_FragColor=vec4(vec3(1.,.38,.12)*a*l*(.9+.1*sin(t*47.)),1.);}'
      })
    );
    C.glow.frustumCulled = false;
    C.glow.renderOrder = -30;
    root.add(C.glow);
  }
  const w3 = S.wing[9],
    wc = S.wing[S.cut],
    e = S.eng,
    r0 = S.wing[2],
    pts = {
      mid: [
        [0, S.belly[2], S.belly[0] + 1],
        [0, S.belly[2], S.belly[1] - 1],
        [S.hw, S.yc, 0],
        [-S.hw, S.yc, 0],
        [0, S.yc + S.hh, 0]
      ],
      fwd: [
        [0, cN.tip, S.nz + 0.3],
        [0, S.yc - S.hh, S.nz + S.nl],
        [0, S.yc - S.hh, S.nz + S.b1 - 1],
        [0, S.yc + S.hh, S.nz + S.nl]
      ],
      aft: [
        [0, S.yc - S.hh + 0.4, S.nz + S.b2 + 1],
        [0, 5.4, S.nz + 55],
        [0, S.endY - S.endR, S.nz + S.L],
        [0, S.yc + S.hh, S.nz + S.b2 + 2]
      ],
      fin: [
        [0, 12.2, 18.6],
        [0, 12.2, 15.1],
        [0, 7.1, 8.3],
        [0, 7.1, 19.4]
      ],
      gearN: [
        [0, -S.ext * 0.6, S.nzG],
        [0, S.nhip, S.nzG]
      ]
    };
  for (const sd of [-1, 1]) {
    const q = sd < 0 ? 'L' : 'R';
    pts['wing' + q] = [
      [sd * 8, 4.3, 3],
      [sd * 8, 4.3, 13.5],
      [sd * 2.3, 4.4, -11],
      [sd * 2.3, 4.5, 13.4]
    ];
    pts['tip' + q] = [
      [sd * 11.8, 4.2, 8],
      [sd * 12.7, 4.1, 13.4],
      [sd * 9, 4.3, 3.2],
      [sd * 9, 4.3, 13.4]
    ];
    pts['eng' + q] = [
      [sd * e.x, 2.72, 2.5],
      [sd * e.x, 2.75, 8],
      [sd * 7.2, 3.3, 6],
      [sd * 4.4, 3.3, 6],
      [sd * e.x, 3.32, 15]
    ];
    pts['tail' + q] = [
      [sd * 3, 4.6, 12],
      [sd * 3, 4.6, 13.5],
      [sd * 2, 4.6, 12.4],
      [sd * 2, 4.6, 13.5]
    ];
    const lz = S.pitch / 2;
    pts['gear' + q] = [
      [sd * S.track, -S.ext, -lz],
      [sd * S.track, -S.ext, lz],
      [sd * S.track, S.hip, 0]
    ];
  }
  const com = {};
  for (const n of PARTS) {
    const c = new V3();
    pts[n].forEach(p => c.add(_a.set(...p)));
    com[n] = c.multiplyScalar(1 / pts[n].length);
  }
  com.mid.set(0, S.yc - 0.8, -1);
  return { S, type: 3, li, root, P, inside, torn: inside && mt.fuse.userData.torn, doors, scar: null, wheels, fans, revs, spoil, flaps, strobes, pts, com, C };
}
// every moving part from the state
const _cq = new T.Quaternion();
function poseConc(P, s, cruise) {
  const C = P.C,
    S = P.S,
    A = atm(s.hA || Math.max(0, s.h || 0)),
    mach = (s.v || 0) / A.a,
    dr = cruise ? 0 : clamp((s.fl || 0) * 4, 0, 3),
    in_ = P.hideNose && !cruise;
  C.nose.rotation.x = -(dr < 1 ? 0 : dr < 2 ? (dr - 1) * 5 : 5 + (dr - 2) * 7.5) / 57.3;
  const vd = smooth(0, 1, dr);
  C.vis.position.set(0, -0.95 * vd, -0.55 * vd);
  C.vis.visible = vd < 0.995;
  C.vgl.visible = !in_;
  C.shell.visible = !in_;
  P.P.fwd.visible = !P.cabin;
  const el = ((s.sy || 0) * (s.down ? 0.3 : 0.16)) / (1 + mach * 1.2) + (cruise ? 0 : -0.02),
    ro = ((s.sx || 0) * 0.22) / (1 + mach * 1.4);
  for (const e of C.elv) {
    const a = -(el + (e.k == 2 && mach > 0.95 ? 0 : -e.sd * -ro));
    _cq.setFromAxisAngle(e.ax, a);
    e.g.quaternion.copy(_cq);
  }
  const rd = (s.sx || 0) * (s.down ? 0.35 : 0.05);
  for (const r of C.rud) {
    _cq.setFromAxisAngle(r.ax, -rd);
    r.g.quaternion.copy(_cq);
  }
  let sum = 0,
    run = 0;
  const nt = U.uNight.value;
  for (const e of C.eng) {
    const n = cruise ? 0.86 : s['e' + (e.i + 1)] || 0,
      a = cruise ? 0 : s['a' + (e.i + 1)] || 0,
      air = !s.down && e.inb ? clamp((s.sp || 0) * 1.1) : 0,
      rv = Math.max(s.down ? s.rev || 0 : 0, air),
      bk = lerp(lerp(0.36, 0.03, smooth(0.5, 1.15, mach)), 1.22, rv);
    e.bk[0].rotation.x = bk;
    e.bk[1].rotation.x = -bk;
    const h = smooth(0.2, 1, n);
    e.gm.color.setRGB(0.05 + h * 0.5 + a * 9, 0.012 + h * 0.09 + a * 3.6, 0.008 + h * 0.02 + a * 1.2);
    e.rm.color.setRGB(0.1 + h * 0.9 + a * 10, 0.02 + h * 0.16 + a * 5.5, 0.01 + h * 0.03 + a * 3);
    if (e.f1) {
      const l = a * (0.92 + 0.08 * Math.sin((s.t || 0) * 61 + e.i * 2)) * (1 - rv);
      for (const f of [e.f1, e.f2]) {
        f.visible = l > 0.02;
        f.material.uniforms.l.value = l * (f === e.f1 ? 1 : 1.1);
        f.material.uniforms.m.value = smooth(6000, 16000, s.hA || 0);
      }
    }
    sum += a;
    run += n;
  }
  if (C.cone) {
    const mo = smooth(11000, 2000, s.hA || 0) * 0.8 + 0.2,
      v = smooth(0.945, 0.985, mach) * (1 - smooth(1.0, 1.045, mach));
    C.cone.visible = v > 0.01 && !s.crashed && !cruise;
    C.cone.material.uniforms.l.value = v * mo;
    const vx =
      s.down || s.crashed || cruise ? 0 : smooth(0.19, 0.3, (s.p || 0) - (s.vs || 0) / (197 * Math.max(40, s.v || 1))) * smooth(4000, 900, s.hA || 0) * 0.75;
    C.vapM.uniforms.l.value = vx;
    C.vap.forEach(o => (o.visible = vx > 0.02 && !P.hideNose));
    const tr = smooth(8200, 10500, s.hA || 0) * smooth(1, 2.4, run) * 0.55;
    C.trail.visible = tr > 0.01 && !s.crashed;
    C.trail.material.uniforms.l.value = tr;
    C.glow.visible = sum > 0.05 && !s.crashed && !cruise && (s.agl === undefined ? 0 : s.agl) < 260;
    if (C.glow.visible) {
      C.glow.position.set(s.x + Math.sin(s.yaw) * 20, (s.gy || 0) + 0.06, -s.d + Math.cos(s.yaw) * 20);
      C.glow.rotation.set(-Math.PI / 2, 0, s.yaw);
      C.glow.material.uniforms.l.value = sum * 0.25 * lerp(0.08, 0.42, nt) * (1 - smooth(0, 260, s.agl || 0));
    }
    heatOn = cruise || s.crashed ? 0 : clamp(run * 0.1 + sum * 0.42);
    heatM.uniforms.l.value = heatOn;
    P.root.updateMatrixWorld(true);
    heatPl.forEach((o, i) => {
      o.matrix.copy(P.P[i ? 'engR' : 'engL'].matrixWorld).multiply(_xt.makeTranslation((i ? 1 : -1) * S.eng.x, 3.95, 15.2));
      o.matrixWorldNeedsUpdate = true;
    });
  }
}
