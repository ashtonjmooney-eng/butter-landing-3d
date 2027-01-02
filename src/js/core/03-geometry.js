// ---------- materials and geometry helpers ----------
const mcache = {};
const M = (c, o = {}) => {
  const k = new T.Color(c).getHexString() + JSON.stringify(o);
  return mcache[k] || (mcache[k] = Object.assign(new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o)), { userData: { simple: 1 } }));
};
const glowMat = new T.MeshBasicMaterial({ vertexColors: true }),
  glows = {};
const G = c => glows[c] || (glows[c] = Object.assign(new T.MeshBasicMaterial({ color: c }), { userData: { glow: 1 } }));
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
};
const gc = {},
  memo = (k, f) => gc[k] || (gc[k] = f());
const Box = (w, h, d) => new T.BoxGeometry(w, h, d),
  Cyl = (a, b, h, n = 16, open) => new T.CylinderGeometry(a, b, h, n, 1, !!open),
  Ball = (r, n = 16) => new T.SphereGeometry(r, n, Math.ceil(n / 2)),
  Ico = (r, d = 0) => new T.IcosahedronGeometry(r, d),
  Lathe = (p, n = 24) =>
    new T.LatheGeometry(
      p.map(q => new T.Vector2(q[0], q[1])),
      n
    );
const beam = (p, a, b, w, m, h = w) => {
  const A = new V3(...a),
    B = new V3(...b),
    o = add(p, Box(w, h, A.distanceTo(B)), m);
  o.position.copy(A).add(B).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.clone().sub(A).normalize());
  return o;
};
const rod = (p, a, b, r, m, n = 8) => {
  const A = new V3(...a),
    B = new V3(...b),
    o = add(p, Cyl(r, r, A.distanceTo(B), n), m);
  o.position.copy(A).add(B).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize());
  return o;
};
// Once the graphics chip has a picture, the drawing behind it is dead weight: a third of a gigabyte in all. So it is let go after the upload,
// and made again by itself if three.js ever asks for it once more, for example after a reset of the graphics chip
const PEND = [];
// on a phone a picture goes to the graphics chip soon after it is painted, not when it is first seen: unseen ones would pile up at full size
function sendOff(keep) {
  while (PEND.length > keep) {
    const t = PEND.shift();
    if (t.image.width) rn.initTexture(t);
  }
}
const letGo = (t, again) => {
  let c = t.image;
  if (PHONE) {
    PEND.push(t);
    sendOff(5); // the newest may still get their settings
  }
  Object.defineProperty(t.source, 'data', { get: () => c || (c = again()), set: v => (c = v) });
  t.onUpdate = () => {
    c.width = c.height = 0;
    c = null;
  };
  return t;
};
// the drawing side of a canvas. On a phone it stays in plain memory, which is given back at once
const ctx2 = (c, w, h) => {
  c.width = w;
  c.height = h;
  return c.getContext('2d', PHONE ? { willReadFrequently: true } : undefined);
};
// o.live: a picture that is drawn on again later
const tex = (w, h, draw, o = {}) => {
  const paint = () => {
      const c = document.createElement('canvas');
      const k = !PHONE || o.live || w * h < (PHONE > 1 ? 6e4 : 3e5) ? 1 : PHONE > 1 && w * h > 1e6 ? 0.25 : 0.5,
        x = ctx2(c, w * k, h * k);
      if (k < 1) x.scale(k, k);
      draw(x, w, h);
      return c;
    },
    t = new T.CanvasTexture(paint());
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  if (!o.data) t.colorSpace = T.SRGBColorSpace;
  if (o.rep) t.repeat.set(...o.rep);
  return o.live ? t : letGo(t, paint);
};
const speck = (x, w, h, cols, n, sz) => {
  for (let i = 0; i < n; i++) {
    x.fillStyle = cols[i % cols.length];
    x.fillRect(Math.random() * w, Math.random() * h, sz, sz * (1 + Math.random() * 2));
  }
};
// Many pieces of scenery in one geometry and one draw order. Each order costs the browser and the driver far more time than the triangles in it.
// Before every drawing (main picture, mirror, shadow) it keeps the pieces that this camera can see, the nearest first.
// It borrows the BatchedMesh path of three.js for the multi-draw call. The pieces never move by themselves, so the shader part of it is switched off
for (const k in T.ShaderChunk) T.ShaderChunk[k] = T.ShaderChunk[k].replaceAll('#ifdef USE_BATCHING', '#ifdef PIECES_THAT_MOVE');
const _pm = new T.Matrix4(),
  _pf = new T.Frustum(),
  _pe = new V3();
