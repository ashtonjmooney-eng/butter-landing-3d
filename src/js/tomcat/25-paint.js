// ---------- F-14 paint: flat navy greys with panel lines, touched-up patches, stains and invented squadron markings ----------
// l.base upper grey, l.low lower grey, l.fin fin colour, l.tr trim, l.ink colour of the lettering, l.gl gloss 0..1
const catPM = {};
const catPaint = c => catPM[c] || (catPM[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.52, metalness: 0.06, envMapIntensity: 0.95 }));
const catTx = {};
function catTex(li, lo) {
  const l = LIV[li],
    low = lo || qual == 'low',
    key = li + (low ? 'l' : 'h');
  if (catTx[key]) return catTx[key];
  const K = low ? 0.5 : 1,
    gl = l.gl || 0,
    // a painted sheet: colour, relief and shine drawn together. d(q): q has rect, line, dots, text for all three
    sheet = (w, h, d, rough = 0.52) => {
      const W = w * K,
        H = h * K,
        art = () => {
          const mk = () => {
              const c = document.createElement('canvas');
              c.width = W;
              c.height = H;
              const x = c.getContext('2d');
              x.scale(K, K);
              return [c, x];
            },
            [c, x] = mk(),
            [cb, b] = mk(),
            [cr, r] = mk();
          b.fillStyle = '#808080';
          b.fillRect(0, 0, w, h);
          r.fillStyle = `rgb(255,${Math.round(255 * lerp(rough, 0.24, gl))},12)`;
          r.fillRect(0, 0, w, h);
          d({ x, b, r, w, h });
          return [c, cb, cr];
        },
        a = art(),
        t = i => {
          const q = new T.CanvasTexture(a[i]);
          q.anisotropy = 12;
          if (!i) q.colorSpace = T.SRGBColorSpace;
          return letGo(q, () => art()[i]);
        },
        rm = t(2);
      return new T.MeshPhysicalMaterial({ map: t(0), bumpMap: t(1), bumpScale: 1.1, roughnessMap: rm, roughness: 1, metalnessMap: rm, metalness: 1, clearcoat: gl * 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.05 });
    },
    ln = (q, p, w = 1.6, a = 0.42) => {
      for (const [x, c, k] of [[q.x, `rgba(18,22,28,${a})`, 1], [q.b, '#3c3c3c', 1.5], [q.r, 'rgba(255,190,0,.5)', 3]]) {
        x.strokeStyle = c;
        x.lineWidth = w * k;
        x.beginPath();
        p.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
        x.stroke();
      }
    },
    dots = (q, x0, y0, x1, y1, s = 9) => {
      const n = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / s);
      for (let i = 0; i <= n; i++) {
        const X = lerp(x0, x1, i / n),
          Y = lerp(y0, y1, i / n);
        q.x.fillStyle = 'rgba(20,24,30,.2)';
        q.x.fillRect(X - 1, Y - 1, 2, 2);
        q.b.fillStyle = '#a0a0a0';
        q.b.fillRect(X - 1.2, Y - 1.2, 2.4, 2.4);
      }
    },
    panel = (q, x, y, w, h, o = {}) => {
      for (const [c, s, k] of [[q.x, `rgba(18,22,28,${o.a || 0.4})`, 1.4], [q.b, '#404040', 2.2]]) {
        c.strokeStyle = s;
        c.lineWidth = k;
        c.beginPath();
        c.roundRect(x, y, w, h, o.r || 4);
        c.stroke();
      }
      if (!o.nd) {
        dots(q, x + 5, y + 5, x + w - 5, y + 5, 11);
        dots(q, x + 5, y + h - 5, x + w - 5, y + h - 5, 11);
      }
    },
    // salt, oil and fresh paint over corrosion: what makes a carrier jet look used
    wear = (q, seed, dir, k = 1) => {
      const r = rng(seed),
        { x, w, h } = q;
      for (let i = 0; i < 46 * k; i++) {
        // touched-up rectangles, a little lighter or darker than the rest
        const a = 20 + r() * 110,
          b = 14 + r() * 70,
          X = r() * w,
          Y = r() * h;
        x.fillStyle = r() < 0.55 ? `rgba(255,255,255,${0.03 + r() * 0.07})` : `rgba(30,36,44,${0.03 + r() * 0.08})`;
        x.beginPath();
        x.roundRect(X, Y, a, b, 6);
        x.fill();
        q.r.fillStyle = `rgba(255,${120 + r() * 60},8,.35)`;
        q.r.fillRect(X, Y, a, b);
      }
      x.save();
      for (let i = 0; i < 230 * k; i++) {
        // streaks that run back with the air
        const L = 30 + r() * r() * 300,
          t = 1 + r() * 5,
          X = r() * w,
          Y = r() * h,
          c = r() < 0.7 ? '42,36,30' : '210,214,214';
        const g = dir ? x.createLinearGradient(0, Y, 0, Y + dir * L) : x.createLinearGradient(X, 0, X + L, 0);
        g.addColorStop(0, `rgba(${c},${0.1 + r() * 0.12})`);
        g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g;
        dir ? x.fillRect(X, dir > 0 ? Y : Y - L, t, L) : x.fillRect(X, Y, L, t);
      }
      for (let i = 0; i < 1500 * k; i++) {
        x.fillStyle = r() < 0.5 ? 'rgba(20,20,22,.10)' : 'rgba(255,255,255,.07)';
        const s = 0.6 + r() * 2.2;
        x.fillRect(r() * w, r() * h, s, s);
      }
      x.restore();
    },
    ink = l.ink || '#4b545c',
    ds = '"Arial Narrow","Helvetica Neue",Arial,sans-serif',
    // invented national marking: a disc with a four-pointed compass star and two bars
    disc = (x, X, Y, R, mir = 1) => {
      x.save();
      x.translate(X, Y);
      x.scale(mir, 1);
      const hi = l.disc;
      x.lineWidth = R * 0.1;
      x.strokeStyle = hi ? '#1c2c50' : ink;
      x.fillStyle = hi ? '#1c2c50' : ink;
      x.fillRect(-R * 2, -R * 0.36, R * 4, R * 0.72);
      x.fillStyle = hi ? '#f2f3f1' : l.low;
      x.fillRect(-R * 1.9, -R * 0.26, R * 3.8, R * 0.52);
      x.fillStyle = hi ? '#e0a526' : ink;
      x.fillRect(-R * 1.9, -R * 0.07, R * 3.8, R * 0.14);
      x.beginPath();
      x.arc(0, 0, R, 0, 7);
      x.fillStyle = hi ? '#1c2c50' : ink;
      x.fill();
      x.fillStyle = hi ? '#f2f3f1' : l.low;
      x.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2,
          q = (i % 2 ? 0.27 : 0.88) * R;
        x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
      }
      x.fill();
      x.restore();
    };
  // ---- front body. Left side in the lower half (nose to the left), right side in the upper half (nose to the right): see the uv in buildCat
  const fuse = sheet(4096, 1024, q => {
    const { x, w, h } = q,
      px = w / TS.L,
      hh = h / 2;
    for (const st of [0, 1]) {
      // st 0: left side, picture rows 0..hh are v 1..0.5
      const X = s => (st ? w - s * px : s * px),
        Y = a => (st ? hh + (a / Math.PI) * hh : (a / Math.PI) * hh),
        yA = (s, y) => {
          // angle for a height on the side of the body
          let a = 0,
            b = Math.PI;
          for (let i = 0; i < 18; i++) {
            const m = (a + b) / 2;
            tcBody(s, m)[1] > y ? (a = m) : (b = m);
          }
          return a;
        },
        P = (s, y) => [X(s), Y(yA(s, y))],
        T_ = (t, s, y, H, c, f = 700, al = 'center') => {
          const [a, b] = P(s, y);
          x.save();
          x.translate(a, b);
          x.scale(1, (hh / 2.35) / px);
          x.font = `${f} ${H * px}px ${ds}`;
          x.fillStyle = c;
          x.textAlign = al;
          x.textBaseline = 'middle';
          x.fillText(t, 0, 0);
          x.restore();
        };
      for (const c of [x, q.b, q.r]) {
        c.save();
        c.beginPath();
        c.rect(0, st * hh, w, hh);
        c.clip();
      }
      x.fillStyle = l.low;
      x.fillRect(0, st * hh, w, hh);
      x.fillStyle = l.base;
      // the two greys fade into each other
      for (let k = 0; k < 10; k++) {
        x.globalAlpha = k < 9 ? 0.22 : 1;
        x.beginPath();
        x.moveTo(X(0), Y(0));
        for (let s = 0; s <= 19; s += 0.5) x.lineTo(X(s), Y(lerp(1.62, 1.4, clamp(s / 6)) + 0.04 * Math.sin(s * 1.6) - k * 0.028));
        x.lineTo(X(19.1), Y(0));
        x.fill();
      }
      x.globalAlpha = 1;
      if (l.camo) l.camo(x, w, h, 3 + st);
      wear({ ...q }, 21 + st, 0, 0.8);
      // radome
      x.fillStyle = l.nose || 'rgba(120,122,118,.35)';
      x.beginPath();
      x.moveTo(X(0), Y(0));
      x.lineTo(X(2.2), Y(0));
      x.lineTo(X(2.2), Y(Math.PI));
      x.lineTo(X(0), Y(Math.PI));
      x.fill();
      // anti-glare panel in front of the windscreen
      x.fillStyle = l.glare || '#3d4247';
      x.beginPath();
      x.moveTo(X(2.2), Y(0));
      x.lineTo(X(2.2), Y(0.34));
      x.lineTo(X(3.7), Y(0.52));
      x.lineTo(X(4.7), Y(0.86));
      x.lineTo(X(8.0), Y(0.78));
      x.lineTo(X(8.6), Y(0.2));
      x.lineTo(X(8.6), Y(0));
      x.fill();
      // joints
      for (const s of [2.2, 2.95, 3.62, 4.7, 5.45, 6.2, 6.95, 7.75, 8.6, 9.6, 10.8, 12]) {
        ln(q, [[X(s), Y(0)], [X(s), Y(Math.PI)]], s == 2.2 ? 3 : 1.6);
        dots(q, X(s) + 7, Y(0), X(s) + 7, Y(Math.PI));
      }
      for (const y of [1.32, 1.62, 1.98, 2.36]) {
        const p = [];
        for (let s = 2.2; s < 10; s += 0.2) if (y > tcAt(TCF, s)[1] + 0.09) p.push(P(s, y));
        if (p.length > 2) ln(q, p, 1.4, 0.34);
      }
      const pn = (s, y, a, b, o) => {
        const A = P(st ? s + a : s, y + b),
          B = P(st ? s : s + a, y);
        panel(q, Math.min(A[0], B[0]), A[1], Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]), o);
      };
      pn(2.45, 1.66, 0.4, 0.3);
      pn(3.05, 1.68, 0.5, 0.26);
      pn(3.7, 1.36, 0.7, 0.24);
      pn(4.8, 1.36, 0.55, 0.24);
      pn(4.85, 2.02, 0.35, 0.22);
      pn(5.6, 1.66, 0.5, 0.28);
      pn(6.3, 2.05, 0.55, 0.24);
      pn(7.05, 1.4, 0.55, 0.5);
      pn(7.1, 2.02, 0.5, 0.26);
      // side number, marking, rescue arrow, names, small stencils
      T_(l.num, 3.12, 2.0, 0.4, ink, 800);
      {
        const [a, b] = P(5.72, 1.88);
        x.save();
        x.translate(a, b);
        x.scale(1, hh / 2.35 / px);
        disc(x, 0, 0, 0.23 * px);
        x.restore();
      }
      const ar = P(4.55, 2.26);
      x.fillStyle = l.disc ? '#b3261e' : ink;
      x.beginPath();
      x.moveTo(ar[0] - 34, ar[1] - 9);
      x.lineTo(ar[0] + 10, ar[1] - 9);
      x.lineTo(ar[0] + 10, ar[1] - 17);
      x.lineTo(ar[0] + 36, ar[1]);
      x.lineTo(ar[0] + 10, ar[1] + 17);
      x.lineTo(ar[0] + 10, ar[1] + 9);
      x.lineTo(ar[0] - 34, ar[1] + 9);
      x.fill();
      T_('RESCUE', 4.55, 2.26, 0.05, l.low, 800);
      T_('DANGER', 5.3, 2.22, 0.045, ink);
      T_('EJECTION SEAT', 5.3, 2.17, 0.04, ink);
      T_('CREW 1', 5.05, 2.4, 0.055, ink, 600);
      T_('CREW 2', 6.65, 2.46, 0.055, ink, 600);
      const r = rng(8 + st);
      for (let i = 0; i < 46; i++) {
        const [a, b] = P(2.4 + r() * 6, 1.25 + r() * 1.05);
        x.fillStyle = r() < 0.15 ? '#9c3a2caa' : 'rgba(60,66,74,.5)';
        x.fillRect(a, b, 8 + r() * 26, 2.5);
        if (i % 4 == 0) x.fillRect(a, b + 5, 6 + r() * 16, 2.5);
      }
      // the gun leaves soot, the steps are worn
      if (!st) {
        const [a, b] = P(3.3, 1.58),
          g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, 'rgba(24,20,18,.55)');
        g.addColorStop(0.4, 'rgba(24,20,18,.3)');
        g.addColorStop(1, 'rgba(24,20,18,0)');
        x.save();
        x.translate(a + 130, b);
        x.scale(300, 34);
        x.fillStyle = g;
        x.fillRect(-1, -1, 2, 2);
        x.restore();
      }
      // yellow-green glow strips for flying in formation
      x.fillStyle = '#a9b27a';
      for (const [s, y] of [[3.8, 2.12], [7.95, 2.2]]) {
        const [a, b] = P(s, y);
        x.fillRect(a - 38, b - 6, 76, 12);
      }
      for (const c of [x, q.b, q.r]) c.restore();
    }
  });
  // ---- upper side: x across (7.2 m), y from the nose end (row h) to the tail (row 0 is s = 19.3)... the picture runs from s = 6 at the top row
  const topArt = up => q => {
    const { x, w, h } = q,
      X = v => (0.5 + v / 7.2) * w,
      Y = s => ((s - 6) / 13.3) * h,
      c0 = up ? l.base : l.low;
    x.fillStyle = c0;
    x.fillRect(0, 0, w, h);
    if (l.camo && up) l.camo(x, w, h, 9);
    wear(q, up ? 5 : 6, 1, 1.5);
    const L = (a, b, c, d, k, al) => ln(q, [[X(a), Y(b)], [X(c), Y(d)]], k, al);
    for (const s of [7.4, 8.8, 9.9, 11, 12.1, 13.2, 14.3, 15.4, 16.5]) {
      L(-3.6, s, 3.6, s);
      dots(q, X(-3.6), Y(s) + 7, X(3.6), Y(s) + 7, 12);
    }
    for (const m of [-1, 1]) {
      for (const v of [0.34, 0.82, 1.42, 2.02]) {
        L(m * v, 6, m * v, 19.2);
        dots(q, X(m * v) + 7, 0, X(m * v) + 7, h, 12);
      }
      // glove: the vane slot, big access panels, the sealing plates over the wing root
      L(m * 1.72, 6.2, m * 3.42, 10.9, 2.2);
      L(m * 1.55, 6.6, m * 3.1, 10.9, 1.6);
      L(m * 2.4, 11.1, m * 3.5, 11.1, 3);
      L(m * 2.4, 11.1, m * 2.3, 13.6, 3);
      panel(q, X(m * 1.72 - 0.25), Y(8.95), 0.5 * (w / 7.2), 0.8 * (h / 13.3), { r: 12 });
      panel(q, X(m * 1.1 - 0.2), Y(11.2), 0.4 * (w / 7.2), 0.75 * (h / 13.3), { r: 8 });
      panel(q, X(m * 1.42 - 0.42), Y(13.35), 0.84 * (w / 7.2), 0.8 * (h / 13.3), { r: 10 });
      panel(q, X(m * 1.42 - 0.42), Y(14.45), 0.84 * (w / 7.2), 0.85 * (h / 13.3), { r: 10 });
      panel(q, X(m * 0.58 - 0.16), Y(14.6), 0.32 * (w / 7.2), 0.6 * (h / 13.3), { r: 6 });
      if (up) {
        // grey rubber bags that press on the moving wing, with ribs
        x.save();
        x.beginPath();
        x.moveTo(X(m * 2.46), Y(11.2));
        x.lineTo(X(m * 3.5), Y(11.2));
        x.lineTo(X(m * 3.5), Y(12.3));
        x.lineTo(X(m * 2.35), Y(13.9));
        x.closePath();
        x.clip();
        x.fillStyle = 'rgba(58,62,66,.75)';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) {
          x.fillStyle = i % 2 ? 'rgba(150,154,156,.35)' : 'rgba(20,22,24,.4)';
          x.fillRect(X(m > 0 ? 2.3 : -3.6), Y(11.2 + i * 0.11), 1.3 * (w / 7.2), 0.045 * (h / 13.3));
        }
        x.restore();
        // walkway: dark, rough, scuffed by boots
        x.fillStyle = 'rgba(66,71,76,.6)';
        x.fillRect(X(m * 1.1 - 0.24), Y(8.9), 0.48 * (w / 7.2), 5.4 * (h / 13.3));
        q.r.fillStyle = 'rgba(255,220,0,.8)';
        q.r.fillRect(X(m * 1.1 - 0.24), Y(8.9), 0.48 * (w / 7.2), 5.4 * (h / 13.3));
        x.save();
        x.translate(X(m * 2.7), Y(10.2));
        x.rotate(m * 0.0);
        x.font = `600 22px ${ds}`;
        x.fillStyle = ink;
        x.textAlign = 'center';
        x.fillText('NO STEP', 0, 0);
        x.restore();
      }
      // heat and soot around the nozzles
      const g = x.createLinearGradient(0, Y(16), 0, Y(17.7));
      g.addColorStop(0, 'rgba(52,44,38,0)');
      g.addColorStop(1, 'rgba(52,44,38,.42)');
      x.fillStyle = g;
      x.fillRect(X(m * 1.4 - 0.7), Y(16), 1.4 * (w / 7.2), 1.7 * (h / 13.3));
    }
    L(0, 8.6, 0, 19.2, 1.4);
    // speed brake outline
    if (up) panel(q, X(-0.57), Y(16.53), 1.14 * (w / 7.2), 1.24 * (h / 13.3), { r: 6 });
    if (up && l.back) l.back(x, X, Y, w, h);
    const r = rng(77);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = r() < 0.1 ? 'rgba(150,60,44,.6)' : 'rgba(60,66,74,.45)';
      x.fillRect(r() * w, r() * h, 6 + r() * 26, 2.5);
    }
  };
  const top = sheet(2048, 3072, topArt(1)),
    bot = low ? top : sheet(1024, 1536, q => (q.x.scale(0.5, 0.5), q.b.scale(0.5, 0.5), q.r.scale(0.5, 0.5), topArt(0)({ ...q, w: 2048, h: 3072 })));
  // ---- engine bodies: u along, v round from the top over the outside
  const nac = sheet(2048, 1024, q => {
    const { x, w, h } = q,
      X = s => ((s - 5.9) / 12) * w,
      Y = v => (1 - v) * h; // v 0 top, .25 outside, .5 bottom, .75 inside
    x.fillStyle = l.low;
    x.fillRect(0, 0, w, h);
    x.fillStyle = l.base;
    for (let k = 0; k < 10; k++) {
      x.globalAlpha = k < 9 ? 0.22 : 1;
      x.beginPath();
      x.moveTo(0, Y(-0.02));
      for (let s = 5.9; s < 18; s += 0.5) x.lineTo(X(s), Y(0.225 + 0.012 * Math.sin(s * 2) - k * 0.005));
      x.lineTo(w, Y(-0.02));
      x.fill();
    }
    x.globalAlpha = 1;
    x.fillRect(0, 0, w, h * 0.1);
    if (l.camo) l.camo(x, w, h, 14);
    wear(q, 31, 0, 1.2);
    for (const s of [6.5, 7.4, 8.4, 9.5, 10.6, 11.55, 12.6, 13.7, 14.8, 15.9, 17]) {
      ln(q, [[X(s), 0], [X(s), h]]);
      dots(q, X(s) + 7, 0, X(s) + 7, h, 11);
    }
    for (const v of [0.12, 0.2, 0.3, 0.39, 0.5, 0.62, 0.8]) ln(q, [[X(6.4), Y(v)], [w, Y(v)]], 1.4, 0.36);
    const r = rng(41);
    for (let i = 0; i < 26; i++) panel(q, X(6.6 + r() * 10), Y(0.14 + r() * 0.4), 40 + r() * 90, 30 + r() * 50, { a: 0.3, r: 6 });
    // each side of the aircraft uses this picture mirrored, so letters are painted on two extra strips by catText
    // warning triangle at the intake
    x.fillStyle = l.disc ? '#b3261e' : 'rgba(150,64,52,.8)';
    x.beginPath();
    x.moveTo(X(6.75), Y(0.29));
    x.lineTo(X(7.15), Y(0.24));
    x.lineTo(X(7.15), Y(0.34));
    x.fill();
    // soot behind, oil from the bay underneath
    const g = x.createLinearGradient(X(15.4), 0, w, 0);
    g.addColorStop(0, 'rgba(50,42,36,0)');
    g.addColorStop(1, 'rgba(50,42,36,.55)');
    x.fillStyle = g;
    x.fillRect(X(15.4), 0, w, h);
    for (let i = 0; i < 60; i++) {
      const s = 9.6 + r() * 5,
        L = 60 + r() * 330,
        y = Y(0.4 + r() * 0.2),
        k = x.createLinearGradient(X(s), 0, X(s) + L, 0);
      k.addColorStop(0, `rgba(46,34,24,${0.12 + r() * 0.2})`);
      k.addColorStop(1, 'rgba(46,34,24,0)');
      x.fillStyle = k;
      x.fillRect(X(s), y, L, 2 + r() * 7);
    }
  });
  // ---- wing: u across from the root, upper side in the upper half (v .5 leading edge, 1 trailing edge)
  const wing = sheet(2048, 1024, q => {
    const { x, w, h } = q,
      X = v => (0.01 + ((v - 1.9) / 7.9) * 0.98) * w;
    for (const up of [0, 1]) {
      const Y = c => (up ? h / 2 - c * (h / 2) : h / 2 + c * (h / 2));
      x.save();
      x.beginPath();
      x.rect(0, up ? 0 : h / 2, w, h / 2);
      x.clip();
      x.fillStyle = up ? l.base : l.low;
      x.fillRect(0, 0, w, h);
      if (l.camo && up) l.camo(x, w, h, 5);
      x.restore();
      for (const c of [0.13, 0.36, 0.6, 0.73]) {
        ln(q, [[X(3.42), Y(c)], [X(9.05), Y(c)]], c == 0.13 || c == 0.73 ? 3 : 1.5);
        dots(q, X(3.42), Y(c) + 7, X(9.05), Y(c) + 7, 12);
      }
      for (const v of [3.42, 4.4, 5.4, 6.3, 7.2, 8.1, 9.05]) {
        ln(q, [[X(v), Y(0)], [X(v), Y(1)]], v == 6.3 || v == 3.42 || v == 9.05 ? 3 : 1.5);
        dots(q, X(v) + 7, Y(0), X(v) + 7, Y(1), 12);
      }
      // where the seals rub, the paint is gone
      const g = x.createLinearGradient(X(2.4), 0, X(3.9), 0);
      g.addColorStop(0, 'rgba(56,58,60,.7)');
      g.addColorStop(0.6, 'rgba(70,70,70,.35)');
      g.addColorStop(1, 'rgba(70,70,70,0)');
      x.fillStyle = g;
      x.fillRect(0, up ? 0 : h / 2, X(3.9), h / 2);
      if (up) {
        x.save();
        x.translate(X(7.5), Y(0.36));
        x.fillStyle = ink;
        x.restore();
      }
    }
    wear(q, 51, 0, 1.2);
    // bare metal along the leading edge, chafed by salt and rain
    x.fillStyle = 'rgba(214,218,220,.55)';
    x.fillRect(0, h / 2 - 7, w, 14);
  });
  const tail = low
    ? wing
    : sheet(1024, 512, q => {
        const { x, w, h } = q;
        x.fillStyle = l.base;
        x.fillRect(0, 0, w, h / 2);
        x.fillStyle = l.low;
        x.fillRect(0, h / 2, w, h / 2);
        if (l.camo) l.camo(x, w, h / 2, 8);
        for (const u of [0.2, 0.4, 0.6, 0.8]) ln(q, [[u * w, 0], [u * w, h]]);
        for (const v of [0.08, 0.2, 0.36, 0.64, 0.8, 0.92]) ln(q, [[0, v * h], [w, v * h]]);
        wear(q, 61, 0, 0.6);
        x.fillStyle = 'rgba(48,42,38,.3)';
        x.fillRect(0, 0, w * 0.16, h);
      });
  // ---- fins: outer face in the left half, inner face in the right half, both with the nose end at the outer border
  const fin = sheet(1024, 1024, q => {
    const { x, w, h } = q;
    for (const st of [0, 1]) {
      x.save();
      x.beginPath();
      x.rect((st * w) / 2, 0, w / 2, h);
      x.clip();
      x.transform(st ? -w / 2 : w / 2, 0, 0, h, st ? w : 0, 0); // unit space: 0 front, 1 back, 0 top, 1 root
      x.fillStyle = l.fin;
      x.fillRect(0, 0, 1, 1);
      l.tail(x, st);
      x.restore();
    }
    for (const st of [0, 1]) {
      const X = u => (st ? w - (u * w) / 2 : (u * w) / 2);
      ln(q, [[X(0.72), h * 0.06], [X(0.6), h]], 2.6);
      ln(q, [[X(0.45), h * 0.24], [X(1), h * 0.24]], 1.6);
      ln(q, [[X(0.3), h * 0.5], [X(1), h * 0.5]], 1.6);
      ln(q, [[X(0.12), h * 0.78], [X(1), h * 0.78]], 1.6);
      ln(q, [[X(0.08), h], [X(0.75), h * 0.03]], 1.6);
      x.save();
      x.translate(X(0.4), h * 0.88);
      if (l.mod !== 0) {
        x.font = `700 40px ${ds}`;
        x.fillStyle = l.finInk || ink;
        x.textAlign = 'center';
        x.fillText(l.num, 0, 0);
      }
      x.restore();
    }
    wear(q, 71, 0, 0.7);
  });
  return (catTx[key] = { fuse, top, bot, nac, wing, tail, fin });
}
// ---- squadrons, all invented
const catStripe = (x, y, h, c) => {
  x.fillStyle = c;
  x.fillRect(0, y, 1, h);
};
// hard-edged camouflage patches
const catSplit = (cols, n) => (x, w, h, seed) => {
  const r = rng(seed * 13);
  for (let i = 0; i < n; i++) {
    const a = r() * w,
      b = r() * h,
      s = (0.1 + r() * 0.16) * Math.min(w, h * 2),
      t = r() * 6.28;
    x.fillStyle = cols[i % cols.length];
    x.beginPath();
    for (let k = 0; k < 6; k++) {
      const q = t + (k / 6) * 6.283,
        d = s * (0.55 + r() * 0.9);
      x[k ? 'lineTo' : 'moveTo'](a + Math.cos(q) * d, b + Math.sin(q) * d * 0.7);
    }
    x.fill();
  }
};
const catAnchor = (x, cx, cy, s, c, asp = 1.6) => {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s / asp);
  x.strokeStyle = x.fillStyle = c;
  x.lineCap = 'round';
  x.lineWidth = 0.13;
  x.beginPath();
  x.arc(0, -0.86, 0.15, 0, 7);
  x.moveTo(0, -0.7);
  x.lineTo(0, 0.86);
  x.moveTo(-0.42, -0.42);
  x.lineTo(0.42, -0.42);
  x.stroke();
  x.beginPath();
  x.arc(0, 0.12, 0.74, 0.3, Math.PI - 0.3);
  x.stroke();
  for (const m of [-1, 1]) {
    x.beginPath();
    x.moveTo(m * 0.94, 0.0);
    x.lineTo(m * 0.92, 0.56);
    x.lineTo(m * 0.46, 0.3);
    x.fill();
  }
  x.restore();
};
LIV.push(
  {
    n: 'Black Anchors',
    navy: 1,
    t: '',
    base: '#6f7a84',
    low: '#9aa3a9',
    belly: '#9aa3a9',
    eng: '#6f7a84',
    ring: '#9aa3a9',
    tip: '#6f7a84',
    tc: '#23282d',
    fin: '#7a858e',
    ink: '#3b434a',
    num: '104',
    tr: '#c9a227',
    reg: 'NV-104',
    gl: 0,
    tail(x) {
      catStripe(x, 0, 0.085, '#23282d');
      catStripe(x, 0.12, 0.018, '#c9a227');
      catStripe(x, 0.16, 0.018, '#c9a227');
      catAnchor(x, 0.6, 0.5, 0.2, '#23282d');
    }
  },
  {
    n: 'Storm Petrels',
    navy: 1,
    t: '',
    base: '#b9bfc0',
    low: '#eceeea',
    belly: '#eceeea',
    eng: '#b9bfc0',
    ring: '#eceeea',
    tip: '#b9bfc0',
    tc: '#14305e',
    fin: '#14305e',
    ink: '#1b2330',
    finInk: '#f4f4f0',
    num: '207',
    tr: '#e8b61e',
    reg: 'NV-207',
    disc: 1,
    gl: 0.85,
    glare: '#22262a',
    nose: '#e7e8e2',
    tail(x) {
      catStripe(x, 0, 0.07, '#e8b61e');
      catStripe(x, 0.84, 0.012, '#e8b61e');
      catStripe(x, 0.86, 0.02, '#f4f4f0');
      // a sea bird, wings up, over three waves
      x.fillStyle = '#f4f4f0';
      x.beginPath();
      x.moveTo(0.36, 0.5);
      x.quadraticCurveTo(0.5, 0.36, 0.62, 0.46);
      x.quadraticCurveTo(0.68, 0.24, 0.94, 0.2);
      x.quadraticCurveTo(0.84, 0.34, 0.78, 0.47);
      x.quadraticCurveTo(0.86, 0.46, 0.95, 0.5);
      x.quadraticCurveTo(0.8, 0.54, 0.68, 0.54);
      x.quadraticCurveTo(0.52, 0.56, 0.36, 0.5);
      x.fill();
      x.fillStyle = '#e8b61e';
      x.beginPath();
      x.moveTo(0.36, 0.495);
      x.lineTo(0.28, 0.515);
      x.lineTo(0.38, 0.52);
      x.fill();
      x.strokeStyle = '#7fb4d8';
      x.lineWidth = 0.014;
      for (let k = 0; k < 3; k++) {
        x.beginPath();
        for (let i = 0; i <= 20; i++) x[i ? 'lineTo' : 'moveTo'](0.3 + i * 0.035, 0.63 + k * 0.05 + 0.012 * Math.sin(i * 1.3 + k));
        x.stroke();
      }
    },
    back(x, X, Y, w) {
      x.fillStyle = '#14305e';
      x.fillRect(X(-0.3), Y(8.7), 0.6 * (w / 7.2), 30);
      x.fillStyle = '#e8b61e';
      x.fillRect(X(-0.3), Y(8.7) + 34, 0.6 * (w / 7.2), 10);
    }
  },
  {
    n: 'Night Watch',
    navy: 1,
    t: '',
    base: '#15171b',
    low: '#1c1f24',
    belly: '#1c1f24',
    eng: '#15171b',
    ring: '#c9a227',
    tip: '#15171b',
    tc: '#c9a227',
    fin: '#121418',
    ink: '#b7912a',
    num: '300',
    tr: '#c9a227',
    reg: 'NV-300',
    dark: 1,
    gl: 0.9,
    glare: '#0c0d0f',
    nose: '#121316',
    tail(x) {
      catStripe(x, 0.05, 0.012, '#c9a227');
      catStripe(x, 0.075, 0.03, '#c9a227');
      // moon over a lighthouse beam
      x.fillStyle = '#c9a227';
      x.beginPath();
      x.ellipse(0.66, 0.42, 0.2, 0.125, 0, 0, 7);
      x.fill();
      x.fillStyle = '#121418';
      x.beginPath();
      x.ellipse(0.58, 0.4, 0.185, 0.115, 0, 0, 7);
      x.fill();
      x.fillStyle = '#c9a227';
      for (const [a, b, s] of [[0.5, 0.34, 0.018], [0.42, 0.44, 0.012], [0.55, 0.47, 0.012]]) {
        x.beginPath();
        for (let i = 0; i < 8; i++) {
          const q = (i * Math.PI) / 4,
            d = i % 2 ? 0.35 : 1.6;
          x[i ? 'lineTo' : 'moveTo'](a + Math.cos(q) * s * d, b + (Math.sin(q) * s * d) / 1.6);
        }
        x.fill();
      }
      catStripe(x, 0.8, 0.008, '#c9a227');
    }
  },
  {
    n: 'Dune Foxes',
    navy: 1,
    t: '',
    base: '#b39a72',
    low: '#a9b6bd',
    belly: '#a9b6bd',
    eng: '#b39a72',
    ring: '#a9b6bd',
    tip: '#b39a72',
    tc: '#3a2c1c',
    fin: '#b39a72',
    ink: '#3a3228',
    num: '36',
    tr: '#d9541e',
    reg: 'NV-36',
    gl: 0.1,
    camo: catSplit(['#7a5f3f', '#8f8a5c', '#cdb78c'], 26),
    tail(x) {
      catSplit(['#7a5f3f', '#8f8a5c', '#cdb78c'], 9)(x, 1, 1, 6);
      catStripe(x, 0, 0.07, '#d9541e');
      // fox head
      x.fillStyle = '#3a2c1c';
      x.beginPath();
      x.moveTo(0.44, 0.38);
      x.lineTo(0.52, 0.45);
      x.lineTo(0.7, 0.45);
      x.lineTo(0.78, 0.38);
      x.lineTo(0.79, 0.53);
      x.lineTo(0.61, 0.66);
      x.lineTo(0.43, 0.53);
      x.fill();
      x.fillStyle = '#d9541e';
      x.beginPath();
      x.moveTo(0.52, 0.5);
      x.lineTo(0.58, 0.53);
      x.lineTo(0.52, 0.54);
      x.moveTo(0.7, 0.5);
      x.lineTo(0.64, 0.53);
      x.lineTo(0.7, 0.54);
      x.fill();
    }
  }
);
