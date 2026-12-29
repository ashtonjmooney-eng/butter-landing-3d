// ---------- the look of the ground: soft noise, tree tops, rock, and the terrain, paving and wall shaders ----------
const LOWT = matchMedia('(pointer:coarse)').matches; // smaller textures on phones
const dataT = (d, N, f = T.RGBAFormat, an = 8) => {
  const t = new T.DataTexture(d, N, N, f, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = an;
  t.needsUpdate = true;
  return t;
};
// one tile of smooth noise, 0 to 1. per: cells across the tile
const noiseTile = (N, per, oct, r) => {
  const o = new Float32Array(N * N);
  let a = 1,
    s = 0;
  for (let k = 0; k < oct; k++, per *= 2, a *= 0.52) {
    const g = new Float32Array(per * per).map(() => r());
    s += a;
    for (let j = 0; j < N; j++) {
      const y = (j / N) * per,
        y0 = y | 0,
        fy = y - y0,
        v = fy * fy * (3 - 2 * fy),
        A = y0 * per,
        B = ((y0 + 1) % per) * per;
      for (let i = 0; i < N; i++) {
        const x = (i / N) * per,
          x0 = x | 0,
          x1 = (x0 + 1) % per,
          fx = x - x0,
          u = fx * fx * (3 - 2 * fx),
          p = g[A + x0] + (g[A + x1] - g[A + x0]) * u,
          q = g[B + x0] + (g[B + x1] - g[B + x0]) * u;
        o[j * N + i] += a * (p + (q - p) * v);
      }
    }
  }
  for (let i = 0; i < o.length; i++) o[i] = clamp((o[i] / s - 0.5) * 1.5 + 0.5);
  return o;
};
// slope of a height tile, as two bytes
const slopes = (h, N, k, d, at) => {
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const o = j * N + i,
        x = h[j * N + ((i + 1) % N)] - h[j * N + ((i + N - 1) % N)],
        z = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i];
      d[o * 4 + at] = Math.max(0, Math.min(255, 127.5 - x * k * 127.5));
      d[o * 4 + at + 1] = Math.max(0, Math.min(255, 127.5 - z * k * 127.5));
    }
};
const nzT = (() => {
    const N = 512,
      r = rng(4711),
      a = noiseTile(N, 5, 6, r),
      b = noiseTile(N, 7, 5, r),
      d = new Uint8Array(N * N * 4);
    slopes(a, N, 9, d, 2);
    for (let i = 0; i < N * N; i++) {
      d[i * 4] = a[i] * 255;
      d[i * 4 + 1] = b[i] * 255;
    }
    return dataT(d, N);
  })(),
  // woods from above: thousands of round crowns. slope x and z, tint, height
  cnT = (() => {
    const N = LOWT ? 512 : 1024,
      r = rng(90210),
      h = new Float32Array(N * N),
      c = new Float32Array(N * N).fill(0.2),
      d = new Uint8Array(N * N * 4),
      s = N / 1024;
    for (let k = 0; k < 2300; k++) {
      const X = r() * N,
        Y = r() * N,
        R = (11 + r() * r() * 24) * s,
        top = 0.45 + r() * 0.55,
        tint = r(),
        q = Math.ceil(R);
      for (let j = -q; j <= q; j++)
        for (let i = -q; i <= q; i++) {
          const a = Math.atan2(j, i),
            l = Math.hypot(i, j) / (R * (0.86 + 0.14 * Math.sin(a * 5 + k)));
          if (l >= 1) continue;
          const o = ((((Y | 0) + j + N) % N) * N) + (((X | 0) + i + N) % N),
            v = top * Math.sqrt(1 - l * l) + (r() - 0.5) * 0.06;
          if (v > h[o]) {
            h[o] = v;
            c[o] = tint;
          }
        }
    }
    slopes(h, N, 2.6 * s, d, 0);
    for (let i = 0; i < N * N; i++) {
      d[i * 4 + 2] = c[i] * 255;
      d[i * 4 + 3] = h[i] * 255;
    }
    return dataT(d, N, T.RGBAFormat, 16);
  })(),
  GU = { nzT: { value: nzT }, cnT: { value: cnT } };
