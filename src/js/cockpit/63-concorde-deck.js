// ---------- Concorde flight deck: analogue dials with real moving needles, a true attitude ball, and switches you can click ----------
const CSEAT = { c: { x: -0.42, y: 0.15, z: 0.12, p: -0.215, f: 9 }, m: { x: 0, y: 0.31, z: 0.88, p: -0.165, f: 15 } },
  CABS = { x: 0, y: 0.3, z: 1.9, p: -0.1, f: 8 };
const lin_ = (t, v) => {
  if (v <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++)
    if (v <= t[i][0]) {
      const a = t[i - 1],
        b = t[i];
      return lerp(a[1], b[1], (v - a[0]) / (b[0] - a[0]));
    }
  return t[t.length - 1][1];
};
const pol = (a, q, r, d) => [a + Math.sin(d / 57.3) * r, q - Math.cos(d / 57.3) * r];
// one round instrument. sc: [value, angle, label], mn: minor divisions between labels
function dial(A, a, q, r, o) {
  const x = A.x,
    W = o.c || '#f1f3ee',
    f = o.f || 1;
  x.fillStyle = '#000a';
  x.beginPath();
  x.arc(a, q + r * 0.05, r * 1.17, 0, 7);
  x.fill();
  x.fillStyle = '#08090a';
  x.beginPath();
  x.arc(a, q, r * 1.02, 0, 7);
  x.fill();
  for (const [v, w, c, k] of o.arc || []) {
    for (const g of [x, A.e]) {
      g.globalAlpha = g === x ? 1 : 0.5;
      g.strokeStyle = c;
      g.lineWidth = r * (k || 0.07);
      g.beginPath();
      g.arc(a, q, r * 0.93, (lin_(o.sc, v) - 90) / 57.3, (lin_(o.sc, w) - 90) / 57.3);
      g.stroke();
    }
    x.globalAlpha = A.e.globalAlpha = 1;
  }
  for (let i = 0; i < o.sc.length; i++) {
    const [v, d, l] = o.sc[i];
    A.line([pol(a, q, r * 0.97, d), pol(a, q, r * 0.8, d)], W, r * 0.035);
    if (l !== undefined && l !== '') A.t(String(l), ...pol(a, q + r * 0.02, r * (o.lr || 0.62), d), r * (o.ls || 0.2) * f, W, 'center', 600);
    const n = o.sc[i + 1];
    if (n && o.mn)
      for (let k = 1; k < o.mn; k++) {
        const g = lerp(d, n[1], k / o.mn);
        A.line([pol(a, q, r * 0.97, g), pol(a, q, r * (k * 2 == o.mn ? 0.84 : 0.88), g)], W, r * 0.02);
      }
  }
  if (o.t) A.t(o.t, a, q + (o.ty === undefined ? -0.3 : o.ty) * r, r * 0.17, W, 'center', 600);
  if (o.u) A.t(o.u, a, q + (o.uy === undefined ? 0.38 : o.uy) * r, r * 0.13, W, 'center', 500);
  const [X, Y] = A.L(a, q),
    R = r / 1e3,
    g = add(
      A.G,
      memo('bz' + r, () => {
        const g = Lathe(
          [
            [R * 1.0, 0.001],
            [R * 1.0, 0.0055],
            [R * 1.05, 0.0075],
            [R * 1.13, 0.0065],
            [R * 1.16, 0]
          ],
          44
        );
        g.rotateX(Math.PI / 2);
        return g;
      }),
      o.bz || kM.kn,
      X,
      Y,
      0
    );
  if (r > 20) {
    const gl = add(A.G, new T.CircleGeometry(R, 40), glassF, X, Y, 0.0056);
    gl.castShadow = gl.receiveShadow = false;
    gl.userData.keep = 1;
    gl.renderOrder = 6;
    for (const [i, j] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ])
      add(
        A.G,
        memo('sw2', () => {
          const g = Cyl(0.0021, 0.0021, 0.0014, 8);
          g.rotateX(Math.PI / 2);
          return g;
        }),
        kM.al,
        X + i * R * 0.98,
        Y + j * R * 0.98,
        0.0012
      );
  }
  const mk = (len, w, m, z, tail = 0.22) => {
    const n = new T.Group();
    n.userData.keep = 1;
    n.position.set(X, Y, z);
    A.G.add(n);
    const s = new T.Shape();
    s.moveTo(-w / 2, -R * tail);
    s.lineTo(w / 2, -R * tail);
    s.lineTo(w / 2, R * len * 0.78);
    s.lineTo(0, R * len);
    s.lineTo(-w / 2, R * len * 0.78);
    const h = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.0006, bevelEnabled: false }), m);
    h.castShadow = true;
    n.add(h);
    add(
      n,
      memo('hub' + r, () => {
        const g = Cyl(R * 0.085, R * 0.1, 0.0018, 16);
        g.rotateX(Math.PI / 2);
        return g;
      }),
      kM.kn,
      0,
      0,
      0.0004
    );
    return n;
  };
  const nd = o.nd === 0 ? null : mk(o.nl || 0.86, R * 0.055, needM, 0.0026);
  return {
    n: nd,
    set(v) {
      const d = lin_(o.sc, v);
      nd.rotation.z = -d / 57.3;
    },
    mk,
    X,
    Y,
    R,
    a,
    q
  };
}
const needM = new T.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.25 }),
  bugM = new T.MeshStandardMaterial({ color: 0xff8a1f, roughness: 0.4, emissive: 0xff7a10, emissiveIntensity: 0.35 }),
  amM = new T.MeshStandardMaterial({ color: 0xffd21f, roughness: 0.4, emissive: 0xffc800, emissiveIntensity: 0.3 });
let ballT_;
const ballT = () =>
  ballT_ ||
  (ballT_ = tex(2048, 1024, (x, W, H) => {
    x.fillStyle = grd(x, 0, 0, 0, H / 2, [0, '#0c3f7a'], [1, '#3f9ade']);
    x.fillRect(0, 0, W, H / 2);
    x.fillStyle = grd(x, 0, H / 2, 0, H, [0, '#6b4320'], [1, '#22140a']);
    x.fillRect(0, H / 2, W, H / 2);
    x.fillStyle = '#fff';
    x.fillRect(0, H / 2 - 3, W, 6);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (let c = 0; c < 2; c++) {
      const X = W * (0.25 + c * 0.5);
      for (let a = -80; a <= 80; a += 2.5) {
        if (!a) continue;
        const y = H / 2 - (a / 180) * H,
          w = (a % 10 == 0 ? 70 : a % 5 == 0 ? 38 : 18) / Math.max(0.35, Math.cos(a / 57.3));
        x.fillRect(X - w, y - 1.5, w * 2, 3);
        if (a % 10 == 0) {
          sans(x, 30, 700);
          for (const s of [-1, 1]) x.fillText(Math.abs(a), X + s * (w + 30), y);
        }
      }
    }
  }));
