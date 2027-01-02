// ---------- free flight: one world, any airport to any airport ----------
// The flight is always simulated in the frame of the nearest runway end (runway from d=1500, along -z), so landings behave exactly as in the landing sim.
// LF carries that frame into the world; the world itself only ever slides, so sun, sky and shadows stay put.
let freeOn = false,
  trip = { from: 'city', to: 'bay' };
let fkeys = SKEY; // the airports that are built. A phone has room for two: the ones on the route
const siteG = {},
  siteA = {},
  _K = new T.Matrix4(),
  _Kq = new T.Quaternion(),
  _fv = new V3(),
  _fq = new T.Quaternion();
const frK = f => SKEY[f >> 1],
  frA = f => SITES[frK(f)].a + (f & 1 ? Math.PI : 0),
  wrapA = a => a - 6.283185 * Math.round(a / 6.283185);
const gPos = (s, o = new V3()) => o.set(s.x, s.h, -s.d).applyMatrix4(SITES[frK(s.fr)].M[s.fr & 1]),
  gYaw = s => wrapA(s.yaw + frA(s.fr)),
  hdgOf = y => (((270 - y * 57.29578) % 360) + 360) % 360;
function applyFrame(s) {
  partG = s.crashed && rough() ? gndAt(s.x, s.d, s.fr) : 0;
  if (!freeOn) {
    LF.matrix.identity();
    LF.matrixWorldNeedsUpdate = true;
    world.position.set(0, 0, s.d);
    _K.identity();
    _Kq.identity();
    return;
  }
  LF.matrix.copy(SITES[frK(s.fr)].M[s.fr & 1]);
  LF.matrixWorldNeedsUpdate = true;
  gPos(s, _fv);
  world.position.set(-_fv.x, 0, -_fv.z);
  _K.makeTranslation(-_fv.x, 0, -_fv.z)
    .multiply(LF.matrix)
    .multiply(_xt.makeTranslation(0, 0, -s.d));
  _Kq.setFromRotationMatrix(LF.matrix);
  const k = frK(s.fr);
  len = SITES[k].len;
  papi = siteA[k].userData[s.fr & 1 ? 'papiB' : 'papi'];
}
// build everything once; later flights reuse it
async function freeWorld(note) {
  if (PHONE) {
    fkeys = [trip.from, trip.to];
    dropMaps(fkeys);
    await nap();
  }
  for (const k of fkeys) {
    if (siteG[k]) continue;
    note('Building ' + names[k] + '…');
    await new Promise(q => setTimeout(q, 40));
    const G = (siteG[k] = new T.Group()),
      s = SITES[k];
    G.matrixAutoUpdate = false;
    G.matrix.copy(s.M[0]);
    G.visible = false;
    world.add(G);
    needMap(k);
    maps[k].visible = false;
    if (PHONE) await nap();
    if (k == 'city' || k == 'valley') {
      if (!farM[k] && PHONE < 2) farM[k] = buildFar(k);
      s.pl = coastPlate(k);
      G.add(s.pl);
    }
    siteA[k] = siteAirport(k, s.len);
    G.add(siteA[k]);
    nightCbs.forEach(f => f(U.uNight.value));
    await (PHONE ? nap() : new Promise(q => setTimeout(q, 20)));
  }
}
function enterFree() {
  freeOn = true;
  envPlace('free');
  envBake();
  if (airport) airport.visible = false;
  ocean.visible = true;
  ocean.position.y = SEA;
  const park = [];
  for (const k of fkeys) {
    const G = siteG[k],
      s = SITES[k];
    G.visible = true;
    G.add(maps[k]);
    maps[k].visible = true;
    const t = maps[k].children.find(o => o.isMesh && (o.material === terrMat || o.userData.land));
    if ((k == 'city' || k == 'valley') && t) t.visible = false;
    else if (t) G.add((s.tm = t));
    if (farM[k]) farM[k].visible = true;
    for (const q of siteA[k].userData.park) {
      const m = new T.Matrix4().makeRotationY(q.ry).setPosition(q.x, 0, q.z).premultiply(s.M[0]);
      park.push({ k: q.k, m, x: m.elements[12], y: m.elements[13], z: m.elements[14] });
    }
  }
  setParked(park, 1);
  wingMat.clearcoat = 0.2;
  wingMat.roughness = 1.3;
  wingMat.metalness = 0.7;
}
function leaveFree() {
  if (!freeOn) return;
  freeOn = false;
  wingMat.clearcoat = 0.7;
  wingMat.roughness = 0.8;
  wingMat.metalness = 1;
  for (const k of SKEY)
    if (siteG[k]) {
      siteG[k].visible = false;
      world.add(maps[k]);
      maps[k].visible = false;
      if (SITES[k].tm) maps[k].add(SITES[k].tm);
      const t = maps[k].children.find(o => o.isMesh && (o.material === terrMat || o.userData.land));
      if (t) t.visible = true;
      if (farM[k]) farM[k].visible = false;
    }
  envPlace(simMap);
  envBake();
  if (airport) airport.visible = true;
  world.position.set(0, 0, 0);
  LF.matrix.identity();
  LF.matrixWorldNeedsUpdate = true;
  len = -1;
}
// scenery detail by distance: the land is always there, towns and airports appear within range
let sceneT = -1;
const farSea = (() => {
    const o = new T.Mesh(new T.PlaneGeometry(1.6e6, 1.6e6), new T.MeshStandardMaterial({ color: 0x0d4058, roughness: 0.35 }));
    o.rotation.x = -Math.PI / 2;
    o.renderOrder = -96;
    o.visible = false;
    world.add(o);
    return o;
  })(),
  deckCl = (() => {
    const o = new T.Mesh(
      new T.PlaneGeometry(520000, 520000),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { o: { value: 0 }, c: { value: new T.Vector2() }, low: U.uSkyLow, n: U.uNight, t: U.uT, fg: { value: new T.Color() } },
        vertexShader:
          'varying vec2 p;varying vec3 E;uniform vec2 c;void main(){vec4 e=modelViewMatrix*vec4(position,1.);E=e.xyz;p=vec2(position.x,-position.y)+c;gl_Position=projectionMatrix*e;}',
        fragmentShader:
          'varying vec2 p;varying vec3 E;uniform float o,n,t;uniform vec3 low;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float F(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*N(p);p=p*2.07+vec2(5.3,2.1);a*=.5;}return s;}void main(){float d=length(E);vec2 q=mod(p,262144.)/5200.;float f=F(q),b=F(q*.22+3.);float k=smoothstep(.50,.70,f*.62+b*.44);float l=clamp(.72+(f-F(q+vec2(.09,.05)))*3.2,.35,1.15);vec3 c=mix(low*.8,vec3(1.),l)*(1.-n*.9);c=mix(c,low,smoothstep(40000.,230000.,d));gl_FragColor=vec4(c,k*o*(1.-smoothstep(120000.,250000.,d))*.93);}'
      })
    );
    o.rotation.x = -Math.PI / 2;
    o.renderOrder = 18;
    o.visible = false;
    world.add(o);
    return o;
  })();