// like mulU, with the ground textures
const mulG = (m, vs, fs, dry = 0) => {
  mulU(m, vs, s => fs('uniform sampler2D nzT,cnT;uniform float dry;\n' + s));
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.uniforms.nzT = GU.nzT;
    s.uniforms.cnT = GU.cnT;
    s.uniforms.dry = { value: dry };
  };
  return m;
};
// terrain: turf on the flat, meadows, woods, rock and snow on the hills. Colours given with bare=1 (sand, soil, cliffs) are kept and get detail
const mkTerr = dry =>
  mulG(
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, map: grassT }),
    s =>
      wpos(s)
        .replace('#include <common>', '#include <common>\nattribute float bare;varying float vB;varying vec3 vO;')
        .replace('vW=transformed;', 'vW=transformed;vB=bare;vO=normal;'),
    s =>
      s
        .replace('#include <common>', '#include <common>\nvarying vec3 vW,vO;varying float vB;uniform mat3 normalMatrix;vec2 gT;')
        .replace(
          '#include <map_fragment>',
          `float dv=length(vViewPosition);vec2 gp=vW.xz;vec3 oN=normalize(vO);float sl=1.-oN.y,H=vW.y;
vec4 nA=texture2D(nzT,gp/1370.),nB=texture2D(nzT,mat2(.8,.6,-.6,.8)*gp/390.+.37),nC=texture2D(nzT,gp/71.+.11),nD=texture2D(nzT,mat2(.6,-.8,.8,.6)*gp/13.);
// turf: three sizes of the same grass, each turned differently and mixed by noise, so no repeat shows
vec3 g3=texture2D(map,mat2(.31,-.95,.95,.31)*gp/46.).rgb,nr=g3;if(dv<262.){vec3 g1=texture2D(map,gp/7.5).rgb,g2=texture2D(map,mat2(.79,.61,-.61,.79)*gp/11.3+.37).rgb;nr=mix(g1,g2,smoothstep(.35,.65,nC.r));}
vec3 fr=mix(g3,vec3(.050,.080,.022),smoothstep(500.,2200.,dv)*.8),tx=mix(nr,fr,smoothstep(35.,260.,dv));tx=mix(tx,sqrt(max(tx*fr,0.)),.35);
float tl=dot(tx,vec3(.3,.6,.1)),lu=clamp(tl/.062,.5,1.75);
tx*=mix(.62,1.42,nB.r)*mix(.78,1.2,nC.r)*mix(.9,1.1,nD.r);tx=mix(tx,tx*vec3(1.5,1.18,.72),smoothstep(.55,.85,nC.g)*.55);
vec3 turf=mix(vec3(dot(tx,vec3(.3,.6,.1))),tx,.80)*2.25;
turf=mix(turf,vec3(tl*2.25)*mix(vec3(2.55,2.02,1.18),vec3(1.75,1.55,.92),smoothstep(.35,.75,nB.g))*mix(.72,1.22,nC.r),dry*mix(.72,1.,smoothstep(.3,.6,nA.g)));
// hills. Only a place that shows woods or rock pays for their pictures
float hl=smoothstep(7.,42.,H+(nB.r-.5)*24.),bb=clamp(vB,0.,1.),gr=smoothstep(.0,.035,vColor.g-max(vColor.r,vColor.b)),cl=max(smoothstep(.20,.34,sl),smoothstep(.20,.34,sl+(nC.r-.5)*.14))*bb;
float wd=smoothstep(.47,.56,nA.r*.55+nB.r*.45-dry*.07)*(1.-smoothstep(.26,.42,sl)),cf=1.-smoothstep(700.,3600.,dv)*.75;
float rk=smoothstep(.235,.35,sl+(nC.r-.5)*.17+(nB.g-.5)*.10+smoothstep(420.,700.,H)*.16);
vec4 k1=vec4(.5),st=vec4(.5),sf=vec4(.5);
if(wd*max(hl*(1.-bb),gr*bb)>.0005){k1=texture2D(cnT,gp/104.);vec4 k2=texture2D(cnT,mat2(.6,.8,-.8,.6)*gp/171.);k1=mix(k1,k2,smoothstep(.4,.6,nC.g));}
vec3 wood=mix(vec3(.017,.034,.010),vec3(.062,.090,.024),k1.b*.65+nC.g*.35)*mix(1.,mix(.30,1.35,k1.a),cf);wood=mix(wood,wood*vec3(1.6,1.25,.9),dry*.8);
vec3 mead=mix(vec3(.070,.105,.030),vec3(.140,.135,.052),nB.g*.7+dry*.6)*mix(.75,1.25,nC.r)*mix(1.,lu,.5*(1.-smoothstep(300.,1500.,dv)));
float ax=abs(oN.x)>abs(oN.z)?vW.z:vW.x;if(max(rk*hl*(1.-bb),cl)>.0005){st=texture2D(nzT,vec2(ax/140.+nC.r*.05,H/31.+nB.r*.5));sf=texture2D(nzT,vec2(ax/23.,H/9.));}
vec3 rock=mix(vec3(.105,.095,.080),vec3(.33,.305,.265),st.r*.7+sf.r*.3)*mix(.75,1.15,nD.r);
vec3 hillC=mix(mix(mead,wood,wd),rock,rk);
float mn=min(vColor.r,min(vColor.g,vColor.b)),sn=smoothstep(.60,.80,mn)*step(90.,H)*(1.-smoothstep(.33,.47,sl+(nC.r-.5)*.2));
hillC=mix(hillC,vec3(.80,.84,.91)*mix(.86,1.05,nC.r),sn);
vec3 au=mix(turf,hillC,hl);
// farmland on gentle ground away from the runway: fields of uneven size with crop rows, tractor lines and dark hedges between them
float fa=smoothstep(430.,480.,abs(gp.x))*(1.-smoothstep(.035,.075,sl))*(1.-smoothstep(70.,130.,H))*smoothstep(.36,.44,nA.g*.6+nB.g*.4)*(1.-wd*hl)*(1.-dry)*(1.-sn);
if(fa>.01&&vB<.99){vec2 fq=mat2(.966,.259,-.259,.966)*gp+(nA.ba-.5)*46.;float fj=floor(fq.y/165.),h1=fract(sin(fj*91.7+3.)*437.5),fw=130.+110.*h1,fi=floor((fq.x+h1*400.)/fw);
vec2 fu=vec2(fract((fq.x+h1*400.)/fw)*fw,fract(fq.y/165.)*165.);float h2=fract(sin(dot(vec2(fi,fj),vec2(127.1,311.7)))*4375.5),h3=fract(h2*57.31),ed=min(min(fu.x,fw-fu.x),min(fu.y,165.-fu.y));
vec3 cr=h2<.2?vec3(.27,.205,.070):h2<.38?vec3(.062,.120,.026):h2<.54?vec3(.105,.150,.036):h2<.66?vec3(.125,.085,.050):h2<.8?vec3(.19,.17,.055):mead*1.15;
float al=h3<.5?fu.x:fu.y,rn=1.-smoothstep(60.,420.,dv);cr*=1.+.16*rn*sin(al*2.1)+.0;cr*=1.-.22*smoothstep(1.1,.3,abs(fract(al/24.)*24.-12.))*(1.-smoothstep(500.,1800.,dv));cr*=mix(.78,1.2,nC.r)*mix(.92,1.08,nD.r);
float hg=smoothstep(4.2,2.2,ed+(nD.g-.5)*4.)*smoothstep(.3,.42,nC.b+h3*.3);cr=mix(cr,vec3(.020,.042,.012)*mix(.7,1.5,nD.r),hg);
au=mix(au,cr,fa);}
// given colours: soil, sand, cliffs, gardens
vec3 vc=vColor.rgb;float vl=max(dot(vc,vec3(.3,.6,.1)),.004);
vec3 vs=vc*mix(.62,1.38,nD.r*.45+nC.r*.55)*mix(1.,lu,.35*(1.-smoothstep(60.,700.,dv)));
vec3 vg=mix(vs,wood*clamp(vl/.07,.6,2.1),wd*.85);vec3 vk=rock*vc/vl*.24*mix(.8,1.3,st.r);
vec3 vv=mix(mix(vs,vg,gr),vk,smoothstep(.20,.34,sl+(nC.r-.5)*.14));
diffuseColor.rgb*=mix(au,vv,bb);
// slopes for the light
float wo=wd*mix(hl*(1.-bb),gr*bb,bb)*(1.-rk),ro=max(rk*hl*(1.-bb),smoothstep(.20,.34,sl)*bb);
gT=(k1.rg*2.-1.)*wo*1.15*cf+((nD.ba*2.-1.)*.55+(nC.ba*2.-1.)*.8)*mix(.16,.9,ro)+(sf.ba*2.-1.)*ro*.6;`
        )
        .replace('#include <color_fragment>', '')
        .replace('#include <normal_fragment_maps>', 'normal=normalize(normalMatrix*normalize(oN+vec3(gT.x,0.,gT.y)));'),
    dry
  );
