// ---------- main loop ----------
let last = performance.now(),
  slow = 1;
function frame(now) {
  requestAnimationFrame(frame);
  tick(Math.min(now - last, 60) / 1000, now);
  const real = now - last;
  last = now;
  adapt(real, mode != 'replay' && !(mode == 'fly' && g && g.phase == 'air' && g.last < 120));
}
// Draws every view once while the loading words are still on screen. Otherwise the first look into the cockpit, the first
// look into the cabin and the first crash each stop the game for a moment, because their shaders and pictures are not ready
let warmed = null;
// The first drawing of a thing makes its shader program and sends its shapes and pictures to the graphics chip. In the middle of a flight that stopped
// the game for up to a sixth of a second. So all programs are ordered together (the computer makes them side by side, not one after the other), and then
// everything is drawn once into a tiny picture nobody sees: also what is behind the camera, far away, or hidden until something breaks
function warmAll(S, C) {
  const L = [],
    set = (o, k, v) => {
      L.push([o, k, o[k]]);
      o[k] = v;
    },
    walk = (o, hid) => {
      if (o.isLight) return hid && o.visible && set(o, 'visible', false); // the number of lamps is part of every shader
      if (!o.visible) {
        if (o.parent === world) return; // belongs to another place
        set(o, 'visible', true);
        hid = 1;
      }
      if (o.isMesh || o.isPoints || o.isSprite) {
        if (o.frustumCulled) set(o, 'frustumCulled', false);
        if (o.isInstancedMesh && !o.count && o.instanceMatrix.count) set(o, 'count', 1);
        if (!o.geometry.drawRange.count) set(o.geometry.drawRange, 'count', 3);
      }
      for (const c of o.children) walk(c, hid);
    },
    q = Q[qual],
    small = ms => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: ms }),
    a = small(q.ms),
    b = small(0);
  if (q.ao) a.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType, undefined, undefined, undefined, T.NearestFilter, T.NearestFilter);
  walk(S, 0);
  warming = 1;
  if (S === sc) placeAll(sc, false);
  rn.setRenderTarget(a);
  rn.compile(S, C);
  rn.render(S, C);
  if (S === sc && mirQ[qual]) {
    rn.shadowMap.autoUpdate = false;
    rn.setRenderTarget(b);
    rn.render(S, mirC);
    rn.shadowMap.autoUpdate = true;
  }
  warming = 0;
  while (L.length) {
    const [o, k, v] = L.pop();
    o[k] = v;
  }
  rn.setRenderTarget(null); // or the next pass brings the tiny picture back to life
  a.dispose();
  b.dispose();
  sunFar.shadow.needsUpdate = true;
}
function warm() {
  if (!plane || !g || warmed === plane) return;
  warmed = plane;
  const v = view;
  warmAll(sc, cam); // first the big one: all shaders at once
  if (freeOn) for (const k of fkeys) if (SHORE[k]) rn.initTexture(shoreMap(k).t); // the shallow water of every airport on the way
  for (const q of PHONE > 1 ? [] : slim() ? ['Cockpit'] : ['Cockpit', 'Cabin']) {
    view = q;
    tick(0, performance.now());
    if (deckSc) warmAll(deckSc, deckCam);
  }
  view = v;
  tick(0, performance.now());
  camS.vk = null;
  last = performance.now();
}
function tick(rdt, now) {
  if (oldV) return; // an older version is on screen
  let s = null,
    on = false,
    T0 = 0;
  U.uT.value += paused ? 0 : rdt;
  if (mode == 'title') {
    if (!demo) return;
    demoStep(rdt);
    T0 = demo.t;
    particles(demo.t);
    junkM[0].visible = junkM[1].visible = false;
    markG.setDrawRange(0, 0);
    markV = -1;
    markR = null;
    wxDraw(null);
  } else {
    if (!plane) return;
    let dt = rdt;
    if (mode == 'replay') {
      if (rp.play) {
        rp.t += rdt * rp.sp * rp.dir;
        if (rp.t >= rp.b) {
          rp.t = rp.b;
          rp.play = false;
        }
        if (rp.t <= rp.a) {
          rp.t = rp.a;
          rp.play = false;
        }
      }
      if (rp.play && rp.dir > 0 && rp.sp >= 0.5)
        events.forEach(e => {
          if (e.t > rp.last && e.t <= rp.t) onEvent(e);
        });
      dt = Math.abs(rp.t - rp.last);
      rp.last = rp.t;
      s = sample(rp.t);
      on = rp.play && rp.dir > 0;
      T0 = rp.t;
      $('rBar').value = ((rp.t - rp.a) / (rp.b - rp.a)) * 1000;
      $('rBar').style.setProperty('--f', ((rp.t - rp.a) / (rp.b - rp.a)) * 100 + '%');
      $('rTm').textContent = (rp.t - rp.a).toFixed(1) + ' / ' + (rp.b - rp.a).toFixed(1) + ' s';
      $('rPlay').textContent = rp.play && rp.dir > 0 ? '❚❚' : '▶';
      $('rBack').classList.toggle('on', rp.play && rp.dir < 0);
    } else {
      const was = simT;
      if (!paused && !wheelOn) {
        const cr = g.phase == 'crash' ? simT - g.crT : 9;
        slow = cr < 0.75 ? 0.45 : cr < 1.3 ? lerp(0.45, 1, (cr - 0.75) / 0.55) : 1;
        if (tx > 1 && (g.phase != 'air' || g.agl < 1800)) txSet(1);
        dt = rdt * slow * tx;
        let n = dt;
        while (n > 1e-5) {
          const q = Math.min(n, 1 / 60);
          if (!g.done || (g.phase == 'crash' && simT - g.crT < 16) || (cvOn && g.stp && simT - g.stp < 14)) step(q);
          else {
            simT += 0;
          }
          n -= q;
        }
      } else dt = 0;
      if (wheelOn) {
        wxEase(rdt, 1);
        wxTrim();
      }
      if (!paused && simT == was) wxClk += rdt;
      s = { ...g, t: simT };
      if (crash) s.pose = crash.pose;
      if (mode == 'fly' && !g) return;
      T0 = simT;
      on = !paused;
    }
    applyFrame(s);
    siteLod(s);
    const v = s.crashed && !['Side', 'Runway'].includes(view) ? 'Chase' : view,
      cp = v == 'Cockpit',
      cb = v == 'Cabin' && !plane.S.cat;
    plane.hideNose = cp || cb;
    plane.cabin = cb;
    posePlane(plane, s);
    for (const n of ['mid', 'aft', 'fin']) plane.P[n].visible = !cb;
    highSky(s);
    applyDents(plane, s.t);
    if (felled.length) fellAt(s.t);
    showJunk(s.t);
    showMarks(s.t);
    cfgHud(s);
    cameraStep(s, plane, view, mode == 'replay' && !rp.play ? 0.1 : dt, rdt);
    if (cvOn) cvGear(s, s.t);
    wxDraw(s);
    if (cb) plane.P.gearN.visible = false;
    {
      const q = new V3(s.x, freeOn ? s.h + plane.S.yc * 0.6 : Math.max(rough() ? -60 : 2, s.h + plane.S.yc * 0.6), 0).applyMatrix4(_K);
      focus(q.x, q.y, q.z, s.d, plane.S.L);
    }
    particles(s.t);
    if (cp || cb) {
      const D = clean(() => (cb ? (plane.S.conc ? cabinDeck() : jetCabin()) : plane.S.conc ? concDeck() : plane.S.cat ? catDeck() : jetDeck(plane.S.id[0] == 'B', plane.S.id))),
        u = D.userData,
        n = U.uNight.value,
        q = seatOf(),
        f = deckSc !== D;
      if (f) u.fresh = 1;
      deckSc = D;
      D.environment = deckEnv(n);
      u.l.intensity = lerp(4.4, 0.05, n) * (1 - 0.82 * WV.ov);
      u.l.color.copy(sun.color);
      u.hm.intensity = lerp(2.0, 0.1, n) * (1 - 0.45 * WV.dk) + WV.fl * 1.6;
      u.dome.intensity = lerp(0.9, 0.55, n);
      u.fl.intensity = lerp(0.55, 0.5, n);
      u.scr.forEach(m => m.color.setScalar(lerp(1.25, 0.85, n)));
      u.pn.forEach(m => (m.emissiveIntensity = lerp(0.22, 0.95, n)));
      u.tick(s, n, f);
      dCam.fov = cam.fov;
      dCam.far = cb ? 24 : 12;
      dCam.aspect = cam.aspect;
      dCam.updateProjectionMatrix();
      deckCam = dCam;
      dCam.position.set(q.x, q.y, q.z);
      dCam.rotation.set(q.p + lookS.p, lookS.yaw + (q.w || 0), 0);
    } else deckSc = null;
    finalM.uniforms.red.value = cfg.red ? s.red : 0;
    finalM.uniforms.fade.value = 0;
    spot.intensity = Math.max(spot.userData.n || 0, WV.lamp * 0.8) > 0.35 && !s.crashed ? 900 : 0;
    spot.position.set(s.x, s.h + 2.5, -plane.S.L * 0.2);
    spot.target.position.set(s.x, s.h - 14 * Math.min(1, s.h / 14 + 0.3), -120);
    if (freeOn) {
      const y = s.yaw,
        c = Math.cos(y),
        n = Math.sin(y),
        L = plane.S.L * 0.2;
      spot.position.set(s.x - n * L, s.h + 2.5, -c * L).applyMatrix4(_K);
      spot.target.position.set(s.x - n * 120, s.h - 14 * Math.min(1, Math.max(0, s.h) / 14 + 0.3), -c * 120).applyMatrix4(_K);
    }
    spot.target.updateMatrixWorld();
    const dist = 1800 - s.d,
      hh = s.h,
      ang = dist > 1 ? Math.atan2(hh, dist) * 57.2958 : 90;
    papi.forEach((l, i) => l.material.color.set(ang > PA[i] ? 0xffffff : 0xff1a1a).multiplyScalar(2.6));
    hud(s, ang, dist);
  }
  dome.position.copy(cam.position);
  const at = mode == 'title' ? demo.t : mode == 'replay' ? rp.t + 40 : simT + 40;
  for (const a of anims) if (a.map.visible || (a.map.parent && a.map.parent.visible && a.map.visible)) a.f(at);
  if (airport && airport.userData.dish) airport.userData.dish.rotation.y = at * 1.6;
  sockStep(airport, mode == 'title' ? null : s, at);
  if (freeOn)
    for (const k of fkeys) {
      if (siteA[k].userData.dish) siteA[k].userData.dish.rotation.y = at * 1.6;
      if (siteA[k].visible) sockStep(siteA[k], s, at);
    }
  if (mode != 'title') sound(s, on);
  else if (vol) menuSound();
  if (toastT && mode == 'fly' && ready && performance.now() - toastT > 6500) {
    toast('');
    toastT = 0;
  }
  parkStep();
  treeStep();
  cvSea(at + wxClk, mode != 'title' && simMap == 'sea' ? 1 : 0);
  waterStep(s, at + (mode == 'title' ? 0 : wxClk));
  draw();
}
let hudT = 0;
function hud(s, ang, dist) {
  if (performance.now() - hudT < 50) return;
  hudT = performance.now();
  const alt = Math.max(0, s.down ? 0 : (s.h - plane.S.ext) * 3.2808);
  $('spd').textContent = Math.round((s.v + (s.down ? s.wH * clamp(s.v / 30) : 0)) * 1.944);
  $('alt').textContent = Math.round(alt);
  const vs = s.down ? 0 : Math.round(s.vs / 10) * 10;
  $('vsi').textContent = vs;
  $('vsi').style.color = s.down ? '' : s.vs < -1200 ? '#ff8a80' : s.vs < -900 ? '#ffd66b' : '#9dffb8';
  $('pch').style.color =
    s.crashed || (freeOn && !s.down && (g.agl || 0) > 90) ? '' : s.p > plane.S.ta - 0.01 ? '#ff8a80' : s.p > plane.S.ta - 0.045 ? '#ffd66b' : '';
  $('pch').textContent = (Math.round(s.p * 573) / 10 + 0).toFixed(1);
  $('adi').firstChild.style.transform = `translateY(${s.p * 57.3 * 2.4}px) rotate(${-s.roll}rad)`;
  const n = PA.filter(a => ang > a).length,
    pp = dist > 0 && !s.down;
  $('papi').classList.toggle('off', !pp);
  if (pp && $('papi').n !== n) {
    $('papi').n = n;
    $('papi').innerHTML = PA.map((a, i) => `<i style="color:${i < n ? '#fff' : '#ff3b30'};background:${i < n ? '#fff' : '#ff3b30'}"></i>`).join('');
  }
  const left = Math.round(1500 + len - s.d),
    app = s.d < 1500;
  $('altL').textContent = 'Altitude';
  $('pchL').textContent = 'Pitch';
  $('pchU').textContent = 'degrees';
  $('rwl').textContent = app ? (1500 - s.d >= 3000 ? ((1500 - s.d) / 1000).toFixed(1) + ' km' : Math.round(1500 - s.d) + ' m') : left + ' m';
  $('rwn').textContent = app ? 'To runway' : 'Runway left';
  $('rwl').style.color = s.down && left < 400 ? '#ff8a80' : '';
  $('rwp').style.width = clamp(app ? (s.d - g.d0) / (1500 - g.d0) : left / len) * 100 + '%';
  $('rwp').style.background = !app && left < 400 ? '#ff8a80' : '#fff';
  if (freeOn) freeHud(s);
  if (cvOn) cvHud(s);
  else if (!$('catB').hidden || $('brkB').hidden) $('catB').hidden = !($('brkB').hidden = false);
  if (isC()) concHud(s);
  $('rud').classList.toggle('on', mode == 'fly' && !s.crashed && Math.abs(s.wX) > 1.5 && !g.done && (s.down ? !!g.landed || !g.free : (freeOn ? g.agl || 0 : alt) < 700));
  $('roll').classList.toggle('on', !!s.down && !s.crashed && mode == 'fly' && !g.done);
  if (s.down) {
    $('revM').style.width = s.rev * 100 + '%';
    $('brkM').style.width = s.brk * 100 + '%';
  }
}
async function boot() {
  setQuality(cfg.qual);
  needMap('city');
  if (PHONE) await nap();
  buildAirport(len);
  if (PHONE) await nap();
  demoInit();
  if (PHONE) await nap();
  ui();
  applyCfg('x');
  segSync();
  fillR();
  todT();
  lensAll();
  placeAll(sc, true);
  sendOff(0);
  rn.setRenderTarget(rt);
  rn.compile(sc, cam);
  $('load').classList.remove('on');
  requestAnimationFrame(frame);
}
boot();