function highSky(s) {
  const h = freeOn ? gPos(s, _fv).y : 0;
  U.uAl.value = smooth(4500, 17000, h);
  const px = _fv.x,
    pz = _fv.z;
  farSea.visible = freeOn && h > 2400;
  farSea.position.set(freeOn ? px : 0, h > 9000 ? SEA : SEA - 40, freeOn ? pz : 0);
  if (freeOn) ocean.visible = h < 9000;
  if (freeOn) {
    const f = v => (Math.abs(v) > 55000 ? Math.round(v / 20000) * 20000 : 0);
    ocean.position.x = f(px);
    ocean.position.z = f(pz);
  }
  deckCl.visible = freeOn && h > 5600;
  if (deckCl.visible) {
    deckCl.position.set(px, 4600, pz);
    deckCl.material.uniforms.c.value.set(px, pz);
    deckCl.material.uniforms.o.value = smooth(5600, 7400, h);
  }
}
function siteLod(s) {
  if (!freeOn) return;
  const p = gPos(s, _fv),
    R = qual == 'low' ? 8500 : qual == 'high' ? 17000 : 12500;
  for (const k of fkeys) {
    const S = SITES[k],
      m = new V3(0, 0, -1500 - S.len / 2 - 300).applyMatrix4(S.M[0]),
      d = Math.hypot(m.x - p.x, m.z - p.z);
    const on = d < R + (maps[k].visible ? 600 : 0);
    if (maps[k].visible != on) {
      maps[k].visible = on;
      focus.d = undefined;
    }
    siteA[k].visible = d < R * 1.5;
    if (farM[k]) {
      const f = new V3(0, 0, 5000).applyMatrix4(S.M[0]);
      farM[k].visible = Math.hypot(f.x - p.x, f.z - p.z) < (qual == 'low' ? 5500 : qual == 'high' ? 12000 : 8000);
    }
  }
}
const gndL = (x, d, fr) => {
    const k = frK(fr),
      S = SITES[k];
    if (fr & 1) {
      x = -x;
      d = 3000 + S.len - d;
    }
    const h = siteH[k](x, -d);
    return Math.max(h, SEA - S.y);
  },
  isSea = (x, d, fr) => {
    const k = frK(fr),
      S = SITES[k];
    return gndL(x, d, fr) <= SEA - S.y + 0.05;
  };
