// ---------- airport (rebuilt when the runway length changes) ----------
const asphT = tex(512, 512, (x, w, h) => {
  x.fillStyle = '#8c8d90';
  x.fillRect(0, 0, w, h);
  speck(x, w, h, ['#7a7b7e', '#9d9ea1', '#85868a', '#6f7073'], 16000, 2);
  x.strokeStyle = '#5558';
  x.lineWidth = 2;
  x.strokeRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    x.fillStyle = i % 2 ? '#0000000d' : '#ffffff0d';
    x.fillRect(Math.random() * w, Math.random() * h, 130, 170);
  }
  x.strokeStyle = '#4443';
  for (let i = 0; i < 6; i++) {
    x.beginPath();
    let a = Math.random() * w,
      b = Math.random() * h;
    x.moveTo(a, b);
    for (let k = 0; k < 6; k++) x.lineTo((a += Math.random() * 40 - 20), (b += Math.random() * 50));
    x.stroke();
  }
});
const rwMat = mulU(new T.MeshStandardMaterial({ color: 0x7d7f83, roughness: 0.8, ...DEC, map: asphT }), wpos, s =>
  s
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;' + NOI)
    .replace(
      '#include <map_fragment>',
      `diffuseColor.rgb*=texture2D(map,vW.xz/15.).rgb;float D=-1500.-vW.z,ax=abs(vW.x);float rb=smoothstep(140.,330.,D)*(1.-smoothstep(560.,1000.,D));
float st=exp(-pow((ax-5.)/2.6,2.))+.45*exp(-pow(ax/2.2,2.));float gr=.55+.45*nn(vec2(vW.x*2.6,vW.z*.035));float rub=clamp(st*gr*(rb*.85+.16),0.,.85);diffuseColor.rgb*=1.-rub;diffuseColor.rgb*=mix(.86,1.1,nn(vW.xz/38.));`
    )
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.86,.5,smoothstep(.55,.8,nn(vW.xz/vec2(19.,60.)))*.6);')
);
const twMat = rwMat.clone();
mulU(twMat, wpos, s =>
  s
    .replace('#include <common>', '#include <common>\nvarying vec3 vW;' + NOI)
    .replace('#include <map_fragment>', 'diffuseColor.rgb*=texture2D(map,vW.xz/22.).rgb*mix(.85,1.15,nn(vW.xz/50.));')
);
twMat.color.set(0xb4b4b0);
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
