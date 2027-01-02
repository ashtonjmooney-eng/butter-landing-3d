// ---------- building walls: eight kinds of facade, 8 by 8 windows each, with depth, glass that mirrors the sky and lit rooms at night ----------
const facade = kind => {
  const sz = LOWT ? 512 : 1024,
    N = 8,
    c = sz / N,
    r = rng(kind * 31 + 7),
    // window in its cell: x, y, w, h
    [wx, wy, ww, wh] = [
      [0.22, 0.2, 0.56, 0.58],
      [0, 0.28, 1, 0.46],
      [0.025, 0.03, 0.95, 0.94],
      [0.3, 0.14, 0.4, 0.68],
      [0.25, 0.2, 0.5, 0.56],
      [0.12, 0.12, 0.76, 0.7],
      [0.05, 0.02, 0.9, 0.78],
      [0.13, 0.12, 0.74, 0.76]
    ][kind],
    W = [...Array(64)].map(() => ({
      lit: r() < 0.34 ? ['#ffd9a0', '#ffe9c8', '#ffc678', '#dfe8ff'][(r() * 4) | 0] : null,
      blind: r() < 0.45 ? r() * 0.75 : 0,
      tone: r(),
      tx: (r() - 0.5) * 0.05,
      ty: (r() - 0.5) * 0.05
    })),
    each = f => {
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) f((i + wx) * c, (j + wy) * c, ww * c, wh * c, W[j * N + i], i * c, j * c);
    },
    glassy = kind == 2 || kind == 6,
    split = (x, X, Y, w, h, t) => {
      // frames between the panes
      if (kind == 1) for (const q of [0, 0.5]) x.fillRect(X + q * w - t / 2, Y, t, h);
      else if (!glassy) {
        x.fillRect(X + w / 2 - t / 2, Y, t, h);
        if (kind == 3 || kind == 4) x.fillRect(X, Y + h * 0.42, w, t);
      }
    },
    u = sz / 1024;
  const col = tex(sz, sz, x => {
    x.fillStyle = ['#e9e8e6', '#dddcd8', '#aeb6bc', '#ece5d8', '#e6d3c8', '#eceae6', '#8d959b', '#f1f0ee'][kind];
    x.fillRect(0, 0, sz, sz);
    speck(x, sz, sz, ['#0000000a', '#ffffff24', '#00000008'], 2600, 4 * u);
    if (kind == 4)
      for (let y = 0, k = 0; y < sz; y += 8 * u, k++) {
        x.fillStyle = '#ffffff48';
        x.fillRect(0, y, sz, 1.5 * u);
        for (let a = (k % 2) * 10 * u; a < sz; a += 20 * u) {
          x.fillRect(a, y, 1.5 * u, 8 * u);
          x.fillStyle = `rgba(60,20,10,${r() * 0.22})`;
          x.fillRect(a, y, 20 * u, 8 * u);
          x.fillStyle = '#ffffff48';
        }
      }
    each((X, Y, w, h, q, cx, cy) => {
      if (!glassy) {
        // rain marks under the sill
        const g = x.createLinearGradient(0, Y + h, 0, Y + h + c * 0.3);
        g.addColorStop(0, '#0000001c');
        g.addColorStop(1, '#00000000');
        x.fillStyle = g;
        x.fillRect(X, Y + h, w, c * 0.3);
      }
      const v = lerp(74, 116, q.tone);
      x.fillStyle = `rgb(${v * 0.78},${v * 0.92},${v})`;
      x.fillRect(X, Y, w, h);
      if (q.blind && !glassy) {
        x.fillStyle = ['#cfcabd', '#b9bcbd', '#d8d2c6'][(q.tone * 3) | 0];
        x.fillRect(X, Y, w, h * q.blind);
        x.fillStyle = '#00000018';
        for (let y = Y; y < Y + h * q.blind; y += 6 * u) x.fillRect(X, y, w, 1.5 * u);
      }
      x.fillStyle = '#0000003c';
      x.fillRect(X, Y, w, 5 * u);
      x.fillStyle = kind == 4 || kind == 3 ? '#f4f0e8' : glassy ? '#5d666d' : '#6c7278';
      split(x, X, Y, w, h, 4 * u);
      x.lineWidth = 4 * u;
      x.strokeStyle = x.fillStyle;
      x.strokeRect(X, Y, w, h);
      if (!glassy && kind != 1) {
        x.fillStyle = '#f6f3ec';
        x.fillRect(X - 4 * u, Y + h, w + 8 * u, 6 * u);
      }
      if (kind == 3) {
        x.fillStyle = '#d8cfbe';
        x.fillRect(X - 8 * u, Y - 12 * u, w + 16 * u, 10 * u);
        x.fillRect(cx, cy + c - 8 * u, c, 6 * u);
      }
      if (kind == 5) {
        // balcony: slab and railing
        x.fillStyle = '#c9c7c2';
        x.fillRect(cx, cy + c * 0.86, c, c * 0.1);
        x.fillStyle = '#7d858b';
        for (let a = 0; a < c; a += 7 * u) x.fillRect(cx + a, cy + c * 0.62, 2 * u, c * 0.24);
        x.fillRect(cx, cy + c * 0.61, c, 4 * u);
      }
      if (kind == 6) {
        x.fillStyle = '#c5ccd1';
        x.fillRect(cx - 3 * u, cy, 7 * u, c);
        x.fillStyle = '#6a7278';
        x.fillRect(cx, cy + c * 0.84, c, c * 0.12);
      }
    });
  });
  const lamp = tex(sz / 2, sz / 2, x => {
    x.scale(0.5, 0.5);
    x.fillStyle = '#000';
    x.fillRect(0, 0, sz, sz);
    each((X, Y, w, h, q) => {
      if (!q.lit) return;
      const g = x.createLinearGradient(0, Y, 0, Y + h);
      g.addColorStop(0, q.lit);
      g.addColorStop(1, '#4a3820');
      x.globalAlpha = 0.55 + q.tone * 0.45;
      x.fillStyle = g;
      x.fillRect(X + 3, Y + 3, w - 6, h - 6);
      x.fillStyle = '#000';
      x.globalAlpha = 0.6;
      if (q.tone > 0.4) x.fillRect(X + w * q.tone * 0.7, Y + h * 0.55, w * 0.2, h * 0.45);
      split(x, X, Y, w, h, 4 * u);
      x.globalAlpha = 1;
    });
  });
  const orm = tex(sz / 2, sz / 2, x => {
      x.scale(0.5, 0.5);
      x.fillStyle = 'rgb(255,215,0)';
      x.fillRect(0, 0, sz, sz);
      each((X, Y, w, h, q) => {
        x.fillStyle = `rgb(255,${q.blind && !glassy ? 60 : 22},${glassy ? 205 : 150})`;
        x.fillRect(X, Y, w, h);
        x.fillStyle = 'rgb(255,120,60)';
        split(x, X, Y, w, h, 4 * u);
      });
    }, { data: 1 });
  // depth: every pane also leans a little its own way, so reflections break up like on real glass
  const nm = tex(sz, sz, x => {
    const e = (a, b) => `rgb(${128 + a * 127},${128 + b * 127},235)`,
      t = 5 * u;
    x.fillStyle = 'rgb(128,128,255)';
    x.fillRect(0, 0, sz, sz);
    each((X, Y, w, h, q, cx, cy) => {
      x.fillStyle = `rgb(${128 + q.tx * 127},${128 + q.ty * 127},254)`;
      x.fillRect(X, Y, w, h);
      x.fillStyle = e(0.7, 0);
      x.fillRect(X - t / 2, Y, t, h);
      x.fillStyle = e(-0.7, 0);
      x.fillRect(X + w - t / 2, Y, t, h);
      x.fillStyle = e(0, -0.7);
      x.fillRect(X, Y - t / 2, w, t);
      x.fillStyle = e(0, 0.7);
      x.fillRect(X, Y + h - t / 2, w, t);
      if (kind == 5) {
        x.fillRect(cx, cy + c * 0.84, c, t);
        x.fillStyle = e(0, -0.7);
        x.fillRect(cx, cy + c * 0.96, c, t);
      }
    });
  }, { data: 1 });
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    map: col,
    normalMap: nm,
    emissive: 0xffffff,
    emissiveMap: lamp,
    emissiveIntensity: 0,
    roughnessMap: orm,
    metalnessMap: orm,
    roughness: 1,
    metalness: 1,
    envMapIntensity: 1.35
  });
  // the building tint colours the wall, not the glass
  mulG(m, wpos, s =>
    s.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace(
      '#include <color_fragment>',
      `{float gl=texture2D(metalnessMap,vMetalnessMapUv).b;float a=texture2D(nzT,vec2(vW.x+vW.z,vW.y)/41.).r,b=texture2D(nzT,vec2(vW.x+vW.z,vW.y*.12)/9.).g;
diffuseColor.rgb*=mix(vColor.rgb*mix(.82,1.12,a)*mix(.90,1.06,b),mix(vec3(1.),vColor.rgb*1.6,${glassy ? '.55' : '.12'})*1.7,smoothstep(.2,.5,gl));}`
    )
  );
  nightCbs.push(n => (m.emissiveIntensity = n * 1.7));
  return m;
};
const FAC = [0, 1, 2, 3, 4, 5, 6, 7].map(facade);
// street level: shop windows, awnings, doors
const shopM = (() => {
  const r = rng(404),
    W = [...Array(8)].map(() => [r(), r()]),
    dr = (x, k) => {
      x.fillStyle = k ? (k == 1 ? '#000' : 'rgb(255,190,0)') : '#8f8b85';
      x.fillRect(0, 0, 1024, 128);
      W.forEach(([a, b], i) => {
        const X = i * 128;
        if (k == 2) {
          x.fillStyle = 'rgb(255,20,130)';
          x.fillRect(X + 8, 42, 112, 74);
          return;
        }
        x.fillStyle = k ? ['#ffdca0', '#ffe9cc', '#fff', '#ffc98a'][(a * 4) | 0] : ['#3d4a52', '#4b5458', '#364249'][(b * 3) | 0];
        if (!k || a > 0.25) x.fillRect(X + 8, 42, 112, 74);
        x.fillStyle = k ? '#5a4326' : ['#a33a2e', '#2f5d53', '#d3a13c', '#2d4a72', '#e5e0d5', '#5c4a3a'][(b * 6) | 0];
        x.fillRect(X + 4, 14, 120, 22);
        x.fillStyle = k ? '#000' : '#d9d5cc';
        for (const q of [8, 62, 118]) x.fillRect(X + q, 42, 3, 76);
      });
    },
    o = tex(1024, 128, x => dr(x, 2), { data: 1 }),
    m = new T.MeshStandardMaterial({ map: tex(1024, 128, x => dr(x, 0)), emissive: 0xffffff, emissiveMap: tex(1024, 128, x => dr(x, 1)), emissiveIntensity: 0, roughnessMap: o, metalnessMap: o, metalness: 1, roughness: 1 });
  nightCbs.push(n => (m.emissiveIntensity = n * 1.5));
  return m;
})();
function shops(ring, y0, y1, r) {
  const g = walls(ring, y0, y1, 0xffffff, r),
    u = g.attributes.uv;
  // one strip, 4 m per shop window
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.85, g.attributes.position.getY(i) > (y0 + y1) / 2 ? 0.98 : 0.02);
  g.deleteAttribute('color');
  return g;
}
