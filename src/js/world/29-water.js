// ---------- water: a simulated sea. Three sets of 48 waves, each as long, as high and as fast as the wind makes it ----------
// Deep water rule: a wave with wave number k (2 pi / length) moves with w = sqrt(9.81 k), so long waves outrun short ones.
// The heights follow the Pierson-Moskowitz spectrum. Everything is a function of the wind and the time, so replay shows the same sea.
const SEAW = 48,
  SEAL = [640, 97, 15.3], // each set repeats after this many metres; the sizes do not fit each other, so no repeat shows
  SEAB = [
    [44, 320],
    [7.6, 44],
    [0.55, 7.6]
  ],
  SEAN = matchMedia('(pointer:coarse)').matches ? 128 : 256;
const seaSets = SEAL.map((L, i) => {
  const r = rng(1912 + i * 77),
    k = [],
    [l0, l1] = SEAB[i],
    K = (2 * Math.PI) / L;
  for (let j = 0; j < SEAW; j++) {
    // lengths spread evenly over the band, directions all round. Rounded so that the tile closes
    const kk = (2 * Math.PI) / (l0 * Math.pow(l1 / l0, (j + r()) / SEAW)),
      a = ((j * 0.618034) % 1) * 6.28318 + r() * 0.3,
      nx = Math.round((Math.cos(a) * kk) / K),
      nz = Math.round((Math.sin(a) * kk) / K) || (nx ? 0 : 1),
      m = Math.hypot(nx, nz) * K;
    k.push(new T.Vector4(nx * K, nz * K, r() * 6.28318, Math.sqrt(9.81 * m)));
  }
  const mk = min => new T.WebGLRenderTarget(SEAN, SEAN, { type: T.HalfFloatType, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, depthBuffer: false, anisotropy: min });
  return { L, k, dl: Math.log(l1 / l0), a: new Float32Array(SEAW), d: mk(1), s: mk(16), sg: 0 };
});
const seaCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  seaU = { k: { value: null }, a: { value: null }, L: { value: 1 }, t: { value: 0 }, ig: { value: 1 } },
  seaPass = body =>
    new T.ShaderMaterial({
      uniforms: seaU,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 q;uniform vec4 k[${SEAW}];uniform float a[${SEAW}],L,t,ig;void main(){vec2 p=q*L;${body}}`
    }),
  // where each point of the surface goes: water moves in circles, so crests are sharp and troughs are wide
  seaD = seaPass(`vec3 d=vec3(0.);for(int i=0;i<${SEAW};i++){vec4 w=k[i];float f=dot(w.xy,p)+w.z-mod(w.w*t,6.2831853);d+=a[i]*vec3(-w.xy/length(w.xy)*sin(f),cos(f)).xzy;}gl_FragColor=vec4(d,1.);`),
  // slope, its square (for the roughness of far water) and how squeezed the crest is, now and a moment ago (foam lives on for a while)
  seaS = seaPass(`vec2 s=vec2(0.),j=vec2(0.);float c1=0.,c2=0.;
for(int i=0;i<${SEAW};i++){vec4 w=k[i];float A=a[i],l=length(w.xy),f=dot(w.xy,p)+w.z-mod(w.w*t,6.2831853),c=cos(f);s-=A*w.xy*sin(f);j-=A*w.xy*w.xy/l*c;c1+=A*l*cos(f+w.w*.8);c2+=A*l*cos(f+w.w*1.9);}
s/=max(vec2(.4),1.+j);gl_FragColor=vec4(s,dot(s,s),max(-(j.x+j.y),max(c1*.82,c2*.62))*ig);`),
  seaSc = new T.Scene(),
  seaQ = new T.Mesh(new T.PlaneGeometry(2, 2), seaD);
seaQ.frustumCulled = false;
seaSc.add(seaQ);
// wave heights for a wind of U metres per second blowing towards (dx, dz). cap: the highest sea allowed, in metres
let seaKey = '';
function seaWind(U1, dx, dz, cap) {
  const key = [U1.toFixed(2), dx.toFixed(3), dz.toFixed(3), cap].join();
  if (key == seaKey) return;
  seaKey = key;
  // a strong wind near land has little room to work in: the sea gets steep, not endlessly long
  const want = Math.min(cap, (0.21 * U1 * U1) / 9.81),
    kp = Math.max(9.81 / (U1 * U1), 6.28318 / (19 * want));
  let m0 = 0;
  for (const q of seaSets)
    for (let j = 0; j < SEAW; j++) {
      const w = q.k[j],
        k = Math.hypot(w.x, w.y),
        c = (w.x * dx + w.y * dz) / k,
        // most energy runs with the wind, almost none against it
        D = c > 0 ? 0.6366 * c * c * 0.97 + 0.005 : 0.005,
        S = 0.00405 * Math.pow(k, -3) * Math.exp(-1.25 * Math.pow(kp / k, 2)) * D * k * q.dl * 6.28318;
      q.a[j] = Math.sqrt((2 * S) / SEAW);
      m0 += S / SEAW;
    }
  // a low swell from far away is always there
  const f = Math.min(2.2, want / (4 * Math.sqrt(m0) + 1e-6));
  let hs = 0;
  seaSets.forEach((q, i) => {
    let s = 0;
    for (let j = 0; j < SEAW; j++) {
      const w = q.k[j],
        k = Math.hypot(w.x, w.y);
      if (i < 2) q.a[j] *= f;
      if (!i) q.a[j] += 0.035 * Math.exp(-((((6.28318 / k - 120) / 60) ** 2))) * Math.max(0, (w.x * 0.5 + w.y * 0.85) / k);
      s += (q.a[j] * k) ** 2 / 2;
      hs += q.a[j] ** 2 / 2;
    }
    q.sg = Math.sqrt(s) + 1e-5;
  });
  WU.hs.value = 4 * Math.sqrt(hs);
  WU.sgm.value.set(seaSets[0].sg, seaSets[1].sg);
  // share of the sea that breaks white (Monahan), and how extreme a crest must be for that
  const cov = Math.min(0.32, 3.84e-6 * Math.pow(U1, 3.41));
  WU.brk.value.set(cov, Math.max(0.6, Math.sqrt(-2 * Math.log(Math.max(cov, 1e-6))) - 0.8));
}
function seaDraw(t) {
  const rt0 = rn.getRenderTarget(),
    au = rn.autoClear;
  rn.autoClear = false;
  seaU.t.value = t;
  for (const q of seaSets) {
    seaU.k.value = q.k;
    seaU.a.value = q.a;
    seaU.L.value = q.L;
    seaU.ig.value = 1 / q.sg;
    for (const [m, r] of [
      [seaD, q.d],
      [seaS, q.s]
    ]) {
      if (m == seaD && q == seaSets[2]) continue;
      seaQ.material = m;
      m.uniformsNeedUpdate = true;
      rn.setRenderTarget(r);
      rn.render(seaSc, seaCam);
    }
  }
  rn.setRenderTarget(rt0);
  rn.autoClear = au;
}
// lacy foam: bubbles between the strands, tiles too
const foamT = (() => {
  const N = 256,
    r = rng(88),
    d = new Uint8Array(N * N),
    F = new Float32Array(N * N);
  for (const [n, a] of [
    [9, 0.5],
    [21, 0.32],
    [44, 0.18]
  ]) {
    const P = [];
    for (let i = 0; i < n * n; i++) P.push([((i % n) + r()) / n, (((i / n) | 0) + r()) / n]);
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = i / N,
          y = j / N,
          cx = (x * n) | 0,
          cy = (y * n) | 0;
        let a1 = 9,
          a2 = 9;
        for (let v = -1; v < 2; v++)
          for (let u = -1; u < 2; u++) {
            const p = P[((cy + v + n) % n) * n + ((cx + u + n) % n)];
            let dx = Math.abs(p[0] - x),
              dy = Math.abs(p[1] - y);
            if (dx > 0.5) dx = 1 - dx;
            if (dy > 0.5) dy = 1 - dy;
            const q = Math.hypot(dx, dy) * n;
            if (q < a1) (a2 = a1), (a1 = q);
            else if (q < a2) a2 = q;
          }
        F[j * N + i] += a * (1 - clamp((a2 - a1) * 1.5));
      }
  }
  for (let i = 0; i < N * N; i++) d[i] = clamp(F[i]) * 255;
  const t = new T.DataTexture(d, N, N, T.RedFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
})();
// what all water shares. wind: direction in the scene, speed in m/s, rain
const WU = {
  d0: { value: seaSets[0].d.texture },
  d1: { value: seaSets[1].d.texture },
  s0: { value: seaSets[0].s.texture },
  s1: { value: seaSets[1].s.texture },
  s2: { value: seaSets[2].s.texture },
  hs: { value: 0 },
  sgm: { value: new T.Vector2(1, 1) },
  brk: { value: new T.Vector2(0, 9) },
  foT: { value: foamT },
  shp: { value: new T.Vector4() }, // the moving ship: how far the sea has slid past her (x, z), 1 when she is there, her speed
  wind: { value: new T.Vector4(1, 0, 3, 0) },
  drift: { value: new T.Vector4() },
  sunC: { value: new T.Color() },
  amb: { value: new T.Color() },
  ovc: { value: new T.Vector4() },
  oc: skyMat.uniforms.oc,
  shT: { value: null },
  shM: { value: new T.Matrix4() },
  shK: { value: 0 }
};
const SHD = 'uniform sampler2D shT;uniform mat4 shM;uniform float shK;float depAt(vec3 p){if(shK<.5)return 30.;vec4 h=shM*vec4(p,1.);float e=min(min(h.x,1.-h.x),min(h.z,1.-h.z));return e<=0.?30.:mix(30.,textureLod(shT,h.xz,0.).r*30.,smoothstep(0.,.03,e));}\n';
// a big ship under way, in her own frame: q.x to starboard, q.y metres behind the bow. w: a point of the water itself, so the foam stays where it was made.
// x: white water, y: air bubbles under the surface (turquoise), z: calmed water
const SHIPQ = `vec2 shQ(vec2 p){p-=vec2(0.,-1500.);const float n=.147809,c=.989016;return vec2(4.84+p.x*c+p.y*n,333.5-p.x*n+p.y*c);}
float shHw(float z){return 20.4*pow(sin(clamp((z-9.2)/150.,0.,1.)*1.5708)+1e-4,1.15)*(1.-.17*smoothstep(262.,327.,z));}`,
  SHIPW = `${SHIPQ}
vec3 shFoam(vec2 q,vec2 w){float a=abs(q.x),z=q.y;if(z<-6.||z>9000.||a>70.+z*.2)return vec3(0.);
 float n=nn(w*.085)*.65+nn(w*.31+5.)*.35,n2=nn(w*.019+9.),f=0.,b=0.,c=0.,u=z-7.5;
 if(z<340.){float e=a-shHw(z);
  // the stem throws a sheet of water aside; it falls and rolls away from the hull
  float e0=1.6+u*.2+(n-.5)*(2.+u*.05),w0=1.5+max(u,0.)*.06,k=smoothstep(-4.,2.,u);
  f=exp(-pow((e-e0)/w0,2.))*exp(-max(u,0.)/70.)*1.25*k;
  f=max(f,(1.-smoothstep(e0-1.,e0+.6,e))*exp(-max(u,0.)/75.)*.95*k);
  // a strip of torn water along the side grows towards the stern
  float s=1.6+max(u,0.)*.013+n2*max(u,0.)*.016;f=max(f,(1.-smoothstep(s*.25,s,e+(n-.5)*s*.9))*mix(.8,.62,smoothstep(20.,300.,u))*k*(1.-smoothstep(318.,340.,z)));
  b=(1.-smoothstep(s*.4,s*1.5+1.,e))*.55*k*smoothstep(0.,60.,u)*(1.-smoothstep(300.,340.,z));}
 float d=z-318.;if(d>0.){float W=17.+7.5*pow(d/45.,.36)+(n2-.5)*min(d*.05,16.),i=1.-smoothstep(W-5.-n*7.,W+1.,a),r=smoothstep(0.,12.,d);
  // the screws: four boiling streams that melt into one
  float scr=.5+.5*cos(a*.42),near=exp(-d/120.),st=nn(vec2(q.x*.22+n2*3.,w.y*.012))*.6+nn(vec2(q.x*.6+7.+n*1.5,w.y*.035))*.4;
  float g=(near*mix(.7,1.15,scr*exp(-d/90.))+(.62*exp(-d/650.)+.2*exp(-d/2400.))*smoothstep(.22,.72,st))*i*mix(.55,1.25,n);
  g=max(g,exp(-pow((a-W*.8)/(3.+d*.005),2.))*(.6*exp(-d/600.)+.26*exp(-d/2400.))*smoothstep(.2,.7,n*.6+st*.4)*1.25);
  f=max(f,g*r);b=max(b,i*r*(.95*exp(-d/900.)+.35*exp(-d/3500.)));c=i*r*exp(-d/5200.);}
 return vec3(clamp(f,0.,1.),b,c);}
// Kelvin's waves behind any ship: two systems inside 19.5 degrees either side. Returns the slope of the surface, in the ship's frame
vec2 shWave(vec2 q,float v,float fw){float X=q.y-14.,Y=abs(q.x);if(X<4.||X>7000.)return vec2(0.);
 float k0=9.81/(v*v),tp=Y/X,D=1.-8.*tp*tp,o=exp(-max(0.,tp-.35355)*X*.07);if(o<.02)return vec2(0.);D=sqrt(max(D,0.));vec2 s=vec2(0.);float R=length(q),am=2.3/sqrt(1.+R*.045);
 for(int i=0;i<2;i++){float t=i==0?(1.-D)/max(4.*tp,1e-3):(1.+D)/max(4.*tp,1e-3);t=min(t,6.);float c=1./sqrt(1.+t*t),k=k0*(1.+t*t);
  float g=am*(i==0?.32:1.5*exp(-t*.55))*(.55+.9*exp(-pow((tp-.34)/.05,2.)))*o*(1.-smoothstep(.35,1.4,k*fw));
  s+=g*k*vec2(t*c*sign(q.x),c)*-sin(k*(X*c+Y*t*c)+.8);}
 return s*smoothstep(4.,60.,X);}`;
const WATER_VS = `#include <fog_pars_vertex>
varying vec2 vP;varying vec3 vL;uniform vec4 uWx;uniform float hs;
#ifdef SEA3D
uniform vec4 shp;varying vec2 vS;${SHIPQ}
uniform sampler2D d0,d1;
${SHD}
#endif
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz-uWx.zw;vL=vec3(0.,1.,0.);
#ifdef SEA3D
 vS=vP;vP-=shp.xy;
 // the net gets wider with distance; waves finer than the net are averaged away
 float c=max(length(w.xz-cameraPosition.xz)*.03,.05),q=1.-smoothstep(2500.,7000.,c/.03);
 float sh=smoothstep(0.,1.,depAt(w.xyz)/(hs*1.5+.6));
 vec3 D=textureLod(d0,vP/${SEAL[0].toFixed(1)},log2(max(1.,c*${(SEAN / SEAL[0]).toFixed(3)}))).xyz+textureLod(d1,vP/${SEAL[1].toFixed(1)},log2(max(1.,c*${(SEAN / SEAL[1]).toFixed(3)}))).xyz;
 D*=q*sh;
 if(shp.z>.5){vec2 h=shQ(vS);float u=h.y-7.5;if(u>-9.&&u<330.&&abs(h.x)<60.){float e=abs(h.x)-shHw(h.y);D.y+=(2.6*exp(-pow((e-.9-u*.17)/(1.5+max(u,0.)*.05),2.))*exp(-max(u,0.)/38.)-.9*exp(-pow((u-120.)/50.,2.)-max(e,0.)*.09))*smoothstep(-7.,1.,u);D.xz*=smoothstep(0.,6.,e);}}
 w.xyz+=D;vL=vec3(D.y,sh,q);
#endif
 vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const WATER_FS = `
uniform sampler2D s0,s1,s2,foT;uniform vec4 wind,drift,ovc;uniform vec3 sunC,amb,oc,uSkyTop,uSkyLow,cm;uniform vec2 sgm,brk;uniform float uNight,uT,hs;uniform vec3 deep;varying vec2 vP;varying vec3 vL;
#include <common>
#include <fog_pars_fragment>
${SHD}
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 skyAt(vec3 v){float y=max(v.y,0.),s=max(dot(v,uSunDir),0.);vec3 c=mix(uSkyLow,uSkyTop,1.-pow(1.-y,3.2))+uSunTint*(pow(s,6.)*.35*(1.-y)+pow(s,60.)*.5);return mix(c,oc,ovc.x);}
// rings from rain drops: a drop falls somewhere in each cell, again and again
#ifdef SEA3D
uniform vec4 shp;varying vec2 vS;
${SHIPW}
#endif
vec2 rings(vec2 p,float t,float k){vec2 c=floor(p),f=p-c,o=vec2(0.);float h=hh(c),q=fract(t*(.9+.5*h)+h*7.),n=floor(t*(.9+.5*h)+h*7.);vec2 m=vec2(hh(c+n),hh(c-n+3.))*.5+.25,d=f-m;float l=length(d)+1e-4,w=(l-q*.42)*34.;
return step(hh(c+n*1.7),k)*(d/l)*cos(w)*exp(-w*w*.12)*(1.-q)*1.5;}
void main(){
 float D=length(vFogRay);vec3 V=-vFogRay/D;vec2 wp=vP;float U=wind.z,fw=max(length(fwidth(wp)),1e-3);
 // gusts roughen patches of the surface (cat's paws); between them it is smoother
 vec2 gp=wp-drift.xy*.35;float gu=clamp(nn(gp/420.)*.75+nn(gp/131.+7.)*.4-.08,0.,1.);
 vec3 k=cm*vec3(1.,mix(.82,1.12,gu),mix(.45,1.3,gu));
 vec4 a=texture2D(s0,wp/${SEAL[0].toFixed(1)}),b=texture2D(s1,wp/${SEAL[1].toFixed(1)}),c=texture2D(s2,wp/${SEAL[2].toFixed(1)});
 // far away the same sets are laid over each other turned, so the tile never shows
 float fr=smoothstep(500.,1800.,D);if(fr>0.){float m=smoothstep(.35,.65,nn(wp/760.))*fr;mat2 Q=mat2(.891,.454,-.454,.891);
  vec4 a2=texture2D(s0,Q*wp/811.),b2=texture2D(s1,Q*wp/131.);a2.xy=a2.xy*Q;b2.xy=b2.xy*Q;a=mix(a,a2,m);b=mix(b,b2,m);}
 float dep=depAt(cameraPosition+vFogRay),sh=smoothstep(0.,1.,dep/(hs*1.5+.6));k.x*=sh;k.y*=mix(.35,1.,sh);
 vec2 s=a.xy*k.x+b.xy*k.y+c.xy*k.z;
 // waves smaller than a pixel become roughness: the spread of slopes that the mipmaps averaged away
 float v2=.5*(k.x*k.x*max(0.,a.z-dot(a.xy,a.xy))+k.y*k.y*max(0.,b.z-dot(b.xy,b.xy))+k.z*k.z*max(0.,c.z-dot(c.xy,c.xy)))+.0006+.00035*U*mix(.5,1.4,gu);
#ifdef SEA3D
 vec3 wk=vec3(0.);if(shp.z>.5){vec2 q=shQ(vS),e;if(q.y>-20.&&q.y<9000.&&abs(q.x)<80.+q.y*.5){wk=shFoam(q,wp);s*=1.-.45*wk.z;e=shWave(q,shp.w,fw);s+=vec2(e.x*.989016-e.y*.147809,e.x*.147809+e.y*.989016);}}
#endif
 float rain=wind.w;if(rain>.01){v2+=.0016*rain;if(D<130.){float q=1.-smoothstep(50.,130.,D);s+=(rings(wp*1.1,uT*1.3,rain)+rings(wp*1.7+9.,uT*1.6+3.,rain)+rings(wp*2.9+4.,uT*1.9+5.,rain))*.34*q;}}
 vec3 N=normalize(vec3(-s.x,1.,-s.y));
 float nv=dot(N,V);if(nv<.03)N=normalize(N+V*(.03-nv));nv=max(dot(N,V),.02);
 float sg=sqrt(v2),F=.02+.98*pow(1.-nv,5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
 // light from the scenery, stretched downwards like real reflections on moving water
 vec3 rf,Rr=reflect(-V,N);Rr.y=abs(Rr.y)+.01;vec3 sk=skyAt(normalize(Rr+vec3(0.,sg*.6,0.)));vec2 fwd=normalize(vFogRay.xz+vec2(1e-5,0.)),nh=N.xz/N.y;float sy=-dot(nh,fwd),sx=dot(nh,vec2(-fwd.y,fwd.x));
 if(uMir1.x>.5){float sp=sg*1.15+.012;rf=vec3(0.);float sw=0.,ld=clamp(log2(1.+sp*uMir1.z*uMir1.w*.5),0.,4.);
  for(int i=0;i<5;i++){float j=(float(i)-2.)*.8,q=exp(-j*j*.5);vec2 of=vec2(-sx*V.y*uMir1.y,-(max(sy,-V.y*.48)*.62+j*sp*max(.35,1.-V.y))*uMir1.z);rf+=min(mirrorAt(vFogRay,of,ld),vec3(5.))*q;sw+=q;}
  rf/=sw;rf=mix(rf,sk,smoothstep(.12,.5,length(s))*.55);}
 else rf=sk;
 // the body of the water: blue-green light from below, lighter over the shallows and through thin crests
 vec3 E=amb+sunC*max(uSunDir.y,0.)*.3183;float w=clamp(U/19.,0.,1.35);
 vec3 dc=mix(deep,vec3(.030,.044,.040),ovc.y*.55+.08*w),shl=mix(vec3(.13,.30,.27),vec3(.2,.24,.2),ovc.y);
 vec3 body=mix(dc,shl,exp(-dep*.21)*.85);body=mix(body,vec3(.46,.42,.32),exp(-dep*1.5)*.6);
#ifdef SEA3D
 body=mix(body,vec3(.10,.34,.36),clamp(wk.y,0.,1.)*.62);
#endif
 float cr=clamp(vL.x/(hs*.5+.35)*.5+.5,0.,1.),thin=max(0.,dot(-V.xz,uSunDir.xz))*.8+.25;
 body+=vec3(.006,.052,.044)*smoothstep(.45,1.,cr)*thin*clamp(hs*.6,0.,1.4)+vec3(.003,.018,.016)*clamp(dot(s,-V.xz)*2.,0.,1.);
 // troughs of a high sea see less sky than the crests
 float hi=smoothstep(.8,3.,hs)*cm.x,occ=mix(1.,mix(.5,1.25,cr),hi);
 vec3 col=(body*(1.+.8*hi)*E*(1.-F)+rf*F)*occ;
 // the sun on every wave facet that faces it
 if(uSunDir.y>0.){vec3 H=normalize(V+uSunDir);vec2 q=H.xz/H.y-N.xz/N.y;float vv=v2+.0016,pd=exp(-dot(q,q)/(2.*vv))/(6.283*vv),Fh=.02+.98*pow(1.-max(dot(V,H),0.),5.);
  float gl=Fh*pd/(4.*max(nv,.1)*H.y*H.y*H.y*H.y);col+=sunC*(gl/(1.+gl*.07))*smoothstep(0.,.06,uSunDir.y);}
 // white water: crests that are squeezed too hard break. The foam stays behind, thins out and is drawn into streaks by a gale
 float fo=texture2D(foT,wp/7.3).r*.55+texture2D(foT,wp.yx/2.3+.3).r*.45,fm=0.,fa=smoothstep(1.5,14.,fw);
 if(brk.x>.0002){float q=(a.w*sgm.x*k.x+b.w*sgm.y*k.y)/length(sgm)+(c.w*.55+(fo-.5)*1.3)*(1.-fa),z=brk.y-gu*.5+.55,m=smoothstep(z,z+1.9,q);
  fm=smoothstep(.9-m*.95,1.65-m*.75,fo+.12)*step(.002,m)*mix(.45,1.,m)*mix(.35+.85*fo,1.,m*m)+m*(1.-m)*.45*(.4+fo);fm=mix(fm,brk.x*(.6+gu*.8)*cm.x,fa);
  mat2 R=mat2(wind.x,-wind.y,wind.y,wind.x);vec2 p=R*wp;float st=nn(vec2(p.x/38.,(p.y+nn(p/29.)*11.)/3.6))*nn(vec2(p.x/13.,(p.y+nn(p/11.)*4.)/1.5)+7.),sm=smoothstep(.25,.85,st)*smoothstep(13.,30.,U)*.38*cm.x;fm=max(fm,smoothstep(1.-sm,1.9-sm,fo+.25)*.5*step(.001,sm)*(1.-fa*.6));}
#ifdef SEA3D
 if(wk.x>.002){float m=wk.x;fm=max(fm,smoothstep(1.02-m,1.6-m*.75,fo+.14)*mix(.55+.6*fo,1.,m*m));}
#endif
 if(dep<8.){float br=nn(wp/23.+uT*.02),ph=dep*.95+drift.z*.21+br*1.6+nn(wp/90.)*2.,m=smoothstep(.55,1.,sin(ph*3.1416))*exp(-dep*.42)*(.8+w)+smoothstep(1.1,.1,dep)*.9;m=clamp(m,0.,1.);fm=max(fm,smoothstep(1.-m,1.5-m,fo+.12)*step(.001,m));}
 col=mix(col,vec3(.76,.80,.81)*E*1.05,clamp(fm,0.,1.)*.88);
 // spray in a gale hides the surface
 col=mix(col,oc*.9+uSkyLow*.1,smoothstep(22.,44.,U)*.3);
 col+=vec3(.75,.85,1.1)*ovc.z*.12*F*4.;
 gl_FragColor=vec4(max(col,vec3(0.)),1.);
 #include <fog_fragment>
}`;
// cm: how much of the long, middle and short waves this water has
const mkWater = (cm, deep, o = {}) =>
  new T.ShaderMaterial({
    fog: true,
    uniforms: {
      ...WU,
      cm: { value: new T.Vector3(...cm) },
      deep: { value: new T.Color().setRGB(...deep) },
      fogColor: { value: new T.Color() },
      fogNear: { value: 0 },
      fogFar: { value: 0 },
      uSunDir: U.uSunDir,
      uSunTint: U.uSunTint,
      uWx: U.uWx,
      uRw: U.uRw,
      uRl: U.uRl,
      uT: U.uT,
      uNight: U.uNight,
      uSkyTop: U.uSkyTop,
      uSkyLow: U.uSkyLow,
      uMir: U.uMir,
      uMirM: U.uMirM,
      uMir1: U.uMir1
    },
    vertexShader: WATER_VS,
    fragmentShader: WATER_FS,
    userData: { wet: 1 },
    ...o
  });
// inland water lies flat on the ground layers, with short waves only; the sea is lifted into real waves
const waterMat = mkWater([0, 0.3, 0.85], [0.009, 0.045, 0.05], DEC),
  waterL = mkWater([0, 0.12, 0.6], [0.008, 0.052, 0.056]),
  waterD = mkWater([1, 1, 1], [0.006, 0.046, 0.072], { defines: { SEA3D: 1 } });
// OG Water: the water as it first was, a smooth sheet with a rolling pattern
const ogWater = o => {
  const wv = s => s.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uD;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=transformed;'),
    noi =
      'float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n',
    m = new T.MeshStandardMaterial({ color: 0x0f4a66, roughness: 0.13, metalness: 0.05, ...o });
  m.onBeforeCompile = s => {
    shareU(s);
    for (const k of ['uT', 'uSkyTop', 'uSkyLow', 'uNight', 'uD']) s.uniforms[k] = U[k];
    s.vertexShader = wv(s.vertexShader);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uT,uNight;uniform vec3 uSkyTop,uSkyLow;' + noi)
      .replace(
        '#include <normal_fragment_maps>',
        `{vec2 p=vW.xz;float fd=1./(1.+length(vViewPosition)/420.);float e=1.;
vec2 a=p/11.+uT*vec2(.22,.13),b=p/5.3-uT*vec2(.17,.3);float h0=nn(a)+.5*nn(b),hx=nn(a+vec2(.12,0.))+.5*nn(b+vec2(.12,0.)),hz=nn(a+vec2(0.,.12))+.5*nn(b+vec2(0.,.12));
vec3 wn=normalize(vec3((h0-hx)*2.4*fd,1.,(h0-hz)*2.4*fd));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);vec3 V0=normalize(vViewPosition),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),R0=reflect(-V0,normal);float ry=dot(R0,up);if(ry<.04)normal=normalize(V0+normalize(R0+up*(.08-ry)));}`
      )
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(.75,1.35,nn(vW.xz/160.));');
  };
  m.customProgramCacheKey = () => m.uuid;
  return m;
};
waterMat.userData.og = ogWater(DEC);
waterL.userData.og = waterD.userData.og = ogWater({});
const isOg = () => cfg.water == 'og';
// boats and ships ride on the same waves: up, down, and tilting with the slope under the hull
const floU = { value: 1 },
  floM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 });
