// ---------- Liquid Glass lensing in the page, used when the game does not draw the glass itself (core/08-glass.js): a displacement map per glass shape bends the picture along its rim (Chromium browsers; others get plain blur)
const lensOK = /Chrome\//.test(navigator.userAgent) && !!(window.CSS && CSS.supports('backdrop-filter', 'url(#a)'));
let lensN = 0;
function lensFor(el) {
  const w = el.offsetWidth,
    h = el.offsetHeight;
  if (w < 20 || h < 20 || qual == 'low') {
    if (qual == 'low') el.style.removeProperty('--lens');
    return;
  }
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2),
    key = w + 'x' + h + 'x' + r;
  if (el.lk == key && el.style.getPropertyValue('--lens')) return;
  el.lk = key;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    im = x.createImageData(w, h),
    D = im.data,
    B = Math.min(22, h * 0.34);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const px = i + 0.5 - w / 2,
        py = j + 0.5 - h / 2,
        qx = Math.abs(px) - (w / 2 - r),
        qy = Math.abs(py) - (h / 2 - r),
        sx = Math.sign(px),
        sy = Math.sign(py);
      let nx, ny, d;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        nx = (qx / l) * sx;
        ny = (qy / l) * sy;
        d = r - l;
      } else if (qx > qy) {
        nx = sx;
        ny = 0;
        d = r - qx;
      } else {
        nx = 0;
        ny = sy;
        d = r - qy;
      }
      const t = clamp(1 - d / B),
        m = 1 - Math.sqrt(Math.max(0, 1 - t * t)),
        k = (j * w + i) * 4;
      D[k] = 128 - nx * m * 127;
      D[k + 1] = 128 - ny * m * 127;
      D[k + 2] = 128;
      D[k + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  const id = el.li || (el.li = 'lens' + ++lensN),
    old = document.getElementById(id);
  if (old) old.remove();
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  t.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m" preserveAspectRatio="none"/><feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="s"/><feDisplacementMap in="s" in2="m" scale="${Math.round(B * 3.2)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  $('lens').append(t.firstChild);
  el.style.setProperty('--lens', `url(#${id})`);
}
const lensEls = [...document.querySelectorAll('.lg:not(.thick)')],
  lensAll = () => {
    document.body.classList.toggle('plain', qual == 'low');
    if (lensOK) lensEls.forEach(lensFor);
  };
if (lensOK && window.ResizeObserver) {
  const ro = new ResizeObserver(l => l.forEach(e => lensFor(e.target)));
  lensEls.forEach(e => ro.observe(e));
}
// the bright edge follows the pointer a little, like light sliding over glass
addEventListener('pointermove', e => document.body.style.setProperty('--la', (-60 + (e.clientX / innerWidth) * 50).toFixed(0) + 'deg'), { passive: true });
const fillR = () => document.querySelectorAll('input[type=range]').forEach(e => e.style.setProperty('--f', ((e.value - e.min) / (e.max - e.min)) * 100 + '%')),
  todT = () => {
    const t = Math.min(23.999, +cfg.time),
      s = String(Math.floor(t)).padStart(2, '0') + ':' + String(Math.round((t % 1) * 60)).padStart(2, '0');
    document.querySelectorAll('.tod').forEach(o => (o.textContent = s));
  };
$('seg').innerHTML = VIEWS.map(v => `<button data-v="${v}">${v.replace(' cam', '')}</button>`).join('');
const segSync = () => {
    document.body.dataset.view = cfg.view;
    segS();
  },
  segS = () =>
    document.querySelectorAll('#seg button').forEach(b => {
      const on = b.dataset.v == cfg.view;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
const setView = v => {
  if (v != cfg.view) lookS.yaw = lookS.p = 0;
  cfg.view = v;
  view = v;
  save();
  document.querySelectorAll('[data-k=view]').forEach(q => q.sync());
  segSync();
};
$('seg').onclick = e => {
  const b = e.target.closest('button');
  if (b) setView(b.dataset.v);
};
$('popB').onclick = () => $('popB').classList.toggle('on', $('pop').classList.toggle('on'));
addEventListener('pointerdown', e => {
  if (!e.target.closest('#pop,#popB')) {
    $('pop').classList.remove('on');
    $('popB').classList.remove('on');
  }
});
addEventListener('input', e => {
  if (e.target.type == 'range') fillR();
  if (e.target.dataset && e.target.dataset.k == 'time') todT();
});
// replay bar
const SP = [0.1, 0.25, 0.5, 1, 1.5, 2];
$('rsp').innerHTML = SP.map(s => `<option value="${s}">${s}×</option>`).join('');
const seek = t => {
    rp.t = clamp(t, rp.a, rp.b);
    rp.last = rp.t;
    if (rp.dir > 0 && rp.t >= rp.b) rp.play = false;
  },
  play = () => {
    if (rp.play && rp.dir > 0) {
      rp.play = false;
      return;
    }
    rp.dir = 1;
    if (rp.t >= rp.b - 0.02) seek(Math.max(rp.a, (events.find(e => e.id == 'touch') || { t: rp.a + 7 }).t - 7));
    rp.play = true;
  },
  speed = d => {
    const i = clamp(SP.indexOf(rp.sp) + d, 0, SP.length - 1);
    rp.sp = SP[i];
    $('rsp').value = rp.sp;
  };
$('rPlay').onclick = play;
$('rBack').onclick = () => {
  if (rp.play && rp.dir < 0) {
    rp.play = false;
  } else {
    if (rp.t <= rp.a + 0.02) rp.t = rp.b;
    rp.dir = -1;
    rp.play = true;
  }
};
$('rP').onclick = () => {
  rp.play = false;
  seek(rp.t - 1 / 30);
};
$('rF').onclick = () => {
  rp.play = false;
  seek(rp.t + 1 / 30);
};
$('r0').onclick = () => seek(rp.t - 3);
$('r1').onclick = () => seek(rp.t + 3);
$('rX').onclick = stopReplay;
$('rsp').onchange = e => (rp.sp = +e.target.value);
$('rBar').oninput = e => {
  rp.play = false;
  seek(rp.a + (e.target.value / 1000) * (rp.b - rp.a));
};
function ticks() {
  $('rsp').value = 1;
  $('rTk').innerHTML = events
    .filter(e => ['touch', 'burst', 'scrape', 'crash', 'break', 'stop'].includes(e.id))
    .map(
      e =>
        `<i style="left:${((e.t - rp.a) / (rp.b - rp.a)) * 100}%;background:${{ touch: '#ffd43b', burst: '#ff9f43', scrape: '#ff9f43', crash: '#ff5c6c', break: '#ff8f5c', stop: '#69db7c' }[e.id]}" title="${{ touch: 'Touchdown', burst: 'Tyre burst', scrape: 'Tail strike', crash: 'Crash', break: 'Part breaks off', stop: 'Stopped' }[e.id]}"></i>`
    )
    .join('');
}
