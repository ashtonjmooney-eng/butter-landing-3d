// ---------- post ----------
const Q = {
  low: { pr: 1, ms: 0, sn: 1024, sf: 0, bloom: 0, fx: 0 },
  medium: { pr: 1.25, ms: 4, sn: 2048, sf: 1024, bloom: 3, fx: 1 },
  high: { pr: 2, ms: 4, sn: 4096, sf: 2048, bloom: 5, fx: 1 }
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
    uT: U.uT
  },
  `uniform sampler2D s,b;uniform vec2 px;uniform float bk,expo,red,fade,fxaa,tm,night,hk,asp,uT;uniform sampler2D ht;varying vec2 u;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(o*c,0.,1.);}
vec3 g(vec2 p){return texture2D(s,p).rgb;}float L(vec3 c){c=c/(1.+c);return dot(c,vec3(.3,.6,.1));}
void main(){vec2 u0=u,u=u0;if(hk>.01){float m=min(1.,texture2D(ht,u0).r);if(m>.004){vec2 q=u0*vec2(asp,1.);float T=uT*9.;vec2 w=vec2(hn(q*38.+vec2(T*.7,T*2.1))+.5*hn(q*83.+vec2(-T,T*3.3)),hn(q*41.+vec2(-T*.6,T*2.4)+9.)+.5*hn(q*90.+vec2(T,T*3.)))-.75;u=u0+w*m*.015*vec2(1./asp,1.)*hk;}}vec3 c=g(u);if(fxaa>.5){float a=L(g(u+vec2(-px.x,-px.y))),d=L(g(u+vec2(px.x,-px.y))),e=L(g(u+vec2(-px.x,px.y))),f=L(g(u+px)),m=L(c);vec2 v=vec2(-((a+d)-(e+f)),(a+e)-(d+f));float r=1./(min(abs(v.x),abs(v.y))+.008);v=clamp(v*r,-6.,6.)*px;float lo=min(m,min(min(a,d),min(e,f))),hi=max(m,max(max(a,d),max(e,f)));if(hi-lo>.03)c=.5*(g(u-v/6.)+g(u+v/6.));}
if(bk>0.)c+=texture2D(b,u).rgb*bk;c=aces(c*expo);
c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);
vec2 q=u-.5;float r=length(q*vec2(1.08,1.))*1.414;c*=1.-.28*smoothstep(.55,1.05,r);
c=mix(c,vec3(.62,.07,.06),red*smoothstep(.55,1.05,r));c*=1.-fade;
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
c+=(fract(52.98*fract(dot(gl_FragCoord.xy+tm,vec2(.0671,.00584))))-.5)/255.;gl_FragColor=vec4(c,1.);}`
);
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
  if (rt) rt.dispose();
  bl.forEach(b => b.dispose());
  rt = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: q.ms, stencilBuffer: true });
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
function draw() {
  resize();
  rn.info.reset();
  rn.setRenderTarget(rt);
  rn.clear();
  rn.render(sc, cam);
  if (deckSc && deckCam) {
    rn.clearDepth();
    rn.shadowMap.autoUpdate = false;
    if (deckSc.userData.fresh) {
      deckSc.userData.fresh = 0;
      rn.shadowMap.needsUpdate = true;
    }
    rn.render(deckSc, deckCam);
    rn.shadowMap.autoUpdate = true;
  }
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
  pass(finalM, null);
}
// adaptive resolution
// Works on 60-frame averages. If a lower resolution does not help (a 30 Hz screen, a browser limit), it goes back and stays there.
const ad = { n: 0, s: 0, from: 0, ms: 0, cap: 0, ok: 0 };
let fa = 16;
function adapt(ms, ok) {
  if (!ok || ms > 250) {
    ad.n = ad.s = 0;
    return;
  }
  ad.s += ms;
  if (++ad.n < 60) return;
  const a = (fa = ad.s / ad.n),
    mx = Math.min(devicePixelRatio || 1, Q[qual].pr);
  ad.n = ad.s = 0;
  if (ad.from) {
    if (a > ad.ms * 0.93) {
      ratio = ad.from;
      ad.cap = a;
    }
    ad.from = 0;
    if (ad.cap) return;
  }
  if (a > 24 && ratio > 0.65 && !(ad.cap && a < ad.cap * 1.25)) {
    ad.from = ratio;
    ad.ms = a;
    ratio = Math.max(0.65, ratio - 0.2);
    ad.ok = 0;
  } else if (a < 14 && ratio < mx) {
    if (++ad.ok > 3) {
      ratio = Math.min(mx, ratio + 0.1);
      ad.ok = 0;
    }
  } else ad.ok = 0;
}
