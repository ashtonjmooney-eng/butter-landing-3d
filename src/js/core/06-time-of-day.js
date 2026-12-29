// ---------- time of day ----------
const day = { top: new T.Color(0x2f74c8), low: new T.Color(0xbcdcf5) },
  dusk = { top: new T.Color(0x35417e), low: new T.Color(0xf0966a) },
  night = { top: new T.Color(0x03060f), low: new T.Color(0x101a30) },
  sunDir = new V3();
const nightCbs = [];
let curHr = 12;
function setTime(hr) {
  curHr = hr;
  const a = ((hr - 6) / 12) * Math.PI,
    el = Math.sin(a),
    k = clamp(el * 3 + 0.25),
    tw = clamp(1 - Math.abs(el) * 2.6),
    nt = 1 - k;
  U.uSkyTop.value
    .copy(night.top)
    .lerp(day.top, k)
    .lerp(dusk.top, tw * 0.7 * k);
  U.uSkyLow.value
    .copy(night.low)
    .lerp(day.low, k)
    .lerp(dusk.low, tw * 0.85 * Math.min(1, k * 1.6));
  U.uSunDir.value.set(Math.cos(a) * 0.95, el, -0.42).normalize();
  U.uSunTint.value.setRGB(1, 0.62, 0.32).multiplyScalar((0.12 + tw * 0.6) * Math.min(1, k * 1.5));
  U.uNight.value = nt;
  const up = Math.max(el, 0.0);
  sunDir.set(Math.cos(a) * 0.95, Math.max(up, 0.28), 0.5).normalize();
  if (k < 0.12) sunDir.set(-0.5, 0.8, 0.35).normalize();
  sun.intensity = k < 0.12 ? 0.8 : lerp(0.6, 4.1, smooth(0, 0.45, el + 0.1));
  sun.color.set(k < 0.12 ? 0x9db8ff : 0xffffff);
  if (k >= 0.12) sun.color.setRGB(1, lerp(0.94, 0.62, tw), lerp(0.86, 0.36, tw));
  sunFar.intensity = 0.0001;
  hemi.intensity = lerp(0.95, 1.6, k);
  hemi.color.copy(U.uSkyLow.value).lerp(new T.Color(0xffffff), 0.3);
  hemi.groundColor.set(0x8c8a78).multiplyScalar(lerp(0.15, 0.7, k));
  sc.fog.color.copy(U.uSkyLow.value).lerp(U.uSkyTop.value, 0.12);
  finalM.uniforms.expo.value = lerp(1.55, 1.02, k);
  glowMat.color.setScalar(lerp(0.75, 2.6, nt));
  haloMat.uniforms.k.value = lerp(0.12, 1.5, smooth(0.1, 0.8, nt));
  nightCbs.forEach(f => f(nt));
  wxBase();
  if (Math.abs(hr - envHr) > 0.24) {
    envHr = hr;
    envBake();
  }
}
// the picture of the sky that lights and reflects in everything
function envBake() {
  const k = clamp(Math.sin(((curHr - 6) / 12) * Math.PI) * 3 + 0.25),
    fl = skyMat.uniforms.fl.value;
  if (!envGround.userData.c) envPlace(envKey);
  const lm = lerp(0.03, 0.95, k) * (1 - 0.55 * WV.ov) * (1 - 0.5 * WV.dk);
  // under an aircraft there is mostly concrete and asphalt: grass alone made every belly olive green
  const gc = envGround.material.color.copy(envGround.userData.c),
    gy = gc.r * 0.3 + gc.g * 0.59 + gc.b * 0.11;
  gc.lerp(WV.tc.setRGB(gy * 1.12, gy * 1.1, gy * 1.06), 0.72).multiplyScalar(lm * 1.25);
  envBand.material.color.copy(U.uSkyLow.value).lerp(WV.tc.setRGB(1, 1, 1), 0.55).multiplyScalar(lm);
  skyMat.uniforms.disc.value = skyMat.uniforms.fl.value = 0;
  const o = envRT;
  envRT = pm.fromScene(envSc, 0.02, 0.1, 200);
  skyMat.uniforms.disc.value = 1;
  skyMat.uniforms.fl.value = fl;
  sc.environment = envRT.texture;
  if (o) o.dispose();
}

