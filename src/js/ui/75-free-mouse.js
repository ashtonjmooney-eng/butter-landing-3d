// ---------- free mouse: the mouse stops steering, so it can go to the buttons. The stick stays where it was and the keys still fly ----------
let mouseOff = 0;
function mouseFree(v) {
  v = v ? 1 : 0;
  if (v == mouseOff) return;
  mouseOff = v;
  const b = $('mouseB');
  b.classList.toggle('on', !!v);
  b.setAttribute('aria-pressed', !!v);
  // back again: the stick moves over to the pointer smoothly, as after the wheel
  if (!v) whOf = { t: performance.now(), x: null, roll: 1 };
  const k = bind.mouse ? keyName(bind.mouse) : '';
  if (mode == 'fly' && !paused)
    v ? toast('Mouse is free', `The stick stays where it is. The arrow keys still fly.${k ? ' ' + k + ' steers with the mouse again.' : ''}`) : toast('Mouse steers again');
}
// on the ground a held stick would keep turning the nose wheel, so sideways it goes back to the middle
const mouseRest = dt => {
  if (!mouseOff || !g.down || held('left') || held('right')) return;
  mx += (0.5 - mx) * Math.min(dt * 4, 1);
  kbX = 1;
};
$('mouseB').onclick = () => mouseFree(!mouseOff);
