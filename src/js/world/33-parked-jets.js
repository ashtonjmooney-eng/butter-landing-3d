// ---------- parked airliners: the same models the player flies, merged and instanced, with a lighter copy for the far gates ----------
const HV = {
  A320: { v: 70, w: 2.7, vs: 1.7, tau: 0.8, br: 3.3 },
  A330: { v: 72, w: 2.2, vs: 1.45, tau: 1.15, br: 3.1 },
  B777: { v: 76, w: 2, vs: 1.3, tau: 1.3, br: 3 },
  CONC: { v: 82, w: 1.9, vs: 1.45, tau: 1.25, br: 3.6 },
  A380: { v: 71.5, w: 1.72, vs: 1.18, tau: 1.48, br: 2.9 },
  B747: { v: 77, w: 1.82, vs: 1.24, tau: 1.4, br: 2.95 }
};
const parkKinds = [
    [2, 10],
    [2, 9],
    [0, 12],
    [1, 5],
    [0, 11],
    // on the carrier: the F-14 of the four squadrons, wings swept back
    [4, 20],
    [4, 21],
    [4, 22],
    [4, 23]
  ],
  parkG = new T.Group(),
  parkM = {};
world.add(parkG);
let parkL = [],
  parkKey = '';
const parkPaint = new T.MeshPhysicalMaterial({
  vertexColors: true,
  roughness: 0.36,
  metalness: 0.08,
  clearcoat: 0.65,
  clearcoatRoughness: COAT,
  envMapIntensity: 1.15,
  map: panelTex[0],
  bumpMap: panelTex[1],
  bumpScale: 1.2
});
const parkStill = { x: 0, h: 0, d: 0, p: 0, yaw: 0, roll: 0, t: 0.3, tl: 0, ext: 0, next: 0, rev: 0, sp: 0, spin: 0.4, crashed: 0 };
// far copy: corners closer together than k metres become one, triangles that vanish are dropped
function coarse(b, k) {
  const at = new Map(),
    to = [],
    seen = new Set(),
    out = [];
  for (let i = 0; i < b.p.length; i += 3) {
    const n = Math.abs(b.n[i]) > 0.6 ? (b.n[i] > 0 ? 1 : 2) : b.n[i + 1] > 0 ? 3 : 4,
      q = Math.round(b.p[i] / k) + ',' + Math.round(b.p[i + 1] / k) + ',' + Math.round(b.p[i + 2] / k) + ',' + n;
    if (!at.has(q)) at.set(q, i / 3);
    to.push(at.get(q));
  }
  for (let i = 0; i < b.i.length; i += 3) {
    const [x, y, z] = [to[b.i[i]], to[b.i[i + 1]], to[b.i[i + 2]]];
    if (x == y || y == z || z == x) continue;
    const key = [x, y, z].sort((a, c) => a - c).join();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(x, y, z);
  }
  b.i = out;
}
function parkMerge(kind, min, cut = 0) {
  LODMIN = min;
  const P = clean(() => buildPlane(kind[0], kind[1], 1));
  LODMIN = 0;
  posePlane(P, P.K ? { ...parkStill, sw: 68, en1: 0 } : parkStill, false);
  P.flaps.forEach(o => (o.visible = false));
  P.strobes.forEach(([o]) => (o.visible = false));
  P.root.updateMatrixWorld(true);
  const bins = new Map(),
    v = new V3(),
    n3 = new T.Matrix3(),
    w = new T.Color(1, 1, 1),
    go = o => {
      if (!o.visible) return;
      if (o.isMesh) {
        const m = o.material,
          pt = m.isMeshPhysicalMaterial && m.map === panelTex[0],
          mat = pt ? parkPaint : m,
          col = pt ? m.color : w,
          g = o.geometry,
          p = g.attributes.position,
          n = g.attributes.normal,
          u = g.attributes.uv,
          c = g.attributes.color;
        let b = bins.get(mat);
        if (!b) bins.set(mat, (b = { p: [], n: [], u: [], c: [], i: [] }));
        const base = b.p.length / 3,
          det = o.matrixWorld.determinant() < 0;
        n3.getNormalMatrix(o.matrixWorld);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
          b.p.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize();
          b.n.push(v.x, v.y, v.z);
          b.u.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
          c ? b.c.push(c.getX(i), c.getY(i), c.getZ(i)) : b.c.push(col.r, col.g, col.b);
        }
        const I = g.index,
          N = I ? I.count : p.count;
        for (let i = 0; i < N; i += 3) {
          const q = I ? I.getX(i) : i,
            r = I ? I.getX(i + 1) : i + 1,
            s = I ? I.getX(i + 2) : i + 2;
          det ? b.i.push(base + q, base + s, base + r) : b.i.push(base + q, base + r, base + s);
        }
      }
      o.children.forEach(go);
    };
  go(P.root);
  const out = [];
  for (const [mat, b] of bins) {
    if (cut) coarse(b, cut);
    if (!b.i.length) continue;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
    if (mat.vertexColors) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
    g.setIndex(b.i);
    if (PHONE) once(g);
    const m = new T.InstancedMesh(g, mat, 200);
    m.count = 0;
    m.visible = false;
    m.frustumCulled = false;
    m.castShadow = !mat.isMeshBasicMaterial && min < 0.8;
    m.receiveShadow = true;
    parkG.add(m);
    out.push(m);
  }
  freePlane(P);
  return out;
}
function setParked(list, raw) {
  parkL = list;
  parkKey = '';
  for (const q of list) if (!parkM[q.k]) parkM[q.k] = [parkMerge(parkKinds[q.k], 0), parkMerge(parkKinds[q.k], 0.3), parkMerge(parkKinds[q.k], 0.9), parkMerge(parkKinds[q.k], 0.9, 0.55)];
  if (!raw) for (const q of list) q.m = new T.Matrix4().makeRotationY(q.ry).setPosition(q.x, 0, q.z);
}
const parkF = new T.Frustum(),
  parkS = new T.Sphere(new V3(), 46),
  parkPM = new T.Matrix4(),
  parkV = new V3();
