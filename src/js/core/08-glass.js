// ---------- Liquid Glass, drawn by the game itself ----------
// A single CSS backdrop-filter, even on one small button, makes the browser put the whole window together once more in every frame. That cost 8 ms
// a frame, a third of everything. So the game draws the blurred and bent picture under each .lg panel, and the page only adds the rim, tint and text.
// The numbers here are the ones in styles/10-liquid-glass.css and ui/86-liquid-glass.js: change them together.
// The CSS version comes back by itself (body without .glg) when glass lies over other glass, while a list scrolls, and in the hangar's livery melt
const GLV = [1, 2, 8], // how much smaller the picture is before the blur: rim lens, light blur, frosted
  GMAX = 32,
  gls = { on: 0, n: 0, hold: 0, use: [0, 0, 0], rt: [null, null, null], els: document.getElementsByClassName('lg'), box: [] },
  glassHold = ms => (gls.hold = Math.max(gls.hold, performance.now() + ms));
addEventListener('scroll', () => glassHold(250), { capture: true, passive: true });
const glG = new T.InstancedBufferGeometry(),
  glA = {};
glG.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
glG.setIndex([0, 2, 1, 0, 3, 2]);
// centre and half size, corner radii, [scale, lens width, opacity, blur], [saturate, brightness, level], clip box
for (const k of ['aR', 'aQ', 'aK', 'aS', 'aC']) glG.setAttribute(k, (glA[k] = new T.InstancedBufferAttribute(new Float32Array(GMAX * 4), 4).setUsage(T.DynamicDrawUsage)));
const glU = { W: { value: new T.Vector2() }, lv: { value: 0 }, up: { value: 0 } },
  glVS = `attribute vec4 aR,aQ,aK,aS,aC;uniform vec2 W;uniform float lv,up;varying vec4 vR,vQ,vK,vS,vC;varying vec2 vP;
void main(){vR=aR;vQ=aQ;vK=aK;vS=aS;vC=aC;vP=aR.xy+position.xy*(aR.zw+up);vec2 q=vP/W*2.-1.;
gl_Position=lv>0.&&abs(aS.z-lv)>.1?vec4(2.,2.,2.,1.):vec4(q.x,-q.y,0.,1.);}`,
  glP = 'varying vec4 vR,vQ,vK,vS,vC;varying vec2 vP;uniform vec2 W;uniform float lv;vec2 at(vec2 p){return vec2(p.x/W.x,1.-p.y/W.y);}\n',
  glM = (u, f, o = {}) =>
    new T.ShaderMaterial({ uniforms: { ...glU, ...u }, vertexShader: glVS, fragmentShader: f, depthTest: false, depthWrite: false, side: T.DoubleSide, ...o }),
  // the finished picture, a few samples for each small pixel
  glShrink = glM(
    { ...finalM.uniforms, nt: { value: 2 } },
    FINAL_F + glP + 'uniform float nt;void main(){vec3 c=vec3(0.);for(float i=0.;i<nt;i++)for(float j=0.;j<nt;j++)c+=F(at(vP+((vec2(i,j)+.5)/nt-.5)*lv));gl_FragColor=vec4(c/(nt*nt),1.);}'
  ),
  // the blur never looks past the edge of its panel: it mirrors there, as the browser does
  glBlur = glM(
    { s: { value: null }, d: { value: new T.Vector2() } },
    glP +
      `uniform sampler2D s;uniform vec2 d;
void main(){vec2 lo=vR.xy-vR.zw+lv*.5,hi=max(lo,vR.xy+vR.zw-lv*.5),p=clamp(vP,lo,hi);float g=vK.w,w=1.;vec3 c=texture2D(s,at(p)).rgb;
for(int i=1;i<=14;i++){float x=float(i);if(x>g*3.+.5)break;float k=exp(-.5*x*x/(g*g));vec2 a=p+d*x*lv,b=p-d*x*lv;a=min(a,2.*hi-a);b=max(b,2.*lo-b);
c+=(texture2D(s,at(clamp(a,lo,hi))).rgb+texture2D(s,at(clamp(b,lo,hi))).rgb)*k;w+=2.*k;}gl_FragColor=vec4(c/w,1.);}`
  ),
  glShow = glM(
    { s0: { value: null }, s1: { value: null }, s2: { value: null }, px: { value: 1 } },
    glP +
      `uniform sampler2D s0,s1,s2;uniform float px;
void main(){float k=vK.x,B=vK.y;vec2 c=(vP-vR.xy)/k,b=vR.zw/k;float r=c.x<0.?(c.y<0.?vQ.x:vQ.w):(c.y<0.?vQ.y:vQ.z);
vec2 q=abs(c)-(b-r),n;float d;if(q.x>0.&&q.y>0.){float l=max(length(q),1e-4);n=q/l;d=r-l;}else if(q.x>q.y){n=vec2(1.,0.);d=r-q.x;}else{n=vec2(0.,1.);d=r-q.y;}
vec2 e=step(vC.xy,vP)*step(vP,vC.zw);float a=clamp(d*k*px+.5,0.,1.)*vK.z*e.x*e.y;if(a<=0.)discard;
vec2 p=vP;if(B>0.){float t=clamp(1.-d/B,0.,1.);p-=n*sign(c)*(1.-sqrt(max(0.,1.-t*t)))*floor(B*3.2+.5)*.498*k;}
vec2 h=vR.zw-vS.z*.5;p=clamp(p,vR.xy-h,vR.xy+h);p=at(p);
vec3 o=vS.z<1.5?texture2D(s0,p).rgb:vS.z<4.?texture2D(s1,p).rgb:texture2D(s2,p).rgb;
o=clamp(mix(vec3(dot(o,vec3(.213,.715,.072))),o,vS.x),0.,1.);gl_FragColor=vec4(min(o*vS.y,1.),a);}`,
    { transparent: true }
  );
