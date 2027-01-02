// ---------- weather and wind: presets, the wind the aircraft feels, crab, slip and the push on the runway ----------
// Directions are in the runway frame. g.wX is wind blowing towards +x (the right), g.wH is a headwind. cfg.wdr is where the wind comes FROM:
// 0 straight ahead, 90 from the right, 180 from behind, 270 from the left.
const KT = 0.5144,
  WLV = ['No crosswind', 'Slight crosswind', 'Crosswind', 'Heavy crosswind', 'Severe crosswind'];
// l: the wind preset a weather starts with, d: the side it comes from, w: [knots, extra knots in gusts] for the five presets
// ov overcast, dk dark, ra rain, sn snow, fo fog density, li lightning, to tornado, tb rough air
const WX = {
    clear: { n: 'Clear', l: 0, d: 90, w: [[0, 0], [8, 2], [16, 4], [26, 7], [38, 10]] },
    cloudy: { n: 'Cloudy', l: 1, d: 270, ov: 0.88, dk: 0.12, fo: 0.00005, tb: 0.08, w: [[0, 0], [9, 3], [17, 5], [27, 8], [40, 12]] },
    rain: { n: 'Rain', l: 2, d: 90, ov: 1, dk: 0.34, ra: 0.5, fo: 0.00026, tb: 0.25, w: [[0, 0], [10, 4], [18, 7], [29, 10], [42, 14]] },
    storm: { n: 'Storm', l: 3, d: 270, ov: 1, dk: 0.68, ra: 0.85, fo: 0.00034, li: 1, tb: 0.7, w: [[0, 0], [14, 8], [22, 12], [32, 17], [46, 22]] },
    fog: { n: 'Fog', l: 1, d: 270, ov: 0.9, dk: 0.06, fo: 0.0034, w: [[0, 0], [5, 1], [10, 2], [16, 3], [24, 5]] },
    snow: { n: 'Snow', l: 2, d: 90, ov: 0.96, dk: 0.1, sn: 1, fo: 0.0008, tb: 0.18, w: [[0, 0], [10, 3], [18, 6], [28, 10], [40, 15]] },
    tornado: { n: 'Tornado', l: 3, d: 270, ov: 1, dk: 0.62, ra: 0.2, fo: 0.00012, li: 0.6, to: 1, tb: 0.75, w: [[0, 0], [14, 10], [22, 14], [32, 20], [44, 28]] },
    hurricane: { n: 'Hurricane', l: 3, d: 90, ov: 1, dk: 0.56, ra: 1, fo: 0.001, li: 0.3, tb: 1, w: [[0, 0], [22, 10], [34, 14], [48, 18], [70, 28]] }
  },
  WXK = Object.keys(WX),
  WXP = { wOv: 'ov', wDk: 'dk', wRa: 'ra', wSn: 'sn', wFo: 'fo', wLi: 'li', wTo: 'to', wTb: 'tb' };
if (!WX[cfg.wx]) cfg.wx = 'clear';
const wxPick = k => {
    cfg.wx = k;
    cfg.wdr = WX[k].d;
    wxLevel(WX[k].l);
  },
  // a preset is a pure crosswind; it keeps the side the wind already comes from
  wxLevel = n => {
    [cfg.wsp, cfg.wgu] = WX[cfg.wx].w[n];
    cfg.wlv = n;
    cfg.wdr = cfg.wdr > 180 ? 270 : 90;
  };