const terrMat = mkTerr(0),
  terrDry = mkTerr(1);
// flat painted ground: asphalt, paving and lawns get their own grain. The colour says which it is
mulG(decalVC, wpos, s =>
  s.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace(
    '#include <color_fragment>',
    `#include <color_fragment>
{vec2 p=vW.xz;float dv=length(vViewPosition);vec4 a=texture2D(nzT,p/190.),b=texture2D(nzT,mat2(.8,.6,-.6,.8)*p/37.),c=texture2D(nzT,p/5.3),e=vec4(.5);if(dv<262.)e=texture2D(nzT,p/.9);vec3 q=diffuseColor.rgb;
float gr=smoothstep(.0,.03,q.g-max(q.r,q.b)),lu=dot(q,vec3(.3,.6,.1)),nf=1.-smoothstep(40.,260.,dv);
vec3 lawn=q*mix(.62,1.4,b.r*.6+a.g*.4)*mix(1.,mix(.6,1.45,c.r),.7)*mix(vec3(1.),vec3(1.22,1.06,.74),smoothstep(.5,.8,a.r));
float crk=smoothstep(.012,.0,abs(b.g-.5))*smoothstep(.55,.75,a.r)*nf;
vec2 jt=abs(fract(p/3.)-.5);float pv=smoothstep(.10,.22,lu)*(1.-smoothstep(.55,.8,lu))*nf*smoothstep(.485,.497,max(jt.x,jt.y));
vec3 hard=q*mix(.76,1.2,a.r*.4+b.r*.6)*mix(1.,mix(.86,1.12,e.r),nf)*mix(.94,1.05,c.g)*(1.-.45*crk)*(1.-.35*pv);
diffuseColor.rgb=mix(hard,lawn,gr);}`
  )
);
// plain coloured parts of buildings: weathering, panel lines on roofs, rain streaks on walls
const bakeLook = m =>
  mulG(
    m,
    s => wpos(s).replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('vW=transformed;', 'vW=transformed;vO=normal;'),
    s =>
      s.replace('#include <common>', '#include <common>\nvarying vec3 vW,vO;').replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{vec3 n=abs(normalize(vO+1e-5));vec2 p=n.y>.6?vW.xz:vec2(n.x>n.z?vW.z:vW.x,vW.y);float up=step(.6,n.y);
float a=texture2D(nzT,p/27.).r,b=texture2D(nzT,p/vec2(5.1,up>.5?5.1:23.)).g,nf=1.-smoothstep(30.,220.,length(vViewPosition)),c=.5;if(nf>0.)c=texture2D(nzT,p/1.7).r;
diffuseColor.rgb*=mix(.84,1.12,a)*mix(.90,1.08,b)*mix(1.,mix(.92,1.06,c),nf);}`
      )
  );
bakeHook = bakeLook;
for (const k in bakeMats) if (!k.endsWith('a')) bakeLook(bakeMats[k]);
pave();
// a single hill made as a mesh of its own: gives it the terrain look
function hillG(g, c) {
  const n = g.attributes.position.count,
    k = new T.Color(c),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) k.toArray(a, i * 3);
  g.setAttribute('color', new T.BufferAttribute(a, 3));
  g.setAttribute('bare', new T.BufferAttribute(new Float32Array(n).fill(1), 1));
  return g;
}
