// ---------- cockpit ----------
// ---------- flight decks. Every panel is drawn in millimetres at up to 4K, with its own bump and back-lighting maps, and every control on it is a solid part ----------
const cvT = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return [c.getContext('2d'), t];
};
const mono = (x, s, b) => (x.font = (b ? '700 ' : '500 ') + s + 'px "SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace'),
  sans = (x, s, b = 600) => (x.font = b + ' ' + s + 'px "Helvetica Neue",Arial,"Liberation Sans",sans-serif');
const noiseTex = (n, f, rep) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d'),
    im = x.createImageData(n, n),
    r = rng(7);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const v = f(i, j, r),
        o = (j * n + i) * 4;
      im.data[o] = im.data[o + 1] = im.data[o + 2] = v;
      im.data[o + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  t.repeat.set(rep, rep);
  return t;
};
const wrapN = (i, j, k, n) => {
  const a = (i * k) / n,
    b = (j * k) / n,
    u = i / n,
    v = j / n;
  return lerp(lerp(noiseN(a, b), noiseN(a + k, b), 1 - u), lerp(noiseN(a, b + k), noiseN(a + k, b + k), 1 - u), 1 - v);
};
const grainT = noiseTex(256, (i, j, r) => 120 + r() * 70 + wrapN(i, j, 64, 256) * 60, 14),
  hideT = noiseTex(
    512,
    (i, j) => {
      const a = Math.abs(wrapN(i, j, 26, 512) - 0.5) * 2,
        b = Math.abs(wrapN(j, i, 40, 512) - 0.5) * 2;
      return 90 + 150 * Math.min(1, Math.pow(Math.min(a, b) * 3.2, 0.5));
    },
    5
  ),
  woolT = noiseTex(256, (i, j, r) => 70 + r() * 110 + wrapN(i, j, 40, 256) * 70, 7);
const PLm = {},
  PL = (c, r = 0.6, t = 'g', o = {}) =>
    PLm[c + '_' + r + t + JSON.stringify(o)] ||
    (PLm[c + '_' + r + t + JSON.stringify(o)] = new T.MeshStandardMaterial({
      color: c,
      roughness: r,
      bumpMap: t == 'g' ? grainT : t == 'h' ? hideT : woolT,
      bumpScale: t == 'g' ? 0.5 : t == 'h' ? 1.3 : 5,
      ...o
    }));
// smooth the shading over gentle edges, keep hard ones crisp
function crease(g, lim = 0.62) {
  const p = g.attributes.position;
  if (g.index) return g;
  g.computeVertexNormals();
  const n = g.attributes.normal,
    m = new Map(),
    k = i => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4),
    N = n.array.slice();
  for (let i = 0; i < p.count; i++) {
    const q = k(i);
    (m.get(q) || m.set(q, []).get(q)).push(i);
  }
  for (const l of m.values())
    for (const i of l) {
      let x = 0,
        y = 0,
        z = 0;
      for (const j of l) {
        const d = N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2];
        if (d > lim) {
          x += N[j * 3];
          y += N[j * 3 + 1];
          z += N[j * 3 + 2];
        }
      }
      const q = Math.hypot(x, y, z) || 1;
      n.setXYZ(i, x / q, y / q, z / q);
    }
  return g;
}
// rounded slab, face up in its own plane, front face at z=0
const slab = (w, h, d, r = 0.02, b = 0.006, hole) => {
  const s = new T.Shape(),
    rr = (p, w, h, r) => {
      const x = -w / 2,
        y = -h / 2;
      p.moveTo(x + r, y);
      p.lineTo(x + w - r, y);
      p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
      p.lineTo(x + w, y + h - r);
      p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      p.lineTo(x + r, y + h);
      p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      p.lineTo(x, y + r);
      p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    };
  rr(s, w - b * 2, h - b * 2, Math.max(0.001, r - b));
  if (hole) {
    const q = new T.Path();
    rr(q, hole[0], hole[1], hole[2] || 0.01);
    s.holes.push(q);
  }
  const g = new T.ExtrudeGeometry(s, {
    depth: Math.max(0.001, d - b * 2),
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: d > 0.03 ? 6 : 3,
    curveSegments: d > 0.03 ? 12 : 6
  });
  g.translate(0, 0, -d + b);
  return crease(g);
};
const RS = (p, w, h, e, m, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.02, b) =>
    add(p, slab(w, h, e, r, b || Math.min(0.008, e * 0.3, r * 0.9)), m, x, y, z, rx, ry, rz),
  BX = (p, w, h, e, m, x, y, z, rx, ry, rz) => add(p, Box(w, h, e), m, x, y, z, rx, ry, rz);