// the wind you asked for, metres per second at 10 m above the runway: [towards the right, headwind, the same for gusts]
const wxWant = () => {
  const a = (cfg.wdr * Math.PI) / 180,
    x = -Math.sin(a) * KT,
    h = Math.cos(a) * KT;
  return [x * cfg.wsp, h * cfg.wsp, x * cfg.wgu, h * cfg.wgu];
};
// smooth noise from -1 to 1, a function of time only
const wxN = (t, k) => (noiseN(t * 0.47 + k * 17.3, k * 5.1) - 0.5) * 1.5 + (noiseN(t * 1.6 + k * 7.7, k * 3.7 + 40) - 0.5) * 0.6;
// the tornado wanders beside the runway
const torAt = t => ({ x: 380 + 170 * Math.sin(t * 0.031 + 1), d: 2150 + 700 * Math.sin(t * 0.017 + 0.6) });
// wind at the aircraft now. It grows with height above the ground, gusts, and near a tornado it swirls
function wxWind() {
  const hh = Math.max(3, g.h),
    k = clamp(Math.pow(hh / 10, 0.15), 0.84, 1.55),
    t = simT + g.wS,
    gp = smooth(0.4, 0.78, noiseN(t * 0.31 + 9, 2.5)) * (0.8 + 0.2 * noiseN(t * 1.1, 8.5)),
    top = freeOn ? 1 - smooth(2300, 3400, gPos(g, _wv).y) : 1,
    sg = g.wTb * top * 2.4 + Math.hypot(g.wmX, g.wmH) * 0.1;
  let x = g.wmX * k + g.wgX * gp,
    h = g.wmH * k + g.wgH * gp,
    u = 0;
  if (sg > 1e-4) {
    x += wxN(t, 1) * sg;
    h += wxN(t, 2) * sg;
    u = wxN(t, 3) * sg;
  }
  if (g.wTo > 0.01) {
    const T1 = torAt(simT),
      dx = g.x - T1.x,
      dd = g.d - T1.d,
      r = Math.hypot(dx, dd) + 1,
      v = 40 * g.wTo * (r < 50 ? r / 50 : 50 / r) * (1 - smooth(500, 900, g.h));
    x += (dd / r) * v - (dx / r) * v * 0.3;
    h += (dx / r) * v + (dd / r) * v * 0.3;
    u += v * 0.35 * wxN(t, 4) + (r < 120 ? 6 * (1 - r / 120) : 0);
  }
  g.wX = x;
  g.wH = h + (cvOn ? CVW : 0); // the ship steams into the wind
  g.wmZ = g.wmH * k;
  const alt = Math.max(0, g.h * 3.28);
  g.wV = u * 98 * lerp(0.3, 1, clamp(alt / 400));
  g.wR = wxN(t, 5) * sg * 0.011;
  g.wBu = sg * lerp(0.45, 1, clamp(alt / 60));
}
const _wv = new V3();
function wxEase(dt, quick) {
  const W = WX[cfg.wx],
    w = wxWant(),
    a = 1 - Math.exp(-dt / (quick ? 0.5 : 1.4)),
    b = 1 - Math.exp(-dt / (quick ? 0.5 : 6));
  for (const k in WXP) g[k] = Math.abs((W[WXP[k]] || 0) - g[k]) < 1e-6 ? W[WXP[k]] || 0 : lerp(g[k], W[WXP[k]] || 0, a);
  ['wmX', 'wmH', 'wgX', 'wgH'].forEach((k, i) => (g[k] = Math.abs(w[i] - g[k]) < 1e-3 ? w[i] + 0 : lerp(g[k], w[i], b)));
}
// put the aircraft in balance with the wind: used at the start and while the wheel changes the wind
function wxTrim() {
  wxWind();
  g.wdX = g.wdH = g.sl = g.yr = 0;
  if (g.phase != 'air') return;
  const c = Math.asin(clamp(g.wX / g.v, -0.8, 0.8)) * (g.free ? g.ap : 1);
  g.yaw += c - g.cb;
  g.cb = c;
  g.dl = g.wX - g.v * Math.sin(c);
}
function wxReset() {
  g.wS = Math.random() * 900; // other gusts on every approach
  wxEase(1e9, 1);
  g.cb = 0;
  wxTrim();
  wxClk = 0;
}
function wxStep(dt) {
  wxEase(dt);
  const x = g.wX,
    h = g.wH;
  wxWind();
  g.wdX = g.wX - x;
  g.wdH = g.wH - h;
  g.wPx += g.wX * dt;
  g.wPz += g.wH * dt;
}
// Sideways motion in moving air. An aircraft is heavy: when the wind changes it first feels it as slip (g.sl, m/s through the air towards its right),
// the fin then swings the nose into the wind and the slip dies away while the aircraft starts to drift.
// g.cb is the crab angle. Nothing straightens it but the rudder (g.rd): the pilot's, or the assist's when Settings > Assists is on. And that is slip again, so the drift builds up slowly.
// ap: how much the approach assist flies the crab (0 to 1). Call with g.yaw free of g.cb; it returns the new yaw with it.
const RUD = 0.23; // about 13 degrees: all the rudder can take out
let kbX = 0; // the last sideways input came from the keyboard
// the landing assist (cfg.asl, off by default): how much it works now, 0 above 26 ft to 1 near the ground
const asAir = () => (cfg.asl && g.phase == 'air' && (!g.free || g.ap > 0.5) && g.vs < 0 ? smooth(26, 9, (g.h + low(g)) * 3.28) : 0),
  // it takes most of the player's bank out and leans a little into the wind, so the aircraft does not slide sideways
  asBank = () => {
    const k = asAir();
    return k && (+cfg.ctl || g.free) ? k * (clamp((-0.15 * g.x * (g.free ? 0 : 1) - g.dl) / (0.6 * Math.max(30, g.v)), -0.2, 0.2) - (mx - 0.5) * 0.75) : 0;
  };
