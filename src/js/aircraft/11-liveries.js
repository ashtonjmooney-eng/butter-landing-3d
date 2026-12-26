// ---------- liveries ----------
const LIV = [
  {
    n: 'Ocean',
    t: 'OCEANIC',
    base: '#f5f8fb',
    belly: '#0a3d62',
    eng: '#0a3d62',
    ring: '#6fd3e3',
    tip: '#1487b8',
    tc: '#0a3d62',
    font: '800 100px "Segoe UI",Arial,sans-serif',
    ls: 16,
    reg: 'VH-OCN',
    fin: '#0a3d62'
  },
  {
    n: 'Sunset',
    t: 'Solara',
    base: '#fff8ef',
    belly: '#c8323c',
    eng: '#f0693a',
    ring: '#f9b23c',
    tip: '#f9b23c',
    tc: '#c8323c',
    font: 'italic 900 118px "Trebuchet MS",Arial,sans-serif',
    ls: 0,
    reg: 'VH-SLR',
    fin: '#c8323c'
  },
  {
    n: 'Emerald',
    t: 'Verdant',
    base: '#f7f8f4',
    belly: '#dfe4dc',
    eng: '#0b4f3c',
    ring: '#c9a95b',
    tip: '#159a6c',
    tc: '#0b4f3c',
    font: '700 118px Georgia,serif',
    ls: 3,
    reg: 'VH-VDT',
    fin: '#0b4f3c'
  },
  {
    n: 'Midnight',
    t: 'NOCTIS',
    base: '#101a33',
    belly: '#0b1226',
    eng: '#101a33',
    ring: '#c9a227',
    tip: '#c9a227',
    tc: '#e8cf7a',
    font: '500 100px "Segoe UI",Arial,sans-serif',
    ls: 34,
    reg: 'VH-NCT',
    fin: '#0b1226'
  },
  {
    n: 'Candy',
    t: 'popair',
    base: '#ffffff',
    belly: '#f1ecfa',
    eng: '#e0457b',
    eng2: '#6b3fc4',
    ring: '#45c7d8',
    tip: '#45c7d8',
    tc: '#6b3fc4',
    font: '900 128px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif',
    ls: -2,
    reg: 'VH-POP',
    fin: '#6b3fc4'
  }
];
const art = {
  // drawn in unit space: x 0 nose..1 tail, y 0 crown..1 keel. k: the fin continues the same bands
  Ocean(x) {
    for (const [c, o] of [
      ['#0a3d62', 0],
      ['#1487b8', 0.05],
      ['#6fd3e3', 0.085]
    ]) {
      x.fillStyle = c;
      x.globalAlpha = 1;
      x.beginPath();
      x.moveTo(0.4 + o * 1.6, 1);
      x.bezierCurveTo(0.56 + o, 0.9, 0.6 + o, 0.72, 0.68 + o * 0.8, 0.45);
      x.bezierCurveTo(0.72 + o * 0.8, 0.25, 0.76 + o * 0.6, 0.3, 0.8 + o * 0.5, -0.02);
      x.lineTo(1.1, -0.02);
      x.lineTo(1.1, 1);
      x.fill();
    }
    x.fillStyle = '#0a3d62';
    x.beginPath();
    x.moveTo(0.62, 1);
    x.bezierCurveTo(0.78, 0.9, 0.8, 0.6, 0.9, -0.02);
    x.lineTo(1.1, 0);
    x.lineTo(1.1, 1);
    x.fill();
    x.fillStyle = '#0a3d62';
    x.beginPath();
    x.moveTo(0, 1);
    x.lineTo(0, 0.93);
    x.bezierCurveTo(0.2, 0.8, 0.4, 0.84, 0.7, 0.78);
    x.lineTo(0.8, 1);
    x.fill();
  },
  Sunset(x) {
    [
      ['#f9b23c', 0],
      ['#f7913b', 0.045],
      ['#f0693a', 0.09],
      ['#dd4a3b', 0.135],
      ['#c8323c', 0.18]
    ].forEach(([c, o]) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0.46 + o, 1);
      x.quadraticCurveTo(0.66 + o, 0.75, 0.76 + o, -0.02);
      x.lineTo(1.2, -0.02);
      x.lineTo(1.2, 1);
      x.fill();
    });
    x.fillStyle = '#c8323c';
    x.beginPath();
    x.moveTo(0.02, 1);
    x.bezierCurveTo(0.1, 0.84, 0.4, 0.86, 0.52, 0.8);
    x.lineTo(0.66, 1);
    x.fill();
  },
  Emerald(x) {
    const p = o => {
      x.beginPath();
      x.moveTo(0.58 + o, 1);
      x.bezierCurveTo(0.58 + o, 0.6, 0.72 + o, 0.55, 0.74 + o, -0.02);
      x.lineTo(1.2, -0.02);
      x.lineTo(1.2, 1);
      x.fill();
    };
    x.fillStyle = '#c9a95b';
    p(0);
    x.fillStyle = '#159a6c';
    p(0.007);
    x.fillStyle = '#0f7a58';
    p(0.05);
    x.fillStyle = '#0b4f3c';
    p(0.1);
    x.fillStyle = '#dfe4dc';
    x.fillRect(0, 0.86, 0.585, 0.2);
  },
  Midnight(x, r) {
    const g = x.createLinearGradient(0, 0, 1, 0);
    g.addColorStop(0.35, '#1e2f5c00');
    g.addColorStop(1, '#2b3f7a');
    x.fillStyle = g;
    x.fillRect(0, 0, 1, 1);
    x.fillStyle = '#c9a227';
    x.beginPath();
    x.moveTo(0.07, 0.565);
    x.bezierCurveTo(0.4, 0.575, 0.7, 0.57, 0.985, 0.3);
    x.lineTo(0.985, 0.34);
    x.bezierCurveTo(0.7, 0.6, 0.4, 0.592, 0.07, 0.565);
    x.fill();
    for (let i = 0; i < 150; i++) {
      const q = 0.5 + r() * 0.48,
        h = r() * 0.95,
        s = 0.00022 + r() * r() * 0.0008;
      x.fillStyle = r() < 0.2 ? '#e8d9a0' : '#ffffffcc';
      x.beginPath();
      x.ellipse(q, h, s, s * 6, 0, 0, 7);
      x.fill();
    }
  },
  Candy(x) {
    for (const [c, a, b, e] of [
      ['#45c7d8', 0.5, 0.62, 0.12],
      ['#e0457b', 0.58, 0.7, 0.13],
      ['#6b3fc4', 0.67, 0.78, 0.3]
    ]) {
      x.globalAlpha = 0.88;
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(a, 1.02);
      x.bezierCurveTo(a + 0.12, 0.8, b - 0.03, 0.5, b + 0.02, -0.02);
      x.lineTo(b + e, -0.02);
      x.bezierCurveTo(b + e - 0.05, 0.5, a + e + 0.08, 0.7, a + e - 0.03, 1.02);
      x.fill();
    }
    x.globalAlpha = 1;
  }
};
const finArt = {
  // unit space: x 0 leading..1 trailing (planar), y 0 top..1 root
  Ocean(x) {
    x.lineCap = 'round';
    [
      ['#1487b8', 0, 0.12],
      ['#6fd3e3', 0.17, 0.085],
      ['#f5f8fb', 0.29, 0.05]
    ].forEach(([c, o, w]) => {
      x.strokeStyle = c;
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(0.1, 1.02 + o * 0.4);
      x.bezierCurveTo(0.45, 0.98 + o * 0.2, 0.62, 0.72 + o, 0.72, 0.3 + o);
      x.bezierCurveTo(0.76, 0.16 + o, 0.9, 0.12 + o, 1.02, 0.26 + o);
      x.stroke();
    });
  },
  Sunset(x) {
    const g = x.createLinearGradient(0, 0, 0, 1);
    g.addColorStop(0, '#8f1f38');
    g.addColorStop(1, '#e2513a');
    x.fillStyle = g;
    x.fillRect(0, 0, 1, 1);
    x.fillStyle = '#f9b23c';
    x.beginPath();
    x.ellipse(0.72, 0.72, 0.3, 0.4, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = '#d9453a';
    for (let i = 0; i < 4; i++) x.fillRect(0.3, 0.44 + i * 0.075, 1, 0.012 + i * 0.006);
    x.fillStyle = '#fff8ef';
    for (let i = 0; i < 3; i++) x.fillRect(0, 0.76 + i * 0.09, 1, 0.035);
  },
  Emerald(x) {
    const leaf = (a, b, c, d, e) => {
      x.fillStyle = e;
      x.beginPath();
      x.moveTo(a, b);
      x.quadraticCurveTo(c, b - 0.05, c, d);
      x.quadraticCurveTo(a + 0.02, d + 0.04, a, b);
      x.fill();
    };
    x.fillStyle = '#0f6a4d';
    x.beginPath();
    x.moveTo(0.2, 1);
    x.lineTo(0.8, 0);
    x.lineTo(1, 0);
    x.lineTo(1, 1);
    x.fill();
    leaf(0.4, 0.95, 0.95, 0.42, '#159a6c');
    leaf(0.55, 0.8, 0.97, 0.12, '#5fc79a');
    x.strokeStyle = '#c9a95b';
    x.lineWidth = 0.014;
    x.beginPath();
    x.moveTo(0.36, 1);
    x.quadraticCurveTo(0.66, 0.7, 0.93, 0.14);
    x.stroke();
  },
  Midnight(x) {
    x.strokeStyle = '#c9a227';
    for (let i = 0; i < 7; i++) {
      x.lineWidth = 0.022 - i * 0.0025;
      x.beginPath();
      x.ellipse(0.7 + i * 0.026, 0.52 - i * 0.012, 0.25 - i * 0.026, 0.3 - i * 0.03, 0, 0.5, 5.4);
      x.stroke();
    }
    x.fillStyle = '#e8d9a0';
    for (const [a, b, s] of [
      [0.8, 0.42, 0.016],
      [0.88, 0.62, 0.01],
      [0.72, 0.6, 0.008],
      [0.9, 0.25, 0.012]
    ]) {
      x.beginPath();
      x.ellipse(a, b, s, s * 1.2, 0, 0, 7);
      x.fill();
    }
  },
  Candy(x) {
    x.lineWidth = 0.075;
    for (const [c, a, b] of [
      ['#45c7d8', 0.66, 0.68],
      ['#ffffff', 0.82, 0.68],
      ['#ff7fae', 0.76, 0.42]
    ]) {
      x.strokeStyle = c;
      x.globalAlpha = 0.95;
      x.beginPath();
      x.ellipse(a, b, 0.12, 0.17, 0, 0, 7);
      x.stroke();
    }
    x.globalAlpha = 1;
  }
};