floM.onBeforeCompile = s => {
  shareU(s);
  Object.assign(s.uniforms, { d0: WU.d0, d1: WU.d1, hs: WU.hs, shT: WU.shT, shM: WU.shM, shK: WU.shK, floU });
  s.vertexShader = s.vertexShader
    .replace('#include <common>', `#include <common>\nattribute vec3 fl;uniform sampler2D d0,d1;uniform vec4 uWx;uniform float hs,floU;\n${SHD}
float seaH(vec2 p,float l){return textureLod(d0,p/${SEAL[0].toFixed(1)},log2(max(1.,l*${(SEAN / SEAL[0]).toFixed(3)}))).y+textureLod(d1,p/${SEAL[1].toFixed(1)},log2(max(1.,l*${(SEAN / SEAL[1]).toFixed(3)}))).y;}`)
    .replace(
      '#include <begin_vertex>',
      `vec3 transformed=position;if(floU>.5){vec3 P=(modelMatrix*vec4(fl.x,0.,fl.y,1.)).xyz;vec2 p=P.xz-uWx.zw;float l=fl.z,e=l*.5,k=smoothstep(0.,1.,depAt(P)/(hs*1.5+.6));
float x1=seaH(p+vec2(e,0.),l),x0=seaH(p-vec2(e,0.),l),z1=seaH(p+vec2(0.,e),l),z0=seaH(p-vec2(0.,e),l);vec2 q=vec2(x1-x0,z1-z0)/l*k;
vec3 R=mat3(modelMatrix)*(position-vec3(fl.x,0.,fl.y));vec3 o=vec3(-q.x*R.y,(x0+x1+z0+z1)*.25*k+dot(q,R.xz),-q.y*R.y);transformed+=o*mat3(modelMatrix);}`
    );
};
floM.customProgramCacheKey = () => 'afloat';
// list: [group, length of the hull]. Everything becomes one mesh; each point knows the middle of its own hull
function afloat(C, list) {
  const P = [],
    N = [],
    K = [],
    F = [],
    v = new V3(),
    nm = new T.Matrix3();
  for (const [g, l] of list) {
    C.remove(g);
    g.updateMatrixWorld(true);
    g.traverse(o => {
      if (!o.isMesh) return;
      const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry,
        p = q.attributes.position,
        n = q.attributes.normal,
        c = o.material.color;
      nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
        P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
        N.push(v.x, v.y, v.z);
        K.push(c.r, c.g, c.b);
        F.push(g.position.x, g.position.z, l);
      }
    });
  }
  const b = new T.BufferGeometry();
  b.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  b.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  b.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  b.setAttribute('fl', new T.Float32BufferAttribute(F, 3));
  const m = new T.Mesh(b, floM);
  m.userData.keep = 1;
  C.add(m);
}
// how deep the sea is around each airport, from the land heights: turquoise shallows and surf
const shoreMaps = {};
function shoreMap(k) {
  if (shoreMaps[k]) return shoreMaps[k];
  const [x0, x1, z0, z1, nx, nz] = SHORE[k],
    d = new Uint8Array(nx * nz),
    H = siteH[k],
    L = seaL(k);
  for (let j = 0, o = 0; j < nz; j++) for (let i = 0; i < nx; i++, o++) d[o] = clamp((L - H(lerp(x0, x1, (i + 0.5) / nx), lerp(z0, z1, (j + 0.5) / nz))) / 30) * 255;
  const t = new T.DataTexture(d, nx, nz, T.RedFormat, T.UnsignedByteType);
  t.magFilter = t.minFilter = T.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return (shoreMaps[k] = { t, m: new T.Matrix4().makeScale(1 / (x1 - x0), 1, 1 / (z1 - z0)).multiply(new T.Matrix4().makeTranslation(-x0, 0, -z0)) });
}
const SHORE = {
  city: [-7000, 7000, -11000, 12000, 256, 384],
  valley: [-7000, 7000, -11000, 12000, 256, 384],
  island: [-2600, 1400, -7200, 1200, 384, 768],
  bay: [-3200, 3200, -5600, 1200, 512, 512],
  lax: [-9600, 9600, -8400, 11600, 512, 768]
};
const _wm = new T.Matrix4();
let seaGeo = null,
  flatGeo = null;