// the pilot's feet, -1 left to 1 right. Rudder keys always; on the landing roll also the arrows and the mouse or finger
function wxFeet(dt) {
  const roll = g.phase == 'roll' && (!g.free || g.landed),
    k = id => (held(id) ? 1 : 0);
  let r = k('rudR') - k('rudL') + (input.rr ? 1 : 0) - (input.rl ? 1 : 0);
  if (k('left') + k('right')) kbX = 1;
  if (roll) {
    if (g.mref === null) g.mref = mx;
    if (+cfg.ctl || g.free) g.mref = lerp(g.mref, 0.5, Math.min(dt * 0.7, 1));
    const m = mx - g.mref;
    r += k('right') - k('left');
    if (!kbX && (+cfg.ctl || g.free || g.cw)) r += Math.sign(m) * Math.max(0, Math.abs(m) - 0.025) * 3;
  }
  r = clamp(r, -1, 1);
  if (cfg.asl) {
    // the assist presses the same rudder, a little further than a foot can; the player's own input goes first
    const a = asAir(),
      s = roll
        ? clamp((g.yaw + g.yr * 0.35 - clamp((g.x * 0.005 + g.lv * 0.05) * smooth(8, 25, g.v), -0.1, 0.1)) * 11, -1.5, 1.5)
        : a * clamp(Math.asin(clamp(g.wX / Math.max(30, g.v), -0.8, 0.8)) / RUD, -2, 2);
    r += s * (1 - Math.abs(r));
  }
  g.rd += (clamp(r, -2, 2) - g.rd) * Math.min(dt * 5, 1);
}
function wxLat(dt, ap, alt) {
  const V = Math.max(30, g.v),
    y = g.yaw + g.cb,
    c = Math.cos(y),
    n = Math.sin(y),
    f = Math.min(1, Math.abs(g.rd) * 1.3);
  g.sl -= g.wdX * c - g.wdH * n;
  g.v += g.wdX * n + g.wdH * c;
  const hold = Math.asin(clamp((g.wX + g.sl) / V, -0.8, 0.8)) * (+cfg.ctl || g.free ? 0.88 : 1),
    // with the rudder held the nose goes to a fixed angle from the wind; without it the fin keeps the slip near zero
    want = lerp(hold, Math.asin(clamp(g.wX / V, -0.8, 0.8)), f) - g.rd * RUD * ap,
    w = lerp(0.8, 1.4, f);
  g.yr += ((want - g.cb) * w * w * ap - 1.7 * w * g.yr - (0.45 * g.sl * (1 - 0.7 * f * ap)) / V - g.rd * 0.05 * (1 - ap)) * dt;
  g.cb += g.yr * dt;
  g.sl += (V * g.yr * lerp(1, f, ap) - 0.09 * g.sl) * dt;
  let yn = g.yaw;
  if (ap < 1) {
    const q = g.cb * (1 - ap) * Math.min(dt * 2, 1);
    yn += q;
    g.cb -= q;
  }
  g.dl = g.wX + g.sl - V * Math.sin(g.cb);
  if (alt < 260 && g.vs < 0 && ap > 0.5 && !g.wt && !cfg.asl && Math.abs(g.cb) > 0.055) {
    g.wt = 1;
    toast(
      `Nose ${Math.round(Math.abs(g.cb) * 57.3)}° into the wind`,
      matchMedia('(pointer:coarse)').matches
        ? 'Straighten it with Rudder just before touchdown'
        : `Just before touchdown, hold ${keyName(bind[g.cb > 0 ? 'rudR' : 'rudL'])} to straighten it with the rudder`
    );
  }
  return yn + g.cb;
}
// slip lifts the wing on the windward side, rough air rocks both
const wxRoll = () => g.wR - (0.35 * g.sl) / Math.max(30, g.v) + asBank(),
  // "Pitch only": the autopilot holds the centreline and lowers a wing into the wind
  wxAuto = () => clamp((-0.3 * g.x - g.dl) / (0.6 * g.v), -0.17 - 0.05 * asAir(), 0.17 + 0.05 * asAir());
