// ---------- trees: leaves on cards with soft light close by, a picture of the same tree far away ----------
// a texture with holes. The colour is spread under the holes, so edges stay clean in the distance
const cutT = (w, h, draw, fill) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  draw(x, w, h);
  const d = x.getImageData(0, 0, w, h).data,
    f = new T.Color(fill).convertLinearToSRGB(),
    o = new Uint8Array(d.length);
  f.set(fill);
  const F = [(fill >> 16) & 255, (fill >> 8) & 255, fill & 255];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const s = (j * w + i) * 4,
        t = ((h - 1 - j) * w + i) * 4;
      for (let k = 0; k < 3; k++) o[t + k] = d[s + 3] > 8 ? d[s + k] : F[k];
      o[t + 3] = d[s + 3];
    }
  const t = new T.DataTexture(o, w, h, T.RGBAFormat, T.UnsignedByteType);
  t.colorSpace = T.SRGBColorSpace;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};
// crisp cut-outs that still blend at the edge, a little wind, light through the leaves
const leafLook = (m, sway) => {
  mulU(
    m,
    s =>
      s
        .replace('#include <common>', '#include <common>\nuniform float uT;uniform vec4 wind;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
#ifdef USE_INSTANCING
{vec2 q=instanceMatrix[3].xz;float w=${sway.toFixed(3)}*min(wind.z,26.)*max(position.y,0.)*.06;transformed.x+=w*(sin(uT*1.7+q.x*.31+q.y*.17)+.4*sin(uT*4.1+position.x*2.+q.x));transformed.z+=w*(cos(uT*1.4+q.y*.27)+.4*sin(uT*3.7+position.z*2.+q.y));}
#endif`
        ),
    s =>
      s
        .replace('#include <alphatest_fragment>', 'diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.001)+.5,0.,1.);if(diffuseColor.a<.02)discard;')
        .replace('#include <opaque_fragment>', '#undef OPAQUE\n#include <opaque_fragment>')
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif')
  );
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.uniforms.wind = WU.wind;
  };
  m.alphaToCoverage = true;
  return m;
};
const leafMat = (map, sway, o = {}) => leafLook(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.82, side: T.DoubleSide, alphaTest: 0.35, ...o }), sway);
// builds a mesh from cards: centre, two half axes, normal, shade, part of the texture
const cards = () => {
  const p = [],
    n = [],
    u = [],
    c = [],
    id = [];
  return {
    card(o, a, b, N, s, uv = [0, 0, 1, 1]) {
      const k = p.length / 3;
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ]) {
        p.push(o.x + a.x * x + b.x * y, o.y + a.y * x + b.y * y, o.z + a.z * x + b.z * y);
        n.push(N.x, N.y, N.z);
        u.push(x < 0 ? uv[0] : uv[2], y < 0 ? uv[1] : uv[3]);
        c.push(s, s, s);
      }
      id.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    quad(q, N, s) {
      // q: 4 points with uv
      const k = p.length / 3;
      for (const [x, y, z, U, V] of q) {
        p.push(x, y, z);
        n.push(N.x, N.y, N.z);
        u.push(U, V);
        c.push(s, s, s);
      }
      id.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    geo() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setIndex(id);
      return g;
    }
  };
};
const leafT = cutT(
    256,
    256,
    x => {
      const r = rng(31);
      x.strokeStyle = '#6a5a44';
      x.lineWidth = 2.5;
      for (let i = 0; i < 9; i++) {
        const a = r() * 6.283;
        x.beginPath();
        x.moveTo(128, 128);
        x.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
        x.stroke();
      }
      for (let i = 0; i < 260; i++) {
        const a = r() * 6.283,
          q = Math.pow(r(), 0.6) * 112,
          s = 8 + r() * 9,
          v = 120 + ((r() * 135) | 0);
        x.save();
        x.translate(128 + Math.cos(a) * q, 128 + Math.sin(a) * q);
        x.rotate(r() * 6.283);
        x.fillStyle = `rgb(${v},${v},${(v * 0.86) | 0})`;
        x.beginPath();
        x.moveTo(-s, 0);
        x.quadraticCurveTo(0, -s * 0.75, s, 0);
        x.quadraticCurveTo(0, s * 0.75, -s, 0);
        x.fill();
        x.restore();
      }
    },
    0xb0b098
  ),
  needleT = cutT(
    128,
    256,
    (x, w, h) => {
      // a fir branch seen from above, stem at the bottom
      const r = rng(77);
      x.strokeStyle = '#6e5a42';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(64, h);
      x.lineTo(64, 14);
      x.stroke();
      for (let y = h - 6; y > 8; y -= 2.6)
        for (const s of [-1, 1]) {
          const L = (12 + 46 * Math.sin(clamp((y / h) * 1.05) * Math.PI * 0.62)) * (0.75 + r() * 0.35),
            v = 130 + ((r() * 120) | 0);
          x.strokeStyle = `rgb(${v},${v},${(v * 0.9) | 0})`;
          x.lineWidth = 2.6;
          x.beginPath();
          x.moveTo(64, y);
          x.lineTo(64 + s * L, y - L * 0.55);
          x.stroke();
        }
    },
    0xb0b09c
  ),
  frondT = cutT(
    128,
    256,
    (x, w, h) => {
      const r = rng(5);
      for (let y = h - 26; y > 6; y -= 3.4)
        for (const s of [-1, 1]) {
          const L = 60 * Math.sin(clamp(0.12 + (y / h) * 0.95) * Math.PI) ** 0.6,
            v = 140 + ((r() * 100) | 0);
          x.strokeStyle = `rgb(${v},${v},${(v * 0.72) | 0})`;
          x.lineWidth = 3;
          x.beginPath();
          x.moveTo(64, y);
          x.quadraticCurveTo(64 + s * L * 0.6, y - 16, 64 + s * L, y - 8 - r() * 8);
          x.stroke();
        }
      x.strokeStyle = '#a89a64';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(64, h);
      x.lineTo(64, 6);
      x.stroke();
    },
    0xb0ac80
  );