const glQ = new T.Mesh(glG, glShow),
  glS = new T.Scene(),
  glClear = matchMedia('(prefers-reduced-transparency: reduce)');
glQ.frustumCulled = false;
glS.add(glQ);
// where the glass is now, read from the page. Returns 0 when the CSS version has to do it
function glassLook() {
  gls.n = 0;
  if (glClear.matches || performance.now() < gls.hold) return 0;
  const O = box.getBoundingClientRect(),
    B = gls.box,
    plain = document.body.classList.contains('plain');
  gls.use.fill(0);
  let n = 0;
  for (const e of gls.els) {
    const w = e.offsetWidth,
      h = e.offsetHeight;
    if (!w || !h) continue;
    const c = getComputedStyle(e);
    if (c.visibility == 'hidden') continue;
    let op = +c.opacity;
    if (op < 0.004) continue;
    const q = e.getBoundingClientRect();
    let x0 = q.left - O.left,
      y0 = q.top - O.top,
      x1 = q.right - O.left,
      y1 = q.bottom - O.top;
    if (x1 < 0 || y1 < 0 || x0 > O.width || y0 > O.height) continue;
    // what is around it: glass in glass needs nothing, see-through groups and scrolling lists count
    let a = e.parentElement,
      C0 = 0,
      C1 = 0,
      C2 = O.width,
      C3 = O.height;
    for (; a && a !== box; a = a.parentElement) {
      if (a.classList.contains('lg')) break;
      const s = getComputedStyle(a);
      op *= +s.opacity;
      if (s.overflowX != 'visible') {
        const r = a.getBoundingClientRect();
        C0 = Math.max(C0, r.left - O.left);
        C1 = Math.max(C1, r.top - O.top);
        C2 = Math.min(C2, r.right - O.left);
        C3 = Math.min(C3, r.bottom - O.top);
      }
    }
    if ((a && a !== box) || op < 0.004) continue;
    if (n >= GMAX) return 0;
    for (let i = 0; i < n; i++) {
      const b = B[i];
      if (x0 < b[2] - 1 && x1 > b[0] + 1 && y0 < b[3] - 1 && y1 > b[1] + 1) return 0;
    }
    B[n] = [x0, y0, x1, y1];
    let k = (x1 - x0) / w;
    if (c.transform != 'none') {
      const m = new DOMMatrix(c.transform);
      if (Math.abs(m.b) > 1e-3) k = Math.hypot(m.a, m.b);
    }
    const lens = !plain && !e.classList.contains('thick') && e.style.getPropertyValue('--lens') != '',
      thick = e.classList.contains('thick'),
      sg = (plain ? 8 : thick ? 26 : lens ? 2.4 : 7) * k,
      l = sg < 4 ? 0 : sg < 14 ? 1 : 2,
      R = v => Math.min((/%/.test(v) ? (parseFloat(v) / 100) * w : parseFloat(v)) || 0, w / 2, h / 2);
    gls.use[l] = 1;
    glA.aR.setXYZW(n, (x0 + x1) / 2, (y0 + y1) / 2, (w * k) / 2, (h * k) / 2);
    glA.aQ.setXYZW(n, R(c.borderTopLeftRadius), R(c.borderTopRightRadius), R(c.borderBottomRightRadius), R(c.borderBottomLeftRadius));
    glA.aK.setXYZW(n, k, lens ? Math.min(22, h * 0.34) : 0, op, Math.sqrt(Math.max(0.3, (sg / GLV[l]) ** 2 - 0.25)));
    glA.aS.setXYZW(n, plain ? 1.5 : thick ? 1.8 : 1.7, plain || thick ? 1 : 1.04, GLV[l], 0);
    glA.aC.setXYZW(n, C0, C1, C2, C3);
    n++;
  }
  gls.n = n;
  if (n) for (const k in glA) glA[k].needsUpdate = true;
  glG.instanceCount = n;
  return 1;
}
const glPass = (m, to) => {
  glQ.material = m;
  rn.setRenderTarget(to);
  rn.render(glS, fsC);
};
// before the finished picture goes to the screen: the small blurred pictures
function glassBlur(off) {
  const on = off ? 0 : glassLook();
  if (off) gls.n = 0;
  else if (on != gls.on) document.body.classList.toggle('glg', !!(gls.on = on));
  if (!gls.n) return;
  const w = box.clientWidth,
    h = box.clientHeight;
  glU.W.value.set(w, h);
  GLV.forEach((v, i) => {
    if (!gls.use[i]) return;
    const a = Math.ceil(w / v),
      b = Math.ceil(h / v);
    let r = gls.rt[i];
    if (!r || r[0].width != a || r[0].height != b) {
      if (r) r.forEach(o => o.dispose());
      r = gls.rt[i] = [0, 1].map(() => new T.WebGLRenderTarget(a, b, { depthBuffer: false }));
    }
    glU.lv.value = v;
    glU.up.value = v;
    glShrink.uniforms.nt.value = v > 2 ? 4 : 2;
    glPass(glShrink, r[0]);
    glBlur.uniforms.s.value = r[0].texture;
    glBlur.uniforms.d.value.set(1, 0);
    glPass(glBlur, r[1]);
    glBlur.uniforms.s.value = r[1].texture;
    glBlur.uniforms.d.value.set(0, 1);
    glPass(glBlur, r[0]);
    glShow.uniforms['s' + i].value = r[0].texture;
  });
}
function glassShow() {
  if (!gls.n) return;
  glU.lv.value = 0;
  glU.up.value = 0;
  glShow.uniforms.px.value = ratio;
  glPass(glShow, null);
}