// wheels on the ground: airspeed becomes ground speed. The nose stays where it points
function wxTouch(cap) {
  const c = Math.abs(g.cb);
  g.lv = clamp(g.dl + (g.free ? -g.v * Math.sin(g.yaw - g.cb) : Math.sin(g.roll) * g.v * 0.6), -9, 9);
  g.v = Math.max(0, g.v - g.wH);
  g.cw = Math.abs(g.wX) > 1 ? 1 : 0;
  g.mref = null;
  if (c > 0.07)
    for (let i = 0; i < 40 * c; i++) for (const [x, z] of legsAt(plane.S)) puff('tyre', g.x + x + R1(1), 0.4, -g.d + z + R1(3), R1(2) + g.lv, 1, -g.v * 0.2, 1.3, 1.8);
  if (c > 0.2) cap(c > 0.47 ? 6 : c > 0.33 ? 5 : 4, 'Landed sideways');
  g.cb = g.sl = g.yr = 0;
  return c;
}
const wxGrip = () => 1 - 0.3 * Math.min(1, g.wRa * 1.3) - 0.5 * g.wSn;
// the take-off run: the last drift dies out, the fin turns the nose into the wind, the windward wing gets light. Returns the yaw the wind asks for
function wxGround(dt, k, S, H) {
  const gr = wxGrip(),
    hand = +cfg.ctl || g.free,
    t = clamp(g.wX / H.v, -0.6, 0.6) * 0.055 * (0.4 + 0.6 * Math.min(k, 1)) * clamp(g.v / 10) * (1.6 - 0.6 * gr);
  g.lv *= Math.exp(-dt * 2.6 * gr);
  g.x += (g.lv - (hand ? g.v * Math.sin(t) : 0)) * dt;
  g.roll += (g.wX / 20) * 0.012 * Math.min(k, 1) * Math.min(dt * 3, 1);
  if (g.wRa + g.wSn > 0.15 && g.v > 14 && Math.random() < dt * 46)
    for (const [x, z] of legsAt(S)) puff('mist', g.x + x + R1(0.8), 0.4, -g.d + z + 2, Math.sign(x) * 3 + g.wX * 0.4 + R1(1.5), 1.6 + Math.random() * 2, -g.v * 0.3, 1.1, 0.9);
  return hand ? t : t * 0.4;
}
// the landing roll. The tyres push the aircraft where the nose points, as hard as the grip allows, so a crooked nose runs it off the centreline.
// Only the rudder and nose wheel (g.rd, the pilot's or the assist's) turn it back; the wind keeps pushing the tail
function wxRollout(dt, k, S, H) {
  const gr = wxGrip(),
    V = Math.max(0.1, g.v),
    kl = Math.min(1, k),
    c0 = Math.asin(clamp(g.wX / Math.max(30, V), -0.5, 0.5));
  g.yr += (-g.rd * 0.12 * smooth(0, 14, V) + (c0 - g.yaw) * 0.06 * kl - g.yr) * Math.min(dt * 4, 1);
  g.yaw = clamp(g.yaw + g.yr * dt, -0.7, 0.7);
  if (g.cw && g.wt < 2 && !cfg.asl && Math.abs(g.yaw) > 0.05 && g.v > 25) {
    g.wt = 2;
    toast('Keep it straight', matchMedia('(pointer:coarse)').matches ? 'Slide your finger sideways, or use Rudder, to steer' : 'Steer with the mouse, the arrow keys or the rudder keys');
  }
  const w = g.lv + g.v * Math.sin(g.yaw),
    am = 2.6 * gr * (1 - 0.62 * kl),
    a = -clamp(w * 3, -am, am);
  g.lv += (a + g.wX * 0.012 * kl) * dt;
  g.x += g.lv * dt;
  g.v = Math.max(0, g.v - Math.abs(a) * Math.min(1, Math.abs(w) / V) * dt);
  g.roll += (g.wX / 20) * 0.012 * kl * Math.min(dt * 3, 1);
  if (Math.abs(w) > 2.5 && Math.random() < dt * 40) for (const [x, z] of legsAt(S)) puff('tyre', g.x + x, 0.3, -g.d + z + 1, R1(0.8), 0.7, -g.v * 0.25, 0.7, 1.1);
  if (g.wRa + g.wSn > 0.15 && g.v > 14 && Math.random() < dt * 46)
    for (const [x, z] of legsAt(S)) puff('mist', g.x + x + R1(0.8), 0.4, -g.d + z + 2, Math.sign(x) * 3 + g.wX * 0.4 + R1(1.5), 1.6 + Math.random() * 2, -g.v * 0.3, 1.1, 0.9);
}
// off the ground: ground speed becomes airspeed, and the crosswind is suddenly all slip
function wxLift() {
  g.v += g.wH;
  g.cb = g.yr = 0;
  g.sl = g.v * Math.sin(g.yaw) - g.wX;
}
// a new runway frame turns the wind numbers with it, so the wind over the ground does not jump
function wxTurn(a) {
  const c = Math.cos(a),
    n = Math.sin(a);
  for (const [x, h] of [
    ['wmX', 'wmH'],
    ['wgX', 'wgH'],
    ['wX', 'wH']
  ]) {
    const X = g[x],
      Z = g[h];
    g[x] = X * c + Z * n;
    g[h] = Z * c - X * n;
  }
  g.wTo = 0;
}
// lightning: at most one flash in every 4.2 s, all worked out from the time
const wxH = n => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
function boltAt(t, li) {
  const n = Math.floor(t / 4.2),
    on = wxH(n) < li * 0.72,
    t0 = n * 4.2 + wxH(n + 0.3) * 2.6,
    a = t - t0,
    d = 1100 + wxH(n + 0.6) * 3200;
  return { n, on, t0, d, a: (wxH(n + 0.8) - 0.5) * (wxH(n + 0.1) < 0.75 ? 1.5 : 6.28), f: !on || a < 0 ? 0 : (Math.exp(-a * 7) + (a > 0.17 ? 0.6 * Math.exp(-(a - 0.17) * 8) : 0)) * lerp(1, 0.45, (d - 1100) / 3200) };
}
