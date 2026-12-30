// ---------- carrier: the machines on deck. Catapult shuttles, blast deflectors, arresting wires, landing light, crew and tractors ----------
// ---- a catapult: the shuttle runs in the slot, the blast deflector rises behind the aircraft. Both follow the flight state (cvGear)
const JBW = 11, // width and length of a blast deflector
  JBL = 4.3;
function cvCat(p, i) {
  const [a, b] = CV.cats[i],
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    ry = Math.atan2(-dx, -dz),
    G = new T.Group();
  G.position.set(a[0], 0, a[1]);
  G.rotation.y = ry;
  p.add(G);
  // shuttle: only its spreader shows above the slot; the launch bar drops into the notch
  const s = new T.Group();
  s.userData.keep = 1;
  G.add(s);
  add(s, Box(0.34, 0.1, 1.5), cvM.steel, 0, 0.06, 0.1);
  const w = add(s, tcFoilBox([[-0.62, 0.02], [-0.42, 0.2], [0.12, 0.24], [0.2, 0.12], [0.3, 0.12], [0.36, 0.26], [0.66, 0.2], [0.9, 0.02]], 0.2), cvM.steel);
  w.position.y = 0.04;
  for (const q of [-1, 1]) add(s, Box(0.05, 0.13, 0.9), cvM.yel, q * 0.125, 0.12, 0.05);
  bake(s);
  // cover at the end of the stroke, where the piston runs into the water brake
  add(G, Box(2.2, 0.08, 3), cvM.steel, 0, 0.03, -L - 3.4);
  // blast deflector: six water-cooled panels hinged along the front edge, two rams under each, in a pit
  const z0 = CV.jbd - JBL / 2,
    pit = cvSign(G, JBW + 0.5, JBL + 0.7, 512, 216, (x, w, h) => {
      const r = rng(8);
      x.fillStyle = '#17191a';
      x.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#060707');
        g.addColorStop(0.6, '#24272a');
        g.addColorStop(1, '#0b0c0d');
        x.fillStyle = g;
        x.fillRect((k * w) / 6 + 6, 12, w / 6 - 12, h - 24);
        x.fillStyle = '#3a3d3e';
        for (const q of [0.25, 0.72]) x.fillRect(((k + q) * w) / 6 - 5, 20, 10, h - 40);
        x.fillStyle = '#5c4a35';
        for (let j = 0; j < 9; j++) x.fillRect((k * w) / 6 + 10 + r() * 60, 16 + r() * (h - 40), 4 + r() * 16, 2 + r() * 5);
      }
      x.strokeStyle = '#c9cbc6';
      x.lineWidth = 5;
      x.strokeRect(3, 3, w - 6, h - 6);
    }, 0, z0 + JBL / 2, 0, -37);
  pit.receiveShadow = true;
  const J = new T.Group();
  J.position.set(0, 0.02, z0);
  J.userData.keep = 1;
  G.add(J);
  const n = 6,
    pw = JBW / n,
    face = M(0x55524c, { roughness: 0.72, metalness: 0.25 }),
    back = M(0x6f7678, { roughness: 0.7, metalness: 0.15 });
  for (let k = 0; k < n; k++) {
    const x = -JBW / 2 + (k + 0.5) * pw;
    add(J, Box(pw - 0.05, 0.09, JBL), face, x, 0, JBL / 2);
    // cooling tubes along the face, scorched in the middle
    for (let j = 0; j < 5; j++) add(J, Box(pw - 0.16, 0.03, 0.5), M([0x4a443c, 0x37332e, 0x2b2825, 0x332f2b, 0x46413a][j], { roughness: 0.8, metalness: 0.2 }), x, 0.055, 0.5 + j * 0.8);
    // ribbed underside
    for (const q of [-0.36, 0, 0.36]) add(J, Box(0.09, 0.3, JBL - 0.3), back, x + q * pw, -0.18, JBL / 2);
    for (const q of [0.5, 1.7, 2.9, 4.0]) add(J, Box(pw - 0.12, 0.22, 0.09), back, x, -0.15, q);
  }
  // red and white edge, so nobody walks into it
  for (const sd of [-1, 1]) for (let k = 0; k < 8; k++) add(J, Box(0.07, 0.16, JBL / 8), k % 2 ? cvM.whi : cvM.red, sd * (JBW / 2 + 0.02), 0, ((k + 0.5) * JBL) / 8);
  for (let k = 0; k < 14; k++) add(J, Box(JBW / 14, 0.12, 0.06), k % 2 ? cvM.whi : cvM.red, -JBW / 2 + ((k + 0.5) * JBW) / 14, 0, JBL);
  bake(J);
  const rams = [];
  for (const x of [-4.6, -2.75, -0.92, 0.92, 2.75, 4.6]) {
    const r = catLink(G, 0.11, 0.07, cvM.haze, cvM.steel);
    r.position.x = 0;
    rams.push([r, x]);
  }
  // holdback bar: it holds the jet against full power until the shuttle pulls it apart
  const hb = new T.Group();
  hb.userData.keep = 1;
  add(hb, Box(0.12, 0.09, 1.7), cvM.steel, 0, 0.16, 0);
  add(hb, Box(0.3, 0.07, 0.35), cvM.yel, 0, 0.05, 0.85);
  add(hb, Cyl(0.07, 0.07, 0.3, 12), cvM.red, 0, 0.18, 0.1, Math.PI / 2);
  bake(hb);
  G.add(hb);
  // steam that always leaks from the slot
  const st = add(G, new T.PlaneGeometry(1.6, L + 8, 1, 40).rotateX(-Math.PI / 2), cvSteamM, 0, 0.35, -L / 2);
  st.userData.keep = 1;
  st.castShadow = st.receiveShadow = false;
  st.renderOrder = 6;
  const st2 = add(G, new T.PlaneGeometry(L + 8, 1.5, 40, 1).rotateY(Math.PI / 2), cvSteamM, 0, 0.62, -L / 2);
  st2.userData.keep = 1;
  st2.castShadow = st2.receiveShadow = false;
  st2.renderOrder = 6;
  return { G, s, J, rams, z0, hb, L, ry, st: [st, st2] };
}
// flat plate with an outline in the (z, y) plane, w wide
const tcFoilBox = (pts, w) => {
  const s = new T.Shape();
  pts.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](-q[0], q[1]));
  return new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2);
};
const cvSteamM = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  uniforms: { t: { value: 0 }, k: { value: 1 }, w: { value: 0 } },
  vertexShader: 'varying vec3 q;varying vec2 v;uniform float w,t;void main(){v=uv;vec3 p=position;q=p;p.x+=w*max(0.,p.y)*.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader: `varying vec3 q;varying vec2 v;uniform float t,k;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float up=q.y+.75+abs(q.x)*0.;float a=n(vec2(q.z*.5,up*1.4-t*1.7))*.6+n(vec2(q.z*1.9+3.,up*3.-t*3.1))*.4;float src=smoothstep(.45,.85,n(vec2(q.z*.13+floor(t*.13),2.)));
