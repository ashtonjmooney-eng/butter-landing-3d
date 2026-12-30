// ---------- weather you can see and hear. Everything is worked out from the state s and the time, so replays show the same weather ----------
// wxClk runs while the flight itself stands still (before the first move, after landing, with the wheel open), so rain never hangs in the air
let wxClk = 0;
const WV = { on: 0, ov: 0, dk: 0, fl: 0, eo: 0, ed: 0, lamp: 0, bn: null, base: null, last: null, snd: null, cy: null, cl: new T.Color(), tc: new T.Color(), v: new V3(), f: new V3() };
// remember what the time of day set, because the weather is laid over it
function wxBase() {
  WV.base = {
    sun: sun.intensity,
    hemi: hemi.intensity,
    hc: hemi.color.clone(),
    top: U.uSkyTop.value.clone(),
    low: U.uSkyLow.value.clone(),
    tint: U.uSunTint.value.clone(),
    fog: sc.fog.color.clone(),
    expo: finalM.uniforms.expo.value,
    glow: glowMat.color.r,
    halo: haloMat.uniforms.k.value
  };
  WV.on = 1;
}
// rain and snow: one box of drops around the camera that stands still in the world and wraps round
const DROPN = 12000,
  dropG = (() => {
    const q = new T.InstancedBufferGeometry(),
      r = rng(77),
      a = new Float32Array(DROPN * 4);
    for (let i = 0; i < a.length; i++) a[i] = r();
    q.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    q.setIndex([0, 1, 2, 0, 2, 3]);
    q.setAttribute('seed', new T.InstancedBufferAttribute(a, 4));
    return q;
  })(),
  dropM = o =>
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: {
        B: { value: new V3(...o.box) },
        off: { value: new V3() },
        ctr: { value: new V3() },
        rel: { value: new V3() },
        w: { value: o.w },
        L: { value: o.L },
        px: { value: 0.001 },
        col: { value: new T.Color() },
        al: { value: 0 },
        t: { value: 0 },
        sw: { value: o.sw }
      },
      vertexShader: `attribute vec4 seed;uniform vec3 B,off,ctr,rel;uniform float w,L,px,t,sw;varying vec2 q;varying float a;
void main(){vec3 p=mod(seed.xyz*B+off,B)-.5*B;vec3 e=abs(p)/B;a=1.-smoothstep(.34,.5,max(e.x,max(e.y,e.z)));
p+=ctr+sw*vec3(sin(t*1.7+seed.w*40.),0.,cos(t*1.3+seed.w*70.));
vec3 h=(viewMatrix*vec4(p,1.)).xyz,k=(viewMatrix*vec4(p-rel*L,1.)).xyz;q=position.xy;
if(h.z>-.7||k.z>-.7){gl_Position=vec4(2.,2.,2.,1.);return;}
vec2 d=h.xy/-h.z-k.xy/-k.z;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec3 m=mix(h,k,position.y);
float W=w*(.7+.6*seed.w),n=px*-m.z;a*=min(1.,W/max(n,1e-5))*smoothstep(1.2,7.,-m.z);W=max(W,n);
m.xy+=vec2(-d.y,d.x)*position.x*W+d*(.5-position.y)*W*2.;gl_Position=projectionMatrix*vec4(m,1.);}`,
      fragmentShader:
        'uniform vec3 col;uniform float al;varying vec2 q;varying float a;void main(){float k=max(0.,1.-q.x*q.x-pow(abs(q.y*2.-1.),3.));gl_FragColor=vec4(col,al*a*k);}'
    }),
  dropMesh = o => {
    const m = new T.Mesh(dropG.clone(), dropM(o));
    m.frustumCulled = false;
    m.renderOrder = 34;
    m.visible = false;
    m.userData.o = o;
    noMir(m);
    sc.add(m);
    return m;
  },
  rainM = dropMesh({ box: [64, 40, 64], w: 0.007, L: 0.017, sw: 0, fall: 9 }),
  snowM = dropMesh({ box: [62, 34, 62], w: 0.03, L: 0.004, sw: 0.25, fall: 1.5 });