function concDeck() {
  const key = 'conc' + qual;
  if (decks[key]) return decks[key];
  const [S, d] = deckScene(),
    U = S.userData,
    C = { pan: 0x5d6266, pan2: 0x4a4f53, lin: 0xa9aaa2, lin2: 0x7f827d, sh: 0x17181a, s1: 0x3f4650, s2: 0x8b8d88, wool: 0x77706a },
    lin = PL(C.lin, 0.62),
    lin2 = PL(C.lin2, 0.6),
    shd = PL(C.sh, 0.95, 'h');
  U.hit = [];
  const hit = (p, w, h, z, X, Y, Z, act, tip) => {
    const o = new T.Mesh(Box(w, h, z), kM.blk);
    o.position.set(X, Y, Z);
    o.visible = false;
    o.userData.keep = 1;
    p.add(o);
    U.hit.push({ o, act, tip });
  };
  // two windscreens with one slim post between them, then small side windows as on the real aircraft
  const lo = [
      [0, -0.235, -1.1],
      [0.74, -0.2, -0.72],
      [0.92, -0.145, -0.28],
      [0.985, -0.11, 0.08],
      [1.01, -0.07, 0.42],
      [1.03, -0.05, 1.7]
    ],
    hi = [
      [0, 0.225, -0.88],
      [0.66, 0.26, -0.55],
      [0.81, 0.27, -0.2],
      [0.87, 0.275, 0.1],
      [0.9, 0.275, 0.42],
      [0.91, 0.275, 1.7]
    ],
    ov = [
      [0, 0.4, -0.62],
      [0.31, 0.43, -0.58],
      [0.335, 0.5, -0.2],
      [0.35, 0.56, 0.1],
      [0.36, 0.59, 0.42],
      [0.36, 0.62, 1.7]
    ];
  for (const s of [-1, 1]) {
    const f = q => [q[0] * s, q[1], q[2]],
      W = (i, mx, a, b, r) =>
        s > 0
          ? dkWin(d, f(lo[i]), f(lo[i + 1]), f(hi[i + 1]), f(hi[i]), mx, a, b, lin2, lin, r)
          : dkWin(d, f(lo[i + 1]), f(lo[i]), f(hi[i]), f(hi[i + 1]), [mx[1], mx[0]], a, b, lin2, lin, r);
    W(0, [0.022, 0.024], 0.04, 0.035, 0.035);
    W(1, [0.024, 0.026], 0.045, 0.045, 0.04);
    W(2, [0.026, 0.03], 0.06, 0.07, 0.05);
    W(3, [0.05, 0.08], 0.1, 0.09, 0.05);
    dkPatch(d, f(lo[4]), f(lo[5]), f(hi[5]), f(hi[4]), 0, lin, 2);
    dkLining(d, s, { lo, hi, ov }, lin, lin2, [1.0, -1.3, -1.2]);
    dkFittings(d, U, s, {
      lin2,
      vents: [[0.5, 0.4, -0.36], [0.54, 0.45, 0.12]],
      lamp: [0.64, 0.4, 0.14],
      grab: [[0.74, 0.292, -0.33], [0.83, 0.297, -0.04]],
      head: [0.9, -0.08, 0.6],
      cup: s < 0 ? [0.84, -0.435, 0.46] : null
    });
    RS(d, 0.26, 1.2, 0.05, PL(C.pan2, 0.6), s * 0.9, -0.47, 0.0, -Math.PI / 2, 0, 0, 0.03);
    BX(d, 0.24, 0.8, 1.18, lin2, s * 0.92, -0.92, 0);
    for (let i = 0; i < 7; i++) BX(d, 0.1, 0.004, 0.008, kM.blk, s * 0.9, -0.469, -0.5 + i * 0.018);
    // nosewheel steering tiller
    add(d, Cyl(0.052, 0.06, 0.03, 26), kM.kn, s * 0.86, -0.455, -0.3);
    RS(d, 0.022, 0.085, 0.04, kM.kg, s * 0.86, -0.42, -0.3, -Math.PI / 2, 0, 0.4, 0.01, 0.005);
    const st = pilotSeat(d, s, s * 0.44, C.s1, C.s2, C.wool);
    st.position.y = -0.735;
    st.scale.setScalar(0.88);
    for (const e of [-0.09, 0.09]) {
      RS(d, 0.085, 0.14, 0.02, kM.al, s * 0.43 + e, -1.08, -0.8, -0.45, 0, 0, 0.02);
      rod(d, [s * 0.43 + e, -1.13, -0.82], [s * 0.43 + e, -1.25, -0.95], 0.012, kM.grey);
    }
  }
  BX(d, 2.2, 0.03, 3.2, PL(0x4d4740, 0.95, 'w'), 0, -1.24, 0.3);
  BX(d, 2, 0.6, 0.03, kM.blk, 0, -1.0, -1.16);
  BX(d, 2.2, 2.2, 0.03, lin2, 0, -0.3, 1.72);
  BX(d, 0.72, 0.07, 0.02, lin2, 0, 0.432, -0.63); // closes the front edge of the overhead panel
  dkBack(d, U, 1.7, C, lin, lin2, 0.56);
  BX(d, 1.1, 0.03, 1.7, lin2, 0, 0.645, 1.05);
  RS(d, 0.8, 1.06, 0.03, lin2, 0, 0.507, -0.13, Math.PI / 2 - 0.185, 0, 0, 0.03);
  rod(d, [0, lo[0][1], lo[0][2] + 0.004], [0, hi[0][1], hi[0][2] + 0.004], 0.018, lin, 16);
  {
    const s = new T.Shape();
    s.moveTo(-0.88, 0.42);
    s.bezierCurveTo(-0.87, 0.52, -0.82, 0.63, -0.71, 0.7);
    s.lineTo(-0.04, 1.045);
    s.quadraticCurveTo(0, 1.06, 0.04, 1.045);
    s.lineTo(0.71, 0.7);
    s.bezierCurveTo(0.82, 0.63, 0.87, 0.52, 0.88, 0.42);
    s.quadraticCurveTo(0.75, 0.5, 0.66, 0.555);
    s.lineTo(-0.66, 0.555);
    s.quadraticCurveTo(-0.75, 0.5, -0.88, 0.42);
    const g = new T.ExtrudeGeometry(s, { depth: 0.024, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 });
    g.rotateX(-Math.PI / 2);
    add(d, g, shd, 0, -0.262, 0);
  }
  // digits that change: one shared strip
  const [gx, gt] = cvT(1024, 512);
  gt.userData.deck = 1;
  const gM = new T.MeshBasicMaterial({ map: gt });
  U.scr.push(gM);
  const win_ = (A, a, q, w, h, u0, v0, uw, vh) => {
    const [X, Y] = A.L(a, q);
    A.rr(a - w / 2 - 1.4, q - h / 2 - 1.4, w + 2.8, h + 2.8, '#030303', 1, '#202020');
    const g = new T.PlaneGeometry(w / 1e3, h / 1e3),
      u = g.attributes.uv;
    for (let i = 0; i < 4; i++) u.setXY(i, (u0 + u.getX(i) * uw) / 1024, 1 - (v0 + (1 - u.getY(i)) * vh) / 512);
    const o = add(A.G, g, gM, X, Y, 0.0016);
    o.castShadow = o.receiveShadow = false;
    o.userData.keep = 1;
  };
  const upd = [],
    W0 = '#f1f3ee';
  // ---- autopilot (AFCS) panel under the coaming
  {
    const A = Pnl(d, 1240, 78, [0, -0.292, -0.565], [-0.06, 0, 0], C.pan, { ppm: 3.2 });
    A.sec(0, 0, 300, 78, 'WARNING');
    A.sec(300, 0, 640, 78, 'AFCS');
    A.sec(940, 0, 300, 78, 'WARNING');
    for (const X of [0, 940]) {
      for (let i = 0; i < 12; i++) {
        const a = X + 34 + (i % 6) * 46,
          q = 26 + ((i / 6) | 0) * 24;
        A.rr(a - 20, q - 9, 40, 18, '#0d0f11', 1.5);
        const n = X
          ? ['ENG', 'OIL', 'FUEL', 'INTAKE', 'ELEC', 'HYD', 'DOORS', 'PRESS', 'ANTI ICE', 'AIR', 'M / CG', 'TYRE'][i]
          : ['ENG', 'CON', 'GEAR', 'NOSE', 'DUCT', 'FIRE', 'BRAKES', 'PFC', 'ADS', 'INS', 'SMOKE', 'FEEL'][i];
        A.t(n, a, q + 0.5, 6.2, i == 5 && !X ? '#5a2420' : '#5d5636', 'center', 800, 0.05);
        A.key(a, q, 40, 18, 3);
      }
    }
    for (const [X, t, k] of [
      [350, 'AT 1', 0],
      [380, 'AT 2', 0],
      [860, 'AP 1', 1],
      [890, 'AP 2', 1]
    ]) {
      A.t(t, X, 20, 5);
      const b = new T.Group();
      b.userData.keep = 1;
      const [a, z] = A.L(X, 46);
      b.position.set(a, z, 0);
      A.G.add(b);
      add(b, kG.nut, kM.al, 0, 0, 0.002).scale.setScalar(1.6);
      const l = add(b, kG.bat, kM.wht, 0, 0, 0.003);
      l.scale.setScalar(1.7);
      l.userData.keep = 1;
      upd.push(s => {
        const on = k ? s.pa : s.tm == 1;
        l.rotation.x = on ? -0.45 : 0.45;
      });
      if (freeOn || 1)
        hit(A.G, 0.026, 0.05, 0.04, a, z, 0.02, () => (k ? apSet(g.pa ? 0 : 1) : setThrust(g.tm == 1 ? 2 : 1)), k ? 'Autopilot' : 'Autothrottle');
    }
    [
      ['SPEED', 430],
      ['HDG', 520],
      ['ALT', 700],
      ['V/S', 790]
    ].forEach(([t, X], i) => {
      A.t(t, X, 19, 5);
      win_(A, X, 33, 52, 14, i * 200, 400, 196, 56);
      A.knob(X, 60, 9, 0, 'round');
    });
    ['MACH', 'IAS', 'VOR LOC', 'GLIDE', 'LAND', 'TURB', 'MAX CLB', 'MAX CRS'].forEach((t, i) =>
      A.kor(588 + (i % 4) * 21, 32 + ((i / 4) | 0) * 27, t, '', i == 6 ? 'g' : '', 14, ' ')
    );
    A.done();
    U.pn.push(A.m);
  }
  // ---- main instrument panel
  {
    const W = 2000,
      H = 470,
      A = Pnl(d, W, H, [0, -0.575, -0.665], [-0.13, 0, 0], C.pan, { ppm: 2.05 });
    A.sec(4, 6, 872, H - 12);
    A.sec(880, 6, 240, H - 12, 'POWERPLANT');
    A.sec(1124, 6, 872, H - 12);
    const asi = [
        [0, 0, ''],
        [60, 18, ''],
        [100, 48, '1'],
        [150, 86, ''],
        [200, 122, '2'],
        [250, 156, ''],
        [300, 188, '3'],
        [350, 218, ''],
        [400, 248, '4'],
        [500, 298, '5'],
        [600, 342, '6']
      ],
      mch = [
        [0.4, 20, '.4'],
        [0.6, 60, '.6'],
        [0.8, 100, '.8'],
        [1, 140, '1.0'],
        [1.2, 176, '1.2'],
        [1.4, 208, '1.4'],
        [1.6, 240, '1.6'],
        [1.8, 272, '1.8'],
        [2, 304, '2.0'],
        [2.2, 336, '2.2']
      ],
      alt = Array.from({ length: 11 }, (_, i) => [i * 100, i * 36, i < 10 ? i : '']),
      vsi = [
        [-6, -270 + 180, ''],
        [-6, -90 - 172, '6'],
        [-4, -90 - 130, '4'],
        [-2, -90 - 86, '2'],
        [-1, -90 - 48, '1'],
        [0, -90, '0'],
        [1, -42, '1'],
        [2, -4, '2'],
        [4, 40, '4'],
        [6, 82, '6']
      ].slice(1);
    for (const s of [-1, 1]) {
      const m = X => (s < 0 ? X : W - X),
        k = X => 1000 + s * (1000 - X) * 1;
      const cx = m(570);
      // attitude ball
      {
        const D = dial(A, cx, 112, 56, {
          sc: [
            [0, -60, ''],
            [1, -45, ''],
            [2, -30, ''],
            [3, -20, ''],
            [4, -10, ''],
            [5, 0, ''],
            [6, 10, ''],
            [7, 20, ''],
            [8, 30, ''],
            [9, 45, ''],
            [10, 60, '']
          ],
          nd: 0
        });
        const b = new T.Mesh(
          new T.SphereGeometry(0.05, 48, 32),
          new T.MeshStandardMaterial({ map: ballT(), roughness: 0.45, emissiveMap: ballT(), emissive: 0xffffff, emissiveIntensity: 0.12 })
        );
        b.userData.keep = 1;
        b.rotation.order = 'ZXY';
        b.position.set(D.X, D.Y, -0.026);
        b.scale.z = 0.72;
        const mask = add(A.G, new T.RingGeometry(0.0455, 0.0565, 48), new T.MeshStandardMaterial({ color: 0x0a0b0c, roughness: 0.6 }), D.X, D.Y, 0.0052);
        A.G.add(b);
        const hole = 0;
        for (const e of [-1, 1]) {
          BX(A.G, 0.017, 0.0024, 0.0012, amM, D.X + e * 0.02, D.Y, 0.0115);
          BX(A.G, 0.0024, 0.006, 0.0012, amM, D.X + e * 0.0125, D.Y - 0.002, 0.0115);
        }
        BX(A.G, 0.003, 0.003, 0.0012, amM, D.X, D.Y, 0.0115);
        const rp = D.mk(0.8, 0.004, amM, 0.0112, -0.7);
        upd.push(s_ => {
          b.rotation.set(s_.p, -Math.PI / 2 + Math.PI * 0, s_.roll);
          b.rotation.y = -Math.PI / 2;
          rp.rotation.z = s_.roll;
        });
      }
      // horizontal situation: turning compass card
      {
        const D = dial(A, cx, 256, 54, {
          sc: [
            [0, 0, ''],
            [45, 45, ''],
            [90, 90, ''],
            [135, 135, ''],
            [180, 180, ''],
            [225, 225, ''],
            [270, 270, ''],
            [315, 315, '']
          ],
          nd: 0
        });
        const ct = tex(512, 512, x => {
          x.fillStyle = '#0a0b0c';
          x.fillRect(0, 0, 512, 512);
          x.translate(256, 256);
          for (let h = 0; h < 360; h += 5) {
            x.save();
            x.rotate(h / 57.3);
            x.fillStyle = '#f1f3ee';
            x.fillRect(-1.5, -236, 3, h % 10 ? 14 : 26);
            if (h % 30 == 0) {
              x.textAlign = 'center';
              x.textBaseline = 'middle';
              sans(x, 38, 700);
              x.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || h / 10, 0, -186);
            }
            x.restore();
          }
        });
        const c = add(
          A.G,
          new T.CircleGeometry(0.047, 48),
          new T.MeshStandardMaterial({ map: ct, roughness: 0.6, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 0.2 }),
          D.X,
          D.Y,
          0.0022
        );
        c.userData.keep = 1;
        const n = D.mk(0.7, 0.0032, amM, 0.0036, 0.66),
          n2 = D.mk(0.55, 0.0022, bugM, 0.003, 0.5);
        BX(A.G, 0.0016, 0.016, 0.001, kM.wht, D.X, D.Y, 0.006);
        BX(A.G, 0.012, 0.0014, 0.001, kM.wht, D.X, D.Y + 0.001, 0.006);
        upd.push(s_ => {
          const hd = freeOn ? hdgOf(gYaw(s_)) : 270 - s_.yaw * 57.3;
          c.rotation.z = hd / 57.3;
          n.rotation.z = freeOn ? -navTo(s_).rel / 57.3 : s_.yaw;
          n2.rotation.z = (hd - 300) / 57.3;
        });
        win_(A, cx - 40, 196, 22, 9, 0, 300, 120, 48);
      }
      const I = dial(A, m(442), 100, 46, { sc: asi, mn: 5, t: 'KNOTS', u: 'IAS × 100', arc: [[530, 600, '#ff4a2a', 0.08]] }),
        bug = I.mk(0.98, 0.003, bugM, 0.003, -0.82);
      upd.push((s_, D) => {
        I.set(D.cas);
        bug.rotation.z = -lin_(asi, D.vmo) / 57.3;
      });
      const Mm = dial(A, m(442), 206, 46, { sc: mch, mn: 4, t: 'MACH', arc: [[2.04, 2.2, '#ff4a2a', 0.08]] }),
        f1 = Mm.mk(0.98, 0.0036, amM, 0.003, -0.84),
        f2 = Mm.mk(0.98, 0.0036, amM, 0.003, -0.84);
      win_(A, m(442), 224, 26, 11, 200, 300, 130, 48);
      upd.push((s_, D) => {
        Mm.set(D.M);
        f1.rotation.z = -lin_(mch, Math.min(2.18, D.M + 0.18)) / 57.3;
        f2.rotation.z = -lin_(mch, Math.max(0.4, D.M - 0.32)) / 57.3;
      });
      const Al = dial(A, m(698), 100, 46, { sc: alt, mn: 5, t: 'ALT', ty: -0.36, u: '100 FT' });
      win_(A, m(698), 117, 40, 13, 400, 300, 200, 56);
      upd.push((s_, D) => (Al.n.rotation.z = (-(D.al % 1000) / 1000) * 6.2832));
      const V = dial(A, m(698), 206, 46, { sc: vsi, mn: 2, t: 'VERTICAL SPEED', ty: -0.24, u: '1000 FT/MIN', f: 0.9 });
      upd.push(s_ => V.set(clamp((s_.down ? 0 : s_.vs) / 1000, -6, 6)));
      const RA = dial(A, m(442), 308, 40, {
        sc: [
          [0, 0, '0'],
          [100, 60, '1'],
          [200, 115, '2'],
          [500, 180, '5'],
          [1000, 235, '10'],
          [2500, 300, '25']
        ],
        mn: 5,
        t: 'RADIO ALT',
        u: '100 FT',
        arc: [[0, 200, '#ffae2b', 0.05]]
      });
      upd.push((s_, D) => RA.set(D.ra));
      const CG = dial(A, m(698), 308, 40, {
        sc: [
          [50, -130, '50'],
          [52, -86, '52'],
          [54, -42, '54'],
          [56, 0, '56'],
          [58, 42, '58'],
          [60, 86, '60'],
          [62, 130, '62']
        ],
        mn: 4,
        t: 'C of G',
        u: '% Co',
        arc: [
          [52, 55, '#2fd36b', 0.05],
          [57.5, 59.5, '#58c4ff', 0.05]
        ]
      });
      upd.push(() => CG.set(CC.cg || 53.5));
      const R1_ = dial(A, m(330), 100, 40, {
        sc: Array.from({ length: 13 }, (_, i) => [i * 30, i * 30, i % 3 ? i * 3 : ['N', 'E', 'S', 'W', ''][i / 3]]),
        mn: 6,
        t: 'ADF'
      });
      upd.push(s_ => (R1_.n.rotation.z = freeOn ? -navTo(s_).br / 57.3 : -4.7));
      const AO = dial(A, m(330), 200, 40, {
        sc: [
          [-5, -120, '-5'],
          [0, -60, '0'],
          [5, 0, '5'],
          [10, 60, '10'],
          [15, 120, '15'],
          [20, 170, '20']
        ],
        mn: 5,
        t: 'INCIDENCE',
        u: 'DEG',
        arc: [[16.5, 20, '#ff4a2a', 0.08]]
      });
      upd.push((s_, D) => AO.set(D.inc));
      const TT = dial(A, m(330), 300, 40, {
        sc: [
          [-80, -140, '-80'],
          [-40, -90, '-40'],
          [0, -40, '0'],
          [40, 10, '40'],
          [80, 60, '80'],
          [127, 120, '127'],
          [160, 160, '']
        ],
        mn: 4,
        t: 'NOSE TEMP',
        u: '°C',
        arc: [[127, 160, '#ff4a2a', 0.09]]
      });
      upd.push((s_, D) => TT.set(D.tat));
      A.sec(m(220) - 60, 20, 120, 250, 'LIGHTING');
      for (let i = 0; i < 8; i++) {
        A.knob(m(220) + (i % 2 ? 26 : -26), 66 + ((i / 2) | 0) * 56, 8, 0.6 - i * 0.35, i % 3 ? 'bar' : 'round');
        A.t(['PANEL', 'INST', 'FLOOD', 'MAP', 'COMPASS', 'INS', 'WARN', 'DIM'][i], m(220) + (i % 2 ? 26 : -26), 48 + ((i / 2) | 0) * 56, 5);
      }
      A.sec(m(220) - 60, 276, 120, 90, 'AUDIO');
      for (let i = 0; i < 6; i++) A.tog(m(220) - 34 + (i % 3) * 34, 310 + ((i / 3) | 0) * 34, i % 2 ? 1 : -1, 1.3);
      A.sec(m(520) - 250, 378, 500, 78);
      for (let i = 0; i < 9; i++)
        i % 3 == 2
          ? A.knob(m(520) - 215 + i * 54, 420, 9, i * 0.3 - 1)
          : A.kor(
              m(520) - 215 + i * 54,
              420,
              ['STEEP', 'INS 1', 'VOR 1', 'ADC 1', 'COMP', 'ATT', 'HDG', 'FD', 'ILS'][i],
              i == 1 ? 'ON' : '',
              i == 1 ? 'g' : '',
              20,
              i % 2 ? 'FAIL' : ' '
            );
      if (s < 0) {
        const X = 788;
        const H2 = dial(A, X, 92, 36, {
          sc: [
            [0, -60, ''],
            [1, 0, ''],
            [2, 60, '']
          ],
          nd: 0
        });
        const b = new T.Mesh(new T.SphereGeometry(0.032, 32, 24), new T.MeshStandardMaterial({ map: ballT(), roughness: 0.45 }));
        b.scale.z = 0.7;
        b.rotation.order = 'ZXY';
        b.position.set(H2.X, H2.Y, -0.0165);
        b.userData.keep = 1;
        A.G.add(b);
        add(A.G, new T.RingGeometry(0.029, 0.0365, 40), kM.blk, H2.X, H2.Y, 0.0052);
        BX(A.G, 0.022, 0.0018, 0.001, amM, H2.X, H2.Y, 0.0075);
        upd.push(s_ => {
          b.rotation.set(s_.p, -Math.PI / 2, s_.roll);
        });
        const tm = [
          [0, 0, '60'],
          [15, 90, '15'],
          [30, 180, '30'],
          [45, 270, '45'],
          [60, 360, '']
        ];
        const Ck = dial(A, X, 184, 34, { sc: tm, mn: 3, t: 'TIME', ls: 0.24 });
        upd.push(s_ => (Ck.n.rotation.z = (-((s_.t || 0) % 60) / 60) * 6.2832));
        const Gm = dial(A, X, 270, 32, {
          sc: [
            [-1, -120, '-1'],
            [0, -60, '0'],
            [1, 0, '1'],
            [2, 60, '2'],
            [3, 120, '3']
          ],
          mn: 4,
          t: 'g',
          ls: 0.25
        });
        let vl = 0,
          gg = 1;
        upd.push((s_, D, dt) => {
          const q = ((s_.vs - vl) * 0.00508) / Math.max(0.02, dt) / 9.81;
          vl = s_.vs;
          gg += (clamp(1 + q, -1, 3) - gg) * 0.08;
          Gm.set(gg);
        });
        A.sec(X - 44, 320, 88, 46);
        A.t('TAT', X - 24, 336, 5);
        A.t('SAT', X + 20, 336, 5);
        win_(A, X - 22, 350, 34, 12, 600, 300, 130, 48);
        win_(A, X + 22, 350, 34, 12, 740, 300, 130, 48);
      } else {
        // nose and visor, landing gear, elevon position
        A.sec(1142, 18, 136, 150, 'VISOR / NOSE');
        ['UP', '0', '5°', '12.5°'].forEach((t, i) => A.t(t, 1178, 46 + i * 30, 8, W0, 'right', 700));
        A.t('VIS DOWN', 1187, 76, 4, W0, 'center', 600);
        A.rr(1204, 38, 12, 112, '#050505', 5, '#101010');
        const g0 = new T.Group();
        g0.userData.keep = 1;
        const [a, z] = A.L(1210, 94);
        A.G.add(g0);
        BX(g0, 0.008, 0.01, 0.05, kM.al, 0, 0, 0.022);
        RS(g0, 0.034, 0.018, 0.024, kM.wht, 0, 0, 0.052, 0, 0, 0, 0.007, 0.004);
        upd.push(s_ => g0.position.set(a, z + (1.5 - clamp(s_.fs, 0, 3)) * 0.03, 0));
        for (let i = 0; i < 4; i++) {
          const [X, Y] = A.L(1210, 46 + i * 30 + (i ? 0 : 0));
          hit(A.G, 0.1, 0.028, 0.004, X, Y, 0.012, () => setFlap(i), ['Visor and nose up', 'Visor down', 'Nose 5° for takeoff', 'Nose 12.5° for landing'][i]);
        }
        const nl = [];
        for (let i = 0; i < 3; i++) {
          A.rr(1240, 56 + i * 32, 28, 16, '#0c0e10', 1.5);
          A.t(['UP', '5°', 'DOWN'][i], 1254, 64.5 + i * 32, 6.5, '#3d4a40', 'center', 800, 0);
          const [X, Y] = A.L(1254, 64 + i * 32),
            l = BX(A.G, 0.024, 0.012, 0.001, G(0x2fe070), X, Y, 0.0015);
          l.userData.keep = 1;
          l.castShadow = false;
          nl.push(l);
        }
        upd.push(s_ => {
          const q = clamp(s_.fl * 4, 0, 3);
          nl[0].visible = q < 0.05;
          nl[1].visible = Math.abs(q - 2) < 0.05;
          nl[2].visible = q > 2.95;
        });
        A.sec(1142, 172, 136, 196, 'LANDING GEAR');
        A.rr(1178, 196, 14, 118, '#050505', 6, '#101010');
        A.t('UP', 1164, 212, 8);
        A.t('NEUTRAL', 1160, 254, 4.4);
        A.t('DOWN', 1163, 300, 7);
        const gl = new T.Group();
        gl.userData.keep = 1;
        const [b, w] = A.L(1185, 254);
        A.G.add(gl);
        BX(gl, 0.01, 0.012, 0.05, kM.al, 0, 0, 0.024);
        add(gl, Cyl(0.021, 0.021, 0.015, 28), kM.wht, 0, 0, 0.054, 0, 0, Math.PI / 2);
        upd.push(s_ => gl.position.set(b, w + (s_.gs ? -0.045 : 0.045), 0));
        hit(A.G, 0.05, 0.13, 0.08, b, w, 0.03, () => setGearSel(g.gs ? 0 : 1), 'Landing gear');
        const gg = [];
        [
          [1232, 222],
          [1218, 258],
          [1248, 258]
        ].forEach(([X, Y], i) => {
          A.rr(X - 11, Y - 13, 22, 26, '#0c0e10', 2);
          const [p, q] = A.L(X, Y),
            L1 = BX(A.G, 0.017, 0.021, 0.001, G(0x2fe070), p, q, 0.0015),
            L2 = BX(A.G, 0.017, 0.021, 0.001, G(0xff3a22), p, q, 0.0015);
          for (const l of [L1, L2]) {
            l.userData.keep = 1;
            l.castShadow = false;
          }
          gg.push([L1, L2]);
        });
        upd.push(s_ =>
          gg.forEach(([a, b]) => {
            a.visible = s_.gr >= 1;
            b.visible = s_.gr > 0 && s_.gr < 1;
          })
        );
        A.kor(1220, 320, 'ANTI SKID', 'ON', 'g', 18, ' ');
        A.kor(1254, 320, 'BRK FAN', '', '', 18, ' ');
      }
    }
    // four columns of engine instruments
    const N2 = [
        [0, -140, '0'],
        [20, -90, '20'],
        [40, -40, '40'],
        [60, 10, '60'],
        [80, 66, '80'],
        [100, 126, '100'],
        [110, 154, '']
      ],
      EG = [
        [0, -140, '0'],
        [2, -90, '2'],
        [4, -36, '4'],
        [6, 24, '6'],
        [8, 92, '8'],
        [9, 130, '']
      ],
      FF = [
        [0, -140, '0'],
        [5, -88, '5'],
        [10, -30, '10'],
        [15, 30, '15'],
        [20, 86, '20'],
        [25, 136, '25']
      ],
      AR = [
        [0, -120, '0'],
        [25, -60, '25'],
        [50, 0, '50'],
        [75, 60, '75'],
        [100, 120, '100']
      ];
    for (let i = 0; i < 4; i++) {
      const X = 913 + i * 58;
      A.t(String(i + 1), X, 24, 8);
      [
        ['N2 %', N2, [[98, 110, '#ff4a2a', 0.1]]],
        ['N1 %', N2, [[100, 110, '#ff4a2a', 0.1]]],
        ['FF t/h', FF, 0],
        ['EGT ×100', EG, [[7.8, 9, '#ff4a2a', 0.1]]],
        ['AREA %', AR, 0]
      ].forEach(([t, sc, ar], j) => {
        const D = dial(A, X, 56 + j * 64, 25, { sc, mn: 2, arc: ar || [], ls: 0.27, lr: 0.58 });
        A.t(t, X, 56 + j * 64 + 15, 4.6);
        upd.push(s_ => {
          const n = s_['e' + (i + 1)] || 0,
            a = s_['a' + (i + 1)] || 0,
            T1 = (s_['T' + (i + 1)] || n * n * 1e5) * 2.5e-5;
          D.set(
            j == 0
              ? n * 100
              : j == 1
                ? Math.max(0, n * 112 - 15)
                : j == 2
                  ? n < 0.22
                    ? 0
                    : Math.max(1.1, T1 * 3.6 * (1 + a * 0.75))
                  : j == 3
                    ? n < 0.1
                      ? 0.2
                      : n < 0.62
                        ? 2 + n * 5
                        : 3.9 + (n - 0.62) * 6 + a * 1.2
                    : lerp(30, 88, a) * (n > 0.2 ? 1 : 0)
          );
        });
      });
      // reheat and valve lights
      A.rr(X - 22, 350, 44, 15, '#0c0e10', 1.5);
      A.t('REHEAT', X, 358, 7, '#4b3512', 'center', 800, 0);
      const [p, q] = A.L(X, 357.5),
        l = BX(A.G, 0.04, 0.011, 0.001, G(0xffa02b), p, q, 0.0015);
      l.userData.keep = 1;
      l.castShadow = false;
      upd.push(s_ => (l.visible = (s_['a' + (i + 1)] || 0) > 0.3));
    }
    A.sec(886, 372, 228, 88, 'FUEL TOTAL / ELEVONS');
    win_(A, 936, 402, 72, 17, 0, 200, 300, 70);
    A.t('KG', 980, 402, 6);
    A.t('MACH', 1010, 390, 5);
    win_(A, 1052, 402, 72, 17, 320, 200, 300, 70);
    const bars = [];
    for (let i = 0; i < 6; i++) {
      const X = 912 + i * 35;
      A.rr(X - 8, 418, 16, 36, '#050505', 2, '#202020');
      A.line(
        [
          [X - 10, 436],
          [X + 10, 436]
        ],
        W0,
        0.7
      );
      const [p, q] = A.L(X, 436),
        b = BX(A.G, 0.013, 0.003, 0.002, amM, p, q, 0.002);
      b.userData.keep = 1;
      bars.push([b, q, i < 3 ? -1 : 1]);
    }
    upd.push(s_ => bars.forEach(([b, q, sd]) => (b.position.y = q - ((s_.sy || 0) * -0.01 + (s_.sx || 0) * sd * 0.006))));
    A.done();
    U.pn.push(A.m);
  }
  // ---- centre pedestal: inertial navigation units, four throttles, reheat, trim wheels
  {
    const W = 430,
      H = 960,
      A = Pnl(d, W, H, [0, -0.775, -0.1], [-Math.PI / 2 + 0.1, 0, 0], C.pan, { ppm: 4 }),
      x = A.x;
    BX(A.G, W / 1e3, H / 1e3, 0.4, lin2, 0, 0, -0.232);
    for (let k = 0; k < 3; k++) {
      const X = 6 + k * 140;
      A.sec(X, 6, 138, 170, 'INS ' + (k + 1));
      win_(A, X + 40, 38, 60, 15, k * 330, 120, 300, 60);
      win_(A, X + 104, 38, 54, 15, k * 330, 120, 300, 60);
      for (let i = 0; i < 12; i++) {
        const a = X + 58 + (i % 3) * 24,
          q = 72 + ((i / 3) | 0) * 24;
        A.rr(a - 9, q - 9, 18, 18, '#2b3034', 2);
        A.t('123456789C0I'[i], a, q, 9);
        A.key(a, q, 18, 18, 4);
      }
      A.knob(X + 24, 90, 11, -0.5);
      A.t('POS', X + 24, 72, 5);
      A.knob(X + 24, 136, 9, 0.4);
      A.t('WPT', X + 24, 120, 5);
    }
    A.sec(66, 182, 298, 336);
    A.sec(6, 182, 58, 336, 'TRIM');
    A.sec(366, 182, 58, 336, 'TRIM');
    const TH = [],
      RH = [];
    for (let i = 0; i < 4; i++) {
      const X = 122 + i * 62;
      A.rr(X - 6, 206, 12, 236, '#050505', 5, '#101010');
      A.t(String(i + 1), X, 200, 9);
      const g1 = new T.Group();
      g1.userData.keep = 1;
      const [a, z] = A.L(X, 330);
      g1.position.set(a, z, -0.09);
      A.G.add(g1);
      BX(g1, 0.009, 0.02, 0.19, kM.al, 0, 0, 0.095);
      RS(g1, 0.034, 0.04, 0.048, kM.kn, 0, 0, 0.225, 0, 0, 0, 0.012, 0.007);
      A.G.add(g1);
      BX(g1, 0.022, 0.002, 0.02, kM.wht, 0, -0.0205, 0.21);
      RS(g1, 0.018, 0.012, 0.055, kM.grey, 0, 0.03, 0.205, 0.2, 0, 0, 0.005);
      bake(g1);
      TH.push(g1);
      A.t('REHEAT', X, 462, 5.4);
      A.t('ON', X - 14, 476, 5);
      A.t('OFF', X - 14, 498, 5);
      const b = new T.Group();
      b.userData.keep = 1;
      const [c, e] = A.L(X, 487);
      b.position.set(c, e, 0);
      A.G.add(b);
      add(b, kG.nut, kM.al, 0, 0, 0.002).scale.setScalar(1.9);
      const l = add(b, kG.bat, kM.yel, 0, 0, 0.003);
      l.scale.setScalar(2.1);
      l.userData.keep = 1;
      RH.push(l);
      hit(A.G, 0.05, 0.05, 0.06, c, e, 0.025, () => rhSet(undefined, i + 1), `Reheat, engine ${i + 1}`);
      hit(A.G, 0.055, 0.2, 0.26, a, z, 0.1, () => setThrust(g.tm == 2 ? 0 : g.tm + 1), 'Throttles: idle, auto, full');
    }
    upd.push(s_ => {
      for (let i = 0; i < 4; i++) {
        const t = s_.down && s_.rev > 0.05 ? -0.15 : s_.th || 0;
        TH[i].rotation.x = lerp(0.55, -0.6, clamp(t));
        RH[i].rotation.x = s_['q' + (i + 1)] ? -0.45 : 0.45;
      }
    });
    for (const s of [-1, 1]) {
      const w = new T.Group();
      w.userData.keep = 1;
      const [a, z] = A.L(s < 0 ? 35 : 395, 340);
      w.position.set(a, z, -0.045);
      A.G.add(w);
      add(w, Cyl(0.085, 0.085, 0.026, 44), kM.blk, 0, 0, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < 16; i++)
        BX(w, 0.0268, 0.014, 0.004, i % 4 ? kM.grey : kM.wht, 0, Math.cos(i * 0.3927) * 0.084, Math.sin(i * 0.3927) * 0.084, -i * 0.3927);
      bake(w);
      upd.push(s_ => (w.rotation.x = (s_.p || 0) * 20));
    }
    for (const X of [6, 218]) {
      A.sec(X, 524, 206, 140, 'VHF / ADF');
      win_(A, X + 56, 562, 76, 18, X > 100 ? 700 : 460, 40, 220, 64);
      win_(A, X + 150, 562, 76, 18, X > 100 ? 460 : 700, 40, 220, 64);
      for (let i = 0; i < 4; i++) A.knob(X + 32 + i * 48, 610, 12, i * 0.5 - 0.7, 'round');
      for (let i = 0; i < 5; i++) A.tog(X + 30 + i * 38, 644, i % 2 ? 1 : -1, 1.2);
    }
    A.sec(6, 670, 206, 130, 'BRAKES');
    A.knob(60, 730, 22, 0, 'bar', kM.wht);
    A.t('PARK', 100, 712, 7);
    A.t('OFF', 100, 748, 7);
    A.knob(160, 730, 13, 0.5);
    A.t('ANTI SKID', 160, 704, 5);
    A.sec(218, 670, 206, 130, 'WEATHER RADAR');
    A.knob(262, 735, 14, -0.4);
    A.knob(320, 735, 11, 0.3, 'round');
    A.knob(378, 735, 11, 0.8, 'round');
    for (const X of [6, 218]) {
      A.sec(X, 806, 206, 148, 'AUDIO SELECTOR');
      for (let i = 0; i < 10; i++) {
        A.knob(X + 28 + (i % 5) * 38, 850 + ((i / 5) | 0) * 50, 8, i * 0.5 - 1, 'round', i % 3 ? kM.kn : kM.kg);
        A.t(['VHF1', 'VHF2', 'HF1', 'HF2', 'INT', 'VOR1', 'VOR2', 'ADF1', 'ADF2', 'PA'][i], X + 28 + (i % 5) * 38, 832 + ((i / 5) | 0) * 50, 4.4);
      }
    }
    A.done();
    U.pn.push(A.m);
  }
  // ---- overhead: engine start and fuel valves you can use, and the rest of the systems
  {
    const W = 640,
      H = 960,
      A = Pnl(d, W, H, [0, 0.478, -0.135], [Math.PI / 2 - 0.185, 0, 0], C.pan2, { ppm: 4 }),
      F = q => H - q;
    A.sec(6, F(150), 628, 144, 'ENGINES');
    for (let i = 0; i < 4; i++) {
      const X = 92 + i * 152;
      A.t('ENGINE ' + (i + 1), X, F(128), 8);
      A.t('HP VALVE', X - 26, F(112), 5.4);
      A.t('OPEN', X - 26, F(102), 4.8);
      A.t('SHUT', X - 26, F(52), 4.8);
      const b = new T.Group();
      b.userData.keep = 1;
      const [a, z] = A.L(X - 26, F(77));
      b.position.set(a, z, 0);
      A.G.add(b);
      add(b, kG.nut, kM.al, 0, 0, 0.002).scale.setScalar(2.2);
      const l = add(b, kG.bat, kM.wht, 0, 0, 0.003);
      l.scale.setScalar(2.4);
      l.userData.keep = 1;
      upd.push(s_ => (l.rotation.x = s_['o' + (i + 1)] ? -0.45 : 0.45));
      hit(A.G, 0.07, 0.09, 0.07, a, z, 0.03, () => engTog(i + 1), `Engine ${i + 1}: start or stop`);
      A.kor(X + 26, F(86), 'START', ['', '', '', ''][i], '', 20, 'VALVE');
      A.kor(X + 26, F(44), 'RELIGHT', '', '', 20, ' ');
      const [p, q] = A.L(X + 26, F(86)),
        L = BX(A.G, 0.016, 0.005, 0.001, G(0xffb02e), p, q, 0.0042);
      L.userData.keep = 1;
      L.castShadow = false;
      upd.push(s_ => (L.visible = s_['o' + (i + 1)] && s_['e' + (i + 1)] < 0.6));
    }
    const G2 = (X, y, w, h, t, L, n) => {
      A.sec(X, F(y + h), w, h, t);
      const R = Math.ceil(L.length / n),
        st = w / n,
        sy = (h - 14) / R;
      L.forEach((l, i) => {
        const a = X + st * ((i % n) + 0.5),
          q = F(y + h) + 14 + sy * (((i / n) | 0) + 0.58);
        A.t(l, a, q - sy * 0.36, 4.6);
        i % 5 == 3 ? A.knob(a, q, 10, (i % 4) * 0.5 - 0.8) : i % 7 == 5 ? A.kor(a, q + 1, '', 'ON', 'g', 17, ' ') : A.tog(a, q, i % 3 ? 1 : -1, 1.5);
      });
    };
    G2(6, 156, 206, 120, 'LIGHTS', ['MAIN LDG L', 'MAIN LDG R', 'LDG/TAXI L', 'LDG/TAXI R', 'TURN L', 'TURN R', 'BEACON', 'NAV'], 4);
    G2(218, 156, 204, 120, 'ANTI ICE', ['W/SHIELD L', 'W/SHIELD R', 'VISOR', 'WING 1', 'WING 2', 'ENG 1/2', 'ENG 3/4', 'PROBES'], 4);
    G2(428, 156, 206, 120, 'WIPERS / SIGNS', ['WIPER L', 'WIPER R', 'SEAT BELT', 'NO SMOKE', 'EMERG LT', 'RAIN REP', 'DOME', 'STBY'], 4);
    G2(
      6,
      282,
      308,
      120,
      'FLYING CONTROLS',
      ['OUT ELEVON', 'MID ELEVON', 'INN ELEVON', 'RUDDER', 'BLUE', 'GREEN', 'MECH', 'AUTO STAB', 'ANTI STALL', 'FEEL', 'TRIM', 'INVERT'],
      6
    );
    G2(
      320,
      282,
      314,
      120,
      'AIR INTAKES',
      ['LANE 1', 'LANE 2', 'LANE 3', 'LANE 4', 'AUTO 1', 'AUTO 2', 'AUTO 3', 'AUTO 4', 'RAMP 1', 'RAMP 2', 'RAMP 3', 'RAMP 4'],
      6
    );
    A.sec(6, F(520), 628, 112, 'FIRE');
    for (let i = 0; i < 4; i++) {
      const X = 92 + i * 152;
      A.rr(X - 34, F(502), 68, 62, '#d8d4cc', 3);
      A.rr(X - 30, F(498), 60, 54, '#a3130c', 3);
      A.t('ENGINE ' + (i + 1), X, F(480), 9, '#fff', 'center', 800, 0.25);
      A.t('SHUT DOWN', X, F(462), 7, '#fff', 'center', 800, 0.25);
      A.key(X, F(471), 60, 54, 12, kM.red);
      A.kor(X - 14, F(424), '', 'DISCH', '', 18, '1ST');
      A.kor(X + 14, F(424), '', 'DISCH', '', 18, '2ND');
    }
    G2(6, 526, 206, 130, 'COMPASS / INS', ['COMP 1', 'COMP 2', 'INS 1', 'INS 2', 'INS 3', 'BATT', 'DG', 'SYNC'], 4);
    G2(218, 526, 204, 130, 'DATA / RECORDER', ['ADC 1', 'ADC 2', 'CVR', 'FDR', 'AIDS', 'TEST', 'SELCAL', 'ATC'], 4);
    G2(428, 526, 206, 130, 'CABIN', ['CALL', 'CHIME', 'OXY PAX', 'OXY CREW', 'DOORS', 'GALLEY', 'TANNOY', 'RAD MTR'], 4);
    A.sec(6, F(954), 628, 292);
    const r = rng(8),
      ck = memo('cb', () => {
        const g = Cyl(0.0036, 0.0036, 0.009, 10);
        g.rotateX(Math.PI / 2);
        return g;
      });
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 36; i++) {
        if (r() < 0.1) continue;
        const a = 24 + i * 17,
          q = F(684 + j * 22),
          [X, Y] = A.L(a, q);
        A.x.fillStyle = '#0c0e10';
        A.x.beginPath();
        A.x.arc(a, q, 5, 0, 7);
        A.x.fill();
        A.t(String(((i * 7 + j * 3) % 30) + 1), a, q - 7.6, 2.6, '#c9d2d7', 'center', 600, 0.4);
        add(A.G, ck, r() < 0.05 ? kM.yel : kM.kn, X, Y, 0.0045);
      }
    A.done();
    U.pn.push(A.m);
  }
  // ---- the flight engineer's station, on the right behind the first officer
  {
    const W = 1300,
      H = 1150,
      A = Pnl(d, W, H, [0.9, -0.02, 1.02], [0, -Math.PI / 2, 0], C.pan, { ppm: 2.4 });
    A.sec(6, 6, 420, 560, 'FUEL QUANTITY');
    const tk = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '5A', '7A'];
    tk.forEach((t, i) => {
      const X = 66 + (i % 4) * 100,
        Y = 70 + ((i / 4) | 0) * 122,
        D = dial(A, X, Y, 36, {
          sc: [
            [0, -130, '0'],
            [25, -65, ''],
            [50, 0, '½'],
            [75, 65, ''],
            [100, 130, 'F']
          ],
          mn: 2,
          t: 'TANK ' + t,
          ls: 0.24
        });
      upd.push(s_ => {
        const f = (s_.fq || 17000) / 95680,
          aft = clamp(((CC.cg || 53.5) - 53.5) / 5.5);
        D.set(100 * clamp(i == 10 ? aft * f * 1.6 : i == 8 || i == 9 ? f * 1.4 * (1 - aft) : f * (1.05 - (i % 5) * 0.03)));
      });
      A.tog(X - 18, Y + 50, 1, 1.2);
      A.tog(X + 18, Y + 50, i % 2 ? 1 : -1, 1.2);
    });
    A.sec(432, 6, 420, 560, 'ENGINE OIL / SECONDARY');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        const D = dial(A, 492 + i * 100, 70 + j * 130, 36, {
          sc: [
            [0, -130, '0'],
            [25, -65, ''],
            [50, 0, '50'],
            [75, 65, ''],
            [100, 130, '100']
          ],
          mn: 3,
          t: ['OIL P', 'OIL T', 'FUEL T', 'NOZZLE'][j],
          ls: 0.24
        });
        upd.push(s_ => D.set((s_['e' + (i + 1)] || 0) * [72, 64, 48, 80][j]));
      }
    A.sec(858, 6, 436, 560, 'HYDRAULICS / ELECTRICS');
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        j % 2
          ? A.kor(920 + i * 104, 80 + j * 130, ['GEN', 'BUS', 'PUMP', 'TIE'][i] + ' ' + (j + 1), 'ON', i % 2 ? 'g' : '', 34, 'FAIL')
          : dial(A, 920 + i * 104, 70 + j * 130, 36, {
              sc: [
                [0, -130, '0'],
                [2, -43, '2'],
                [4, 43, '4'],
                [6, 130, '6']
              ],
              mn: 4,
              t: ['GREEN', 'BLUE', 'YELLOW', 'KVA'][i],
              ls: 0.24
            }).set(3.8);
      }
    A.sec(6, 572, 640, 570, 'AIR CONDITIONING / PRESSURISATION');
    for (let i = 0; i < 18; i++)
      i % 3 == 1
        ? dial(A, 66 + (i % 6) * 104, 650 + ((i / 6) | 0) * 180, 38, {
            sc: [
              [0, -130, '0'],
              [5, 0, '5'],
              [10, 130, '10']
            ],
            mn: 5,
            t: ['CAB ALT', 'DIFF', 'DUCT', 'MASS FLOW', 'TEMP', 'RATE'][((i / 3) | 0) % 6],
            ls: 0.22
          }).set(3 + (i % 4))
        : A.knob(66 + (i % 6) * 104, 650 + ((i / 6) | 0) * 180, 16, i * 0.4 - 2);
    A.sec(652, 572, 642, 570, 'INTAKES / FUEL TRANSFER');
    for (let i = 0; i < 40; i++)
      i % 4 == 3
        ? A.knob(700 + (i % 8) * 78, 650 + ((i / 8) | 0) * 100, 13, i * 0.3 - 3)
        : i % 5 == 2
          ? A.kor(700 + (i % 8) * 78, 650 + ((i / 8) | 0) * 100, '', 'ON', i % 3 ? 'g' : 'b', 28, ' ')
          : A.tog(700 + (i % 8) * 78, 650 + ((i / 8) | 0) * 100, i % 2 ? 1 : -1, 2);
    A.done();
    U.pn.push(A.m);
    RS(d, 0.34, 1.0, 0.04, PL(C.pan2, 0.5), 0.7, -0.6, 1.05, -Math.PI / 2, 0, 0, 0.03);
  }
  // ---- ram's horn control wheels
  for (const s of [-1, 1]) {
    const y = new T.Group();
    y.position.set(s * 0.42, -1.05, -0.33);
    y.userData.keep = 1;
    d.add(y);
    add(y, Cyl(0.026, 0.036, 0.62, 22), kM.blk, 0, 0.3, 0);
    RS(y, 0.08, 0.11, 0.08, kM.blk, 0, 0.6, 0.04, 0, 0, 0, 0.03, 0.015);
    const w = new T.Group();
    w.userData.keep = 1;
    w.position.set(0, 0.62, 0.05);
    y.add(w);
    for (const m of [-1, 1]) {
      const p = new T.CatmullRomCurve3(
        [
          [0, 0, 0],
          [m * 0.045, 0.008, 0.002],
          [m * 0.088, -0.006, 0.006],
          [m * 0.118, -0.04, 0.01],
          [m * 0.15, -0.036, 0.012],
          [m * 0.162, 0.01, 0.012],
          [m * 0.156, 0.062, 0.01],
          [m * 0.142, 0.1, 0.004]
        ].map(q => new V3(...q))
      );
      add(w, new T.TubeGeometry(p, 34, 0.0145, 14), kM.blk);
      add(w, Ball(0.0175, 14), kM.blk, m * 0.14, 0.104, 0.003);
      BX(w, 0.016, 0.012, 0.012, kM.red, m * 0.144, 0.094, 0.018);
      RS(w, 0.026, 0.02, 0.012, kM.kn, m * 0.156, 0.05, 0.026, 0, 0, 0, 0.005);
    }
    RS(w, 0.085, 0.06, 0.028, kM.kn, 0, 0.0, 0.026, 0, 0, 0, 0.016, 0.008);
    const gt_ = tex(256, 170, x => {
      x.fillStyle = '#14171a';
      x.fillRect(0, 0, 256, 170);
      x.fillStyle = '#e9ecee';
      sans(x, 40, 700);
      x.textAlign = 'center';
      x.fillText('CONCORDE', 128, 98);
    });
    add(w, new T.PlaneGeometry(0.066, 0.044), new T.MeshStandardMaterial({ map: gt_, roughness: 0.5 }), 0, 0, 0.0265);
    bake(w);
    bake(y);
    (U.yks = U.yks || []).push([y, w]);
  }
  bake(d);
  dkLight(d, U);
  d.traverse(o => {
    if (!o.isMesh) return;
    const b = o.material.isMeshBasicMaterial || o.material.transparent;
    o.castShadow = !b;
    o.receiveShadow = !b;
  });
  let lt = 0;
  U.tick = (s, n, f) => {
    const A = atm(freeOn ? altOf(s) : s.h),
      M_ = s.v / A.a,
      D = {
        M: M_,
        cas: casOf(M_, A.p) * 1.944,
        vmo: M_ > 1.05 ? Math.min(530, casOf(2.04, A.p) * 1.944) : 400,
        al: Math.max(0, (freeOn ? altOf(s) : s.h - plane.S.ext) * 3.2808),
        inc: s.down ? s.p * 57.3 : clamp((s.p - (s.vs || 0) / (197 * Math.max(50, s.v))) * 57.3, -5, 20),
        tat: A.T * (1 + 0.2 * M_ * M_ * 0.92) - 273
      },
      now = performance.now(),
      dt = Math.min(0.1, (now - lt) / 1e3);
    lt = now;
    D.ra = duData(s).ra;
    needM.emissiveIntensity = lerp(0.12, 0.8, n);
    bugM.emissiveIntensity = amM.emissiveIntensity = lerp(0.2, 0.8, n);
    for (const q of upd) q(s, D, dt);
    for (const [o, w] of U.yks) {
      o.rotation.x = 0.02 + s.sy * 0.15;
      w.rotation.z = -s.sx * 1.0;
    }
    if (f || now - (U.t2 || 0) > 90) {
      U.t2 = now;
      const x = gx;
      x.fillStyle = '#050505';
      x.fillRect(0, 0, 1024, 512);
      x.textBaseline = 'middle';
      const T1 = (t, X, Y, w, h, c = '#f4f4ee', z = h * 0.86) => {
        x.fillStyle = c;
        x.textAlign = 'center';
        mono(x, z, 1);
        x.fillText(t, X + w / 2, Y + h * 0.54);
      };
      T1('118.70', 460, 40, 220, 64, '#ffb340');
      T1('0342.0', 700, 40, 220, 64, '#ffb340');
      const nv = freeOn ? navTo(s) : { d: Math.max(0, 1500 - s.d), br: 270 };
      T1((nv.d / 1852).toFixed(1), 0, 120, 300, 60, '#ffb340');
      T1(String(Math.round(nv.br)).padStart(3, '0') + '°', 330, 120, 300, 60, '#ffb340');
      T1(String(Math.round(s.v * 1.944)), 660, 120, 300, 60, '#ffb340');
      T1(String(Math.round((freeOn ? s.fq || 0 : 17000) / 100) * 100), 0, 200, 300, 70);
      T1(M_.toFixed(2), 320, 200, 300, 70);
      T1((nv.d / 1852).toFixed(0), 0, 300, 120, 48);
      T1(M_.toFixed(2), 200, 300, 130, 48);
      T1(String(Math.floor(D.al / 20) * 20).padStart(5, '0'), 400, 300, 200, 56);
      T1(String(Math.round(D.tat)), 600, 300, 130, 48);
      T1(String(Math.round(A.T - 273)), 740, 300, 130, 48);
      const tg = freeOn && !s.down ? casOf(cTarget(s) / A.a, A.p) * 1.944 : cVref(s) * 1.944;
      [String(Math.round(tg)), String(Math.round(nv.br)).padStart(3, '0'), s.pa ? '55000' : '03000', String(Math.round((s.vs || 0) / 100) * 100)].forEach(
        (t, i) => T1(t, i * 200, 400, 196, 56, '#ffb340')
      );
      gt.needsUpdate = true;
    }
  };
  return (decks[key] = S);
}
// what the pointer is over in the cockpit
const _rc = new T.Raycaster();
function deckHit(e) {
  const D = plane && decks[(isC() ? 'conc' : plane.S.id) + qual];
  if (!D || !D.userData.hit || !D.userData.hit.length || cfg.view != 'Cockpit' || mode != 'fly' || paused || over(e)) return null;
  const r = box.getBoundingClientRect();
  dCam.updateMatrixWorld();
  _rc.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), dCam);
  let b = null;
  for (const h of D.userData.hit) {
    h.o.updateWorldMatrix(true, false);
    const q = _rc.intersectObject(h.o, false)[0];
    if (q && (!b || q.distance < b.d)) b = { d: q.distance, h };
  }
  return b && b.h;
}
