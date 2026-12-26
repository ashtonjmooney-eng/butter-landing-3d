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
    '#ifdef USE_FOG\nuniform vec3 fogColor;uniform float fogNear;uniform float fogFar;uniform vec3 uSunDir;uniform vec3 uSunTint;varying vec3 vFogRay;\n#endif';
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
  uAl: { value: 0 }
};
const shareU = s => {
  s.uniforms.uSunDir = U.uSunDir;
  s.uniforms.uSunTint = U.uSunTint;
};
T.Material.prototype.onBeforeCompile = shareU;
