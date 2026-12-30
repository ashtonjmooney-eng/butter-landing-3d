// ---------- carrier: the sea slides past the ship ----------
// She stands still in the game, so the water moves instead: the wave pattern is shifted by her speed times the time. Foam, wake and the V of waves
// behind her are drawn by the water itself (SHIPW in world/29-water.js). OG Water gets the same foam as a sheet on top.
const cvAft = [-CV.t[0], CV.t[1]]; // the way the water goes, in the landing frame
const cvOg = new T.Mesh(
  new T.PlaneGeometry(420, 4400).rotateX(-Math.PI / 2),
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: { shp: WU.shp, foT: WU.foT, E: { value: new T.Color() }, fogColor: { value: new T.Color() }, fogNear: { value: 0 }, fogFar: { value: 0 }, uSunDir: U.uSunDir, uSunTint: U.uSunTint },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec2 v;uniform vec4 uWx;void main(){v=position.xz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
varying vec2 v;uniform vec4 shp;uniform sampler2D foT;uniform vec3 E;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
${SHIPW}
void main(){vec2 w=v-vec2(0.,length(shp.xy));vec3 k=shFoam(v,w);float fo=texture2D(foT,w/7.3).r*.55+texture2D(foT,w.yx/2.3+.3).r*.45,m=k.x,a=smoothstep(1.02-m,1.6-m*.75,fo+.14)*step(.002,m);
gl_FragColor=vec4(mix(vec3(.10,.34,.36),vec3(.76,.8,.81),a)*E,max(a*.9,k.y*.4));
#include <fog_fragment>
}`
  })
);
cvOg.userData.keep = 1;
cvOg.renderOrder = 4;
cvOg.position.y = CV.sea + 0.15;
cvOg.geometry.translate(0, 0, 2100);
noMir(cvOg);
// called every frame before the water is drawn
function cvSea(t, on) {
  const s = WU.shp.value;
  s.z = on ? 1 : 0;
  s.w = CV.v;
  if (!on) {
    s.x = s.y = 0;
    return;
  }
  s.x = cvAft[0] * CV.v * t;
  s.y = cvAft[1] * CV.v * t;
  cvOg.visible = isOg();
  if (cvOg.visible) cvOg.material.uniforms.E.value.copy(WU.amb.value.copy(hemi.color).multiplyScalar(hemi.intensity * 0.3183)).addScaledVector(sun.color, Math.max(0, sun.intensity * (1 - U.uNight.value) * U.uSunDir.value.y * 0.3183));
}
