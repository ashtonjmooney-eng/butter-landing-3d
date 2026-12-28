// ---------- world: x across, z = -distance flown. Runway threshold z=-1500 ----------
const TH = -1500;
const noiseN = (x, y) => {
  const h = (a, b) => {
      const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return v - Math.floor(v);
    },
    i = Math.floor(x),
    j = Math.floor(y),
    f = x - i,
    g = y - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g);
  return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
};
const fbmN = (x, y) => noiseN(x, y) * 0.55 + noiseN(x * 2.1 + 5, y * 2.1) * 0.28 + noiseN(x * 4.3, y * 4.3 + 9) * 0.17;
const ridge = (x, y) => {
  let s = 0,
    a = 0.55,
    f = 1;
  for (let i = 0; i < 4; i++) {
    const n = 1 - Math.abs(noiseN(x * f + i * 7, y * f) * 2 - 1);
    s += a * n * n;
    a *= 0.48;
    f *= 2.1;
  }
  return s;
};
// approach-surface height limit: nothing tall near the glide path
const maxH = (x, z) => {
  const s = z + 1440 < 0 ? 0 : z + 1440,
    ax = Math.abs(x),
    hw = 150 + 0.15 * s;
  if (ax >= 470) return 400;
  return Math.min(45, 0.02 * s + 0.143 * Math.max(0, ax - hw) + 3);
};
// turf: thousands of overlapping blades in deep greens, with clumps, bare soil between them and a few fallen leaves. Drawn wrapped, so it tiles
const grassT = (() => {
  const N = 1024,
    r = rng(77),
    t = tex(N, N, x => {
      x.fillStyle = '#22330f';
      x.fillRect(0, 0, N, N);
      x.lineCap = 'round';
      const wrap = (X, Y, m, f) => {
        for (const a of X < m ? [0, N] : X > N - m ? [0, -N] : [0]) for (const b of Y < m ? [0, N] : Y > N - m ? [0, -N] : [0]) f(X + a, Y + b);
      };
      for (let i = 0; i < 150; i++) {
        const X = r() * N,
          Y = r() * N,
          q = 50 + r() * 110,
          c = ['#1a290b', '#30470f', '#3a5218', '#2a3f14'][(r() * 4) | 0];
        wrap(X, Y, q, (a, b) => {
          const g = x.createRadialGradient(a, b, 0, a, b, q);
          g.addColorStop(0, c + '66');
          g.addColorStop(1, c + '00');
          x.fillStyle = g;
          x.fillRect(a - q, b - q, q * 2, q * 2);
        });
      }
      const P = [
        ['#1d2f0c', '#24380f', '#2b4212'],
        ['#33501a', '#3b5a1c', '#456520', '#2f4a1a'],
        ['#54752a', '#628236', '#6f8f3e', '#7f9548']
      ];
      [
        [9000, 3.2, 15],
        [13000, 2.3, 14],
        [4200, 1.6, 12]
      ].forEach(([n, w, l], k) => {
        for (let i = 0; i < n; i++) {
          const X = r() * N,
            Y = r() * N,
            a = r() * 6.283,
            L = l * (0.5 + r()),
            u = X + Math.cos(a) * L,
            v = Y + Math.sin(a) * L,
            bx = (r() - 0.5) * 8;
          x.strokeStyle = P[k][(r() * P[k].length) | 0];
          x.globalAlpha = 0.45 + r() * 0.5;
          x.lineWidth = w * (0.6 + r() * 0.6);
          wrap(X, Y, L + 6, (p, q) => {
            x.beginPath();
            x.moveTo(p, q);
            x.quadraticCurveTo(p + (u - X) / 2 + bx, q + (v - Y) / 2 - bx, p + u - X, q + v - Y);
            x.stroke();
          });
        }
      });
      x.globalAlpha = 1;
      for (let i = 0; i < 26; i++) {
        const X = r() * N,
          Y = r() * N,
          a = r() * 6.283,
          s = 5 + r() * 6;
        wrap(X, Y, 14, (p, q) => {
          x.save();
          x.translate(p, q);
          x.rotate(a);
          x.fillStyle = '#0f1a06aa';
          x.beginPath();
          x.ellipse(1.5, 2, s, s * 0.42, 0, 0, 7);
          x.fill();
          x.fillStyle = ['#a58a3c', '#8a6a2c', '#b9a552', '#7b7f3a', '#96562a'][i % 5];
          x.beginPath();
          x.moveTo(-s, 0);
          x.quadraticCurveTo(0, -s * 0.62, s, 0);
          x.quadraticCurveTo(0, s * 0.62, -s, 0);
          x.fill();
          x.strokeStyle = '#5a431c';
          x.lineWidth = 1;
          x.beginPath();
          x.moveTo(-s, 0);
          x.lineTo(s * 1.3, 0);
          x.stroke();
          x.restore();
        });
      }
    });
  t.anisotropy = 16;
  return t;
})();
const mulU = (m, vs, fs) => {
  m.onBeforeCompile = s => {
    shareU(s);
    s.uniforms.uT = U.uT;
    s.uniforms.uSkyTop = U.uSkyTop;
    s.uniforms.uSkyLow = U.uSkyLow;
    s.uniforms.uNight = U.uNight;
    s.uniforms.uD = U.uD;
    vs && (s.vertexShader = vs(s.vertexShader));
    fs && (s.fragmentShader = fs(s.fragmentShader));
  };
  m.customProgramCacheKey = () => m.uuid;
  return m;
};
const NOI =
  'float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n';
