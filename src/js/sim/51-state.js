// ---------- flight, rollout, crash and replay. State is plain numbers so it can be recorded ----------
const RAT = [
    ['Butter! 🧈', '#ffe29a'],
    ['Great landing', '#69db7c'],
    ['Good landing', '#5ee0ff'],
    ['Firm landing', '#a5d8ff'],
    ['Hard landing', '#ffa94d'],
    ['Severe landing', '#ff7b54'],
    ['Crashed 💥', '#ff5c6c']
  ],
  LIM = [100, 220, 420, 650, 1000, 1300];
let g,
  plane = null,
  mode = 'title',
  paused = false,
  my = 0.5,
  mx = 0.5,
  ready = false,
  len = 3000,
  view = 'Chase';
const keys = {},
  input = { rev: 0, brk: 0 };
const cfg = {
  map: 'city',
  type: '2',
  liv: '0',
  ctl: '0',
  time: 15.5,
  tilt: 14,
  setup: true,
  mode: 'sim',
  from: 'city',
  to: 'bay',
  app: 'normal',
  fov: 60,
  len: '3000',
  view: 'Chase',
  voice: 'captain',
  snd: true,
  vol: 80,
  call: true,
  shake: 100,
  red: true,
  flex: true,
  susp: 'soft',
  qual: 'medium',
  water: '3d',
  asl: false,
  manual: true,
  seat: 'm',
  cseat: 'a',
  cst: 'rwy',
  fuel: '40',
  livJ: '0',
  livC: '15',
  livN: '20',
  typJ: '2',
  cvs: '1',
  wx: 'clear',
  wlv: 0,
  wsp: 0,
  wdr: 90,
  wgu: 0,
  bobT: 90,
  bobI: 60
};
let rec = [],
  events = [],
  puffs = [],
  crash = null,
  simT = 0,
  recT = 0,
  rp = null;