function parkStep() {
  const d = world.position.z,
    near = qual == 'low' ? 150 : qual == 'high' ? 380 : 190;
  parkF.setFromProjectionMatrix(parkPM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  // people, vehicles and bridges show only near the camera
  const far = qual == 'low' ? 400 : qual == 'high' ? 1200 : 620;
  for (const A of freeOn ? Object.values(siteA) : [airport])
    for (const f of (A && A.userData.near) || []) f.visible = parkV.setFromMatrixPosition(f.matrixWorld).distanceTo(cam.position) * (cam.fov / 60) < far;
  let key = '';
  for (const q of parkL) {
    parkS.center.set(q.x + world.position.x, 8 + (q.y || 0), q.z + d);
    const r = parkS.center.distanceTo(cam.position) * (cam.fov / 60);
    // the jets on the carrier are small and full of detail, so they change to the lighter copies sooner
    const f = q.k > 4 ? 0.2 : 1;
    q.l = !parkF.intersectsSphere(parkS) || r > 5200 ? 4 : r < near * f ? 0 : r < (qual == 'high' ? 1200 : 700) * f ? 1 : r < (qual == 'high' ? 2200 : 1100) * f ? 2 : 3;
    key += q.l;
  }
  if (key === parkKey) return;
  parkKey = key;
  for (const k in parkM)
    for (const l of [0, 1, 2, 3]) {
      const a = parkL.filter(q => q.k == k && q.l == l);
      for (const m of parkM[k][l]) {
        a.forEach((q, i) => m.setMatrixAt(i, q.m));
        m.count = a.length;
        m.visible = a.length > 0;
        m.instanceMatrix.needsUpdate = true;
      }
    }
}