const barkM = new T.MeshStandardMaterial({ color: 0x5f4d3b, roughness: 0.95 }),
  palmBark = new T.MeshStandardMaterial({ color: 0x8a7a63, roughness: 0.95 }),
  joinG = list => {
    // several plain geometries into one, position and normal only
    const p = [],
      n = [],
      id = [];
    for (const g of list) {
      const b = p.length / 3,
        q = g.index;
      p.push(...g.attributes.position.array);
      n.push(...g.attributes.normal.array);
      if (q) for (let i = 0; i < q.count; i++) id.push(b + q.getX(i));
      else for (let i = 0; i < g.attributes.position.count; i++) id.push(b + i);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setIndex(id);
    return g;
  },
  limb = (a, b, r0, r1, n = 5) => {
    const A = new V3(...a),
      B = new V3(...b),
      g = new T.CylinderGeometry(r1, r0, A.distanceTo(B), n, 1, true),
      m = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()));
    m.setPosition(A.add(B).multiplyScalar(0.5));
    return g.applyMatrix4(m);
  };
// crowns made of several balls of leaves
function broadleaf(seed, balls, trunkH) {
  const r = rng(seed),
    K = cards(),
    up = new V3(0, 1, 0),
    cx = balls.reduce((a, b) => a + b[1], 0) / balls.length,
    y0 = Math.min(...balls.map(b => b[1] - b[3])),
    y1 = Math.max(...balls.map(b => b[1] + b[3]));
  for (const [x, y, z, R, n] of balls)
    for (let i = 0; i < n; i++) {
      const v = 1 - ((i + 0.5) / n) * 1.8,
        a = i * 2.399963 + r(),
        h = Math.sqrt(Math.max(0, 1 - v * v)),
        d = new V3(Math.cos(a) * h, v, Math.sin(a) * h),
        q = R * (0.62 + 0.36 * r()),
        o = new V3(x + d.x * q, y + d.y * q * 0.86, z + d.z * q),
        N = d.clone().add(new V3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9)).normalize(),
        A = new V3().crossVectors(N, Math.abs(N.y) > 0.9 ? new V3(1, 0, 0) : up).normalize(),
        B = new V3().crossVectors(A, N),
        s = R * (0.46 + 0.2 * r()),
        t = r() * 6.283,
        a1 = A.clone().multiplyScalar(Math.cos(t)).addScaledVector(B, Math.sin(t)).multiplyScalar(s),
        b1 = B.clone().multiplyScalar(Math.cos(t)).addScaledVector(A, -Math.sin(t)).multiplyScalar(s),
        L = new V3(o.x, (o.y - cx) * 1.1 + 0.9, o.z).normalize();
      K.card(o, a1, b1, L, lerp(0.8, 2.1, smooth(y0, y1, o.y)) * (0.82 + 0.25 * r()));
    }
  const T0 = [limb([0, -0.4, 0], [0.1, trunkH, 0], 0.42, 0.24, 7)];
  for (const [x, y, z, R] of balls) T0.push(limb([0.08, trunkH - 0.5, 0], [x * 0.8, y - R * 0.2, z * 0.8], 0.19, 0.07, 4));
  return [K.geo(), joinG(T0)];
}
function conifer(seed) {
  const r = rng(seed),
    K = cards(),
    H = 10.4;
  for (let t = 0; t < 9; t++) {
    const y = 1.5 + t * 0.98,
      L = 2.75 * (1 - t / 10.2) + 0.25,
      n = t < 3 ? 7 : t < 6 ? 6 : 5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + t * 0.9 + r() * 0.4,
        c = Math.cos(a),
        s = Math.sin(a),
        w = L * 0.42,
        dr = 0.42 + r() * 0.14,
        k = L * (0.9 + r() * 0.2),
        N = new V3(c * 0.75, 0.75, s * 0.75).normalize();
      K.quad(
        [
          [s * w, y, -c * w, 1, 0],
          [-s * w, y, c * w, 0, 0],
          [c * k - s * w, y - k * dr, s * k + c * w, 0, 1],
          [c * k + s * w, y - k * dr, s * k - c * w, 1, 1]
        ],
        N,
        lerp(0.9, 2, t / 8) * (0.85 + r() * 0.25)
      );
    }
  }
  for (let i = 0; i < 2; i++) {
    const a = i * 1.57,
      c = Math.cos(a) * 0.5,
      s = Math.sin(a) * 0.5;
    K.quad([[-c, 8.8, -s, 0, 0], [c, 8.8, s, 1, 0], [c * 0.2, H + 0.6, s * 0.2, 1, 1], [-c * 0.2, H + 0.6, -s * 0.2, 0, 1]], new V3(0, 1, 0), 1.05);
  }
  return [K.geo(), joinG([limb([0, -0.4, 0], [0, 9.4, 0], 0.27, 0.05, 6)])];
}
// a tall fan palm: thin trunk, a skirt of dead fronds, a round head
function palm(seed, H, lean) {
  const r = rng(seed),
    K = cards(),
    hx = lean;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399963,
      e = lerp(1.15, -0.95, i / 25),
      L = 2.5 + r() * 0.6,
      c = Math.cos(a),
      s = Math.sin(a),
      w = 0.62;
    let x = hx,
      y = H,
      z = 0,
      el = e;
    for (let k = 0; k < 2; k++) {
      const d = L / 2,
        x1 = x + c * Math.cos(el) * d,
        y1 = y + Math.sin(el) * d,
        z1 = z + s * Math.cos(el) * d;
      K.quad(
        [
          [x + s * w, y, z - c * w, 1, k / 2],
          [x - s * w, y, z + c * w, 0, k / 2],
          [x1 - s * w, y1, z1 + c * w, 0, (k + 1) / 2],
          [x1 + s * w, y1, z1 - c * w, 1, (k + 1) / 2]
        ],
        new V3(c * 0.5, 0.8, s * 0.5).normalize(),
        lerp(2, 0.8, i / 25)
      );
      x = x1;
      y = y1;
      z = z1;
      el -= 0.62;
    }
  }
  return [K.geo(), joinG([limb([0, -0.4, 0], [hx * 0.35, H * 0.5, 0], 0.3, 0.22, 7), limb([hx * 0.35, H * 0.5, 0], [hx, H + 0.1, 0], 0.22, 0.17, 7)])];
}
const treeKinds = [],
  lodT = [];
