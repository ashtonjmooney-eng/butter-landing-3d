// ---------- flaps and spoilers ----------
const flMax = () => (isC() ? 3 : cvOn ? 2 : 4),
  flN = () => FL_A[isC() ? 'C' : cvOn ? 'T' : plane && plane.type == 6 ? 'J' : plane && plane.type == 1 ? 'B' : 'A'],
  vref = s => (plane.S.conc ? cVref(s) : HV[plane.S.id].v * (1 + 0.22 * (1 - (s.fl === undefined ? 1 : s.fl))));
function setFlap(n) {
  if (mode != 'fly' || paused || g.crashed || g.done) return;
  n = clamp(n, 0, flMax());
  if (n != g.fs) {
    g.fs = n;
    click();
  }
  cfgHud(g, 1);
}
function setSpoil(n) {
  if (mode != 'fly' || paused || g.crashed || g.done) return;
  if (n != g.sm) {
    g.sm = n;
    click();
    if (n != 1 && input.rev) revNo();
  }
  cfgHud(g, 1);
}
const click = () => {
  shot('bandpass', 2400, 4, 0.35, 0.05);
  shot('lowpass', 420, 1, 0.4, 0.09);
};
function setGearSel(n) {
  if (mode != 'fly' || paused || g.crashed || g.done) return;
  if (g.down) {
    toast('The gear is locked on the ground');
    return;
  }
  if (n != g.gs) {
    g.gs = n;
    click();
    ev('gear', { k: 0 });
    if (n) g.gw = simT + 9;
    ready || (ready = ready);
  }
  cfgHud(g, 1);
}
let revT = 0;
function revNo() {
  if (performance.now() - revT < 1500) return;
  revT = performance.now();
  toast('Reverse thrust is locked', `Set the spoilers to LAND first${matchMedia('(pointer:coarse)').matches ? '' : ' (' + keyName(bind.spoil) + ')'}`);
}
$('segF').onclick = e => {
  const b = e.target.closest('button');
  if (b) setFlap(+b.dataset.i);
};
$('segS').onclick = e => {
  const b = e.target.closest('button');
  if (b) setSpoil(+b.dataset.i);
};
$('segF').innerHTML = [0, 1, 2, 3, 4].map(i => `<button data-i="${i}"></button>`).join('');
$('segS').innerHTML = SP_N.map((n, i) => `<button data-i="${i}">${['Off', 'Land', 'Half', 'Full'][i]}</button>`).join('');
$('segT').onclick = e => {
  const b = e.target.closest('button');
  if (b) setThrust(+b.dataset.i);
};
$('segK').onclick = e => {
  const b = e.target.closest('button');
  if (b) setHook(+b.dataset.i);
};
$('catB').onclick = () => {
  audio();
  cvLaunch();
};
$('segG').onclick = e => {
  const b = e.target.closest('button');
  if (b) setGearSel(+b.dataset.i);
};
{
  const on = (id, f) =>
    ($(id).onclick = e => {
      const b = e.target.closest('button');
      if (b) f(+b.dataset.i);
    });
  on('segH', i => rhSet(i));
  on('segE', engTog);
  on('segP', apSet);
  on('segX', i => {
    if (i > 1 && (g.phase != 'air' || g.agl < 1800)) {
      toast('Time stays at ×1 near the ground', 'Climb above 1,800 ft first');
      return;
    }
    txSet(i);
    click();
  });
}
let cfK = '';
function cfgHud(s, force) {
  if (force) {
    concHud(s, 1);
    $('kF').parentNode.firstChild.data = isC() ? 'Nose' : 'Flaps';
    $('kS').parentNode.firstChild.data = isC() || cvOn ? 'Air brake' : 'Spoilers';
    document.querySelectorAll('#segS button').forEach((b, i) => (b.textContent = (cvOn ? ['', 'In', 'Half', 'Full'] : ['Off', 'Land', 'Half', 'Full'])[i]));
    document.querySelector('#segT [data-i="2"]').textContent = cvOn ? 'Full' : 'Max';
  }
  $('tRow').hidden = !freeOn && !cvOn;
  if (freeOn) {
    $('tbar').style.width = clamp(s.th) * 100 + '%';
    document.querySelectorAll('#segT button').forEach((b, i) => b.classList.toggle('on', i == Math.round(s.tm)));
  }
  const gu = (g && (g.d0 < -500 || g.free)) || cvOn || s.gr < 1,
    gk = s.gr >= 1 ? 'Locked down' : s.gr <= 0 ? 'Up' : s.gs ? 'Lowering…' : 'Raising…';
  if ($('gRow').hidden == gu) $('gRow').hidden = !gu;
  if (gu) {
    $('gbar').style.width = clamp(s.gr) * 100 + '%';
    $('gbar').style.background = s.gr >= 1 ? '#34c759' : '';
    $('gSt').textContent = gk;
    document.querySelectorAll('#segG button').forEach((b, i) => b.classList.toggle('on', i == Math.round(s.gs)));
    $('segG').classList.toggle('lk', s.gr >= 1);
  }
  const fs = Math.round(s.fs),
    sm = Math.round(s.sm),
    k = [fs, sm, plane && plane.type].join();
  $('fbar').style.left = clamp(s.fl) * (isC() ? 100 : 80) + '%';
  $('sbar').style.width = clamp(s.sp) * 100 + '%';
  if (cvOn) cvRows(s);
  if (k == cfK && !force) return;
  cfK = k;
  const N = flN();
  document.querySelectorAll('#segF button').forEach((b, i) => {
    b.textContent = { FULL: 'Full', UP: 'Up', VISOR: 'Visor', HALF: 'Half' }[N[i]] || N[i];
    b.classList.toggle('on', i == fs);
    b.setAttribute('aria-pressed', i == fs);
  });
  document.querySelectorAll('#segS button').forEach((b, i) => {
    b.classList.toggle('on', i == sm);
    b.setAttribute('aria-pressed', i == sm);
  });
  $('revB').classList.toggle('lock', sm != 1);
  $('revS').textContent = sm != 1 ? 'needs LAND' : matchMedia('(pointer:coarse)').matches ? 'hold' : 'hold ' + keyName(bind.rev);
}
