// ---------- mirror: the scenery is drawn once more, upside down, for water and wet ground ----------
// Everything in layer 2 is seen by the normal camera only: flat ground, water, rain and other things that never show in a mirror
const NOMIR = 2,
  mirC = new T.PerspectiveCamera(),
  mirQ = { low: 0, medium: 0.42, high: 0.6 },
  _mp = new T.Plane(),
  _mv = new T.Vector4(),
  _mf = new T.Frustum(),
  _mm = new T.Matrix4(),
  mirNone = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
mirNone.needsUpdate = true;
cam.layers.enable(NOMIR);
let mirRT = null,
  mirOn = 0;
const wets = []; // every mesh with a water surface
const noMir = o => (o.layers.set(NOMIR), o);
// height of the mirror in the scene: wet ground when low over a runway in the rain, otherwise the water
function mirY() {
  if (shedOn) return 0;
  if (freeOn) {
    const k = frK(g.fr),
      s = SITES[k];
    if (U.uWx.value.y > 0.05 && g.h < 220) return s.y;
    return k == 'city' || k == 'valley' ? 0 : SEA;
  }
  if (U.uWx.value.y > 0.05 && mode != 'title' && g && g.h < 260) return 0;
  return ocean.visible ? ocean.position.y : 0;
}
function mirSee() {
  if (shedOn) return 1;
  if (U.uWx.value.y > 0.05) return 1;
  if (isOg()) return 0; // OG Water has no mirror
  if (ocean.visible) return 1;
  _mf.setFromProjectionMatrix(_mm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const o of wets) {
    let p = o;
    while (p && p.visible) p = p.parent;
    if (!p && _mf.intersectsObject(o)) return 1;
  }
  return 0;
}
function drawMirror() {
  const k = mirQ[qual];
  cam.updateMatrixWorld();
  const y = mirY();
  mirOn = k > 0 && cam.position.y > y + 0.2 && cam.position.y < 6500 && mirSee() ? 1 : 0;
  U.uMir1.value.x = mirOn;
  if (!mirOn) {
    U.uMir.value = mirNone;
    return;
  }
  const W = Math.max(2, Math.round(rt.width * k)),
    H = Math.max(2, Math.round(rt.height * k));
  if (!mirRT || mirRT.width != W || mirRT.height != H) {
    if (mirRT) mirRT.dispose();
    mirRT = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  }
  // the camera, mirrored in the plane
  const e = cam.matrixWorld.elements;
  _a.set(e[12], 2 * y - e[13], e[14]);
  mirC.position.copy(_a);
  mirC.up.set(e[4], -e[5], e[6]);
  _b.set(_a.x - e[8], _a.y + e[9], _a.z - e[10]);
  mirC.lookAt(_b);
  mirC.near = cam.near;
  mirC.far = cam.far;
  mirC.updateMatrixWorld();
  mirC.matrixWorldInverse.copy(mirC.matrixWorld).invert();
  mirC.projectionMatrix.copy(cam.projectionMatrix);
  U.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirC.projectionMatrix).multiply(mirC.matrixWorldInverse);
  U.uMir1.value.set(1, cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5], H);
  // clip at the plane, so nothing below it shows
  _mp.setFromNormalAndCoplanarPoint(_c.set(0, 1, 0), _b.set(0, y - 0.04, 0)).applyMatrix4(mirC.matrixWorldInverse);
  const c = _mv.set(_mp.normal.x, _mp.normal.y, _mp.normal.z, _mp.constant),
    p = mirC.projectionMatrix.elements,
    q = new T.Vector4((Math.sign(c.x) + p[8]) / p[0], (Math.sign(c.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
  c.multiplyScalar(2 / c.dot(q));
  p[2] = c.x;
  p[6] = c.y;
  p[10] = c.z + 1;
  p[14] = c.w;
  mirC.projectionMatrixInverse.copy(mirC.projectionMatrix).invert();
  const h = haloMat.uniforms.h,
    h0 = h.value,
    d = dome.position.clone();
  U.uMir.value = mirNone;
  h.value = H;
  dome.position.copy(mirC.position);
  rn.shadowMap.autoUpdate = false;
  rn.setRenderTarget(mirRT);
  rn.clear();
  rn.render(sc, mirC);
  rn.shadowMap.autoUpdate = true;
  dome.position.copy(d);
  h.value = h0;
  U.uMir.value = mirRT.texture;
}
