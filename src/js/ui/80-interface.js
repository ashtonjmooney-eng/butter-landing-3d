// ---------- interface ----------
const SK = 'butter3d';
try {
  Object.assign(cfg, JSON.parse(localStorage.getItem(SK) || '{}'));
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(SK, JSON.stringify(cfg));
  } catch (e) {}
};
if (!Q[cfg.qual]) cfg.qual = 'medium';
if (PHONE > 1) cfg.qual = 'low';
if (!VOICES[cfg.voice]) cfg.voice = 'captain';
view = VIEWS.includes(cfg.view) ? cfg.view : 'Chase';
len = +cfg.len || 3000;
const names = Object.fromEntries(SKEY.map(k => [k, SITES[k].name]));
try {
  Object.assign(names, JSON.parse(localStorage.getItem('butterMaps3') || '{}'));
} catch (e) {}
let toastT = 0;
function toast(a, b = '') {
  $('toast').innerHTML = a ? `<b>${a}</b>${b ? `<small>${b}</small>` : ''}` : '';
  $('toast').classList.toggle('on', !!a);
  toastT = performance.now();
}
function card(h, c, conf) {
  const r = $('res');
  r.innerHTML = h
    ? `<div class="card lg thick">${h}</div>` +
      (conf && !calm()
        ? Array.from(
            { length: 46 },
            (_, i) =>
              `<span class="bit" style="background:hsl(${i * 47},90%,62%);--x:${Math.cos(i * 2.4) * (80 + i * 6)}px;--y:${Math.sin(i * 2.4) * (60 + i * 4) + 120}px"></span>`
          ).join('')
        : '')
    : '';
}
function results(t, c, st, sub) {
  card('');
  $('rT').textContent = t;
  $('rT').style.color = c;
  $('rS').innerHTML = [0, 1, 2, 3, 4].map(i => `<i class="${i < st ? 'on' : ''}">★</i>`).join('');
  $('rD').textContent = sub;
  $('rN').textContent = g.crashed ? '' : g.notes.join(' · ');
  $('rwrap').classList.add('on');
  toast('');
}
function ui() {
  document.body.dataset.mode = mode;
  document.body.classList.toggle('paused', paused);
  $('next').textContent = !cvOn ? 'Fly onward' : cvCatN() ? 'Practise the landing' : 'Launch from the catapult';
  if (cvOn) $('next').hidden = false;
  $('again3').textContent = cvOn ? 'Start again' : 'Restart approach';
  if (mode != 'fly' || !g.done) $('rwrap').classList.remove('on');
  else $('rwrap').classList.add('on');
}
const SEL = {
  app: [
    ['short', 'Short'],
    ['normal', 'Normal'],
    ['long', 'Long']
  ],
  type: [
    ['2', 'Airbus A320neo'],
    ['0', 'Airbus A330-200'],
    ['1', 'Boeing 777-200ER'],
    ['5', 'Airbus A380-800'],
    ['6', 'Boeing 747-400'],
    ['3', 'Concorde'],
    ['4', 'F-14 Tomcat']
  ],
  liv: LIV.map((l, i) => [String(i), l.n + ' livery']),
  len: [
    ['1500', 'Short, 1500 m'],
    ['2200', 'Medium, 2200 m'],
    ['3000', 'Long, 3000 m'],
    ['4000', 'Very long, 4000 m']
  ],
  ctl: [
    ['0', 'Pitch only'],
    ['1', 'Pitch, roll and steering']
  ],
  qual: [
    ['low', 'Low'],
    ['medium', 'Medium'],
    ['high', 'High']
  ],
  susp: [
    ['soft', 'Smooth'],
    ['real', 'Realistic']
  ],
  water: [
    ['3d', '3D Water'],
    ['og', 'OG Water']
  ],
  voice: Object.entries(VOICES).map(([k, v]) => [k, v.n]),
  view: VIEWS.map(v => [v, v]),
  cvs: CVST.map(c => [c[0], c[1]]),
  cst: [
    ['rwy', 'On the runway'],
    ['m1', 'Mach 0.95, climbing'],
    ['m2', 'Mach 2 cruise']
  ],
  fuel: [
    ['20', '20 t, light'],
    ['40', '40 t'],
    ['65', '65 t'],
    ['95', '95 t, full']
  ],
  seat: [
    ['m', 'Between the pilots'],
    ['c', "Captain's seat"]
  ],
  cseat: [
    ['a', 'In the aisle'],
    ['w', 'At the window']
  ]
};
document.querySelectorAll('[data-k]').forEach(e => {
  const k = e.dataset.k;
  if (SEL[k]) e.innerHTML = SEL[k].filter(o => k != 'type' || o[0] != '4').map(o => `<option value="${o[0]}">${o[1]}</option>`).join('');
  const set = () => {
    e.type == 'checkbox' ? (e.checked = cfg[k]) : (e.value = cfg[k]);
  };
  e.sync = set;
  set();
  e.addEventListener('input', () => {
    cfg[k] = e.type == 'checkbox' ? e.checked : e.type == 'range' ? +e.value : e.value;
    save();
    document.querySelectorAll(`[data-k="${k}"]`).forEach(q => q !== e && q.sync());
    applyCfg(k);
  });
});
// Concorde has liveries of its own; each kind remembers its last one
const livOk = l => !!l && !!l.sst == (cfg.type == '3') && !!l.navy == (cfg.type == '4');
function livFill() {
  // every kind of aircraft has its own paint schemes, and each kind remembers the last one
  const c = cfg.type == '3',
    n = cfg.type == '4',
    kp = c ? 'livC' : n ? 'livN' : 'livJ';
  if (!livOk(LIV[+cfg.liv])) cfg.liv = cfg[kp];
  if (!livOk(LIV[+cfg.liv])) cfg.liv = c ? '15' : n ? '20' : '0';
  cfg[kp] = cfg.liv;
  document.querySelectorAll('[data-k=liv]').forEach(e => {
    e.innerHTML = LIV.map((l, i) => (livOk(l) ? `<option value="${i}">${l.n} livery</option>` : '')).join('');
    e.value = cfg.liv;
  });
  document.body.dataset.mt = c ? 'conc' : n ? 'cat' : 'jet';
}
function applyCfg(k) {
  if (k == 'cseat') lookS.yaw = lookS.p = 0;
  if (k == 'type' || k == 'liv') {
    livFill();
    save();
  }
  if ((k == 'cst' || k == 'fuel') && mode == 'fly' && isC() && freeOn) toast('Saved', 'Used on your next flight');
  if (k == 'type' || k == 'liv') {
    if (mode != 'title') loadPlane();
    if (mode == 'fly' && k == 'type') reset();
    else if (mode == 'fly' && g.crashed) reset();
  }
  if (k == 'len' && !freeOn && (mode == 'title' || sLen(cfg.map) != len)) {
    if (mode == 'title') {
      len = +cfg.len;
      buildAirport(len);
    } else {
      len = sLen(cfg.map);
      buildAirport(len);
    }
    if (mode == 'fly') reset();
  }
  if (k == 'app') appHint();
  if (k == 'bobT' || k == 'bobI') bobUI();
  if (k == 'time' && mode != 'title') setTime(cfg.time);
  if (k == 'qual') {
    setQuality(cfg.qual);
    lensAll();
  }
  if (k == 'view') {
    view = cfg.view;
    segSync();
  }
  $('tiltB').hidden = cfg.type == '2' || cfg.type == '4';
  $('cabB').hidden = isC() || cfg.type == '4';
}
function freePlane(p) {
  p.root.removeFromParent();
  p.root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
  });
  if (p.doors) p.doors.skin.forEach(m => m.dispose());
}
// aircraft paint is marked, so snow and rain on the ground leave it alone
const dryAir = P => (P.root.traverse(o => o.material && [].concat(o.material).forEach(m => (m.userData.air = 1))), P);
function loadPlane() {
  livFill();
  if (plane) freePlane(plane);
  plane = dryAir(clean(() => buildPlane(+cfg.type, +cfg.liv)));
  LF.add(plane.root);
  oldPaint();
  dropDecks((plane.S.conc ? 'conc' : plane.S.id) + qual);
  $('tiltB').hidden = cfg.type == '2' || cfg.type == '4';
  $('cabB').hidden = isC() || cfg.type == '4';
  document.body.dataset.ac = isC() ? 'conc' : plane.S.cat ? 'cat' : 'jet';
  viewNames();
  if (!plane.S.cat && tSnd) tSnd.out.gain.setTargetAtTime(0, au.currentTime, 0.05);
  if (!isC() && cSnd) cSnd.out.gain.setTargetAtTime(0, au.currentTime, 0.05);
}
livFill();
const pick = k => {
  cfg.map = k;
  save();
  document.querySelectorAll('.map').forEach(e => e.classList.toggle('sel', e.dataset.m == k));
  window.fixT && fixLen();
};
document.querySelectorAll('.map').forEach(e => {
  const k = e.dataset.m,
    i = e.querySelector('input');
  const pen = e.querySelector('.nm button');
  i.value = names[k];
  pen.onclick = q => {
    q.stopPropagation();
    i.classList.add('ed');
    i.focus();
    i.select();
  };
  pen.onkeydown = q => q.stopPropagation();
  i.onclick = q => q.stopPropagation();
  i.onkeydown = q => {
    q.stopPropagation();
    if (q.key == 'Enter' || q.key == 'Escape') i.blur();
  };
  i.onblur = () => {
    i.classList.remove('ed');
    if (!i.value.trim()) i.value = names[k];
  };
  i.oninput = () => {
    names[k] = i.value || SITES[k].name;
    try {
      localStorage.setItem('butterMaps3', JSON.stringify(names));
    } catch (e) {}
  };
  e.onclick = () => pick(k);
  e.onkeydown = q => {
    if (q.target == e && (q.key == 'Enter' || q.key == ' ')) {
      q.preventDefault();
      pick(k);
    }
  };
});
if (!SITES[cfg.map]) cfg.map = 'city';
pick(cfg.map);
const busy = (t, f) => {
  // f may take rests
  $('load').textContent = t;
  $('load').classList.add('on');
  requestAnimationFrame(() =>
    setTimeout(async () => {
      await f();
      $('load').classList.remove('on');
    }, 30)
  );
};
function fly() {
  if (cfg.mode == 'free') {
    flyFree();
    return;
  }
  const cv = cfg.mode == 'carrier',
    at = cv ? 'sea' : cfg.map;
  document.body.dataset.world = cv ? 'sea' : 'sim';
  audio();
  busy('Preparing ' + (cv ? SITES.sea.name : names[at]) + '…', async () => {
    leaveFree();
    dropDemo();
    cvOn = cv;
    if (PHONE) {
      dropMaps([at]);
      await nap();
      needMap(at);
      await nap();
    }
    showMap(at);
    if (PHONE) await nap();
    loadPlane();
    if (PHONE) await nap();
    setTime(cfg.time);
    mode = 'fly';
    paused = false;
    reset();
    ui();
    warm();
  });
}
function toTitle() {
  if (PHONE) {
    // a phone starts the page afresh: that gives back all memory of the flight at once
    save();
    $('load').textContent = 'One moment…';
    $('load').classList.add('on');
    setTimeout(() => location.reload(), 60);
    return;
  }
  wheelShow(0);
  mode = 'title';
  deckSc = null; // or the cockpit stays in front of the menu
  paused = false;
  rp = null;
  $('rwrap').classList.remove('on');
  card('');
  toast('');
  busy('', () => {
    if (plane) {
      freePlane(plane);
      plane = null;
    }
    leaveFree();
    cvOn = false;
    document.body.dataset.ac = 'jet';
    viewNames();
    document.body.dataset.world = 'sim';
    demoInit();
    ui();
    stageSet('home');
  });
}
const setPause = v => {
  if (mode != 'fly') return;
  if (v) wheelShow(0);
  paused = v;
  if (window.speechSynthesis && v) speechSynthesis.cancel();
  input.rev = input.brk = 0;
  ui();
};
$('go').onclick = fly;
$('pause').onclick = () => setPause(!paused);
$('resume').onclick = () => setPause(false);
$('again').onclick =
  $('again2').onclick =
  $('again3').onclick =
    () => {
      paused = false;
      $('rwrap').classList.remove('on');
      reset();
      ui();
    };
