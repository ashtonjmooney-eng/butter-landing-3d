// ---------- post ----------
const Q = {
  low: { pr: 1, ms: 0, sn: 1024, sf: 0, bloom: 0, fx: 0 },
  medium: { pr: 1.25, ms: 4, sn: 2048, sf: 1024, bloom: 3, fx: 1, ao: 1 },
  high: { pr: 2, ms: 4, sn: 4096, sf: 2048, bloom: 5, fx: 1, ao: 1 }
};
let qual = 'medium',
  ratio = 1,
  rt,
  bl = [],
  tMin = 0;
const fsq = new T.Mesh(new T.PlaneGeometry(2, 2)),
  fsS = new T.Scene(),
  fsC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
fsS.add(fsq);
fsq.frustumCulled = false;
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  pp = (u, f, o = {}) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false }, o));
const brightM = pp(
  { s: { value: null }, px: { value: new T.Vector2() } },
  'uniform sampler2D s;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=min(texture2D(s,u+px*vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.)).rgb,vec3(20.));c+=q*smoothstep(1.7,3.2,max(q.r,max(q.g,q.b)));}gl_FragColor=vec4(c*.25,1.);}'
);
const downM = pp(
  { s: { value: null }, px: { value: new T.Vector2() } },
  'uniform sampler2D s;uniform vec2 px;varying vec2 u;void main(){vec3 c=texture2D(s,u).rgb*4.;c+=texture2D(s,u+px).rgb+texture2D(s,u-px).rgb+texture2D(s,u+vec2(px.x,-px.y)).rgb+texture2D(s,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}'
);
const upM = pp(
  { s: { value: null }, px: { value: new T.Vector2() } },
  'uniform sampler2D s;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(s,u+px*vec2(x,y)).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.,1.);}',
  { blending: T.AdditiveBlending, transparent: true }
);
// the finished picture at one place: light, contact shadows, heat, tone, vignette. The glass panels use it too (08-glass.js)
const FINAL_F = `uniform sampler2D s,b,ao;uniform float aok;uniform vec2 px;uniform float bk,expo,red,fade,fxaa,tm,night,hk,asp,uT;uniform sampler2D ht;varying vec2 u;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
vec3 g(vec2 p){return texture2D(s,p).rgb;}float L(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.6,.1));}
vec3 F(vec2 u0){vec2 u=u0;if(hk>.01){float m=min(1.,texture2D(ht,u0).r);if(m>.004){vec2 q=u0*vec2(asp,1.);float T=uT*9.;vec2 w=vec2(hn(q*38.+vec2(T*.7,T*2.1))+.5*hn(q*83.+vec2(-T,T*3.3)),hn(q*41.+vec2(-T*.6,T*2.4)+9.)+.5*hn(q*90.+vec2(T,T*3.)))-.75;u=u0+w*m*.015*vec2(1./asp,1.)*hk;}}vec3 c=g(u);
#ifdef FINAL
if(fxaa>.5){float a=L(g(u+vec2(-px.x,-px.y))),d=L(g(u+vec2(px.x,-px.y))),e=L(g(u+vec2(-px.x,px.y))),f=L(g(u+px)),m=L(c);vec2 v=vec2(-((a+d)-(e+f)),(a+e)-(d+f));float r=1./(min(abs(v.x),abs(v.y))+.008);v=clamp(v*r,-6.,6.)*px;float lo=min(m,min(min(a,d),min(e,f))),hi=max(m,max(max(a,d),max(e,f)));if(hi-lo>.03)c=.5*(g(u-v/6.)+g(u+v/6.));}
#endif
if(aok>0.)c*=mix(1.,texture2D(ao,u).r,aok*(1.-smoothstep(1.2,3.,max(c.r,max(c.g,c.b)))));
if(bk>0.)c+=texture2D(b,u).rgb*bk;c=aces(c*expo);
c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);
vec2 q=u-.5;float r=length(q*vec2(1.08,1.))*1.414;c*=1.-.28*smoothstep(.55,1.05,r);
c=mix(c,vec3(.62,.07,.06),red*smoothstep(.55,1.05,r));c*=1.-fade;
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
return c;}
`;
const finalM = pp(
  {
    s: { value: null },
    b: { value: null },
    bk: { value: 0 },
    px: { value: new T.Vector2() },
    expo: { value: 1 },
    red: { value: 0 },
    fade: { value: 0 },
    fxaa: { value: 0 },
    tm: { value: 0 },
    night: U.uNight,
    ht: { value: null },
    hk: { value: 0 },
    asp: { value: 1.6 },
    ao: { value: null },
    aok: { value: 0 },
    uT: U.uT
  },
  FINAL_F +
    'void main(){vec3 c=F(u);c+=(fract(52.98*fract(dot(gl_FragCoord.xy+tm,vec2(.0671,.00584))))-.5)/255.;gl_FragColor=vec4(c,1.);}',
  { defines: { FINAL: 1 } }
);
// soft contact shadows where surfaces meet. Half resolution, worked out from the depth picture. For the flight deck it uses the deck's own depth
const aoM = pp(
  { z: { value: null }, px: { value: new T.Vector2() }, P: { value: new T.Vector4() }, nf: { value: new T.Vector2() }, R: { value: new T.Vector3() } },
  `uniform highp sampler2D z;uniform vec2 px,nf;uniform vec4 P;uniform vec3 R;varying vec2 u;
float Z(vec2 p){float d=texture2D(z,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 X(vec2 p){p=(floor(p*P.zw)+.5)/P.zw;float d=Z(p);return vec3((p*2.-1.)*d/P.xy,-d);}
void main(){vec3 c=X(u);float D=-c.z;if(D>R.z){gl_FragColor=vec4(1.,1.,0.,1.);return;}
vec3 l=X(u-vec2(px.x,0.)),r=X(u+vec2(px.x,0.)),b=X(u-vec2(0.,px.y)),t=X(u+vec2(0.,px.y));
vec3 dx=abs(l.z-c.z)<abs(r.z-c.z)?c-l:r-c,dy=abs(b.z-c.z)<abs(t.z-c.z)?c-b:t-c;vec3 N=normalize(cross(dx,dy));
float rad=clamp(D*R.y,R.x,R.x*9.),a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;
vec2 s=min(rad/D*P.xy*.5,vec2(.12));
for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;vec2 q=u+vec2(cos(a),sin(a))*s*f;a+=2.399963;vec3 v=X(q)-c;float vv=dot(v,v),vn=dot(v,N)-D*.0012;o+=max(0.,vn)/(vv+rad*rad*.018)*max(0.,1.-vv/(rad*rad))*rad;}
o=clamp(1.-o*.2,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(R.z*.45,R.z,D)),D/R.z,0.,1.);}`
);
const aoB = pp(
  { s: { value: null }, d: { value: new T.Vector2() } },
  'uniform sampler2D s;uniform vec2 d;varying vec2 u;void main(){vec2 c=texture2D(s,u).rg;float a=c.r*.3,w=.3;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(s,u+d*float(i)).rg;float k=(.26-.05*abs(float(i)))*max(0.,1.-abs(q.g-c.g)/(c.g*.06+.0004));a+=q.r*k;w+=k;}gl_FragColor=vec4(a/w,c.g,0.,1.);}'
);
let aoRT = null;
function drawAO(c, r, k, far) {
  const W = rt.width >> 1,
    H = rt.height >> 1;
  if (!aoRT || aoRT[0].width != W || aoRT[0].height != H) {
    if (aoRT) aoRT.forEach(o => o.dispose());
    aoRT = [0, 1].map(() => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false }));
  }
  const u = aoM.uniforms,
    p = c.projectionMatrix.elements;
  u.z.value = rt.depthTexture;
  u.px.value.set(1 / W, 1 / H);
  u.P.value.set(p[0], p[5], rt.width, rt.height);
  u.nf.value.set(c.near, c.far);
  u.R.value.set(r, k, far);
  pass(aoM, aoRT[0]);
  aoB.uniforms.s.value = aoRT[0].texture;
  aoB.uniforms.d.value.set(1 / W, 0);
  pass(aoB, aoRT[1]);
  aoB.uniforms.s.value = aoRT[1].texture;
  aoB.uniforms.d.value.set(0, 1 / H);
  pass(aoB, aoRT[0]);
}
const pass = (m, to) => {
  fsq.material = m;
  rn.setRenderTarget(to);
  rn.render(fsS, fsC);
};
function resize(force) {
  const w = box.clientWidth,
    h = box.clientHeight,
    W = Math.max(2, Math.floor(w * ratio)),
    H = Math.max(2, Math.floor(h * ratio));
  if (!force && rt && rt.width == W && rt.height == H) return;
  rn.setPixelRatio(ratio);
  rn.setSize(w, h);
  const q = Q[qual];
  if (rt) {
    if (rt.depthTexture) rt.depthTexture.dispose();
    rt.dispose();
  }
  bl.forEach(b => b.dispose());
  rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: q.ms });
  if (q.ao) rt.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType, undefined, undefined, undefined, T.NearestFilter, T.NearestFilter);
  bl = [];
  let a = W >> 1,
    b = H >> 1;
  for (let i = 0; i < q.bloom; i++) {
    bl.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: T.HalfFloatType, depthBuffer: false }));
    a >>= 1;
    b >>= 1;
  }
  haloMat.uniforms.h.value = H;
}
function setQuality(q) {
  qual = Q[q] ? q : 'medium';
  const c = Q[qual];
  ratio = Math.min(devicePixelRatio || 1, c.pr);
  sun.shadow.mapSize.set(c.sn, c.sn);
  if (sun.shadow.map) {
    sun.shadow.map.dispose();
    sun.shadow.map = null;
  }
  sunFar.castShadow = c.sf > 0;
  if (c.sf) sunFar.shadow.mapSize.set(c.sf, c.sf);
  if (sunFar.shadow.map) {
    sunFar.shadow.map.dispose();
    sunFar.shadow.map = null;
  }
  resize(true);
}
let deckSc = null,
  deckCam = null;
