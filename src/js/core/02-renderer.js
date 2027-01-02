// ---------- renderer ----------
let rn;
try {
  rn = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('load').textContent =
    'This game needs WebGL, which is turned off or not supported in this browser. Try another browser, or turn on graphics acceleration in its settings.';
  throw e;
}
rn.shadowMap.enabled = true;
rn.shadowMap.type = T.PCFSoftShadowMap;
rn.info.autoReset = false;
rn.autoClear = false;
box.prepend(rn.domElement);
if (PHONE) rn.domElement.addEventListener('webglcontextrestored', () => location.reload());
const sc = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.6, 14000),
  world = new T.Group(),
  LF = new T.Group();
sc.add(world);
LF.matrixAutoUpdate = false;
world.add(LF);
sc.fog = new T.Fog(0xffffff, 0.00016, 0.0022);
const hemi = new T.HemisphereLight(0xcfe4ff, 0x8a7a55, 1),
  sun = new T.DirectionalLight(0xffffff, 3),
  sunFar = new T.DirectionalLight(0, 1);
for (const [l, r] of [
  [sun, 45],
  [sunFar, 520]
]) {
  l.castShadow = true;
  const c = l.shadow.camera;
  Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 2 + 700 });
  l.userData.r = r;
  sc.add(l, l.target);
}
sun.shadow.bias = -0.0002;
sun.shadow.normalBias = 0.03;
sunFar.shadow.bias = -0.0005;
sunFar.shadow.normalBias = 0.8;
sc.add(hemi);
const _q = new T.Quaternion(),
  _a = new V3(),
  _b = new V3(),
  _c = new V3();
// keep the shadow box on whole texels of the scrolling world, so shadows never crawl
function placeSun(l, cx, cy, cz, d, dir) {
  const r = l.userData.r,
    tx = (2 * r) / l.shadow.mapSize.x,
    z = _a.copy(dir),
    x = _b.set(0, 1, 0).cross(z).normalize(),
    y = _c.copy(z).cross(x);
  const wx = cx - world.position.x,
    wy = cy,
    wz = cz - world.position.z,
    px = wx * x.x + wy * x.y + wz * x.z,
    py = wx * y.x + wy * y.y + wz * y.z,
    ox = Math.round(px / tx) * tx - px,
    oy = Math.round(py / tx) * tx - py;
  l.target.position.set(cx + x.x * ox + y.x * oy, cy + x.y * ox + y.y * oy, cz + x.z * ox + y.z * oy);
  l.position.copy(l.target.position).addScaledVector(z, r + 350);
  l.target.updateMatrixWorld();
}