$('home1').onclick = $('home2').onclick = toTitle;
$('replayB').onclick = startReplay;
document.querySelectorAll('.setB').forEach(
  b =>
    (b.onclick = () => {
      appHint();
      if (mode == 'fly' && !paused && !g.done) setPause(true);
      $('settings').classList.add('on');
    })
);
$('setX').onclick = () => {
  bindW = null;
  bindMsg();
  bindUI();
  $('settings').classList.remove('on');
};
$('prev').onclick = () => {
  audio();
  setTimeout(() => {
    vol && (vol.gain.value = cfg.vol / 100);
    say('100', 1);
    setTimeout(() => say('retard', 1), 900);
  }, 250);
};
const over = e =>
  e.target.closest &&
  e.target.closest(
    e.pointerType == 'mouse' && !e.buttons
      ? '#result,#settings,#rbar,#pauseP,#title,#pop,#wheel'
      : 'button,select,input,label,#result,#settings,#rbar,#pauseP,#title,#pop,#wheel'
  );
const move = e => {
  if (mode != 'fly' || paused || over(e)) return;
  if (mouseOff && e.pointerType == 'mouse') {
    if (!ready) my = 0.5;
    ready = true;
    return;
  }
  ready = true;
  const r = box.getBoundingClientRect(),
    y = (e.clientY - r.top) / r.height;
  if (g.phase == 'air' && toastT && $('toast').classList.contains('on') && performance.now() - toastT > 2500) toast('');
  const [X, Y] = whEase((e.clientX - r.left) / r.width, y);
  mx = clamp(X);
  kbX = 0;
  if (e.type == 'pointerdown' && e.pointerType != 'mouse' && g.phase == 'roll') g.mref = mx;
  my = clamp(Y);
  if (whOf && whOf.roll) g.mref = null; // the way back to the pointer is not a steering order on the landing roll
};
const lookable = () => mode != 'title' && (cfg.view == 'Cockpit' || cfg.view == 'Cabin') && !(g && g.crashed);
let lookOn = null;
const tch = new Map();
const lookBy = (dx, dy) => {
  const k = cam.fov / 57.3 / box.clientHeight;
  lookS.yaw = clamp(lookS.yaw + dx * k, -2.5, 2.5);
  lookS.p = clamp(lookS.p + dy * k, -1.0, 1.25);
};
box.addEventListener('contextmenu', e => {
  if (lookable()) e.preventDefault();
});
box.addEventListener(
  'pointerdown',
  e => {
    if (!lookable()) return;
    if (e.pointerType == 'touch') tch.set(e.pointerId, [e.clientX, e.clientY]);
    if (e.button == 2 || tch.size == 2) {
      lookOn = [e.clientX, e.clientY];
      e.stopImmediatePropagation();
    }
  },
  true
);
box.addEventListener(
  'pointermove',
  e => {
    if (!lookOn) return;
    const o = tch.get(e.pointerId) || lookOn,
      k = tch.size > 1 ? 0.5 : 1;
    lookBy((e.clientX - o[0]) * k, (e.clientY - o[1]) * k);
    if (tch.has(e.pointerId)) tch.set(e.pointerId, [e.clientX, e.clientY]);
    else lookOn = [e.clientX, e.clientY];
    e.stopImmediatePropagation();
  },
  true
);
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(
    n,
    e => {
      tch.delete(e.pointerId);
      if (tch.size < 2) lookOn = null;
    },
    true
  );
