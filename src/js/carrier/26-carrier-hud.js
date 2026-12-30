// ---------- what the player sees around the picture on a carrier flight: start screen, landing aid, hook and thrust rows, distance to the ship ----------
const CVST = [
    ['1', 'Catapult 1', 'Bow, right side'],
    ['2', 'Catapult 2', 'Bow, left side'],
    ['3', 'Catapult 3', 'Angled deck, inner track'],
    ['4', 'Catapult 4', 'Angled deck, outer track'],
    ['final', 'Final approach', 'Lined up, 1.5 km behind the ship'],
    ['far', 'Long approach', 'Lined up, 5.6 km behind the ship']
  ],
  // where the buttons stand on the picture from above, in percent, and the point on the deck they belong to
  CVPIN = [
    [23.5, 22, 23.5, 45.2],
    [11, 73, 25, 51.2],
    [27, 81, 38.5, 57.5],
    [44, 77, 41, 60.5],
    [72, 77, 60, 48.5],
    [88, 66, 60, 48.5]
  ],
  CVIEW = { 'Gear cam': 'Hook', Wing: 'Tail', Runway: 'Deck' },
  viewN = v => (document.body.dataset.ac == 'cat' && CVIEW[v]) || v.replace(' cam', '');
const cvCatN = () => (+cfg.cvs >= 1 && +cfg.cvs <= 4 ? +cfg.cvs : 0);
// ---- the start screen: the ship from above with a button for every start
function cvSetup() {
  const P = $('deckN');
  if (!P.firstChild) {
    P.innerHTML =
      `<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">${CVPIN.map(p => `<path d="M${p[0]} ${p[1] / 2}L${p[2]} ${p[3] / 2}"/>`).join('')}</svg>` +
      CVST.map((c, i) => `<button class="pin lg thick" data-c="${c[0]}" style="left:${CVPIN[i][0]}%;top:${CVPIN[i][1]}%">${i < 4 ? `<em>Catapult</em>${i + 1}` : `<em>${i == 4 ? 'Final' : 'Long'}</em>${i == 4 ? '1.5 km' : '5.6 km'}`}</button>`).join('');
    P.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      audio();
      cfg.cvs = b.dataset.c;
      save();
      document.querySelectorAll('[data-k=cvs]').forEach(q => q.sync());
      cvSetup();
    };
  }
  const n = Math.max(0, CVST.findIndex(c => c[0] == cfg.cvs));
  P.querySelectorAll('button').forEach((b, i) => {
    b.classList.toggle('to', i == n);
    b.setAttribute('aria-pressed', i == n);
    b.setAttribute('aria-label', CVST[i][1] + ': ' + CVST[i][2]);
  });
  P.querySelectorAll('path').forEach((b, i) => b.classList.toggle('on', i == n));
  $('deckI').innerHTML = `<b>${CVST[n][1]}</b> ${CVST[n][2]}`;
}
// the mode cards say which aircraft they fly
function cvCards() {
  const cat = cfg.type == '4',
    n = k => (SEL.type.find(q => q[0] == k) || SEL.type[0])[1],
    j = n(cat ? (cfg.typJ && cfg.typJ != '4' ? cfg.typJ : '2') : cfg.type);
  document.querySelectorAll('.md').forEach(b => {
    const c = b.dataset.m2 == 'carrier';
    b.querySelector('em').textContent = (c != cat ? 'Changes to the ' : 'With the ') + (c ? 'F-14 Tomcat' : j);
  });
}
// camera names: on the carrier three of them stand somewhere else
function viewNames() {
  const cat = document.body.dataset.ac == 'cat';
  document.querySelectorAll('#seg button').forEach(b => (b.textContent = viewN(b.dataset.v)));
  document.querySelectorAll('[data-k=view]').forEach(e =>
    [...e.options].forEach(o => {
      o.textContent = cat ? viewN(o.value) : o.value;
      o.hidden = o.disabled = cat && o.value == 'Cabin';
    })
  );
  if (cat && cfg.view == 'Cabin') setView('Chase');
}
// ---- the rows of the control panel that differ from an airliner
function cvRows(s) {
  const on = (id, k) => document.querySelectorAll('#' + id + ' button').forEach((b, i) => (b.classList.toggle('on', i == k), b.setAttribute('aria-pressed', i == k)));
  on('segT', Math.round(s.tm));
  $('tbar').style.width = clamp((s.en1 + s.en2) * 0.375 + (s.ab1 + s.ab2) * 0.125) * 100 + '%';
  $('tbar').style.background = s.ab1 > 0.05 ? '#ff7a2e' : '';
  on('segK', Math.round(s.hs));
  $('hbar').style.width = clamp(s.hk) * 100 + '%';
  $('hbar').style.background = s.hk >= 1 ? '#34c759' : '';
  $('hSt').textContent = s.wi ? 'Wire ' + s.wi : s.hk >= 1 ? 'Down' : s.hk <= 0 ? 'Up' : s.hs ? 'Lowering…' : 'Raising…';
  $('segK').classList.toggle('lk', s.hk >= 1);
  $('fbar').style.left = clamp(s.fl) * 66.7 + '%';
  $('sbar').style.width = clamp(s.sb) * 100 + '%';
}
// ---- the numbers at the top and in the instrument panel
function cvHud(s) {
  const [bg, nm] = cvBrg(s),
    m = nm * 1852,
    rel = ((bg - cvHdg(s) + 540) % 360) - 180,
    cat = s.cp > 0 && s.cp < 6,
    dist = 1500 - s.d,
    N = (n, l, w, c = '#fff', lc = '') => {
      $('rwn').textContent = n;
      $('rwl').textContent = l;
      $('rwl').style.color = lc;
      $('rwp').style.width = clamp(w) * 100 + '%';
      $('rwp').style.background = c;
    },
    km = x => (x >= 3000 ? (x / 1000).toFixed(1) + ' km' : Math.round(x / 10) * 10 + ' m'),
    ab = !s.down && !s.fin && !s.crashed;
  $('papi').classList.add('off');
  $('navA').style.display = ab ? '' : 'none';
  $('navA').style.transform = `rotate(${rel.toFixed(0)}deg)`;
  $('app').classList.toggle('nav', ab);
  if (cat) {
    const p = Math.round(s.cp),
      go = p == 3 && s.en1 > 0.5;
    N(
      'Catapult ' + Math.round(s.ct),
      ['', 'Taxi on', 'Locking in', go ? 'Full power' : 'Ready', 'Salute', 'Launch'][p],
      p == 5 ? s.cs / 94 : [0, 0.12, 0.35, go ? 0.8 : 0.6, 1][p],
      p == 5 ? '#ff9f43' : p >= 3 ? '#34c759' : '#ffd66b'
    );
  } else if (s.down && !s.crashed) {
    const left = Math.max(0, 1500 + CV.len - s.d);
    if (s.wi) N('Wire ' + Math.round(s.wi), s.v < 0.3 ? 'Stopped' : Math.round(s.v * 1.944) + ' kt', 1 - s.v / 62, '#34c759');
    else N('Deck left', Math.round(left) + ' m', left / CV.len, left < 90 && s.v > 4 ? '#ff8a80' : '#fff', left < 90 && s.v > 4 ? '#ff8a80' : '');
  } else if (s.fin && dist > 0) N('To the ship', km(dist), 1 - dist / 5600);
  else N('To the ship', km(m), 1 - m / 12000, '#ffd66b');
  const ft = Math.max(0, catAlt(s));
  $('spd').textContent = Math.round(Math.max(0, catAir(s)) * 1.944);
  $('alt').textContent = Math.round(ft < 1000 ? ft : ft / 10) * (ft < 1000 ? 1 : 10);
  if (!s.down) $('vsi').style.color = !s.fin ? '' : s.vs < -1200 ? '#ff8a80' : s.vs < -950 ? '#ffd66b' : '#9dffb8';
  // the angle of attack flies the approach, so it stands where the airliners show the pitch
  const pa = !s.down && s.gr > 0.9;
  $('pchL').textContent = pa ? (innerWidth > 1000 ? 'Angle of attack' : 'AoA') : 'Pitch';
  $('pchU').textContent = pa ? 'units' : 'degrees';
  if (pa) $('pch').textContent = catUnits(s).toFixed(1);
  $('pch').style.color = !pa || !s.fin ? '' : Math.abs(s.al) < 0.75 ? '#ffd66b' : s.al < 0 ? '#9dffb8' : '#ff8a80';
  $('mach').textContent = (s.mch || 0).toFixed(2);
  // a sign over the ship while it is far away
  const mk = $('mk'),
    o = cvL(25, 225),
    q = _a.set(o[0], 62, o[1] + s.d).project(cam),
    W = box.clientWidth,
    H = box.clientHeight,
    x = ((q.x + 1) / 2) * W,
    vis = q.z < 1 && x > (q.y > -0.1 && H > 560 ? $('ballH').offsetWidth + 90 : 80) && x < W - (H > 560 ? 70 : $('ballH').offsetWidth + 80) && Math.abs(q.y) < 0.8 && !s.down && m > 2300 && !s.crashed;
  mk.classList.toggle('on', vis);
  if (vis) {
    mk.style.transform = `translate(${x.toFixed(1)}px,${(((1 - q.y) / 2) * H).toFixed(1)}px) translate(-50%,-100%)`;
    $('mkT').textContent = SITES.sea.name;
    $('mkD').textContent = km(m);
  }
  $('brkB').hidden = !(s.down && !cat);
  $('catB').hidden = !(cat && s.cp < 4);
  $('catB').classList.toggle('on', !!g.goL);
  $('catS').textContent = g.goL ? (s.cp < 3 ? 'as soon as ready' : 'full power') : matchMedia('(pointer:coarse)').matches ? (s.cp < 3 ? 'getting ready' : 'tap') : keyName(bind.brk);
  cvAid(s, m, rel);
}
// ---- the round panel: a view of the ship from above while away from it, and the landing light, line and angle of attack on the approach
function cvAid(s, m, rel) {
  const c = $('ballC'),
    r = Math.min(2, devicePixelRatio || 1),
    w = c.clientWidth;
  if (!w) return;
  if (c.width != Math.round(w * r)) c.width = c.height = Math.round(w * r);
  const x = c.getContext('2d'),
    W = c.width,
    f = W / 202,
    aid = s.fin && s.d < 1530 && !s.crashed;
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (aid) cvBallC(x, W, f, s);
  else cvScope(x, W, f, s);
  const b = s.mb,
    tx = s.crashed
      ? ''
      : s.cp > 0 && s.cp < 6
        ? 'Catapult'
        : s.down
          ? 'On deck'
          : aid
            ? s.wo
              ? 'Wave off!'
              : b > 1.12
                ? 'Much too high'
                : b < -1.12
                  ? 'Much too low'
                  : b > 0.4
                    ? 'High'
                    : b < -0.4
                      ? 'Low'
                      : 'On the ball'
            : Math.abs(rel) < 6
              ? 'Ship ahead'
              : Math.abs(rel) > 160
                ? 'Ship behind'
                : `Ship ${Math.abs(Math.round(rel))}° ${rel < 0 ? 'left' : 'right'}`,
    cl = aid && (s.wo || Math.abs(b) > 1.12) ? '#ff8a80' : aid && Math.abs(b) > 0.4 ? '#ffd66b' : '';
  $('ballT').innerHTML = `<b>${String(Math.round(cvHdg(s)) % 360 || 360).padStart(3, '0')}°</b><span${cl ? ` style="color:${cl}"` : ''}>${tx}</span>`;
}
function cvBallC(x, W, f, s) {
  const G = x.createLinearGradient(0, 0, 0, W);
  G.addColorStop(0, '#0b1a2b');
  G.addColorStop(1, '#13283d');
  x.fillStyle = G;
  x.fillRect(0, 0, W, W);
  const cx = W * 0.56,
    cy = 70 * f,
    cell = 21 * f,
    bw = 30 * f,
    dot = (a, b, q, c, gl = 0) => {
      x.fillStyle = c;
      x.shadowColor = c;
      x.shadowBlur = gl * f;
      x.beginPath();
      x.arc(a, b, q, 0, 7);
      x.fill();
      x.shadowBlur = 0;
    };
  // the lens: five cells, the ball stands in one of them or between two
  x.fillStyle = '#04070b';
  x.beginPath();
  x.roundRect(cx - bw / 2 - 5 * f, cy - cell * 2.5 - 5 * f, bw + 10 * f, cell * 5 + 10 * f, 8 * f);
  x.fill();
  for (let i = -2; i < 3; i++) {
    x.fillStyle = i == 2 ? '#2a1112' : '#17202a';
    x.beginPath();
    x.roundRect(cx - bw / 2, cy + i * cell - cell / 2 + 1 * f, bw, cell - 2 * f, 3 * f);
    x.fill();
  }
  const bl = s.wo ? (s.t * 1.6) % 1 < 0.55 : 0,
    b = clamp(s.mb, -1, 1),
    see = Math.abs(s.mb) < 1.12 && (!s.wo || !bl);
  if (see) dot(cx, cy - b * cell * 2, 11 * f, b < -0.68 ? '#ff3b30' : '#ffb21e', 12);
  // green lights: the ball belongs between them. Red ones flash for a wave-off
  for (const e of [-1, 1]) {
    for (let i = 0; i < 4; i++) dot(cx + e * (bw / 2 + (16 + i * 11) * f), cy, 4 * f, s.wo ? '#123524' : '#3dff9a', s.wo ? 0 : 7);
    for (let i = 0; i < 3; i++) dot(cx + e * (bw / 2 + 18 * f), cy - (24 + i * 13) * f, 4.4 * f, bl ? '#ff3b30' : '#331416', bl ? 9 : 0);
  }
  // angle of attack: slow, right, fast
  const q = s.al,
    on = s.gr >= 1,
    ax = 21 * f,
    chev = (y, e, k, c) => {
      x.strokeStyle = on && k ? c : '#ffffff24';
      x.lineWidth = 4.6 * f;
      x.lineCap = x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(ax - 9 * f, y - e * 5 * f);
      x.lineTo(ax, y + e * 5 * f);
      x.lineTo(ax + 9 * f, y - e * 5 * f);
      x.stroke();
    };
  chev(cy - 27 * f, 1, q < -0.35, '#4dff88');
  x.strokeStyle = on && Math.abs(q) < 0.75 ? '#ffc233' : '#ffffff24';
  x.lineWidth = 4.6 * f;
  x.beginPath();
  x.arc(ax, cy, 8 * f, 0, 7);
  x.stroke();
  chev(cy + 27 * f, -1, q > 0.35, '#ff5a4d');
  // the line: the deck seen from behind, and where the jet is beside it
  const ly = 178 * f,
    D = Math.max(0, 1500 - s.d),
    o = clamp(s.x / (18 + D * 0.03), -1.25, 1.25),
    lx = W / 2;
  x.fillStyle = '#242a30';
  x.beginPath();
  x.moveTo(lx - 62 * f, ly + 12 * f);
  x.lineTo(lx + 62 * f, ly + 12 * f);
  x.lineTo(lx + 33 * f, ly - 26 * f);
  x.lineTo(lx - 33 * f, ly - 26 * f);
  x.fill();
  x.strokeStyle = '#ffffffb0';
  x.lineWidth = 2 * f;
  for (const e of [-1, 1]) {
    x.beginPath();
    x.moveTo(lx + e * 55 * f, ly + 12 * f);
    x.lineTo(lx + e * 29 * f, ly - 26 * f);
    x.stroke();
  }
  x.strokeStyle = '#ffd66b';
  x.setLineDash([7 * f, 5 * f]);
  x.beginPath();
  x.moveTo(lx, ly + 12 * f);
  x.lineTo(lx, ly - 26 * f);
  x.stroke();
  x.setLineDash([]);
  const c = Math.abs(o) < 0.16 ? '#4dff88' : Math.abs(o) < 0.5 ? '#ffc233' : '#ff5a4d',
    px = lx + o * 62 * f;
  x.fillStyle = c;
  x.strokeStyle = '#00102ac0';
  x.lineWidth = 2 * f;
  x.beginPath();
  x.moveTo(px, ly - 11 * f);
  x.lineTo(px + 9 * f, ly + 7 * f);
  x.lineTo(px, ly + 2 * f);
  x.lineTo(px - 9 * f, ly + 7 * f);
  x.closePath();
  x.stroke();
  x.fill();
}
function cvScope(x, W, f, s) {
  x.fillStyle = '#0f3048';
  x.fillRect(0, 0, W, W);
  const m = Math.hypot(s.x, 1500 - s.d),
    near = s.down && !s.crashed,
    R = near ? 330 : m < 2600 ? 3000 : m < 8500 ? 10000 : m < 26000 ? 30000 : 90000,
    k = (W / 2 - 6 * f) / R,
    c = Math.cos(s.yaw),
    n = Math.sin(s.yaw),
    P = (a, b) => {
      const dx = a - s.x,
        dz = b + s.d;
      return [W / 2 + (dx * c - dz * n) * k, W / 2 + (dx * n + dz * c) * k];
    },
    line = (l, w, st) => {
      x.strokeStyle = st;
      x.lineWidth = w * f;
      x.beginPath();
      l.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...P(...p)));
      x.stroke();
    };
  x.strokeStyle = '#ffffff26';
  x.lineWidth = f;
  if (!near) for (const q of [1 / 3, 2 / 3, 1]) {
    x.beginPath();
    x.arc(W / 2, W / 2, R * q * k, 0, 7);
    x.stroke();
  }
  x.fillStyle = '#ffffff8c';
  x.font = `600 ${10 * f}px system-ui,sans-serif`;
  x.textAlign = 'center';
  if (!near) x.fillText(R / 3000 + ' km', W / 2, W / 2 - (R / 3) * k + 11 * f);
  // the way in, and the wake
  const cone = [[0, -1500], [-420, 4500], [0, 4500], [420, 4500]].map(p => P(...p));
  x.fillStyle = '#8fdcff3d';
  x.beginPath();
  x.moveTo(...cone[0]);
  cone.slice(1).forEach(p => x.lineTo(...p));
  x.fill();
  line([[0, -1500], [0, 4500]], 1.2, '#8fdcffb8');
  const wk = [cvL(0, 333), cvL(0, 3200)],
    a = P(...wk[0]),
    b = P(...wk[1]),
    g_ = x.createLinearGradient(...a, ...b);
  g_.addColorStop(0, '#dff6ff99');
  g_.addColorStop(1, '#dff6ff00');
  x.strokeStyle = g_;
  x.lineWidth = Math.max(3 * f, 42 * k);
  x.beginPath();
  x.moveTo(...a);
  x.lineTo(...b);
  x.stroke();
  // the ship, never smaller than a finger nail
  const M_ = P(...cvL(0, 167)),
    z = Math.max(1, (24 * f) / (333 * k));
  x.fillStyle = '#e8edf0';
  x.strokeStyle = '#00102ac0';
  x.lineWidth = 1.4 * f;
  x.beginPath();
  [...CV.star, ...[...CV.port].reverse()].forEach(([q, w], i) => {
    const p = P(...cvL(w, q));
    x[i ? 'lineTo' : 'moveTo'](M_[0] + (p[0] - M_[0]) * z, M_[1] + (p[1] - M_[1]) * z);
  });
  x.closePath();
  x.stroke();
  x.fill();
  if (near) {
    // on deck: the angled deck, the wires and the four catapults
    line([[-9.5, -1500], [-9.5, -1500 - CV.len]], 1, '#5b6b78');
    line([[9.5, -1500], [9.5, -1500 - CV.len]], 1, '#5b6b78');
    CV.wires.forEach((w, i) => line([[-CV.wb, -1500 - w], [CV.wb, -1500 - w]], i + 1 == s.wi ? 2.4 : 1.2, i + 1 == s.wi ? '#1fae54' : '#7a4a10'));
    CV.cats.forEach((c, i) => line([cvL(...c[0]), cvL(...c[1])], i + 1 == Math.round(s.ct) ? 2.8 : 1.4, i + 1 == Math.round(s.ct) ? '#e07a10' : '#5b6b78'));
  }
  // the jet, with its wings where they are now
  const sw = ((s.sw || 20) * Math.PI) / 180,
    wx = 13 * Math.cos(sw),
    wy = 13 * Math.sin(sw) - 1;
  x.save();
  x.translate(W / 2, W / 2);
  x.scale(f, f);
  x.fillStyle = '#ffd66b';
  x.strokeStyle = '#00102ae0';
  x.lineWidth = 1.6;
  x.beginPath();
  const L = [[0, -14], [1.6, -8], [2.4, -3], [wx, wy], [wx - 0.4, wy + 2.4], [2.8, 4.4], [2.6, 7.4], [7, 10.6], [7, 12.4], [2.4, 11.4], [0, 10.6]];
  L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
  [...L].reverse().forEach(p => x.lineTo(-p[0], p[1]));
  x.closePath();
  x.stroke();
  x.fill();
  x.restore();
  // ship outside the circle: an arrow on the rim
  if (Math.hypot(M_[0] - W / 2, M_[1] - W / 2) > W / 2 - 8 * f) {
    x.save();
    x.translate(W / 2, W / 2);
    x.rotate(Math.atan2(M_[1] - W / 2, M_[0] - W / 2));
    x.translate(W / 2 - 13 * f, 0);
    x.fillStyle = '#ffd66b';
    x.beginPath();
    x.moveTo(9 * f, 0);
    x.lineTo(-6 * f, -7 * f);
    x.lineTo(-3 * f, 0);
    x.lineTo(-6 * f, 7 * f);
    x.fill();
    x.restore();
  }
}
