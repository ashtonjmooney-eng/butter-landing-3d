// ---------- shader hooks: one light with a near and a far shadow map, height fog ----------
{
  const C = T.ShaderChunk,
    a = C.lights_fragment_begin,
    i = a.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),
    j = a.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  C.lights_fragment_begin =
    a.slice(0, i) +
    `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 DirectionalLight directionalLight=directionalLights[0];
 getDirectionalLightInfo(directionalLight,directLight);
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){vec3 e=abs(vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w-.5);
  float w=smoothstep(.42,.49,max(e.x,max(e.y,e.z)));
  float s0=w<1.?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
  float s1=w>0.?getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]):1.;
  directLight.color*=mix(s0,s1,w);}
 #elif defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 directLight.color*=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif
` +
    a.slice(j);
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogRay;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\nvFogRay=mvPosition.xyz*mat3(viewMatrix);\n#endif';
  C.fog_pars_fragment =
    '#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear;uniform float fogFar;uniform vec3 uSunDir;uniform vec3 uSunTint;uniform vec4 uWx,uRw;uniform float uRl;varying vec3 vFogRay;\n#endif';
  // weather on the ground: uWx = snow, wetness, world offset. uRw = runway start and direction, uRl its length. Smooth things (water, glass) are left alone
  C.lights_physical_fragment =
    `#ifdef USE_FOG
 if(uWx.x+uWx.y>.001&&roughnessFactor>.2){float up=smoothstep(.5,.86,inverseTransformDirection(normal,viewMatrix).y);
 vec2 wp=cameraPosition.xz+vFogRay.xz,wr=wp-uRw.xy,wq=(wp-uWx.zw)*.045;float al=dot(wr,uRw.zw),sd=abs(wr.x*uRw.w-wr.y*uRw.z);
 float rw=(1.-smoothstep(23.,31.,sd))*step(-60.,al)*step(al,uRl+60.);
 float pt=.5+.25*sin(wq.x+1.7*sin(wq.y*.7))+.25*sin(wq.y*1.3+1.9*sin(wq.x*.6));
 float sk=uWx.x*up*mix(mix(.8,1.,pt),.16*pt,rw),wk=uWx.y*up;
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.34*wk),vec3(.76,.81,.88),sk);
 roughnessFactor=mix(mix(roughnessFactor,mix(.5,.16,pt*rw),wk*mix(.45,.9,rw)),.85,sk);}
#endif
` + C.lights_physical_fragment;
  C.fog_fragment = `#ifdef USE_FOG
 {float d=length(vFogRay);vec3 fr=vFogRay/d;float k=fogFar*fr.y;
 float od=exp(-fogFar*max(cameraPosition.y,0.))*(abs(k*d)<1e-3?d:(1.-exp(-d*k))/k);
 float ff=1.-exp(-fogNear*max(od,0.));float sd=max(dot(fr,uSunDir),0.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uSunTint*pow(sd,8.),ff);}
#endif`;
}
const U = {
  uSunDir: { value: new V3(0, 1, 0) },
  uSunTint: { value: new T.Color(0) },
  uT: { value: 0 },
  uSkyTop: { value: new T.Color() },
  uSkyLow: { value: new T.Color() },
  uNight: { value: 0 },
  uD: { value: 0 },
  uAl: { value: 0 },
  uWx: { value: new T.Vector4() },
  uRw: { value: new T.Vector4() },
  uRl: { value: 3000 }
};
const shareU = s => {
  s.uniforms.uSunDir = U.uSunDir;
  s.uniforms.uSunTint = U.uSunTint;
  s.uniforms.uWx = U.uWx;
  s.uniforms.uRw = U.uRw;
  s.uniforms.uRl = U.uRl;
};
// aircraft stay clean in the snow
const dryU = { value: new T.Vector4() };
T.Material.prototype.onBeforeCompile = function (s) {
  shareU(s);
  if (this.userData.air) s.uniforms.uWx = dryU;
};