const fmod = (a, b) => a - Math.floor(a / b) * b;
function wxDrops(m, amt, s, T1, wait) {
  m.visible = amt > 0.01;
  if (!m.visible) return;
  const o = m.userData.o,
    u = m.material.uniforms,
    f = WV.f.set(0, 0, -1).applyQuaternion(cam.quaternion),
    c = u.ctr.value.copy(cam.position).addScaledVector(f, o.box[0] * 0.36),
    dr = WV.v.set(s.wPx + s.wX * wait, 0, s.wPz + s.wH * wait).applyQuaternion(_Kq);
  u.off.value.set(
    fmod(dr.x - c.x + world.position.x, o.box[0]),
    fmod(-o.fall * T1 - c.y, o.box[1]),
    fmod(dr.z - c.z + world.position.z, o.box[2])
  );
  // speed of a drop as the camera sees it. An outside camera on the runway stands still, all others fly along
  const still = view == 'Runway' || s.crashed,
    air = s.down ? 0 : 1,
    v = still ? 0 : s.v,
    r = u.rel.value.set(Math.sin(s.yaw) * v, 0, Math.cos(s.yaw) * v);
  if (still || !air) r.x += s.wX, (r.z += s.wH);
  r.applyQuaternion(_Kq);
  r.y -= o.fall + (still || s.down ? 0 : s.vs * 0.00508);
  u.t.value = T1;
  u.px.value = (1.15 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, rt.height) * 1.6;
  m.geometry.instanceCount = Math.floor(DROPN * Math.min(1, amt) * (qual == 'low' ? 0.4 : qual == 'high' ? 1 : 0.75));
}
// water on the cockpit windows: drops creep up and outwards in the airflow. Drawn before the flight deck, so only the view gets wet
const wetM = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { t: { value: 0 }, k: { value: 0 }, v: { value: 0 }, asp: { value: 1.6 }, col: { value: new T.Color() } },
    vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform float t,k,v,asp;uniform vec3 col;varying vec2 u;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 lay(float n,float sp){vec2 p=vec2(u.x*asp*(1.-.12*u.y),u.y)*n;float cx=floor(p.x);p.y=p.y*.55-t*sp*(.6+.8*h(vec2(cx,3.)))-h(vec2(cx,9.))*7.;vec2 c=vec2(cx,floor(p.y)),f=p-c-.5;
float r=h(c),on=step(1.-k*.62,h(c+4.7)),z=.07+.13*r;f.x+=(h(c+1.3)-.5)*.6;f.y+=(h(c+2.9)-.5)*.4;f.y*=1.7;
float d=length(f),b=smoothstep(z,z*.55,d),tr=smoothstep(z*.55,0.,abs(f.x))*smoothstep(.75,0.,-f.y)*step(f.y,0.)*.28*v;
return vec2(max(b,tr)*on,on*smoothstep(z*.5,0.,length(f-vec2(-.25,.4)*z)));}
void main(){vec2 a=lay(9.,.05+.5*v),b=lay(17.,.03+.32*v),c=lay(31.,.01+.12*v);float m=max(a.x,max(b.x*.9,c.x*.75)),s=max(a.y,b.y);
gl_FragColor=vec4(mix(col*.62,col*2.1,clamp(s+.25*m,0.,1.)),clamp(m*.34+s*.4,0.,.75));}`
  })
);
wetM.frustumCulled = false;
wetM.renderOrder = 60;
wetM.visible = false;
noMir(wetM);
sc.add(wetM);
// a bolt: a jagged ribbon with side branches, new for every flash
const boltM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ transparent: true, fog: false, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
boltM.frustumCulled = false;
boltM.renderOrder = 33;
boltM.visible = false;
sc.add(boltM);
function boltShape(n, d, a) {
  const r = rng(n * 91 + 5),
    P = [],
    c = Math.cos(a),
    s = Math.sin(a),
    run = (x, y, y1, w, k) => {
      let dir = (r() - 0.5) * 1.2;
      while (y > y1) {
        const q = 26 + r() * 40,
          x2 = x + (dir * 0.45 + (r() - 0.5) * 1.5) * q,
          y2 = y - q,
          w2 = w * 0.965;
        for (const [X, Y] of [[x - w, y], [x + w, y], [x2 + w2, y2], [x - w, y], [x2 + w2, y2], [x2 - w2, y2]]) P.push(s * d + c * X, Y, -c * d + s * X);
        if (k && r() < 0.2) run(x2, y2, y2 - 120 - r() * 240, w * 0.45, 0);
        x = x2;
        y = y2;
        w = w2;
      }
    };
  run(0, 1050, -20, 2.4 + d * 0.0009, 1);
  boltM.geometry.dispose();
  boltM.geometry = new T.BufferGeometry();
  boltM.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3));
}
// the tornado: a turning funnel in two shells and a skirt of dust, in the runway frame
const FOGF = 'uniform vec3 fc;uniform float fn;float fogF(float d){return 1.-exp(-fn*d);}',
  torU = { t: { value: 0 }, k: { value: 0 }, col: { value: new T.Color() }, fc: { value: new T.Color() }, fn: { value: 0 }, h: haloMat.uniforms.h },
  torG = new T.Group(),
  TORP = `vec2 bend(float h){return vec2(sin(h*2.6+t*.42)*70.*h+sin(h*7.-t*.9)*13.,cos(h*2.1+t*.33)*52.*h+cos(h*6.+t*.7)*11.);}float rad(float h){return 13.+34.*h+330.*pow(h,4.5);}`;
for (const [k, al] of [
  [1, 1],
  [1.45, 0.38]
]) {
  const m = new T.Mesh(
    new T.CylinderGeometry(1, 1, 1, 48, 70, true).translate(0, 0.5, 0),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { ...torU, s: { value: k }, al: { value: al } },
      vertexShader: `uniform float t,s;varying vec3 p,n,e;varying float d;${TORP}void main(){float h=position.y,r=rad(h)*s;vec2 b=bend(h);p=vec3(position.x,h,position.z);
vec4 w=modelMatrix*vec4(position.x*r+b.x,h*620.,position.z*r+b.y,1.);n=mat3(modelMatrix)*vec3(position.x,0.,position.z);e=cameraPosition-w.xyz;d=length(e);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform float t,k,al;uniform vec3 col;varying vec3 p,n,e;varying float d;${FOGF}
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
void main(){float a=t*2.6-p.y*9.,c=cos(a),s=sin(a);vec2 r=mat2(c,s,-s,c)*p.xz;float f=nn(r*2.6+vec2(p.y*13.,-p.y*7.-t*.4))*.6+nn(r*6.+vec2(-p.y*31.,p.y*22.-t))*.4;
float g=abs(dot(normalize(n+vec3(0.,1e-4,0.)),normalize(e)));float o=smoothstep(.02,.62,g)*(.55+.6*f)*(1.-smoothstep(.72,1.,p.y))*smoothstep(0.,.02,p.y);
vec3 q=mix(col*mix(.34,1.05,f),fc,fogF(d));gl_FragColor=vec4(q,clamp(o*al*k,0.,.97));}`
    })
  );
  m.frustumCulled = false;
  m.renderOrder = 31 + (k > 1);
  torG.add(m);
}
{
  const N = 900,
    r = rng(5),
    a = new Float32Array(N * 3),
    q = new T.BufferGeometry();
  for (let i = 0; i < N * 3; i++) a[i] = r();
  q.setAttribute('position', new T.BufferAttribute(a, 3));
  const m = new T.Points(
    q,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: torU,
      vertexShader: `uniform float t,h;varying float a,d;varying float z;${TORP}void main(){float y=pow(position.y,2.6),r=16.+120.*pow(position.z,1.6)*(1.-.45*y),g=position.x*6.283+t*(3.4-2.4*position.z);vec2 b=bend(y*.3);
vec4 m=modelViewMatrix*vec4(cos(g)*r+b.x,2.+y*150.,sin(g)*r+b.y,1.);z=fract(position.x*17.);d=length(m.xyz);a=(1.-y)*(1.-.75*position.z);gl_Position=projectionMatrix*m;gl_PointSize=min((z>.9?2.2:26.+30.*z)*h*1.1/max(1.,-m.z),260.);}`,
      fragmentShader: `uniform float k;uniform vec3 col;varying float a,d,z;${FOGF}void main(){float r=length(gl_PointCoord-.5)*2.,o=z>.9?step(r,.8)*.9:pow(max(0.,1.-r),1.5)*.2;gl_FragColor=vec4(mix(col*vec3(.62,.52,.42),fc,fogF(d)),o*a*k);}`
    })
  );
  m.frustumCulled = false;
  m.renderOrder = 33;
  torG.add(m);
}
torG.visible = false;
LF.add(torG);
// a windsock beside the touchdown zone shows the wind on the ground
const socks = [];
function sockMake() {
  const G = new T.Group(),
    P = [];
  rod(G, [0, 0, 0], [0, 7.4, 0], 0.09, sockM[0]);
  add(G, Cyl(0.9, 1, 0.3, 16), sockM[1], 0, 0.15, 0);
  let p = new T.Group();
  p.position.y = 7.1;
  G.add(p);
  for (let i = 0; i < 5; i++) {
    const a = 0.62 - i * 0.075;
    add(p, Cyl(a - 0.075, a, 1.15, 14, true), sockM[2 + (i % 2)], 0, 0, -0.62).rotation.x = -Math.PI / 2;
    P.push(p);
    const n = new T.Group();
    n.position.z = -1.15;
    p.add(n);
    p = n;
  }
  LF.add(G);
  socks.push({ G, P });
}
const sockM = [
  M(0xd9dde0, { metalness: 0.5, roughness: 0.4 }),
  M(0xb9bdb8),
  ...[0xff5a14, 0xf4f4f0].map(color => new T.MeshStandardMaterial({ color, roughness: 0.8, side: T.DoubleSide }))
];
// a pair every 900 m of the runway in use
function wxSock(s, T1) {
  const k = 0.72,
    x = s.wX * k,
    z = s.wH * k,
    v = Math.hypot(x, z),
    up = clamp(v / 8.5),
    fl = Math.min(v, 14) * 0.006,
    n = cvOn ? 0 : 2 * Math.ceil(len / 900); // a ship has none
  while (socks.length < n) sockMake();
  socks.forEach(({ G, P }, j) => {
    const X = j % 2 ? 62 : -62,
      D = 1760 + (j >> 1) * 900,
      t = T1 + j * 3.7;
    G.visible = j < n && Math.abs(D - s.d) < 2200;
    if (!G.visible) return;
    G.position.set(X, Math.max(-2, gndAt(X, D, s.fr)), -D);
    P.forEach((p, i) => {
      if (!i) {
        p.rotation.order = 'YXZ';
        p.rotation.y = v > 0.05 ? Math.atan2(-x, -z) : 0.7;
        p.rotation.x = -lerp(1.25, 0.06, up);
      } else p.rotation.x = -(1 - up) * 0.09;
      p.rotation.x += Math.sin(t * 7 - i * 1.1) * fl * (i ? 1 : 0.5);
      if (i) p.rotation.y = Math.sin(t * 5.3 - i) * fl * 1.4;
    });
  });
}
// puts the weather over the light that the time of day set. s = null: the menu, always fine
function wxDraw(s) {
  // waves, foam and puddles belong to the ground, so they need its place in every weather, a clear sky too
  U.uWx.value.z = world.position.x;
  U.uWx.value.w = world.position.z;
  if (!s && !WV.on) return;
  const B = WV.base,
    A = !s ? 0 : freeOn ? gPos(s, WV.v).y : Math.max(0, s.h),
    k = s ? 1 - smooth(2300, 3400, A) : 0,
    ov = k * (s ? s.wOv : 0),
    dk = k * (s ? s.wDk : 0),
    fo = k * (s ? s.wFo : 0),
    ra = k * (s ? s.wRa : 0),
    sn = k * (s ? s.wSn : 0),
    T1 = s ? s.t + wxClk : 0,
    bolt = boltAt(T1, k * (s ? s.wLi : 0)),
    fl = bolt.f * (calm() ? 0.25 : 1),
    inC = s && freeOn ? Math.exp(-(((A - 2750) / 330) ** 2)) * s.wOv : 0,
    day = 1 - U.uNight.value;
  if (s) wxSock(s, T1);
  else socks.forEach(q => (q.G.visible = false));
  const any = ov + dk + fo + ra + sn + inC > 1e-4;
  if (!any && !WV.on) return;
  WV.on = +any;
  WV.ov = ov;
  WV.dk = dk;
  WV.fl = fl;
  const lum = lerp(0.016, 0.56, day) * (1 - 0.74 * dk),
    c = WV.cl.setRGB(lum * 0.93, lum * 0.985, lum * 1.06).lerp(WV.tc.copy(B.low).multiplyScalar(0.62 * (1 - 0.7 * dk)), 0.28);
  U.uSkyTop.value.copy(B.top).lerp(WV.tc.copy(c).multiplyScalar(0.8), ov * 0.9);
  U.uSkyLow.value.copy(B.low).lerp(c, ov * 0.9);
  U.uSunTint.value.copy(B.tint).multiplyScalar(1 - ov);
  sc.fog.color
    .copy(B.fog)
    .lerp(c, Math.max(ov, inC))
    .multiplyScalar(1 + fl * 1.4);
  sc.fog.near = 0.00016 + fo + inC * 0.03;
  sc.fog.far = inC > 0.01 ? 0.00002 : 0.0022;
  sun.intensity = B.sun * (1 - 0.93 * ov) + fl * 1.2;
  hemi.intensity = B.hemi * (1 + 0.1 * ov) * (1 - 0.5 * dk) + fl * 2.6;
  hemi.color.copy(B.hc).lerp(WV.tc.setRGB(0.86, 0.9, 0.96).multiplyScalar(lerp(0.12, 1, day)), ov * 0.75);
  finalM.uniforms.expo.value = B.expo * (1 + 0.14 * dk);
  const lamp = (WV.lamp = clamp(dk * 1.25 + fo * 260));
  glowMat.color.setScalar(Math.max(B.glow, lerp(B.glow, 2.6, lamp)));
  haloMat.uniforms.k.value = Math.max(B.halo, lerp(B.halo, 1.25, lamp));
  const q = skyMat.uniforms;
  q.ov.value = ov;
  q.oc.value.copy(c);
  q.fc.value.copy(sc.fog.color);
  q.fa.value = Math.max((fo / 0.0022) * Math.exp(-0.0022 * Math.max(0, cam.position.y)), inC * 9);
  q.fl.value = fl * ov;
  q.fd.value.set(Math.sin(bolt.a), Math.cos(bolt.a));
  if (Math.abs(ov - WV.eo) + Math.abs(dk - WV.ed) > 0.14 || (!any && WV.eo + WV.ed > 0)) {
    WV.eo = ov;
    WV.ed = dk;
    envBake();
  }
  // wet or white ground. The runway itself is kept clear of most of the snow
  U.uWx.value.set(sn * 0.94, Math.min(1, ra * 1.5), world.position.x, world.position.z);
  if (s) {
    const a = WV.v.set(0, 0, s.d - 1500).applyMatrix4(_K),
      ax = a.x,
      az = a.z,
      b = WV.f.set(0, 0, -1).applyQuaternion(_Kq);
    U.uRw.value.set(ax, az, b.x, b.z);
    U.uRl.value = len;
  }
  boltM.visible = !!s && fl > 0.02;
  if (boltM.visible) {
    if (WV.bn != bolt.n) boltShape((WV.bn = bolt.n), bolt.d, bolt.a);
    boltM.position.set(cam.position.x, 0, cam.position.z);
    boltM.material.color.setRGB(3.4, 3.8, 5).multiplyScalar(Math.min(1.4, fl * 1.7) * Math.exp(-(fo * 0.5 + 0.00016) * bolt.d));
  }
  torG.visible = !!s && k * s.wTo > 0.02;
  if (torG.visible) {
    const p = torAt(s.t);
    torG.position.set(p.x, gndAt(p.x, p.d, s.fr) - 4, -p.d);
    torU.t.value = T1;
    torU.k.value = k * s.wTo;
    torU.col.value.copy(c).multiplyScalar(0.62);
    torU.fc.value.copy(sc.fog.color);
    torU.fn.value = sc.fog.near * 0.9;
  }
  if (!s) {
    rainM.visible = snowM.visible = wetM.visible = false;
    return;
  }
  wxDrops(rainM, ra, s, T1, wxClk);
  wxDrops(snowM, sn, s, T1, wxClk);
  rainM.material.uniforms.col.value.copy(c).multiplyScalar(1.5 + fl * 2);
  rainM.material.uniforms.al.value = 0.34;
  snowM.material.uniforms.col.value.setRGB(1, 1, 1).multiplyScalar(lerp(0.12, 0.92, day) + fl);
  snowM.material.uniforms.al.value = 0.85;
  wetM.visible = view == 'Cockpit' && !s.crashed && ra > 0.02;
  if (wetM.visible) {
    const w = wetM.material.uniforms;
    w.t.value = T1;
    w.k.value = Math.min(1, ra);
    w.v.value = clamp(s.v / 70);
    w.asp.value = cam.aspect;
    w.col.value.copy(c);
  }
}
// rain on the hull, wind, and thunder that arrives later than its flash
function wxSound(s, on, t, S) {
  if (!WV.snd) {
    const mk = (ty, f, q) => {
      const n = au.createBufferSource(),
        F = au.createBiquadFilter(),
        G = au.createGain();
      n.buffer = noiseB;
      n.loop = true;
      F.type = ty;
      F.frequency.value = f;
      F.Q.value = q;
      G.gain.value = 0;
      n.connect(F).connect(G).connect(vol);
      n.start(0, Math.random() * 2);
      return { F, G };
    };
    WV.snd = { r: mk('highpass', 2600, 0.4), w: mk('bandpass', 420, 2.2) };
  }
  const a = on ? 1 : 0,
    v = Math.hypot(s.wX, s.wH);
  S(WV.snd.r.G.gain, a * s.wRa * (view == 'Cockpit' ? 0.42 : 0.26), 0.3);
  S(WV.snd.w.G.gain, a * clamp((v - 5) / 30) * 0.9, 0.3);
  S(WV.snd.w.F.frequency, 260 + v * 16, 0.3);
  const T1 = s.t + wxClk,
    L = WV.last;
  WV.last = T1;
  if (L === null || T1 <= L || T1 - L > 0.5) return;
  for (const n of [0, 1, 2, 3]) {
    const b = boltAt(T1 - n * 4.2, s.wLi),
      at = b.t0 + b.d / 340;
    if (b.on && at > L && at <= T1) {
      const k = lerp(1.5, 0.45, (b.d - 1100) / 3200);
      if (b.d < 2200) shot('bandpass', 1500, 0.6, k * 0.7, 0.5, { to: 300 });
      shot('lowpass', 150, 0.8, k * 1.5, 3.4, { to: 45 });
    }
  }
}