let warming = 0; // 1 while everything is drawn once before a flight: see warmAll() in main/90-loop.js
class Pieces extends T.Mesh {
  constructor(g, m, parts) {
    super(g, m);
    const n = parts.length;
    this.isBatchedMesh = true;
    this.parts = parts; // [{ a: first index, n: how many, b: box, d: distance }]
    this._multiDrawStarts = new Int32Array(n);
    this._multiDrawCounts = new Int32Array(n);
    this._multiDrawCount = 0;
  }
  pick(c) {
    const P = this.parts,
      S = this._multiDrawStarts,
      N = this._multiDrawCounts,
      z = this.geometry.index.array.BYTES_PER_ELEMENT;
    _pf.setFromProjectionMatrix(_pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).multiply(this.matrixWorld));
    _pe.setFromMatrixPosition(c.matrixWorld).applyMatrix4(_pm.copy(this.matrixWorld).invert());
    for (const q of P) q.d = q.b.distanceToPoint(_pe);
    // almost in order already from the last time, so this is quick
    for (let i = 1; i < P.length; i++) {
      const q = P[i];
      let j = i - 1;
      for (; j >= 0 && P[j].d > q.d; j--) P[j + 1] = P[j];
      P[j + 1] = q;
    }
    let k = 0;
    for (const q of P)
      if (warming || _pf.intersectsBox(q.b)) {
        S[k] = q.a * z;
        N[k++] = q.n;
      }
    return (this._multiDrawCount = k);
  }
  onBeforeRender(r, s, c) {
    this.pick(c);
  }
  onBeforeShadow(r, o, c, sc) {
    this.pick(sc);
  }
}
// merge a tree of static meshes into few draw calls: plain colours become vertex colours; chunks along z keep culling useful
let LODMIN = 0,
  bakeAir = 0, // aircraft and cockpits: clean parts with their own materials
  bakeHook = m => m; // scenery: weathered walls and roofs, set in world/43-ground.js
const clean = f => {
  bakeAir = 1;
  const o = f();
  bakeAir = 0;
  return o;
};
// the plain numbers of an attribute
const flat = a => {
  if (!a.isInterleavedBufferAttribute && !a.normalized) return a.array;
  const o = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) o[i * a.itemSize + k] = a.getComponent(i, k);
  return o;
};
// scenery never changes its shape: once the graphics chip has the numbers, the second copy is let go (after a graphics reset the page loads again)
const gone = function () {
  this.array = new this.array.constructor(0);
};
const once = g => {
  if (!g.boundingSphere) g.computeBoundingSphere();
  // directions and colours need fewer digits than places do
  for (const [k, A, m] of [
    ['normal', Int8Array, 127],
    ['color', Uint16Array, 65535]
  ]) {
    const q = g.attributes[k];
    if (!q || q.itemSize != 3 || q.array.some(x => x > 1)) continue;
    const a = new A(q.count * 4);
    for (let i = 0; i < q.count; i++) {
      for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(q.array[i * 3 + j] * m);
      a[i * 4 + 3] = m;
    }
    g.setAttribute(k, new T.BufferAttribute(a, 4, true));
  }
  for (const k in g.attributes) g.attributes[k].onUpload(gone);
  g.index.onUpload(gone);
};
const bakeMats = {},
  DEC = { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -90, side: T.DoubleSide },
  decalVC = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, ...DEC });
