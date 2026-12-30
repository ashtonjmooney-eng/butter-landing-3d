// ---------- the way through the menu: home, hangar, modes, setup. body[data-st] says which screen shows ----------
let stBusy = 0;
const STAGES = ['home', 'hangar', 'modes', 'setup'];
const planeName = () => (SEL.type.find(q => q[0] == cfg.type) || SEL.type[0])[1];
function stageSet(st) {
  document.body.dataset.st = st;
  if (bare) bareSet(0);
  if (!demo) return;
  if (st == 'hangar') {
    shedShow();
    hangUI();
    if (!shed.P || shed.key != cfg.type + '_' + cfg.liv) {
      if (shed.P) freePlane(shed.P);
      shed.P = null;
      shed.s = null;
      shedDrop();
    }
  } else shedHide();
  if (st == 'setup') {
    $('stT').textContent = cfg.mode == 'free' ? 'Choose your route' : cfg.mode == 'carrier' ? 'Choose your start' : 'Choose an airport';
    $('stP').textContent = planeName() + ', ' + LIV[+cfg.liv].n;
    if (cfg.mode == 'free') requestAnimationFrame(tripMap);
    if (cfg.mode == 'carrier') cvSetup();
  }
  if (st == 'modes') cvCards();
  lensAll();
}
// fade to black, change the screen, fade back
function stageGo(st) {
  if (stBusy || !STAGES.includes(st) || mode != 'title') return;
  if (document.body.dataset.st == st) return;
  stBusy = 1;
  const v = $('veil');
  v.classList.add('on');
  setTimeout(
    () => {
      if (mode == 'title') stageSet(st);
      requestAnimationFrame(() =>
        setTimeout(() => {
          v.classList.remove('on');
          stBusy = 0;
        }, 60)
      );
    },
    calm() ? 30 : 430
  );
}
const menuSound = () => {
  const t = au.currentTime;
  vol.gain.setTargetAtTime(shedOn && cfg.snd ? cfg.vol / 100 : 0, t, 0.05);
  if (shedOn) for (const q of [eng, rg, bg_, gwG, hsG, scG, sdG]) q && q.gain.setTargetAtTime(0, t, 0.05);
};
// ---- the hangar panel
function hangUI() {
  bobUI();
  document.querySelectorAll('.hgC').forEach(b => {
    const on = b.dataset.t == cfg.type;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  const c = document.body.dataset.mt, // each kind of aircraft has its own liveries
    L = $('hgL');
  if (L.dataset.k !== c) {
    L.dataset.k = c;
    L.innerHTML = '';
    LIV.forEach((l, i) => {
      if (!livOk(l)) return;
      const b = document.createElement('button'),
        v = document.createElement('canvas');
      b.className = 'hgS';
      b.dataset.l = i;
      b.title = l.n;
      b.setAttribute('aria-label', l.n + ' livery');
      v.width = v.height = 88;
      const x = v.getContext('2d');
      x.save();
      x.scale(88, 88);
      try {
        if (l.navy) {
          // the middle of the fin with the squadron's badge
          x.fillStyle = l.fin;
          x.fillRect(0, 0, 1, 1);
          x.scale(1 / 0.7, 1 / 0.4375);
          x.translate(-0.27, -0.26);
          l.tail(x);
        } else finArt[l.n](x);
      } catch (e) {
        x.fillStyle = l.fin;
        x.fillRect(0, 0, 1, 1);
      }
      x.restore();
      b.append(v);
      b.onclick = () => {
        if (cfg.liv == String(i)) return;
        audio();
        cfg.liv = String(i);
        hangSave('liv');
        shedPaint();
      };
      L.append(b);
    });
  }
  L.querySelectorAll('.hgS').forEach(b => {
    const on = b.dataset.l == cfg.liv;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  });
  $('hgN').textContent = LIV[+cfg.liv].n;
}
function hangSave(k) {
  save();
  applyCfg(k);
  document.querySelectorAll('[data-k=type],[data-k=liv]').forEach(e => e.sync && e.sync());
  hangUI();
}
document.querySelectorAll('.hgC').forEach(
  b =>
    (b.onclick = () => {
      if (cfg.type == b.dataset.t) return;
      audio();
      cfg.type = b.dataset.t;
      hangSave('type');
      shedDrop();
    })
);
document.querySelectorAll('#title [data-to]').forEach(
  b =>
    (b.onclick = () => {
      audio();
      stageGo(b.dataset.to);
    })
);
$('playB').onclick = () => {
  audio();
  stageGo('hangar');
};
document.querySelectorAll('.md').forEach(
  b =>
    (b.onclick = () => {
      if (stBusy) return;
      setMode(b.dataset.m2);
      stageGo('setup');
    })
);
// drag to look around the aircraft, wheel or pinch to come closer
{
  const pt = new Map();
  let gap = 0;
  const t = $('title');
  t.addEventListener('pointerdown', e => {
    if (!shedOn || e.target.closest('#hang, #bob')) return;
    pt.set(e.pointerId, [e.clientX, e.clientY]);
    shed.drag = 1;
    gap = 0;
  });
  addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId);
    if (!o || !shedOn) return;
    pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (pt.size == 2) {
      const [a, b] = [...pt.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap) shed.dist = clamp((shed.dist * gap) / d, 0.5, 1.5);
      gap = d;
      return;
    }
    shed.az -= (e.clientX - o[0]) * 0.006;
    shed.el = clamp(shed.el + (e.clientY - o[1]) * 0.004, -0.03, 0.55);
    shed.spin = 0.4;
  });
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, e => {
      if (pt.delete(e.pointerId) && !pt.size && shed) shed.drag = null;
    });
  t.addEventListener(
    'wheel',
    e => {
      if (!shedOn || e.target.closest('#hang, #bob')) return;
      e.preventDefault();
      shed.dist = clamp(shed.dist * Math.exp(e.deltaY * 0.0012), 0.5, 1.5);
    },
    { passive: false }
  );
}
addEventListener('keydown', e => {
  if (mode != 'title' || $('settings').classList.contains('on') || /INPUT|SELECT/.test(e.target.tagName)) return;
  const st = document.body.dataset.st;
  if (e.code == 'Escape' && st != 'home') stageGo(STAGES[STAGES.indexOf(st) - 1]);
  else if (e.code == 'Enter' && e.target.tagName != 'BUTTON') {
    if (st == 'home') $('playB').click();
    else if (st == 'hangar') stageGo('modes');
  }
});
