// ---------- the two four-engined giants: Airbus A380-800 and Boeing 747-400 ----------
// Every number comes from the makers' airport planning documents (Airbus AC_A380, Boeing D6-58326-1) or was measured on their scale drawings.
// z = 0 lies midway between the wing gear and the body gear. SPEC gets these two after the F-14 (tomcat/23-model.js): they are types 5 and 6.
// body tables: [metres from the nose, top, bottom, half width, height of the widest point, how far the shoulders are drawn in]
const BODY = {
  A380: [
    [14, 10.78, 2.22, 3.57, 6.3, 0],
    [44.5, 10.78, 2.22, 3.57, 6.3, 0],
    [47.7, 10.78, 2.37, 3.55, 6.42, 0],
    [49.9, 10.77, 2.76, 3.5, 6.6, 0],
    [53.7, 10.72, 3.46, 3.26, 6.95, 0],
    [55.6, 10.58, 3.82, 3.05, 7.12, 0],
    [59.3, 10.2, 4.62, 2.45, 7.4, 0],
    [63.06, 9.77, 5.47, 1.88, 7.65, 0],
    [67, 9.32, 6.45, 1.2, 7.9, 0],
    [69.2, 9.05, 7.1, 0.72, 8.1, 0],
    [70, 8.84, 7.48, 0.5, 8.18, 0],
    [70.4, 8.5, 7.95, 0.28, 8.22, 0]
  ],
  // the hump ends over the wing: its roof comes down 0.85 m and the narrow shoulders become a round tube
  B747: [
    [14, 10.12, 2.05, 3.25, 5.5, 0.13],
    [20, 10.12, 2.05, 3.25, 5.5, 0.13],
    [23, 10.05, 2.05, 3.25, 5.5, 0.12],
    [25.7, 9.84, 2.05, 3.25, 5.52, 0.08],
    [27.4, 9.57, 2.05, 3.25, 5.54, 0.04],
    [29, 9.3, 2.05, 3.25, 5.56, 0.01],
    [30.2, 9.25, 2.06, 3.25, 5.58, 0],
    [42, 9.25, 2.2, 3.25, 5.7, 0],
    [47.2, 9.25, 2.5, 3.2, 5.85, 0],
    [50, 9.25, 3.05, 3.08, 6.05, 0],
    [52.9, 9.25, 3.72, 2.87, 6.4, 0],
    [57, 9.26, 4.64, 2.45, 6.95, 0],
    [62, 9.3, 5.78, 1.8, 7.55, 0],
    [66, 9.4, 6.68, 1.15, 8.05, 0],
    [67.6, 9.38, 7.05, 0.85, 8.2, 0],
    [68.3, 9.1, 7.42, 0.6, 8.27, 0],
    [68.63, 8.7, 7.9, 0.33, 8.3, 0]
  ]
};
const jumboSec = (S, s) => {
  if (s < S.nose.len) return noseSect(S, Math.max(0, s));
  const [top, bot, hw, ym, k] = tcAt(BODY[S.id], s);
  return { yc: (top + bot) / 2, hh: (top - bot) / 2, hw, ym, ht: top - ym, hb: ym - bot, k, j: S.nose.j || 0 };
};
const JUMBO = [
  {
    id: 'A380',
    name: 'A380-800',
    L: 70.4,
    nz: -35.215,
    hw: 3.57,
    hh: 4.28,
    yc: 6.5,
    ym: 6.3,
    nl: 11,
    drop: 1.73,
    eye: [7.2, 3.3], // the pilots' eyes: height, metres from the nose
    ts: 41,
    endY: 8.22,
    endR: 0.38,
    sec: jumboSec,
    win: 0.637,
    winY: 6.16,
    winS: [7.95, 52.3],
    doors: [
      [6.32, 1.18, 2.1],
      [16.5, 1.18, 2.1],
      [32.68, 1.18, 2.1],
      [44.74, 1.18, 2.1],
      [53.63, 1.18, 2.1]
    ],
    // the upper deck: height of its windows, where they run, its doors
    up: {
      y: 8.95,
      s: [13.1, 53.6],
      doors: [
        [20.94, 1.18, 2.1],
        [40.3, 1.18, 2.1],
        [49.19, 1.18, 2.1]
      ]
    },
    cargo: [
      [11.73, 2.8],
      [48.07, 2.8]
    ],
    wing: [
      [3, 3.72, -16.57, 18.05, 0.128],
      [13.7, 5.25, -6.97, 11.6, 0.108],
      [20, 5.85, -2.53, 9.57, 0.1],
      [39.2, 6.92, 11.39, 4.05, 0.085],
      [39.84, 6.95, 13.99, 1.9, 0.07]
    ],
    cut: 2,
    // wing tip fence: [height from the wing, metres from the nose, chord]
    fence: [
      [-1.07, 50.8, 0.36],
      [0, 49.2, 1.95],
      [1.2, 51.54, 0.5]
    ],
    flapE: 0.645,
    spN: 8,
    fin: { y0: 9.58, y1: 24.15, r: [18.73, 12.06], t: [32.81, 4.7], dorsal: 17.9 },
    tp: { x: 15.18, y0: 7.35, y1: 8.95, r: [22.07, 9.9], t: [33.63, 3.72] },
    eng: { x: 14.8, y: 3.1, z: -12.98, r: 1.9, l: 7.4, core: 0.62 },
    eng2: { x: 25.7, y: 4.3, z: -5.27, r: 1.9, l: 7.4, core: 0.62 },
    revOut: 0, // the outer engines have no reversers
    belly: [-19.5, 11.9, 1.66, 5, 4.25],
    // wing gear: four wheels each
    track: 6.228,
    wz: -1.635,
    hip: 4.1,
    ax: 2,
    pitch: 1.7,
    tr: 0.7,
    tw: 0.53,
    sp: 1.35,
    // body gear: six wheels each, folds backward. tilt: its truck angle as a part of the wing truck's
    bg: { x: 2.632, z: 1.635, hip: 3.65, ax: 3, pitch: 1.7, sp: 1.53, dir: 1, tilt: 0.5 },
    tilt: -14, // degrees with the wheels hanging free: minus = front wheels low
    nzG: -30.245,
    nr: 0.635,
    nsp: 1.05,
    nhip: 3.2,
    ext: 0.5,
    flapT: [9.36, 13.49, 17.65, 21.87, 25.97],
    R: 1.3,
    fat: 1.12
  },
  {
    id: 'B747',
    name: '747-400',
    L: 68.63,
    nz: -33.35,
    hw: 3.25,
    hh: 4.035,
    yc: 6.085,
    ym: 5.5,
    nl: 11,
    drop: 0.66,
    eye: [8.64, 5.7],
    ts: 40,
    endY: 8.3,
    endR: 0.42,
    sec: jumboSec,
    win: 0.508,
    winY: 5.71,
    winS: [1.75, 54.3],
    doors: [
      [9.5, 1.07, 1.93],
      [18.8, 1.07, 1.93],
      [30.61, 1.07, 1.93],
      [40.74, 1.07, 1.93],
      [55.14, 1.07, 1.93]
    ],
    up: { y: 8.39, s: [9.6, 21.6], doors: [[15.2, 1.07, 1.88]] },
    cargo: [
      [13.3, 2.64],
      [45.1, 2.64]
    ],
    wing: [
      [2.7, 3.55, -12.8, 15.25, 0.134],
      [12.1, 4.42, -3.85, 9.3, 0.105],
      [15.9, 4.72, -0.55, 8.2, 0.1],
      [30.9, 5.68, 12.1, 4.1, 0.09],
      [31.32, 5.9, 12.85, 3.55, 0.09],
      [31.62, 6.3, 13.75, 2.9, 0.085],
      [32.45, 7.4, 16.2, 1.23, 0.08]
    ],
    wl: 3,
    cut: 2,
    flapE: 0.66,
    spN: 7,
    fin: { y0: 9.1, y1: 19.38, r: [21.1, 12.1], t: [33.3, 4.02], dorsal: 19.6 },
    tp: { x: 11.085, y0: 7.35, y1: 8.72, r: [24.1, 9.6], t: [33.95, 2.55] },
    eng: { x: 11.68, y: 2.33, z: -10.34, r: 1.39, l: 5.05, core: 1.15 },
    eng2: { x: 21, y: 3.2, z: -1.19, r: 1.39, l: 5.05, core: 1.15 },
    revOut: 1,
    belly: [-16.4, 7.7, 1.95, 4.35, 3.42],
    track: 5.5,
    wz: -1.535,
    hip: 3.95,
    ax: 2,
    pitch: 1.47,
    tr: 0.622,
    tw: 0.48,
    sp: 1.12,
    // body gear: four wheels each, folds forward
    bg: { x: 1.92, z: 1.535, hip: 3.45, ax: 2, pitch: 1.47, sp: 1.12, dir: -1, tilt: 0.155 },
    tilt: 52, // the outer trucks hang steeply, rear wheels low
    tkG: 0.2, // how much of that is left once the weight is on them
    nzG: -25.6,
    nr: 0.622,
    nsp: 0.91,
    nhip: 3.15,
    ext: 0.5,
    flapT: [6.1, 9, 14.9, 18.9],
    R: 1.15,
    fat: 1.1
  }
];
// noses, in the form that 16-nose.js explains
const JUMBO_NOSE = {
  A380: {
    len: 14,
    tip: 4.77,
    radome: [1.28, 1.1],
    up: s => smax(1.55 * Math.pow(s, 0.5), smin(2.03 + (s < 1.68 ? 1.35 : 0.95) * (s - 1.68), 6.01 - 0.01097 * Math.pow(Math.max(0, 14 - s), 2.277), 0.12), 0.06),
    low: s => 1.55 * Math.pow(s, 0.5) - 0.02 * smooth(1.1, 1.75, s),
    down: s => 2.55 * Math.pow(1 - Math.pow(Math.max(0, 1 - s / 14), 3), 0.47),
    wide: s => 3.57 * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - s / 14) ** 2)),
    pinch: s => 0.22 * Math.exp(-(((s - 2.5) / 0.75) ** 2)) + 0.1 * Math.exp(-(((s - 3.9) / 0.95) ** 2)),
    panes: [
      [
        [1.84, 6.92, 0.05],
        [2.35, 6.86],
        [2.76, 7.38],
        [2.3, 7.36, 0.05]
      ],
      [
        [2.5, 6.83],
        [3.14, 6.72],
        [3.15, 7.41],
        [2.88, 7.41]
      ],
      [
        [3.27, 6.71],
        [3.8, 6.79],
        [3.8, 7.21],
        [3.62, 7.4],
        [3.29, 7.41]
      ]
    ],
    zone: [1.15, 5.2],
    cuts: [1.65, 3, 4.05],
    joint: 4.75,
    pitot: [2.75, 5.3, 3.05, 4.45],
    port: [4.2, 4.7]
  },
  // the 747: the flight deck sits on top, its windows are four metres behind the tip and higher than a house
  B747: {
    len: 14,
    tip: 5.43,
    j: 2.1,
    radome: [1.72, 1.5],
    up: s => smax(1.144 * Math.pow(s, 0.547), smin(2.87 + 0.8 * (s - 4.2), 4.69 - 0.0296 * Math.pow(Math.max(0, 11 - s), 1.84), 0.1), 0.08),
    low: s => 1.144 * Math.pow(s, 0.547) - 0.08 * smooth(2.8, 4.1, s),
    down: s => 3.38 * Math.pow(1 - Math.pow(Math.max(0, 1 - s / 14), 2.4), 0.585),
    wide: s => 3.25 * Math.pow(1 - Math.pow(Math.max(0, 1 - s / 14), 1.8), 0.55 - 0.05 * Math.exp(-s / 0.8)),
    pinch: s => 0.13 * smooth(2, 11, s) + 0.07 * Math.exp(-(((s - 4.9) / 1) ** 2)),
    panes: [
      [
        [4.24, 8.32, 0.05],
        [4.74, 8.28],
        [5.2, 8.87],
        [4.86, 8.85, 0.05]
      ],
      [
        [4.88, 8.27],
        [5.48, 8.28],
        [5.5, 8.89],
        [5.33, 8.89]
      ],
      [
        [5.61, 8.28],
        [6.16, 8.31],
        [6.15, 8.68],
        [5.98, 8.86],
        [5.63, 8.89]
      ]
    ],
    zone: [3.3, 7.6],
    cuts: [3.95, 5.6, 6.6],
    joint: 7.05,
    pitot: [3.3, 5.9, 3.7, 5.1],
    port: [5.4, 5]
  }
};
