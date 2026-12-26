// ---------- ten more airlines, all invented for this game ----------
const el = (x, a, b, r, k = 8, rot = 0, s = 1) => {
    x.beginPath();
    x.ellipse(a, b, r, r * k * s, rot, 0, 7);
    x.fill();
  },
  poly_ = (x, c, ...p) => {
    x.fillStyle = c;
    x.beginPath();
    for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]);
    x.fill();
  },
  grd = (x, a, b, c, d, ...q) => {
    const g = x.createLinearGradient(a, b, c, d);
    q.forEach(([t, k]) => g.addColorStop(t, k));
    return g;
  };
const sweep = (x, c, o, a = 0.55, b = 0.74) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a + o, 1.01);
    x.bezierCurveTo(a + 0.09 + o, 0.72, b - 0.06 + o, 0.45, b + o, -0.02);
    x.lineTo(1.2, -0.02);
    x.lineTo(1.2, 1.01);
    x.fill();
  },
  belly_ = (x, c, y = 0.86, e = 0.6) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(0, 1.01);
    x.lineTo(0, 0.94);
    x.bezierCurveTo(0.12, y, 0.3, y - 0.01, e, y);
    x.lineTo(e + 0.2, 1.01);
    x.fill();
  };
LIV[3].dark = 1;
LIV.push(
  {
    n: 'Jacaranda',
    t: 'jacaranda',
    base: '#fbf9fe',
    belly: '#5b3a8c',
    eng: '#5b3a8c',
    ring: '#c9a6f0',
    tip: '#8d5fc9',
    tc: '#5b3a8c',
    font: 'italic 600 122px Georgia,"Times New Roman",serif',
    ls: 1,
    reg: 'VH-JAC',
    fin: '#5b3a8c'
  },
  {
    n: 'Monsoon',
    t: 'MONSOON',
    base: '#eef3f4',
    belly: '#12343b',
    eng: '#12343b',
    ring: '#ff8a3c',
    tip: '#1c8c8c',
    tc: '#12343b',
    font: '800 96px "Segoe UI",Arial,sans-serif',
    ls: 20,
    reg: 'VT-MSN',
    fin: '#12343b'
  },
  {
    n: 'Prairie',
    t: 'Prairie Air',
    base: '#fdf6e6',
    belly: '#b9772a',
    eng: '#e0a63c',
    ring: '#7a4a1e',
    tip: '#e0a63c',
    tc: '#6b3f17',
    font: '700 112px "Trebuchet MS",Arial,sans-serif',
    ls: 0,
    reg: 'N412PR',
    fin: '#e9b44c'
  },
  {
    n: 'Aurora',
    t: 'VINTERA',
    base: '#0d2430',
    belly: '#081820',
    eng: '#0d2430',
    ring: '#4fe3b0',
    tip: '#4fe3b0',
    tc: '#dff7f0',
    font: '300 104px "Segoe UI",Arial,sans-serif',
    ls: 36,
    reg: 'OH-VNT',
    fin: '#081820',
    dark: 1
  },
  {
    n: 'Jet Age',
    t: 'TRANS-ORBIT',
    base: '#fffaf0',
    belly: '#c9ced2',
    eng: '#d9dde0',
    ring: '#d6552b',
    tip: '#d6552b',
    tc: '#7a2f16',
    font: 'italic 800 92px "Arial Narrow",Arial,sans-serif',
    ls: 12,
    reg: 'N1962T',
    fin: '#fffaf0'
  },
  {
    n: 'Confetti',
    t: 'zippa!',
    base: '#bff0df',
    belly: '#12307a',
    eng: '#ff6f61',
    eng2: '#12307a',
    ring: '#ffd23f',
    tip: '#ffd23f',
    tc: '#12307a',
    font: '900 140px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif',
    ls: -3,
    reg: 'EC-ZPA',
    fin: '#12307a'
  },
  {
    n: 'Reef',
    t: 'Coralia',
    base: '#ffffff',
    belly: '#0f7f93',
    eng: '#ff7d6b',
    ring: '#0f7f93',
    tip: '#ff7d6b',
    tc: '#0f7f93',
    font: '700 122px "Gill Sans","Trebuchet MS",Arial,sans-serif',
    ls: 2,
    reg: 'DQ-CRL',
    fin: '#0f7f93'
  },
  {
    n: 'Seigaiha',
    t: 'NAMIKO',
    base: '#f7f8fb',
    belly: '#1f2f6b',
    eng: '#1f2f6b',
    ring: '#d9b56a',
    tip: '#d9b56a',
    tc: '#1f2f6b',
    font: '600 98px "Hiragino Mincho ProN",Georgia,serif',
    ls: 26,
    reg: 'JA-801N',
    fin: '#1f2f6b'
  },
  {
    n: 'Dune',
    t: 'SAHRA',
    base: '#fffaf2',
    belly: '#a8541f',
    eng: '#8c3f17',
    ring: '#e8c27a',
    tip: '#d98a3d',
    tc: '#8c3f17',
    font: '600 112px Optima,Candara,Georgia,serif',
    ls: 24,
    reg: 'CN-SHR',
    fin: '#8c3f17'
  },
  {
    n: 'Circuit',
    t: 'VOLTAIR',
    base: '#23272c',
    belly: '#16191c',
    eng: '#16191c',
    ring: '#b8ff3c',
    tip: '#b8ff3c',
    tc: '#b8ff3c',
    font: '800 100px "Segoe UI",Arial,sans-serif',
    ls: 14,
    reg: 'D-VOLT',
    fin: '#16191c',
    dark: 1
  },
  // Concorde only
  {
    n: 'Delta White',
    t: '',
    base: '#fbfcfd',
    belly: '#f1f3f5',
    eng: '#c9cdd2',
    ring: '#c9cdd2',
    tip: '#fbfcfd',
    tc: '#2b3a4a',
    font: '500 92px "Helvetica Neue",Arial,sans-serif',
    ls: 20,
    reg: 'G-SSTD',
    fin: '#fbfcfd',
    sst: 1,
    rc: '#3b4654'
  },
  {
    n: 'Meridian',
    t: 'MERIDIAN',
    base: '#fdfdfd',
    belly: '#f4f6f7',
    eng: '#d5d9dd',
    ring: '#c69a45',
    tip: '#0d5561',
    tc: '#0d5561',
    font: '500 96px Optima,Candara,Georgia,serif',
    ls: 30,
    reg: 'G-MRDN',
    fin: '#0d5561',
    sst: 1
  },
  {
    n: 'Seventies',
    t: 'SUPERSONIQUE',
    base: '#fffaf0',
    belly: '#f3ecdd',
    eng: '#d9d4c8',
    ring: '#e0672a',
    tip: '#e0672a',
    tc: '#6b2f14',
    font: 'italic 800 84px "Arial Narrow",Arial,sans-serif',
    ls: 10,
    reg: 'F-WSST',
    fin: '#fffaf0',
    sst: 1,
    rc: '#6b2f14'
  },
  {
    n: 'Stratosphere',
    t: 'STRATOS',
    base: '#fcfdff',
    belly: '#eef2f8',
    eng: '#ccd3dd',
    ring: '#2b59c9',
    tip: '#101d4a',
    tc: '#1b2f7a',
    font: '300 100px "Segoe UI",Arial,sans-serif',
    ls: 40,
    reg: 'G-STRA',
    fin: '#0a1230',
    sst: 1
  },
  {
    n: 'Mach Heat',
    t: 'MACH TWO',
    base: '#fffdfb',
    belly: '#f6f1ee',
    eng: '#cfc8c4',
    ring: '#ff5a1f',
    tip: '#ff5a1f',
    tc: '#b3261a',
    font: 'italic 900 92px Arial,sans-serif',
    ls: 6,
    reg: 'G-MACH',
    fin: '#7d1512',
    sst: 1
  }
);
Object.assign(art, {
  Jacaranda(x, r) {
    belly_(x, '#5b3a8c', 0.87, 0.5);
    [
      ['#e5d6f8', 0],
      ['#c9a6f0', 0.03],
      ['#a37bd8', 0.065],
      ['#7d53b8', 0.1],
      ['#5b3a8c', 0.135]
    ].forEach(([c, o]) => sweep(x, c, o, 0.56, 0.73));
    for (let i = 0; i < 120; i++) {
      const t = r(),
        a = 0.34 + t * 0.42,
        b = 0.95 - r() * 0.9 * Math.pow(t, 0.7),
        s = 0.0022 + r() * 0.0045;
      x.save();
      x.translate(a, b);
      x.scale(1, 8);
      x.rotate(r() * 6.3);
      x.fillStyle = ['#a37bd8', '#c9a6f0', '#7d53b8', '#d9bff5'][(r() * 4) | 0];
      x.globalAlpha = 0.55 + r() * 0.45;
      for (let k = 0; k < 5; k++) {
        x.rotate(1.2566);
        x.beginPath();
        x.ellipse(0, s * 0.8, s * 0.42, s * 0.8, 0, 0, 7);
        x.fill();
      }
      x.fillStyle = '#fff3c4';
      x.beginPath();
      x.arc(0, 0, s * 0.3, 0, 7);
      x.fill();
      x.restore();
    }
    x.globalAlpha = 1;
  },
  Monsoon(x, r) {
    belly_(x, '#12343b', 0.85, 0.62);
    x.fillStyle = grd(x, 0.5, 0, 1, 0, [0, '#1c8c8c00'], [0.25, '#1c8c8cff'], [0.7, '#12343b']);
    x.beginPath();
    x.moveTo(0.58, 1.01);
    x.lineTo(0.72, -0.02);
    x.lineTo(1.2, -0.02);
    x.lineTo(1.2, 1.01);
    x.fill();
    for (let i = 0; i < 150; i++) {
      const a = 0.46 + r() * 0.5,
        b = r() * 1.1,
        l = 0.05 + r() * 0.18;
      x.strokeStyle = r() < 0.16 ? '#ff8a3c' : r() < 0.5 ? '#6fd0c9' : '#dff3f1';
      x.globalAlpha = smooth(0.44, 0.7, a) * (0.4 + r() * 0.6);
      x.lineWidth = 0.0012 + r() * 0.0016;
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a - l * 0.14, b + l);
      x.stroke();
    }
    x.globalAlpha = 1;
  },
  Prairie(x) {
    belly_(x, '#b9772a', 0.88, 0.6);
    const L = [
      ['#f2cf7e', 0.56, 0.4],
      ['#e9b44c', 0.47, 0.5],
      ['#d9942f', 0.4, 0.6],
      ['#b9772a', 0.33, 0.7],
      ['#7a9a45', 0.28, 0.8],
      ['#4f7a34', 0.24, 0.88]
    ];
    for (const [c, a, b] of L) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(a, 1.01);
      x.bezierCurveTo(a + 0.14, b + 0.12, 0.72, b + 0.06, 1.1, b - 0.42);
      x.lineTo(1.1, 1.01);
      x.fill();
    }
    x.strokeStyle = '#fff6df';
    x.lineWidth = 0.0022;
    for (let i = 0; i < 7; i++) {
      x.globalAlpha = 0.35;
      x.beginPath();
      x.moveTo(0.6 + i * 0.05, 1);
      x.quadraticCurveTo(0.72 + i * 0.045, 0.6, 0.99, 0.2 + i * 0.09);
      x.stroke();
    }
    x.globalAlpha = 1;
  },
  Aurora(x, r) {
    const g = grd(x, 0, 0, 1, 0, [0, '#0d2430'], [1, '#071219']);
    x.fillStyle = g;
    x.fillRect(0, 0, 1, 1);
    x.globalCompositeOperation = 'lighter';
    for (const [c, o, h] of [
      ['60,230,170', 0.0, 0.5],
      ['40,190,190', 0.05, 0.4],
      ['120,90,230', 0.11, 0.45],
      ['200,80,190', 0.18, 0.3]
    ]) {
      for (let i = 0; i < 260; i++) {
        const t = i / 260,
          a = 0.26 + o + t * 0.72,
          b = 0.72 - t * 0.52 + Math.sin(t * 9 + o * 30) * 0.07;
        x.fillStyle = grd(
          x,
          0,
          b - h * (0.35 + t),
          0,
          b + 0.05,
          [0, `rgba(${c},0)`],
          [0.85, `rgba(${c},${0.32 * smooth(0, 0.25, t) * (0.6 + 0.4 * Math.sin(i * 0.9 + o * 9))})`],
          [1, `rgba(${c},0)`]
        );
        x.fillRect(a, b - h * (0.35 + t), 0.0031, h * (0.35 + t) + 0.05);
      }
    }
    x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 120; i++) {
      x.fillStyle = '#ffffffaa';
      el(x, 0.3 + r() * 0.7, r() * 0.5, 0.00025 + r() * 0.0005);
    }
  },
  'Jet Age'(x) {
    x.fillStyle = '#cfd4d8';
    x.fillRect(0, 0.7, 1.1, 0.4);
    x.fillStyle = grd(x, 0, 0.7, 0, 1, [0, '#e9edf0'], [0.5, '#b9c0c6'], [1, '#8f979e']);
    x.fillRect(0, 0.7, 1.1, 0.4);
    for (const [c, a, b] of [
      ['#7a2f16', 0.475, 0.5],
      ['#d6552b', 0.5, 0.6],
      ['#f29a3c', 0.6, 0.635],
      ['#ffd27a', 0.635, 0.66]
    ]) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0.02, 0.6);
      x.quadraticCurveTo(0.06, a, 0.14, a);
      x.lineTo(0.8, a);
      x.quadraticCurveTo(0.92, a, 0.985, a - 0.24);
      x.lineTo(0.985, b - 0.24);
      x.quadraticCurveTo(0.92, b, 0.8, b);
      x.lineTo(0.14, b);
      x.quadraticCurveTo(0.06, b, 0.02, 0.6);
      x.fill();
    }
  },
  Confetti(x, r) {
    belly_(x, '#12307a', 0.88, 0.55);
    sweep(x, '#12307a', 0.1, 0.62, 0.78);
    const C = ['#ff6f61', '#ffd23f', '#ffffff', '#1fb5a3', '#12307a'];
    for (let i = 0; i < 170; i++) {
      const t = Math.pow(r(), 0.7),
        a = 0.36 + t * 0.6,
        b = r();
      if (r() > smooth(0.33, 0.62, a)) continue;
      x.save();
      x.translate(a, b);
      x.scale(1, 8);
      x.rotate(r() * 6.3);
      const s = 0.004 + r() * 0.006;
      x.fillStyle = x.strokeStyle = C[(r() * (a > 0.7 ? 4 : 5)) | 0];
      x.lineWidth = s * 0.35;
      const k = (r() * 5) | 0;
      x.beginPath();
      if (k == 0) (x.arc(0, 0, s * 0.7, 0, 7), x.fill());
      else if (k == 1) (x.arc(0, 0, s * 0.7, 0, 7), x.stroke());
      else if (k == 2) x.fillRect(-s, -s * 0.25, s * 2, s * 0.5);
      else if (k == 3) (x.moveTo(0, -s), x.lineTo(s * 0.9, s * 0.6), x.lineTo(-s * 0.9, s * 0.6), x.fill());
      else {
        x.moveTo(-s * 1.4, 0);
        for (let q = 0; q < 5; q++) x.lineTo(-s * 1.4 + (q + 0.5) * s * 0.6, q % 2 ? s * 0.4 : -s * 0.4);
        x.stroke();
      }
      x.restore();
    }
  },
  Reef(x, r) {
    belly_(x, '#0f7f93', 0.84, 0.7);
    x.fillStyle = grd(x, 0.5, 0, 1, 0, [0, '#7fd6d0'], [0.4, '#22a3ad'], [1, '#0f7f93']);
    x.beginPath();
    x.moveTo(0.52, 1.01);
    x.bezierCurveTo(0.62, 0.6, 0.66, 0.7, 0.72, 0.35);
    x.bezierCurveTo(0.75, 0.2, 0.77, 0.1, 0.79, -0.02);
    x.lineTo(1.2, -0.02);
    x.lineTo(1.2, 1.01);
    x.fill();
    const br = (a, b, an, l, w, c, d) => {
      if (d < 0) return;
      const X = a + (Math.cos(an) * l) / 8,
        Y = b - Math.sin(an) * l;
      x.strokeStyle = c;
      x.lineWidth = w;
      x.lineCap = 'round';
      x.save();
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(X, Y);
      x.stroke();
      x.restore();
      for (const s of [-1, 1]) br(X, Y, an + s * (0.35 + r() * 0.4), l * 0.76, w * 0.72, c, d - 1);
    };
    for (const [a, c] of [
      [0.6, '#ff7d6b'],
      [0.69, '#ffb09f'],
      [0.78, '#ff7d6b'],
      [0.88, '#ffd9b8'],
      [0.95, '#ff9d8a']
    ])
      br(a, 1.02, 1.5 + r() * 0.2, 0.24, 0.0075, c, 5);
    x.fillStyle = '#ffffff90';
    for (let i = 0; i < 40; i++) el(x, 0.55 + r() * 0.43, r(), 0.0008 + r() * 0.002);
  },
  Seigaiha(x) {
    belly_(x, '#1f2f6b', 0.88, 0.5);
    x.save();
    x.beginPath();
    x.moveTo(0.54, 1.01);
    x.bezierCurveTo(0.64, 0.7, 0.7, 0.45, 0.745, -0.02);
    x.lineTo(1.2, -0.02);
    x.lineTo(1.2, 1.01);
    x.clip();
    x.fillStyle = '#1f2f6b';
    x.fillRect(0.5, 0, 0.6, 1);
    const R = 0.024;
    for (let j = 0; j < 24; j++)
      for (let i = 0; i < 24; i++) {
        const a = 0.52 + i * R * 2 + (j % 2) * R,
          b = j * R * 8 * 0.5 - 0.05,
          t = smooth(0.55, 1, a);
        [
          [1, '#f7f8fb'],
          [0.86, '#3d57b5'],
          [0.66, '#e6ebfa'],
          [0.52, '#5b78d6'],
          [0.34, '#f7f8fb'],
          [0.18, '#d9b56a']
        ].forEach(([k, c], q) => {
          x.fillStyle = q % 2 && t > 0.5 ? '#1f2f6b' : c;
          x.beginPath();
          x.ellipse(a, b + R * 8, R * k, R * 8 * k, 0, Math.PI, 0);
          x.fill();
        });
      }
    x.restore();
    x.strokeStyle = '#d9b56a';
    x.lineWidth = 0.004;
    x.beginPath();
    x.moveTo(0.54, 1.01);
    x.bezierCurveTo(0.64, 0.7, 0.7, 0.45, 0.745, -0.02);
    x.stroke();
  },
  Dune(x) {
    belly_(x, '#a8541f', 0.87, 0.5);
    const C = ['#f6dcae', '#edc384', '#e2a55c', '#d1843c', '#b9652a', '#9c4a1c', '#8c3f17'];
    C.forEach((c, i) => {
      const o = i * 0.045;
      x.fillStyle = grd(x, 0, 0.2, 0, 1, [0, c], [1, new T.Color(c).multiplyScalar(0.82).getStyle()]);
      x.beginPath();
      x.moveTo(0.42 + o, 1.01);
      x.bezierCurveTo(0.52 + o, 0.78 + Math.sin(i) * 0.04, 0.58 + o, 0.86, 0.66 + o, 0.62);
      x.bezierCurveTo(0.7 + o, 0.48, 0.72 + o, 0.3, 0.74 + o * 0.9, -0.02);
      x.lineTo(1.2, -0.02);
      x.lineTo(1.2, 1.01);
      x.fill();
    });
  },
  Circuit(x, r) {
    x.fillStyle = grd(x, 0.3, 0, 1, 0, [0, '#23272c'], [1, '#121417']);
    x.fillRect(0, 0, 1.1, 1);
    for (let i = 0; i < 64; i++) {
      let a = 0.36 + r() * 0.2,
        b = r();
      const c = r() < 0.7 ? '#b8ff3c' : '#3ce0ff';
      x.strokeStyle = c;
      x.globalAlpha = 0.35 + r() * 0.65;
      x.lineWidth = 0.0016;
      x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(a, b);
      while (a < 1.02) {
        const l = 0.02 + r() * 0.09;
        a += l;
        x.lineTo(a, b);
        if (r() < 0.6) {
          const q = (r() < 0.5 ? -1 : 1) * (0.04 + r() * 0.1);
          a += Math.abs(q) / 8;
          b += q;
          x.lineTo(a, b);
        }
        if (r() < 0.12) break;
      }
      x.stroke();
      x.fillStyle = c;
      el(x, Math.min(a, 1), b, 0.0026);
    }
    x.globalAlpha = 1;
    x.fillStyle = '#b8ff3c';
    x.fillRect(0.05, 0.695, 0.55, 0.012);
  },
  'Delta White'(x) {
    x.fillStyle = '#d5dbe1';
    x.fillRect(0.16, 0.5, 0.62, 0.0035);
  },
  Meridian(x) {
    x.fillStyle = '#0d5561';
    x.beginPath();
    x.moveTo(0.12, 0.6);
    x.bezierCurveTo(0.4, 0.595, 0.62, 0.59, 0.8, 0.3);
    x.lineTo(0.9, -0.02);
    x.lineTo(1.1, -0.02);
    x.lineTo(1.1, 0.5);
    x.bezierCurveTo(0.8, 0.66, 0.5, 0.625, 0.12, 0.6);
    x.fill();
    x.strokeStyle = '#c69a45';
    x.lineWidth = 0.007;
    x.beginPath();
    x.moveTo(0.12, 0.615);
    x.bezierCurveTo(0.5, 0.645, 0.8, 0.69, 1.02, 0.53);
    x.stroke();
  },
  Seventies(x) {
    for (const [c, a, b] of [
      ['#6b2f14', 0.52, 0.55],
      ['#c2461c', 0.55, 0.585],
      ['#e0672a', 0.585, 0.62],
      ['#f2a33c', 0.62, 0.655]
    ]) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0.085, 0.585);
      x.quadraticCurveTo(0.11, a, 0.16, a);
      x.lineTo(0.7, a);
      x.bezierCurveTo(0.78, a, 0.82, a - 0.25, 0.87, a - 0.62);
      x.lineTo(0.87 + 0.035, b - 0.62);
      x.bezierCurveTo(0.85, b - 0.25, 0.8, b, 0.7, b);
      x.lineTo(0.16, b);
      x.quadraticCurveTo(0.11, b, 0.085, 0.585);
      x.fill();
    }
  },
  Stratosphere(x, r) {
    x.fillStyle = grd(x, 0.45, 0, 1, 0, [0, '#fcfdff00'], [0.3, '#a9c4f5'], [0.6, '#2b59c9'], [0.85, '#101d4a'], [1, '#0a1230']);
    x.fillRect(0.45, 0, 0.6, 1);
    for (let i = 0; i < 160; i++) {
      const a = 0.68 + r() * 0.32;
      x.fillStyle = '#fff';
      x.globalAlpha = smooth(0.68, 0.85, a) * r();
      el(x, a, r(), 0.0002 + r() * r() * 0.0008, 19);
    }
    x.globalAlpha = 1;
  },
  'Mach Heat'(x) {
    x.fillStyle = grd(x, 0, 0, 0.3, 0, [0, '#ff5a1f'], [0.35, '#ffb06e'], [1, '#fffdfb00']);
    x.fillRect(0, 0, 0.3, 1);
    [
      ['#ffcf8a', 0],
      ['#ff9a3c', 0.03],
      ['#ff5a1f', 0.06],
      ['#d22b1a', 0.09],
      ['#7d1512', 0.125]
    ].forEach(([c, o]) => poly_(x, c, 0.6 + o, 1.01, 0.8 + o, -0.02, 1.2, -0.02, 1.2, 1.01));
  }
});
Object.assign(finArt, {
  Jacaranda(x) {
    x.fillStyle = grd(x, 0, 1, 1, 0, [0, '#7d53b8'], [1, '#45286e']);
    x.fillRect(0, 0, 1, 1);
    const fl = (a, b, s, c) => {
      x.save();
      x.translate(a, b);
      x.fillStyle = c;
      for (let k = 0; k < 5; k++) {
        x.rotate(1.2566);
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(-s * 0.62, s * 0.5, -s * 0.45, s * 1.15, 0, s);
        x.bezierCurveTo(s * 0.45, s * 1.15, s * 0.62, s * 0.5, 0, 0);
        x.fill();
      }
      x.fillStyle = '#fff0b8';
      x.beginPath();
      x.arc(0, 0, s * 0.2, 0, 7);
      x.fill();
      x.restore();
    };
    fl(0.72, 0.62, 0.27, '#c9a6f0');
    fl(0.9, 0.28, 0.15, '#e5d6f8');
    fl(0.42, 0.9, 0.14, '#e5d6f8');
  },
  Monsoon(x) {
    x.fillStyle = grd(x, 0, 1, 1, 0, [0, '#1c8c8c'], [1, '#0d262c']);
    x.fillRect(0, 0, 1, 1);
    x.lineCap = 'round';
    for (let i = 0; i < 13; i++) {
      x.strokeStyle = i % 4 == 1 ? '#ff8a3c' : i % 2 ? '#6fd0c9' : '#dff3f1';
      x.lineWidth = 0.022;
      const a = 0.22 + i * 0.075;
      x.beginPath();
      x.moveTo(a + 0.1, 0.08 + ((i * 37) % 50) / 100);
      x.lineTo(a - 0.04, 0.34 + ((i * 37) % 50) / 100);
      x.stroke();
    }
  },
  Prairie(x) {
    x.fillStyle = grd(x, 0, 0, 0, 1, [0, '#8fc4dc'], [0.55, '#f7e2ad'], [1, '#e9b44c']);
    x.fillRect(0, 0, 1, 1);
    for (let i = 0; i < 5; i++) {
      const a = 0.36 + i * 0.15,
        h = 0.3 + ((i * 3) % 4) * 0.06;
      x.strokeStyle = '#7a4a1e';
      x.lineWidth = 0.014;
      x.beginPath();
      x.moveTo(a, 1.02);
      x.quadraticCurveTo(a, 0.6, a + 0.05, 1 - h * 1.6);
      x.stroke();
      for (let k = 0; k < 7; k++)
        for (const s of [-1, 1]) {
          x.fillStyle = k % 2 ? '#c9822c' : '#a8641e';
          x.beginPath();
          x.ellipse(a + 0.045 + s * 0.026, 1 - h * 1.6 + k * 0.045, 0.016, 0.034, s * 0.55, 0, 7);
          x.fill();
        }
    }
  },
  Aurora(x) {
    x.fillStyle = '#081820';
    x.fillRect(0, 0, 1, 1);
    x.globalCompositeOperation = 'lighter';
    for (const [c, o] of [
      ['60,230,170', 0],
      ['60,160,230', 0.12],
      ['190,90,220', 0.24]
    ])
      for (let i = 0; i < 120; i++) {
        const t = i / 120,
          b = 0.95 - t * 0.6 + Math.sin(t * 7 + o * 20) * 0.09 - o * 0.5;
        x.fillStyle = grd(x, 0, b - 0.5, 0, b, [0, `rgba(${c},0)`], [1, `rgba(${c},.34)`]);
        x.fillRect(t, b - 0.5, 0.012, 0.5);
      }
    x.globalCompositeOperation = 'source-over';
  },
  'Jet Age'(x) {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 1, 1);
    x.fillStyle = '#d6552b';
    x.beginPath();
    x.arc(0.68, 0.52, 0.27, 0, 7);
    x.fill();
    x.fillStyle = '#fffaf0';
    x.beginPath();
    x.arc(0.68, 0.52, 0.1, 0, 7);
    x.fill();
    x.strokeStyle = '#7a2f16';
    x.lineWidth = 0.035;
    x.beginPath();
    x.ellipse(0.68, 0.52, 0.42, 0.13, -0.5, 0, 7);
    x.stroke();
    x.fillStyle = '#f29a3c';
    x.fillRect(0, 0.9, 1, 0.05);
    x.fillStyle = '#7a2f16';
    x.fillRect(0, 0.95, 1, 0.06);
  },
  Confetti(x) {
    x.fillStyle = '#12307a';
    x.fillRect(0, 0, 1, 1);
    x.fillStyle = '#ff6f61';
    x.beginPath();
    x.arc(0.86, 0.24, 0.2, 0, 7);
    x.fill();
    x.fillStyle = '#ffd23f';
    x.beginPath();
    x.moveTo(0.34, 0.98);
    x.lineTo(0.62, 0.46);
    x.lineTo(0.86, 0.98);
    x.fill();
    x.strokeStyle = '#bff0df';
    x.lineWidth = 0.05;
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(0.42, 0.44);
    for (let i = 0; i < 6; i++) x.lineTo(0.48 + i * 0.1, i % 2 ? 0.46 : 0.36);
    x.stroke();
    x.fillStyle = '#fff';
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        x.beginPath();
        x.arc(0.8 + i * 0.06, 0.62 + j * 0.06, 0.014, 0, 7);
        x.fill();
      }
  },
  Reef(x) {
    x.fillStyle = grd(x, 0, 0, 0, 1, [0, '#0b5f70'], [1, '#35b3b5']);
    x.fillRect(0, 0, 1, 1);
    const r = rng(9),
      br = (a, b, an, l, w, c, d) => {
        if (d < 0) return;
        const X = a + Math.cos(an) * l,
          Y = b - Math.sin(an) * l;
        x.strokeStyle = c;
        x.lineWidth = w;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(X, Y);
        x.stroke();
        for (const s of [-1, 1]) br(X, Y, an + s * (0.32 + r() * 0.3), l * 0.8, w * 0.74, c, d - 1);
      };
    br(0.58, 1.05, 1.35, 0.23, 0.07, '#ff7d6b', 5);
    br(0.92, 1.05, 1.7, 0.15, 0.05, '#ffd9b8', 5);
  },
  Seigaiha(x) {
    x.fillStyle = '#1f2f6b';
    x.fillRect(0, 0, 1, 1);
    const R = 0.13;
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 6; i++) {
        const a = i * R * 2 + (j % 2) * R,
          b = j * R * 0.52 + 0.1;
        [
          [1, '#f7f8fb'],
          [0.86, '#1f2f6b'],
          [0.62, '#8ea3e6'],
          [0.46, '#1f2f6b'],
          [0.24, '#d9b56a']
        ].forEach(([k, c]) => {
          x.fillStyle = c;
          x.beginPath();
          x.arc(a, b + R, R * k, Math.PI, 0);
          x.fill();
        });
      }
  },
  Dune(x) {
    x.fillStyle = grd(x, 0, 0, 0, 1, [0, '#5e2710'], [1, '#c9742f']);
    x.fillRect(0, 0, 1, 1);
    const st = (a, b, R, n, c, w) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.beginPath();
      for (let i = 0; i <= n * 2; i++) {
        const an = (i / n) * Math.PI,
          q = i % 2 ? R * 0.62 : R;
        x[i ? 'lineTo' : 'moveTo'](a + Math.cos(an) * q, b + Math.sin(an) * q);
      }
      x.closePath();
      x.stroke();
    };
    for (const [R, c] of [
      [0.4, '#e8c27a'],
      [0.31, '#fffaf2'],
      [0.21, '#e8c27a'],
      [0.11, '#fffaf2']
    ])
      st(0.7, 0.52, R, 8, c, 0.018);
  },
  Circuit(x) {
    x.fillStyle = '#16191c';
    x.fillRect(0, 0, 1, 1);
    x.fillStyle = '#b8ff3c';
    x.beginPath();
    x.moveTo(0.86, 0.1);
    x.lineTo(0.44, 0.62);
    x.lineTo(0.68, 0.62);
    x.lineTo(0.52, 0.98);
    x.lineTo(1.0, 0.44);
    x.lineTo(0.76, 0.44);
    x.closePath();
    x.fill();
    x.strokeStyle = '#3ce0ff';
    x.lineWidth = 0.012;
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.moveTo(0.1 + i * 0.06, 1);
      x.lineTo(0.3 + i * 0.06, 0.78 - i * 0.05);
      x.lineTo(0.42 + i * 0.03, 0.78 - i * 0.05);
      x.stroke();
    }
  },
  'Delta White'(x) {
    x.fillStyle = '#fbfcfd';
    x.fillRect(0, 0, 1, 1);
  },
  Meridian(x) {
    x.fillStyle = grd(x, 0, 1, 1, 0, [0, '#11707f'], [1, '#083a44']);
    x.fillRect(0, 0, 1, 1);
    x.strokeStyle = '#c69a45';
    for (let i = 0; i < 7; i++) {
      x.lineWidth = 0.016;
      x.beginPath();
      x.ellipse(0.74, 0.6, Math.abs(Math.cos(i * 0.45)) * 0.24 + 0.002, 0.3, 0, 0, 7);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(0.5, 0.6);
    x.lineTo(0.98, 0.6);
    x.stroke();
  },
  Seventies(x) {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 1, 1);
    ['#6b2f14', '#c2461c', '#e0672a', '#f2a33c'].forEach((c, i) =>
      poly_(x, c, 0.1 + i * 0.13, 1.01, 0.62 + i * 0.13, -0.01, 0.75 + i * 0.13, -0.01, 0.23 + i * 0.13, 1.01)
    );
  },
  Stratosphere(x) {
    x.fillStyle = grd(x, 0, 1, 0.6, 0, [0, '#2b59c9'], [1, '#0a1230']);
    x.fillRect(0, 0, 1, 1);
    const r = rng(4);
    x.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) {
      x.globalAlpha = 0.3 + r() * 0.7;
      x.beginPath();
      x.arc(r(), r() * 0.9, 0.002 + r() * 0.007, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    x.strokeStyle = '#a9c4f5';
    x.lineWidth = 0.03;
    x.beginPath();
    x.arc(0.4, 1.35, 0.85, -1.7, -0.5);
    x.stroke();
  },
  'Mach Heat'(x) {
    x.fillStyle = '#7d1512';
    x.fillRect(0, 0, 1, 1);
    [
      ['#d22b1a', 0.0],
      ['#ff5a1f', 0.14],
      ['#ff9a3c', 0.28],
      ['#ffcf8a', 0.4]
    ].forEach(([c, o]) => poly_(x, c, 0.3 + o, 1.01, 0.95 + o * 0.4, 0.2 + o * 0.4, 0.95 + o * 0.4, 0.34 + o * 0.45, 0.62 + o, 1.01));
  }
});