// a round net around the camera: fine close by, wider and wider towards the horizon
function seaNet() {
  const n = SEAN < 256 ? 128 : 224,
    m = SEAN < 256 ? 170 : 330,
    p = new Float32Array(n * m * 3),
    id = new Uint32Array(n * (m - 1) * 6);
  for (let j = 0, o = 0; j < m; j++)
    for (let i = 0; i < n; i++, o += 3) {
      const r = j ? 0.5 * Math.pow(260000, (j - 1) / (m - 2)) : 0,
        a = ((i + (j % 2) * 0.5) / n) * 6.2831853;
      p[o] = Math.cos(a) * r;
      p[o + 2] = Math.sin(a) * r;
    }
  for (let j = 0, o = 0; j < m - 1; j++)
    for (let i = 0; i < n; i++, o += 6) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n),
        c = a + n,
        d = b + n;
      j % 2 ? id.set([a, b, d, a, d, c], o) : id.set([a, b, c, b, d, c], o);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * m * 3), 3));
  g.setIndex(new T.BufferAttribute(id, 1));
  return g;
}
// the net stays under the camera. Seen from high up it is stretched, so its cells keep their size on the screen
function seaFollow() {
  if (isOg()) return;
  const k = Math.max(1, (cam.position.y - ocean.position.y) / 60);
  ocean.scale.set(k, 1, k);
  ocean.position.x = cam.position.x - world.position.x;
  ocean.position.z = cam.position.z - world.position.z;
}
// called once per frame: wind, waves, light and the shore of the nearest place. s = null in the menu
function waterStep(s, T1) {
  const og = isOg();
  floU.value = og || !ocean.visible ? 0 : 1;
  for (const o of wets) {
    const w = (o.userData.w3 = o.userData.w3 || o.material),
      m = og ? w.userData.og : w;
    const n = matFor(o, m);
    if (o.material !== n) o.material = n;
  }
  if (!flatGeo) flatGeo = ocean.geometry;
  if (!og && !seaGeo) seaGeo = seaNet();
  ocean.geometry = og ? flatGeo : seaGeo;
  ocean.frustumCulled = og;
  if (og) {
    ocean.scale.set(1, 1, 1);
    if (!freeOn) ocean.position.x = ocean.position.z = 0;
    return;
  }
  // waves follow the steady wind; a passing gust only roughens the surface
  const x = s ? s.wmX : 2,
    z = s ? s.wmH : 2,
    v = WV.v.set(x, 0, z).applyQuaternion(_Kq),
    n = Math.hypot(x, z),
    d = WU.wind.value;
  if (n > 0.3) {
    d.x = v.x / n;
    d.y = v.z / n;
  }
  const gust = s ? Math.hypot(s.wgX, s.wgH) * 0.25 : 0;
  d.z = 3 + (n + gust) * 1.05;
  d.w = s ? s.wRa : 0;
  WU.drift.value.set(d.x * d.z * T1, d.y * d.z * T1, T1, 0);
  seaWind(d.z, d.x, d.y, !freeOn && simMap == 'bay' ? 2.6 : 5.4);
  if (waterSee()) seaDraw(T1);
  WU.sunC.value.copy(sun.color).multiplyScalar(Math.max(0, sun.intensity * (1 - U.uNight.value)));
  WU.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.3183);
  WU.ovc.value.set(WV.ov, WV.dk, WV.fl, 0);
  const k = freeOn ? frK(g.fr) : simMap;
  WU.shK.value = ocean.visible && SHORE[k] ? 1 : 0;
  if (WU.shK.value) {
    const m = shoreMap(k);
    WU.shT.value = m.t;
    WU.shM.value.copy(m.m);
    if (freeOn) WU.shM.value.multiply(_wm.copy(SITES[k].M[0]).invert());
    WU.shM.value.multiply(_wm.makeTranslation(-world.position.x, 0, -world.position.z));
  }
}