const newG = () => ({
  x: 0,
  h: 94.2,
  d: 0,
  p: 0.04,
  fs: 4,
  fl: 1,
  sm: 1,
  gs: 1,
  gr: 1,
  gw: 0,
  d0: 0,
  hm: 274,
  free: 0,
  fr: 0,
  th: 0,
  tm: 1,
  landed: 0,
  ap: 0,
  sx: 0,
  sy: 0,
  ts: 0,
  tf: 0,
  wl: 0,
  wr: 0,
  lk: 0,
  fx: 0,
  fv: 0,
  ab: 0,
  bL: 0,
  bR: 0,
  kL: 0,
  kR: 0,
  roll: 0,
  yaw: 0,
  v: 75,
  vs: -750,
  tl: 0,
  ext: 1,
  next: 1,
  rev: 0,
  brk: 0,
  sp: 0,
  tr: 0,
  red: 0,
  spin: 0,
  down: 0,
  crashed: 0,
  ev: 0,
  sf: 0, // how soft the touchdown was, 1 = butter: the struts give way slowly and nothing bangs
  t: 0,
  phase: 'air',
  q: 0,
  el: 0,
  el0: 0,
  idle: 0,
  last: 999,
  r: 0,
  fpm: 0,
  notes: [],
  pk2: 0,
  tdT: 0,
  over: 0,
  done: 0,
  msgs: 0,
  e1: 0,
  e2: 0,
  e3: 0,
  e4: 0,
  a1: 0,
  a2: 0,
  a3: 0,
  a4: 0,
  o1: 1,
  o2: 1,
  o3: 1,
  o4: 1,
  q1: 0,
  q2: 0,
  q3: 0,
  q4: 0,
  T1: 0,
  T2: 0,
  T3: 0,
  T4: 0,
  fq: 0,
  hA: 0,
  gy: 0,
  agl: 0,
  pa: 0,
  ff: 0,
  mm: 0,
  wmX: 0,
  wmH: 0,
  wgX: 0,
  wgH: 0,
  wX: 0,
  wH: 0,
  wPx: 0,
  wPz: 0,
  wOv: 0,
  wDk: 0,
  wRa: 0,
  wSn: 0,
  wFo: 0,
  wLi: 0,
  wTo: 0,
  wTb: 0,
  wBu: 0,
  wmZ: 0,
  wS: 0,
  rd: 0,
  mref: null,
  cw: 0,
  wt: 0,
  wdX: 0,
  wdH: 0,
  wV: 0,
  wR: 0,
  sl: 0,
  cb: 0,
  yr: 0,
  dl: 0,
  lv: 0,
  wsL: 0,
  wsR: 0,
  // F-14 and the carrier, see src/js/carrier/73-carrier-flight.js
  ct: 0,
  cp: 0,
  cq: 0,
  cs: 0,
  jb: 0,
  lb: 0,
  wi: 0,
  wp: 0,
  wq: 0,
  wh: 0,
  wk: 9,
  wu: 1,
  wo: 0,
  hs: 0,
  hk: 0,
  hb: 0,
  sw: 20,
  sb: 0,
  en1: 0.15,
  en2: 0.15,
  ab1: 0,
  ab2: 0,
  al: 0,
  aoa: 0,
  mch: 0,
  nz: 1,
  nx: 0,
  lt: 0,
  mb: 0,
  fin: 0,
  ux: 0,
  uz: 0
});
const FIELDS = [
  't',
  'x',
  'h',
  'd',
  'p',
  'roll',
  'yaw',
  'v',
  'vs',
  'tl',
  'ext',
  'next',
  'rev',
  'brk',
  'sp',
  'tr',
  'red',
  'spin',
  'down',
  'crashed',
  'fpm',
  'r',
  'fs',
  'sm',
  'fl',
  'ts',
  'wl',
  'wr',
  'lk',
  'fx',
  'ab',
  'gs',
  'gr',
  'sx',
  'sy',
  'fr',
  'th',
  'tm',
  'e1',
  'e2',
  'e3',
  'e4',
  'a1',
  'a2',
  'a3',
  'a4',
  'o1',
  'o2',
  'o3',
  'o4',
  'q1',
  'q2',
  'q3',
  'q4',
  'fq',
  'hA',
  'gy',
  'agl',
  'pa',
  'ff',
  'wmX',
  'wmH',
  'wgX',
  'wgH',
  'wX',
  'wH',
  'wPx',
  'wPz',
  'wOv',
  'wDk',
  'wRa',
  'wSn',
  'wFo',
  'wLi',
  'wTo',
  'wBu',
  'rd',
  'wsL',
  'wsR',
  'ct',
  'cp',
  'cq',
  'cs',
  'jb',
  'lb',
  'wi',
  'wp',
  'wq',
  'wh',
  'wk',
  'wu',
  'wo',
  'hs',
  'hk',
  'hb',
  'sw',
  'sb',
  'en1',
  'en2',
  'ab1',
  'ab2',
  'al',
  'aoa',
  'mch',
  'nz',
  'nx',
  'lt',
  'mb',
  'fin',
  'ux',
  'uz'
];
const STEPF = new Set(['fr', 'tm', 'o1', 'o2', 'o3', 'o4', 'q1', 'q2', 'q3', 'q4', 'pa', 'gs', 'down', 'crashed', 'fpm', 'r', 'fs', 'sm', 'ct', 'cp', 'cq', 'wi', 'wo', 'hs', 'lt', 'fin']);
function reset() {
  g = newG();
  const ap = APP[cfg.app] || APP.normal;
  if (!cfg.setup && cfg.app != 'short') {
    g.fs = 1;
    g.fl = 0.25;
    g.sm = 0;
  }
  if (ap.d) {
    g.d = g.d0 = ap.d;
    g.h = (94.2 * (1800 - ap.d)) / 1800;
    g.hm = Math.max(274, g.h + 190);
  }
  if (cfg.app == 'long') g.gs = g.gr = 0;
  g.v = vref(g);
  g.vs = -10 * g.v;
  wipeDamage();
  cfgHud(g, 1);
  mx = 0.5;
  g.tl = !g.gr ? 0 : hangTilt(SPEC[+cfg.type]);
  g.last = (g.h + low(g)) * 3.2808;
  ready = false;
  partG = 0;
  showFar();
  if (plane) plane.gk = -1;
  rec = [];
  events = [];
  puffs = [];
  crash = null;
  simT = 0;
  recT = 0;
  rp = null;
  camS.vk = null;
  camS.cx = camS.cy = undefined;
  $('rwrap').classList.remove('on');
  card('');
  toast(
    matchMedia('(pointer:coarse)').matches ? 'Drag to start flying' : 'Move the mouse to start flying',
    g.gs
      ? 'Down lowers the nose, up raises it. Raise it gently just before the runway.'
      : 'Long approach: the landing gear is up. ' + gearTip() + ' before you land.'
  );
  if (freeOn) initFree();
  if (isC()) {
    concInit();
    g.last = freeOn ? 1e9 : (g.h + low(g)) * 3.2808;
  }
  if (cvOn) cvInit();
  wxReset();
  cfgHud(g, 1);
}
const gearTip = () => (matchMedia('(pointer:coarse)').matches || !bind.gear ? 'Set Gear to Down' : 'Press ' + keyName(bind.gear) + ' to lower it');
// height calls: feet, and what is said when it is not simply the number. Voices without a clip for an EXTRA call stay quiet
const CALLS = [1000, 500, 400, 300, 282, 218, 200, 100, 50, 40, 30, 20, 10],
  CALLN = { 282: 'hundred above', 218: 'minimum', 200: 'minimums' },
  EXTRA = ['400', '300', 'hundred above', 'minimum'];