// three.js smooths the edges (resolves the 4 samples) after every scene it draws. With noSmooth on, it leaves that to the next scene
let noSmooth = false;
{
  const f = rn.shadowMap.render;
  rn.shadowMap.render = (l, s, c) => {
    f.call(rn.shadowMap, l, s, c);
    if (noSmooth) rt.samples = 0;
  };
}
// the 4 samples and the depth of a finished picture are never read again: tell the graphics chip, so it does not write them back to memory
function forget(o, only) {
  const gl = rn.getContext(),
    q = rn.properties.get(o),
    f = q.__webglMultisampledFramebuffer || (only ? q.__webglFramebuffer : null);
  if (!f) return;
  rn.state.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.invalidateFramebuffer(gl.FRAMEBUFFER, only ? [gl.DEPTH_ATTACHMENT] : [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
}
// Where everything is, worked out once for each frame. three.js would do it again for every drawing of the scene (mirror, main picture).
// Hidden groups are skipped: only the group itself is kept up to date, because the distance checks look at it
sc.matrixWorldAutoUpdate = false;
// One material on single, merged and repeated meshes makes three.js work out its shader again at every change between them, dozens of times a frame.
// So each kind gets a copy that is linked to the first one: it follows every change of colour, light or picture, but keeps its own shader
const matKinds = new WeakMap();
let matN = 1e6;
function matFor(o, m) {
  const k = o.isBatchedMesh ? 1 : o.isInstancedMesh ? (o.instanceColor ? 3 : 2) : 0;
  if (!k || Array.isArray(m)) return m;
  let l = matKinds.get(m);
  if (!l) matKinds.set(m, (l = []));
  if (!l[k]) {
    const c = (l[k] = Object.create(m));
    Object.defineProperty(c, 'id', { value: matN++ });
    c.uuid = m.uuid + k;
    c._listeners = {};
    m.addEventListener('dispose', () => c.dispose());
    matKinds.set(c, [, c, c, c]);
  }
  return l[k];
}
function placeAll(o, force) {
  if (o.isMesh && !o.mk) {
    o.mk = 1;
    o.material = matFor(o, o.material);
  }
  if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix);
    else o.matrixWorld.copy(o.matrix);
    o.matrixWorldNeedsUpdate = false;
    force = true;
  }
  if (!o.visible) return;
  const c = o.children;
  for (let i = 0; i < c.length; i++) placeAll(c[i], force);
}
function draw(bareGlass) {
  resize();
  rn.info.reset();
  drawN++;
  seaFollow();
  placeAll(sc, false);
  drawMirror();
  rn.setRenderTarget(rt);
  rn.clear();
  // in the cockpit the flight deck is drawn over the world: the edges are smoothed once, after both
  const two = deckSc && deckCam,
    ms = rt.samples;
  noSmooth = two && ms > 0;
  rn.render(sc, cam);
  noSmooth = false;
  rt.samples = ms;
  if (two) {
    rn.clearDepth();
    rn.shadowMap.autoUpdate = false;
    if (deckSc.userData.fresh) {
      deckSc.userData.fresh = 0;
      rn.shadowMap.needsUpdate = true;
    }
    rn.render(deckSc, deckCam);
    rn.shadowMap.autoUpdate = true;
  }
  forget(rt);
  const n = bl.length;
  if (n) {
    brightM.uniforms.s.value = rt.texture;
    brightM.uniforms.px.value.set(1 / rt.width, 1 / rt.height);
    pass(brightM, bl[0]);
    for (let i = 1; i < n; i++) {
      downM.uniforms.s.value = bl[i - 1].texture;
      downM.uniforms.px.value.set(1 / bl[i - 1].width, 1 / bl[i - 1].height);
      pass(downM, bl[i]);
    }
    for (let i = n - 1; i > 0; i--) {
      upM.uniforms.s.value = bl[i].texture;
      upM.uniforms.px.value.set(1 / bl[i].width, 1 / bl[i].height);
      pass(upM, bl[i - 1]);
    }
  }
  const f = finalM.uniforms;
  f.hk.value = 0;
  f.aok.value = 0;
  if (Q[qual].ao) {
    deckSc && deckCam ? drawAO(deckCam, 0.05, 0.09, 6) : drawAO(cam, 0.7, 0.03, 900);
    f.ao.value = aoRT[0].texture;
    f.aok.value = 0.85;
  }
  if (heatOn > 0.02 && !deckSc && mode != 'title' && Q[qual].fx && !calm()) {
    const w = Math.max(2, rt.width >> 2),
      h = Math.max(2, rt.height >> 2);
    if (!heatRT || heatRT.width != w || heatRT.height != h) {
      if (heatRT) heatRT.dispose();
      heatRT = new T.WebGLRenderTarget(w, h, { depthBuffer: false });
    }
    rn.setRenderTarget(heatRT);
    rn.clear();
    rn.render(heatSc, cam);
    f.ht.value = heatRT.texture;
    f.hk.value = 1;
    f.asp.value = rt.width / rt.height;
  }
  f.s.value = rt.texture;
  f.b.value = n ? bl[0].texture : rt.texture;
  f.bk.value = n ? 0.32 : 0;
  f.px.value.set(1 / rt.width, 1 / rt.height);
  f.fxaa.value = Q[qual].ms ? 0 : 1;
  f.tm.value = performance.now() % 997;
  glassBlur(bareGlass);
  pass(finalM, null);
  glassShow();
}
// adaptive resolution
// Works on 60-frame averages. If a lower resolution does not help (a 30 Hz screen, a browser limit), it goes back and stays there.
// Sharpness follows the speed of the computer. It looks at the middle one of 45 frames, so a single slow frame changes nothing.
// A step that does not make the game faster is taken back: then the graphics chip was not what held it up
const ad = { l: [], from: 0, ms: 0, cap: 0, ok: 0 };
function adapt(ms, ok) {
  if (!ok || ms > 250) {
    ad.l.length = 0;
    return;
  }
  ad.l.push(ms);
  if (ad.l.length < 45) return;
  ad.l.sort((a, b) => a - b);
  // the middle, but frames that come late again and again (every third one) count too
  const a = (fa = Math.max(ad.l[22], (ad.l[22] + ad.l[32]) / 2)),
    mx = Math.min(devicePixelRatio || 1, Q[qual].pr),
    lo = a > 24 ? 0.65 : Math.min(0.85, mx);
  ad.l.length = 0;
  if (ad.from) {
    if (a > ad.ms * 0.95) {
      ratio = ad.from;
      ad.cap = a;
    }
    ad.from = 0;
    if (ad.cap) return;
  }
  if (a > 19 && ratio > lo + 0.01 && !(ad.cap && a < ad.cap * 1.25)) {
    ad.from = ratio;
    ad.ms = a;
    ratio = Math.max(lo, ratio - (a > 30 ? 0.3 : a > 24 ? 0.2 : 0.12));
    ad.ok = 0;
  } else if (a < 14 && ratio < mx) {
    if (++ad.ok > 3) {
      ratio = Math.min(mx, ratio + 0.1);
      ad.ok = 0;
    }
  } else ad.ok = 0;
}