// 0, 1 broadleaf, 2 conifer, 3 palm, 4 shrub
function treeKind(k) {
  if (treeKinds[k]) return treeKinds[k];
  const [G, map, sway, bark] = [
      () => [broadleaf(3, [[0, 5.5, 0, 2.5, 20], [1.5, 4.3, 0.9, 1.75, 12], [-1.4, 4.5, -0.9, 1.7, 12], [0.2, 4.2, -1.6, 1.5, 9]], 3.1), leafT, 1, barkM],
      () => [broadleaf(8, [[0, 6.7, 0, 1.8, 15], [0.6, 5, 0.6, 1.9, 14], [-0.7, 4.2, -0.4, 1.8, 13], [0.3, 3.4, 0.9, 1.4, 8]], 2.8), leafT, 1, barkM],
      () => [conifer(5), needleT, 0.5, barkM],
      () => [palm(12, 13, 0.7), frondT, 0.55, palmBark],
      () => [broadleaf(21, [[0, 0.9, 0, 1.15, 10], [1, 0.7, 0.4, 0.9, 7]], 0.5), leafT, 0.4, barkM]
    ][k](),
    q = (treeKinds[k] = { g: G[0], t: G[1], m: leafMat(map, sway), b: bark });
  // the far picture: the same tree without light, from the side
  q.g.computeBoundingBox();
  const bb = q.g.boundingBox.clone().union(new T.Box3().setFromBufferAttribute(q.t.attributes.position)),
    w = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z) * 1.04,
    y0 = -0.2,
    y1 = bb.max.y * 1.02,
    c = new T.OrthographicCamera(-w, w, y1, y0, 0.1, 60),
    s = new T.Scene(),
    R = new T.WebGLRenderTarget(128, 256, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace, samples: 4 });
  c.position.set(4, 0, 30);
  c.lookAt(0, 0, 0);
  const lm = new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide, alphaTest: 0.4 });
  s.add(new T.Mesh(q.g, lm), new T.Mesh(q.t, new T.MeshBasicMaterial({ color: bark.color })));
  const cc = rn.getClearColor(new T.Color()),
    ca = rn.getClearAlpha();
  rn.setClearColor(0x808074, 0);
  rn.setRenderTarget(R);
  rn.clear();
  rn.render(s, c);
  rn.setRenderTarget(null);
  rn.setClearColor(cc, ca);
  lm.dispose();
  const K = cards();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3,
      C = Math.cos(a) * w,
      S1 = Math.sin(a) * w;
    K.quad([[-C, y0, -S1, 0, 0], [C, y0, S1, 1, 0], [C, y1, S1, 1, 1], [-C, y1, -S1, 0, 1]], new V3(0, 1, 0), 1);
  }
  // light falls on a far tree as on a ball
  const g = K.geo(),
    N = g.attributes.normal,
    P = g.attributes.position;
  for (let i = 0; i < N.count; i++) {
    _a.set(P.getX(i) / w, 0.35 + 0.55 * (P.getY(i) / y1), P.getZ(i) / w).normalize();
    N.setXYZ(i, _a.x, _a.y, _a.z);
  }
  q.f = g;
  q.fm = leafMat(R.texture, 0);
  return q;
}
// list as for instanced(): [x, y, z, turn, size, colour]
// Close groups show leaves and a trunk. The far pictures of a whole neighbourhood are one mesh: first the trees that are far now, then the close ones,
// which only the mirror draws as pictures
function plant(p, k, list, chunk = 450, cast = true) {
  const q = treeKind(k),
    A = new Map();
  for (const m of instChunks(p, q.g, q.m, list, chunk, cast)) {
    const t = new T.InstancedMesh(q.t, q.b, m.count),
      c = m.boundingSphere.center,
      key = Math.floor(c.x / 2200) + '_' + Math.floor(c.z / 2200);
    t.instanceMatrix = m.instanceMatrix;
    t.boundingSphere = m.boundingSphere;
    t.castShadow = cast;
    m.receiveShadow = t.receiveShadow = true;
    m.visible = t.visible = false;
    noMir(m);
    noMir(t);
    p.add(t);
    const o = { m, t, on: 0, v: m.instanceMatrix.version, F: null };
    lodT.push(o);
    A.has(key) ? A.get(key).push(o) : A.set(key, [o]);
  }
  for (const L of A.values()) {
    const n = L.reduce((a, o) => a + o.m.count, 0),
      f = new T.InstancedMesh(q.f, q.fm, n);
    f.instanceMatrix.setUsage(T.DynamicDrawUsage);
    f.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3).setUsage(T.DynamicDrawUsage);
    f.receiveShadow = true;
    f.boundingSphere = L.reduce((a, o) => a.union(o.m.boundingSphere), L[0].m.boundingSphere.clone());
    const F = { f, L, all: n, far: n, old: 1 };
    f.onBeforeRender = (r, s, c) => (f.count = c === mirC || warming ? F.all : F.far);
    for (const o of L) o.F = F;
    p.add(f);
  }
}
const forest = (p, A, B, chunk, cast) => {
  plant(p, 0, A.filter((_, i) => i % 3), chunk, cast);
  plant(p, 1, A.filter((_, i) => !(i % 3)), chunk, cast);
  plant(p, 2, B, chunk, cast);
};
// near groups show leaves, far ones the picture. Mirrors always use the picture
function treeStep() {
  const R = (qual == 'low' ? 90 : qual == 'high' ? 620 : 330) * (60 / cam.fov);
  let old = null;
  for (const q of lodT) {
    const b = q.m.boundingSphere,
      v = q.m.instanceMatrix.version;
    _a.copy(b.center).applyMatrix4(q.m.matrixWorld);
    const on = _a.distanceTo(cam.position) - b.radius < R ? 1 : 0;
    if (on == q.on && v == q.v && !q.F.old) continue;
    q.on = on;
    q.v = v; // a tree was knocked down or put back
    q.m.visible = q.t.visible = !!on;
    q.F.old = 1;
    (old ||= new Set()).add(q.F);
  }
  if (old)
    for (const F of old) {
      const M = F.f.instanceMatrix,
        C = F.f.instanceColor;
      let n = 0;
      F.old = 0;
      for (const on of [0, 1]) {
        for (const { m, on: o } of F.L)
          if (o == on) {
            M.array.set(m.instanceMatrix.array, n * 16);
            if (m.instanceColor) C.array.set(m.instanceColor.array, n * 3);
            n += m.count;
          }
        if (!on) F.far = n;
      }
      M.needsUpdate = C.needsUpdate = true;
    }
}