// ground under the aircraft in the landing sim too, where the new airports have real edges
const gndAt = (x, d, fr = g.fr) =>
    freeOn ? gndL(x, d, fr) : ownLand(simMap) ? Math.max(siteH[simMap](x, -d), seaL(simMap)) : 0,
  rough = () => freeOn || ownLand(simMap);
function setFr(f) {
  if (f == g.fr) return;
  const A = SITES[frK(g.fr)].M[g.fr & 1],
    b = SITES[frK(f)].I[f & 1],
    p = _fv.set(g.x, g.h, -g.d).applyMatrix4(A).applyMatrix4(b),
    dy = frA(g.fr) - frA(f);
  g.x = p.x;
  g.h = p.y;
  g.d = -p.z;
  g.yaw = wrapA(g.yaw + dy);
  wxTurn(dy);
  g.fr = f;
  len = SITES[frK(f)].len;
  chaseYaw = null;
  puffs = [];
  g.last = 1e9;
  recT = -1;
}
function pickFr() {
  const p = gPos(g),
    best = fkeys.map(k => {
      const S = SITES[k],
        m = new V3(0, 0, -1500 - S.len / 2).applyMatrix4(S.M[0]);
      return [Math.hypot(m.x - p.x, m.z - p.z) - (k == frK(g.fr) ? 900 : 0), k];
    }).sort((a, b) => a[0] - b[0])[0][1];
  let f = SITES[best].i * 2 + (best == frK(g.fr) ? g.fr & 1 : 0);
  if (best != frK(g.fr)) f += Math.cos(gYaw(g) - SITES[best].a) < 0 ? 1 : 0;
  else if (Math.abs(g.yaw) > 1.85) f ^= 1;
  setFr(f);
}
const SPD = [152, 112, 90],
  vFree = s => (plane.S.conc ? cTarget(s) : s.fs < 3 ? Math.min(SPD[s.fs] * (HV[plane.S.id].v / 72), s.gs ? 122 : 999) : vref(s)),
  VR = () => vref(g) * (plane.S.conc ? 0.985 : 1),
  TMX = { A320: 3.1, A330: 2.75, B777: 3.0, CONC: 3.4, A380: 2.5, B747: 2.8 };
let chaseYaw = null,
  flyAn = {};
