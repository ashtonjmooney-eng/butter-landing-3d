// ---------- Airbus and Boeing flight decks ----------
const lookS = { yaw: 0, p: 0 },
  SEAT = { c: { x: -0.53, y: 0.155, z: 0.07, p: -0.26, f: 10 }, m: { x: 0, y: 0.27, z: 1.0, p: -0.115, f: 15 } },
  seatOf = () => plane && plane.S.cat ? TSEAT : (cfg.view == 'Cabin' ? (isC() ? CABS : cabEye(plane.S)) : (isC() ? CSEAT : SEAT)[cfg.seat == 'c' ? 'c' : 'm']);
const dCam = new T.PerspectiveCamera(60, 1, 0.05, 12);
dCam.rotation.order = 'YXZ';
let decks = {};
// a flight deck holds over a quarter of a gigabyte of panel pictures, so only the one of the aircraft in use stays
function dropDecks(keep) {
  for (const k in decks)
    if (k != keep) {
      decks[k].traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.isLight && o.shadow) o.shadow.dispose();
        for (const m of [].concat(o.material || [])) for (const i in m) if (m[i] && m[i].isTexture && m[i].userData.deck) m[i].dispose();
      });
      if (deckSc === decks[k]) deckSc = null;
      delete decks[k];
    }
}
// charts for the clips and tables
let chartT_;
const chartT = () =>
  chartT_ ||
  (chartT_ = tex(700, 1000, x => {
    x.fillStyle = '#f3f3ee';
    x.fillRect(0, 0, 700, 1000);
    x.fillStyle = '#134f7c';
    x.fillRect(0, 0, 700, 70);
    x.fillStyle = '#fff';
    sans(x, 30, 700);
    x.fillText('ILS or LOC Rwy 27', 20, 46);
    x.strokeStyle = '#23303a';
    x.lineWidth = 2;
    for (const y of [90, 150, 210]) {
      x.strokeRect(14, y, 672, 58);
    }
    x.fillStyle = '#23303a';
    sans(x, 22, 600);
    [
      'LOC 110.30     Final 270°     GS D4.0 1290 (1270)',
      'ATIS 126.25     APP 119.10     TWR 118.70     GND 121.90',
      'MISSED: climb STRAIGHT AHEAD to 3000, then RIGHT to BTR'
    ].forEach((t, i) => x.fillText(t, 24, 126 + i * 60));
    x.fillStyle = '#d9e9f2';
    x.fillRect(14, 280, 672, 430);
    x.fillStyle = '#c9dcae';
    x.beginPath();
    x.moveTo(14, 520);
    x.bezierCurveTo(200, 420, 360, 600, 686, 470);
    x.lineTo(686, 710);
    x.lineTo(14, 710);
    x.fill();
    x.strokeStyle = '#111';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(640, 500);
    x.lineTo(180, 500);
    x.stroke();
    x.lineWidth = 3;
    x.beginPath();
    x.arc(350, 500, 170, 0, 7);
    x.stroke();
    sans(x, 20, 700);
    x.fillStyle = '#111';
    for (const [t, X, Y] of [
      ['D8.0', 560, 480],
      ['D4.0', 420, 480],
      ['BTR 110.3', 240, 470],
      ['2500', 560, 530],
      ['MSA 3400', 60, 320],
      ['1240', 200, 640],
      ['885', 480, 650]
    ])
      x.fillText(t, X, Y);
    x.strokeRect(14, 724, 672, 150);
    x.beginPath();
    x.moveTo(660, 750);
    x.lineTo(420, 770);
    x.lineTo(130, 850);
    x.stroke();
    for (let i = 0; i < 5; i++) {
      x.strokeRect(14, 884 + i * 22, 672, 22);
      x.fillText(['Cat    A       B       C       D', 'ILS   200    RVR 550 m', 'LOC   410    RVR 1200 m', 'Circle 620  2400 m', ''][i], 30, 901 + i * 22);
    }
  }));