const kM = {
  blk: M(0x121417, { roughness: 0.5 }),
  rub: M(0x0a0b0d, { roughness: 0.92 }),
  kn: M(0x1a1d21, { roughness: 0.42 }),
  kg: M(0x8f979e, { roughness: 0.38, metalness: 0.35 }),
  al: M(0xc4cad0, { roughness: 0.28, metalness: 0.85 }),
  wht: M(0xe9ecee, { roughness: 0.45 }),
  red: M(0xb3170f, { roughness: 0.36 }),
  yel: M(0xd9a514, { roughness: 0.4 }),
  grey: M(0x5a6168, { roughness: 0.5 })
};
const kG = {
  knob: r =>
    memo('kn' + r, () => {
      const h = r * 1.25,
        p = [
          [0, h],
          [r * 0.72, h],
          [r * 0.8, h * 0.94],
          [r * 0.86, h * 0.25],
          [r * 1.18, h * 0.2],
          [r * 1.22, 0]
        ],
        g = Lathe(p, 28),
        a = g.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const y = a.getY(i);
        if (y > h * 0.3 && y < h * 0.95) {
          const an = Math.atan2(a.getZ(i), a.getX(i)),
            k = 1 - 0.07 * (Math.round((an / 6.2832) * 28) % 2 ? 1 : 0);
          a.setX(i, a.getX(i) * k);
          a.setZ(i, a.getZ(i) * k);
        }
      }
      g.computeVertexNormals();
      g.rotateX(Math.PI / 2);
      return g;
    }),
  bar: r =>
    memo('kb' + r, () => {
      const g = slab(r * 0.62, r * 2.1, r * 1.2, r * 0.26, r * 0.12);
      g.translate(0, 0, r * 1.2);
      return g;
    }),
  skirt: r =>
    memo('ks' + r, () => {
      const g = Lathe(
        [
          [0, r * 0.32],
          [r * 1.05, r * 0.3],
          [r * 1.2, 0]
        ],
        28
      );
      g.rotateX(Math.PI / 2);
      return g;
    }),
  nut: memo('knu', () => {
    const g = Cyl(0.0042, 0.0046, 0.004, 6);
    g.rotateX(Math.PI / 2);
    return g;
  }),
  bat: memo('kba', () => {
    const g = Lathe(
      [
        [0, 0.017],
        [0.0026, 0.0165],
        [0.0031, 0.014],
        [0.0019, 0.002],
        [0.0019, 0]
      ],
      12
    );
    g.rotateX(Math.PI / 2);
    return g;
  })
};
// a panel: W by H millimetres. x is the paint, e the back-lighting, b the relief
function Pnl(par, W, H, pos, rot, col, o = {}) {
  const k = (qual == 'low' ? 0.5 : 1) * (o.ppm || 4),
    cl = Math.min(1, 4096 / (Math.max(W, H) * k)),
    pm_ = k * cl,
    mk = f => {
      const c = document.createElement('canvas');
      c.width = Math.round(W * pm_ * f);
      c.height = Math.round(H * pm_ * f);
      const x = c.getContext('2d');
      x.scale(pm_ * f, pm_ * f);
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      return [c, x];
    };
  const [c, x] = mk(1),
    [ce, e] = mk(0.75),
    [cb, b] = mk(0.5);
  const base = '#' + new T.Color(col).getHexString();
  x.fillStyle = base;
  x.fillRect(0, 0, W, H);
  e.fillStyle = '#000';
  e.fillRect(0, 0, W, H);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);
  {
    const r = rng(W | 0);
    for (let i = 0; i < (W * H) / 160; i++) {
      x.fillStyle = r() < 0.5 ? '#0000000b' : '#ffffff0b';
      x.fillRect(r() * W, r() * H, 0.4 + r() * 1.4, 0.4 + r());
    }
  }
  const ct = (q, d) => {
      const t = new T.CanvasTexture(q);
      if (!d) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 16;
      return t;
    },
    m = new T.MeshStandardMaterial({
      map: ct(c),
      emissiveMap: ct(ce),
      emissive: 0xffffff,
      emissiveIntensity: 0.3,
      bumpMap: ct(cb, 1),
      bumpScale: 1.4,
      roughness: o.rough || 0.56
    });
  const G = new T.Group();
  G.position.set(...pos);
  G.rotation.set(...(rot || [0, 0, 0]));
  par.add(G);
  add(G, new T.PlaneGeometry(W / 1e3, H / 1e3), m, 0, 0, 0.0006);
  if (!o.bare) RS(G, W / 1e3 + 0.012, H / 1e3 + 0.012, 0.03, PL(col, 0.6), 0, 0, 0, 0, 0, 0, 0.012);
  const L = (a, q) => [(a - W / 2) / 1e3, (H / 2 - q) / 1e3],
    F = { p: [], n: [], u: [], i: [] },
    sc = (r, g) => {};
  const A = {
    G,
    W,
    H,
    x,
    e,
    b,
    m,
    L,
    t(s, a, q, z = 3, cl = '#e6ebee', al = 'center', w = 600, gl = 0.8) {
      for (const [k, f] of [
        [x, 1],
        [e, gl]
      ]) {
        if (!f) continue;
        k.globalAlpha = k === e ? f : 1;
        k.fillStyle = cl;
        k.textAlign = al;
        sans(k, z, w);
        k.fillText(s, a, q);
        k.globalAlpha = 1;
      }
    },
    sec(a, q, w, h, title, cl) {
      x.save();
      x.shadowColor = '#000a';
      x.shadowBlur = 3 * pm_;
      x.shadowOffsetY = 1 * pm_;
      x.fillStyle = cl || '#' + new T.Color(col).multiplyScalar(1.13).getHexString();
      x.beginPath();
      x.roundRect(a + 0.8, q + 0.8, w - 1.6, h - 1.6, 2.2);
      x.fill();
      x.restore();
      x.strokeStyle = '#ffffff1c';
      x.lineWidth = 0.35;
      x.beginPath();
      x.roundRect(a + 1.1, q + 1.1, w - 2.2, h - 2.2, 2);
      x.stroke();
      b.fillStyle = '#a8a8a8';
      b.beginPath();
      b.roundRect(a + 0.9, q + 0.9, w - 1.8, h - 1.8, 2);
      b.fill();
      for (const [i, j] of [
        [a + 4, q + 4],
        [a + w - 4, q + 4],
        [a + 4, q + h - 4],
        [a + w - 4, q + h - 4]
      ])
        A.screw(i, j);
      if (title) A.t(title, a + w / 2, q + 5, 3.7, '#f2f5f7', 'center', 700);
    },
    screw(a, q, r = 1.9) {
      const g = x.createRadialGradient(a - 0.5, q - 0.6, 0.1, a, q, r);
      g.addColorStop(0, '#e8edf0');
      g.addColorStop(1, '#59616a');
      x.fillStyle = '#0007';
      x.beginPath();
      x.arc(a, q + 0.25, r + 0.35, 0, 7);
      x.fill();
      x.fillStyle = g;
      x.beginPath();
      x.arc(a, q, r, 0, 7);
      x.fill();
      x.strokeStyle = '#1c2126';
      x.lineWidth = 0.55;
      x.beginPath();
      const t = (a * 7 + q * 3) % 3;
      x.moveTo(a - Math.cos(t) * r * 0.8, q - Math.sin(t) * r * 0.8);
      x.lineTo(a + Math.cos(t) * r * 0.8, q + Math.sin(t) * r * 0.8);
      x.stroke();
      b.fillStyle = '#e0e0e0';
      b.beginPath();
      b.arc(a, q, r, 0, 7);
      b.fill();
    },
    rr(a, q, w, h, f, r = 1.5, bm) {
      x.fillStyle = f;
      x.beginPath();
      x.roundRect(a, q, w, h, r);
      x.fill();
      if (bm) {
        b.fillStyle = bm;
        b.beginPath();
        b.roundRect(a, q, w, h, r);
        b.fill();
      }
    },
    line(p, cl = '#dfe5e8', w = 0.7) {
      for (const k of [x, e]) {
        k.globalAlpha = k === e ? 0.5 : 1;
        k.strokeStyle = cl;
        k.lineWidth = w;
        k.beginPath();
        p.forEach((v, i) => k[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
        k.stroke();
        k.globalAlpha = 1;
      }
    },
    // a raised key whose face shows whatever is painted under it
    key(a, q, w, h, d = 4, m2) {
      const [X, Y] = L(a, q),
        W2 = w / 2e3,
        H2 = h / 2e3,
        z = d / 1e3,
        o = F.p.length / 3;
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ]) {
        F.p.push(X + i * W2 * 0.95, Y + j * H2 * 0.95, z);
        F.n.push(0, 0, 1);
        F.u.push((a + (i * w) / 2) / W, 1 - (q - (j * h) / 2) / H);
      }
      F.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      const g = memo('fr', () => {
        const g = new T.CylinderGeometry(0.672, 0.7071, 1, 4, 1, true);
        g.rotateY(Math.PI / 4);
        g.rotateX(Math.PI / 2);
        return g.toNonIndexed();
      });
      if (!g.nk) {
        g.computeVertexNormals();
        g.nk = 1;
      }
      const s = add(G, g, m2 || kM.blk, X, Y, z / 2);
      s.scale.set(w / 1e3, h / 1e3, z);
    },
    // annunciator push button: name above, small captions on the face
    kor(a, q, lab, cap = '', on = '', s = 14, sub) {
      x.fillStyle = '#0c0e10';
      x.beginPath();
      x.roundRect(a - s / 2 - 0.9, q - s / 2 - 0.9, s + 1.8, s + 1.8, 1);
      x.fill();
      x.fillStyle = '#22272b';
      x.fillRect(a - s / 2, q - s / 2, s, s);
      x.strokeStyle = '#464d53';
      x.lineWidth = 0.3;
      x.strokeRect(a - s / 2 + 0.6, q - s / 2 + 0.6, s - 1.2, s - 1.2);
      x.fillStyle = '#3a4147';
      x.fillRect(a - s / 2 + 1.2, q - 0.15, s - 2.4, 0.3);
      const cs = { g: '#46f08a', b: '#58c4ff', a: '#ffae2b', w: '#f4f8fa', r: '#ff4a38' };
      if (cap) {
        const l = cs[on];
        if (l) {
          A.t(cap, a, q + s * 0.22, s * 0.25, l, 'center', 800, 1);
          x.fillStyle = l;
          e.fillStyle = l;
        } else A.t(cap, a, q + s * 0.22, s * 0.23, '#8b969e', 'center', 700, 0.1);
      }
      A.t(sub || 'FAULT', a, q - s * 0.2, s * 0.2, '#4d4635', 'center', 700, 0);
      if (lab) A.t(lab, a, q - s / 2 - 3.4 - (s > 16 ? 0.8 : 0), s > 16 ? 3.9 : 3);
      A.key(a, q, s, s, 3.6);
    },
    knob(a, q, r = 8, ang = 0, st = 'bar', m2) {
      const [X, Y] = L(a, q);
      x.fillStyle = '#0005';
      x.beginPath();
      x.arc(a, q + 0.8, r * 1.35, 0, 7);
      x.fill();
      const g = new T.Group();
      g.position.set(X, Y, 0);
      g.rotation.z = ang;
      G.add(g);
      const R = r / 1e3;
      if (st == 'bar') {
        add(g, kG.skirt(R), kM.kn);
        add(g, kG.bar(R), m2 || kM.kn, 0, 0, R * 0.25);
        BX(g, R * 0.12, R * 1.1, 0.0006, kM.wht, 0, R * 0.45, R * 1.46);
      } else {
        add(g, kG.knob(R), m2 || kM.kg);
        BX(g, R * 0.1, R * 0.5, 0.0006, kM.wht, 0, R * 0.42, R * 1.256);
      }
      return g;
    },
    tog(a, q, up = 1, s = 1, m2) {
      const [X, Y] = L(a, q);
      x.fillStyle = '#0006';
      x.beginPath();
      x.arc(a, q + 0.4, 5.4 * s, 0, 7);
      x.fill();
      add(G, kG.nut, kM.al, X, Y, 0.002).scale.setScalar(s);
      const t = add(G, kG.bat, m2 || kM.al, X, Y, 0.003, up > 0 ? -0.42 : up < 0 ? 0.42 : 0);
      t.scale.setScalar(s);
      return t;
    },
    guard(a, q, w, h, m2) {
      const [X, Y] = L(a, q);
      RS(G, w / 1e3, h / 1e3, 0.011, m2 || kM.red, X, Y, 0.014, 0.12, 0, 0, 0.003, 0.0015);
    },
    // cathode ray or liquid crystal display with bezel, corner screws and a glass face
    scr(a, q, w, h, t, o2 = {}) {
      const [X, Y] = L(a, q),
        g = new T.Group(),
        bz = (o2.bz || 12) / 1e3,
        W1 = w / 1e3,
        H1 = h / 1e3;
      g.position.set(X, Y, 0);
      G.add(g);
      x.fillStyle = '#0008';
      x.beginPath();
      x.roundRect(a - w / 2 - (o2.bz || 12) - 1.5, q - h / 2 - (o2.bz || 12) - 1, w + (o2.bz || 12) * 2 + 3, h + (o2.bz || 12) * 2 + 4, 4);
      x.fill();
      add(g, slab(W1 + bz * 2, H1 + bz * 2, 0.014, 0.008, 0.0025, [W1 + 0.003, H1 + 0.003, 0.007]), o2.m || kM.grey, 0, 0, 0.012);
      BX(g, W1 + 0.01, H1 + 0.01, 0.002, kM.rub, 0, 0, 0.0012);
      const mm = new T.MeshBasicMaterial({ map: t });
      const s = add(g, new T.PlaneGeometry(W1, H1), mm, 0, 0, 0.0035);
      s.castShadow = s.receiveShadow = false;
      s.userData.keep = 1;
      const gl = add(g, new T.PlaneGeometry(W1 + 0.002, H1 + 0.002), glassF, 0, 0, 0.0068);
      gl.castShadow = gl.receiveShadow = false;
      gl.userData.keep = 1;
      gl.renderOrder = 5;
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          add(
            g,
            memo('sw', () => {
              const g = Cyl(0.0024, 0.0024, 0.0012, 10);
              g.rotateX(Math.PI / 2);
              return g;
            }),
            kM.al,
            i * (W1 / 2 + bz * 0.5),
            j * (H1 / 2 + bz * 0.5),
            0.0123
          );
      for (const i of o2.keys ? [-1, 1] : [])
        for (let j = 0; j < o2.keys; j++)
          BX(g, 0.006, 0.0045, 0.004, kM.kn, i * (W1 / 2 + bz * 0.55), ((j - (o2.keys - 1) / 2) * -H1) / (o2.keys + 0.6), 0.0135);
      (A.scrs = A.scrs || []).push(mm);
      return g;
    },
    done() {
      if (F.p.length) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(F.p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(F.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(F.u, 2));
        g.setIndex(F.i);
        const o = add(G, g, m);
      }
      return A;
    }
  };
  return A;
}
const glassF = new T.MeshPhysicalMaterial({
  color: 0x0a0d10,
  transparent: true,
  opacity: 0.09,
  roughness: 0.05,
  metalness: 0,
  envMapIntensity: 1.6,
  depthWrite: false,
  specularIntensity: 1
});
// shell pieces: a smooth patch between four corners and a wall with a rounded window opening
const dblM = {},
  dbl = m => dblM[m.uuid] || (dblM[m.uuid] = Object.assign(m.clone(), { side: T.DoubleSide, userData: {} }));
