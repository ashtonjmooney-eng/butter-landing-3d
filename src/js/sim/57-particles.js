// ---------- particles, a pure function of time so they rewind ----------
const MAXP = 2600,
  pg = new T.BufferGeometry(),
  pP = new Float32Array(MAXP * 3),
  pC = new Float32Array(MAXP * 4),
  pS = new Float32Array(MAXP);
pg.setAttribute('position', new T.BufferAttribute(pP, 3));
pg.setAttribute('c', new T.BufferAttribute(pC, 4));
pg.setAttribute('s', new T.BufferAttribute(pS, 1));
const pMat = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  uniforms: { h: haloMat.uniforms.h },
  vertexShader:
    'attribute vec4 c;attribute float s;varying vec4 v;uniform float h;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(s*h*1.1/-m.z,700.);}',
  fragmentShader:
    'varying vec4 v;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=(1.-smoothstep(.1,1.,d));a*=a;gl_FragColor=vec4(v.rgb*a,v.a*a);}'
});
const pts = new T.Points(pg, pMat);
pts.frustumCulled = false;
pts.renderOrder = 30;
LF.add(pts);
const KIND = {
  tyre: [0.78, 0.78, 0.8, 0.5, 2.2, 0.12],
  spin: [0.8, 0.81, 0.84, 0.27, 3.4, 0.1],
  dust: [0.5, 0.42, 0.3, 0.5, 2.6, 0.2],
  mist: [0.9, 0.93, 0.96, 0.16, 2, 0],
  smoke: [0.07, 0.07, 0.075, 0.62, 4.2, -0.3],
  leak: [0.95, 0.97, 1, 0.62, 2.5, -0.2],
  spark: [1, 0.5, 0.12, 0, 0, 9],
  fire: [1, 0.36, 0.07, 0.05, 0.8, -1.5],
  steam: [0.93, 0.94, 0.95, 0.3, 2.6, -0.5]
};
function particles(T_) {
  let n = 0;
  const lit = lerp(1, 0.14, U.uNight.value);
  for (let i = puffs.length - 1; i >= 0 && n < MAXP; i--) {
    const q = puffs[i],
      a = T_ - q.t;
    if (a < 0 || a >= q.life) continue;
    const k = a / q.life,
      K = KIND[q.k],
      dr = q.k == 'spark' ? a : (1 - Math.exp(-a * 1.8)) / 1.8;
    let y = q.y + q.vy * dr - (q.k == 'spark' ? 4.9 * a * a : 0);
    if (q.k == 'spark' && y < partG + 0.08) y = partG + 0.08;
    pP[n * 3] = q.x + q.vx * dr;
    pP[n * 3 + 1] = Math.max(partG + 0.05, y);
    pP[n * 3 + 2] = q.z + q.vz * dr;
    const em = q.k == 'spark' || q.k == 'fire',
      f = em ? (1 - k) * (q.k == 'spark' ? 9 : 1.7) : Math.min(1, a * 9) * (1 - k) * (1 - k) * K[3],
      b = em ? f : f * lit * (0.85 + q.s * 0.3);
    pC[n * 4] = K[0] * b;
    pC[n * 4 + 1] = K[1] * b * (em ? 1 - k * 0.5 : 1);
    pC[n * 4 + 2] = K[2] * b;
    pC[n * 4 + 3] = em ? (q.k == 'fire' ? 0.25 * (1 - k) : 0) : f;
    pS[n] = q.k == 'spark' ? 0.13 + q.s * 0.1 : q.sz * (0.6 + K[4] * Math.sqrt(k));
    n++;
  }
  pg.setDrawRange(0, n);
  for (const k in pg.attributes) pg.attributes[k].needsUpdate = true;
}