function initFree() {
  const k = trip.from;
  g.fr = SITES[k].i * 2;
  g.free = 1;
  len = SITES[k].len;
  Object.assign(g, {
    x: 0,
    d: 1548,
    d0: 1548,
    h: 0,
    p: 0,
    q: 0,
    roll: 0,
    yaw: 0,
    v: 0,
    vs: 0,
    down: 1,
    phase: 'roll',
    nose: 1,
    truck: 1,
    p0: 0,
    tl0: 0,
    tl: 0,
    next: 0,
    ext: 0,
    gs: 1,
    gr: 1,
    fs: cfg.setup ? 2 : 0,
    fl: cfg.setup ? 0.5 : 0,
    sm: cfg.setup ? 1 : 0,
    sp: 0,
    hm: 3600,
    tm: 0,
    th: 0,
    landed: 0,
    ap: 0,
    wasUp: 0,
    last: 1e9
  });
  g.h = -low(g, 'm');
  flyAn = {};
  chaseYaw = null;
  trail = [];
  ready = true;
  my = 0.5;
  mx = 0.5;
  toast(
    'Ready for takeoff at ' + names[k],
    matchMedia('(pointer:coarse)').matches
      ? 'Set Thrust to Max, then pull back at “Rotate”'
      : (bind.thU ? 'Press ' + keyName(bind.thU) : 'Set Thrust') + ' for full thrust. Raise the nose when you hear “Rotate”.'
  );
  g.legend = 1;
}
function setThrust(n) {
  if (mode != 'fly' || paused || !(g.free || cvOn) || g.crashed || g.done) return;
  if (cvOn && g.cp > 0 && g.cp < 6) return n > 1 ? cvLaunch() : undefined; // on the catapult full power means: launch
  n = clamp(n, 0, cvOn ? 3 : 2);
  if (n != g.tm) {
    g.tm = n;
    click();
  }
  cfgHud(g, 1);
}
// take-off run: called from the ground branch every step
function takeoffStep(dt, S, H) {
  if (S.conc) {
    concTakeoff(dt);
    return;
  }
  const tg = g.tm == 2 ? 1 : 0;
  g.th += clamp(tg - g.th, -dt * 0.45, dt * (g.th < 0.3 ? 0.22 : 0.42));
  const T0 = TMX[S.id] * g.th * (1 - 0.28 * (g.v / 90));
  g.v += T0 * dt;
  const vr = VR() - g.wH;
  if (!g.landed) {
    if (g.v > vr - 5 && !g.c1) {
      g.c1 = 1;
      ev('call', { c: 'v1' });
    }
    if (g.v > vr && !g.c2) {
      g.c2 = 1;
      ev('call', { c: 'rotate' });
      toast('Rotate', matchMedia('(pointer:coarse)').matches ? 'Drag up to raise the nose' : 'Move the mouse up to raise the nose');
    }
    if (g.tm == 2 && g.fs == 0 && !g.wf) {
      g.wf = 1;
      toast('Flaps are up', 'Set flaps 1 or 2 for takeoff');
    }
    if (g.tm == 2 && g.sm > 1 && !g.ws) {
      g.ws = 1;
      toast('Spoilers are out', 'Set them to Off or Land');
    }
  }
  // the wing takes over: weight comes off the wheels as speed and angle build
  const V = vref(g),
    va = g.v + g.wH,
    fu = 1 - g.fl,
    pl = 0.003 + (0.125 + 0.03 * fu) * (V / Math.max(20, va)) ** 2,
    lift = va * 197 * (g.p - pl - g.sp * 0.05);
  if (va > 30 && lift > 25 && va > V * 0.86 && !g.done) {
    wxLift();
    g.phase = 'air';
    g.down = 0;
    g.landed = 0;
    g.wasUp = 1;
    g.nose = g.truck = 0;
    g.offN = 0;
    g.vs = 20;
    g.ap = 0;
    g.lift = simT;
    g.last = 1e9;
    g.idle = 0;
    g.cap = 0;
    g.p0 = 0;
    g.pk2 = 0;
  }
}
function airFree(dt, S, H, stick) {
  pickFr();
  const V = vref(g),
    fu = 1 - g.fl,
    gy = gndAt(g.x, g.d),
    lo = low(g, 'm'),
    alt = (g.h + lo - gy) * 3.2808,
    rwy = 1500 - g.d;
  g.agl = alt;
  stick();
  if (held('left')) mx = clamp(mx - dt * 0.9);
  if (held('right')) mx = clamp(mx + dt * 0.9);
  // on final with landing flaps and gear, control blends into exactly the landing-sim feel
  const fin =
    rwy < 9500 &&
    rwy > -len - 400 &&
    Math.abs(g.x) < 260 + Math.max(0, rwy) * 0.13 &&
    Math.abs(g.yaw - Math.asin(clamp(g.wX / Math.max(40, g.v), -0.8, 0.8))) < 0.42 &&
    g.fs >= 3 &&
    g.gs &&
    g.h < 760 &&
    (!g.lift || simT - g.lift > 45) &&
    g.tm < 2;
  g.ap += clamp((fin ? 1 : 0) - g.ap, -dt * 0.6, dt * 0.4);
  if (S.conc) concDyn(dt, S, H, alt, rwy);
  else {
    const pl = 0.003 + (0.125 + 0.03 * fu) * (V / g.v) ** 2,
      trim = 0.05 + 0.05 * fu,
      u = 0.5 - my,
      up = u > 0 ? u * 0.24 + (2 * u) ** 3 * 0.1 : u * lerp(0.34, 0.22, g.ap),
      base = lerp(pl, trim - 0.0225 * fu, g.ap),
      tp = base + up;
    g.q += (H.w * H.w * (tp - g.p) - 1.9 * H.w * g.q) * dt;
    g.p += g.q * dt;
    const sg = clamp(g.vs / (197 * g.v), -0.5, 0.5);
    let vt = vFree(g);
    const D = 0.1 + 0.24 * (g.v / 150) ** 2 + 0.3 * g.fl * (g.v / 72) ** 2 + 0.22 * g.gr * (g.v / 90) ** 2 + g.sp * 1.5 * (g.v / 110) ** 2,
      Tm = TMX[S.id] * (1 - 0.33 * clamp(g.v / 160)),
      flare = g.ap > 0.6 && alt < 30 && rwy < 700;
    if (flare && !g.idle) {
      g.idle = 1;
      if (g.tm == 1) {
        g.tm = 0;
        cfgHud(g, 1);
      }
    } else if (alt > 90) g.idle = 0;
    let want = g.tm == 2 ? Tm : g.tm == 0 ? 0 : clamp(clamp((vt - g.v) * 0.3, -1.4, 1.6) + D + 9.81 * sg, 0, Tm);
    const tt = want / Tm;
    g.th += clamp(tt - g.th, -dt * 0.5, dt * 0.4);
    const aF = g.th * Tm - D - 9.81 * sg,
      dp = g.p - trim,
      aS =
        (g.idle ? -(0.42 + 0.28 * g.fl) - Math.max(0, dp) * 7 : clamp((V - g.v) * 0.35, -1.6, 2) - Math.max(0, dp - 0.115) * 14) - g.sp * (g.idle ? 1.3 : 0.5);
    g.v += lerp(aF, aS, g.tm == 2 ? 0 : g.ap) * dt;
    g.v = clamp(g.v, H.v * 0.62, 185);
    const st = clamp((V * 0.86 - g.v) / (V * 0.12)),
      lt = dp < 0.115 ? dp : 0.115 - Math.min(0.115, (dp - 0.115) * 0.75),
      gust = Math.sin(simT / 0.7) * Math.sin(simT / 1.9) * 70,
      vF = g.v * 197 * (Math.sin(clamp(g.p - pl, -0.6, 0.5)) - st * 0.24) - g.sp * 1500 + gust * 0.6 + g.wV - (1 - Math.cos(g.roll)) * g.v * 22,
      vS = lt * 9000 - 10 * (V - g.wmZ) - (V - g.v) * 32 - g.sp * 800 + (alt < 30 ? (30 - alt) * 5 : 0) + gust + g.wV;
    if (st > 0.25 && alt > 60 && g.ap < 0.5) {
      g.q -= st * 0.1 * dt;
      if (!g.wst || simT - g.wst > 3) {
        g.wst = simT;
        ev('call', { c: 'stall' });
        toast('Stall', 'Lower the nose and add thrust');
      }
    }
    g.vs += (lerp(vF, vS, g.ap) - g.vs) * Math.min(dt * H.vs, 1);
    // bank to turn. On final a small bank slides the aircraft across, as in the landing sim
    const mz = mx - 0.5,
      dz = Math.sign(mz) * Math.max(0, Math.abs(mz) - 0.03),
      rt = clamp(dz * lerp(1.5, 0.86, g.ap), -0.62, 0.62);
    g.roll += (rt + wxRoll() - g.roll) * Math.min(dt * H.vs * lerp(0.95, 1.2, g.ap), 1);
    const yr = ((-9.81 * Math.tan(g.roll)) / g.v) * 1.55;
    g.yaw -= g.cb;
    g.yaw += lerp(yr, (-0.6 * g.roll - g.yaw) * 1.1, g.ap) * dt;
    g.yaw = wrapA(wxLat(dt, g.ap, alt));
    g.h += g.vs * 0.00508 * dt;
    const ceil = 3300 - SITES[frK(g.fr)].y;
    if (g.h > ceil) {
      g.h = ceil;
      g.vs = Math.min(g.vs, 0);
    }
    g.d += (g.v * Math.cos(g.yaw) + g.sl * Math.sin(g.yaw) - g.wH) * dt;
    g.x += (g.sl * Math.cos(g.yaw) + g.wX - g.v * Math.sin(g.yaw)) * dt;
  }
  g.ext += (1 - g.ext) * Math.min(dt * 2.5, 1);
  g.next += (1 - g.next) * Math.min(dt * 2.5, 1);
  g.tl = hangTilt(S) * smooth(0.55, 1, g.gr) * clamp(simT - (g.lift || 0));
  g.spin += ((g.v * dt) / S.tr) * clamp(1 - (simT - (g.lift || 0)) / 6);
  // calls and warnings
  const near = rwy < 11000 && Math.abs(g.x) < 2600;
  if (g.lift && !g.cp && g.vs > 350 && alt > 60) {
    g.cp = 1;
    ev('call', { c: 'positive' });
    toast(
      'Positive climb',
      (bind.gear ? keyName(bind.gear) + ' raises the gear, ' : 'Raise the gear, ') +
        (S.conc ? 'then nose and visor up as you pass 250 knots' : 'then bring the flaps in as you speed up')
    );
  }
  if (g.lift && !g.ca && alt > 1300 && g.tm == 2 && !g.pa) {
    g.ca = 1;
    g.tm = 1;
    if (S.conc) for (let i = 1; i < 5; i++) g['q' + i] = 0;
    cfgHud(g, 1);
    toast(
      S.conc ? 'Reheat off, thrust set to Auto' : 'Thrust set to Auto',
      S.conc
        ? 'Autopilot' + (bind.ap ? ' (' + keyName(bind.ap) + ')' : '') + ' climbs to Mach 2. Or fly her yourself: reheat back on above 25,000 ft.'
        : 'It holds a good speed for your flap setting. Turn towards ' + names[trip.to] + '.'
    );
  }
  if (g.vs < 0) {
    const L = g.last;
    for (const a of CALLS)
      if (alt <= a && L > a && L < 1e8 && near) {
        ev('call', { c: CALLN[a] || String(a) });
        if (a == 20 && plane.type != 1 && plane.type != 3 && plane.type != 6) g.retard = simT + 0.62;
      }
  }
  if (g.retard && simT > g.retard) {
    g.retard = 0;
    ev('call', { c: 'retard' });
  }
  g.last = alt;
  if (alt < 700 && g.vs < -150 && !g.gs && simT > g.gw && (!g.lift || simT - g.lift > 25)) {
    g.gw = simT + 4.2;
    ev('call', { c: 'gear' });
    toast('Landing gear is up', gearTip() + ' now.');
  }
  {
    const a5 = gndAt(g.x - Math.sin(g.yaw) * g.v * 9, g.d + Math.cos(g.yaw) * g.v * 9);
    if ((!g.warn || simT > g.warn) && alt > 40) {
      if (g.h + g.vs * 0.00508 * 9 < a5 + 20 && (a5 > 25 || !near) && alt < 2600 && (!g.lift || simT - g.lift > 12)) {
        ev('call', { c: 'pull up' });
        g.warn = simT + 1.7;
        toast('Terrain ahead', 'Pull up');
      } else if (alt < 900 && near && g.vs < -1650) {
        ev('call', { c: 'pull up' });
        g.warn = simT + 1.7;
      } else if (alt < 900 && near && g.vs < -1250) {
        ev('call', { c: 'sink rate' });
        g.warn = simT + 2.4;
      } else if (Math.abs(g.roll) > 0.66) {
        ev('call', { c: 'bank angle' });
        g.warn = simT + 3;
      }
    }
  }
  if (simT > (g.ob || 0)) {
    g.ob = simT + 0.1;
    const C = maps[frK(g.fr)];
    let hx = g.x,
      hz = -g.d;
    if (g.fr & 1) {
      hx = -hx;
      hz = -(3000 + len) - hz;
    }
    const wb = wingBuilding(C.userData.ob || []);
    if (wb) {
      wingTorn(wb, 'Wing hit a building');
      return;
    }
    for (const o of C.userData.ob || []) {
      if (g.h > o[5] + S.belly[2]) continue;
      const dx = hx - o[0],
        dz2 = hz - o[1];
      if (Math.abs(dx) > 45 || Math.abs(dz2) > 45) continue;
      const c = Math.cos(o[4]),
        s = Math.sin(o[4]),
        lx = dx * c - dz2 * s,
        lz = dx * s + dz2 * c;
      if (Math.abs(lx) < o[2] + S.hw + 3 && Math.abs(lz) < o[3] + S.hw + 3) {
        hitGround('Hit a building');
        return;
      }
    }
  }
  let c = g.h + low(g) - gndAt(g.x, g.d);
  if (c <= 0 && c > -1.2 && g.lift && simT - g.lift < 4 && g.vs > -160) {
    g.h -= c;
    c = 0;
    return;
  }
  if (c <= 0) {
    const field = Math.abs(g.x) < 330 && rwy < 200 && rwy > -len - 200 && gndAt(g.x, g.d) > -0.6 && gndAt(g.x, g.d) < 0.6;
    if (!field || c < -3 || Math.abs(g.yaw) > 0.5)
      hitGround(isSea(g.x, g.d, g.fr) ? 'Came down in the sea' : field ? 'Landed across the runway' : 'Flew into the ground');
    else {
      g.landed = 1;
      g.tm = 0;
      g.idle = 0;
      g.nose = g.truck = 0;
      touchdown();
      cfgHud(g, 1);
    }
  }
}
function hitGround(t) {
  const f = (g.fpm = Math.round(Math.max(0, -g.vs)));
  g.down = 1;
  g.landed = 1;
  g.notes = [t];
  g.r = 6;
  g.redT = 0.32;
  g.redA = 0;
  ev('touch', { r: 6, fpm: f });
  startCrash(0, 1);
}
// camera frame: outside views turn with the aircraft, a little behind it
function freeCam(c, s, v, dt) {
  if (!freeOn) return c;
  const y = s.crashed ? (s.cy === undefined ? crashYaw : s.cy) : s.yaw;
  if (v == 'Crash' && !['Crash', 'Chase', 'Side'].includes(camS.vk)) chaseYaw = null;
  if (v == 'Chase' || v == 'Side' || (s.crashed && v != 'Runway')) {
    chaseYaw = chaseYaw === null ? y : chaseYaw + wrapA(y - chaseYaw) * (v == 'Side' ? 1 : 1 - Math.exp(-dt * 3.2));
    _fq.setFromAxisAngle(_b.set(0, 1, 0), chaseYaw);
    const o = _a.set(s.x, 0, 0);
    c.pos.sub(o).applyQuaternion(_fq).add(o);
    c.q = _fq.clone().multiply(c.q);
  } else if (v == 'Runway' && (Math.abs(s.x) > 700 || s.d < -1500 || s.d > 1500 + len + 1200)) {
    const k = Math.floor(s.t / 7) + '_' + s.fr;
    let A = flyAn[k];
    if (!A) {
      const f = [-Math.sin(s.yaw), Math.cos(s.yaw)],
        sd = Math.floor(s.t / 7) % 2 ? 1 : -1;
      A = flyAn[k] = [s.x + f[0] * s.v * 3.4 + f[1] * sd * 42, s.h + s.vs * 0.00508 * 3.4 + (sd > 0 ? -9 : 14), s.d + f[1] * s.v * 3.4 - f[0] * sd * 42];
    }
    c.pos.set(A[0], Math.max(A[1], gndL(A[0], A[2], s.fr) + 3), s.d - A[2]);
    const a = new V3(s.x, s.h + 4, 0);
    c.q = lookQ(c.pos, a, _b.set(0, 1, 0).clone());
    c.fov = clamp(2 * Math.atan((30 * plane.S.L) / 37 / c.pos.distanceTo(a)) * 57.3, 12, 70);
  }
  return c;
}
let crashYaw = 0;