function bake(root, chunk = 0, o = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    bins = new Map(),
    m4 = new T.Matrix4(),
    n3 = new T.Matrix3(),
    drop = [];
  root.traverse(q => {
    if (!q.isMesh || q.isInstancedMesh || q.userData.keep || Array.isArray(q.material)) return;
    let k = q;
    while (k && k !== root) {
      if (k.userData.keep) return;
      k = k.parent;
    }
    if (LODMIN) {
      const g = q.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (g.boundingSphere.radius * q.matrixWorld.getMaxScaleOnAxis() < LODMIN) {
        q.userData.tiny = 1;
      }
    }
    drop.push(q);
  });
  for (const q of drop) {
    if (q.userData.tiny) continue;
    const m = q.material;
    let mat = m,
      col = null;
    if (m.userData.simple && !m.map) {
      const k = ((m.roughness * 20) | 0) + '_' + ((m.metalness * 10) | 0) + (m.flatShading ? 'f' : '') + (bakeAir ? 'a' : '');
      mat =
        bakeMats[k] ||
        (bakeMats[k] = (bakeAir ? q => q : bakeHook)(new T.MeshStandardMaterial({ vertexColors: true, roughness: m.roughness, metalness: m.metalness, flatShading: m.flatShading })));
      col = m.color;
    } else if (m.userData.decal) {
      mat = decalVC;
      col = m.color;
    } else if (m.userData.glow) {
      mat = glowMat;
      col = m.color;
    }
    m4.multiplyMatrices(inv, q.matrixWorld);
    const e = m4.elements,
      cx = chunk ? Math.floor(e[14] / chunk) + '_' + Math.floor(e[12] / (chunk * 1.5)) : 0,
      key = mat.uuid + cx + q.castShadow + q.renderOrder;
    let b = bins.get(key);
    if (!b) bins.set(key, (b = { mat, L: [], nv: 0, ni: 0, cs: q.castShadow, rs: q.receiveShadow, ro: q.renderOrder }));
    const g = q.geometry;
    b.L.push({ g, m: m4.clone(), col });
    b.nv += g.attributes.position.count;
    b.ni += Math.ceil((g.index || g.attributes.position).count / 3) * 3;
  }
  // take the merged meshes out, and the empty groups they leave behind: thousands of them cost time in every frame
  const gone = new Set();
  for (const q of drop) {
    const p = q.parent;
    q.parent = null;
    gone.add(q);
    if (p) p.userData.thin = 1;
  }
  const thin = o => {
    if (o !== root && o.userData.keep) return true;
    if (o.userData.thin || !o.isMesh) {
      delete o.userData.thin;
      if (o.children.length) o.children = o.children.filter(c => !gone.has(c) && (thin(c) || (c.parent = null)));
    } else for (const c of o.children) thin(c);
    return o === root || bakeAir || o.type != 'Group' || o.children.length > 0;
  };
  thin(root);
  // one mesh for each look. With chunks, the pieces stay apart inside it, so what is out of view is still left out
  const looks = new Map();
  for (const b of bins.values()) {
    const k = b.mat.uuid + b.cs + b.ro;
    looks.has(k) ? looks.get(k).push(b) : looks.set(k, [b]);
  }
  for (const L of looks.values()) {
    const b = L[0],
      nv = L.reduce((n, q) => n + q.nv, 0),
      p = new Float32Array(nv * 3),
      nn = new Float32Array(nv * 3),
      u = new Float32Array(nv * 2),
      c = b.mat.vertexColors ? new Float32Array(nv * 3) : null,
      ix = new (nv > 65535 ? Uint32Array : Uint16Array)(L.reduce((n, q) => n + q.ni, 0)),
      g = new T.BufferGeometry(),
      parts = [];
    // the sizes are known, so every point is written once, straight to its place
    let o = 0,
      v = 0;
    for (const q of L) {
      const o0 = o,
        box = new T.Box3();
      let ax = Infinity,
        ay = Infinity,
        az = Infinity,
        bx = -Infinity,
        by = -Infinity,
        bz = -Infinity;
      for (const { g, m, col } of q.L) {
        const P = flat(g.attributes.position),
          N = flat(g.attributes.normal),
          uv = g.attributes.uv && flat(g.attributes.uv),
          gc = !col && c && g.attributes.color,
          C = gc && flat(gc),
          cw = gc && gc.itemSize,
          e = m.elements,
          h = n3.getNormalMatrix(m).elements,
          k = g.attributes.position.count,
          v0 = v;
        for (let i = 0; i < k; i++, v++) {
          const a = i * 3,
            d = v * 3,
            x = P[a],
            y = P[a + 1],
            z = P[a + 2],
            X = e[0] * x + e[4] * y + e[8] * z + e[12],
            Y = e[1] * x + e[5] * y + e[9] * z + e[13],
            Z = e[2] * x + e[6] * y + e[10] * z + e[14],
            r = N[a],
            s = N[a + 1],
            t = N[a + 2],
            R = h[0] * r + h[3] * s + h[6] * t,
            S = h[1] * r + h[4] * s + h[7] * t,
            W = h[2] * r + h[5] * s + h[8] * t,
            l = 1 / (Math.sqrt(R * R + S * S + W * W) || 1);
          p[d] = X;
          p[d + 1] = Y;
          p[d + 2] = Z;
          if (X < ax) ax = X;
          if (Y < ay) ay = Y;
          if (Z < az) az = Z;
          if (X > bx) bx = X;
          if (Y > by) by = Y;
          if (Z > bz) bz = Z;
          nn[d] = R * l;
          nn[d + 1] = S * l;
          nn[d + 2] = W * l;
          if (uv) {
            u[v * 2] = uv[i * 2];
            u[v * 2 + 1] = uv[i * 2 + 1];
          }
          if (c) {
            c[d] = col ? col.r : C ? C[i * cw] : 1;
            c[d + 1] = col ? col.g : C ? C[i * cw + 1] : 1;
            c[d + 2] = col ? col.b : C ? C[i * cw + 2] : 1;
          }
        }
        const I = g.index && g.index.array,
          n = I ? I.length : k,
          det = m.determinant() < 0 ? 1 : 0;
        for (let i = 0; i < n; i += 3) {
          ix[o++] = v0 + (I ? I[i] : i);
          ix[o++] = v0 + (I ? I[i + 1 + det] : i + 1 + det);
          ix[o++] = v0 + (I ? I[i + 2 - det] : i + 2 - det);
        }
      }
      box.min.set(ax, ay, az);
      box.max.set(bx, by, bz);
      parts.push({ a: o0, n: o - o0, b: box, d: 0 });
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(nn, 3));
    g.setAttribute('uv', new T.BufferAttribute(u, 2));
    if (c) g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setIndex(new T.BufferAttribute(ix, 1));
    if (PHONE && !bakeAir) once(g);
    const o2 = L.length > 1 ? new Pieces(g, b.mat, parts) : new T.Mesh(g, b.mat);
    o2.castShadow = b.cs && b.mat !== glowMat;
    o2.receiveShadow = b.rs;
    o2.renderOrder = b.ro;
    o2.matrixAutoUpdate = false;
    if (b.mat.userData.wet || (b.mat.depthWrite === false && b.mat.polygonOffset)) noMir(o2);
    if (b.mat.userData.wet) wets.push(o2);
    root.add(o2);
  }
}
// flat ground layers: painted in order without depth writes, so they never flicker
const decalMats = {};
const lawnC = {};
const lawn = c => {
  if (lawnC[c] !== undefined) return lawnC[c];
  const k = new T.Color(c);
  if (k.g > k.r * 1.15 && k.g > k.b * 1.6) {
    k.r *= 0.5;
    k.g *= 0.52;
    k.b *= 0.42;
  }
  return (lawnC[c] = k.getHex());
};
function decal(p, verts, c, order, mat) {
  if (!mat) c = lawn(c);
  {
    let s = 0;
    for (let i = 0; i < verts.length; i++) {
      const a = verts[i],
        b = verts[(i + 1) % verts.length];
      s += a[0] * b[1] - b[0] * a[1];
    }
    if (s > 0) verts = verts.slice().reverse();
  }
  const g = new T.BufferGeometry(),
    a = [],
    u = [],
    nn = [];
  for (let i = 1; i < verts.length - 1; i++)
    for (const q of [verts[0], verts[i], verts[i + 1]]) {
      a.push(q[0], 0, q[1]);
      u.push(q[0], q[1]);
      nn.push(0, 1, 0);
    }
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = mat || decalMats[c] || (decalMats[c] = Object.assign(new T.MeshStandardMaterial({ color: c, roughness: 0.9, ...DEC }), { userData: { decal: 1 } }));
  const o = new T.Mesh(g, m);
  o.receiveShadow = true;
  o.renderOrder = order;
  noMir(o);
  if (m.userData.wet) wets.push(o);
  p.add(o);
  return o;
}
let edgeOn = 1;
const drect = (p, x, z, w, d, c, order, ry = 0, mat) => {
  const s = Math.sin(ry),
    k = Math.cos(ry),
    q = (a, b) => [x + a * k + b * s, z - a * s + b * k];
  // concrete never ends in a clean line: worn soil and dry grass reach out from its edge in patches
  if (edgeOn && mat === twMat)
    for (const [i, e] of [[0, 1.3], [1, 3.6]]) decal(p, [q(-w / 2 - e, -d / 2 - e), q(-w / 2 - e, d / 2 + e), q(w / 2 + e, d / 2 + e), q(w / 2 + e, -d / 2 - e)], 0, -62 - i, edgeM[i]);
  return decal(p, [q(-w / 2, -d / 2), q(-w / 2, d / 2), q(w / 2, d / 2), q(w / 2, -d / 2)], c, order, mat);
};
function instanced(p, geo, mat, list, cast = true) {
  // list: [x,y,z,ry,scale|[sx,sy,sz],colour]
  if (!list.length) return;
  const m = new T.InstancedMesh(geo, mat, list.length),
    D = new T.Object3D(),
    c = new T.Color();
  list.forEach((q, i) => {
    D.position.set(q[0], q[1], q[2]);
    D.rotation.y = q[3] || 0;
    Array.isArray(q[4]) ? D.scale.set(...q[4]) : D.scale.setScalar(q[4] || 1);
    D.updateMatrix();
    m.setMatrixAt(i, D.matrix);
    if (q[5] !== undefined) m.setColorAt(i, c.set(q[5]));
  });
  m.castShadow = cast;
  m.receiveShadow = true;
  p.add(m);
  m.computeBoundingSphere();
  return m;
}
function instChunks(p, geo, mat, list, chunk = 450, cast = true) {
  const b = {};
  for (const q of list) {
    const k = Math.floor(q[2] / chunk) + '_' + Math.floor(q[0] / chunk);
    (b[k] = b[k] || []).push(q);
  }
  return Object.values(b).map(l => instanced(p, geo, mat, l, cast));
}
// light halos: soft additive points
const haloMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  uniforms: { k: { value: 1 }, h: { value: 800 } },
  vertexShader:
    'attribute vec4 c;varying vec3 vc;uniform float h,k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(c.a*h/-m.z,1.6,90.);vc=c.rgb*k*min(1.,c.a*h/-m.z/1.6+.15);}',
  fragmentShader:
    'varying vec3 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vc*(a*a*.8+smoothstep(.75,1.,a)*2.5),1.);}'
});
function halos(p, list) {
  if (!list.length) return;
  const g = new T.BufferGeometry(),
    a = [],
    c = [],
    k = new T.Color();
  for (const q of list) {
    a.push(q[0], q[1], q[2]);
    k.set(q[3]);
    c.push(k.r, k.g, k.b, q[4] || 1.2);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  g.setAttribute('c', new T.Float32BufferAttribute(c, 4));
  const o = new T.Points(g, haloMat);
  o.renderOrder = 20;
  p.add(o);
  return o;
}
