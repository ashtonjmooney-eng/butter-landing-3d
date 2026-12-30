// ---------- the key list in settings ----------
let bindW = null;
const bindUI = () => {
  $('binds').innerHTML = ACT.map(a =>
    a.length < 2
      ? `<h3>${a[0]}</h3>`
      : `<div class="row"><span>${a[1]}</span><button class="key${bindW == a[0] ? ' wait' : ''}${bind[a[0]] ? '' : ' none'}" data-a="${a[0]}" aria-label="${a[1]}: ${keyName(bind[a[0]])}. Change">${bindW == a[0] ? 'Press a key…' : keyName(bind[a[0]])}</button></div>`
  ).join('');
  $('kT').textContent = [bind.thD, bind.thU].map(c => (c ? keyName(c) : '–')).join(' ');
  $('kG').textContent = keyName(bind.gear);
  $('kK').textContent = keyName(bind.hook);
  $('kH').textContent = keyName(bind.rh);
  $('kP').textContent = keyName(bind.ap);
  $('kX').textContent = keyName(bind.tx);
  $('kE').textContent = keyName(bind.en1) + '…' + keyName(bind.en4);
  $('kF').textContent = keyName(bind.flap);
  $('kS').textContent = keyName(bind.spoil);
  $('brkS').textContent = matchMedia('(pointer:coarse)').matches ? 'hold' : 'hold ' + keyName(bind.brk);
  $('kW').textContent = keyName(bind.wheel || 'Tab');
  $('wheelB').title = 'Weather and options (' + keyName(bind.wheel) + ')';
  $('mouseB').title = 'Free the mouse from steering' + (bind.mouse ? ' (' + keyName(bind.mouse) + ')' : '');
  $('pause').title = 'Pause (' + keyName(bind.pause) + ')';
  $('again').title = 'Restart approach (' + keyName(bind.again) + ')';
  if (plane && g) cfgHud(g, 1);
};
const saveBind = () => {
    cfg.keys = { ...bind };
    save();
    bindUI();
  },
  bindMsg = t => ($('bindM').textContent = t || 'Click a key to change it. Esc cancels, Delete clears it.');
$('binds').onclick = e => {
  const b = e.target.closest('.key');
  if (!b) return;
  bindW = bindW == b.dataset.a ? null : b.dataset.a;
  bindMsg();
  bindUI();
  const n = document.querySelector(`[data-a="${b.dataset.a}"]`);
  n && n.focus();
};
$('bindR').onclick = () => {
  cfg.keys = {};
  bindW = null;
  loadBind();
  saveBind();
  bindMsg('All keys are back to their defaults.');
};
addEventListener(
  'keydown',
  e => {
    if (!bindW) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const c = e.code,
      id = bindW,
      nm = i => ACTS.find(a => a[0] == i)[1];
    bindW = null;
    if (c == 'Escape' || !c) {
      bindMsg();
      bindUI();
      return;
    }
    if (c == 'Delete') {
      bind[id] = '';
      bindMsg(nm(id) + ' has no key now.');
    } else {
      const o = actOf(c);
      if (o && o != id) {
        bind[o] = bind[id];
        bindMsg(`${keyName(c)} was used by “${nm(o)}”, so the two keys were swapped.`);
      } else bindMsg();
      bind[id] = c;
    }
    saveBind();
    const n = document.querySelector(`[data-a="${id}"]`);
    n && n.focus();
  },
  true
);
document.querySelectorAll('#tabs button').forEach(
  b =>
    (b.onclick = () => {
      bindW = null;
      document.querySelectorAll('#tabs button').forEach(q => q.classList.toggle('on', q == b));
      document.querySelectorAll('.tab').forEach(q => (q.hidden = q.dataset.t != b.dataset.t));
      bindMsg();
      bindUI();
      fillR();
    })
);
const appHint = () =>
  ($('appH').textContent =
    {
      short: 'Starts close in. Flaps and spoilers are already set.',
      normal: 'The standard distance.',
      long: 'Starts about 7.5 km out with the landing gear up.'
    }[cfg.app] + (mode == 'fly' ? ' Used from your next approach.' : ''));
loadBind();
bindMsg();
bindUI();
appHint();
