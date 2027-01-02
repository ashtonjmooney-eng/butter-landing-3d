// ---------- menu: landing sim or free flight ----------
const setMode = m => {
  cfg.mode = m == 'free' || m == 'carrier' ? m : 'sim';
  // the carrier and the Tomcat belong together: choosing one brings the other
  const cat = cfg.type == '4';
  if (cat != (cfg.mode == 'carrier')) {
    cfg.type = cat ? (cfg.typJ && cfg.typJ != '4' ? cfg.typJ : '2') : '4';
    applyCfg('type');
    document.querySelectorAll('[data-k=type],[data-k=liv]').forEach(e => e.sync && e.sync());
  }
  if (cfg.type != '4') cfg.typJ = cfg.type;
  save();
  document.body.dataset.gm = cfg.mode;
  if (cfg.mode == 'free') requestAnimationFrame(tripMap);
};
const saveTrip = () => {
  cfg.from = trip.from;
  cfg.to = trip.to;
  save();
  tripUI();
};
function tripMap() {
  const c = $('tripC');
  if (!c || !c.clientWidth) return;
  const r = Math.min(2, devicePixelRatio || 1);
  c.width = c.clientWidth * r;
  c.height = c.clientHeight * r;
  const mpp = Math.max((2 * WM.R * 0.8) / c.width, (2 * WM.R * 0.88) / c.height);
  drawMap(c.getContext('2d'), c.width, c.height, { cx: WM.cx, cz: WM.cz, mpp, to: trip.to, from: trip.from, f: r, labels: 0 });
  const v = new V3();
  for (const k of SKEY) {
    const S = SITES[k],
      b = document.querySelector(`#pins [data-s=${k}]`);
    v.set(0, 0, -1500 - S.len / 2).applyMatrix4(S.M[0]);
    b.style.left = 50 + ((v.z - WM.cz) / mpp / c.width) * 100 + '%';
    b.style.top = 50 - ((v.x - WM.cx) / mpp / c.height) * 100 + '%';
  }
}
function tripUI() {
  for (const k of SKEY) {
    const b = document.querySelector(`#pins [data-s=${k}]`),
      f = k == trip.from,
      t = k == trip.to;
    b.className = 'pin lg thick' + (f ? ' from' : t ? ' to' : '');
    b.innerHTML = `<em>${f ? 'From' : t ? 'To' : SITES[k].code}</em>${names[k]}`;
    b.setAttribute('aria-label', names[k] + (f ? ', departure' : t ? ', destination' : ', set as destination'));
  }
  for (const [i, k] of [
    ['selF', trip.from],
    ['selT', trip.to]
  ]) {
    $(i).innerHTML = SKEY.map(q => `<option value="${q}">${names[q]}</option>`).join('');
    $(i).value = k;
  }
  const a = new V3(0, 0, -1500 - SITES[trip.from].len / 2).applyMatrix4(SITES[trip.from].M[0]),
    b = new V3(0, 0, -1500 - SITES[trip.to].len / 2).applyMatrix4(SITES[trip.to].M[0]),
    d = a.distanceTo(b);
  $('tripI').textContent = `${(d / 1000).toFixed(0)} km · about ${Math.round(d / 140 / 60 + 3.2)} min`;
  tripMap();
}
$('pins').innerHTML = SKEY.map(k => `<button data-s="${k}"></button>`).join('');
$('pins').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const k = b.dataset.s;
  if (k == trip.to) return;
  if (k == trip.from) [trip.from, trip.to] = [trip.to, trip.from];
  else trip.to = k;
  saveTrip();
};
$('selF').onchange = e => {
  const k = e.target.value;
  if (k == trip.to) trip.to = trip.from;
  trip.from = k;
  saveTrip();
};
$('selT').onchange = e => {
  const k = e.target.value;
  if (k == trip.from) trip.from = trip.to;
  trip.to = k;
  saveTrip();
};
$('swapB').onclick = () => {
  [trip.from, trip.to] = [trip.to, trip.from];
  saveTrip();
};
if (SITES[cfg.from] && SITES[cfg.to] && cfg.from != cfg.to) trip = { from: cfg.from, to: cfg.to };
tripUI();
setMode(cfg.mode);
addEventListener('resize', () => {
  if (mode == 'title' && cfg.mode == 'free') tripMap();
});
const fixLen = () =>
  document.querySelectorAll('[data-k=len]').forEach(e => {
    const fx = ownLand(cfg.map);
    e.disabled = fx;
    e.closest('label').classList.toggle('dim', fx);
    e.title = fx ? `This airport's runway is ${SITES[cfg.map].len} m` : '';
  });
async function flyFree() {
  audio();
  const L = $('load'),
    note = t => (L.textContent = t);
  note('Preparing the world…');
  L.classList.add('on');
  await new Promise(q => setTimeout(q, 40));
  dropDemo();
  await freeWorld(note);
  note('Boarding…');
  await new Promise(q => setTimeout(q, 30));
  worldImg();
  enterFree();
  if (PHONE) await nap();
  loadPlane();
  if (PHONE) await nap();
  setTime(cfg.time);
  mode = 'fly';
  paused = false;
  trail = [];
  setBig(false);
  reset();
  document.body.dataset.world = 'free';
  ui();
  warm();
  L.classList.remove('on');
}
$('next').onclick = () => {
  if (cvOn) {
    // the other half of the job: a landing after a launch, a launch after a landing
    cfg.cvs = cvCatN() ? 'final' : '1';
    save();
    document.querySelectorAll('[data-k=cvs]').forEach(e => e.sync());
    $('again').click();
    return;
  }
  const at = frK(g.fr);
  trip.from = at;
  if (PHONE) trip.to = fkeys.find(k => k != at) || at;
  else if (trip.to == at) trip.to = SKEY[(SKEY.indexOf(at) + 1) % SKEY.length];
  saveTrip();
  trail = [];
  $('rwrap').classList.remove('on');
  paused = false;
  reset();
  ui();
};
window.fixT = 1;
fixLen();
