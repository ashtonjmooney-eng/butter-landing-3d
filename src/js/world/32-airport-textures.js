// ---------- airport (rebuilt when the runway length changes) ----------
const PAVE = `vec2 p=vW.xz;float dv=length(vViewPosition),nf=1.-smoothstep(25.,170.,dv);vec4 A=texture2D(nzT,p/210.),B=texture2D(nzT,mat2(.8,.6,-.6,.8)*p/33.),E=texture2D(nzT,p/1.1),F=texture2D(nzT,p.yx/.31);
float gn=mix(1.,mix(.80,1.18,E.r*.5+F.g*.5),nf);`,
  // a line at every k metres, w metres wide, that fades instead of flickering far away
  JOINT = 'float jl(float x,float k,float w){float d=abs(fract(x/k+.5)-.5)*k,f=max(fwidth(x),1e-4);return (1.-smoothstep(w,w+f*1.4,d))*min(1.,w*2.2/f);}\n';
// runway: grooved asphalt, dark tyre rubber, paving lanes and repairs. Taxiways and aprons: concrete slabs with sealed joints and oil
const rwMat = mulU(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, ...DEC })),
  twMat = mulU(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, ...DEC }));
// soil and dry grass along the edge of the concrete: close to it most of the strip, further out only patches
const edgeM = [0.36, 0.6].map(th =>
  mulU(new T.MeshStandardMaterial({ color: 0x6f6644, roughness: 0.95, ...DEC }), wpos, s =>
    s
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + NOI)
      .replace('#include <map_fragment>', `vec2 ep=vW.xz;if(nn(ep*.55)*.5+nn(ep*2.3+7.)*.5<${th})discard;diffuseColor.rgb*=mix(.7,1.3,nn(ep*1.1+3.))*mix(.8,1.15,nn(ep*7.));`)
  )
);
function pave() {
  mulG(rwMat, wpos, s =>
    s
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + JOINT)
      .replace(
        '#include <map_fragment>',
        PAVE +
          `float D=-1500.-vW.z,ax=abs(vW.x);float rb=smoothstep(140.,330.,D)*(1.-smoothstep(560.,1000.,D));
float st=exp(-pow((ax-5.)/2.6,2.))+.5*exp(-pow(ax/2.2,2.));float gr=.5+.5*texture2D(nzT,vec2(p.x*.7,p.y*.0045)).r;float rub=clamp(st*gr*(rb*.9+.2),0.,.88);
float ln=floor(p.x/7.5+.5),tn=fract(sin(ln*91.7)*437.);vec3 q=vec3(.098,.100,.104)*mix(.84,1.14,tn)*mix(.78,1.2,A.r)*mix(.86,1.12,B.r)*gn;
q=mix(q,vec3(.155,.150,.140),smoothstep(24.,28.5,ax)*.55);
vec2 pc=floor(vec2(p.x/7.5+.5,p.y/61.));float pr=fract(sin(dot(pc,vec2(41.3,289.1)))*4373.);q*=pr>.9?.72:1.;
q*=1.-.45*jl(p.x+3.75,7.5,.03)-.25*jl(p.y,61.,.04);q*=1.-.10*nf*(.5+.5*sin(p.y*41.))*(1.-smoothstep(8.,40.,dv));
q*=1.-smoothstep(.028,.0,abs(B.g-.5))*smoothstep(.5,.75,A.g)*nf*.5;q=mix(q,vec3(.030),rub);diffuseColor.rgb*=q;`
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.90,.62,rub);')
  );
  mulG(twMat, wpos, s =>
    s
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\n' + JOINT)
      .replace(
        '#include <map_fragment>',
        PAVE +
          `vec2 sl=floor(p/7.5);float h1=fract(sin(dot(sl,vec2(127.1,311.7)))*43758.5),h2=fract(h1*57.3);
vec3 q=mix(vec3(.300,.292,.272),vec3(.355,.350,.335),h1)*mix(.80,1.14,A.r)*mix(.84,1.10,B.r)*gn;q*=h2>.95?.74:1.;
q*=1.-.62*max(jl(p.x,7.5,.035),jl(p.y,7.5,.035));q*=1.-.2*max(jl(p.x+3.75,7.5,.012),jl(p.y+3.75,7.5,.012))*nf;
float oil=smoothstep(.72,.95,texture2D(nzT,p/17.).r*.6+texture2D(nzT,p/61.+.4).g*.5);q*=1.-.5*oil;
q*=1.-smoothstep(.007,.0,abs(B.g-.5))*smoothstep(.55,.8,A.g)*nf*.28;diffuseColor.rgb*=q;`
      )
  );
}
let simMap = 'city',
  airport = null,
  papi = [];
const PA = [2.5, 2.833, 3.167, 3.5];
const textM = (s, bg, fg, w = 128, h = 128, f = 90) =>
  new T.MeshStandardMaterial({
    map: tex(w, h, x => {
      x.fillStyle = bg;
      x.fillRect(0, 0, w, h);
      x.fillStyle = fg;
      x.font = `bold ${f}px Arial`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(s, w / 2, h / 2 + 4);
    }),
    roughness: 0.6
  });
