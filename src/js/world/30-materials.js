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
const terrMat = mulU(
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: grassT, flatShading: true }),
  s => wpos(s).replace('#include <common>', '#include <common>\nattribute float bare;varying float vB;').replace('vW=transformed;', 'vW=transformed;vB=bare;'),
  s =>
    s.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vB;' + NOI).replace(
      '#include <map_fragment>',
      `float dv=length(vViewPosition);vec2 gp=vW.xz;float n1=nn(gp/37.),n2=nn(gp/140.+7.),n3=nn(gp/11.+3.);
// three sizes of the same turf, each turned differently and mixed by noise, so no repeat shows
vec3 g1=texture2D(map,gp/7.5).rgb,g2=texture2D(map,mat2(.79,.61,-.61,.79)*gp/11.3+.37).rgb,g3=texture2D(map,mat2(.31,-.95,.95,.31)*gp/46.).rgb;
vec3 nr=mix(g1,g2,smoothstep(.35,.65,n1)),fr=mix(g3,vec3(.052,.088,.020),smoothstep(500.,2200.,dv)*.8);vec3 tx=mix(nr,fr,smoothstep(35.,260.,dv));tx=mix(tx,sqrt(max(tx*fr,0.)),.35);
float lu=clamp(dot(tx,vec3(.3,.6,.1))/.062,.5,1.75);
tx*=mix(.62,1.42,n2)*mix(.78,1.2,n1)*mix(.9,1.1,n3);tx=mix(tx,tx*vec3(1.5,1.18,.72),smoothstep(.62,.9,nn(gp/63.+19.))*.55);
float gk=(1.-smoothstep(20.,70.,vW.y))*(1.-clamp(vB,0.,1.));vec3 hd=vec3(mix(1.,lu,.62*(1.-smoothstep(900.,5000.,dv)))*mix(.86,1.14,n2));diffuseColor.rgb*=mix(hd,mix(vec3(dot(tx,vec3(.3,.6,.1))),tx,.86)*2.25,gk);`
    )
);
const waterMat = mulU(new T.MeshStandardMaterial({ color: 0x0f4a66, roughness: 0.13, metalness: 0.05, ...DEC }), wpos, s =>
  s
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uNight;uniform vec3 uSkyTop,uSkyLow;' + NOI)
    .replace(
      '#include <normal_fragment_maps>',
      `{vec2 p=vW.xz;float fd=1./(1.+length(vViewPosition)/420.);float e=1.;
vec2 a=p/11.+uT*vec2(.22,.13),b=p/5.3-uT*vec2(.17,.3);float h0=nn(a)+.5*nn(b),hx=nn(a+vec2(.12,0.))+.5*nn(b+vec2(.12,0.)),hz=nn(a+vec2(0.,.12))+.5*nn(b+vec2(0.,.12));
vec3 wn=normalize(vec3((h0-hx)*2.4*fd,1.,(h0-hz)*2.4*fd));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);vec3 V0=normalize(vViewPosition),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),R0=reflect(-V0,normal);float ry=dot(R0,up);if(ry<.04)normal=normalize(V0+normalize(R0+up*(.08-ry)));}`
    )
    .replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(.75,1.35,nn(vW.xz/160.));')
);
const waterD = waterMat.clone();
waterD.depthTest = waterD.depthWrite = true;
waterD.polygonOffset = false;
waterD.onBeforeCompile = waterMat.onBeforeCompile;
waterD.customProgramCacheKey = () => 'waterD';
// facades: greyscale walls tinted per building, separate lit-window layer
const facade = kind => {
  const N = 8,
    sz = 512,
    c = sz / N,
    r = rng(kind * 31 + 7),
    lit = [];
  for (let i = 0; i < N * N; i++) lit.push(r() < 0.36 ? ['#ffd9a0', '#ffe9c8', '#ffc678', '#cfe2ff'][(r() * 4) | 0] : null);
  const dr = (x, k) => {
    x.fillStyle = k == 1 ? '#000' : k == 2 ? 'rgb(0,215,0)' : ['#f2f2f2', '#e9e9e9', '#c9d3dc', '#efe9e0'][kind];
    x.fillRect(0, 0, sz, sz);
    if (!k) speck(x, sz, sz, ['#0000000c', '#ffffff30'], 900, 3);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const [a, b, w, h] = [
            [0.24, 0.2, 0.52, 0.56],
            [0.0, 0.26, 1, 0.46],
            [0.04, 0.05, 0.92, 0.9],
            [0.3, 0.16, 0.4, 0.64]
          ][kind],
          X = (i + a) * c,
          Y = (j + b) * c,
          W = w * c,
          Hh = h * c,
          l = lit[j * N + i];
        if (k == 1) {
          if (l) {
            x.fillStyle = l;
            x.globalAlpha = 0.55 + r() * 0.45;
            x.fillRect(X + 2, Y + 2, W - 4, Hh - 4);
            x.globalAlpha = 1;
          }
        } else if (k == 2) {
          x.fillStyle = 'rgb(0,40,90)';
          x.fillRect(X, Y, W, Hh);
        } else {
          const g = x.createLinearGradient(0, Y, 0, Y + Hh);
          g.addColorStop(0, '#5b7890');
          g.addColorStop(1, '#2b3c4c');
          x.fillStyle = g;
          x.fillRect(X, Y, W, Hh);
          if (kind != 2) {
            x.fillStyle = '#00000030';
            x.fillRect(X, Y, W, 4);
            x.fillStyle = '#ffffffb0';
            x.fillRect(X - 2, Y + Hh, W + 4, 4);
          } else {
            x.fillStyle = '#ffffff30';
            x.fillRect(X, Y, W * 0.3, Hh);
          }
          if (kind == 1 && i % 2) {
            x.fillStyle = '#d5d5d5';
            x.fillRect(X - 3, Y, 6, Hh);
          }
          if (kind == 3) {
            x.fillStyle = '#f5efe4';
            x.fillRect(X - 4, Y - 4, W + 8, 4);
          }
        }
      }
  };
  const o = tex(sz, sz, x => dr(x, 2), { data: 1 }),
    m = new T.MeshStandardMaterial({
      vertexColors: true,
      map: tex(sz, sz, x => dr(x, 0)),
      emissive: 0xffffff,
      emissiveMap: tex(sz, sz, x => dr(x, 1)),
      emissiveIntensity: 0,
      roughnessMap: o,
      metalnessMap: o,
      roughness: 1,
      metalness: 1,
      envMapIntensity: 1.2
    });
  nightCbs.push(n => (m.emissiveIntensity = n * 1.7));
  return m;
};
const FAC = [0, 1, 2, 3].map(facade);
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
// trees: broadleaf and conifer instances
const treeA = (() => {
  const g = new T.Group();
  add(g, Cyl(0.3, 0.45, 3, 5), M(0x8a6a4a), 0, 1.5);
  const w = M(0xffffff, { flatShading: true, roughness: 0.9 });
  add(g, Ico(2.8, 1), w, 0, 4.9);
  add(g, Ico(1.9, 0), w, 1.3, 3.9, 0.9);
  add(g, Ico(1.7, 0), w, -1.2, 4.2, -0.8);
  bake(g);
  return g.children.map(o => o);
})();
const treeB = (() => {
  const g = new T.Group(),
    w = M(0xffffff, { flatShading: true, roughness: 0.9 });
  add(g, Cyl(0.25, 0.35, 2, 5), M(0x8a6a4a), 0, 1);
  for (let i = 0; i < 3; i++) add(g, cone(2.5 - i * 0.65, 3.6, 7), w, 0, 3 + i * 2.1);
  bake(g);
  return g.children.map(o => o);
})();
const forest = (p, A, B) => {
  treeA.forEach(o => instChunks(p, o.geometry, o.material, A));
  treeB.forEach(o => instChunks(p, o.geometry, o.material, B));
};
// cars
const carG = (() => {
  const g = new T.Group(),
    w = M(0xffffff, { roughness: 0.35, metalness: 0.2 });
  add(g, Box(1.9, 0.75, 4.4), w, 0, 0.75);
  add(g, Box(1.7, 0.6, 2.2), M(0x1b2430, { roughness: 0.35, metalness: 0.2 }), 0, 1.4, 0.2);
  for (const a of [-0.9, 0.9])
    for (const b of [-1.4, 1.4]) add(g, Cyl(0.36, 0.36, 0.25, 8), M(0x111111, { roughness: 0.35, metalness: 0.2 }), a, 0.36, b, 0, 0, Math.PI / 2);
  bake(g);
  return g.children[0];
})();
const carCols = [0xd8dde2, 0x23272c, 0xa92a25, 0x2a5b96, 0x8c939b, 0xe8c23a, 0xffffff, 0x3b5d44];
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
