// ---------- the Tab wheel: weather, crosswind, time of day, camera. The flight stands still while it is open ----------
let wheelOn = 0,
  whPg = 'root',
  whAt = -1,
  whOf = null;
const WI = {
  weather: '<path d="M7 18.500h9.500a4 4 0 0 0 .5-8 5.500 5.500 0 0 0-10.600 1.500A3.300 3.300 0 0 0 7 18.500z"/><path d="M15.500 3.500v1.300M20.300 5.700l-.9.9"/>',
  wind: '<path d="M3 9h11a2.700 2.700 0 1 0-2.600-3.400M3 13h15.500a2.700 2.700 0 1 1-2.600 3.500M3 17h7.500a2.200 2.200 0 1 1-2 3"/>',
  time: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  camera: '<path d="M4 8h3l1.600-2.500h6.800L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  clear: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>',
  cloudy: '<path d="M7 18h10a4.300 4.300 0 0 0 .5-8.600 6 6 0 0 0-11.600 1.700A3.500 3.500 0 0 0 7 18z"/>',
  rain: '<path d="M7 14h10a3.800 3.800 0 0 0 .4-7.600A5.500 5.500 0 0 0 6.900 8 3 3 0 0 0 7 14zM8.500 17l-1 3M12.500 17l-1 3M16.500 17l-1 3"/>',
  storm: '<path d="M7 13.500h10a3.800 3.800 0 0 0 .4-7.600A5.500 5.500 0 0 0 6.900 7.500 3 3 0 0 0 7 13.500zM13 12l-3 5h4l-3 5"/>',
  fog: '<path d="M4 7h13M7 11h13M4 15h13M8 19h11"/>',
  snow: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>',
  tornado: '<path d="M4 4h16M6 8h12M8.500 12h8M10.500 16h4M12 20h1.500"/>',
  hurricane: '<circle cx="12" cy="12" r="3"/><path d="M5 12a7 7 0 0 1 7-7c3 0 5-.8 6.500-2.500M19 12a7 7 0 0 1-7 7c-3 0-5 .8-6.500 2.500"/>',
  dawn: '<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 9V4M9.500 6.200 12 3.700l2.500 2.500"/>',
  dusk: '<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 3.700v5M9.500 6.300 12 8.800l2.500-2.500"/>',
  night: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>'
};
// how strong a preset is, drawn as one to four gusts
const whGust = n =>
    n
      ? Array.from({ length: n }, (_, i) => `<path d="M${5 + (i % 2) * 1.5} ${12 + (i - (n - 1) / 2) * 4.4}h10l-2.600-1.800m2.600 1.800-2.600 1.800"/>`).join('')
      : '<circle cx="12" cy="12" r="7.500"/><path d="M6.700 17.300 17.300 6.700"/>',
  whKt = () => (cfg.wsp || cfg.wgu ? Math.round(cfg.wsp) + ' kt' + (cfg.wgu ? ', gusts ' + Math.round(cfg.wsp + cfg.wgu) : '') : 'Calm'),
  TOD = [
    ['Dawn', 6.5, 'dawn'],
    ['Morning', 9, 'clear'],
    ['Noon', 12.5, 'clear'],
    ['Afternoon', 15.5, 'clear'],
    ['Sunset', 17.75, 'dusk'],
    ['Night', 22, 'night']
  ],
  whTod = () => {
    const t = Math.min(23.99, +cfg.time);
    return String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.round((t % 1) * 60)).padStart(2, '0');
  };
// each page lists its slices: n label, i icon, on = in use now, s = line in the middle, go = what a click does
const WHP = {
  root: () => [
    { n: 'Weather', i: WI.weather, s: WX[cfg.wx].n, go: () => whOpen('weather') },
    { n: 'Crosswind', i: WI.wind, s: whKt(), go: () => whOpen('wind') },
    { n: 'Time of day', i: WI.time, s: whTod(), go: () => whOpen('time') },
    { n: 'Camera', i: WI.camera, s: cvOn ? viewN(cfg.view) : cfg.view, go: () => whOpen('camera') }
  ],
  weather: () => WXK.map(k => ({ n: WX[k].n, i: WI[k], on: cfg.wx == k, s: whKt(), go: () => wxPick(k) })),
  wind: () =>
    WLV.map((n, i) => {
      const w = WX[cfg.wx].w[i];
      return { n, i: whGust(i), on: cfg.wlv == i, s: w[0] ? w[0] + ' kt' + (w[1] ? ', gusts ' + (w[0] + w[1]) : '') : 'Calm', go: () => wxLevel(i) };
    }),
  time: () =>
    TOD.map(([n, t, i]) => ({
      n,
      i: WI[i],
      on: Math.abs(cfg.time - t) < 0.13,
      s: '',
      go: () => {
        cfg.time = t;
        document.querySelectorAll('[data-k=time]').forEach(e => e.sync());
        todT();
        applyCfg('time');
      }
    })),
  camera: () => VIEWS.filter(v => !cvOn || v != 'Cabin').map(v => ({ n: cvOn ? viewN(v) : v, i: WI.camera, on: cfg.view == v, s: '', go: () => setView(v) }))
};
const WHT = { root: 'Options', weather: 'Weather', wind: 'Crosswind', time: 'Time of day', camera: 'Camera' },
  RO = 194,
  RI = 74;