const wpos = s =>
  s
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uD;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvW=transformed;');
// wall geometry with window-sized UVs and vertex tint. ring = convex outline [x,z] about the origin
function walls(ring, y0, y1, col, r) {
  const p = [],
    u = [],
    n = [],
    c = [],
    k = new T.Color(col),
    o = Math.floor(r() * 8) / 8,
    o2 = Math.floor(r() * 8) / 8;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      L = Math.hypot(dx, dz),
      nx = -dz / L,
      nz = dx / L,
      w = Math.max(1, Math.round(L / 3.4)) / 8,
      h = Math.max(1, Math.round((y1 - y0) / 3.5)) / 8;
    const q = [
      [a, y0, 0, 0],
      [b, y0, w, 0],
      [b, y1, w, h],
      [a, y0, 0, 0],
      [b, y1, w, h],
      [a, y1, 0, h]
    ];
    for (const [t, y, uu, vv] of q) {
      p.push(t[0], y, t[1]);
      u.push(uu + o, vv + o2);
      n.push(nx, 0, nz);
      const sh = y == y0 && y0 < 1 ? 0.72 : 1;
      c.push(k.r * sh, k.g * sh, k.b * sh);
    }
  }
  const g = new T.BufferGeometry();
  for (const [nm, a, s] of [
    ['position', p, 3],
    ['uv', u, 2],
    ['normal', n, 3],
    ['color', c, 3]
  ])
    g.setAttribute(nm, new T.Float32BufferAttribute(a, s));
  return g;
}
const capG = (ring, y) => {
  const p = [],
    n = [];
  for (let i = 1; i < ring.length - 1; i++)
    for (const q of [ring[0], ring[i], ring[i + 1]]) {
      p.push(q[0], y, q[1]);
      n.push(0, 1, 0);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  return g;
};
const rectR = (w, d) => [
    [-w / 2, d / 2],
    [w / 2, d / 2],
    [w / 2, -d / 2],
    [-w / 2, -d / 2]
  ],
  ngon = (r, n, a0 = 0, sx = 1, sz = 1) =>
    [...Array(n)].map((_, i) => {
      const a = a0 - (i / n) * Math.PI * 2;
      return [Math.cos(a) * r * sx, Math.sin(a) * r * sz];
    });
const roofM = M(0x55585f),
  roofL = M(0x8b8d90),
  conc = M(0xb9b6ae, { roughness: 0.9 }),
  wallW = M(0xe6e8ea),
  greyM = M(0xaab2bd, { metalness: 0.4, roughness: 0.5 }),
  redM = M(0xd2402a),
  yelM = M(0xf2c230),
  leafs = [0x3d6b2f, 0x4c7c36, 0x5b8a3c, 0x2f5a2a, 0x6d8f3f],
  bark = M(0x6b4a2f);
const cone = (r, h, n) => {
  const g = new T.ConeGeometry(r, h, n).toNonIndexed();
  g.computeVertexNormals();
  return g;
};
// cars
// a real car shape from the side: bonnet, screen, roof, boot. The body takes the paint colour, glass and tyres stay dark
const carG = (() => {
  const g = new T.Group(),
    w = M(0xffffff, { roughness: 0.35, metalness: 0.2 }),
    k = M(0x10151b, { roughness: 0.35, metalness: 0.2 }),
    side = (pts, wd) => {
      const s = new T.Shape();
      pts.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
      const e = new T.ExtrudeGeometry(s, { depth: wd, bevelEnabled: false });
      return e.translate(0, 0, -wd / 2).rotateY(-Math.PI / 2);
    };
  add(g, side([[-2.25, 0.35], [-2.3, 0.8], [-1.75, 0.95], [1.2, 0.98], [2.1, 0.82], [2.25, 0.6], [2.2, 0.35]], 1.8), w);
  add(g, side([[-1.75, 0.94], [-1.15, 1.42], [0.35, 1.44], [1.2, 0.96]], 1.56), k);
  add(g, side([[-1.12, 1.41], [-1, 1.49], [0.2, 1.5], [0.36, 1.43]], 1.46), w);
  for (const a of [-0.82, 0.82]) for (const b of [-1.4, 1.4]) add(g, Cyl(0.33, 0.33, 0.22, 8), k, a, 0.33, b, 0, 0, Math.PI / 2);
  bake(g);
  return g.children[0];
})();
// parked cars, thousands of them: body and cabin only
const carFar = (() => {
  const g = new T.Group();
  add(g, Box(1.8, 0.66, 4.4), M(0xffffff, { roughness: 0.35, metalness: 0.2 }), 0, 0.64);
  add(g, Box(1.55, 0.5, 2.1), M(0x10151b, { roughness: 0.35, metalness: 0.2 }), 0, 1.2, 0.2);
  bake(g);
  return g.children[0];
})();
const carCols = [0xe4e6e8, 0x1c1f23, 0x8c939b, 0xf4f4f2, 0x2b2e33, 0xaeb4b9, 0x5a6067, 0xa92a25, 0x2a4b76, 0xd8d3c6, 0x3b4a44];
class Traffic {
  constructor(p, segs, n, r) {
    this.s = segs.filter(s => Math.hypot(s[2] - s[0], s[3] - s[1]) > 60);
    this.c = [];
    const tot = this.s.reduce((a, s) => a + Math.hypot(s[2] - s[0], s[3] - s[1]), 0);
    if (!this.s.length) return;
    for (let i = 0; i < n; i++) {
      let k = r() * tot,
        j = 0;
      for (; j < this.s.length - 1; j++) {
        const s = this.s[j],
          l = Math.hypot(s[2] - s[0], s[3] - s[1]);
        if (k < l) break;
        k -= l;
      }
      const s = this.s[j],
        L = Math.hypot(s[2] - s[0], s[3] - s[1]),
        d = r() < 0.5 ? 1 : -1;
      this.c.push({ s, L, o: r() * L, v: (8 + r() * 8) * d, a: Math.atan2(s[2] - s[0], s[3] - s[1]), d });
    }
    this.m = new T.InstancedMesh(carG.geometry, carG.material, n);
    const c = new T.Color();
    this.c.forEach((_, i) => this.m.setColorAt(i, c.set(carCols[(r() * carCols.length) | 0])));
    this.m.castShadow = true;
    this.m.frustumCulled = false;
    noMir(this.m);
    p.add(this.m);
    this.D = new T.Object3D();
  }
  step(t) {
    if (!this.m) return;
    this.c.forEach((c, i) => {
      const q = (((c.o + c.v * t) % c.L) + c.L) % c.L,
        ux = (c.s[2] - c.s[0]) / c.L,
        uz = (c.s[3] - c.s[1]) / c.L,
        w = c.d * 2.4;
      this.D.position.set(c.s[0] + ux * q - uz * w, 0.02, c.s[1] + uz * q + ux * w);
      this.D.rotation.y = c.a + (c.d < 0 ? Math.PI : 0);
      this.D.updateMatrix();
      this.m.setMatrixAt(i, this.D.matrix);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
