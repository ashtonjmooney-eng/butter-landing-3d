// ---------- water: a real sea state from the wind, a mirror of the scenery, foam, shallows and rain rings ----------
// waveT holds one tile of wind waves that run towards +x: slope x, slope z, height, breaking crests
const waveT = (() => {
  const N = 512,
    H = new Float32Array(N * N),
    X = new Float32Array(N * N),
    Z = new Float32Array(N * N),
    r = rng(1912),
    d = new Uint8Array(N * N * 4);
  for (let i = 0; i < 110; i++) {
    // short waves are many and spread wide, long ones few and lined up with the wind
    const m = 3 + Math.pow(r(), 1.7) * 46,
      a = (r() + r() + r() - 1.5) * (0.75 + m * 0.018),
      kx = Math.round(Math.cos(a) * m),
      kz = Math.round(Math.sin(a) * m);
    if (!kx && !kz) continue;
    const k = Math.hypot(kx, kz),
      A = Math.pow(k, -1.42) * (0.5 + r()),
      w = (2 * Math.PI) / N,
      ph = r() * 6.283,
      c1 = Math.cos(kx * w),
      s1 = Math.sin(kx * w);
    for (let j = 0; j < N; j++) {
      let c = Math.cos(kz * w * j + ph),
        s = Math.sin(kz * w * j + ph);
      for (let q = 0, o = j * N; q < N; q++, o++) {
        H[o] += A * c;
        X[o] += A * kx * s;
        Z[o] += A * kz * s;
        const t = c * c1 - s * s1;
        s = s * c1 + c * s1;
        c = t;
      }
    }
  }
  let sh = 0,
    ss = 0;
  for (let i = 0; i < N * N; i++) {
    sh += H[i] * H[i];
    ss += X[i] * X[i] + Z[i] * Z[i];
  }
  sh = Math.sqrt(sh / N / N);
  ss = Math.sqrt(ss / N / N / 2);
  const b = v => Math.max(0, Math.min(255, 127.5 + v * 127.5));
  for (let i = 0; i < N * N; i++) {
    const h = H[i] / sh,
      sx = X[i] / ss;
    // crests break on the side away from the wind
    const f = clamp((h + sx * 0.55 - 0.9) / 2.6);
    d[i * 4] = b(X[i] / ss / 3.2);
    d[i * 4 + 1] = b(Z[i] / ss / 3.2);
    d[i * 4 + 2] = b(h / 3.2);
    d[i * 4 + 3] = f * 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 16;
  t.needsUpdate = true;
  return t;
})();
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
// what all water shares. wind: direction in the scene, speed in m/s, rain. drift: how far the wind has carried the pattern
const WU = {
  wT: { value: waveT },
  foT: { value: foamT },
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
const WATER_FS = `
uniform sampler2D wT,shT,foT;uniform vec4 wind,drift,ovc;uniform vec3 sunC,amb,oc,uSkyTop,uSkyLow;uniform mat4 shM;uniform float shK,calm,uNight,uT;uniform vec3 deep;
#include <common>
#include <fog_pars_fragment>
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec4 W(vec2 p){return texture2D(wT,p)*2.-1.;}
vec3 skyAt(vec3 v){float y=max(v.y,0.),s=max(dot(v,uSunDir),0.);vec3 c=mix(uSkyLow,uSkyTop,1.-pow(1.-y,3.2))+uSunTint*(pow(s,6.)*.35*(1.-y)+pow(s,60.)*.5);return mix(c,oc,ovc.x);}
// rings from rain drops: a drop falls somewhere in each cell, again and again
vec2 rings(vec2 p,float t,float k){vec2 c=floor(p),f=p-c,o=vec2(0.);float h=hh(c),q=fract(t*(.9+.5*h)+h*7.),n=floor(t*(.9+.5*h)+h*7.);vec2 m=vec2(hh(c+n),hh(c-n+3.))*.5+.25,d=f-m;float l=length(d)+1e-4,w=(l-q*.42)*34.;
return step(hh(c+n*1.7),k)*(d/l)*cos(w)*exp(-w*w*.12)*(1.-q)*1.5;}
void main(){
 float D=length(vFogRay);vec3 V=-vFogRay/D;vec2 wp=cameraPosition.xz+vFogRay.xz-uWx.zw;float U=wind.z*calm,cv=max(V.y,.004);
 vec2 dx=dFdx(wp),dz=dFdy(wp);float fw=sqrt(max(length(dx)*length(dz),1e-6));
 mat2 R=mat2(wind.x,-wind.y,wind.y,wind.x);vec2 p=R*(wp-drift.xy*.16),p2=R*(wp-drift.xy*.09);float t=drift.z;
 // gusts darken patches of the surface; calm lanes stay smooth
 float g1=nn(p2/vec2(620.,240.)+.31),g2=nn(p2/vec2(170.,70.)+t*.01),gu=clamp(g1*.7+g2*.42-.06,0.,1.);
 p+=(vec2(nn(p/530.),nn(p/530.+37.))-.5)*56.;
 float w=clamp(U/19.,0.,1.35),rp=clamp(.2+U/7.5,0.,1.25)*mix(.35,1.2,gu);
 vec4 a=W(p/vec2(247.,263.)-vec2(t*.0105,0.)),b=W(mat2(.94,.34,-.34,.94)*p/71.3-vec2(t*.028,.004*t)),c=W(mat2(.83,-.56,.56,.83)*p/19.7-vec2(t*.062,-t*.011)),e=W(mat2(.6,.8,-.8,.6)*p/5.3-vec2(t*.15,t*.02)),f=W(mat2(-.96,.28,-.28,-.96)*p/8.1-vec2(t*.09,-t*.05));
 float ka=(.055+.19*w)*mix(1.,.45,smoothstep(3.,14.,fw)),kb=(.05+.2*w)*mix(.7,1.15,gu)*mix(1.,.5,smoothstep(1.5,8.,fw)),kc=.06+.21*w,kd=.15*rp;
 vec2 s=a.xy*ka+mat2(.94,-.34,.34,.94)*b.xy*kb+mat2(.83,.56,-.56,.83)*c.xy*kc+(mat2(.6,-.8,.8,.6)*e.xy+mat2(-.96,-.28,.28,-.96)*f.xy)*kd;s*=1.5;
 // waves too small for the pixel become a rougher surface
 float v2=1e-4+2.25*.1*(kb*kb*smoothstep(4.,40.,fw)+kc*kc*smoothstep(1.,11.,fw)+2.*kd*kd*smoothstep(.25,3.,fw)+ka*ka*smoothstep(20.,150.,fw));
 s=s*R;
 float rain=wind.w;if(rain>.01){v2+=.0016*rain;if(D<130.){float q=1.-smoothstep(50.,130.,D);s+=(rings(wp*1.1,uT*1.3,rain)+rings(wp*1.7+9.,uT*1.6+3.,rain)+rings(wp*2.9+4.,uT*1.9+5.,rain))*.34*q;}}
 vec3 N=normalize(vec3(-s.x,1.,-s.y));
 float nv=dot(N,V);if(nv<.03)N=normalize(N+V*(.03-nv));nv=max(dot(N,V),.02);
 float sg=sqrt(v2),F=.02+.98*pow(1.-nv,5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
 // light from the scenery, stretched downwards like real reflections on moving water
 vec3 rf;vec2 fwd=normalize(vFogRay.xz+vec2(1e-5,0.));vec2 nh=N.xz/N.y;float sy=-dot(nh,fwd),sx=dot(nh,vec2(-fwd.y,fwd.x));
 vec3 Rr=reflect(-V,N);Rr.y=abs(Rr.y)+.01;
 if(uMir1.x>.5){float k=1./(1.+D*.0004),sp=sg*1.15+.02+.03*w;rf=vec3(0.);float sw=0.,ld=clamp(log2(1.+sp*uMir1.z*uMir1.w*.55),0.,4.5);
  for(int i=0;i<5;i++){float j=(float(i)-2.)*.8,q=exp(-j*j*.5);vec2 of=vec2(-sx*V.y*uMir1.y,-(max(sy,-V.y*.48)*.62+j*sp*max(.35,1.-V.y))*uMir1.z);rf+=min(mirrorAt(vFogRay,of,ld),vec3(14.))*q;sw+=q;}rf/=sw;}
 else rf=skyAt(normalize(Rr));
 // the body of the water: depth from the shore map, silt in a storm
 float dep=30.,sf=0.;if(shK>.5){vec4 h=shM*vec4(cameraPosition+vFogRay,1.);if(h.x>0.&&h.x<1.&&h.z>0.&&h.z<1.){float ed=min(min(h.x,1.-h.x),min(h.z,1.-h.z));dep=mix(30.,texture2D(shT,h.xz).r*30.,smoothstep(0.,.03,ed));}}
 vec3 E=amb+sunC*max(uSunDir.y,0.)*.3183;
 vec3 dc=mix(deep,vec3(.030,.044,.040),ovc.y*.55+.12*w),sh=mix(vec3(.16,.34,.30),vec3(.2,.24,.2),ovc.y);
 vec3 body=mix(dc,sh,exp(-dep*.21)*.85);body=mix(body,vec3(.46,.42,.32),exp(-dep*1.5)*.6);
 body*=mix(.72,1.25,gu)*(1.+.5*s.x*0.);
 float hgt=a.z*ka*4.+b.z*kb*4.;body+=vec3(.004,.028,.024)*max(0.,hgt)*max(0.,.4+dot(-V.xz,uSunDir.xz))*w;
 vec3 col=body*E*(1.-F)+rf*F;
 // the sun's glitter path
 if(uSunDir.y>0.){vec3 H=normalize(V+uSunDir);vec2 hs=H.xz/H.y+N.xz/N.y*-1.;hs=H.xz/H.y-N.xz/N.y;float vv=v2*1.3+.0011+.0009*w,pd=exp(-dot(hs,hs)/(2.*vv))/(6.283*vv);float Fh=.02+.98*pow(1.-max(dot(V,H),0.),5.);
  col+=sunC*Fh*min(pd/(4.*max(nv,.08)*H.y*H.y*H.y*H.y),900.)*smoothstep(0.,.06,uSunDir.y);}
 // whitecaps, foam streaks along the wind, surf on the shore
 float cov=clamp(4e-6*pow(max(U,.01),3.4),0.,.62),fm=0.,fa=smoothstep(2.,26.,fw);
 float fo=texture2D(foT,p/vec2(9.5,7.)-vec2(t*.02,0.)).r*.6+texture2D(foT,p.yx/2.7).r*.4;
 if(cov>.0004){float th=mix(.80,.16,pow(cov/.62,.4));float cr=texture2D(wT,p/vec2(247.,263.)-vec2(t*.0105,0.)).a*.55+texture2D(wT,mat2(.94,.34,-.34,.94)*p/71.3-vec2(t*.028,.004*t)).a*.55+texture2D(wT,mat2(.83,-.56,.56,.83)*p/19.7-vec2(t*.062,-t*.011)).a*.3;
  float m=smoothstep(th*.72,th*.72+.42,cr);fm=smoothstep(1.-m,1.45-m,fo+.12)*step(.001,m);fm=mix(fm,cov*.9,fa*.8);
  float py=p.y+nn(p/vec2(60.,30.))*14.+nn(p/11.)*2.;float st=nn(vec2(p.x/70.-t*.05,py/5.5))*nn(vec2(p.x/27.-t*.08,py/2.1)+7.);float sm=smoothstep(.22,.75,st)*smoothstep(11.,27.,U);fm=max(fm,smoothstep(1.-sm,1.5-sm,fo+.1)*.75*step(.001,sm)*(1.-fa*.6));}
 if(dep<8.){float br=nn(wp/23.+t*.02),ph=dep*.95+t*.21+br*1.6+nn(wp/90.)*2.;float m=smoothstep(.55,1.,sin(ph*3.1416))*exp(-dep*.42)*(.8+w)+smoothstep(1.1,.1,dep)*.9;m=clamp(m,0.,1.);fm=max(fm,smoothstep(1.-m,1.5-m,fo+.12)*step(.001,m));}
 col=mix(col,vec3(.78,.82,.83)*E*1.05,clamp(fm,0.,1.)*.86);
 // spray in a gale hides the surface
 col=mix(col,oc*.9+uSkyLow*.1,smoothstep(20.,42.,U)*.34);
 col+=vec3(.75,.85,1.1)*ovc.z*.12*F*4.;
 gl_FragColor=vec4(max(col,vec3(0.)),1.);
 #include <fog_fragment>
}`;
const mkWater = (calm, deep, o = {}) =>
  new T.ShaderMaterial({
    fog: true,
    uniforms: {
      ...WU,
      calm: { value: calm },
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
    vertexShader: '#include <fog_pars_vertex>\nvoid main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: WATER_FS,
    userData: { wet: 1 },
    ...o
  });
// inland water lies flat on the ground layers; the sea and the lake are real surfaces
const waterMat = mkWater(0.62, [0.009, 0.045, 0.05], DEC),
  waterL = mkWater(0.4, [0.008, 0.052, 0.056]),
  waterD = mkWater(1, [0.006, 0.046, 0.072]);
// how deep the sea is around each airport, from the land heights: turquoise shallows and surf
const shoreMaps = {};
function shoreMap(k) {
  if (shoreMaps[k]) return shoreMaps[k];
  const [x0, x1, z0, z1, nx, nz] = SHORE[k],
    d = new Uint8Array(nx * nz),
    H = siteH[k],
    L = k == 'island' ? isl.L : SEA;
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
  bay: [-3200, 3200, -5600, 1200, 512, 512]
};
const _wm = new T.Matrix4();
// called once per frame: wind, light and the shore of the nearest place. s = null in the menu
function waterStep(s, T1) {
  const x = s ? s.wX : 2,
    z = s ? s.wH : 2,
    v = WV.v.set(x, 0, z).applyQuaternion(_Kq),
    n = Math.hypot(x, z),
    d = WU.wind.value;
  if (n > 0.3) {
    d.x = v.x / n;
    d.y = v.z / n;
  }
  d.z = 2.2 + n * 1.05;
  d.w = s ? s.wRa : 0;
  const q = s ? WV.v.set(s.wPx + s.wX * wxClk, 0, s.wPz + s.wH * wxClk).applyQuaternion(_Kq) : WV.v.set(0, 0, 0);
  WU.drift.value.set(q.x, q.z, T1, 0);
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
