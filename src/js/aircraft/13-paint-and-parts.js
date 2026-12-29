// surface detail tile used on wings, belly and nacelles: panel lines and fasteners
const panelTex = (() => {
  const dr = (x, w, h, b) => {
    x.fillStyle = b ? '#808080' : '#fff';
    x.fillRect(0, 0, w, h);
    if (!b) speck(x, w, h, ['#0000000a', '#00000006'], 160, 22);
    x.strokeStyle = b ? '#303030' : '#00000059';
    x.lineWidth = 3;
    for (const [a, c, d, e] of [
      [0, 0, w, 0],
      [0, 0, 0, h],
      [w * 0.5, 0, w * 0.5, h],
      [0, h * 0.5, w, h * 0.5]
    ]) {
      x.beginPath();
      x.moveTo(a, c);
      x.lineTo(d, e);
      x.stroke();
    }
    x.strokeStyle = b ? '#c8c8c8' : '#00000048';
    x.lineCap = 'round';
    x.lineWidth = 5;
    x.setLineDash([0.1, 16]);
    for (const o of [11, w * 0.5 - 11, w * 0.5 + 11, w - 11]) {
      x.beginPath();
      x.moveTo(o, 8);
      x.lineTo(o, h);
      x.stroke();
      x.beginPath();
      x.moveTo(8, o);
      x.lineTo(w, o);
      x.stroke();
    }
    x.setLineDash([]);
    x.strokeStyle = b ? '#404040' : '#00000050';
    x.lineWidth = 2.5;
    x.beginPath();
    x.roundRect(w * 0.62, h * 0.14, w * 0.24, h * 0.18, 14);
    x.stroke();
  };
  return [tex(512, 512, (x, w, h) => dr(x, w, h, 0)), tex(512, 512, (x, w, h) => dr(x, w, h, 1), { data: 1 })];
})();
const paintC = {};
const paint = (c, o = {}) => {
  const k = c + JSON.stringify(o);
  if (paintC[k]) return paintC[k];
  const m = new T.MeshPhysicalMaterial(
    Object.assign(
      {
        color: c,
        roughness: 0.36,
        metalness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.15,
        map: panelTex[0],
        bumpMap: panelTex[1],
        bumpScale: 1.2
      },
      o
    )
  );
  return (paintC[k] = m);
};
const metal = M(0xc9ced6, { metalness: 1, roughness: 0.24 }),
  lipM = M(0xe3e7ec, { metalness: 1, roughness: 0.12 }),
  chrome = M(0xf4f6f8, { metalness: 1, roughness: 0.07 }),
  strut = M(0xd4d8dc, { metalness: 0.55, roughness: 0.36 }),
  tyre = M(0x17181a, { roughness: 0.86 }),
  dark = M(0x121316, { roughness: 0.8 }),
  darkMetal = M(0x4b4642, { metalness: 0.9, roughness: 0.42 }),
  hose = M(0x1b1c1f, { roughness: 0.55 }),
  rim = M(0xe4e6e8, { metalness: 0.35, roughness: 0.38 });