float e=abs(q.x)>.001?1.-smoothstep(.1,.8,abs(q.x)):smoothstep(0.,.1,v.y)*(1.-smoothstep(.15,1.,v.y));a=smoothstep(.35,.9,a)*src*e*.34;gl_FragColor=vec4(vec3(.86,.88,.9)*k,a);}`
});
nightCbs.push(n => (cvSteamM.uniforms.k.value = lerp(1, 0.13, n)));
// ---- arresting wires: braided steel rope from sheave to sheave, held a hand's breadth off the deck by leaf springs
const WN = 96, // pieces along a wire
  WK = 7, // corners round it
  cvRope = new T.MeshStandardMaterial({
    roughness: 0.5,
    metalness: 0.25,
    color: 0xd8d2c4,
    map: tex(64, 64, (x, w, h) => {
      x.fillStyle = '#a5a196';
      x.fillRect(0, 0, w, h);
      for (let i = -4; i < 8; i++) {
        x.fillStyle = '#3a3834';
        x.save();
        x.translate(i * 16, 0);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(5, 0);
        x.lineTo(37, 64);
        x.lineTo(32, 64);
        x.fill();
        x.restore();
      }
    })
  });
function cvWire(LG, i) {
  const n = (WN + 1) * WK,
    g = new T.BufferGeometry(),
    ix = [],
    uv = new Float32Array(n * 2);
  for (let k = 0; k <= WN; k++)
    for (let j = 0; j < WK; j++) {
      uv[(k * WK + j) * 2] = (k / WN) * 130;
      uv[(k * WK + j) * 2 + 1] = j / (WK - 1);
      if (k < WN && j < WK - 1) {
        const a = k * WK + j;
        ix.push(a, a + WK, a + 1, a + 1, a + WK, a + WK + 1);
      }
    }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(ix);
  const m = new T.Mesh(g, cvRope);
  m.userData.keep = 1;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  LG.add(m);
  // sheave housings at both ends, with the warning triangle, and the springs under the wire
  const z = -CV.wires[i];
  for (const s of [-1, 1]) {
    const x = s * CV.wb;
    add(LG, Cyl(0.62, 0.74, 0.16, 28), M(0xd9cf9d, { roughness: 0.6 }), x, 0.08, z);
    add(LG, Cyl(0.3, 0.34, 0.12, 20), cvM.steel, x, 0.2, z);
    add(LG, Cyl(0.14, 0.14, 0.05, 6), cvM.dk, x, 0.28, z);
    for (let k = 0; k < 8; k++) add(LG, Cyl(0.03, 0.03, 0.03, 6), cvM.dk, x + Math.cos(k * 0.785) * 0.53, 0.17, z + Math.sin(k * 0.785) * 0.53);
    decal(LG, [[x - s * 0.95, z - 0.62], [x - s * 0.95, z + 0.62], [x - s * 1.75, z]], 0xa8302a, -36);
    add(LG, Box(1.5, 0.1, 0.5), cvM.dark, x + s * 1.1, 0.04, z);
  }
  for (const x of [-9.6, -5.8, -2, 2, 5.8, 9.6])
    for (let k = -2; k <= 2; k++) {
      const a = (k / 2.5) * 1.1,
        o = add(LG, Box(0.075, 0.012, 0.13), cvM.steel, x, 0.02 + 0.1 * Math.cos(a) - 0.03, z + a * 0.24);
      o.rotation.x = a * 0.75;
      o.castShadow = false;
    }
  return { m, i, key: '' };
}
const _wA = [],
  _wb = new V3(),
  _wn = new V3(),
  _wt = new V3();
for (let i = 0; i <= WN; i++) _wA.push(new V3());
// draws wire w in the landing frame. s: flight state. The wire that caught the hook (s.wi) runs as a V from the sheaves to the hook,
// with waves that race along it after the hit. When the hook has let go (s.wu falls to 0) it is pulled back, slack and wriggling
function cvWireAt(W, s) {
  const on = s.wi == W.i + 1,
    a = CV.wires[W.i],
    key = on ? [s.wp, s.wq, s.wh, s.wu, s.wk].map(v => (v || 0).toFixed(3)).join() : 'rest';
  if (key === W.key) return;
  W.key = key;
  const p = on ? s.wp : 0,
    q = on ? s.wq : 0,
    t = on ? s.wk : 9,
    l = on ? s.wu : 1,
    B = CV.wb,
    r = 0.019;
  for (let k = 0; k <= WN; k++) {
    const u = (k / WN) * 2 - 1,
      P = _wA[k];
    if (!on || (p < 0.02 && t > 1)) {
      P.set(u * B, 0.075 + 0.035 * Math.pow(Math.abs(Math.cos(u * 7.95)), 6), -a);
      continue;
    }
    // tight: straight from each sheave to the hook. The point where it bends is at c along the wire
    const c = clamp(q / B, -0.95, 0.95),
      f = u < c ? (u + 1) / (c + 1) : (1 - u) / (1 - c),
      len_ = Math.hypot(p, B),
      vx = u < c ? lerp(-B, q, f) : lerp(B, q, f);
    // kink wave: it leaves the hook, meets the sheave, comes back and dies out
    const e = Math.exp(-t * 2.1),
      ph = t * 165 - (1 - f) * len_,
      wv = Math.sin(ph * 0.42) * Math.min(1, f * 9) * Math.min(1, (1 - f) * 7) * (ph > 0 ? 1 : 0),
      hi = Math.sin(f * Math.PI) * e;
    const zT = -a - p * f,
      yT = 0.05 + (Math.max(0.05, s.wh) - 0.05) * f + Math.abs(wv) * e * 0.55 + hi * 0.14 * Math.abs(Math.sin(t * 38 + f * 9));
    // slack: a rounded loop on the deck
    const zS = -a - p * Math.pow(Math.sin((f * Math.PI) / 2), 1.35),
      xS = u < c ? lerp(-B, q, Math.pow(f, 0.8)) : lerp(B, q, Math.pow(f, 0.8)),
      sn = (1 - l) * Math.min(1, p / 12);
    P.set(
      lerp(xS + Math.sin(f * 21 + p * 0.9) * 0.55 * sn * Math.sin(f * Math.PI), vx, l) + wv * e * (u < c ? 0.9 : -0.9) * (p / len_),
      lerp(0.05 + Math.abs(Math.sin(f * 13 + p * 1.7)) * 0.12 * sn, yT, l),
      lerp(zS + Math.cos(f * 17 + p * 0.7) * 0.7 * sn * Math.sin(f * Math.PI), zT, l) + wv * e * 0.9 * (B / len_)
    );
  }
  const A = W.m.geometry.attributes,
    pa = A.position.array,
    na = A.normal.array;
  let o = 0;
  for (let k = 0; k <= WN; k++) {
    _wt.copy(_wA[Math.min(WN, k + 1)]).sub(_wA[Math.max(0, k - 1)]).normalize();
    _wn.set(0, 1, 0).addScaledVector(_wt, -_wt.y).normalize();
    _wb.crossVectors(_wt, _wn);
    for (let j = 0; j < WK; j++, o += 3) {
      const an = (j / (WK - 1)) * 6.2832,
        c = Math.cos(an),
        n = Math.sin(an);
      for (const [i, x] of [[0, 'x'], [1, 'y'], [2, 'z']]) {
        const d = _wn[x] * c + _wb[x] * n;
        na[o + i] = d;
        pa[o + i] = _wA[k][x] + d * r;
      }
    }
  }
  A.position.needsUpdate = A.normal.needsUpdate = true;
}
// ---- the landing light ("meatball"): a column of lenses. The pilot sees the amber ball level with the green arms when he is on the slope
const OLX = -29.5, // place in the landing frame: metres to the left, metres from the ramp
  OLD = 118,
  cvBall = { u: { a: { value: 0 }, on: { value: 1 }, wo: { value: 0 } } };
function cvLens(LG, L) {
  const G = new T.Group();
  G.position.set(OLX, 0, -OLD);
  LG.add(G);
  const hz = cvM.haze;
  add(G, Box(9.6, 0.25, 2.2), hz, 0, -0.3, 0);
  add(G, Box(9.6, 0.5, 0.3), hz, 0, -0.7, 0.8);
  for (const x of [-3.6, 0, 3.6]) beam(G, [x, -0.5, 0.6], [x + 0.4, -3.6, 0], 0.24, hz);
  add(G, Box(1.7, 0.9, 1.1), hz, 0, 0.45, -0.1);
  for (const s of [-1, 1]) {
    beam(G, [s * 0.75, 0.3, -0.6], [s * 0.75, 3.6, -0.5], 0.12, hz);
    // arms with the green reference lights
    add(G, Box(3.0, 0.42, 0.22), cvM.dk, s * 2.45, 2.25, 0);
    for (let i = 0; i < 6; i++) add(G, Cyl(0.15, 0.15, 0.14, 16), cvBall.g || (cvBall.g = new T.MeshBasicMaterial({ color: 0x37ff7c })), s * (1.2 + i * 0.5), 2.25, 0.1, Math.PI / 2);
    beam(G, [s * 3.4, 2.1, 0], [s * 2.6, 0, 0], 0.09, hz);
    // columns with the red wave-off lights, green cut lights above
    add(G, Box(0.46, 2.7, 0.2), cvM.dk, s * 0.98, 2.3, -0.02);
    for (let i = 0; i < 5; i++) add(G, Cyl(0.14, 0.14, 0.12, 14), cvBall.r || (cvBall.r = new T.MeshBasicMaterial({ color: 0x5a0c08 })), s * 0.98, 1.2 + i * 0.46, 0.1, Math.PI / 2).position.x = s * 0.98 + (i % 2 ? 0.0 : 0);
    add(G, Cyl(0.13, 0.13, 0.12, 14), cvBall.g, s * 0.55, 3.75, 0.05, Math.PI / 2);
  }
  add(G, Box(1.2, 3.0, 0.75), cvM.dk, 0, 2.25, -0.36);
  add(G, Box(1.3, 0.1, 0.9), hz, 0, 3.78, -0.36);
  const m = new T.ShaderMaterial({
    uniforms: cvBall.u,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // twelve lens cells. a: the pilot's angle above the slope, in units of half the column
    fragmentShader: `varying vec2 v;uniform float a,on,wo;void main(){float n=12.,c=v.y*n,i=floor(c),f=fract(c);float e=smoothstep(0.,.07,f)*(1.-smoothstep(.93,1.,f));
float d=abs(c-(a*.5+.5)*n);float b=(1.-smoothstep(.75,1.15,d))*on;vec3 k=a<-.68?vec3(1.,.06,.02):vec3(1.,.6,.1);float r=abs(fract(v.x*26.)-.5);
vec3 o=vec3(.018,.022,.026)*(.6+r)*e+k*b*(3.2+2.*e);gl_FragColor=vec4(o,1.);}`
  });
  const q = add(G, new T.PlaneGeometry(0.92, 2.9), m, 0, 2.25, 0.03);
  q.castShadow = false;
  q.userData.keep = 1;
  // seen from far away the lights are points
  const h = [[0, 2.25, 0.2, 0xffb030, 2.6]];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) h.push([s * (1.2 + i * 0.5), 2.25, 0.2, 0x25ff70, 0.75]);
  halos(G, h);
  const H = G.children[G.children.length - 1];
  H.userData.keep = 1;
  cvBall.h = H;
  cvBall.G = G;
  return G;
}
// ball position for an eye at a point of the landing frame: 0 on the slope, 1 at the top of the lens, -1 at the bottom
const cvMeat = (x, y, d) => {
  const a = 1500 + OLD - d; // metres to the lens
  if (a < 8) return 9;
  // the lens is stabilised and set for this jet: a pilot who stays on the slope brings the hook down between wires two and three
  const y0 = CV.eye[0] + (CV.aim + CV.eye[1] - OLD) * Math.tan(CV.gs);
  return (Math.atan2(y - y0, a) - CV.gs) / 0.0165;
};
// ---- people. Every job on a flight deck has its own shirt colour
const JERSEY = { y: 0xe9b91c, g: 0x2f7d46, r: 0xb8261f, b: 0x2456a8, w: 0xe6e8e4, n: 0x6d4327, p: 0x6a3f94 };
// parts of a sailor facing -z. pose: 0 stands, 1 walks, 2 kneels, 3 hands behind the back, 4 arm out
function cvMan(p, x, z, ry, j = 'g', pose = 0) {
  const g = kitAt(p, x, z, ry),
    c = M(JERSEY[j], { roughness: 0.85 }),
    nav = M(0x242c3c, { roughness: 0.9 }),
    sk = M(0xb98563, { roughness: 0.75 }),
    hel = M(j == 'n' ? 0x5d3a22 : j == 'w' ? 0xf0f0ec : new T.Color(JERSEY[j]).multiplyScalar(0.92).getHex(), { roughness: 0.45 }),
    kn = pose == 2,
    y0 = kn ? -0.43 : 0,
    st = pose == 1 ? 0.24 : 0.05;
  for (const s of [-1, 1]) {
    if (kn) {
      if (s < 0) {
        rod(g, [s * 0.1, 0.5, 0], [s * 0.12, 0.07, 0.03], 0.075, nav, 7);
        rod(g, [s * 0.12, 0.08, 0.03], [s * 0.12, 0.09, 0.44], 0.06, nav, 7);
      } else {
        rod(g, [s * 0.1, 0.5, 0], [s * 0.12, 0.5, -0.42], 0.075, nav, 7);
        rod(g, [s * 0.12, 0.5, -0.42], [s * 0.12, 0.08, -0.4], 0.06, nav, 7);
        add(g, Box(0.1, 0.08, 0.27), cvM.blk, s * 0.12, 0.05, -0.45);
      }
    } else {
      rod(g, [s * 0.09, 0.9, 0], [s * 0.1, 0.47, -s * st * 0.6 - 0.02], 0.078, nav, 7);
      rod(g, [s * 0.1, 0.48, -s * st * 0.6 - 0.02], [s * 0.1, 0.09, -s * st], 0.062, nav, 7);
      add(g, Box(0.1, 0.09, 0.27), cvM.blk, s * 0.1, 0.05, -s * st - 0.05);
    }
    const sh = [s * 0.21, 1.41 + y0, 0];
    let el = [s * 0.29, 1.15 + y0, s * st * 0.5 + 0.03],
      ha = [s * 0.26, 0.9 + y0, s * st - 0.12];
    if (pose == 3) (el = [s * 0.31, 1.16, 0.1]), (ha = [s * 0.05, 0.98, 0.19]);
    if (pose == 4 && s > 0) (el = [0.42, 1.36, -0.12]), (ha = [0.44, 1.38, -0.42]);
    rod(g, sh, el, 0.055, c, 7);
    rod(g, el, ha, 0.045, c, 7);
    add(g, Ball(0.052, 7), M(0x3d3a30), ...ha);
  }
  add(g, memo('cvtor', () => pillow(0.42, 0.62, 0.25, { n: 4, q: 3.2, waist: 0.14 })), c, 0, 1.18 + y0, 0);
  // float coat
  add(g, memo('cvvest', () => pillow(0.44, 0.44, 0.31, { n: 4, q: 3.4, waist: 0.08 })), c, 0, 1.25 + y0, 0.005);
  add(g, Box(0.45, 0.045, 0.3), M(0xc9cdc8), 0, 1.13 + y0, 0);
  for (const s of [-1, 1]) add(g, Box(0.05, 0.36, 0.3), M(0xc9cdc8), s * 0.12, 1.27 + y0, 0.0);
  add(g, Cyl(0.05, 0.055, 0.1, 8), sk, 0, 1.52 + y0, 0);
  add(g, Ball(0.102, 10).scale(0.9, 1.15, 1), sk, 0, 1.635 + y0, 0);
  // cranial helmet with ear cups and goggles
  add(g, new T.SphereGeometry(0.124, 12, 7, 0, 6.3, 0, 1.75).scale(0.95, 1.05, 1.08), hel, 0, 1.665 + y0, 0.006);
  for (const s of [-1, 1]) add(g, Cyl(0.055, 0.055, 0.055, 12), hel, s * 0.118, 1.625 + y0, 0.005, 0, 0, Math.PI / 2);
  add(g, Box(0.17, 0.062, 0.05), cvM.win, 0, 1.655 + y0, -0.103);
  return g;
}
// the catapult officer: he looks at the jet, returns the salute, kneels, touches the deck and points forward
function cvShooter(p, x, z, ry) {
  const o = kitAt(p, x, z, ry);
  o.userData.keep = 1;
  const poses = [];
  for (const f of [
    g => cvMan(g, 0, 0, 0, 'y', 0),
    g => {
      const m = cvMan(g, 0, 0, 0, 'y', 0);
      const c = M(JERSEY.y, { roughness: 0.85 });
      rod(m, [0.21, 1.41, 0], [0.4, 1.66, -0.06], 0.056, c, 7);
      rod(m, [0.4, 1.66, -0.06], [0.33, 2.0, -0.12], 0.046, c, 7);
      add(m, Box(0.05, 0.16, 0.09), M(0x3d3a30), 0.32, 2.07, -0.13);
    },
    g => {
      const m = cvMan(g, 0, 0, 0, 'y', 2);
      const c = M(JERSEY.y, { roughness: 0.85 });
      rod(m, [-0.21, 0.98, 0], [-0.62, 1.06, -0.05], 0.056, c, 7);
      rod(m, [-0.62, 1.06, -0.05], [-1.02, 1.14, -0.08], 0.046, c, 7);
    }
  ]) {
    const g = new T.Group();
    g.userData.keep = 1;
    o.add(g);
    f(g);
    bake(g);
    g.visible = false;
    poses.push(g);
  }
  return { o, poses };
}
// ---- vehicles
const cvTug = (p, x, z, ry) => {
  // low yellow deck tractor
  const g = kitAt(p, x, z, ry),
    y = cvM.yel,
    b = cvM.blk;
  add(g, RSb(1.75, 0.62, 4.0, 0.12), y, 0, 0.66, 0);
  add(g, Box(1.8, 0.2, 4.1), b, 0, 0.36, 0);
  add(g, RSb(1.5, 0.22, 1.5, 0.08), y, 0, 1.03, -1.1);
  for (let i = 0; i < 5; i++) add(g, Box(1.1, 0.03, 0.07), b, 0, 1.15, -1.6 + i * 0.22);
  add(g, Box(0.6, 0.14, 0.55), b, -0.35, 1.02, 0.55);
  add(g, Box(0.6, 0.55, 0.12), b, -0.35, 1.25, 0.86, -0.15);
  add(g, new T.TorusGeometry(0.2, 0.02, 6, 18), b, -0.35, 1.32, 0.05, -0.9);
  rod(g, [-0.35, 1.0, -0.15], [-0.35, 1.32, 0.05], 0.03, b);
  wheels4(g, 0.82, -1.25, 1.25, 0.42, 0.3);
  add(g, Box(1.3, 0.75, 0.9), y, 0, 1.2, 1.6);
  add(g, Box(1.1, 0.4, 0.02), b, 0, 1.25, 2.06);
  for (const s of [-1, 1]) add(g, Cyl(0.09, 0.09, 0.05, 12), cvM.lamp, s * 0.6, 0.78, -2.02, Math.PI / 2);
  add(g, Cyl(0.06, 0.07, 0.12, 10), G(0xffa21f), 0.5, 1.66, 1.6);
  return g;
};
const cvBar = (p, x, z, ry) => {
  // tow bar
  const g = kitAt(p, x, z, ry);
  rod(g, [0, 0.3, -2.2], [0, 0.3, 2.2], 0.06, cvM.yel);
  add(g, Box(1.0, 0.12, 0.15), cvM.yel, 0, 0.3, 2.2);
  for (const s of [-1, 1]) add(g, Cyl(0.17, 0.17, 0.09, 14), cvM.blk, s * 0.3, 0.17, 0.6, 0, 0, Math.PI / 2);
};
const cvFire = (p, x, z, ry) => {
  const g = kitAt(p, x, z, ry),
    y = cvM.yel;
  add(g, RSb(2.0, 1.0, 4.4, 0.14), y, 0, 0.95, 0);
  add(g, Box(2.04, 0.2, 4.44), cvM.blk, 0, 0.42, 0);
  wheels4(g, 0.92, -1.4, 1.4, 0.5, 0.34);
  add(g, Box(1.9, 0.75, 1.2), y, 0, 1.75, 1.2);
  add(g, Cyl(0.5, 0.5, 1.5, 18), cvM.red, 0, 1.75, -0.4, 0, 0, Math.PI / 2);
  add(g, Cyl(0.08, 0.1, 1.5, 10), cvM.red, 0, 2.2, -1.4, 1.35);
  add(g, Box(0.6, 0.5, 0.5), cvM.blk, -0.5, 1.6, -1.5);
  cvSignW(g, 'FIRE', 1.5, 0.5, -1.02, 0.95, 0, -Math.PI / 2);
  cvSignW(g, 'FIRE', 1.5, 0.5, 1.02, 0.95, 0, Math.PI / 2);
};
const cvSignW = (p, t, w, h, x, y, z, ry, col = '#141414') => {
  const o = cvSign(p, w, h, 256, Math.round((256 * h) / w), (c, W, H) => {
    c.font = `900 ${H * 0.9}px Arial`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(t, W / 2, H * 0.55, W);
  }, 0, 0);
  o.geometry.rotateX(Math.PI / 2);
  o.rotation.set(0, ry, 0);
  o.position.set(x, y, z);
  o.renderOrder = 2;
  o.layers.set(0);
  return o;
};
// the big crane that clears wrecks
const cvCrane = (p, x, z, ry) => {
  const g = kitAt(p, x, z, ry),
    y = cvM.yel,
    b = cvM.blk;
  add(g, RSb(3.6, 1.1, 8.4, 0.16), y, 0, 1.55, 0);
  add(g, Box(3.7, 0.25, 8.5), b, 0, 1.0, 0);
  for (const s of [-1, 1]) for (const q of [-2.9, 2.9]) {
    add(g, Cyl(0.95, 0.95, 0.75, 24), b, s * 1.7, 0.95, q, 0, 0, Math.PI / 2);
    add(g, Cyl(0.45, 0.45, 0.8, 16), y, s * 1.7, 0.95, q, 0, 0, Math.PI / 2);
  }
  add(g, Box(1.5, 1.5, 1.7), y, -1, 2.85, -2.9);
  add(g, Box(1.35, 0.8, 1.72), cvM.win, -1, 3.05, -2.92);
  add(g, Box(2.6, 1.3, 2.4), y, 0.2, 2.7, 2.6);
  // jib: four chords with lacing
  const A = [0, 2.6, 1.2],
    B = [0, 8.8, -9.4];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) beam(g, [sx * 0.6, A[1] + sy * 0.4, A[2]], [sx * 0.24, B[1] + sy * 0.2, B[2]], 0.13, y);
  for (let i = 0; i < 13; i++) {
    const f = q => {
        const t = q / 13;
        return [lerp(0.6, 0.24, t), lerp(A[1], B[1], t), lerp(A[2], B[2], t), lerp(0.4, 0.2, t)];
      },
      a = f(i),
      c = f(i + 1);
    for (const s of [-1, 1]) {
      beam(g, [s * a[0], a[1] - a[3], a[2]], [s * c[0], c[1] + c[3], c[2]], 0.06, y);
      beam(g, [-a[0], a[1] + s * a[3], a[2]], [c[0], c[1] + s * c[3], c[2]], 0.06, y);
    }
  }
  for (const s of [-1, 1]) rod(g, [s * 0.5, 4.6, 3.2], [s * 0.2, 8.9, -9.3], 0.035, b);
  beam(g, [-0.6, 3.2, 3.2], [0, 4.8, 3.2], 0.16, y);
  beam(g, [0.6, 3.2, 3.2], [0, 4.8, 3.2], 0.16, y);
  rod(g, [0, 8.7, -9.4], [0, 5.4, -9.4], 0.03, b);
  add(g, Box(0.4, 0.7, 0.4), cvM.red, 0, 5.2, -9.4);
};