function mcdu(A, X, Y, b7) {
  A.sec(X, Y, 146, 232);
  A.rr(X + 16, Y + 12, 114, 88, '#07090a', 3, '#404040');
  const g = A.scr(X + 73, Y + 56, 98, 78, DU.cd[1], { bz: 7, m: kM.kn });
  for (const sd of [0, 1])
    for (let i = 0; i < 6; i++) {
      const a = X + (sd ? 137 : 9),
        q = Y + 26 + i * 12.4;
      A.rr(a - 5, q - 3.4, 10, 6.8, '#2b3136', 0.8);
      A.t('–', a, q, 5, '#f2f4f5');
      A.key(a, q, 10, 6.4, 3);
    }
  const K = (t, a, q, w, h, z = 3.1) => {
    A.rr(a - w / 2, q - h / 2, w, h, '#262b30', 0.9);
    A.t(t, a, q + 0.2, z, '#f2f5f7', 'center', 700);
    A.key(a, q, w, h, 3);
  };
  ['DIR', 'PROG', 'PERF', 'INIT', 'DATA', '', 'F-PLN', 'RAD', 'FUEL', 'SEC', 'ATC', 'MENU'].forEach(
    (t, i) => t && K(t, X + 22 + (i % 6) * 17, Y + 116 + ((i / 6) | 0) * 11.5, 15, 9.2, 3.2)
  );
  for (let i = 0; i < 4; i++) K(['AIR', '←', '↑', '→'][i], X + 16 + (i % 2) * 15, Y + 144 + ((i / 2) | 0) * 13, 12.5, 10, 3.4);
  for (let i = 0; i < 12; i++) K('123456789.0±'[i], X + 16 + (i % 3) * 14.5, Y + 175 + ((i / 3) | 0) * 13.5, 11, 10.5, 5);
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ/_ '
    .split('')
    .forEach(
      (t, i) =>
        i < 30 && K(t == '_' ? 'SP' : t == ' ' ? 'CLR' : t, X + 66 + (i % 5) * 15, Y + 146 + ((i / 5) | 0) * 13.6, 11.8, 10.8, t == '_' || t == ' ' ? 3.6 : 5)
    );
  return g;
}
const N7 = {
  'WIPER / RAIN RPLNT': 'WIPER',
  'CARGO HEAT / VENT': 'CARGO TEMP',
  'EMER ELEC PWR': 'STANDBY POWER',
  'GPWS': 'GND PROX',
  'RCDR / OXYGEN': 'VOICE RCDR / OXY',
  'ENG MAN START / N1': 'EEC MODE / START',
  'FLT CTL 2': 'PRIMARY FLT COMPUTERS',
  'FUEL X FEED / TEST': 'FUEL JETTISON',
  'INT LT / SIGNS': 'PANEL LT / SIGNS',
  'CALLS': 'CARGO FIRE',
  'PACK 1': 'L PACK',
  'PACK 2': 'R PACK',
  'ENG 1 BLEED': 'L ENG BLEED',
  'ENG 2 BLEED': 'R ENG BLEED',
  'ELAC 2': 'PFC DISC',
  'SEC 2': 'THRUST ASYM',
  'SEC 3': 'L HYD VLV',
  'FAC 2': 'R HYD VLV',
  'BAT 1': 'BATTERY',
  'BAT 2': 'IFE SEATS',
  'AC ESS': 'CABIN UTIL',
  'GALY': 'L BUS TIE',
  'IDG 1': 'L DRIVE',
  'GEN 1': 'L GEN CTRL',
  'GEN 2': 'R GEN CTRL',
  'IDG 2': 'R DRIVE',
  'BUS TIE': 'R BUS TIE',
  'COMMERC': 'BACKUP GEN',
  'L TK PUMP 1': 'L FWD PUMP',
  'L TK PUMP 2': 'L AFT PUMP',
  'CTR PUMP 1': 'L CENTER',
  'CTR PUMP 2': 'R CENTER',
  'R TK PUMP 1': 'R FWD PUMP',
  'R TK PUMP 2': 'R AFT PUMP',
  'ENG 1 PUMP': 'L ENG PUMP',
  'RAT': 'RAM AIR TURB',
  'BLUE ELEC': 'C1 ELEC',
  'PTU': 'C2 ELEC',
  'ENG 2 PUMP': 'R ENG PUMP',
  'YELLOW ELEC': 'AIR DEMAND',
  'ELAC 1': 'FLT CTRL',
  'MASTER SW': 'APU SELECT',
  'ENG 1': 'L ENG',
  'ENG 2': 'R ENG',
  'N1 MODE 1': 'L EEC',
  'N1 MODE 2': 'R EEC',
  'DITCHING': 'OUTFLOW VLV'
};
function jetDeck(b7, name) {
  const key = name + qual;
  if (decks[key]) return decks[key];
  const E4 = name == 'A380' || name == 'B747', // four engines: four thrust levers, four masters, four fire handles
    EN = E4 ? [1, 2, 3, 4] : [1, 2];
  const [S, d] = deckScene(),
    U0 = S.userData;
  const C = b7
    ? { pan: 0x6f6352, lin: 0xa3988a, lin2: 0x7d7365, ov: 0x6a5f4f, sh: 0x26231f, s1: 0x4a4540, s2: 0x8a7f70, wool: 0x9b9184, flr: 0x4a4239 }
    : { pan: 0x4e6272, lin: 0x93a5b1, lin2: 0x6d8190, ov: 0x4b5e6d, sh: 0x1c242b, s1: 0x33445c, s2: 0x8496a3, wool: 0x8d99a6, flr: 0x3a444d };
  const lin = PL(C.lin, 0.62),
    lin2 = PL(C.lin2, 0.6),
    pan = PL(C.pan, 0.56),
    shd = PL(C.sh, 0.95, 'h'),
    flr = PL(C.flr, 0.95, 'w');
  // glazing plan, starboard: sill and top edge. The panes are the real size, about half a metre tall
  // Two wide windscreens share one slim post in the middle. The next post is out at the corner, the last one beside the pilot's shoulder.
  const lo = b7
      ? [
          [0, -0.165, -1.27],
          [1.06, -0.13, -0.7],
          [1.15, -0.09, -0.06],
          [1.17, -0.07, 0.44],
          [1.17, -0.07, 1.5]
        ]
      : [
          [0, -0.165, -1.28],
          [1.03, -0.13, -0.72],
          [1.11, -0.085, -0.12],
          [1.14, -0.07, 0.34],
          [1.15, -0.07, 1.5]
        ],
    hi = b7
      ? [
          [0, 0.38, -0.87],
          [0.92, 0.415, -0.44],
          [0.98, 0.42, -0.02],
          [1.0, 0.42, 0.36],
          [1.01, 0.42, 1.5]
        ]
      : [
          [0, 0.345, -0.9],
          [0.88, 0.385, -0.48],
          [0.94, 0.39, -0.08],
          [0.96, 0.39, 0.28],
          [0.98, 0.39, 1.5]
        ],
    ov = [
      [0, 0.47, -0.7],
      [0.35, 0.5, -0.66],
      [0.37, 0.6, -0.18],
      [0.39, 0.7, 0.36],
      [0.39, 0.72, 1.5]
    ];
  for (const s of [-1, 1]) {
    const f = q => [q[0] * s, q[1], q[2]],
      W = (i, mx, a, b) =>
        s > 0
          ? dkWin(d, f(lo[i]), f(lo[i + 1]), f(hi[i + 1]), f(hi[i]), mx, a, b, lin2, lin)
          : dkWin(d, f(lo[i + 1]), f(lo[i]), f(hi[i]), f(hi[i + 1]), [mx[1], mx[0]], a, b, lin2, lin);
    W(0, [0.024, 0.026], 0.045, 0.03);
    W(1, [0.026, 0.028], 0.045, 0.03);
    W(2, [0.028, 0.06], 0.05, 0.035);
    dkPatch(d, f(lo[3]), f(lo[4]), f(hi[4]), f(hi[3]), 0, lin, 2);
    dkLining(d, s, { lo, hi, ov }, lin, lin2, [1.14, -1.3, -1.3]);
    dkFittings(d, U0, s, {
      C, lin, lin2, b7,
      vents: [[0.56, 0.485, -0.42], [0.6, 0.55, 0.1]],
      lamp: [0.72, 0.5, 0.12],
      grab: [[0.86, 0.405, -0.4], [0.91, 0.412, -0.12]],
      head: [1.02, -0.02, 0.52],
      pad: b7 ? null : [1.02, -0.24, -0.36],
      cup: s < 0 ? [0.92, -0.462, 0.42] : null
    });
    // sun visor: smoked glass in a thin frame, folded up on its rail
    rod(d, [s * 0.1, hi[0][1] + 0.022, -0.835], [s * 0.8, hi[1][1] + 0.018, -0.505], 0.005, kM.al, 10);
    {
      const v = new T.Group();
      v.position.set(s * 0.47, hi[0][1] + 0.03, -0.655);
      v.rotation.set(-1.32, s * -0.44, 0, 'YXZ');
      d.add(v);
      const m = RS(v, 0.34, 0.12, 0.004, M(0x26352b, { transparent: true, opacity: 0.55, roughness: 0.12 }), 0, 0, 0, 0, 0, 0, 0.02, 0.001);
      m.castShadow = false;
      BX(v, 0.34, 0.008, 0.008, kM.blk, 0, 0.06, 0);
      for (const q of [-0.1, 0.1]) RS(v, 0.022, 0.03, 0.02, kM.blk, q, 0.062, 0.008, 0, 0, 0, 0.006, 0.002);
    }
    // side console with its ledge, document stowage and mask box
    RS(d, 0.34, 1.32, 0.05, lin2, s * 1.0, -0.5, 0.0, -Math.PI / 2, 0, 0, 0.03);
    BX(d, 0.32, 0.8, 1.3, lin2, s * 1.01, -0.95, 0.0);
    RS(d, 0.17, 0.26, 0.05, PL(C.s2, 0.5), s * 1.02, -0.47, 0.3, -Math.PI / 2, 0, 0, 0.02);
    RS(d, 0.03, 0.05, 0.008, kM.red, s * 1.02, -0.466, 0.24, -Math.PI / 2, 0, 0, 0.006);
    for (let i = 0; i < 8; i++) BX(d, 0.13, 0.004, 0.007, kM.blk, s * 1.02, -0.499, -0.56 + i * 0.016);
    
    // side wall: stowage doors, breaker panel, oxygen box and trim lines
    for (const z of [0.95, 1.22]) BX(d, 0.004, 0.5, 0.005, kM.rub, s * 1.062, 0.16, z, 0, 0, s * 0.385);
    BX(d, 0.004, 0.006, 1.2, kM.rub, s * 1.135, -0.08, 0.9);
    {
      const B = Pnl(d, 360, 330, [s * (b7 ? 1.075 : 1.045), 0.15, b7 ? 0.7 : 0.66], [0, (-s * Math.PI) / 2, 0], C.lin2, { ppm: 2, bare: 1 });
      B.G.rotation.order = 'ZYX';
      B.G.rotation.z = s * 0.385;
      B.sec(0, 0, 360, 330, '121VU   COCKPIT EQUIPMENT');
      for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) B.knob(30 + i * 37, 40 + j * 34, 5, 0, 'round', kM.kn);
      B.rr(24, 222, 140, 86, '#1b1f22', 4, '#505050');
      B.t('OXYGEN MASK', 94, 250, 12, '#f2f5f7', 'center', 800);
      B.t('PRESS TO RESET', 94, 276, 8);
      B.rr(190, 222, 146, 86, '#7a1711', 4, '#b0b0b0');
      B.t('LIFE VEST', 263, 266, 16, '#fff', 'center', 800);
      B.done();
      U0.pn.push(B.m);
    }
    // window crank
    add(d, Cyl(0.022, 0.022, 0.02, 18), kM.grey, s * 1.085, -0.17, -0.16, 0, 0, Math.PI / 2);
    rod(d, [s * 1.07, -0.17, -0.16], [s * 1.065, -0.17, -0.07], 0.007, kM.blk);
    pilotSeat(d, s, s * 0.53, C.s1, C.s2, C.wool);
    // folding table with chart, foot rests and pedals
    const tb = new T.Group();
    tb.position.set(s * 0.53, -0.735, -0.6);
    tb.rotation.x = 0.18;
    d.add(tb);
    if (!b7) {
      RS(tb, 0.44, 0.25, 0.018, PL(C.s2, 0.5), 0, 0, 0.0, -Math.PI / 2, 0, 0, 0.02);
      const o = add(tb, new T.PlaneGeometry(0.15, 0.21), new T.MeshStandardMaterial({ map: chartT(), roughness: 0.8 }), 0.02, 0.0015, 0, -Math.PI / 2);
      BX(tb, 0.06, 0.008, 0.012, kM.al, 0.02, 0.004, -0.105);
    }
    for (const e of [-0.11, 0.11]) {
      RS(d, 0.1, 0.16, 0.02, kM.al, s * 0.53 + e, -1.12, -0.86, -0.45, 0, 0, 0.02);
      for (let i = 0; i < 5; i++) BX(d, 0.085, 0.006, 0.006, kM.rub, s * 0.53 + e, -1.165 + i * 0.025, -0.845 - i * 0.012, -0.45);
      rod(d, [s * 0.53 + e, -1.18, -0.88], [s * 0.53 + e, -1.3, -1.0], 0.012, kM.grey);
    }
  }
  rod(d, [lo[0][0], lo[0][1], lo[0][2] + 0.004], [0, hi[0][1], hi[0][2] + 0.004], 0.02, lin, 16);
  BX(d, 2.4, 0.03, 3, flr, 0, -1.3, 0.2);
  BX(d, 2.2, 0.6, 0.03, kM.blk, 0, -1.05, -1.24);
  BX(d, 2.4, 2.2, 0.03, lin2, 0, -0.3, 1.52);
  BX(d, 0.86, 0.08, 0.02, lin2, 0, 0.5, -0.685); // closes the front edge of the overhead panel
  dkBack(d, U0, 1.5, C, lin, lin2, 0.66);
  BX(d, 1.1, 0.03, 1.5, lin2, 0, 0.765, 0.85);
  // standby compass on the centre post
  RS(d, 0.06, 0.05, 0.045, kM.blk, 0, hi[0][1] + 0.02, -0.845);
  {
    const [x, t] = cvT(256, 128);
    t.userData.deck = 1;
    S.userData.cmp = [x, t];
    const o = add(d, new T.PlaneGeometry(0.048, 0.025), new T.MeshStandardMaterial({ map: t, roughness: 0.4 }), 0, hi[0][1] + 0.02, -0.8445);
  }
  // glareshield: a padded hood with stitched edge
  {
    const s = new T.Shape();
    s.moveTo(-1.0, 0.5);
    s.bezierCurveTo(-1.02, 0.6, -1.01, 0.67, -0.94, 0.72);
    s.lineTo(-0.04, 1.215);
    s.quadraticCurveTo(0, 1.235, 0.04, 1.215);
    s.lineTo(0.94, 0.72);
    s.bezierCurveTo(1.01, 0.67, 1.02, 0.6, 1.0, 0.5);
    s.quadraticCurveTo(0.9, 0.535, 0.8, 0.575);
    s.lineTo(0.36, 0.625);
    s.lineTo(-0.36, 0.625);
    s.lineTo(-0.8, 0.575);
    s.quadraticCurveTo(-0.9, 0.535, -1.0, 0.5);
    const g = new T.ExtrudeGeometry(s, { depth: 0.028, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 16 });
    g.rotateX(-Math.PI / 2);
    add(d, g, shd, 0, -0.185, 0);
    // stitched seams and the windscreen blower slots
    const st = PL(b7 ? 0x4a443c : 0x434b53, 0.9);
    for (const e of [-1, 1]) {
      rod(d, [0, -0.144, -0.66], [e * 0.36, -0.144, -0.66], 0.0014, st);
      rod(d, [e * 0.36, -0.144, -0.66], [e * 0.8, -0.144, -0.61], 0.0014, st);
      for (let i = 0; i < 15; i++) BX(d, 0.03, 0.004, 0.012, kM.rub, e * (0.07 + i * 0.05), -0.1435, -1.15 + i * 0.0275, 0, e * -0.5, 0);
    }
  }
  // ---- autopilot panel and the panels beside it
  const digs = [];
  {
    const W = b7 ? 560 : 500,
      A = Pnl(d, W, 82, [0, -0.222, -0.612], [-0.1, 0, 0], C.pan, { ppm: 6 });
    A.sec(0, 0, W, 82);
    const cs = b7 ? [70, 175, 280, 385, 488] : [95, 190, 310, 405],
      nm = b7 ? ['IAS MACH', 'HDG TRK', 'VERT SPD', 'ALTITUDE', 'AP'] : ['SPD', 'HDG', 'ALT', 'V/S'],
      wd = A.W;
    const [xx, tt] = cvT(1024, 128);
    tt.userData.deck = 1;
    S.userData.fcu = [xx, tt, b7];
    const strip = new T.MeshBasicMaterial({ map: tt });
    cs.slice(0, 4).forEach((X, i) => {
      A.rr(X - 31, 11, 62, 20, '#050608', 2, '#303030');
      const [a, q] = A.L(X, 21),
        g = new T.PlaneGeometry(0.056, 0.016),
        u = g.attributes.uv;
      for (let k = 0; k < 4; k++) u.setX(k, (i + u.getX(k)) / 4);
      const o = add(A.G, g, strip, a, q, 0.0012);
      o.castShadow = o.receiveShadow = false;
      o.userData.keep = 1;
      A.t(nm[i], X, 8, 3.4);
      A.knob(X, 56, i == 2 ? 9.5 : 8.5, 0, 'round', kM.kg);
    });
    if (b7)
      [
        [30, 56, 'A/T'],
        [118, 40, 'LNAV'],
        [118, 60, 'VNAV'],
        [228, 50, 'HOLD'],
        [332, 50, 'V/S'],
        [436, 40, 'HOLD'],
        [436, 60, 'LOC'],
        [488, 24, 'A/P'],
        [524, 24, 'APP'],
        [488, 52, 'F/D']
      ].forEach(([a, q, t], i) => A.kor(a, q, t, '', i % 3 ? 'g' : '', 11, ''));
    else
      [
        [142, 56, 'LOC'],
        [222, 56, 'AP1'],
        [250, 56, 'AP2'],
        [250, 30, 'A/THR'],
        [358, 56, 'EXPED'],
        [358, 28, 'APPR']
      ].forEach(([a, q, t], i) => {
        A.kor(a, q, t, '▬▬▬', i == 1 || i == 2 || i == 3 || i == 5 ? 'g' : '', 12, ' ');
      });
    A.done();
    U0.pn.push(A.m);
    for (const s of [-1, 1]) {
      const E = Pnl(d, 250, 78, [s * (W / 2e3 + 0.142), -0.224, -0.596], [-0.1, -s * 0.16, 0], C.pan, { ppm: 6 });
      E.sec(0, 0, 250, 78);
      const m = X => (s < 0 ? X : 250 - X);
      E.knob(m(205), 34, 8, 0, 'round');
      E.knob(m(205), 58, 5, 0, 'round');
      E.t('BARO', m(205), 16, 3.4);
      E.rr(m(205) - 14, 66, 28, 8, '#050608', 1);
      E.t('1013', m(205), 70.4, 6, '#ffb340');
      E.knob(m(158), 52, 8, 0.5);
      E.knob(m(116), 52, 8, -0.4);
      ['ROSE LS', 'VOR', 'NAV', 'ARC'].forEach((t, i) => E.t(t, m(158) - 13 + i * 8.6, 37 + (i % 3 ? 0 : 3), 2.5));
      ['10', '20', '40', '80'].forEach((t, i) => E.t(t, m(116) - 11 + i * 7.4, 37 + (i % 3 ? 0 : 3), 3));
      ['CSTR', 'WPT', 'VOR.D', 'NDB', 'ARPT'].forEach((t, i) => E.kor(m(178 - i * 16), 18, t, '▬▬', i == 4 ? 'g' : '', 9.5, ' '));
      E.kor(m(74), 52, 'FD', '▬▬▬', 'g', 12, ' ');
      E.kor(m(54), 52, 'LS', '▬▬▬', 'g', 12, ' ');
      E.rr(m(26) - 15, 8, 30, 28, '#0c0e10', 2);
      E.rr(m(26) - 13, 10, 26, 24, '#7a120c', 1.5);
      E.t('MASTER', m(26), 18, 4.4, '#ffd9d2', 'center', 800, 0.12);
      E.t('WARN', m(26), 26, 4.4, '#ffd9d2', 'center', 800, 0.12);
      E.key(m(26), 22, 26, 24, 5);
      E.rr(m(26) - 15, 41, 30, 28, '#0c0e10', 2);
      E.rr(m(26) - 13, 43, 26, 24, '#7d4d05', 1.5);
      E.t('MASTER', m(26), 51, 4.4, '#ffe9bd', 'center', 800, 0.12);
      E.t('CAUT', m(26), 59, 4.4, '#ffe9bd', 'center', 800, 0.12);
      E.key(m(26), 55, 26, 24, 5);
      E.done();
      U0.pn.push(E.m);
    }
  }
  // ---- main panel
  {
    const W = 1700,
      H = b7 ? 440 : 450,
      A = Pnl(d, W, H, [0, -0.565, -0.725], [-0.2, 0, 0], C.pan, { ppm: 2.4 });
    const q = A.x.createLinearGradient(0, 0, 0, 120);
    A.sec(4, 6, W / 2 - 150, H - 12);
    A.sec(W / 2 - 142, 6, 284, H - 12);
    A.sec(W / 2 + 146, 6, W / 2 - 150, H - 12);
    const sz = b7 ? 186 : 162,
      bz = b7 ? 10 : 12,
      X1 = b7 ? [232, 448] : [232, 432],
      yy = b7 ? 128 : 122,
      o = { bz, keys: 0, m: PL(b7 ? 0x3b352d : 0x3a4751, 0.45) };
    for (const s of [-1, 1]) {
      const m = X => (s < 0 ? X : W - X);
      A.scr(m(X1[0]), yy, sz, sz, DU.pfd[1], o);
      A.scr(m(X1[1]), yy, sz, sz, DU.nd[1], o);
      A.sec(m(70) - 44, 40, 88, 150, 'LIGHTING');
      for (let i = 0; i < 4; i++) {
        A.knob(m(70) + (i % 2 ? 18 : -18), 76 + ((i / 2) | 0) * 58, 6.5, 0.6 - i * 0.5);
        A.t(['PFD', 'ND', 'PNL', 'FLOOD'][i], m(70) + (i % 2 ? 18 : -18), 62 + ((i / 2) | 0) * 58, 3);
      }
      A.sec(m(332) - 190, 232, 380, 60);
      ['PFD/ND', 'XFR', 'GPWS G/S', 'TERR ON ND', 'CONSOLE', 'FLOOR'].forEach((t, i) =>
        i < 4
          ? A.kor(m(332) - 150 + i * 56, 266, t, i == 3 ? 'ON' : '', i == 3 ? 'g' : '', 13, i == 2 ? 'GPWS' : ' ')
          : A.knob(m(332) + 76 + (i - 4) * 56, 266, 7, 0.3) || 0
      );
      A.t('CONSOLE LT', m(332) + 76, 250, 3);
      A.t('FLOOR LT', m(332) + 132, 250, 3);
      // loudspeaker grille
      A.sec(m(332) - 190, 300, 380, 130);
      for (let i = 0; i < 44; i++)
        for (let j = 0; j < 13; j++)
          if ((i - 21.5) ** 2 / 440 + (j - 6) ** 2 / 42 < 1) {
            const a = m(332) - 120 + i * 5.6,
              z = 316 + j * 8;
            A.x.fillStyle = '#0a0c0e';
            A.x.beginPath();
            A.x.arc(a, z, 1.7, 0, 7);
            A.x.fill();
            A.b.fillStyle = '#202020';
            A.b.beginPath();
            A.b.arc(a, z, 1.7, 0, 7);
            A.b.fill();
          }
    }
    if (b7) {
      A.scr(850, yy, sz, sz, DU.ew[1], o);
    } else {
      A.scr(850, 104, sz, sz, DU.ew[1], o);
      A.scr(850, 302, sz, sz, DU.sd[1], o);
    }
    // standby instruments
    const sx = b7 ? 628 : 602;
    A.sec(sx - 46, 36, 92, b7 ? 210 : 300, 'STANDBY');
    A.scr(sx, 100, 74, 74, DU.pfd[1], { bz: 7, m: kM.kn });
    {
      const g = A.G.children[A.G.children.length - 1].children.find(o => o.material && o.material.map === DU.pfd[1]),
        u = g.geometry.attributes.uv;
      for (let i = 0; i < 4; i++) u.setXY(i, lerp(0.05, 0.86, u.getX(i)), lerp(0.13, 0.8, u.getY(i)));
    }
    A.sec(sx - 40, 150, 80, b7 ? 88 : 80, 'CLOCK');
    A.rr(sx - 30, 164, 60, 22, '#050608', 2);
    A.t('00:42', sx, 175.5, 13, '#ffb340');
    A.t('UTC  ' + (b7 ? '08' : '16') + ':42:10', sx, 200, 6, '#ffb340');
    for (let i = 0; i < 3; i++) {
      A.rr(sx - 26 + i * 21, 212, 11, 8, '#23282c', 1);
      A.key(sx - 20.5 + i * 21, 216, 11, 8, 3);
    }
    if (!b7) {
      A.sec(sx - 40, 240, 80, 84, 'DDRMI');
      A.x.fillStyle = '#07090b';
      A.x.beginPath();
      A.x.arc(sx, 288, 29, 0, 7);
      A.x.fill();
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * 6.283;
        A.line(
          [
            [sx + Math.cos(a) * 28, 288 + Math.sin(a) * 28],
            [sx + Math.cos(a) * (i % 3 ? 25 : 22), 288 + Math.sin(a) * (i % 3 ? 25 : 22)]
          ],
          '#eef2f4',
          0.6
        );
      }
      A.line(
        [
          [sx - 14, 274],
          [sx + 13, 303]
        ],
        '#46f08a',
        2
      );
    }
    // gear: lights, lever, autobrake
    const gx = b7 ? 1066 : 1090,
      G3 = [];
    A.sec(gx - 46, 36, 92, b7 ? 300 : 390, 'LDG GEAR');
    for (let i = 0; i < 3; i++) {
      A.rr(gx - 34 + i * 24, 52, 20, 20, '#0c0e10', 1.5);
      const [a, z] = A.L(gx - 24 + i * 24, 62);
      const l = BX(A.G, 0.012, 0.008, 0.0015, G(0x3dff86), a, z, 0.003);
      l.castShadow = false;
      const v = new T.Group();
      v.userData.keep = 1;
      A.G.add(v);
      l.removeFromParent();
      v.add(l);
      tri(A.x, 0, 0, 0, 0, 0, 0);
      G3.push(v);
    }
    A.t('AUTO BRK', gx, 84, 3.4);
    ['LO', 'MED', 'MAX'].forEach((t, i) => A.kor(gx - 24 + i * 24, 100, t, 'ON', i == 1 ? 'b' : '', 13, 'DECEL'));
    A.rr(gx - 9, 126, 18, 120, '#07090a', 6, '#101010');
    A.t('UP', gx + 24, 142, 5);
    A.t('DOWN', gx + 24, 234, 5);
    const gl = new T.Group();
    gl.userData.keep = 1;
    {
      const [a, z] = A.L(gx, 186);
      gl.position.set(a, z, -0.02);
      A.G.add(gl);
      BX(gl, 0.01, 0.014, 0.06, kM.al, 0, 0, 0.03);
      const w = add(gl, Cyl(0.024, 0.024, 0.018, 28), kM.wht, 0, 0, 0.062, 0, 0, Math.PI / 2);
      add(gl, Cyl(0.012, 0.012, 0.02, 20), kM.red, 0, 0, 0.062, 0, 0, Math.PI / 2);
      bake(gl);
    }
    if (!b7) {
      A.sec(gx - 40, 270, 80, 84, 'BRK PRESS');
      A.x.fillStyle = '#07090b';
      A.x.beginPath();
      A.x.arc(gx, 318, 28, 0, 7);
      A.x.fill();
      A.line(
        [
          [gx - 18, 336],
          [gx, 318]
        ],
        '#eef2f4',
        1.6
      );
      for (let i = 0; i < 9; i++) {
        const a = 2.4 + i * 0.55;
        A.line(
          [
            [gx + Math.cos(a) * 26, 318 + Math.sin(a) * 26],
            [gx + Math.cos(a) * 22, 318 + Math.sin(a) * 22]
          ],
          i > 6 ? '#46f08a' : '#eef2f4',
          0.8
        );
      }
    }
    A.done();
    U0.pn.push(A.m);
    U0.scr.push(...A.scrs);
    U0.gl = gl;
    U0.g3 = G3;
  }
  // ---- centre pedestal
  {
    const W = 500,
      H = 1080,
      A = Pnl(d, W, H, [0, -0.752, -0.115], [-Math.PI / 2 + 0.085, 0, 0], C.pan, { ppm: 3.7 }),
      x = A.x;
    BX(A.G, W / 1e3, H / 1e3, 0.4, lin2, 0, 0, -0.232);
    if (b7) {
      A.sec(154, 6, 192, 196);
      A.scr(250, 104, 164, 164, DU.sd[1], { bz: 9, m: kM.kn });
    } else {
      A.sec(154, 6, 192, 232, 'ECAM');
      const nm = ['ENG', 'BLEED', 'PRESS', 'ELEC', 'HYD', 'FUEL', 'APU', 'COND', 'DOOR', 'WHEEL', 'F/CTL', 'ALL', 'CLR', 'STS', 'RCL', 'CLR'];
      nm.forEach((t, i) => A.kor(178 + (i % 4) * 48, 46 + ((i / 4) | 0) * 44, '', t, i == 9 ? 'w' : '', 20, ' '));
      nm.forEach((t, i) => A.t(t, 178 + (i % 4) * 48, 46 + ((i / 4) | 0) * 44 - 14, 3.6));
      A.knob(200, 216, 7, 0.4);
      A.knob(300, 216, 7, -0.3);
      A.t('UPPER DISPLAY', 200, 202, 3);
      A.t('LOWER DISPLAY', 300, 202, 3);
    }
    U0.scr.push(...(mcdu(A, 5, 6, b7), mcdu(A, 349, 6, b7), A.scrs));
    // throttle quadrant
    A.sec(98, 246, 304, 330);
    const q = x.createLinearGradient(160, 0, 340, 0);
    q.addColorStop(0, '#20262b');
    q.addColorStop(0.5, '#59646d');
    q.addColorStop(1, '#20262b');
    x.fillStyle = q;
    x.beginPath();
    x.roundRect(158, 262, 184, 296, 10);
    x.fill();
    for (const X of E4 ? [178, 216, 284, 322] : [200, 300]) A.rr(X - 7, 270, 14, 280, '#050607', 6, '#101010');
    (b7 ? ['TO/GA', '', '', 'IDLE', '', 'REV'] : ['TO GA', 'FLX MCT', 'CL', '0', 'REV IDLE', 'REV MAX']).forEach((t, i) => {
      A.t(t, 250, 286 + i * 47, t.length > 6 ? 6 : 9, '#f4f6f7', 'center', 800);
      if (!E4) for (const X of [216, 284])
        A.line(
          [
            [X - 5, 286 + i * 47],
            [X + 5, 286 + i * 47]
          ],
          '#f4f6f7',
          1.2
        );
    });
    A.sec(6, 246, 88, 330, b7 ? 'SPEEDBRAKE' : 'SPEED BRAKE');
    A.rr(40, 272, 12, 284, '#050607', 5, '#101010');
    (b7 ? ['DOWN', 'ARMED', '', 'UP'] : ['RET', '1/2', '', 'FULL']).forEach((t, i) => A.t(t, 72, 290 + i * 82, 6, '#f4f6f7', 'center', 700));
    A.sec(406, 246, 88, 330, 'FLAPS');
    A.rr(448, 272, 12, 284, '#050607', 5, '#101010');
    (b7 ? FL_A[name == 'B747' ? 'J' : 'B'] : ['0', '1', '2', '3', 'FULL']).forEach((t, i) => A.t(t, 424, 290 + i * 61, 9, '#f4f6f7', 'center', 800));
    const lv = new T.Group();
    lv.userData.keep = 1;
    {
      const [, z] = A.L(0, 410);
      lv.position.set(0, z, -0.1);
      A.G.add(lv);
      const Q = new T.Group();
      lv.add(Q);
      for (const X of E4 ? [-0.072, -0.034, 0.034, 0.072] : [-0.05, 0.05]) {
        BX(lv, 0.011, 0.026, 0.2, kM.al, X, 0, 0.1);
        if (E4) {
          // narrower grips, so that one hand holds all four
          if (b7) {
            add(lv, Cyl(0.0165, 0.0165, 0.034, 22), kM.wht, X, 0, 0.208, 0, 0, Math.PI / 2);
            BX(lv, 0.009, 0.05, 0.012, kM.grey, X, -0.022, 0.175, 0.5);
          } else {
            RS(lv, 0.034, 0.046, 0.056, kM.wht, X, 0, 0.234, 0, 0, 0, 0.013, 0.008);
            if (Math.abs(X) < 0.05) RS(lv, 0.026, 0.012, 0.036, kM.kn, X, -0.032, 0.214, 0, 0, 0, 0.005); // reverse levers: inner engines only
          }
          if (Math.abs(X) > 0.05) add(lv, Cyl(0.005, 0.005, 0.006, 14), kM.red, X + (X < 0 ? -0.018 : 0.018), 0, 0.212, 0, 0, Math.PI / 2);
        } else if (b7) {
          add(lv, Cyl(0.017, 0.017, 0.052, 22), kM.wht, X + (X < 0 ? -0.006 : 0.006), 0, 0.208, 0, 0, Math.PI / 2);
          BX(lv, 0.01, 0.05, 0.012, kM.grey, X, -0.022, 0.175, 0.5);
          RS(lv, 0.012, 0.012, 0.012, kM.red, X, 0.016, 0.215, 0, 0, 0, 0.004);
        } else {
          RS(lv, 0.036, 0.05, 0.06, kM.wht, X + (X < 0 ? -0.01 : 0.01), 0, 0.236, 0, 0, 0, 0.014, 0.008);
          RS(lv, 0.03, 0.012, 0.04, kM.kn, X + (X < 0 ? -0.01 : 0.01), -0.034, 0.215, 0, 0, 0, 0.005);
          add(lv, Cyl(0.006, 0.006, 0.006, 14), kM.red, X + (X < 0 ? -0.03 : 0.03), 0, 0.215, 0, 0, Math.PI / 2);
        }
      }
      bake(lv);
    }
    const lev = (mx, my, big, m2) => {
      const g = new T.Group(),
        [a, z] = A.L(mx, my);
      g.userData.keep = 1;
      g.position.set(a, z, -0.05);
      A.G.add(g);
      BX(g, 0.008, 0.014, 0.13, kM.al, 0, 0, 0.065);
      RS(g, big ? 0.052 : 0.036, 0.024, 0.026, m2 || kM.wht, 0, 0, 0.142, 0, 0, 0, 0.008, 0.004);
      bake(g);
      return g;
    };
    U0.lv = lv;
    U0.sb = lev(46, 414, 1);
    U0.fv = lev(454, 414, 1);
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.userData.keep = 1;
      const [, z] = A.L(0, 400);
      g.position.set(s * 0.166, z, -0.03);
      A.G.add(g);
      add(g, Cyl(0.098, 0.098, 0.02, 44), kM.blk, 0, 0, 0, 0, 0, Math.PI / 2);
      const o = add(g, new T.TorusGeometry(0.097, 0.006, 10, 44), kM.kn, 0, 0, 0, 0, Math.PI / 2, 0);
      for (let i = 0; i < 12; i++) BX(g, 0.0206, 0.02, 0.005, kM.wht, 0, Math.cos(i * 0.5236) * 0.097, Math.sin(i * 0.5236) * 0.097, -i * 0.5236);
      bake(g);
      (U0.tw = U0.tw || []).push(g);
    }
    // engine masters, parking brake, radios, transponder, rudder trim, weather radar
    A.sec(170, 582, 160, 108, 'ENG');
    for (const [i, X] of (E4 ? [188, 216, 284, 312] : [205, 295]).entries()) {
      A.t(E4 ? String(i + 1) : 'MASTER ' + (i + 1), X, 600, E4 ? 7 : 5);
      A.t('ON', X - (E4 ? 0 : 18), E4 ? 612 : 622, 4.6);
      A.t('OFF', X - (E4 ? 0 : 18), E4 ? 674 : 664, 4.6);
      const [a, z] = A.L(X, 640);
      RS(A.G, 0.022, 0.032, 0.026, kM.wht, a, z + 0.004, 0.03, -0.28, 0, 0, 0.006, 0.003);
      BX(A.G, 0.034, 0.004, 0.02, kM.red, a, z - 0.022, 0.01);
      BX(A.G, 0.006, 0.008, 0.012, kM.al, a, z, 0.008);
    }
    A.knob(250, 646, 10, 0.0);
    A.t('NORM', 250, 626, 4);
    for (const X of [6, 334]) {
      A.sec(X, 582, 160, 150, b7 ? 'VHF / HF' : 'RMP');
      A.rr(X + 12, 598, 58, 20, '#050608', 2, '#303030');
      A.rr(X + 90, 598, 58, 20, '#050608', 2, '#303030');
      A.t('118.700', X + 41, 608.6, 11.5, '#ffb340', 'center', 700, 1);
      A.t('121.900', X + 119, 608.6, 11.5, '#ffb340', 'center', 700, 1);
      for (let i = 0; i < 8; i++)
        A.kor(X + 20 + (i % 5) * 18, 636 + ((i / 5) | 0) * 22, '', ['VHF1', 'VHF2', 'VHF3', 'HF1', 'HF2', 'NAV', 'AM', 'BFO'][i], i == 0 ? 'g' : '', 11, ' ');
      A.knob(X + 128, 656, 12, 0, 'round');
      A.knob(X + 128, 656, 7, 0, 'round');
    }
    A.sec(170, 696, 160, 90, 'PARKING BRK');
    const pb = A.knob(250, 748, 17, 0.0, 'bar', kM.wht);
    A.t('OFF', 220, 730, 5);
    A.t('ON', 282, 730, 5);
    for (const X of [6, 334]) {
      A.sec(X, 738, 160, 172, 'AUDIO');
      for (let i = 0; i < 10; i++) {
        A.knob(X + 20 + (i % 5) * 30, 788 + ((i / 5) | 0) * 62, 6.5, i * 0.4 - 1, 'round', i % 3 ? kM.kn : kM.kg);
        A.t(['VHF1', 'VHF2', 'VHF3', 'HF1', 'INT', 'CAB', 'VOR1', 'MKR', 'ILS', 'PA'][i], X + 20 + (i % 5) * 30, 768 + ((i / 5) | 0) * 62, 3.6);
      }
      for (let i = 0; i < 5; i++) A.kor(X + 20 + i * 30, 884, '', 'CALL', '', 12, ' ');
    }
    A.sec(170, 792, 160, 118, 'RUD TRIM');
    A.rr(222, 806, 56, 18, '#050608', 2);
    A.t('L 0.2', 250, 815.5, 12, '#ffb340', 'center', 700, 1);
    A.knob(250, 862, 15, 0.0);
    A.t('NOSE L', 212, 862, 4);
    A.t('NOSE R', 290, 862, 4);
    A.kor(312, 892, 'RESET', '', '', 10, ' ');
    A.sec(6, 916, 240, 158, 'WEATHER RADAR');
    A.knob(60, 980, 14, -0.4);
    A.knob(130, 980, 10, 0.3, 'round');
    A.knob(196, 980, 10, 0.7, 'round');
    ['MODE', 'GAIN', 'TILT'].forEach((t, i) => A.t(t, [60, 130, 196][i], 954, 4.4));
    for (let i = 0; i < 4; i++) A.tog(50 + i * 48, 1040, i % 2 ? 1 : -1);
    A.sec(250, 916, 244, 158, 'ATC / TCAS');
    A.rr(272, 936, 90, 28, '#050608', 2, '#303030');
    A.t('2000', 317, 951, 18, '#ffb340', 'center', 700, 1);
    for (let i = 0; i < 8; i++) {
      const a = 282 + (i % 4) * 20,
        z = 982 + ((i / 4) | 0) * 20;
      A.rr(a - 7, z - 7, 14, 14, '#262b30', 1.5);
      A.t(String(i), a, z, 8);
      A.key(a, z, 14, 14, 3.4);
    }
    A.knob(410, 960, 12, 0.5);
    A.knob(456, 960, 12, -0.5);
    A.t('TA/RA', 410, 936, 4.4);
    A.t('ALL', 456, 936, 4.4);
    A.kor(410, 1010, 'IDENT', '', '', 14, ' ');
    A.tog(456, 1012, 1);
    A.done();
    U0.pn.push(A.m);
    // handset and cup in their holders
    const hs = new T.Group();
    hs.position.set(0.18, -0.7, 0.4);
    d.add(hs);
    RS(hs, 0.052, 0.2, 0.028, kM.blk, 0, 0, 0, -Math.PI / 2, 0, 0.1, 0.02, 0.008);
  }
  // ---- overhead: fire handles at the front, systems in three columns, circuit breakers behind
  {
    const W = 690,
      H = 1090,
      A = Pnl(d, W, H, [0, 0.585, -0.165], [Math.PI / 2 - 0.205, 0, 0], C.ov, { ppm: 3.7 }),
      x = A.x;
    // the panel is read from below and behind, so row 0 is the edge nearest the windscreen at the bottom
    const F = q => H - q;
    const row = (X, y, w, h, t, items, n = items.length, s = 19) => {
      A.sec(X, F(y + h), w, h, (b7 && N7[t]) || t);
      const R = Math.ceil(items.length / n),
        st = w / n,
        sy = (h - 12) / R;
      s = Math.min(s, st * 0.62, sy * 0.56);
      if (R > 0 && w > 150)
        for (let j = 0; j < R; j++)
          A.line(
            [
              [X + st / 2, F(y + h) + 22 + sy * j],
              [X + w - st / 2, F(y + h) + 22 + sy * j]
            ],
            '#cfd8dd',
            0.8
          );
      items.forEach((it, i) => {
        if (!it) return;
        if (b7) it = [N7[it[0]] || it[0], ...it.slice(1)];
        const a = X + st * ((i % n) + 0.5),
          q = F(y + h) + 13 + sy * (((i / n) | 0) + 0.58),
          [lab, cap, on, k] = it;
        if (k == 'k') (A.t(lab, a, q - 15, 4), A.knob(a, q, 9.5, ((i % 3) - 1) * 0.6));
        else if (k == 't') (A.t(lab, a, q - 12.5, 4), A.tog(a, q, i % 2 ? 1 : -1, 1.5));
        else if (k == 'g') {
          A.kor(a, q, lab, cap, on, s);
          A.guard(a, q, s + 3, s + 4, kM[cap == 'AUTO' ? 'blk' : 'red']);
        } else A.kor(a, q, lab, cap, on, s);
      });
    };
    // front rows (nearest the windscreen)
    const O = (t, c = 'OFF') => [t, c],
      K = t => [t, '', '', 'k'],
      Tg = t => [t, '', '', 't'];
    row(6, 6, 222, 100, 'EXT LT', [Tg('STROBE'), Tg('BEACON'), Tg('WING'), Tg('NAV & LOGO'), Tg('RWY TURN'), Tg('LAND L'), Tg('LAND R'), Tg('NOSE')], 4);
    row(
      232,
      6,
      226,
      100,
      'APU',
      [
        ['MASTER SW', 'ON', ''],
        ['START', 'AVAIL', 'g']
      ],
      2,
      18
    );
    row(
      462,
      6,
      222,
      100,
      'INT LT / SIGNS',
      [K('OVHD'), K('STBY COMP'), Tg('DOME'), Tg('ANN LT'), Tg('SEAT BELTS'), Tg('NO SMOKING'), Tg('EMER EXIT'), ['EMER LT', 'OFF', '']],
      4
    );
    row(6, 110, 222, 78, 'WIPER / RAIN RPLNT', [K('WIPER'), ['RAIN RPLNT', '']], 2);
    row(232, 110, 226, 78, 'ANTI ICE', [O('WING', 'ON'), ...EN.map(i => O('ENG ' + i, 'ON')), ['PROBE HEAT', 'AUTO', '']], EN.length + 2);
    row(462, 110, 222, 78, 'CABIN PRESS', [['MODE SEL', 'MAN', ''], K('LDG ELEV'), Tg('V/S CTL'), ['DITCHING', 'ON', '', 'g']], 4);
    row(
      6,
      192,
      222,
      108,
      'CALLS',
      [
        ['MECH', '', ''],
        ['FWD', '', ''],
        ['AFT', '', ''],
        ['EMER', 'ON', '', 'g']
      ],
      4
    );
    row(
      232,
      192,
      226,
      108,
      'AIR COND',
      [
        K('COCKPIT'),
        K('FWD CAB'),
        K('AFT CAB'),
        O('HOT AIR'),
        O('PACK 1'),
        O('ENG 1 BLEED'),
        ...(E4 ? [O('ENG 2 BLEED')] : []),
        O('APU BLEED', 'ON'),
        K('X BLEED'),
        ...(E4 ? [O('ENG 3 BLEED')] : []),
        O(`ENG ${EN.length} BLEED`),
        O('PACK 2')
      ],
      E4 ? 6 : 5
    );
    row(462, 192, 222, 108, 'CARGO HEAT / VENT', [K('AFT ISOL'), K('HOT AIR'), ['BLOWER', 'OVRD', ''], ['EXTRACT', 'OVRD', ''], O('CAB FANS')], 3);
    row(6, 304, 222, 122, 'EMER ELEC PWR', [['EMER GEN', '', '', 'g'], ['MAN ON', '', '', 'g'], O('GEN 1 LINE'), K('RAT')], 4);
    row(
      232,
      304,
      226,
      122,
      'ELEC',
      [
        O('BAT 1'),
        O('BAT 2'),
        ['AC ESS', 'ALTN', ''],
        ['GALY', 'OFF', ''],
        ...(E4 ? [O('GEN 1'), O('GEN 2')] : [O('IDG 1'), O('GEN 1')]),
        ['APU GEN', 'ON', 'g'],
        ['BUS TIE', 'AUTO', ''],
        ['EXT PWR', 'AVAIL', 'g'],
        ...(E4 ? [O('GEN 3'), O('GEN 4')] : [O('GEN 2'), O('IDG 2')]),
        ['COMMERC', 'OFF', '']
      ],
      6
    );
    row(
      462,
      304,
      222,
      122,
      'FUEL X FEED / TEST',
      [
        ['X FEED', 'OPEN', ''],
        ['MODE SEL', 'MAN', ''],
        ['FIRE TEST', '', ''],
        ['DISCH', '', 'r']
      ],
      4
    );
    row(6, 430, 222, 100, 'GPWS', [O('TERR'), O('SYS'), O('G/S MODE'), O('FLAP MODE'), ['LDG FLAP 3', 'ON', '']], 5);
    row(232, 430, 226, 100, 'FUEL', (E4 ? [...EN.map(i => O('MAIN ' + i)), O('XFEED 1', 'ON'), O('XFEED 2', 'ON'), ...EN.map(i => O('AFT ' + i)), O('CTR L'), O('CTR R')] : [O('L TK PUMP 1'), O('L TK PUMP 2'), O('CTR PUMP 1'), O('CTR PUMP 2'), O('R TK PUMP 1'), O('R TK PUMP 2')]), 6);
    row(462, 430, 222, 100, 'FLT CTL 2', [O('ELAC 2'), O('SEC 2'), O('SEC 3'), O('FAC 2')], 4);
    row(6, 534, 222, 100, 'RCDR / OXYGEN', [['GND CTL', 'ON', ''], ['CVR TEST', '', ''], O('CREW SUPPLY'), ['MASK MAN', 'ON', '', 'g']], 4);
    row(232, 534, 226, 100, 'HYD', (E4 ? [...EN.map(i => O('ENG ' + i + ' PUMP')), O('ELEC L', 'ON'), O('ELEC R', 'ON')] : [O('ENG 1 PUMP'), ['RAT', '', '', 'g'], O('BLUE ELEC'), ['PTU', 'OFF', ''], O('ENG 2 PUMP'), ['YELLOW ELEC', 'ON', '']]), 6);
    row(
      462,
      534,
      222,
      100,
      'ENG MAN START / N1',
      [
        ['ENG 1', 'ON', ''],
        ['ENG 2', 'ON', ''],
        [E4 ? 'ENG 3' : 'N1 MODE 1', 'ON', ''],
        [E4 ? 'ENG 4' : 'N1 MODE 2', 'ON', '']
      ],
      4
    );
    // fire panel: three big guarded handles
    A.sec(6, F(766), 222, 128, 'ADIRS');
    for (let i = 0; i < 3; i++) {
      A.kor(42 + i * 76, F(740), ['IR 1', 'IR 3', 'IR 2'][i], 'OFF', '', 13);
      A.knob(42 + i * 76, F(674), 12, 0.0);
      A.t('OFF   NAV   ATT', 42 + i * 76, F(694), 3.4);
      A.t(['ADR 1', 'ADR 3', 'ADR 2'][i], 42 + i * 76, F(652), 3.2);
    }
    A.sec(232, F(766), 226, 128, 'FIRE');
    for (let i = 0; E4 && i < 5; i++) {
      const X = 259 + i * 43;
      A.rr(X - 19, F(746), 38, 52, '#d8d4cc', 3);
      A.rr(X - 17, F(743), 34, 46, '#a3130c', 2.5);
      A.t(['ENG 1', 'ENG 2', 'APU', 'ENG 3', 'ENG 4'][i], X, F(728), 7, '#fff', 'center', 800, 0.25);
      A.t('FIRE', X, F(716), 7, '#fff', 'center', 800, 0.25);
      A.key(X, F(720), 34, 46, 9, kM.red);
      A.kor(X - (i == 2 ? 0 : 9), F(666), 'AGT 1', 'DISCH', '', 12, 'SQUIB');
      if (i != 2) A.kor(X + 9, F(666), 'AGT 2', 'DISCH', '', 12, 'SQUIB');
    }
    for (let i = 0; !E4 && i < 3; i++) {
      const X = [278, 345, 412][i];
      A.rr(X - 24, F(746), 48, 52, '#d8d4cc', 3);
      A.rr(X - 21, F(743), 42, 46, '#a3130c', 2.5);
      A.t(['ENG 1', 'APU', 'ENG 2'][i], X, F(728), 8, '#fff', 'center', 800, 0.25);
      A.t('FIRE', X, F(716), 8, '#fff', 'center', 800, 0.25);
      A.t('PUSH', X, F(705), 4, '#fff', 'center', 700, 0.2);
      A.key(X, F(720), 42, 46, 9, kM.red);
      A.kor(X - (i == 1 ? 0 : 11), F(666), 'AGENT 1', 'DISCH', '', 13, 'SQUIB');
      if (i != 1) A.kor(X + 11, F(666), 'AGENT 2', 'DISCH', '', 13, 'SQUIB');
    }
    A.sec(462, F(766), 222, 128, 'EVAC / FLT CTL');
    A.kor(500, F(728), 'EVAC CMD', 'ON', '', 17);
    A.guard(500, F(728), 21, 22, kM.red);
    A.kor(544, F(728), 'HORN SHUT', '', '', 13, ' ');
    A.tog(584, F(728), 1);
    A.kor(500, F(668), 'ELAC 1', 'OFF', '');
    A.kor(544, F(668), 'SEC 1', 'OFF', '');
    A.kor(588, F(668), 'FAC 1', 'OFF', '');
    A.kor(640, F(728), 'RAM AIR', 'ON', '');
    A.guard(640, F(728), 18, 19, kM.blk);
    A.knob(640, F(668), 9, 0.4);
    // maintenance panel and breaker field
    row(
      6,
      772,
      678,
      70,
      'MAINTENANCE',
      Array.from({ length: 12 }, (_, i) => [
        ['HYD G', 'HYD B', 'HYD Y', 'FADEC 1', 'FADEC 2', 'APU TEST', 'OXY RST', 'SVCE INT', 'BLOWER', 'DFDR', 'AVIONICS', 'LEAK'][i],
        i % 4 == 1 ? 'ON' : 'OFF',
        ''
      ]),
      12
    );
    A.sec(6, F(1084), 678, 238);
    const ck = memo('cb', () => {
        const g = Cyl(0.0036, 0.0036, 0.009, 10);
        g.rotateX(Math.PI / 2);
        return g;
      }),
      r = rng(3);
    for (let j = 0; j < 11; j++) {
      A.line(
        [
          [20, F(860 + j * 20.4)],
          [670, F(860 + j * 20.4)]
        ],
        '#aab4ba',
        0.4
      );
      for (let i = 0; i < 42; i++) {
        if (r() < 0.08) continue;
        const a = 24 + i * 15.6,
          q = F(860 + j * 20.4),
          [X, Y] = A.L(a, q);
        A.x.fillStyle = '#0c0e10';
        A.x.beginPath();
        A.x.arc(a, q, 4.9, 0, 7);
        A.x.fill();
        A.t(String(((i * 7 + j * 3) % 30) + 1), a, q - 7.2, 2.2, '#c9d2d7', 'center', 600, 0.4);
        add(A.G, ck, r() < 0.05 ? kM.yel : kM.kn, X, Y, 0.0045);
      }
    }
    A.done();
    U0.pn.push(A.m);
    RS(d, 0.8, 1.16, 0.03, lin2, 0, 0.612, -0.155, Math.PI / 2 - 0.205, 0, 0, 0.03);
    for (const s of [-1, 1]) RS(d, 0.06, 0.1, 0.04, kM.blk, s * 0.4, 0.5, -0.45, Math.PI / 2 - 0.3, 0, 0, 0.02);
  }
  // ---- controls the crew hold
  if (!b7)
    for (const s of [-1, 1]) {
      const p = [s * 0.93, -0.475, -0.18];
      add(d, Cyl(0.058, 0.07, 0.03, 28), kM.blk, p[0], p[1] - 0.008, p[2]);
      for (let i = 0; i < 4; i++) add(d, new T.TorusGeometry(0.04 - i * 0.0055, 0.0065, 10, 24), kM.rub, p[0], p[1] + 0.012 + i * 0.009, p[2], Math.PI / 2);
      const g = new T.Group();
      g.userData.keep = 1;
      g.position.set(...p);
      d.add(g);
      const h = Lathe(
        [
          [0, 0.185],
          [0.016, 0.184],
          [0.022, 0.172],
          [0.0235, 0.15],
          [0.0195, 0.12],
          [0.0215, 0.09],
          [0.0195, 0.062],
          [0.017, 0.03],
          [0.015, 0]
        ],
        22
      );
      h.scale(1, 1, 1.22);
      add(g, h, M(0x1b1f23, { roughness: 0.5 }));
      add(g, Cyl(0.0075, 0.0085, 0.008, 16), kM.red, -s * 0.006, 0.186, 0.006, 0.1);
      RS(g, 0.034, 0.028, 0.03, kM.kn, 0, 0.158, -0.012, -0.3, 0, 0, 0.01, 0.005);
      BX(g, 0.008, 0.026, 0.008, kM.blk, 0, 0.13, -0.032, 0.15);
      RS(g, 0.054, 0.062, 0.012, kM.blk, 0, 0.048, 0.018, -Math.PI / 2 + 0.25, 0, 0, 0.02, 0.004);
      bake(g);
      (U0.stk = U0.stk || []).push([g, s]);
      RS(d, 0.09, 0.24, 0.05, PL(C.s2, 0.6, 'h'), s * 0.93, -0.44, 0.1, -Math.PI / 2, 0, 0, 0.03, 0.018);
    }
  else
    for (const s of [-1, 1]) {
      const y = new T.Group();
      y.position.set(s * 0.53, -1.1, -0.36);
      y.userData.keep = 1;
      d.add(y);
      add(y, Cyl(0.03, 0.042, 0.62, 22), kM.blk, 0, 0.3, 0);
      RS(y, 0.1, 0.13, 0.09, kM.blk, 0, 0.6, 0.045, 0, 0, 0, 0.03, 0.015);
      const w = new T.Group();
      w.userData.keep = 1;
      w.position.set(0, 0.615, 0.055);
      y.add(w);
      const cv = (a, b, c, e) => {
        const p = new T.CubicBezierCurve3(new V3(...a), new V3(...b), new V3(...c), new V3(...e));
        add(w, new T.TubeGeometry(p, 18, 0.0155, 12), kM.blk);
      };
      for (const m of [-1, 1]) {
        cv([0, -0.02, 0], [m * 0.08, -0.02, 0.0], [m * 0.155, -0.05, 0.01], [m * 0.165, 0.015, 0.012]);
        cv([m * 0.165, 0.015, 0.012], [m * 0.172, 0.06, 0.014], [m * 0.165, 0.11, 0.012], [m * 0.14, 0.135, 0.008]);
        add(w, Ball(0.0185, 14), kM.blk, m * 0.138, 0.137, 0.008);
        BX(w, 0.02, 0.012, 0.012, kM.red, m * 0.142, 0.128, 0.022);
        RS(w, 0.03, 0.022, 0.014, kM.kn, m * 0.16, 0.095, 0.03, 0, 0, 0, 0.005);
      }
      RS(w, 0.115, 0.085, 0.03, kM.kn, 0, 0.004, 0.028, 0, 0, 0, 0.018, 0.008);
      const cl = add(w, new T.PlaneGeometry(0.085, 0.12), new T.MeshStandardMaterial({ map: chartT(), roughness: 0.8 }), 0, 0.075, 0.03, -0.25);
      bake(w);
      bake(y);
      (U0.yks = U0.yks || []).push([y, w]);
    }
  // tablet or document viewer in the outer corners
  for (const s of [-1, 1]) {
    const A = Pnl(d, 250, 190, [s * 0.945, -0.36, -0.6], [-0.1, -s * 0.62, 0], b7 ? 0x2f2a24 : 0x2a333b, { ppm: 2, bare: 1 });
    A.scr(125, 95, 215, 155, b7 ? DU.nd[1] : DU.cd[1], { bz: 10, m: kM.kn });
    A.done();
    U0.scr.push(...A.scrs);
    U0.pn.push(A.m);
  }
  bake(d);
  dkLight(d, U0);
  d.traverse(o => {
    if (!o.isMesh) return;
    const b = o.material.isMeshBasicMaterial || o.material.transparent;
    o.castShadow = !b;
    o.receiveShadow = !b;
  });
  U0.tick = (s, n, f) => {
    dPFD(s, b7, f);
    dND(s, b7, f);
    dEW(s, b7, f);
    dSD(s, b7, f);
    const u = U0,
      th = freeOn && s.rev < 0.05 ? s.th : s.down ? -s.rev * 0.45 : 0.45 - clamp((s.p - 0.05) * 2, -0.1, 0.3);
    u.lv.rotation.x = lerp(0.42, -0.62, clamp((th + 0.45) / 1.45));
    u.sb.rotation.x = lerp(0.8, -0.8, s.sm == 1 && !s.down ? 0.12 : s.sp || 0);
    u.fv.rotation.x = lerp(0.8, -0.8, (s.fs || 0) / 4);
    for (const w of u.tw) w.rotation.x = (s.p || 0) * 22;
    for (const [o, sd] of u.stk || []) {
      const a = sd < 0 ? 1 : 0;
      o.rotation.set(0.1 + s.sy * 0.34 * a, 0, -sd * 0.05 - s.sx * 0.34 * a);
    }
    for (const [o, w] of u.yks || []) {
      o.rotation.x = 0.02 + s.sy * 0.15;
      w.rotation.z = -s.sx * 1.0;
    }
    u.gl.position.y += (lerp(0.038, -0.046, s.gs === undefined ? 1 : s.gs) + u.gl0 - u.gl.position.y) * 0.3;
    const dn = (s.gr === undefined ? 1 : s.gr) >= 1;
    u.g3.forEach(q => (q.visible = dn));
    const D = duData(s),
      kt = Math.round(D.kt);
    if (f || performance.now() - (u.t2 || 0) > 250) {
      u.t2 = performance.now();
      const [x, t] = u.fcu;
      x.fillStyle = '#050608';
      x.fillRect(0, 0, 1024, 128);
      x.fillStyle = '#ffb340';
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      mono(x, 84, 1);
      [
        String(Math.round(D.vr)).padStart(3, '0'),
        String(Math.round(freeOn ? navTo(s).br : 270)).padStart(3, '0'),
        b7 ? (s.down ? '0000' : '-0700') : '03000',
        b7 ? '03000' : s.down ? '-----' : '-0700'
      ].forEach((q, i) => x.fillText(q, 128 + i * 256, 68));
      t.needsUpdate = true;
      const [c, ct] = u.cmp;
      c.fillStyle = '#0a0c0e';
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = '#eef2f4';
      c.textAlign = 'center';
      sans(c, 44, 700);
      for (let h = 0; h < 360; h += 10) {
        const w = ((((h - D.hd + 540) % 360) + 360) % 360) - 180;
        if (Math.abs(w) > 40) continue;
        c.fillRect(128 + w * 4.5 - 2, 90, 4, h % 30 ? 14 : 26);
        if (h % 30 == 0) c.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || h / 10, 128 + w * 4.5, 50);
      }
      c.fillStyle = '#ff7a1f';
      c.fillRect(126, 0, 4, 128);
      ct.needsUpdate = true;
    }
  };
  U0.gl0 = U0.gl.position.y;
  return (decks[key] = S);
}