const glassM = M(0x0d1622, { metalness: 0.6, roughness: 0.08 });
const texCache = {};
function liveryTex(S, li, lo) {
  if (lo && texCache[S.id + li]) return texCache[S.id + li];
  const key = S.id + li + (lo || qual == 'low' ? 'l' : '');
  if (texCache[key]) return texCache[key];
  const l = LIV[li],
    W = lo || qual == 'low' ? 2048 : 4096,
    H = W / 2,
    h2 = H / 2,
    arc = (Math.PI * (S.hw + S.hh)) / 2,
    px = W / S.L,
    py = h2 / arc,
    K = W / 4096;
  const V = (s, y) => skinT(S, s, y) / Math.PI;
  const mk = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c;
    },
    cm = mk(),
    cb = mk(),
    co = mk(),
    x = cm.getContext('2d'),
    b = cb.getContext('2d'),
    o = co.getContext('2d');
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);
  o.fillStyle = 'rgb(255,128,0)';
  o.fillRect(0, 0, W, H);
  x.fillStyle = l.base;
  x.fillRect(0, 0, W, H);
  for (const star of [0, 1]) {
    const X = s => (star ? W - s * px : s * px),
      Y = (s, y) => star * h2 + V(s, y) * h2,
      Yt = t => star * h2 + t * h2,
      all = f => {
        f(x);
        f(b);
        f(o);
      };
    for (const q of [x, b, o]) {
      q.save();
      q.beginPath();
      q.rect(0, star * h2, W, h2);
      q.clip();
    }
    x.save();
    x.setTransform(star ? -W : W, 0, 0, h2, star ? W : 0, star * h2);
    art[l.n](x, rng(5 + star));
    x.restore();
    const poly = (q, pts, fill, stroke, lw) => {
      q.beginPath();
      pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      q.closePath();
      if (fill) {
        q.fillStyle = fill;
        q.fill();
      }
      if (stroke) {
        q.strokeStyle = stroke;
        q.lineWidth = lw * K;
        q.stroke();
      }
    };
    // a rectangle with round corners, r in metres
    const rect = (s, y, w, h, r = 0.1) => {
      const o = [],
        q = Math.min(r, w / 2, h / 2);
      for (const [a, c, g] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]])
        for (let i = 0; i <= 5; i++) {
          const e = ((g + i / 5) * Math.PI) / 2,
            S1 = s + a * (w / 2 - q) + Math.cos(e) * q;
          o.push([X(S1), Y(S1, y + c * (h / 2 - q) + Math.sin(e) * q)]);
        }
      return o;
    };
    // title and registration
    const text = (str, s, y, h, font, col, ls = 0, al = 'left') => {
      x.save();
      x.translate(X(s), Y(s, y));
      x.scale((px * h) / 100, (py * h) / 100);
      x.font = font;
      x.letterSpacing = ls + 'px';
      x.fillStyle = col;
      x.textBaseline = 'middle';
      x.textAlign = star ? (al == 'left' ? 'right' : 'left') : al;
      x.fillText(str, 0, 0);
      x.restore();
    };
    text(l.t, S.doors[0][0] + S.R * 1.5 + 0.4, S.winY + S.hh * 0.37, S.hh * 0.56, l.font, l.tc, l.ls);
    const dk = ['Ocean', 'Sunset', 'Emerald', 'Midnight'].includes(l.n);
    text(l.reg, S.L * 0.835, S.yc - S.hh * 0.02, S.hh * 0.24, '700 100px Arial,sans-serif', l.rc || '#ffffff', 4, 'center');
    text(
      S.id == 'A320' ? 'A320neo' : S.id == 'A330' ? 'A330-200' : '777-200ER',
      S.nl * 0.98,
      S.yc - S.hh * 0.32,
      S.hh * 0.12,
      '600 100px Arial,sans-serif',
      l.dark ? '#c9a227' : '#556',
      2,
      'center'
    );
    // panel lines and fasteners
    const line = (q, c, lw, pts, dash) => {
      q.strokeStyle = c;
      q.lineWidth = lw * K;
      q.lineCap = 'round';
      q.setLineDash(dash ? dash.map(d => d * K) : []);
      q.beginPath();
      pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      q.stroke();
      q.setLineDash([]);
    };
    const lt = l.dark ? '#00000088' : '#1a24304a',
      lt2 = l.dark ? '#ffffff1c' : '#1a243044';
    // joints between the skin panels. The rivets are flush: from outside only a fine line shows
    const seam = pts => {
      line(x, lt, 1.5, pts);
      line(b, '#5c5c5c', 2.2, pts);
      line(o, 'rgb(225,150,0)', 5, pts);
    };
    // slow changes in shine, and the film of dirt that collects low on the body
    {
      const n = rng(31 + star);
      o.save();
      o.filter = `blur(${40 * K}px)`;
      for (let i = 0; i < 90; i++) {
        o.fillStyle = `rgba(255,${n() < 0.5 ? 108 : 150},0,.5)`;
        o.fillRect(n() * W, star * h2 + n() * h2, (60 + n() * 300) * K, (30 + n() * 90) * K);
      }
      o.restore();
      const g = x.createLinearGradient(0, star * h2 + h2 * 0.7, 0, star * h2 + h2);
      g.addColorStop(0, 'rgba(70,62,52,0)');
      g.addColorStop(1, `rgba(70,62,52,${l.dark ? 0.05 : 0.13})`);
      x.fillStyle = g;
      x.fillRect(0, star * h2 + h2 * 0.7, W, h2 * 0.3);
    }
    for (let i = 1; i < 9; i++) {
      const s = S.nl * 0.55 + ((S.L - S.nl * 0.6) * i) / 9;
      seam(
        [
          [X(s), Yt(0)],
          [X(s), Yt(1)]
        ]
      );
    }
    for (const t of [0.2, 0.36, 0.63, 0.82])
      seam(
        [
          [X(S.nose ? 3.72 : S.nl * 0.55), Yt(t)],
          [X(S.L * 0.97), Yt(t)]
        ]
      );
    // doors
    for (const [s, w, h] of S.doors) {
      const y = S.winY - (h > 1.3 ? 0.14 : 0) * 1 + (h > 1.3 ? -0.05 : 0.02),
        p = rect(s, y, w, h, 0.15);
      o.save();
      o.filter = `blur(${7 * K}px)`;
      poly(o, p, null, 'rgb(120,170,0)', 12);
      o.restore();
      poly(x, p, null, l.dark ? '#c9a22799' : '#5a6470b0', 3);
      poly(b, p, null, '#303030', 4);
      if (h > 1.3) {
        poly(x, rect(s + w * 0.3 * (star ? -1 : 1) * (star ? -1 : 1), y - 0.25, 0.22, 0.1), '#59636f');
        poly(x, rect(s, S.winY, 0.2, 0.27), '#10161e');
      }
    }
    if (star)
      for (const [s, w] of S.cargo) {
        const p = rect(s, S.yc - S.hh * 0.5, w, S.hh * 0.6);
        poly(x, p, null, '#3b465499', 3.5);
        poly(b, p, null, '#202020', 5);
      }
    // windows
    for (let s = S.winS[0]; s < S.winS[1]; s += S.win) {
      const nr = S.doors.find(d => Math.abs(d[0] - s) < d[1] / 2 + 0.22);
      if (nr && nr[2] > 1.3) continue;
      const w = 0.24,
        h = 0.35;
      poly(x, rect(s, S.winY, w + 0.07, h + 0.08, 0.14), l.dark ? '#2b375a' : '#d3d9e0');
      poly(x, rect(s, S.winY, w, h, 0.11), '#0c131c');
      poly(b, rect(s, S.winY, w + 0.03, h + 0.03, 0.12), '#5a5a5a');
      poly(o, rect(s, S.winY, w, h, 0.11), 'rgb(255,30,60)');
    }
    // cockpit glazing: black mask, six panes
    const n = S.nl / 6,
      top = S.yc + S.hh * 0.545,
      sill = S.yc + S.hh * 0.17,
      P = (s, y, t) => [X(s * n), t !== undefined ? Yt(t) : Y(s * n, y)];
    const mask = [
      P(1.28, 0, 0),
      P(1.78, 0, 0.2),
      P(1.95, sill - 0.12),
      P(3.6, sill - 0.1),
      P(3.95, sill + 0.12),
      P(3.9, top - 0.12),
      P(3.55, top + 0.1),
      P(2.85, top + 0.12),
      P(2.72, 0, 0.17),
      P(2.55, 0, 0)
    ];
    const wide = S.id == 'B777',
      flat = !S.nose; // measured noses have real windows, see 16-nose.js
    if (flat && !wide) poly(x, mask, '#0b0d11');
    if (flat) poly(o, mask, `rgb(255,${wide ? 90 : 40},40)`);
    const cg = x.createLinearGradient(0, Y(2 * n, top), 0, Y(2 * n, sill));
    cg.addColorStop(0, '#33506b');
    cg.addColorStop(1, '#111b27');
    for (const p of flat ? [
      [P(1.42, 0, 0.018), P(1.86, 0, 0.21), P(2.1, sill + 0.02), P(2.74, top + 0.01), P(2.6, 0, 0.18), P(2.44, 0, 0.018)],
      [P(2.24, sill), P(2.94, sill), P(3.0, top), P(2.82, top)],
      [P(3.04, sill), P(3.5, sill + 0.02), P(3.72, sill + 0.2), P(3.62, top - 0.1), P(3.4, top), P(3.1, top)]
    ] : []) {
      poly(x, p, cg, '#000', wide ? 7 : 4);
      poly(b, p, '#707070');
    }
    if (S.nose) {
      // nose cone: its round joint, the lightning strips on it, and a slightly duller white
      const R = S.nose.radome,
        at = t => R[0] + (R[1] - R[0]) * t,
        ring = [];
      for (let i = 0; i <= 24; i++) ring.push([X(at(i / 24)), Yt(i / 24)]);
      const cone = [...ring, [X(0), Yt(1)], [X(0), Yt(0)]];
      poly(x, cone, l.base); // no stripes on the cone: they would run to a spike at the tip
      poly(x, cone, l.dark ? '#ffffff08' : '#4a40300c');
      poly(o, cone, 'rgba(255,175,0,.5)');
      line(x, l.dark ? '#00000099' : '#28303ab0', 1.7, ring);
      line(b, '#383838', 2.6, ring);
      for (const t of [0.09, 0.36, 0.64, 0.91])
        line(x, l.dark ? '#ffffff30' : '#4a525c70', 1.1, [
          [X(at(t) * 0.3), Yt(t)],
          [X(at(t) * 0.97), Yt(t)]
        ]);
      // frame joint behind the cockpit and the small panel with the pressure ports
      seam([
        [X(3.72), Yt(0)],
        [X(3.72), Yt(1)]
      ]);
      const p = rect(2.35, 2.62, 0.34, 0.34, 0.06);
      poly(x, p, null, lt, 1.6);
      for (const [i, j] of [[-1, 1], [1, 1], [0, -1]]) poly(x, rect(2.35 + i * 0.06, 2.62 + j * 0.05, 0.035, 0.035, 0.017), '#596069');
    }
    // creases: wing root, belly fairing, tail
    o.save();
    o.filter = `blur(${26 * K}px)`;
    const wr = S.wing[0],
      a0 = wr[2] - S.nz,
      a1 = a0 + wr[3];
    line(o, 'rgba(40,150,0,.8)', 46, [
      [X(a0), Y(a0, wr[1] + 0.12)],
      [X(a1), Y(a1, wr[1] + 0.12)]
    ]);
    line(o, 'rgba(70,150,0,.8)', 34, [
      [X(S.belly[0] - S.nz), Y(9, S.belly[3])],
      [X(S.belly[1] - S.nz), Y(20, S.belly[3])]
    ]);
    const fr = S.fin.r;
    line(o, 'rgba(60,150,0,.9)', 50, [
      [X(fr[0] - S.nz - 1), Yt(0)],
      [X(fr[0] + fr[1] - S.nz), Yt(0)]
    ]);
    const tr = S.tp.r;
    line(o, 'rgba(60,150,0,.8)', 34, [
      [X(tr[0] - S.nz), Y(tr[0] - S.nz, S.tp.y0)],
      [X(tr[0] + tr[1] - S.nz), Y(tr[0] + tr[1] - S.nz, S.tp.y0)]
    ]);
    o.restore();
    x.save();
    x.filter = `blur(${12 * K}px)`;
    line(x, '#00000045', 20, [
      [X(a0), Y(a0, wr[1] + 0.1)],
      [X(a1), Y(a1, wr[1] + 0.1)]
    ]);
    line(x, '#00000038', 24, [
      [X(fr[0] - S.nz), Yt(0)],
      [X(fr[0] + fr[1] - S.nz), Yt(0)]
    ]);
    x.restore();
    for (const q of [x, b, o]) q.restore();
  }
  // radome joint, APU
  const ct = (c, d) => {
    const t = new T.CanvasTexture(c);
    t.anisotropy = 12;
    if (!d) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  // fin: port in the left half, starboard mirrored in the right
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
    f.strokeStyle = '#00000050';
    f.lineWidth = 0.005;
    f.beginPath();
    f.moveTo(0.74, 1);
    f.lineTo(0.93, 0);
    f.moveTo(0.45, 0.55);
    f.lineTo(1, 0.55);
    f.moveTo(0.2, 0.85);
    f.lineTo(1, 0.85);
    f.stroke();
    f.restore();
  }
  const orm = ct(co, 1),
    mid = l.dark;
  const fuse = new T.MeshPhysicalMaterial({
    map: ct(cm),
    bumpMap: ct(cb, 1),
    bumpScale: 1.6,
    roughnessMap: orm,
    metalnessMap: orm,
    aoMap: orm,
    roughness: 0.72,
    metalness: 1,
    clearcoat: 1,
    clearcoatRoughness: mid ? 0.035 : 0.055,
    envMapIntensity: 1.15
  });
  const fin = new T.MeshPhysicalMaterial({ map: ct(cf), roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.15 });
  return (texCache[key] = { fuse, fin });
}
const wingTex = (() => {
  const d = (x, W, H, k) => {
    x.fillStyle = k == 1 ? '#808080' : k == 2 ? 'rgb(255,120,0)' : '#c3c9d0';
    x.fillRect(0, 0, W, H);
    const ln = (a, b, c, e, w = 3) => {
      x.strokeStyle = k == 1 ? '#262626' : k == 2 ? 'rgb(190,180,0)' : '#39434f9c';
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(a * W, b * H);
      x.lineTo(c * W, e * H);
      x.stroke();
      if (k < 2) {
        x.save();
        x.lineCap = 'round';
        x.setLineDash([0.1, 13]);
        x.lineWidth = 4;
        x.strokeStyle = k == 1 ? '#d0d0d0' : '#39434f58';
        x.beginPath();
        x.moveTo(a * W + (a == c ? 8 : 0), b * H + (a == c ? 0 : 8));
        x.lineTo(c * W + (a == c ? 8 : 0), e * H + (a == c ? 0 : 8));
        x.stroke();
        x.restore();
      }
    };
    // leading edge at v=.5: bare metal slats
    x.fillStyle = k == 1 ? '#808080' : k == 2 ? 'rgb(255,45,255)' : '#eef1f4';
    x.fillRect(0, H * 0.44, W, H * 0.12);
    for (const s of [-1, 1]) {
      ln(0, 0.5 + s * 0.06, 1, 0.5 + s * 0.06, 4);
      ln(0, 0.5 + s * 0.3, 1, 0.5 + s * 0.3);
      ln(0, 0.5 + s * 0.37, 0.95, 0.5 + s * 0.37, 4);
      for (let i = 1; i < 16; i++) ln(i / 16, 0.5 + s * 0.06, i / 16, 0.5 + s * 0.37, 2);
      for (const u of [0.27, 0.62, 0.78]) ln(u, 0.5 + s * 0.37, u, 0.5 + s * 0.5, 4);
    }
    if (!k) {
      x.fillStyle = '#8f99a455';
      for (let i = 0; i < 5; i++) x.fillRect(W * (0.3 + i * 0.063), H * 0.8 - H * 0.01 + 0, W * 0.058, H * 0.07);
      for (let i = 0; i < 9; i++) {
        x.strokeStyle = '#39434f70';
        x.lineWidth = 2;
        x.beginPath();
        x.ellipse(W * (0.1 + i * 0.09), H * 0.3, 20, 13, 0, 0, 7);
        x.stroke();
      }
      const g = x.createLinearGradient(0, 0, W * 0.09, 0);
      g.addColorStop(0, '#0009');
      g.addColorStop(1, '#0000');
      x.fillStyle = g;
      x.fillRect(0, 0, W * 0.09, H);
    }
    if (k == 2) {
      const g = x.createLinearGradient(0, 0, W * 0.08, 0);
      g.addColorStop(0, 'rgb(70,150,0)');
      g.addColorStop(1, 'rgba(255,120,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, W * 0.08, H);
    }
  };
  return [0, 1, 2].map(k => tex(2048, 1024, (x, w, h) => d(x, w, h, k), { data: k > 0 }));
})();
const wingMat = new T.MeshPhysicalMaterial({
  map: wingTex[0],
  bumpMap: wingTex[1],
  bumpScale: 1.4,
  roughnessMap: wingTex[2],
  metalnessMap: wingTex[2],
  aoMap: wingTex[2],
  roughness: 0.8,
  metalness: 1,
  clearcoat: 0.7,
  clearcoatRoughness: 0.12,
  envMapIntensity: 1.1
});
// lofted aerofoil through sections [x,y,zLE,chord,thickness,twist]
const CX = [1, 0.9, 0.75, 0.55, 0.35, 0.2, 0.1, 0.04, 0.012, 0],
  naca = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4);
