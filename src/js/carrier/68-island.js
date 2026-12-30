// ---------- carrier: the island with its bridges, masts and radars; weapons, sensors and lights along the deck edge ----------
// a row of bridge windows that lean out at the top, round four sides of a block
function cvWindows(p, x0, x1, z0, z1, y, h, o = 0.16, n = 1.15, sides = 'nesw') {
  const bar = cvM.haze,
    side = (a, b, nx, nz) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        k = Math.max(1, Math.round(L / n)),
        G = new T.Group();
      G.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
      G.rotation.y = Math.atan2(nx, nz);
      p.add(G);
      const g = add(G, Box(L, h, 0.06), cvM.win, 0, h / 2, 0.1 + o / 2);
      g.rotation.x = Math.atan2(o, h);
      for (let i = 0; i <= k; i++) {
        const m = add(G, Box(0.13, h + 0.06, 0.12), bar, -L / 2 + (i * L) / k, h / 2, 0.12 + o / 2);
        m.rotation.x = Math.atan2(o, h);
      }
      add(G, Box(L + 0.3, 0.16, 0.5), bar, 0, h + 0.06, 0.1 + o);
      add(G, Box(L + 0.1, 0.12, 0.3), bar, 0, -0.04, 0.1);
    };
  if (sides.includes('n')) side([x0, z0], [x1, z0], 0, -1);
  if (sides.includes('s')) side([x0, z1], [x1, z1], 0, 1);
  if (sides.includes('w')) side([x0, z0], [x0, z1], -1, 0);
  if (sides.includes('e')) side([x1, z0], [x1, z1], 1, 0);
}
const cvDoor = (p, x, y, z, ry) => {
  const G = new T.Group();
  G.position.set(x, y, z);
  G.rotation.y = ry;
  p.add(G);
  add(G, RSb(0.95, 1.9, 0.1, 0.12), cvM.dark, 0, 1.15, 0.04);
  add(G, RSb(0.78, 1.7, 0.08, 0.1), cvM.haze, 0, 1.15, 0.09);
  add(G, Box(0.3, 0.05, 0.05), cvM.steel, 0.15, 1.2, 0.16);
  add(G, Box(0.4, 0.12, 0.2), cvM.lamp, 0, 2.35, 0.12);
};
// a box with rounded edges
const RSb = (w, h, d, r) => memo('rsb' + [w, h, d, r], () => {
  const s = new T.Shape(),
    a = w / 2,
    b = h / 2;
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -d / 2);
});
const cvDome = (p, x, y, z, r, st = 0.6) => {
  add(p, Cyl(r * 0.62, r * 0.72, st, 16), cvM.haze, x, y + st / 2, z);
  add(p, Lathe([[r * 0.72, 0], [r * 0.95, r * 0.5], [r, r], [r * 0.86, r * 1.45], [r * 0.5, r * 1.82], [0, r * 1.95]], 24), cvM.whi, x, y + st - 0.05, z);
};
const cvLadder = (p, x, y0, y1, z, nx, nz) => {
  for (const s of [-1, 1]) add(p, Box(0.05, y1 - y0, 0.05), cvM.rail, x + nx * 0.18 + nz * s * 0.22, (y0 + y1) / 2, z + nz * 0.18 + nx * s * 0.22);
  for (let y = y0 + 0.3; y < y1; y += 0.32) add(p, Box(nz ? 0.44 : 0.04, 0.035, nz ? 0.04 : 0.44), cvM.rail, x + nx * 0.18, y, z + nz * 0.18).castShadow = false;
};
function cvIsland(p, L) {
  const [x0, x1, z0, z1] = CV.isl,
    hz = cvM.haze,
    xm = (x0 + x1) / 2,
    r = rng(63),
    blk = (a, b, c, d, y0, y1, m = hz) => add(p, Box(b - a, y1 - y0, d - c), m, (a + b) / 2, (y0 + y1) / 2, (c + d) / 2);
  // three closed decks, stepped in at the front, a slimmer block on top
  blk(x0, x1, z0, z1, 0, 8.2);
  blk(x0 + 0.6, x1 - 0.2, z0 - 3.4, z0, 0, 5.4);
  blk(x0 + 0.4, x1, z0 + 1, z1 - 6, 8.2, 11.1);
  blk(x0 + 0.4, x1 + 0.4, z0 + 1, z1 - 12, 11.1, 13.9);
  blk(x0 + 1.6, x1 - 0.6, z0 + 6, z1 - 15, 13.9, 16.4);
  blk(x0 + 1, x1 - 1, z1 - 12, z1 - 1, 8.2, 12.4);
  // flag bridge and navigation bridge, all round windows
  cvWindows(p, x0 + 0.3, x1 + 0.1, z0 + 0.9, z0 + 16, 9.25, 1.15, 0.2, 1.2, 'nwe');
  cvWindows(p, x0 + 0.3, x1 + 0.5, z0 + 0.9, z0 + 18, 12.1, 1.25, 0.26, 1.15, 'nwe');
  // primary flight control: the glass box on the aft port side from where the air boss runs the deck
  blk(x0 - 2.6, x0 + 1, z0 + 21.5, z0 + 32, 10.9, 11.7);
  cvWindows(p, x0 - 2.5, x0 + 1, z0 + 21.6, z0 + 31.9, 11.75, 1.55, 0.36, 1.05, 'nws');
  blk(x0 - 2.9, x0 + 1, z0 + 21.2, z0 + 32.3, 13.45, 14);
  for (const z of [z0 + 22.4, z0 + 31]) beam(p, [x0 - 2.3, 10.9, z], [x0, 8.6, z], 0.3, hz);
  // galleries with rails on every level
  const deck = (a, b, c, d, y) => {
    blk(a, b, c, d, y - 0.12, y, cvM.dark);
    cvRail(p, [[b, y, c], [a, y, c], [a, y, d], [b, y, d], [b, y, c]], 1.05, cvM.rail, 1.7);
  };
  deck(x0 - 1.1, x1 + 1.1, z0 - 0.6, z0 + 20, 8.2);
  deck(x0 - 1.1, x1 + 1.4, z0 - 0.4, z0 + 20, 11.1);
  deck(x0 + 0.2, x1 + 0.6, z0 + 0.8, z1 - 11.8, 13.95);
  deck(x0 + 1.4, x1 - 0.4, z0 + 5.8, z1 - 14.8, 16.45);
  deck(x0 + 0.8, x1 - 0.8, z1 - 12, z1 - 0.8, 12.45);
  // a ledge at every deck, plate seams and stiffeners between them
  for (const y of [2.72, 5.45]) {
    for (const x of [x0, x1]) add(p, Box(0.16, 0.09, z1 - z0), hz, x, y, (z0 + z1) / 2);
    add(p, Box(x1 - x0, 0.09, 0.16), hz, xm, y, z1);
  }
  for (let z = z0 + 1.8; z < z1 - 1; z += 2.4) for (const x of [x0, x1]) if (x > x0 || z < z0 + 5 || z > z0 + 14) add(p, Box(0.07, 8.0, 0.06), hz, x, 4.05, z);
  // air intakes with slats
  for (const [s, y, z, w, h] of [[-1, 4.1, z0 + 18, 2.2, 1.6], [-1, 1.5, z0 + 34, 1.8, 1.4], [-1, 6.2, z0 + 42, 2.4, 1.2], [1, 4.1, z0 + 14, 2.6, 1.6], [1, 6.4, z0 + 26, 2.2, 1.4], [1, 1.6, z0 + 36, 2, 1.5]]) {
    const x = s < 0 ? x0 : x1;
    add(p, Box(0.2, h, w), cvM.dark, x, y, z);
    for (let i = 0; i < 7; i++) add(p, Box(0.16, 0.05, w - 0.1), hz, x + s * 0.12, y - h / 2 + ((i + 0.5) * h) / 7, z, 0, 0, s * 0.6);
  }
  // doors, vents, pipes, boxes and hose reels on the walls
  for (const z of [z0 + 4, z0 + 15, z0 + 26, z0 + 38]) cvDoor(p, x0, 0, z, -Math.PI / 2);
  for (const z of [z0 + 9, z0 + 30]) cvDoor(p, x1, 0, z, Math.PI / 2);
  cvDoor(p, xm + 2, 0, z0 - 3.4, Math.PI);
  for (let i = 0; i < 46; i++) {
    const s = r() < 0.65 ? -1 : 1,
      z = z0 + 1 + r() * 42,
      y = 0.4 + r() * 6.6,
      w = 0.3 + r() * 1.1,
      h = 0.3 + r() * 1.2,
      q = r();
    if (s < 0 && y > 1.8 && z > z0 + 4.5 && z < z0 + 14.5) continue; // the number stays clear
    add(p, Box(0.14 + r() * 0.3, h, w), q < 0.75 ? hz : q < 0.88 ? cvM.dark : cvM.red, s < 0 ? x0 - 0.08 : x1 + 0.08, y, z);
  }
  for (let i = 0; i < 9; i++) {
    const z = z0 + 2 + i * 5 + r() * 2;
    if (z < z0 + 5 || z > z0 + 14) add(p, Cyl(0.07, 0.07, 6.6, 8), hz, x0 - 0.1, 3.4, z);
    add(p, Cyl(0.05, 0.05, 7.6, 8), i % 3 ? hz : cvM.dark, x1 + 0.1, 4, z + 1);
  }
  for (const [y0, y1, z] of [[0, 8.2, z0 + 20.5], [8.2, 13.9, z1 - 11], [0, 8.2, z1 - 4]]) cvLadder(p, x0, y0, y1, z, -1, 0);
  // the back wall: galleries, a stair, doors and vents
  for (const y of [2.72, 5.45]) {
    blk(xm - 3.6, xm + 3.6, z1, z1 + 1.1, y - 0.1, y, cvM.dark);
    cvRail(p, [[xm - 3.6, y, z1], [xm - 3.6, y, z1 + 1.1], [xm + 3.6, y, z1 + 1.1], [xm + 3.6, y, z1]], 1.05, cvM.rail, 1.6);
    cvDoor(p, xm - 1.6, y, z1, 0);
  }
  cvDoor(p, xm - 1.6, 0, z1, 0);
  for (let i = 0; i < 9; i++) add(p, Box(0.8, 0.05, 0.26), cvM.dark, xm + 1.2 + i * 0.26, 0.3 + i * 0.29, z1 + 1.6);
  cvLadder(p, xm + 2.6, 2.7, 8.2, z1, 0, 1);
  for (const [x, y, w, h] of [[xm - 3.7, 1.6, 1.6, 1.4], [xm + 3.4, 6.8, 1.8, 1.2], [xm - 3.4, 7, 1.4, 1.1]]) {
    add(p, Box(w, h, 0.16), cvM.dark, x, y, z1);
    for (let i = 0; i < 7; i++) add(p, Box(w - 0.1, 0.05, 0.14), hz, x, y - h / 2 + ((i + 0.5) * h) / 7, z1 + 0.1, -0.6);
  }
  // the number on both sides and the awards painted under it
  for (const s of [-1, 1]) {
    const n = cvSign(p, 7.4, 4.8, 512, 332, (x, w, h) => {
      x.font = `900 ${h}px Arial`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = '#121518';
      x.fillText('96', w / 2 + 8, h * 0.55 + 8);
      x.fillStyle = '#f0f2ee';
      x.fillText('96', w / 2, h * 0.55);
    }, 0, 0);
    n.rotation.set(Math.PI / 2, 0, (-s * Math.PI) / 2, 'XYZ');
    n.geometry.rotateX(Math.PI / 2);
    n.rotation.set(0, (s * Math.PI) / 2, 0);
    n.position.set(s < 0 ? x0 - 0.05 : x1 + 0.05, 5.1, z0 + 9.5);
    n.renderOrder = 2;
    n.layers.set(0);
  }
  // warning lettering that every deck crew knows
  const w = cvSign(p, 26, 1.2, 2048, 96, (x, w, h) => {
    x.font = `900 ${h * 0.82}px Arial`;
    x.fillStyle = '#b3261e';
    x.textBaseline = 'middle';
    x.fillText('BEWARE OF JET BLAST AND PROPELLERS', 10, h * 0.54, w - 20);
  }, 0, 0);
  w.geometry.rotateX(Math.PI / 2);
  w.rotation.set(0, -Math.PI / 2, 0);
  w.position.set(x0 - 0.05, 7.45, z0 + 27);
  w.renderOrder = 2;
  w.layers.set(0);
  // main mast: a plated tower, then a pole with crossing yards
  const mz = z0 + 20;
  const col = (r0, r1, y0, y1, x, z, n = 4) => add(p, new T.CylinderGeometry(r1, r0, y1 - y0, n).rotateY(Math.PI / 4), hz, x, (y0 + y1) / 2, z);
  col(2.7, 1.9, 13.9, 23, xm, mz);
  col(1.5, 0.95, 23, 34, xm, mz, 8);
  add(p, Cyl(0.28, 0.5, 10, 12), hz, xm, 39, mz);
  add(p, Cyl(0.07, 0.12, 5, 8), cvM.dark, xm, 46, mz);
  for (const [y, a, b] of [[19, 4.2, 3], [23, 4.6, 3.4], [28.2, 5.2, 0.5], [31.6, 4.6, 0.5], [34, 3.2, 2.6]]) {
    add(p, Box(a * 2, 0.22, b < 1 ? 0.35 : b * 1.6), hz, xm, y, mz);
    if (b >= 1) cvRail(p, [[xm - a, y, mz - b * 0.8], [xm + a, y, mz - b * 0.8], [xm + a, y, mz + b * 0.8], [xm - a, y, mz + b * 0.8], [xm - a, y, mz - b * 0.8]], 0.95, cvM.rail, 1.5);
    else {
      add(p, Box(0.35, 0.22, a * 1.5), hz, xm, y, mz);
      for (let i = 0; i < 8; i++) {
        const q = -a + (i / 7) * a * 2;
        if (Math.abs(q) < 0.8) continue;
        i % 2 ? add(p, Cyl(0.035, 0.035, 1.8, 6), cvM.whi, xm + q, y + 0.9, mz) : add(p, Box(0.3, 0.5, 0.3), hz, xm + q, y - 0.35, mz);
      }
      for (const s of [-1, 1]) {
        beam(p, [xm + s * a * 0.8, y, mz], [xm + s * 0.7, y - 2.2, mz], 0.12, hz);
        rod(p, [xm + s * a, y, mz], [xm + s * 3.6, 17, mz + 3], 0.018, cvM.blk, 5);
      }
    }
  }
  // turning radars: a square 3D array in front, a wide lattice dish on the mast behind
  const spin = (x, y, z) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.userData.keep = 1;
    p.add(g);
    return g;
  };
  blk(xm - 1.3, xm + 1.3, mz - 8.4, mz - 5.8, 16.4, 20.4);
  deck(xm - 1.9, xm + 1.9, mz - 9, mz - 5.2, 20.5);
  add(p, Cyl(0.5, 0.7, 1.2, 16), hz, xm, 21.1, mz - 7.1);
  const r1 = spin(xm, 21.7, mz - 7.1);
  add(r1, Box(1.1, 0.9, 1.0), hz, 0, 0.4, 0.4);
  add(r1, RSb(4.9, 5.1, 0.34, 0.3), cvM.whi, 0, 3.1, -0.3, 0.14);
  for (let i = 0; i < 17; i++) add(r1, Box(4.6, 0.05, 0.08), cvM.dark, 0, 0.8 + i * 0.29, -0.86 + i * 0.041, 0.14);
  for (const s of [-1, 1]) beam(r1, [s * 0.4, 0.5, 0.6], [s * 1.6, 4.2, 0.1], 0.14, hz);
  bake(r1);
  const az = z1 + 7;
  col(1.9, 1.2, 0, 13, xm, az);
  for (let i = 0; i < 6; i++) add(p, Box(2.4 - i * 0.16, 0.16, 2.4 - i * 0.16), hz, xm, 1.6 + i * 2, az);
  deck(xm - 2.4, xm + 2.4, az - 2.4, az + 2.4, 13.1);
  add(p, Cyl(0.7, 0.9, 3, 16), hz, xm, 14.6, az);
  deck(xm - 1.9, xm + 1.9, az - 1.9, az + 1.9, 16.2);
  const r2 = spin(xm, 16.6, az);
  add(r2, Cyl(0.35, 0.5, 1.2, 14), hz, 0, 0.4, 0);
  {
    const W = 7.3,
      H = 4.3,
      f = (u, v) => [u * W * 0.5, 2.9 + v * H * 0.5 * Math.sqrt(1 - 0.55 * u * u), -0.9 * (1 - u * u) - 0.35 * (1 - v * v) + 0.6];
    for (let j = -5; j <= 5; j++) for (let i = -8; i < 8; i++) rod(r2, f(i / 8, j / 5), f((i + 1) / 8, j / 5), 0.022, cvM.rail, 4);
    for (let i = -8; i <= 8; i += 2) for (let j = -5; j < 5; j++) rod(r2, f(i / 8, j / 5), f(i / 8, (j + 1) / 5), 0.032, cvM.rail, 4);
    for (const s of [-1, 1]) beam(r2, f(s * 0.7, -0.4), [0, 0.9, 0.2], 0.1, hz);
    beam(r2, [0, 0.8, 0], [0, 1.0, 3.2], 0.16, hz);
    add(r2, Box(0.9, 0.5, 0.4), hz, 0, 1.25, 3.2);
  }
  bake(r2);
  CV.spin = [r1, r2];
  const r3 = spin(xm, 34.4, mz - 1.2);
  add(r3, Box(2.6, 0.3, 0.35), cvM.whi, 0, 0.3, 0);
  bake(r3);
  CV.spin.push(r3);
  // domes, jammers, searchlights, flags
  for (const [x, y, z, q] of [[xm - 3.2, 16.4, z0 + 9, 0.95], [xm + 3.1, 16.4, z0 + 10, 0.95], [xm - 3, 13.95, z1 - 14, 1.2], [xm + 3.4, 12.45, z1 - 4, 1.35], [xm - 3.4, 23, mz + 2.2, 0.55], [xm + 3.4, 23, mz + 2.2, 0.55], [xm - 2.2, 34, mz + 1, 0.4]]) cvDome(p, x, y, z, q);
  for (const s of [-1, 1]) {
    add(p, Box(1.2, 2.2, 2.4), hz, xm + s * 5.9, 15.2, z0 + 15, 0, 0, s * 0.2);
    add(p, Box(0.1, 1.6, 1.8), cvM.dark, xm + s * 6.5, 15.25, z0 + 15, 0, 0, s * 0.2);
    add(p, Cyl(0.35, 0.35, 0.45, 18), cvM.steel, xm + s * 5.6, 12.4, z0 - 0.2, Math.PI / 2);
  }
  const fl = cvSign(p, 2.4, 1.5, 256, 160, (x, w, h) => {
    x.fillStyle = '#1c2c50';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#e0a526';
    x.fillRect(0, h * 0.44, w, h * 0.12);
    x.fillStyle = '#f2f3f1';
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        q = i % 2 ? 14 : 48;
      x[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q);
    }
    x.fill();
  }, 0, 0);
  fl.geometry = new T.PlaneGeometry(2.4, 1.5, 16, 4).translate(1.2, 0, 0);
  fl.rotation.set(0, -Math.PI / 2, 0);
  fl.position.set(xm, 42, mz + 0.4);
  fl.renderOrder = 3;
  fl.layers.set(0);
  CV.flag = fl;
  // floodlights that wash the deck at night
  for (const [x, y, z] of [[x0 - 1.2, 11.0, z0 + 2], [x0 - 1.2, 11.0, z0 + 11], [x0 - 1.2, 11.0, z0 + 19], [x0 - 2.9, 14.1, z0 + 27], [x0 + 0.7, 12.5, z1 - 3]]) {
    add(p, Box(0.25, 0.4, 1.1), cvM.dark, x, y, z, 0, 0, 0.6);
    add(p, Box(0.05, 0.3, 0.95), cvM.lamp, x - 0.12, y - 0.1, z, 0, 0, 0.6);
    L.push([x - 0.2, y - 0.1, z, 0xffd9a0, 2.6]);
  }
  for (const [y, c] of [[28.5, 0xff3020], [48.4, 0xff3020], [36, 0xffffff]]) L.push([xm, y, mz - 0.6, c, 1.2]);
}
// ---- weapons and sensors on sponsons
function cvArms(p) {
  const hz = cvM.haze;
  // close-in gun: white barrel-shaped radome over six barrels
  const gun = (x, y, z, ry) => {
      const g = kitAt(p, x, z, ry);
      g.position.y = y;
      add(g, Cyl(1.7, 1.8, 0.3, 20), hz, 0, 0.15, 0);
      add(g, Box(1.6, 1.3, 1.6), cvM.whi, 0, 0.95, 0);
      add(g, Lathe([[0.62, 0], [0.62, 1.7], [0.5, 2.1], [0.25, 2.3], [0, 2.35]], 24), cvM.whi, 0, 1.5, 0.1);
      add(g, Cyl(0.36, 0.36, 0.9, 16), cvM.whi, 0, 1.55, -0.6, Math.PI / 2);
      for (let i = 0; i < 6; i++) add(g, Cyl(0.035, 0.035, 1.7, 6), cvM.blk, Math.cos(i * 1.047) * 0.09, 1.55 + Math.sin(i * 1.047) * 0.09, -1.6, Math.PI / 2);
      for (const s of [-1, 1]) add(g, Box(0.3, 1.1, 1.1), hz, s * 0.95, 1.2, 0.1);
      cvRail(g, [[-1.7, 0.2, -1.2], [-1.7, 0.2, 1.5], [1.7, 0.2, 1.5], [1.7, 0.2, -1.2]], 0.95);
    },
    // eight-cell missile launcher
    box8 = (x, y, z, ry) => {
      const g = kitAt(p, x, z, ry);
      g.position.y = y;
      add(g, Cyl(1.2, 1.4, 0.8, 20), hz, 0, 0.4, 0);
      for (const s of [-1, 1]) add(g, Box(0.3, 1.8, 1.4), hz, s * 1.75, 1.5, 0);
      const b = add(g, Box(3.1, 1.9, 3.9), cvM.whi, 0, 2.1, -0.3, 0.2);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) {
          const f = add(g, Box(0.66, 0.78, 0.06), hz, -1.14 + i * 0.76, 0, 0);
          f.position.set(-1.14 + i * 0.76, 2.1 + (j - 0.5) * 0.86, 0).applyAxisAngle(new V3(1, 0, 0), 0);
          f.position.set(-1.14 + i * 0.76, 2.1 + (j - 0.5) * 0.86 * Math.cos(0.2) + Math.sin(0.2) * 1.97, -0.3 - 1.97 * Math.cos(0.2) + (j - 0.5) * 0.86 * Math.sin(0.2));
          f.rotation.x = 0.2;
        }
    },
    // a small platform hung on the deck edge
    shelf = (sd, z, w, l, y) => {
      const e = Math.abs(cvEdge(sd, z)),
        x = sd * (e + w / 2 - 0.4);
      add(p, Box(w, 0.4, l), hz, x, y, z);
      for (const s of [-1, 1]) {
        beam(p, [sd * (e + w - 0.8), y - 0.2, z + s * l * 0.4], [sd * (e - 1.4), y - 3.2, z + s * l * 0.4], 0.24, hz);
        beam(p, [sd * (e - 1.6), y, z + s * l * 0.4], [sd * (e + 0.5), y, z + s * l * 0.4], 0.3, hz);
      }
      cvRail(p, [[sd * (e + 0.2), y + 0.2, z - l / 2], [sd * (e + w - 0.5), y + 0.2, z - l / 2], [sd * (e + w - 0.5), y + 0.2, z + l / 2], [sd * (e + 0.2), y + 0.2, z + l / 2]], 1, cvM.rail, 1.5);
      return x;
    };
  gun(shelf(1, 84, 4.6, 5, -3.4), -3.2, 84, -Math.PI / 2);
  box8(shelf(1, 76, 5, 5.4, -3.4), -3.2, 76, -Math.PI / 2);
  gun(shelf(-1, 300, 4.6, 5, -3.6), -3.4, 300, Math.PI / 2);
  box8(shelf(-1, 312, 5, 5.4, -3.6), -3.4, 312, Math.PI / 2 + 0.4);
  box8(shelf(1, 303, 5, 5.4, -3.6), -3.4, 303, -Math.PI / 2 - 0.4);
  gun(shelf(1, 311, 4.6, 5, -3.6), -3.4, 311, -Math.PI / 2 - 0.3);
  // the big white satellite dome on the port quarter
  cvDome(p, shelf(-1, 321, 5.4, 5.6, -3.6), -3.4, 321, 1.9);
  // boats and accommodation ladders under the port side
  for (const z of [168, 178, 188]) {
    const b = add(p, Lathe([[0, -4.2], [0.7, -3.4], [1.25, -1.5], [1.3, 1.5], [1.1, 3.4], [0, 3.8]], 14).rotateX(Math.PI / 2), cvM.whi, -31, -9.2, z);
    b.scale.set(1, 0.75, 1);
    add(p, Box(2, 0.7, 4.2), M(0xd8621e, { roughness: 0.6 }), -31, -8.4, z);
    for (const s of [-1, 1]) add(p, Cyl(0.05, 0.05, 3.6, 6), cvM.blk, -31, -6.8, z + s * 2.6);
  }
}
// ---- lights along the deck edge, on the landing area, and the vertical line at the stern
function cvLights(p, L) {
  const b = Box(0.17, 0.12, 0.17),
    dot = (x, z, c, s, y = 0.1) => {
      add(p, b, G(c), x, y - 0.04, z).castShadow = false;
      L.push([x, y + 0.1, z, c, s]);
    };
  for (const [t, sd] of [[CV.star, 1], [CV.port, -1]]) for (let z = 4; z < 330; z += 9) if (Math.abs(cvEdge(sd, z)) > 5) dot(cvEdge(sd, z) - sd * 0.25, z, 0x3f7cff, 0.8);
  const at = (x, a) => {
    const q = cvH(x, -1500 - a);
    return q;
  };
  for (let a = 4; a < CV.len - 6; a += 12) {
    for (const s of [-1, 1]) dot(...at(s * 12.1, a), 0xffffff, 1.1);
    dot(...at(0, a), 0xffffff, 1.2, 0.02);
  }
  for (let i = -5; i <= 5; i++) dot(...at(i * 2.1, 0.5), 0x35ff70, 1.1);
  // drop lights: they show the pilot whether the aircraft is on the centre line
  const q = at(0, -1.6);
  add(p, Box(0.5, 9, 0.2), cvM.haze, q[0], -5.6, q[1]);
  for (let i = 0; i < 6; i++) {
    add(p, Box(0.4, 0.4, 0.2), G(0xff3a20), q[0], -1.6 - i * 1.6, q[1] + 0.18);
    L.push([q[0], -1.6 - i * 1.6, q[1] + 0.4, 0xff3a20, 1.5]);
  }
}