let whL = [];
const whArc = (a, b) => {
  const p = (r, t) => (200 + r * Math.sin(t)).toFixed(1) + ' ' + (200 - r * Math.cos(t)).toFixed(1),
    q = 0.016;
  return `M${p(RO, a + q)}A${RO} ${RO} 0 0 1 ${p(RO, b - q)}L${p(RI, b - q * 2.4)}A${RI} ${RI} 0 0 0 ${p(RI, a + q * 2.4)}Z`;
};
function whDraw() {
  whL = WHP[whPg]();
  const n = whL.length,
    st = 6.28318 / n;
  $('whS').innerHTML = whL.map((o, i) => `<path d="${whArc((i - 0.5) * st, (i + 0.5) * st)}" class="${o.on ? 'on' : ''}"/>`).join('');
  $('whI').innerHTML = whL
    .map((o, i) => {
      const a = i * st,
        r = 134;
      return `<button data-i="${i}" class="${o.on ? 'on' : ''}" ${whPg == 'root' ? '' : `aria-pressed="${!!o.on}"`} style="left:${50 + (r / 4) * Math.sin(a)}%;top:${50 - (r / 4) * Math.cos(a)}%"><svg viewBox="0 0 24 24" aria-hidden="true">${o.i}</svg><span>${o.n}</span></button>`;
    })
    .join('');
  $('wheel').dataset.pg = whPg;
  whMark(whAt);
  whPanel();
}
function whMark(i) {
  whAt = i;
  $('whS').querySelectorAll('path').forEach((p, k) => p.classList.toggle('hot', k == i));
  $('whI').querySelectorAll('button').forEach((p, k) => p.classList.toggle('hot', k == i));
  const o = whL[i] || whL.find(q => q.on),
    c = $('whC');
  c.innerHTML = `<b>${o ? o.n : WHT[whPg]}</b><span>${o ? o.s : whPg == 'wind' ? whKt() : ''}</span><em>${whPg == 'root' ? 'Close' : '‹ Back'}</em>`;
  c.setAttribute('aria-label', whPg == 'root' ? 'Close' : 'Back to options');
}
// the wind panel: strength, gusts, and a dial for the side it comes from
function whPanel() {
  if (whPg != 'wind') return;
  $('wSp').value = cfg.wsp;
  $('wGu').value = cfg.wgu;
  $('wSpT').textContent = Math.round(cfg.wsp) + ' kt';
  $('wGuT').textContent = cfg.wgu ? '+' + Math.round(cfg.wgu) + ' kt' : 'None';
  $('wDial').firstElementChild.style.transform = `rotate(${cfg.wdr}deg)`;
  $('wDial').setAttribute('aria-valuenow', Math.round(cfg.wdr));
  const a = (cfg.wdr * Math.PI) / 180,
    x = Math.round(Math.abs(Math.sin(a)) * cfg.wsp),
    h = Math.round(Math.cos(a) * cfg.wsp),
    sd = cfg.wdr > 0 && cfg.wdr < 180 ? 'right' : 'left',
    p = [x ? `${x} kt from the ${sd}` : '', h ? `${Math.abs(h)} kt ${h > 0 ? 'headwind' : 'tailwind'}` : ''].filter(Boolean);
  $('wTx').innerHTML = p.length ? p.map((t, i) => `<b>${t}</b>`).join('') : `<b>${cfg.wgu ? 'Gusts only' : 'No wind'}</b>`;
  $('wDial').setAttribute('aria-valuetext', p.join(', ') || 'No wind');
  fillR();
}
function whOpen(p) {
  whPg = p;
  whAt = -1;
  whDraw();
}
function whPick(i) {
  if (!whL[i]) return;
  audio();
  click();
  whL[i].go();
  save();
  if (whL[i]) whDraw();
  windChip();
}
const whBack = () => (whPg == 'root' ? wheelShow(0) : whOpen('root'));
function wheelShow(v) {
  if (v && (mode != 'fly' || paused || !g || g.done || g.phase == 'crash')) return;
  if (!!v == !!wheelOn) return;
  wheelOn = +!!v;
  $('wheel').classList.toggle('on', !!v);
  $('wheelB').classList.toggle('on', !!v);
  document.body.classList.toggle('wh', !!v);
  $('wheelB').setAttribute('aria-expanded', !!v);
  if (v) {
    for (const k in keys) keys[k] = 0;
    input.rev = input.brk = input.rl = input.rr = 0;
    $('pop').classList.remove('on');
    $('popB').classList.remove('on');
    whOf = null;
    whOpen('root');
  } else {
    if (document.activeElement && $('wheel').contains(document.activeElement)) document.activeElement.blur();
    whOf = { t: performance.now(), x: null };
  }
}
// after the wheel closes, the pointer is somewhere else: the stick moves over to it within a second and a half instead of jumping
function whEase(x, y) {
  if (!whOf) return [x, y];
  if (whOf.x === null) Object.assign(whOf, { x: mx - x, y: my - y, t: performance.now() });
  const k = 1 - (performance.now() - whOf.t) / 1500;
  if (k <= 0) {
    whOf = null;
    return [x, y];
  }
  return [x + whOf.x * k, y + whOf.y * k];
}
function wheelKey(e) {
  const c = e.code,
    n = whL.length,
    dial = e.target.id == 'wDial',
    slide = e.target.tagName == 'INPUT' || dial;
  if (c == 'Tab' || actOf(c) == 'wheel') {
    e.preventDefault();
    if (!e.repeat) wheelShow(0);
  } else if (c == 'Escape' || c == 'Backspace') {
    e.preventDefault();
    whBack();
  } else if (dial && /^Arrow/.test(c)) {
    e.preventDefault();
    whDir(cfg.wdr + (c == 'ArrowRight' || c == 'ArrowUp' ? 5 : -5));
  } else if (slide) return;
  else if (/^Arrow/.test(c)) {
    e.preventDefault();
    const at = whAt < 0 ? whL.findIndex(o => o.on) : whAt;
    whMark(at < 0 ? 0 : (at + (c == 'ArrowRight' || c == 'ArrowDown' ? 1 : n - 1)) % n);
  } else if (/^(Digit|Numpad)[1-9]$/.test(c)) whPick(+c.slice(-1) - 1);
  else if (c == 'Enter' || c == 'Space') {
    e.preventDefault();
    if (whAt >= 0) whPick(whAt);
  }
}
const whSlice = e => {
  const r = $('whD').getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    y = e.clientY - r.top - r.height / 2,
    d = (Math.hypot(x, y) / r.width) * 400,
    n = whL.length;
  return d < RI || d > 202 ? -1 : Math.round(((Math.atan2(x, -y) + 6.28318) / 6.28318) * n) % n;
};
$('whD').addEventListener('pointermove', e => {
  const i = whSlice(e);
  if (i != whAt) whMark(i);
});
$('whD').addEventListener('pointerleave', () => whMark(-1));
$('whD').addEventListener('click', e => {
  const b = e.target.closest('#whI button');
  if (e.target.closest('#whC')) whBack();
  else whPick(b && !e.detail ? +b.dataset.i : whSlice(e));
});
$('wheel').addEventListener('pointerdown', e => {
  if (e.target.id == 'wheel') wheelShow(0);
});
$('wheelB').onclick = () => wheelShow(!wheelOn);
$('whX').onclick = () => wheelShow(0);
// a value set by hand is no preset any more
const whOwn = () => {
    cfg.wlv = WX[cfg.wx].w.findIndex(w => w[0] == cfg.wsp && w[1] == cfg.wgu && (cfg.wdr == 90 || cfg.wdr == 270));
    save();
    whDraw();
    windChip();
  },
  whDir = d => {
    cfg.wdr = ((Math.round(d / 5) * 5) % 360 + 360) % 360;
    whOwn();
  };
$('wSp').oninput = e => {
  cfg.wsp = +e.target.value;
  whOwn();
};
$('wGu').oninput = e => {
  cfg.wgu = +e.target.value;
  whOwn();
};
{
  const at = e => {
    const r = $('wDial').getBoundingClientRect();
    whDir((Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180) / Math.PI);
  };
  $('wDial').addEventListener('pointerdown', e => {
    $('wDial').setPointerCapture(e.pointerId);
    at(e);
  });
  $('wDial').addEventListener('pointermove', e => e.buttons && at(e));
}
// the small wind arrow next to the distance: it points where the wind blows, with the runway straight up
function windChip() {
  const on = cfg.wsp + cfg.wgu > 0;
  $('wnd').hidden = !on;
  if (!on) return;
  $('wnd').firstElementChild.style.transform = `rotate(${cfg.wdr + 180}deg)`;
  $('wndT').textContent = Math.round(cfg.wsp);
  $('wndG').textContent = cfg.wgu ? 'G' + Math.round(cfg.wsp + cfg.wgu) : 'kt';
  $('wnd').setAttribute('aria-label', `Wind ${whKt()}`);
}
windChip();