function dkPatch(d, A, B, Q, D, bulge, m, n = 8) {
  const g = new T.PlaneGeometry(1, 1, n, n),
    p = g.attributes.position,
    a = new V3(...A),
    b = new V3(...B),
    c = new V3(...Q),
    e = new V3(...D),
    v = new V3(),
    w = new V3();
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5,
      t = p.getY(i) + 0.5;
    v.lerpVectors(a, b, s);
    w.lerpVectors(e, c, s);
    v.lerp(w, t);
    v.y += bulge * Math.sin(t * Math.PI);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return add(d, g, dbl(m));
}
function dkWin(d, bl, br, tr, tl, mx, m0, m1, mA, mB, rad = 0.05) {
  const a = new V3(...bl),
    b = new V3(...br),
    c = new V3(...tr),
    e = new V3(...tl),
    W = a.distanceTo(b),
    H = (a.distanceTo(e) + b.distanceTo(c)) / 2,
    nn = b.clone().sub(a).cross(e.clone().sub(a)).normalize(),
    rr = (p, x0, x1, y0, y1, r) => {
      p.moveTo(x0 + r, y0);
      p.lineTo(x1 - r, y0);
      p.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0);
      p.lineTo(x1, y1 - r);
      p.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
      p.lineTo(x0 + r, y1);
      p.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI);
      p.lineTo(x0, y0 + r);
      p.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
    };
  const mk = (X0, X1, Y0, Y1, r, out, dep, mat, off, bv) => {
    const s = new T.Shape();
    if (out) rr(s, X0 - out, X1 + out, Y0 - out, Y1 + out, r + out * 0.8);
    else {
      s.moveTo(0, 0);
      s.lineTo(W, 0);
      s.lineTo(W, H);
      s.lineTo(0, H);
    }
    const q = new T.Path();
    rr(q, X0, X1, Y0, Y1, r);
    s.holes.push(q);
    const g = new T.ExtrudeGeometry(s, { depth: dep, bevelEnabled: !!bv, bevelSize: bv || 0, bevelThickness: bv || 0, bevelSegments: 3, curveSegments: 10 }),
      p = g.attributes.position,
      v = new V3(),
      w = new V3();
    for (let i = 0; i < p.count; i++) {
      const S0 = p.getX(i) / W,
        T0 = p.getY(i) / H,
        z = p.getZ(i);
      v.copy(a).lerp(b, S0);
      w.copy(e).lerp(c, S0);
      v.lerp(w, T0).addScaledVector(nn, z + off);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return add(d, g, mat);
  };
  const x0 = mx[0],
    x1 = W - mx[1],
    y0 = m0,
    y1 = H - m1;
  mk(x0, x1, y0, y1, rad, 0, 0.03, mA, -0.03);
  mk(x0, x1, y0, y1, rad, 0.02, 0.008, mB, 0.004, 0.004);
  mk(x0 + 0.008, x1 - 0.008, y0 + 0.008, y1 - 0.008, rad * 0.85, 0.012, 0.035, kM.rub, -0.026);
  const g = add(d, new T.PlaneGeometry(1, 1), glassW, 0, 0, 0),
    p = g.geometry.attributes.position,
    v = new V3(),
    w = new V3();
  for (let i = 0; i < 4; i++) {
    const S0 = (p.getX(i) > 0 ? x1 : x0) / W,
      T0 = (p.getY(i) > 0 ? y1 : y0) / H;
    v.copy(a).lerp(b, S0);
    w.copy(e).lerp(c, S0);
    v.lerp(w, T0).addScaledVector(nn, -0.02);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.geometry.computeVertexNormals();
  g.castShadow = g.receiveShadow = false;
  g.userData.keep = 1;
  g.renderOrder = 4;
}
const glassW = new T.MeshPhysicalMaterial({
  color: 0x8fb0b8,
  transparent: true,
  opacity: 0.035,
  roughness: 0.04,
  envMapIntensity: 0.8,
  side: T.DoubleSide,
  depthWrite: false
});
function deckScene() {
  const S = new T.Scene(),
    d = new T.Group();
  S.add(d);
  const l = new T.DirectionalLight(0xfff1de, 2.6),
    hm = new T.HemisphereLight(0xe9f0f6, 0x5d5a55, 1),
    dome = new T.PointLight(0xffe9cc, 0.6, 3.4, 1.5),
    fl = new T.PointLight(0xfff0dc, 0.25, 1.6, 1.6);
  l.position.set(-1.7, 2.1, -3.0);
  l.target.position.set(0.1, -0.6, -0.2);
  l.castShadow = true;
  const ms = qual == 'high' ? 4096 : 2048;
  l.shadow.mapSize.set(ms, ms);
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.004;
  l.shadow.radius = 4;
  Object.assign(l.shadow.camera, { left: -1.9, right: 1.9, top: 1.6, bottom: -1.7, near: 0.5, far: 7 });
  dome.position.set(0, 0.5, 0.75);
  fl.position.set(0, -0.27, -0.45);
  S.add(l, l.target, hm, dome, fl);
  S.userData = { l, hm, dome, fl, fresh: 1, scr: [], pn: [], hit: [] };
  return [S, d];
}
// ---- pilot seats: moulded shell, leather and sheepskin, harness, armrests on their rails
function pilotSeat(d, s, x, c1, c2, wool, o = {}) {
  const st = new T.Group();
  st.position.set(x, -0.71, 0.15);
  st.scale.setScalar(0.95);
  d.add(st);
  const lt = PL(c1, 0.72, 'h'),
    sh = PL(c2, 0.42),
    wl = PL(wool, 1, 'w'),
    bl = M(0x15181c, { roughness: 0.9 });
  RS(st, 0.46, 0.46, 0.1, lt, 0, 0, 0, -Math.PI / 2 + 0.06, 0, 0, 0.07, 0.03);
  RS(st, 0.38, 0.4, 0.035, wl, 0, 0.022, 0.0, -Math.PI / 2 + 0.06, 0, 0, 0.06, 0.014);
  for (const e of [-1, 1]) RS(st, 0.09, 0.42, 0.07, lt, e * 0.205, 0.025, 0, -Math.PI / 2 + 0.06, 0, 0, 0.035, 0.02);
  const b0 = new T.Group(),
    bk = new T.Group();
  b0.position.set(0, 0.03, 0.22);
  b0.rotation.x = 0.16;
  st.add(b0);
  b0.add(bk);
  bk.rotation.y = Math.PI;
  RS(bk, 0.46, 0.62, 0.05, sh, 0, 0.27, 0.02, 0, 0, 0, 0.12, 0.022);
  RS(bk, 0.42, 0.56, 0.07, lt, 0, 0.28, 0.075, Math.PI * 0, 0, 0, 0.09, 0.03);
  RS(bk, 0.31, 0.5, 0.03, wl, 0, 0.28, 0.092, 0, 0, 0, 0.07, 0.012);
  for (const e of [-1, 1]) RS(bk, 0.08, 0.44, 0.055, lt, e * 0.18, 0.24, 0.1, 0, e * -0.35, 0, 0.035, 0.02);
  // the back of the shell, seen from behind
  RS(bk, 0.36, 0.4, 0.012, PL(c1, 0.8, 'h'), 0, 0.24, -0.032, 0, Math.PI, 0, 0.06, 0.005);
  for (const y of [0.1, 0.38]) for (const e of [-1, 1]) add(bk, Cyl(0.007, 0.007, 0.006, 12), kM.al, e * 0.19, y, -0.036, Math.PI / 2);
  BX(bk, 0.16, 0.02, 0.01, kM.blk, 0, 0.5, -0.036);
  RS(bk, 0.24, 0.12, 0.014, sh, 0, 0.06, -0.036, 0, Math.PI, 0, 0.02, 0.005);
  for (const e of [-1, 1]) rod(bk, [e * 0.07, 0.54, 0.03], [e * 0.07, 0.66, 0.03], 0.008, kM.al, 12);
  RS(bk, 0.25, 0.145, 0.085, lt, 0, 0.68, 0.07, 0, 0, 0, 0.05, 0.034);
  RS(bk, 0.23, 0.13, 0.02, wl, 0, 0.68, 0.084, 0, 0, 0, 0.05, 0.009);
  BX(bk, 0.1, 0.006, 0.004, kM.blk, 0, 0.66, -0.016);
  for (const e of [-1, 1]) {
    RS(st, 0.062, 0.3, 0.05, lt, e * 0.275, 0.2, 0.06, -Math.PI / 2, 0, 0, 0.03, 0.016);
    BX(st, 0.022, 0.17, 0.05, sh, e * 0.275, 0.1, 0.17);
    BX(st, 0.03, 0.03, 0.36, kM.al, e * 0.2, -0.13, 0.02);
    const b = new T.Group();
    b.position.set(e * 0.075, 0.55, 0.105);
    bk.add(b);
    BX(b, 0.042, 0.5, 0.003, bl, 0, -0.26, -0.002, 0, 0, e * 0.1);
    BX(b, 0.05, 0.03, 0.008, kM.al, -e * 0.022, -0.4, 0.002);
  }
  add(st, Cyl(0.028, 0.028, 0.018, 20), kM.al, 0, 0.07, 0.06, Math.PI / 2);
  BX(st, 0.36, 0.08, 0.34, kM.grey, 0, -0.1, 0);
  BX(st, 0.24, 0.3, 0.26, kM.blk, 0, -0.28, 0);
  return st;
}