const ev = (id, o = {}) => {
  const e = Object.assign({ t: simT, id }, o);
  events.push(e);
  onEvent(e);
};
// where the main legs stand: [x, z]. The A380 and the 747 have four of them
const legsAt = S => (S.bg ? [-1, 1].flatMap(s => [[s * S.track, S.wz], [s * S.bg.x, S.bg.z]]) : [-1, 1].map(s => [s * S.track, 0]));
// the angle at which the wheels of an aircraft hang, for the Settings slider: 14 is the normal place of the slider
const hangTilt = S => (S.ax < 2 ? 0 : S.tilt ? clamp((S.tilt * cfg.tilt) / 14, -62, 62) : cfg.tilt) * (Math.PI / 180);
// the main trucks on one side: [x, z, axles, axle distance, angle]. The steep outer trucks of the 747 come level as the weight comes on
const trucks = (S, s) => {
  const t = [[S.track, S.wz || 0, S.ax, S.pitch, s.tl * (S.tkG ? lerp(S.tkG, 1, smooth(0, 1, s.ext)) : 1)]];
  if (S.bg) t.push([S.bg.x, S.bg.z, S.bg.ax, S.bg.pitch, s.tl * S.bg.tilt]);
  return t;
};
// how far a truck's lowest wheel is under the tyre line of a level aircraft, in the aircraft's own frame
const truckLow = (S, [x, z0, ax, pitch, tl], cp, sp) => {
  let m = 1e9;
  for (let i = 0; i < ax; i++) {
    const a = (i - (ax - 1) / 2) * pitch;
    m = Math.min(m, (S.tr - a * Math.sin(tl)) * cp - (z0 + a * Math.cos(tl)) * sp - S.tr);
  }
  return m;
};
// lowest wheel relative to the plane's origin
function low(s, which) {
  const S = plane.S,
    cr = Math.cos(s.roll),
    sr = Math.sin(s.roll),
    cp = Math.cos(s.p),
    sp = Math.sin(s.p);
  let m = 1e9;
  if (which != 'n')
    for (const [X, z0, ax, pitch, tl] of trucks(S, s))
      for (const sd of [-1, 1])
        for (let i = 0; i < ax; i++) {
          const a = (i - (ax - 1) / 2) * pitch,
            y = S.tr - a * Math.sin(tl) - s.ext * S.ext,
            z = z0 + a * Math.cos(tl),
            x = sd * X;
          m = Math.min(m, (y * cr - x * sr) * cp - z * sp - S.tr + tyreD(sd < 0 ? s.wl : s.wr) * S.tr);
        }
  if (which != 'm') m = Math.min(m, (S.nr - s.next * S.ext * 0.6) * cr * cp - S.nzG * sp - S.nr);
  if (s.gr < 0.985) {
    const e = S.eng,
      q = (x, y, z) => (y * cr - x * sr) * cp - z * sp,
      b = Math.min(q(e.x, e.y - e.r, e.z + e.l * 0.4), q(-e.x, e.y - e.r, e.z + e.l * 0.4), q(0, S.belly[2], 0), q(0, S.ty, S.tz));
    m = lerp(b, m, s.gr);
  }
  return m;
}
const puff = (k, x, y, z, vx = 0, vy = 0, vz = 0, sz = 1, life = 1.5) => {
  if (puffs.length > 6000) puffs.splice(0, 500);
  puffs.push({ k, t: simT, x, y, z, vx, vy, vz, sz, life, s: Math.random() });
};
let partG = 0;
const R1 = n => (Math.random() - 0.5) * 2 * n;