box.addEventListener('dblclick', () => {
  if (lookable()) {
    lookS.yaw = lookS.p = 0;
  }
});
let hovT = 0,
  hovE = null;
box.addEventListener(
  'pointerdown',
  e => {
    if (e.button) return;
    const h = deckHit(e);
    if (h) {
      audio();
      h.act();
      e.stopImmediatePropagation();
    }
  },
  true
);
// at most every 60 ms, but always with the last position, so the label never stays on the previous switch
box.addEventListener('pointermove', e => {
  if (e.pointerType == 'touch') return;
  if (!hovE) setTimeout(hover, Math.max(0, 60 - performance.now() + hovT));
  hovE = e;
});
function hover() {
  const e = hovE;
  hovE = null;
  hovT = performance.now();
  const h = deckHit(e),
    t = $('tip');
  box.style.cursor = h ? 'pointer' : '';
  t.classList.toggle('on', !!h);
  if (h) {
    t.textContent = h.tip;
    const r = box.getBoundingClientRect();
    t.style.transform = `translate(${e.clientX - r.left + 16}px,${e.clientY - r.top + 18}px)`;
  }
}
box.addEventListener('pointermove', move);
box.addEventListener('pointerdown', e => {
  move(e);
  audio();
});
const hold = (id, k) => {
  const b = $(id),
    on = v => e => {
      e.preventDefault();
      audio();
      if (k == 'rev' && v && g && g.sm != 1) {
        revNo();
        return;
      }
      input[k] = v;
      b.classList.toggle('on', !!v);
    };
  b.addEventListener('pointerdown', on(1));
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, on(0));
  b.oncontextmenu = e => e.preventDefault();
};
hold('revB', 'rev');
hold('brkB', 'brk');
hold('rudLB', 'rl');
hold('rudRB', 'rr');
addEventListener('keydown', e => {
  if ((e.target.tagName == 'INPUT' && e.target.type != 'range') || e.target.tagName == 'SELECT') return;
  const c = e.code;
  if ($('settings').classList.contains('on')) {
    if (c == 'Escape') $('setX').click();
    return;
  }
  if (mode == 'replay') {
    const k =
      {
        Space: () => play(),
        ArrowLeft: () => seek(rp.t - 1),
        ArrowRight: () => seek(rp.t + 1),
        Comma: () => {
          rp.play = false;
          seek(rp.t - 1 / 30);
        },
        Period: () => {
          rp.play = false;
          seek(rp.t + 1 / 30);
        },
        ArrowUp: () => speed(1),
        ArrowDown: () => speed(-1),
        Home: () => seek(rp.a),
        End: () => seek(rp.b),
        Escape: stopReplay
      }[c] || (actOf(c) == 'cam' ? nextView : /^v\d$/.test(actOf(c)) ? () => setView(VIEWS[+actOf(c)[1]]) : null);
    if (k) {
      e.preventDefault();
      k();
    }
    return;
  }
  if (mode != 'fly') return;
  const btn = e.target.tagName == 'BUTTON',
    a = actOf(c);
  if (btn && (c == 'Enter' || c == 'Space') && e.target.closest('#result,#pauseP,#whC,#whX')) return;
  if (wheelOn) {
    wheelKey(e);
    return;
  }
  keys[c] = 1;
  if (a == 'pause' || c == 'Escape') {
    if (!e.repeat) setPause(!paused);
    return;
  }
  if (paused) return;
  const st = ['up', 'down', 'left', 'right'].find(held);
  if (a || st) e.preventDefault();
  if (st) {
    if (!ready) my = 0.5;
    ready = true;
  }
  if (a == 'brk') {
    if (cvOn && g.cp > 0 && g.cp < 6) {
      if (!e.repeat) cvLaunch();
    } else input.brk = 1;
  }
  if (a == 'rev') input.rev = 1;
  if (btn && (a || c == 'Space')) document.activeElement.blur();
  if (e.repeat) return;
  if (a == 'wheel') wheelShow(1);
  else if (a == 'mouse') mouseFree(!mouseOff);
  else if (a == 'cam') nextView();
  else if (a && /^v\d$/.test(a)) setView(VIEWS[+a[1]]);
  else if (a == 'again') {
    $('again').click();
  } else if (a == 'thU') setThrust(g.tm + 1);
  else if (a == 'thD') setThrust(g.tm - 1);
  else if (a == 'map') {
    if (freeOn) setBig(!mapBig);
  } else if (a == 'rh') rhSet(rhAny() ? 0 : 1);
  else if (a == 'ap') apSet(g.pa ? 0 : 1);
  else if (a == 'tx') {
    if (isC() && freeOn) document.querySelector(`#segX [data-i="${tx >= 8 ? 1 : tx * 2}"]`).click();
  } else if (/^en\d$/.test(a || '')) engTog(+a[2]);
  else if (a == 'gear') setGearSel(g.gs ? 0 : 1);
  else if (a == 'hook') setHook(g.hs ? 0 : 1);
  else if (a == 'flap') setFlap(g.fs >= flMax() ? 0 : g.fs + 1);
  else if (a == 'flapB') setFlap(g.fs - 1);
  else if (a == 'spoil') setSpoil(cvOn ? 1 + (g.sm % 3) : (g.sm + 1) % 4);
  else if (a == 'spoilB') setSpoil(cvOn ? 1 + ((g.sm + 1) % 3) : (g.sm + 3) % 4);
  else if (c == 'Enter' && g.done) (reset(), ui());
});
addEventListener('keyup', e => {
  keys[e.code] = 0;
  if (e.code == bind.rev) input.rev = 0;
  if (e.code == bind.brk) input.brk = 0;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
  input.rev = input.brk = 0;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode == 'fly' && !g.done) setPause(true);
});
function nextView() {
  const n = isC() ? 7 : 6;
  setView(VIEWS[(VIEWS.indexOf(cfg.view) + 1) % n]);
}
