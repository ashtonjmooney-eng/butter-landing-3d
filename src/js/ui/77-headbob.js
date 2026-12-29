// ---------- Headbob: in the hangar the nose sinks into its gear on every beat and bounces out again. Tempo in beats per minute, intensity in per cent ----------
// Only the offsets bp (pitch), bx (main legs), bf (wings) and bt (wheel trucks) are added to the hangar's own springs in shedMove(), and taken off again before the next step
const nodAt = f => {
  // one beat, f = 0 to 1: down hard (1), out above the rest position (-0.64), and into the next beat
  f -= Math.floor(f);
  return (Math.exp(-0.9 * f) * Math.sin(6.28319 * f)) / 0.807;
};
// how far the nose leg can sink: the cylinder stops just above the axle, and the torque links must not fold through each other
const bobDeep = S => {
  const k = S.nhip / 2;
  return Math.min(0.42 * k + 0.2 * S.nr, 0.47 * S.nhip - S.nr - 0.15);
};
function bobOff(s) {
  s.p -= s.bp || 0;
  s.ext -= s.bx || 0;
  s.fx -= s.bf || 0;
  s.tl -= s.bt || 0;
  s.bp = s.bx = s.bf = s.bt = 0;
}
function bobAdd(D, dt) {
  const s = D.s,
    S = D.P.S,
    go = D.bob && D.ph == 'rest' && s.on && D.pt > 2.2;
  s.bk = clamp((s.bk || 0) + (go ? dt * 1.4 : -dt * 1.8));
  D.bi = lerp(D.bi === undefined ? cfg.bobI : D.bi, cfg.bobI, 1 - Math.exp(-dt * 6)); // the slider glides, it never jumps
  if (!s.bk) {
    D.bph = 0;
    return;
  }
  const was = D.bph,
    A = (D.bi / 100) * smooth(0, 1, s.bk);
  D.bph += (dt * cfg.bobT) / 60;
  s.bp = Math.asin((nodAt(D.bph) * A * bobDeep(S)) / S.nzG); // nzG is negative: nose down
  s.bx = 0.16 * A * nodAt(D.bph - 0.07);
  s.bf = 0.02 * A * nodAt(D.bph - 0.16);
  s.p += s.bp;
  s.ext += s.bx;
  s.fx += s.bf;
  s.bt = -s.p - s.tl; // the trucks stay flat on the floor
  s.tl += s.bt;
  if (Math.floor(D.bph - 0.2) > Math.floor(was - 0.2)) {
    onEvent({ id: 'thump', k: 0.12 + 0.4 * A });
    shot('bandpass', 420, 1.6, 0.05 + 0.1 * A, 0.22, { to: 230 });
  }
}
// stand on the main wheels and set the nose leg to the length that keeps its wheels on the floor. When it is fully out, the wheels hop
function legSit(P, s) {
  const S = P.S,
    t = S.ext * 0.6;
  s.h = -lowOf(P, s, 'm');
  s.next = 0;
  s.next = clamp((s.h + lowOf(P, s, 'n')) / (t * Math.cos(s.p)), -bobDeep(S) / t, 1);
}
function bobUI() {
  const on = !!(shed && shed.bob);
  $('bobOn').checked = on;
  $('bobS').hidden = !on;
  $('bobTt').textContent = cfg.bobT + ' BPM';
  $('bobIt').textContent = cfg.bobI + ' %';
}
$('bobOn').onchange = e => {
  audio();
  shed.bob = shed.look = e.target.checked ? 1 : 0;
  bobUI();
  requestAnimationFrame(fillR);
};
