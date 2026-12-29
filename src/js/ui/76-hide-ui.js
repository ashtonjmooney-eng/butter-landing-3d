// ---------- Hide UI: only the picture stays, in the hangar, in flight and in a replay. Pause, settings, the wheel and the landing result still open ----------
// The way back: the same key, Esc, or the small button at the top. It shows for a moment, and again when the pointer comes near the top or the screen is tapped in the hangar or a replay
let bare = 0,
  bareT = 0;
const bareCan = () => shedOn || mode == 'fly' || mode == 'replay';
function bareSet(v) {
  bare = v && bareCan() ? 1 : 0;
  document.body.classList.toggle('bare', !!bare);
  for (const id of ['pop', 'popB']) $(id).classList.remove('on');
  $('bareX').querySelector('kbd').textContent = keyName(bind.hud);
  if (bare) bareHint();
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}
function bareHint() {
  $('bareX').classList.add('on');
  clearTimeout(bareT);
  bareT = setTimeout(() => $('bareX').classList.remove('on'), 2600);
}
$('bareB').onclick = $('bareP').onclick = () => bareSet(1);
$('bareX').onclick = () => bareSet(0);
for (const n of ['pointermove', 'pointerdown'])
  addEventListener(n, e => {
    if (bare && (e.clientY < 80 || (n == 'pointerdown' && mode != 'fly'))) bareHint();
  });
// before the other key handlers, so Esc brings the UI back first and does not also pause or leave the page
addEventListener(
  'keydown',
  e => {
    if (e.repeat || !bareCan() || paused || wheelOn || $('settings').classList.contains('on')) return;
    if ((e.target.tagName == 'INPUT' && !/range|checkbox/.test(e.target.type)) || e.target.tagName == 'SELECT') return;
    if (actOf(e.code) != 'hud' && !(bare && e.code == 'Escape')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    bareSet(!bare);
  },
  true
);
