// ---------- airport buildings: control towers, hangars, fire station, cargo shed, fuel tanks, car park, radar, wind sock, signs ----------
// Local frame as at the gates: the front looks toward +x, z runs along the building, y is up. Surfaces come from gtM(), so
// everything small merges into the same few draw calls
const kitAt = (p, x, z, ry = 0) => {
  const o = new T.Group();
  o.position.set(x, 0, z);
  o.rotation.y = ry;
  p.add(o);
  return o;
};
// a row of windows in a wall that looks toward +x: frame, dark glass, sill
const kitWin = (o, x, y, z0, z1, h, n, m) => {
  const w = (z1 - z0) / n;
  add(o, Box(0.1, h + 0.2, z1 - z0 + 0.2), m.frame, x + 0.02, y, (z0 + z1) / 2);
  for (let i = 0; i < n; i++) add(o, Box(0.06, h, w - 0.12), m.van, x + 0.06, y, z0 + (i + 0.5) * w);
  add(o, Box(0.24, 0.08, z1 - z0 + 0.3), m.alu, x + 0.1, y - h / 2 - 0.12, (z0 + z1) / 2);
};
const kitDoor = (o, x, z, m, c = m.blue) => {
  add(o, Box(0.1, 2.35, 1.35), m.frame, x + 0.02, 1.17, z);
  add(o, Box(0.08, 2.15, 1.12), c, x + 0.06, 1.1, z);
  add(o, Box(0.04, 0.5, 0.42), m.van, x + 0.1, 1.55, z);
  add(o, Box(1.1, 0.08, 1.7), m.steel, x + 0.5, 2.55, z);
};
const kitAC = (o, x, y, z, m) => {
  add(o, Box(2.4, 1.2, 1.8), m.alu, x, y + 0.75, z);
  add(o, Cyl(0.62, 0.62, 0.16, 16), m.black, x, y + 1.42, z);
  for (let i = 0; i < 5; i++) add(o, Box(0.05, 0.8, 0.22), m.frame, x + 1.22, y + 0.75, z - 0.6 + i * 0.3);
  for (const s of [-1, 1]) add(o, Box(2.2, 0.15, 0.15), m.steel, x, y + 0.08, z + s * 0.7);
};
// roller door with slats, frame and yellow posts
const kitShutter = (o, x, z, w, h, m, c = m.alu, open = 0) => {
  add(o, Box(0.2, h + 0.3, w + 0.5), m.frame, x, h / 2 + 0.1, z);
  if (open) add(o, Box(0.1, h * open, w), m.black, x + 0.08, (h * open) / 2, z);
  for (let y = h * open + 0.15; y < h; y += 0.3) add(o, Box(0.1, 0.26, w), c, x + 0.1, y, z);
  add(o, Box(0.5, 0.5, w + 0.5), m.steel, x + 0.2, h + 0.4, z);
  for (const s of [-1, 1]) {
    add(o, Cyl(0.12, 0.12, 1.1, 10), m.yel, x + 0.7, 0.55, z + s * (w / 2 + 0.35));
    add(o, Cyl(0.124, 0.124, 0.18, 10), m.black, x + 0.7, 0.75, z + s * (w / 2 + 0.35));
  }
};
// ---- control tower. H = floor of the glass room. kind 0 round concrete, 1 brick with a glass stair, 2 two white blades, 3 round, white with terracotta
function atcTower(A, x, z, H, kind, lights, face = 0) {
  const m = gtM(),
    o = kitAt(A, x, z, face),
    skin = M([0xd3d1ca, 0xa5614a, 0xe9ecec, 0xf0ece2][kind], { roughness: 0.8 }),
    trim = M([0x8d959b, 0xe4dfd3, 0x2f6f86, 0xb14a30][kind], { roughness: 0.5 });
  // house at the foot: offices, door, plant on the roof
  add(o, Box(17, 4.4, 24), kind == 1 ? skin : m.wall, -2, 2.2, 0);
  add(o, Box(17.5, 0.5, 24.5), trim, -2, 4.55, 0);
  add(o, Box(16.6, 0.1, 23.6), m.wall2, -2, 4.78, 0);
  add(o, Box(0.1, 0.5, 24.1), m.wall2, 6.52, 0.25, 0);
  kitWin(o, 6.5, 2.6, -11, -2.4, 1.6, 5, m);
  kitWin(o, 6.5, 2.6, 2.4, 11, 1.6, 5, m);
  kitDoor(o, 6.5, 0, m);
  for (const q of [-8, 8]) kitAC(o, -7, 4.7, q, m);
  // shaft
  if (kind == 0 || kind == 3) {
    add(o, Lathe([[4.1, 0], [3.5, 5], [3.0, 12], [2.8, H * 0.55], [2.8, H - 8], [3.2, H - 6], [4.4, H - 3.4], [6.1, H - 1.6], [6.3, H - 1.2], [6.3, H - 0.7], [0, H - 0.7]], 28), skin);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39,
        c = Math.cos(a),
        s = Math.sin(a);
      beam(o, [c * 3.05, 11, s * 3.05], [c * 2.85, H - 7, s * 2.85], 0.3, trim, 0.34);
      beam(o, [c * 2.85, H - 7, s * 2.85], [c * 6.15, H - 1.5, s * 6.15], 0.26, trim, 0.4);
    }
    for (let y = 8; y < H - 8; y += 3.3) add(o, Box(0.3, 1.5, 0.8), m.van, 2.92, y, 0);
    for (let y = 5; y < H; y += 7) add(o, Cyl(3.6 - Math.min(0.72, y * 0.05), 3.62 - Math.min(0.72, y * 0.05), 0.06, 28, true), m.wall2, 0, y, 0);
  } else if (kind == 1) {
    add(o, Box(5.6, H - 2, 6.4), skin, -0.6, (H - 2) / 2, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(o, Box(0.7, H - 2, 0.7), trim, -0.6 + a * 2.6, (H - 2) / 2, b * 3.0);
    for (let y = 8; y < H - 4; y += 4.4) add(o, Box(5.9, 0.3, 6.7), trim, -0.6, y, 0);
    // the stair behind glass, flight above flight
    add(o, Box(1.6, H - 7, 3.2), m.pane, 2.9, (H - 7) / 2 + 4.6, 0);
    for (const s of [-1, 1]) add(o, Box(1.7, H - 7, 0.14), m.frame, 2.9, (H - 7) / 2 + 4.6, s * 1.6);
    for (let y = 4.8, i = 0; y < H - 4.5; y += 2.2, i++) {
      add(o, Box(1.7, 0.1, 3.3), m.frame, 2.9, y, 0);
      beam(o, [2.7, y, i % 2 ? -1.4 : 1.4], [2.7, y + 2.2, i % 2 ? 1.4 : -1.4], 1, m.steel, 0.14);
      add(o, Box(0.1, 0.05, 1.2), m.glow, 2.1, y + 2.0, 0);
    }
    add(o, Box(9.4, 3.2, 9.4), trim, 0, H - 2.4, 0);
    for (let k = 0; k < 4; k++) {
      const q = kitAt(o, 0, 0, (k * Math.PI) / 2);
      kitWin(q, 4.7, H - 2.2, -3.6, 3.6, 1.5, 5, m);
    }
    add(o, Box(10.2, 0.4, 10.2), skin, 0, H - 0.75, 0);
  } else {
    for (const s of [-1, 1]) {
      gtSide(kitAt(o, 0, s * 2.5, Math.PI / 2), [[-3.6, 0], [-2.7, H * 0.6], [-4.6, H - 0.8], [3.4, H - 0.8], [2.4, H * 0.6], [4.4, 0]], 0.9, skin, 0, 0.08);
      for (let y = 7; y < H - 3; y += 3) add(o, Box(6.2, 0.05, 0.03), m.wall2, 0, y, s * 2.97);
    }
    add(o, Box(3.2, H - 1, 4.1), m.van, -0.3, (H - 1) / 2, 0);
    for (let y = 5; y < H - 2; y += 1.7) add(o, Box(3.3, 0.14, 4.2), m.alu, -0.3, y, 0);
    for (let y = 6; y < H - 3; y += 5.1) add(o, Box(0.1, 0.1, 3.2), m.glow, 1.4, y, 0);
    add(o, Lathe([[2.6, H - 5], [5.6, H - 2.4], [6.3, H - 1.4], [6.3, H - 0.7], [0, H - 0.7]], 28), trim);
  }
  atcCab(o, H, skin, trim);
  lights.push([x + Math.cos(face), H + 12, z, '#ff3322', 5]);
}
// balcony, then the room: its glass leans outward so that lamps inside do not mirror in it
function atcCab(o, H, skin, trim) {
  const m = gtM(),
    N = 12,
    at = (r, i, y) => [Math.cos((i / N) * Math.PI * 2) * r, y, Math.sin((i / N) * Math.PI * 2) * r],
    yb = H + 1.15,
    yt = H + 4.35,
    rb = 4.75,
    rt_ = 5.75;
  add(o, Cyl(6.7, 6.5, 0.45, N * 2), trim, 0, H - 0.5, 0);
  gtRail(o, [...Array(N + 1)].map((_, i) => at(6.5, i, H - 0.28)), 1.1, m.alu, 0);
  const cyl = (a, b, h, open) => new T.CylinderGeometry(a, b, h, N, 1, open).rotateY(Math.PI / 2);
  add(o, cyl(rb + 0.02, rb - 0.1, 1.4, true), skin, 0, H + 0.45, 0);
  add(o, cyl(rb, rb, 0.12), m.floor, 0, H + 0.2, 0);
  add(o, cyl(rt_, rb, yt - yb, true), m.pane, 0, (yb + yt) / 2, 0).castShadow = false;
  for (let i = 0; i < N; i++) {
    beam(o, at(rb, i, yb), at(rt_, i, yt), 0.11, m.frame, 0.16);
    beam(o, at(rb, i, yb), at(rb, i + 1, yb), 0.16, m.frame, 0.12);
    beam(o, at(rt_, i, yt), at(rt_, i + 1, yt), 0.16, m.frame, 0.12);
    if (i % 4 != 2) {
      // desks with screens all round, except at the stair
      const a = ((i + 0.5) / N) * Math.PI * 2,
        q = kitAt(o, Math.cos(a) * 3.7, Math.sin(a) * 3.7, -a);
      add(q, Box(0.9, 0.08, 1.7), m.black, 0, H + 1.0, 0);
      add(q, Box(0.7, 0.8, 1.6), m.wall2, 0.05, H + 0.6, 0);
      for (const k of [-0.42, 0.42]) add(q, Box(0.05, 0.42, 0.66), G(0x3d7f9c), 0.2, H + 1.36, k, 0, 0, -0.25);
      for (const k of [-0.42, 0.42]) add(q, Box(0.05, 0.46, 0.7), m.black, 0.24, H + 1.36, k, 0, 0, -0.25);
      if (i % 3 == 0) {
        add(q, Cyl(0.17, 0.15, 0.62, 8), [m.white, m.blue, m.navy][(i / 3) % 3], -0.95, H + 1.35, 0);
        add(q, Ball(0.12, 8), m.skin, -0.95, H + 1.8, 0);
        add(q, Box(0.5, 0.1, 0.5), m.black, -0.98, H + 0.75, 0);
        add(q, Box(0.08, 0.6, 0.46), m.black, -1.22, H + 1.1, 0);
      }
    }
  }
  add(o, Cyl(0.55, 0.55, 3.9, 12), m.wall2, 0, H + 2.2, 0);
  add(o, cyl(rt_ - 0.1, rt_ - 0.1, 0.05), m.ceil, 0, yt - 0.1, 0);
  add(o, cyl(rt_ + 1.1, rt_ + 0.5, 0.5), m.white, 0, yt + 0.32, 0);
  add(o, cyl(rt_ - 0.6, rt_ + 0.8, 0.45), trim, 0, yt + 0.78, 0);
  // on the roof: aerials, a dish, the red lamp
  const yr = yt + 1;
  for (const [a, b, h] of [[2.6, 2.2, 5], [-2.6, 2.4, 4], [2.4, -2.6, 3.4], [-2.8, -2, 5.6]]) {
    rod(o, [a, yr, b], [a, yr + h, b], 0.045, m.alu, 6);
    for (const k of [0.45, 0.7, 0.95]) rod(o, [a - 0.35, yr + h * k, b], [a + 0.35, yr + h * k, b], 0.02, m.alu, 5);
  }
  add(o, Cyl(0.5, 0.7, 0.8, 12), m.steel, -0.6, yr + 0.3, 0);
  add(o, Ball(1.05, 18), m.white, -0.6, yr + 1.5, 0);
  rod(o, [1, yr, 0], [1, yr + 6.4, 0], 0.07, m.red, 8);
  add(o, Cyl(0.16, 0.2, 0.4, 10), G(0xff3322), 1, yr + 6.6, 0);
}
// ---- hangar, 62 m deep and 54 m wide. kind 0 barrel, 1 flat roof on a deep truss, 2 low gable. open: doors slid aside in the middle
function hangar(A, x, z, ry, kind, name, lights, open) {
  const m = gtM(),
    o = kitAt(A, x, z, ry),
    W = 54,
    D = 62,
    F = D / 2,
    skin = M([0xc3cbd1, 0xb5c3cd, 0xd2cbbd][kind], { roughness: 0.5 }),
    col = [m.blue, m.red, M(0x2f6b52, { roughness: 0.5 })][kind],
    pr = [];
  if (kind == 0) for (let i = 0; i <= 20; i++) pr.push([-W / 2 + (W * i) / 20, 8 + 11.6 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(i / 10 - 1), 2.2)))]);
  else if (kind == 1) for (let i = 0; i <= 4; i++) pr.push([-W / 2 + (W * i) / 4, 17.6 + (2 - Math.abs(i - 2)) * 0.45]);
  else pr.push([-W / 2, 14.6], [-W / 4, 17], [0, 19.4], [W / 4, 17], [W / 2, 14.6]);
  const hi = pr.reduce((a, q) => Math.max(a, q[1]), 0),
    shape = () => {
      const s = new T.Shape();
      s.moveTo(-W / 2, 0);
      pr.forEach(q => s.lineTo(q[0], q[1]));
      s.lineTo(W / 2, 0);
      return s;
    },
    plate_ = (s, d, q, X) => add(o, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2).rotateY(-Math.PI / 2), q, X),
    n = pr.length;
  // skin with a thickness: outside, eaves, and the bright lining seen through the door
  gtSide(o, [[-W / 2 - 0.35, 0], ...pr.map(q => [q[0] * 1.013, q[1] + 0.35]), [W / 2 + 0.35, 0], [W / 2, 0], ...pr.slice().reverse(), [-W / 2, 0]], D, skin, 0, 0);
  // standing seams run over walls and roof
  for (let X = -F + 0.6; X < F; X += 2.03) {
    for (let i = 0; i < n - 1; i++) beam(o, [X, pr[i][1] + 0.4, pr[i][0] * 1.013], [X, pr[i + 1][1] + 0.4, pr[i + 1][0] * 1.013], 0.09, skin, 0.14);
    for (const s of [-1, 1]) add(o, Box(0.09, pr[0][1], 0.14), skin, X, pr[0][1] / 2, s * (W / 2 + 0.4));
  }
  // rain gutters and pipes, a dark base
  for (const s of [-1, 1]) {
    if (kind) add(o, Box(D, 0.3, 0.35), m.alu, 0, pr[0][1] + 0.1, s * (W / 2 + 0.62));
    for (let X = -24; X < F; X += 16) add(o, Cyl(0.11, 0.11, pr[0][1], 8), m.alu, X, pr[0][1] / 2, s * (W / 2 + 0.58));
    add(o, Box(D, 0.9, 0.2), m.wall2, 0, 0.45, s * (W / 2 + 0.42));
  }
  // roof lights and vents
  for (let X = -22; X < 26; X += 11) {
    for (const s of [-1, 1]) {
      const z1 = s * 11,
        h = q => {
          let i = 0;
          while (i < n - 2 && pr[i + 1][0] < q) i++;
          return lerp(pr[i][1], pr[i + 1][1], (q - pr[i][0]) / (pr[i + 1][0] - pr[i][0]));
        };
      beam(o, [X, h(z1 - 3) + 0.42, z1 - 3], [X, h(z1 + 3) + 0.42, z1 + 3], 2.2, m.van, 0.12);
    }
    add(o, Cyl(0.75, 0.6, 1.0, 14), m.alu, X + 5, hi + 0.8, 0);
    add(o, Cyl(0.2, 1.0, 0.35, 14), m.steel, X + 5, hi + 1.45, 0);
  }
  plate_(shape(), 0.3, m.wall, -F + 0.2);
  // front: a frame round the 47 m door
  const DH = kind == 0 ? 13.4 : 14.2,
    dw = 23.5,
    f = shape();
  for (const q of [[dw, 0], [dw, DH], [-dw, DH], [-dw, 0]]) f.lineTo(q[0], q[1]);
  plate_(f, 0.5, skin, F - 0.1);
  add(o, Box(1.9, 1.1, W - 3), m.frame, F + 0.75, DH + 0.35, 0);
  add(o, Box(2.1, 0.12, W - 2.6), col, F + 0.75, DH + 0.98, 0);
  for (const k of [0.15, 0.6, 1.05]) drect(o, F + 0.2 + k, 0, 0.12, W - 3, 0x2b2d30, -37);
  // six leaves on three rails
  const LW = 7.95;
  (open ? [[-19.6, 0], [-18.4, 1], [-17.2, 2], [17.2, 2], [18.4, 1], [19.6, 0]] : [[-19.6, 0], [-11.8, 1], [-3.95, 0], [3.95, 1], [11.8, 0], [19.6, 1]]).forEach(([q, k]) => {
    const X = F + 0.38 + k * 0.45;
    add(o, Box(0.16, DH, LW), kind == 1 ? m.white : skin, X, DH / 2, q);
    for (let i = 0; i <= 6; i++) add(o, Box(0.1, DH, 0.1), m.alu, X + 0.11, DH / 2, q - LW / 2 + 0.06 + ((LW - 0.12) * i) / 6);
    for (const y of [0.12, 5.2, DH - 0.12]) add(o, Box(0.12, 0.2, LW), m.alu, X + 0.11, y, q);
    add(o, Box(0.06, 1.7, LW - 0.3), m.van, X + 0.1, 3.4, q);
    add(o, Box(0.06, 2.4, LW - 0.3), m.van, X + 0.1, DH - 2.6, q);
    for (let i = 0; i < 12; i++) add(o, Box(0.05, 0.5, LW / 12 - 0.02), i % 2 ? m.black : m.yel, X + 0.12, 0.5, q - LW / 2 + ((i + 0.5) * LW) / 12);
  });
  // name board and lamps over the door
  const sg = add(o, new T.PlaneGeometry(22, 2.5), memo('hgS' + name, () => textM(name, ['#1f4f7a', '#8e2a1e', '#27573f'][kind], '#ffffff', 704, 80, Math.min(56, 930 / name.length))), F + 0.66, DH + (kind == 1 ? 2.35 : 2.7), 0, 0, Math.PI / 2);
  sg.castShadow = false;
  for (const q of [-19, -6.5, 6.5, 19]) {
    add(o, Box(0.7, 0.3, 1.1), m.black, F + 1.9, DH + 1.3, q, 0, 0, -0.5);
    add(o, Box(0.5, 0.06, 0.9), m.glow, F + 1.95, DH + 1.12, q, 0, 0, -0.5);
    const c = Math.cos(ry);
    lights.push([x + c * (F + 2), DH + 1.1, z + q, '#ffe2b0', 3.4]);
  }
  // inside: painted floor, roof trusses with lamps, a work dock, tool boxes, an engine on its stand
  add(o, Box(D - 0.8, 0.06, W - 0.6), m.floor, 0, 0.03, 0).castShadow = false;
  for (const s of [-1, 1]) add(o, Box(D - 4, 0.02, 0.2), m.yel, 0, 0.07, s * 20).castShadow = false;
  add(o, Box(D - 4, 0.02, 0.15), m.yel, 0, 0.07, 0).castShadow = false;
  const yT = kind == 0 ? 14.4 : DH + 0.6;
  for (let X = -26; X < F - 2; X += 8.6) {
    beam(o, [X, yT, -W / 2 + 0.4], [X, yT, W / 2 - 0.4], 0.24, m.white, 0.24);
    for (let q = -24, i = 0; q < 24; q += 6, i++) {
      const top = b => {
        const k = clamp((b + W / 2) / W, 0, 1) * (n - 1),
          j = Math.min(n - 2, k | 0);
        return lerp(pr[j][1], pr[j + 1][1], k - j) - 0.15;
      };
      if (top(q) > yT + 0.3) beam(o, [X, yT, q], [X, top(q + 3), q + 3], 0.12, m.white);
      if (top(q + 6) > yT + 0.3) beam(o, [X, top(q + 3), q + 3], [X, yT, q + 6], 0.12, m.white);
      add(o, Box(1.5, 0.1, 0.5), m.glow, X, yT - 0.2, q + 3).castShadow = false;
    }
  }
  for (const s of [-1, 1]) {
    // work dock along the wall: two floors on posts, stairs, rails
    for (let X = -20; X <= 12; X += 4) for (const q of [22.5, 25.5]) add(o, Box(0.14, 5.4, 0.14), m.yel, X, 2.7, s * q);
    for (const y of [2.6, 5.3]) {
      add(o, Box(32.4, 0.12, 3.2), m.steel, -4, y, s * 24);
      gtRail(o, [[-20, y, s * 22.5], [12, y, s * 22.5]], 1.05, m.yel, 0);
    }
    beam(o, [12.4, 0, s * 24], [16.4, 2.6, s * 24], 1, m.steel, 0.12);
    for (let i = 0; i < 6; i++) add(o, Box(1.2, 1.1, 0.6), [m.red, m.blue, m.red, m.navy][i % 4], -24 + i * 1.5, 0.6, s * 19.4);
  }
  if (open) {
    add(o, Cyl(1.0, 0.85, 3, 20), m.alu, -22, 1.9, -13, 0, 0, Math.PI / 2);
    add(o, Cyl(1.05, 1.05, 0.3, 20), m.black, -20.4, 1.9, -13, 0, 0, Math.PI / 2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) rod(o, [-22 + a, 0.1, -13 + b * 1.2], [-22 + a * 0.7, 1.6, -13 + b * 0.7], 0.07, m.yel, 6);
  }
  // offices along one side
  const a = kitAt(o, 4, W / 2 + 5, 0);
  add(a, Box(40, 7.4, 9), m.wall, 0, 3.7, 0);
  add(a, Box(40.5, 0.45, 9.5), col, 0, 7.5, 0);
  const s_ = kitAt(a, 0, 4.5, -Math.PI / 2);
  for (const y of [2, 5.4]) kitWin(s_, 0, y, y > 3 ? -18 : -13, 18, 1.4, y > 3 ? 14 : 12, m);
  kitDoor(s_, 0, -16, m, col);
  const e = kitAt(a, 20, 0);
  kitWin(e, 0, 5.4, -3.6, 3.6, 1.4, 3, m);
  kitDoor(e, 0, -2.4, m, col);
  for (const q of [-12, 0, 12]) kitAC(a, q, 7.6, 0, m);
}
// ---- crash tender with three axles, front toward -z
function fireTruck(p, x, z, ry) {
  const m = gtM(),
    o = kitAt(p, x, z, ry),
    R = M(0xc3251b, { roughness: 0.5 });
  gtSide(o, [[-5.9, 0.75], [-6.0, 1.5], [-5.55, 3.35], [-3.2, 3.45], [-3.1, 3.3], [5.6, 3.3], [5.8, 3.1], [5.8, 0.85]], 3, R, 0, 0.08);
  gtSide(o, [[-5.8, 1.72], [-5.42, 3.18], [-3.5, 3.24], [-3.5, 1.72]], 3.04, m.van, 0, 0.03);
  add(o, Box(2.7, 1.35, 0.06), m.van, 0, 2.45, -5.86, -0.27);
  add(o, Box(3.06, 0.32, 11.2), m.yel, 0, 1.45, 0.1);
  add(o, Box(3.0, 0.4, 0.5), m.black, 0, 0.75, -5.9);
  wheels4(o, 1.2, -3.9, 2.4, 0.68, 0.45);
  for (const s of [-1, 1]) {
    gtWheel(o, s * 1.2, 4.0, 0.68, 0.45);
    for (let i = 0; i < 4; i++) add(o, Box(0.04, 1.4, 1.3), m.alu, s * 1.51, 2.4, -1.7 + i * 1.5);
    add(o, Cyl(0.13, 0.13, 0.05, 12), m.glow, s * 1.15, 1.05, -6.04, Math.PI / 2);
    add(o, Box(0.4, 0.2, 0.25), G(0x2f7dff), s * 1.1, 3.55, -4.2);
  }
  add(o, Cyl(0.3, 0.4, 0.4, 12), m.steel, 0, 3.55, -2.7);
  rod(o, [0, 3.8, -2.6], [0, 4.05, -4.6], 0.12, m.steel, 10);
  add(o, Box(2.4, 0.3, 5), m.black, 0, 3.42, 1.8);
}
function fireHouse(A, x, z, ry, r) {
  const m = gtM(),
    o = kitAt(A, x, z, ry),
    B = M(0x9c4a38, { roughness: 0.8 });
  add(o, Box(19, 6.6, 32), B, -9.5, 3.3, 3);
  add(o, Box(19.6, 0.6, 32.6), m.white, -9.5, 6.8, 3);
  for (let i = 0; i < 4; i++) {
    const q = -8.7 + i * 7.1;
    kitShutter(o, 0.05, q, 5.4, 5, m, m.red, i == 1 ? 1 : 0);
    if (i != 2) add(o, Box(5, 0.02, 0.18), m.yel, 5, 0.03, q - 3.3).castShadow = false;
  }
  // office end, watch room, hose tower
  add(o, Box(14, 4, 12), m.wall, -7.5, 2, -19);
  add(o, Box(14.5, 0.4, 12.5), m.white, -7.5, 4.15, -19);
  kitWin(o, -0.5, 2.4, -24, -17.4, 1.4, 4, m);
  kitDoor(o, -0.5, -14.6, m, m.red);
  add(o, Box(5, 14, 5), B, -13, 7, -11);
  add(o, Box(5.6, 0.5, 5.6), m.white, -13, 14.2, -11);
  for (let y = 5; y < 13; y += 2.6) add(o, Box(0.1, 1.2, 0.8), m.van, -10.46, y, -11);
  add(o, Box(7, 0.3, 7), m.white, -4, 7.2, -11);
  add(o, Box(6, 2.4, 6), m.pane, -4, 8.5, -11);
  for (const a of [-1, 1]) for (const b of [-1, 0, 1]) add(o, Box(0.14, 2.4, 0.14), m.frame, -4 + a * 3, 8.5, -11 + b * 3);
  add(o, Box(7.2, 0.35, 7.2), m.white, -4, 9.9, -11);
  kitAC(o, -14, 7, 8, m);
  add(o, new T.PlaneGeometry(9, 1.3), memo('frS', () => textM('FIRE STATION', '#9c4a38', '#ffffff', 448, 64, 48)), 0.2, 6.1, 9, 0, Math.PI / 2).castShadow = false;
  fireTruck(o, 9.5, -1.6, -Math.PI / 2);
  fireTruck(o, 8.6, 12.6, -Math.PI / 2);
  add(o, Box(5, 0.02, 0.02), m.red, 0, 0.02, 0);
  for (const q of [[3, -16], [2.2, 17]]) gtMan(o, q[0], q[1], r() * 6, 0);
}
// ---- cargo shed with dock doors, containers and dollies
function cargoShed(A, x, z, ry, L, r, name) {
  const m = gtM(),
    o = kitAt(A, x, z, ry),
    n = Math.round(L / 11),
    c = M(0x47708f, { roughness: 0.5 });
  add(o, Box(36, 10, L), m.wall, -18, 5, 0);
  gtSide(kitAt(o, -18, 0, Math.PI / 2), [[-18.8, 9.7], [-18.8, 10.3], [0, 12.6], [18.8, 10.3], [18.8, 9.7]], L + 1.4, m.white, 0, 0.02);
  add(o, Box(0.12, 3, L), c, 0.06, 8, 0);
  for (let q = -L / 2 + 0.7; q < L / 2; q += 1.4) add(o, Box(0.1, 6.4, 0.12), m.wall2, 0.06, 3.3, q);
  for (let i = 0; i < n; i++) {
    const q = -L / 2 + (i + 0.5) * (L / n);
    if (i % 5 == 4) {
      kitDoor(o, 0.05, q - 2, m);
      kitWin(o, 0.04, 2.4, q - 0.4, q + 3.4, 1.3, 2, m);
    } else kitShutter(o, 0.05, q, 5.4, 4.8, m, m.alu, r() < 0.35 ? 1 : 0);
    add(o, Box(1.8, 0.14, 7), m.steel, 1.2, 6.1, q);
    add(o, Box(0.3, 0.12, 0.8), m.glow, 1.7, 6.0, q);
    // containers with a sloped side, one next to the other
    const k = r() < 0.75 ? 1 + ((r() * 3) | 0) : 0;
    for (let j = 0; j < k; j++)
      gtSide(kitAt(o, 6 + j * 3.6 + r() * 0.3, q + r() * 1.2, (r() - 0.5) * 0.08), [[-0.76, 0.45], [-1.2, 0.95], [-1.2, 2.05], [1.0, 2.05], [1.0, 0.45]], 1.5, r() < 0.6 ? m.alu : m.off, 0, 0.02);
  }
  for (let q = -L / 2 + 8; q < L / 2; q += 16) add(o, Box(5, 0.16, 2.2), m.van, -9, 11.55, q, 0, 0, -0.12);
  const s = add(o, new T.PlaneGeometry(16, 1.9), memo('cgS' + name, () => textM(name, '#47708f', '#ffffff', 512, 62, 46)), 0.16, 8, 0, 0, Math.PI / 2);
  s.castShadow = false;
  gse(o, 'tractor', 17, L * 0.2, 0.2, r);
  for (let j = 0; j < 3; j++) gse(o, 'cart', 17.2 + j * 0.3, L * 0.2 + 4 + j * 3.6, 0.1, r);
}
// ---- fuel depot: white tanks with a spiral stair in a walled yard
function fuelFarm(A, x, z, ry) {
  const m = gtM(),
    o = kitAt(A, x, z, ry);
  for (const s of [-1, 1]) {
    add(o, Box(36, 1.2, 0.3), m.wall2, 0, 0.6, s * 32);
    add(o, Box(0.3, 1.2, 64), m.wall2, s * 18, 0.6, 0);
  }
  for (const q of [-20, 0, 20]) {
    const t = kitAt(o, -3, q);
    add(t, Cyl(8, 8, 11, 40), m.white, 0, 5.5, 0);
    add(t, Cyl(0.6, 8.1, 1.3, 40), m.off, 0, 11.65, 0);
    for (const y of [2.8, 5.6, 8.4, 10.9]) add(t, Cyl(8.05, 8.05, 0.09, 40, true), m.wall2, 0, y, 0);
    for (let i = 0; i < 26; i++) {
      const a = 0.4 + i * 0.075;
      add(t, Box(0.95, 0.06, 0.62), m.steel, Math.cos(a) * 8.5, 0.4 + i * 0.41, Math.sin(a) * 8.5, 0, -a);
      if (i % 2 == 0) rod(t, [Math.cos(a) * 8.95, 0.4 + i * 0.41, Math.sin(a) * 8.95], [Math.cos(a) * 8.95, 1.45 + i * 0.41, Math.sin(a) * 8.95], 0.025, m.yel, 5);
    }
    gtRail(t, [...Array(21)].map((_, i) => [Math.cos((i / 20) * 6.283) * 7.9, 11, Math.sin((i / 20) * 6.283) * 7.9]), 1, m.yel, 0);
    rod(o, [5.2, 0.6, q], [12, 0.6, q], 0.16, m.alu, 10);
    add(o, Cyl(0.3, 0.3, 0.12, 14), m.red, 8.5, 1.1, q);
    rod(o, [8.5, 0.6, q], [8.5, 1.1, q], 0.05, m.red, 6);
  }
  rod(o, [12, 0.6, -24], [12, 0.6, 24], 0.2, m.alu, 10);
  add(o, Box(4, 3, 7), m.off, 14, 1.5, -26);
  add(o, Box(4.4, 0.25, 7.4), m.steel, 14, 3.1, -26);
}
// ---- car park on four decks with a ramp drum
function deckPark(A, x, z, ry, L, r, cars) {
  const m = gtM(),
    o = kitAt(A, x, z, ry),
    c = Math.cos(ry),
    s = Math.sin(ry);
  for (let k = 0; k < 5; k++) {
    const y = 0.15 + k * 3.1;
    add(o, Box(34, 0.32, L), m.wall2, 0, y, 0);
    if (k) for (const [X, Z, w, d] of [[17, 0, 0.18, L], [-17, 0, 0.18, L], [0, L / 2, 34, 0.18], [0, -L / 2, 34, 0.18]]) add(o, Box(w, 0.95, d), m.off, X, y + 0.55, Z);
    for (let q = -L / 2 + 2; q < L / 2 - 1; q += 2.6)
      for (const X of [-14, -3, 3, 14]) if (r() < (k == 4 ? 0.45 : 0.72)) cars.push([x + X * c + q * s, y + 0.16, z - X * s + q * c, ry + Math.PI / 2, 1, carCols[(r() * carCols.length) | 0]]);
  }
  for (let q = -L / 2 + 1; q <= L / 2; q += 7.8) for (const X of [-16.6, -8.5, 8.5, 16.6]) add(o, Box(0.5, 12.4, 0.5), m.wall, X, 6.3, q);
  for (const s2 of [-1, 1]) {
    add(o, Box(6, 16.4, 6), m.wall, 15, 8.2, s2 * (L / 2 + 2.6));
    const w = kitAt(o, 15, s2 * (L / 2 + 2.6));
    kitWin(w, 3, 8.4, -1.8, 1.8, 13, 3, m);
    kitDoor(w, 3, 0, m);
  }
  for (let q = -L / 2 + 10; q < L / 2; q += 18) {
    rod(o, [0, 12.6, q], [0, 18, q], 0.09, m.steel, 8);
    add(o, Box(2.6, 0.14, 0.4), m.steel, 0, 18, q);
  }
}
// ---- surveillance radar on a steel lattice. Returns the part that turns
function radarMast(A, x, z) {
  const m = gtM(),
    o = kitAt(A, x, z),
    H = 17,
    q = (y, a, b) => [a * lerp(3.4, 2, y / H), y, b * lerp(3.4, 2, y / H)];
  for (let y = 0; y < H - 0.1; y += H / 5) {
    const t = y + H / 5;
    for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
      rod(o, q(y, a, b), q(t, a, b), 0.14, y / H > 0.35 && y / H < 0.75 ? m.white : m.red, 6);
      rod(o, q(y, a, b), q(t, c, d), 0.06, m.steel, 5);
      rod(o, q(y, c, d), q(t, a, b), 0.06, m.steel, 5);
      rod(o, q(t, a, b), q(t, c, d), 0.07, m.steel, 5);
    }
  }
  add(o, Box(5.2, 0.25, 5.2), m.steel, 0, H, 0);
  gtRail(o, [[-2.5, H + 0.1, -2.5], [2.5, H + 0.1, -2.5], [2.5, H + 0.1, 2.5], [-2.5, H + 0.1, 2.5], [-2.5, H + 0.1, -2.5]], 1.05, m.yel);
  add(o, Cyl(0.7, 0.95, 1.6, 16), m.white, 0, H + 0.9, 0);
  add(o, Box(6, 3, 4), m.off, 6.5, 1.5, 0);
  add(o, Box(6.3, 0.2, 4.3), m.steel, 6.5, 3.05, 0);
  // the aerial: a curved orange net on a frame, the flat bar of the second radar above it
  const d = new T.Group();
  d.position.y = H + 1.7;
  d.userData.keep = 1;
  o.add(d);
  const C = new T.CylinderGeometry(6.5, 6.5, 2.9, 18, 1, true, Math.PI - 0.55, 1.1).translate(0, 1.7, 5.2),
    org = memo('rdO', () => new T.MeshStandardMaterial({ color: 0xd4551c, roughness: 0.5, side: T.DoubleSide }));
  const kd = new T.Group();
  add(kd, C, org);
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.13;
    add(kd, Box(0.07, 3, 0.18), m.white, Math.sin(a) * 6.6, 1.7, 5.2 - Math.cos(a) * 6.6);
  }
  for (const y of [0.4, 1.7, 3]) for (let i = -4; i < 4; i++) beam(kd, [Math.sin(i * 0.13) * 6.62, y, 5.2 - Math.cos(i * 0.13) * 6.62], [Math.sin((i + 1) * 0.13) * 6.62, y, 5.2 - Math.cos((i + 1) * 0.13) * 6.62], 0.08, m.white);
  beam(kd, [0, 0.2, 0], [0, 0.7, 2.9], 0.22, m.steel);
  add(kd, Box(0.7, 0.7, 0.5), m.white, 0, 0.9, 3);
  add(kd, Cyl(0.5, 0.6, 0.5, 14), m.steel, 0, 0.2, 0);
  add(kd, Box(6.4, 0.45, 0.4), m.white, 0, 3.6, -1.1);
  bake(kd);
  d.add(kd);
  return d;
}
// ---- wind sock. It turns and fills with the wind of the flight (sockStep), so it helps to judge a crosswind
function windSock(A, x, z) {
  const m = gtM(),
    o = kitAt(A, x, z);
  add(o, Cyl(0.06, 0.11, 7, 10), m.white, 0, 3.5, 0);
  for (const y of [1.5, 3.5, 5.5]) add(o, Cyl(0.1, 0.11, 0.6, 10), m.red, 0, y, 0);
  add(o, Cyl(3.6, 3.6, 0.03, 32), m.white, 0, 0.02, 0).castShadow = false;
  const s = new T.Group(),
    q = [];
  s.position.y = 6.9;
  s.userData.keep = 1;
  o.add(s);
  const org = memo('skO', () => new T.MeshStandardMaterial({ color: 0xf0661a, roughness: 0.8, side: T.DoubleSide })),
    wh = memo('skW', () => new T.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.8, side: T.DoubleSide }));
  let p = s;
  for (let i = 0; i < 5; i++) {
    // each band hangs on the one before it
    const b = new T.Group();
    b.position.z = i ? 0.74 : 0.35;
    p.add(b);
    b.add(new T.Mesh(new T.CylinderGeometry(0.46 - i * 0.055, 0.405 - i * 0.055, 0.76, 14, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 0.37), i % 2 ? wh : org));
    q.push(b);
    p = b;
  }
  s.add(new T.Mesh(new T.TorusGeometry(0.46, 0.03, 6, 18).translate(0, 0, 0.35), m.steel));
  return { s, q };
}
function sockStep(A, s, t) {
  const l = A && A.userData.sock;
  if (!l) return;
  const x = s ? s.wmX + (s.wgX || 0) * 0.5 : 2.5,
    z = s ? s.wmH + (s.wgH || 0) * 0.5 : 2,
    v = Math.hypot(x, z),
    a = Math.atan2(x, z);
  for (const k of l) {
    k.s.rotation.y = (v > 0.2 ? a : 0.6) + Math.sin(t * 1.7) * 0.07;
    k.q.forEach((b, i) => {
      const full = clamp((v / 7.7) * 5 - i, 0, 1); // 15 knots fill it
      b.rotation.x = (1 - full) * (i ? 0.42 : 0.85) * (i > 3 ? 0.6 : 1) + Math.sin(t * (5 + v * 0.4) - i * 1.1) * 0.05 * Math.min(1, v / 3);
    });
  }
}
// ---- signs beside the taxiways: boards side by side in one box on two legs. All texts share one picture
const signK = { r: ['#b3140f', '#ffffff'], y: ['#f2b705', '#15120a'], b: ['#15120a', '#f2b705'] };
const signUV = (t, k, w) => {
  const S = memo('sgA', () => {
    const c = tex(1024, 512, x => x.fillRect(0, 0, 1024, 512), { live: 1 });
    return { t: c, x: 0, y: 0, l: {}, m: Object.assign(new T.MeshStandardMaterial({ map: c, emissive: 0xffffff, emissiveMap: c, emissiveIntensity: 0.18, roughness: 0.6 }), { userData: {} }) };
  });
  if (!S.l[k + t]) {
    const W = Math.round(w * 60);
    if (S.x + W > 1024) {
      S.x = 0;
      S.y += 52;
    }
    const x = S.t.image.getContext('2d');
    x.fillStyle = signK[k][0];
    x.fillRect(S.x, S.y, W, 52);
    x.fillStyle = signK[k][1];
    x.font = 'bold 42px Arial';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(t, S.x + W / 2, S.y + 28);
    S.l[k + t] = [S.x / 1024, 1 - (S.y + 52) / 512, (S.x + W) / 1024, 1 - S.y / 512];
    S.x += W + 2;
    S.t.needsUpdate = true;
  }
  return [S.m, S.l[k + t]];
};
function taxiSign(A, x, z, ry, boards) {
  const m = gtM(),
    o = kitAt(A, x, z, ry),
    wd = t => 0.5 + t.length * 0.52,
    W = boards.reduce((a, b) => a + wd(b[0]), 0);
  let q = -W / 2;
  add(o, Box(0.24, 1.0, W + 0.14), m.black, 0, 0.92, 0);
  for (const s of [-1, 1]) add(o, Cyl(0.05, 0.05, 0.45, 6), m.steel, 0, 0.22, s * W * 0.32);
  for (const [t, k] of boards) {
    const w = wd(t),
      [mt, u] = signUV(t, k, w);
    for (const s of [-1, 1]) {
      const g = new T.PlaneGeometry(w - 0.05, 0.88),
        U_ = g.attributes.uv;
      for (let i = 0; i < 4; i++) U_.setXY(i, lerp(u[0], u[2], U_.getX(i)), lerp(u[1], u[3], U_.getY(i)));
      add(o, g, mt, s * 0.13, 0.92, s * -(q + w / 2), 0, (s * Math.PI) / 2).castShadow = false;
    }
    q += w;
  }
}
