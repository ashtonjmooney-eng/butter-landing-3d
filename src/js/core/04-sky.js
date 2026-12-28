// ---------- sky ----------
const skyMat = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  depthTest: false,
  uniforms: { top: U.uSkyTop, low: U.uSkyLow, dir: U.uSunDir, tint: U.uSunTint, night: U.uNight, t: U.uT, disc: { value: 1 }, al: U.uAl, ov: { value: 0 }, oc: { value: new T.Color() }, fc: { value: new T.Color() }, fa: { value: 0 }, fl: { value: 0 }, fd: { value: new T.Vector2(0, 1) } },
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `uniform vec3 top,low,dir,tint;uniform vec3 oc,fc;uniform vec2 fd;uniform float night,t,disc,al,ov,fa,fl;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,dir),0.);
vec3 c=mix(low,mix(top,vec3(.008,.028,.10)*(1.-night*.8),al),1.-pow(1.-y,3.2+al*9.));c+=tint*(pow(s,6.)*.35*(1.-y)+pow(s,60.)*.5);
if(disc>.5)c+=vec3(1.,.86,.6)*smoothstep(.99965,.9998,s)*30.*(1.-night);
if(night>.05){vec3 g=floor(v*260.);float st=step(.9972,h(g.xy+g.z*17.));c+=st*night*smoothstep(.02,.3,y)*(.4+.6*h(g.yz))*.8;}
if(y>.015){vec2 p=v.xz/(v.y+.12)*1.15+t*.0025;float f=fbm(p),k=smoothstep(.53,.86,f)*smoothstep(.015,.22,y)*.85*(1.-al);float lit=fbm(p+dir.xz*.18);
vec3 cc=mix(low*1.05+tint*.35,vec3(1.)*(1.15-night*1.1)+tint*.5,clamp(.55+(f-lit)*2.6,0.,1.));cc=mix(cc,top*.6+.02,night*.9);c=mix(c,cc,k);}
// weather: a closed cloud ceiling, lightning inside it, and fog that thins out upwards
if(ov>.001){vec2 p=v.xz/(y+.16)*.85+t*vec2(.012,.007);float f=fbm(p),g=fbm(p*2.7+f*1.6+t*.01);vec3 o=oc*mix(.62,1.32,smoothstep(.22,.78,f*.62+g*.38));o=mix(oc*1.02,o,smoothstep(.0,.2,y));
o+=vec3(.75,.85,1.15)*fl*(.25+1.5*g)*(.3+.7*pow(max(0.,dot(v,normalize(vec3(fd.x,.35,-fd.y)))),3.));c=mix(c,o,ov);}
if(fa>.001)c=mix(c,fc,1.-exp(-fa/max(y,.012)));
gl_FragColor=vec4(c,1.);}`
});
const dome = new T.Mesh(new T.SphereGeometry(100, 40, 20), skyMat);
dome.frustumCulled = false;
dome.renderOrder = -100;
sc.add(dome);
const envSc = new T.Scene(),
  envDome = new T.Mesh(dome.geometry, skyMat);
envSc.add(envDome);
const envGround = new T.Mesh(new T.CircleGeometry(95, 24), new T.MeshBasicMaterial({ color: 0x445533, side: T.DoubleSide, fog: false }));
envGround.rotation.x = -Math.PI / 2;
envGround.position.y = -4;
envSc.add(envGround);
// what stands on the horizon in reflections: towns, hills or open sea, by place
const ENVP = {
    city: ['#66705a', '#59636b', 9, 0.8],
    valley: ['#4f6a38', '#5d7060', 13, 0],
    island: ['#1d4a62', '#48663c', 14, 0.1],
    bay: ['#2a4f62', '#6b7770', 5, 0.35],
    lax: ['#8b8468', '#8d9094', 5, 0.7],
    free: ['#2c5364', '#64766a', 4, 0.1]
  },
  envBand = new T.Mesh(new T.CylinderGeometry(92, 92, 22, 48, 1, true).translate(0, 7, 0), new T.MeshBasicMaterial({ transparent: true, side: T.BackSide, fog: false }));
envSc.add(envBand);
let envKey = 'city';
function envPlace(k) {
  const [gr, ho, hi, town] = ENVP[k] || ENVP.city,
    r = rng(k.length * 77 + 5);
  envKey = k;
  envGround.userData.c = new T.Color(gr);
  if (envBand.material.map) envBand.material.map.dispose();
  envBand.material.map = tex(1024, 128, (x, w, h) => {
    const y0 = (18 / 22) * h * 0.79 + 18; // the horizon line
    x.fillStyle = ho;
    x.beginPath();
    x.moveTo(0, h);
    for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 - hi * (1.2 + 1.3 * Math.sin((i / w) * 25.13 + 1) * Math.sin((i / w) * 12.57) + 0.7 * Math.sin((i / w) * 69)) - 2);
    x.lineTo(w, h);
    x.fill();
    for (let i = 0; i < 260 * town; i++) {
      const X = r() * w,
        H = 4 + r() * r() * 26;
      x.fillStyle = ['#aab4ba', '#8b96a0', '#c4bfb4', '#5f6f7d', '#b79f88'][(r() * 5) | 0];
      x.fillRect(X, y0 - H, 5 + r() * 9, H + 8);
    }
    x.fillStyle = gr;
    x.fillRect(0, y0 + 2, w, h);
  });
  envBand.material.needsUpdate = true;
}
const pm = new T.PMREMGenerator(rn);
let envRT = null,
  envHr = -9;