function foil(sec, uvf, mirror) {
  const pts = [],
    uv = [],
    idx = [],
    prof = [
      ...CX.map(c => [c, 1]),
      ...CX.slice(0, -1)
        .reverse()
        .map(c => [c, -1])
    ],
    n = prof.length,
    len = [0];
  for (let i = 1; i < sec.length; i++) len.push(len[i - 1] + Math.hypot(sec[i][0] - sec[i - 1][0], sec[i][1] - sec[i - 1][1]));
  sec.forEach((s, i) => {
    const a = sec[Math.max(0, i - 1)],
      b = sec[Math.min(sec.length - 1, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      k = Math.hypot(dx, dy) || 1,
      nx = -dy / k,
      ny = dx / k,
      tw = s[5] || 0;
    prof.forEach(([c, sd]) => {
      let h = naca(c) * s[4] * s[3] * (sd > 0 ? 1.1 : -0.9),
        z = c * s[3];
      if (tw) {
        const q = z * Math.cos(tw) + h * Math.sin(tw);
        h = h * Math.cos(tw) - z * Math.sin(tw);
        z = q;
      }
      const P = [s[0] + nx * h, s[1] + ny * h, s[2] + z];
      pts.push(...P);
      uv.push(...(uvf ? uvf(P, sd, i) : [len[i] / len[len.length - 1], 0.5 + sd * c * 0.5]));
    });
  });
  for (let i = 0; i < sec.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + n;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const cap = (i, f) => {
    const o = pts.length / 3;
    for (let j = 0; j < n; j++) {
      pts.push(...pts.slice((i * n + j) * 3, (i * n + j) * 3 + 3));
      uv.push(0.001, 0.3);
    }
    for (let j = 1; j < n - 1; j++) f ? idx.push(o, o + j, o + j + 1) : idx.push(o, o + j + 1, o + j);
  };
  cap(0, 0);
  cap(sec.length - 1, 1);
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
const secAt = (w, x) => {
  for (let i = 1; i < w.length; i++)
    if (x <= w[i][0]) {
      const t = (x - w[i - 1][0]) / (w[i][0] - w[i - 1][0]);
      return w[i].map((v, k) => lerp(w[i - 1][k], v, t));
    }
  return w[w.length - 1];
};
const boltRing = (p, r, z, n, s, m = metal) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    add(p, Cyl(s, s, s * 0.9, 6), m, Math.cos(a) * r, Math.sin(a) * r, z, 0, 0, a - Math.PI / 2);
  }
};
const tyreG = (r, w) => {
  const p = [
    [r * 0.52, -w * 0.46],
    [r * 0.8, -w * 0.5],
    [r * 0.95, -w * 0.42],
    [r, -w * 0.26]
  ];
  for (const g of [-0.18, -0.06, 0.06, 0.18]) p.push([r, (g - 0.03) * w], [r * 0.978, (g - 0.022) * w], [r * 0.978, (g + 0.022) * w], [r, (g + 0.03) * w]);
  p.push([r, w * 0.26], [r * 0.95, w * 0.42], [r * 0.8, w * 0.5], [r * 0.52, w * 0.46]);
  const g = Lathe(p, 32);
  g.rotateZ(Math.PI / 2);
  return g;
};
const rimG = (r, w, s) => {
  const g = Lathe(
    [
      [r * 0.54, -w * 0.46],
      [r * 0.54, w * 0.4],
      [r * 0.5, w * 0.47],
      [r * 0.46, w * 0.34],
      [r * 0.3, w * 0.22],
      [r * 0.16, w * 0.3],
      [0, w * 0.32]
    ],
    24
  );
  g.rotateZ((-Math.PI / 2) * s);
  return g;
};
function wheel(p, x, z, r, w, out, list, vis) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.userData.keep = 1;
  p.add(g);
  const h = new T.Group();
  g.add(h);
  const t = add(h, tyreG(r, w), tyre);
  t.userData.keep = t.userData.hub = 1;
  Object.assign(h.userData, { t, r, w, g0: t.geometry });
  add(h, rimG(r, w, out), rim);
  add(h, Cyl(r * 0.42, r * 0.42, w * 0.5, 16), darkMetal, -out * w * 0.3, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283;
    add(h, Cyl(0.022, 0.022, 0.03, 6), metal, out * w * 0.3, Math.cos(a) * r * 0.33, Math.sin(a) * r * 0.33, 0, 0, Math.PI / 2);
  }
  bake(h);
  list.push(h);
  return g;
}
function mainGear(S, sd, wheels) {
  const g = new T.Group(),
    k = S.hip / 2.85,
    f = S.fat || 1,
    kf = k * f, // thickness
    x = S.track * sd,
    r = S.tr;
  const at = (a, b, c) => [x - sd * a, b, c]; // a = metres inboard
  const mv = new T.Group();
  g.add(mv);
  mv.userData.keep = 1;
  const y1 = r + 0.42 * k,
    hip = S.hip;
  rod(mv, at(0, r + 0.05, 0), at(0, hip * 0.6, 0), 0.085 * kf, chrome, 16);
  const tk = new T.Group();
  tk.position.set(x, r, 0);
  tk.userData.keep = 1;
  mv.add(tk);
  const L = (S.ax - 1) * S.pitch;
  if (S.ax > 1) {
    add(tk, Box(0.26 * f, 0.3 * f, L + 0.5), strut);
    for (const e of [-1, 1]) add(tk, Cyl(0.17 * f, 0.17 * f, 0.34 * f, 12), strut, 0, 0, (e * L) / 2, 0, 0, Math.PI / 2);
    add(tk, Cyl(0.2 * f, 0.2 * f, 0.42 * f, 14), strut, 0, 0.05, 0, 0, 0, Math.PI / 2);
  } else add(tk, Cyl(0.14, 0.14, 0.34, 14), strut, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < S.ax; i++) {
    const z = i * S.pitch - L / 2;
    add(tk, Cyl(0.075 * kf, 0.075 * kf, S.sp, 12), strut, 0, 0, z, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      add(tk, Cyl(r * 0.36, r * 0.36, 0.16, 16), darkMetal, s * (S.sp / 2 - S.tw * 0.62), 0, z, 0, 0, Math.PI / 2);
      for (let j = 0; j < 5; j++) {
        const a = j * 1.25;
        add(tk, Cyl(0.028, 0.028, 0.1, 6), metal, s * (S.sp / 2 - S.tw * 0.82), Math.cos(a) * r * 0.25, z + Math.sin(a) * r * 0.25, 0, 0, Math.PI / 2);
      }
      wheel(tk, (s * S.sp) / 2, z, r, S.tw, s, wheels);
    }
  }
  bake(tk);
  for (const o of [-0.07, -0.02, 0.03, 0.08]) rod(mv, at(o * k, r + 0.12, 0.12 * kf), at(o * 0.7 * k, r + 0.62 * k, 0.13 * kf), 0.014 * k, hose, 6);
  const tl = []; // torque links fold as the leg compresses
  const lk = new T.Group();
  lk.position.set(x, r + 0.02, -0.1 * k);
  lk.userData.keep = 1;
  mv.add(lk);
  add(lk, Box(0.2 * k, 0.05 * k, 0.34 * k), strut, 0, 0.12 * k, -0.17 * k, 0.55);
  bake(lk);
  bake(mv);
  rod(g, at(0, y1, 0), at(0, hip, 0), 0.125 * kf, strut, 18);
  for (const c of [y1, y1 + (hip - y1) * 0.27, y1 + (hip - y1) * 0.52, y1 + (hip - y1) * 0.8]) add(g, Cyl(0.15 * kf, 0.15 * kf, 0.05 * kf, 18), metal, x, c, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283;
    add(g, Cyl(0.016 * k, 0.016 * k, 0.04, 6), metal, x + Math.cos(a) * 0.155 * kf, y1 + 0.04, Math.sin(a) * 0.155 * kf);
  }
  const y = q => (hip * q) / 2.85;
  beam(g, at(0, y(1.95), -0.05), at(0, y(2.8), -0.75 * k), 0.13 * kf, strut);
  const ss = new T.Group();
  ss.userData.keep = 1;
  // folding side stay runs inboard, with a knee, lock links and spring
  const s0 = at(0.13 * k, y(1.45), 0),
    kn = at(0.86 * k, y(2.2), 0),
    s1 = at(1.25 * k, y(2.72), 0);
  beam(ss, s0, kn, 0.09 * kf, strut, 0.15 * kf);
  beam(ss, kn, s1, 0.09 * kf, strut, 0.15 * kf);
  for (const p of [s0, kn, s1]) add(ss, Cyl(0.085 * kf, 0.085 * kf, 0.2 * kf, 14), metal, ...p, Math.PI / 2);
  rod(ss, kn, at(0.42 * k, y(2.42), 0.02), 0.024 * kf, metal);
  rod(ss, at(0.42 * k, y(2.42), 0.02), at(0.1 * k, y(2.55), 0.02), 0.024 * kf, metal);
  rod(ss, at(0.8 * k, y(2.32), 0.07 * k), at(1.18 * k, y(2.74), 0.07 * k), 0.035 * kf, darkMetal, 10);
  rod(ss, at(0.1 * k, y(2.68), 0.05), at(0.75 * k, y(2.7), 0.05), 0.075 * kf, metal, 14);
  rod(ss, at(0.75 * k, y(2.7), 0.05), at(1.15 * k, y(2.7), 0.05), 0.035 * kf, chrome);
  bake(ss);
  for (const o of [-0.05, 0, 0.05]) rod(g, at(o * k, y1 + 0.1, 0.14 * kf), at(o * k, hip * 0.95, 0.14 * kf), 0.013 * k, hose, 6);
  for (const o of [0.1, -0.1]) rod(g, at(o * k, y1 - 0.02, -0.12 * k), at(o * 0.4 * k, y1 - 0.28 * k, -0.38 * k), 0.03 * kf, strut);
  // leg fairing door, fixed outboard of the leg
  const sh = new T.Shape();
  [
    [0.08, 3.1],
    [-1.07, 2.03],
    [-1.07, 1.69],
    [-0.27, 1.42],
    [-0.27, 1.2],
    [0.19, 1.2]
  ].forEach((q, i) => sh[i ? 'lineTo' : 'moveTo'](-q[0] * k, y(q[1])));
  const dg = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false });
  dg.rotateY(Math.PI / 2);
  add(g, dg, paint(0xc3c9d0), x + sd * 0.25 * k - 0.02, 0, 0);
  for (const q of [1.35, 1.9, 2.5]) rod(g, at(-0.12 * k, y(q), 0.02), at(-0.25 * k, y(q), 0.02), 0.025 * k, metal);
  bake(g);
  g.userData = { mv, tk, keep: 1, ss, ln: stayLinks(S, sd, x, hip, k, y) };
  return [g, ss];
}
function noseGear(S, wheels, li) {
  const g = new T.Group(),
    k = S.nhip / 2,
    kf = k * (S.fat || 1),
    r = S.nr,
    z = S.nzG;
  const mv = new T.Group();
  mv.userData.keep = 1;
  g.add(mv);
  rod(mv, [0, r, z], [0, S.nhip * 0.55, z + 0.05], 0.06 * kf, chrome, 14);
  add(mv, Cyl(0.05 * kf, 0.05 * kf, S.nsp, 12), strut, 0, r, z, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    const w = wheel(mv, (s * S.nsp) / 2, z, r, S.nsp * 0.45, s, wheels);
    w.position.y = r;
  }
  bake(mv);
  rod(g, [0, r + 0.42 * k, z], [0, S.nhip, z + 0.1], 0.1 * kf, strut, 16);
  for (const q of [0.45, 0.65, 0.85]) add(g, Cyl(0.13 * kf, 0.13 * kf, 0.05, 16), metal, 0, S.nhip * q, z + 0.05);
  rod(g, [0, S.nhip * 0.62, z], [0, S.nhip * 0.95, z - 0.62 * k], 0.05 * kf, strut);
  for (const s of [-1, 1]) rod(g, [s * 0.12 * k, S.nhip * 0.6, z], [s * 0.22 * k, S.nhip * 0.97, z - 0.5 * k], 0.03 * kf, strut);
  add(g, Cyl(0.06 * kf, 0.06 * kf, 0.6 * k, 12), metal, 0, S.nhip * 0.5, z, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    beam(g, [0, S.nhip * 0.45, z + 0.1 * k], [0, S.nhip * 0.34, z + 0.3 * k], 0.05 * kf, strut, 0.12 * kf);
    beam(g, [0, S.nhip * 0.34, z + 0.3 * k], [0, r + 0.05, z + 0.08 * k], 0.05 * kf, strut, 0.12 * kf);
  }
  for (const [a, b, c] of [
    [-0.13, 0.66, 0.085],
    [0.13, 0.66, 0.085],
    [-0.2, 0.56, 0.06],
    [0.2, 0.56, 0.06]
  ]) {
    add(g, Cyl(c * k, c * k * 0.8, 0.08, 16), strut, a * k, S.nhip * b, z - 0.13 * k, Math.PI / 2);
    add(g, Cyl(c * k * 0.85, c * k * 0.85, 0.02, 16), G(0xfff3d6), a * k, S.nhip * b, z - 0.18 * k, Math.PI / 2);
  }
  const lab = tex(128, 64, x => {
    x.fillStyle = LIV[li].base;
    x.fillRect(0, 0, 128, 64);
    x.fillStyle = LIV[li].dark ? '#eef2f4' : '#223';
    x.font = 'bold 46px Arial';
    x.textAlign = 'center';
    x.fillText(LIV[li].reg.slice(3), 64, 49);
  });
  add(g, Box(0.57 * k, 0.34 * k, 0.03), new T.MeshStandardMaterial({ map: lab, roughness: 0.4 }), 0, S.nhip * 0.86, z + 0.2 * k);
  bake(g);
  g.userData = { mv, keep: 1 };
  return g;
}
function engine(S, sd, li, fans, revs) {
  const l = LIV[li],
    e = S.eng,
    g = new T.Group(),
    q = new T.Group();
  q.position.set(e.x * sd, e.y, e.z);
  g.add(q);
  q.userData.keep = 1;
  const R = e.r,
    Ln = e.l,
    rx = p => {
      p.rotateX(Math.PI / 2);
      return p;
    },
    col = (sd > 0 && l.eng2) || l.eng;
  const cm = paint(col),
    rm = paint(l.ring);
  const la = (pts, m, n = 40, uv = [6, 1.5]) => {
    const o = Lathe(pts, n),
      u = o.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * uv[0], u.getY(i) * uv[1]);
    return add(q, rx(o), m);
  };
  la(
    [
      [R * 0.86, 0.1],
      [R * 0.9, -0.02],
      [R * 0.955, 0.06],
      [R * 0.985, 0.22]
    ],
    lipM
  );
  la(
    [
      [R * 0.8, Ln * 0.3],
      [R * 0.8, Ln * 0.16],
      [R * 0.83, 0.3],
      [R * 0.86, 0.1]
    ],
    M(0x9aa3ad, { metalness: 0.6, roughness: 0.4 })
  );
  la(
    [
      [R * 0.985, 0.22],
      [R * 1.02, Ln * 0.18],
      [R * 1.02, Ln * 0.42],
      [R * 0.985, Ln * 0.56]
    ],
    cm,
    40,
    [6, 2]
  );
  const rv = new T.Group();
  rv.userData.keep = 1;
  q.add(rv);
  const o = Lathe(
    [
      [R * 0.985, Ln * 0.56],
      [R * 0.93, Ln * 0.76],
      [R * 0.83, Ln * 0.95],
      [R * 0.8, Ln * 0.95],
      [R * 0.86, Ln * 0.76],
      [R * 0.9, Ln * 0.57]
    ],
    40
  );
  add(rv, rx(o), cm);
  const o2 = Lathe(
    [
      [R * 0.938, Ln * 0.745],
      [R * 0.915, Ln * 0.8]
    ].map(a => [a[0] + 0.012, a[1]]),
    40
  );
  add(rv, rx(o2), rm);
  boltRing(rv, R * 0.99, Ln * 0.585, 28, 0.022);
  bake(rv);
  revs.push([rv, Ln * 0.13]);
  la(
    [
      [R * 0.93, Ln * 0.5],
      [R * 0.9, Ln * 0.72]
    ],
    dark,
    40
  );
  la(
    [
      [R * 0.6, Ln * 0.6],
      [R * 0.56, Ln * 0.98],
      [R * 0.43, Ln * 1.17],
      [R * 0.41, Ln * 1.17],
      [R * 0.4, Ln * 0.95]
    ],
    metal,
    32
  );
  la(
    [
      [R * 0.34, Ln * 0.95],
      [R * 0.3, Ln * 1.12],
      [R * 0.12, Ln * 1.32],
      [0, Ln * 1.36]
    ],
    darkMetal,
    24
  );
  add(q, Cyl(R * 0.8, R * 0.8, 0.05, 32), dark, 0, 0, Ln * 0.3, Math.PI / 2);
  add(q, Cyl(R * 0.84, R * 0.84, 0.04, 32), dark, 0, 0, Ln * 0.75, Math.PI / 2);
  boltRing(q, R * 0.992, 0.24, 36, 0.018);
  boltRing(q, R * 1.024, Ln * 0.43, 32, 0.02);
  boltRing(q, R * 1.02, Ln * 0.2, 32, 0.016);
  for (const s of [-1, 1]) {
    add(q, Box(0.05, 0.06, Ln * 0.32), metal, s * 0.12, -R * 1.015, Ln * 0.35);
    const st = add(q, Box(0.05, R * 0.22, Ln * 0.17), cm, s * R * 0.8, R * 0.72, Ln * 0.2);
    st.rotation.z = -s * 0.85;
  }
  const fan = new T.Group();
  fan.position.z = Ln * 0.2;
  q.add(fan);
  fan.userData.keep = 1;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 6.283,
      b = add(fan, Box(R * 0.2, R * 0.6, 0.03), M(0x50575f, { metalness: 0.8, roughness: 0.3 }), -Math.sin(a) * R * 0.5, Math.cos(a) * R * 0.5, 0);
    b.rotation.set(0, 0.7, a, 'ZYX');
  }
  add(fan, Cyl(0, R * 0.24, R * 0.42, 24), M(0x23272c, { metalness: 0.4, roughness: 0.35 }), 0, 0, -R * 0.18, -Math.PI / 2);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.42,
      rr = R * (0.03 + i * 0.022);
    add(fan, Ball(R * 0.022, 6), M(0xf3f3f3), Math.cos(a) * rr, Math.sin(a) * rr, -R * 0.39 + rr * 0.88 + 0.0 * i);
  }
  bake(fan);
  fans.push(fan);
  bake(q);
  return g;
}
const PARTS = ['mid', 'fwd', 'aft', 'wingL', 'wingR', 'tipL', 'tipR', 'engL', 'engR', 'fin', 'tailL', 'tailR', 'gearL', 'gearR', 'gearN'];
const PARENT = {
  fwd: 'mid',
  aft: 'mid',
  wingL: 'mid',
  wingR: 'mid',
  tipL: 'wingL',
  tipR: 'wingR',
  engL: 'wingL',
  engR: 'wingR',
  fin: 'aft',
  tailL: 'aft',
  tailR: 'aft',
  gearL: 'wingL',
  gearR: 'wingR',
  gearN: 'fwd'
};
const STR = {
  fwd: 3,
  aft: 2.4,
  wingL: 3.8,
  wingR: 3.8,
  tipL: 1.4,
  tipR: 1.4,
  engL: 1,
  engR: 1,
  fin: 1.5,
  tailL: 1.1,
  tailR: 1.1,
  gearL: 1,
  gearR: 1,
  gearN: 0.8
};