// houses and trees in the path of a sliding wreck come down; a replay puts them back up
let felled = [],
  knT = 0;
const _z0 = new T.Matrix4().makeScale(0, 0, 0),
  _km = new T.Matrix4();
function fellAt(t) {
  for (const f of felled) {
    const w = t >= f.t;
    if (w != f.on) {
      f.on = w;
      f.m.setMatrixAt(f.i, w ? _z0 : f.M);
      f.m.instanceMatrix.needsUpdate = true;
    }
  }
}
function clearFelled() {
  fellAt(-1);
  felled = [];
  knT = 0;
}
function knock() {
  if (simT - knT < 0.06 || g.v < 4) return;
  knT = simT;
  const C = maps[freeOn ? frK(g.fr) : simMap];
  if (!C) return;
  let hx = g.x,
    hz = -g.d,
    a = g.yaw;
  if (freeOn && g.fr & 1) {
    hx = -hx;
    hz = -(3000 + len) - hz;
    a += Math.PI;
  }
  const s = Math.sin(a),
    c = Math.cos(a),
    S = plane.S,
    L = S.L / 2 + 3,
    W = S.span ? S.span / 2 : S.L * 0.46,
    near = [],
    hit = [],
    E = (m, i) => {
      const e = m.instanceMatrix.array,
        o = i * 16;
      return [e[o + 12], e[o + 13], e[o + 14], Math.hypot(e[o], e[o + 1], e[o + 2])];
    };
  for (const m of C.children) {
    if (!m.isInstancedMesh || !m.boundingSphere || m.instanceMatrix.usage !== T.StaticDrawUsage) continue;
    const b = m.boundingSphere;
    if (Math.hypot(b.center.x - hx, b.center.z - hz) > b.radius + 60) continue;
    near.push(m);
    for (let i = 0; i < m.count; i++) {
      const [x, y, z, w] = E(m, i),
        dx = x - hx,
        dz = z - hz;
      if (Math.abs(dx) > 45 || Math.abs(dz) > 45 || !w) continue;
      const f = -dx * s - dz * c,
        l = Math.abs(dx * c - dz * s),
        r = w > 4 ? w * 0.5 : 0.8;
      if (Math.abs(f) < L + r && (l < S.hw + 1 + r || (f < S.L * 0.12 && f > -S.L * 0.2 && l < W + r && g.h + S.yc - S.hw < y + 9)))
        hit.push([x, z, w > 4 && w < 40 ? 8 : 0.5, y]);
    }
  }
  if (!hit.length) return;
  let n = 0;
  for (const m of near)
    for (let i = 0; i < m.count; i++) {
      const [x, y, z, w] = E(m, i);
      if (!w || !hit.some(h => Math.abs(h[0] - x) < h[2] && Math.abs(h[1] - z) < h[2])) continue;
      m.getMatrixAt(i, _km);
      felled.push({ m, i, M: _km.clone(), t: simT, on: true });
      m.setMatrixAt(i, _z0);
      m.instanceMatrix.needsUpdate = true;
      if (w > 4 || n < 4) {
        n++;
        let X = x,
          Z = z;
        if (freeOn && g.fr & 1) {
          X = -x;
          Z = -(3000 + len) - z;
        }
        for (let k = 0; k < (w > 4 ? 7 : 3); k++)
          puff(
            'dust',
            X + R1(4),
            y + 1 + Math.random() * 4,
            Z + R1(4),
            R1(3) - Math.sin(g.yaw) * g.v * 0.25,
            1 + Math.random() * 3,
            R1(3) - Math.cos(g.yaw) * g.v * 0.25,
            2.2,
            2.4
          );
        if (w > 4)
          for (let k = 0; k < 4; k++)
            scrap(
              k % 2,
              X + R1(3),
              y + 2,
              Z + R1(3),
              R1(6) - Math.sin(g.yaw) * g.v * 0.4,
              3 + Math.random() * 6,
              R1(6) - Math.cos(g.yaw) * g.v * 0.4,
              0.6 + Math.random()
            );
      }
    }
  const q = hit.filter(h => h[2] == 8).length ? 1 : 0.12;
  for (const b of crash.B) b.v.multiplyScalar(1 - 0.09 * q);
  for (const k in crash.dmg) if (k != 'mid') crash.dmg[k] += 0.22 * q * Math.random() * Math.min(1.5, g.v / 40);
}
// a phone keeps only the airports in the list keep: the others are let go, and built again when they are chosen
function dropMaps(keep) {
  if (!PHONE || freeOn) return;
  const old = new Set();
  const bin = o => {
    if (!o) return;
    o.removeFromParent();
    o.traverse(q => {
      old.add(q);
      if (q.geometry) q.geometry.dispose();
      if (q.isInstancedMesh) q.dispose();
      for (const m of [].concat(q.material || [])) for (const i in m) if (m[i] && m[i].isTexture && m[i].isCanvasTexture) m[i].dispose();
    });
  };
  for (const k of new Set([...Object.keys(maps), ...Object.keys(siteG)])) {
    if (SITES[k]) SITES[k].tm = SITES[k].pl = undefined;
    bin(siteG[k]);
    delete siteG[k];
    delete siteA[k];
    if (keep.includes(k)) continue;
    bin(maps[k]);
    bin(farM[k]);
    delete maps[k];
    delete farM[k];
  }
  for (const L of [wets, anims]) for (let i = L.length; i--; ) if (old.has(L[i].map || L[i])) L.splice(i, 1);
}
function needMap(k) {
  if (!maps[k]) {
    maps[k] = buildMap[k]();
    world.add(maps[k]);
    nightCbs.forEach(f => f(U.uNight.value));
  }
  return maps[k];
}
function showMap(k) {
  needMap(k);
  if (envKey != k && !freeOn) {
    envPlace(k);
    envBake();
  }
  for (const i in maps) maps[i].visible = i == k;
  ocean.visible = ownLand(k);
  ocean.position.y = ownLand(k) ? seaL(k) : SEA;
  const L = sLen(k);
  if (simMap != k || L != len) {
    simMap = k;
    len = L;
    buildAirport(L);
  }
  simMap = k;
}

