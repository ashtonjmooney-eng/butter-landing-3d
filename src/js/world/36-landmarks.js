// ---------- landmarks ----------
const anims = []; // {f(t)} for the visible map
const LM = {
  bridge(p, x, z, L, A) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const R = M(0xe2491c, { roughness: 0.5 }),
      dy = 23,
      S = 224,
      side = 120,
      Ht = 82;
    add(g, Box(S * 2 + side * 2, 1.6, 12), R, 0, dy - 1);
    add(g, Box(S * 2 + side * 2, 0.3, 10), M(0x3a3c40), 0, dy);
    for (const s of [-1, 1]) {
      add(g, Box(S * 2 + side * 2, 0.5, 0.3), R, 0, dy + 1, s * 5.8);
      add(g, Box(S * 2 + side * 2, 0.35, 0.35), R, 0, dy - 4.6, s * 5.6);
      for (let i = -(S + side); i < S + side; i += 14) {
        beam(g, [i, dy - 1.6, s * 5.6], [i + 7, dy - 4.6, s * 5.6], 0.32, R);
        beam(g, [i + 7, dy - 4.6, s * 5.6], [i + 14, dy - 1.6, s * 5.6], 0.32, R);
      }
    }
    for (const s of [-1, 1]) {
      add(g, Box(16, 9, 24), M(0xb8b2a6), s * S, 2);
      for (const e of [-1, 1]) {
        let y = 5;
        for (const [h, w] of [
          [19, 5],
          [22, 4.4],
          [20, 3.7],
          [17, 3.1]
        ]) {
          add(g, Box(w, h, w * 0.85), R, s * S, y + h / 2, e * 8);
          add(g, Box(w + 0.7, 0.8, w * 0.85 + 0.7), R, s * S, y + h, e * 8);
          y += h;
        }
        add(g, Box(3.6, 1.6, 3.2), R, s * S, y + 0.5, e * 8);
        L.push([s * S, y + 3, e * 8, '#ff3322', 9]);
        add(g, Ball(0.6, 8), G(0xff3322), s * S, y + 2, e * 8);
      }
      for (const [y, h] of [
        [14, 3],
        [36, 4],
        [55, 4],
        [72, 4.5],
        [82, 3]
      ])
        add(g, Box(2.6, h, 16), R, s * S, y, 0);
    }
    const yc = q => {
      const a = Math.abs(q);
      return a <= S ? dy + 3 + (Ht - dy - 3) * (a / S) ** 2 : Ht - ((Ht - dy) * (a - S)) / side - 6 * Math.sin(((a - S) / side) * Math.PI);
    };
    for (const e of [-1, 1]) {
      const pt = [];
      for (let q = -(S + side); q <= S + side; q += 12) pt.push(new V3(q, yc(q), e * 8));
      add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pt), 110, 0.62, 6), R);
      for (let q = -(S + side) + 14; q < S + side; q += 14)
        if (Math.abs(Math.abs(q) - S) > 6 && yc(q) > dy + 1) rod(g, [q, dy, e * 7], [q, yc(q), e * 8], 0.13, R, 4);
    }
    for (let q = -(S + side); q <= S + side; q += 28)
      for (const e of [-1, 1]) {
        rod(g, [q, dy, e * 6], [q, dy + 6, e * 6], 0.14, R, 5);
        L.push([q, dy + 6.2, e * 6, '#ffd08a', 4]);
      }
    for (const s of [-1, 1]) add(g, Box(26, dy, 18), M(0xb8b2a6), s * (S + side + 4), dy / 2 - 2);
    A.push([[x - S - side, z, x + S + side, z], dy + 0.1]);
    L.forEach(q => {
      if (!q.d) {
        q[0] += x;
        q[2] += z;
        q.d = 1;
      }
    });
  },
  wheel(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const W = M(0xeef2f6, { roughness: 0.35, metalness: 0.2 }),
      hy = 57,
      R = 45;
    const sp = new T.Group();
    sp.position.y = hy;
    g.add(sp);
    sp.userData.keep = 1;
    for (const e of [-2, 2]) add(sp, new T.TorusGeometry(R, 0.55, 6, 72), W, 0, 0, e);
    add(sp, new T.TorusGeometry(R - 3.4, 0.35, 5, 72), W);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * 6.283,
        b = a + 0.049;
      beam(sp, [Math.cos(a) * R, Math.sin(a) * R, -2], [Math.cos(b) * (R - 3.4), Math.sin(b) * (R - 3.4), 0], 0.22, W);
      beam(sp, [Math.cos(b) * (R - 3.4), Math.sin(b) * (R - 3.4), 0], [Math.cos(a + 0.098) * R, Math.sin(a + 0.098) * R, 2], 0.22, W);
      if (i % 2 == 0) rod(sp, [Math.cos(a) * 2, Math.sin(a) * 2, i % 4 ? -2 : 2], [Math.cos(a) * (R - 3.4), Math.sin(a) * (R - 3.4), 0], 0.09, W, 4);
    }
    add(sp, Cyl(2, 2, 9, 20), W, 0, 0, 0, Math.PI / 2);
    const rimG_ = add(sp, new T.TorusGeometry(R + 0.7, 0.28, 5, 96), G(0xff4a9a));
    bake(sp);
    const caps = [...Array(32)].map((_, i) => (i / 32) * 6.283),
      cg = new T.InstancedMesh(new T.CapsuleGeometry(1.7, 2.6, 4, 10), M(0xa9d2e4, { metalness: 0.5, roughness: 0.1 }), 32),
      D = new T.Object3D();
    cg.castShadow = true;
    cg.frustumCulled = false;
    g.add(cg);
    for (const s of [-1, 1]) {
      rod(g, [s * 13, 0, 17], [0, hy, 5], 0.95, W, 10);
      rod(g, [s * 13, 0, 17], [0, hy, 5], 0.3, W);
    }
    rod(g, [0, hy, 5], [0, hy, -5], 1.2, W, 14);
    for (const s of [-1, 1]) rod(g, [0, hy, 5], [s * 24, 0, 38], 0.16, greyM, 5);
    add(g, Box(70, 1.6, 16), conc, 0, 0.8, 0);
    add(g, Box(40, 0.5, 7), wallW, 0, 4.4, 4);
    add(g, Box(24, 3, 5), glassM, 0, 2.6, 8);
    bake(g);
    anims.push({
      map: p,
      f: t => {
        const a = (t * 6.283) / 90;
        sp.rotation.z = a;
        caps.forEach((c, i) => {
          D.position.set(Math.cos(c + a) * (R + 2.6), hy + Math.sin(c + a) * (R + 2.6), 0);
          D.rotation.set(0, 0, Math.PI / 2);
          D.updateMatrix();
          cg.setMatrixAt(i, D.matrix);
        });
        cg.instanceMatrix.needsUpdate = true;
      }
    });
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * 6.283;
      L.push([x + Math.cos(a) * (R + 1), hy + Math.sin(a) * (R + 1), z, i % 2 ? '#ff4a9a' : '#7a6bff', 5]);
    }
  },
  needle(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const W = M(0xf3f1ea, { roughness: 0.4 }),
      n = 10,
      rad = y => (y < 78 ? lerp(4.2, 13.5, Math.pow(1 - y / 78, 1.7)) : lerp(4.2, 8.5, Math.pow((y - 78) / 34, 1.6)));
    for (let k = 0; k < 3; k++)
      for (const o of [-0.16, 0.16]) {
        const a = (k / 3) * 6.283 + 0.5;
        for (let i = 0; i < n; i++) {
          const y0 = (i / n) * 112,
            y1 = ((i + 1) / n) * 112,
            P = y => {
              const r = rad(y),
                b = a + o * ((4.2 / Math.max(4.2, r)) * 1.4);
              return [Math.cos(b) * r, y, Math.sin(b) * r];
            };
          beam(g, P(y0), P(y1), lerp(2.1, 1.35, i / n), W);
        }
      }
    for (let y = 12; y < 108; y += 12) {
      const t = add(g, new T.TorusGeometry(rad(y) * 0.92, 0.28, 5, 18), W, 0, y, 0, Math.PI / 2);
    }
    add(g, Cyl(2.1, 2.1, 112, 6), greyM, 0, 56);
    add(
      g,
      Lathe(
        [
          [4, 21],
          [14.5, 21.6],
          [15.4, 22.4],
          [14.5, 23.4],
          [4, 24]
        ],
        32
      ),
      W
    );
    add(
      g,
      Lathe(
        [
          [4.6, 110],
          [13.6, 113.8],
          [17, 116.2]
        ],
        40
      ),
      M(0xd6562e, { roughness: 0.45 })
    );
    add(
      g,
      Lathe(
        [
          [17, 116.2],
          [17.2, 117],
          [15.2, 117.2]
        ],
        40
      ),
      W
    );
    add(g, Cyl(14.6, 15.2, 3.4, 40), M(0x213848, { metalness: 0.7, roughness: 0.1 }), 0, 118.8);
    add(
      g,
      Lathe(
        [
          [16, 120.4],
          [15.6, 121.4],
          [8, 124.4],
          [3, 127],
          [1.4, 129]
        ],
        40
      ),
      M(0xe39a2d, { roughness: 0.4, metalness: 0.25 })
    );
    add(g, new T.TorusGeometry(17.3, 0.22, 5, 60), G(0xfff2d8), 0, 116.8, 0, Math.PI / 2);
    add(g, Cyl(0.25, 1.1, 17, 8), W, 0, 136);
    add(g, Ball(0.55, 8), G(0xff3322), 0, 145);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283;
      L.push([x + Math.cos(a) * 17.4, 117, z + Math.sin(a) * 17.4, '#fff2d8', 4]);
    }
    L.push([x, 145, z, '#ff3322', 14]);
    const lift = add(g, Box(2.4, 3.4, 2.4), yelM, 0, 0, 3.4);
    lift.userData.keep = 1;
    anims.push({
      map: p,
      f: t => {
        lift.position.y = 56 + 50 * Math.sin(t * 0.12);
      }
    });
    bake(g);
  },
  opera(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = -0.35;
    p.add(g);
    const pod = M(0xc9a48c, { roughness: 0.85 }),
      sail = M(0xf6f2e6, { roughness: 0.22, metalness: 0.05 }),
      gl = M(0x3a2a22, { roughness: 0.12, metalness: 0.5 });
    const sh = new T.Shape();
    [
      [-60, -34],
      [30, -38],
      [58, -22],
      [64, 0],
      [58, 22],
      [30, 38],
      [-60, 34]
    ].forEach((q, i) => sh[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    add(g, new T.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }), pod, 0, 9, 0, Math.PI / 2);
    for (let i = 0; i < 9; i++) add(g, Box(3, 9 - i, 52), pod, -61.5 - i * 3, (9 - i) / 2, 0);
    add(g, Box(118, 1.1, 0.4), M(0x5b3a30), 0, 6.4, 38.05);
    // each shell half is a patch of one sphere, mirrored about the ridge
    const shell = (cx, cz, h, dir, ry, w) => {
      const o = new T.Group();
      o.position.set(cx, 9, cz);
      o.rotation.y = ry;
      g.add(o);
      const n = 9;
      for (const s of [-1, 1]) {
        const pos = [],
          id = [];
        for (let i = 0; i <= n; i++)
          for (let j = 0; j <= n; j++) {
            const u = i / n,
              v = j / n; // u base->ridge, v back->mouth
            const rx = lerp(-h * 0.55, h * 0.42, v) * dir,
              ry_ = h * Math.pow(Math.sin(((0.08 + 0.92 * v) * Math.PI) / 2), 0.8),
              bz = w * Math.pow(v, 0.55) * s * 0.5;
            const a = (u * Math.PI) / 2,
              k = Math.pow(Math.cos(a), 0.75);
            pos.push(lerp(-h * 0.55 + h * 0.62 * v, -h * 0.55 + h * 1.05 * Math.pow(v, 0.9), Math.sin(a)) * dir, ry_ * Math.sin(a), bz * k);
          }
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            const a = i * (n + 1) + j,
              b = a + 1,
              c = a + n + 1,
              d = c + 1;
            s * dir > 0 ? id.push(a, b, c, b, d, c) : id.push(a, c, b, b, c, d);
          }
        for (const fl of [0, 1]) {
          const G2 = new T.BufferGeometry();
          G2.setAttribute(
            'position',
            new T.Float32BufferAttribute(
              pos.map((v, i) => (fl && i % 3 == 2 ? v * 0.96 : v)),
              3
            )
          );
          const I = id.slice();
          if (fl)
            for (let i = 0; i < I.length; i += 3) {
              const t = I[i];
              I[i] = I[i + 1];
              I[i + 1] = t;
            }
          G2.setIndex(I);
          G2.computeVertexNormals();
          add(o, G2, fl ? M(0xd9d0bd, { roughness: 0.6 }) : sail);
        }
      }
      const m = new T.Shape();
      const mx = [];
      for (let i = 0; i <= 8; i++) {
        const a = ((i / 8) * Math.PI) / 2;
        mx.push([w * 0.5 * Math.pow(Math.cos(a), 0.75) * 0.95, h * Math.sin(a) * 0.97]);
      }
      m.moveTo(-mx[0][0], 0);
      mx.forEach(q => m.lineTo(q[0], q[1]));
      mx.slice()
        .reverse()
        .forEach(q => m.lineTo(-q[0], q[1]));
      const mg = new T.ShapeGeometry(m);
      mg.rotateY(Math.PI / 2);
      const q = add(o, mg, gl, h * 0.1 * dir, 0, 0);
      const q2 = mg.clone();
      q2.rotateY(Math.PI);
      add(o, q2, gl, h * 0.1 * dir - 0.05 * dir, 0, 0);
      const wp = o.localToWorld(new V3(h * 0.25 * dir, h * 0.25, 0));
      o.updateMatrixWorld(true);
      wp.set(h * 0.25 * dir, h * 0.25, 0).applyMatrix4(o.matrix);
      wp.applyAxisAngle(new V3(0, 1, 0), -0.35);
      L.push([x + wp.x, wp.y, z + wp.z, '#ffc06a', h * 0.7]);
    };
    for (const [cz, ry, k] of [
      [-16, 0.09, 1],
      [17, -0.09, 0.86]
    ]) {
      shell(-10, cz, 36 * k, 1, ry, 34 * k);
      shell(12, cz, 29 * k, 1, ry, 30 * k);
      shell(31, cz, 21 * k, 1, ry, 25 * k);
      shell(-27, cz, 20 * k, -1, ry, 27 * k);
    }
    shell(-48, -26, 11, 1, 0.3, 13);
    shell(-52, -26, 8, -1, 0.3, 12);
    bake(g);
  },
  port(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const r = rng(4),
      cc = [0xc0392b, 0x2d6ca2, 0xe08e2b, 0x3e8e5a, 0xd9dde2, 0x8a4fa0];
    const cr = [];
    for (let i = 0; i < 5; i++) {
      const o = new T.Group();
      o.position.set(0, 0, -112 + i * 52 + (i % 2) * 9);
      g.add(o);
      const C = i % 2 ? M(0xd8452c) : M(0x2f6fb5),
        W = 16;
      for (const a of [-9, 9])
        for (const b of [-W / 2, W / 2]) {
          add(o, Box(1.7, 32, 1.7), C, a, 16, b);
          add(o, Box(2.6, 1.6, 3.6), dark, a, 0.8, b);
        }
      for (const a of [-9, 9]) {
        add(o, Box(1.4, 1.8, W), C, a, 30, 0);
        add(o, Box(1.2, 1.4, W), C, a, 11, 0);
      }
      for (const b of [-W / 2, W / 2]) {
        add(o, Box(18, 1.5, 1.4), C, 0, 11, b);
        beam(o, [-9, 11, b], [9, 30, b], 0.9, C);
      }
      for (const b of [-3, 3]) add(o, Box(66, 2.1, 1.1), C, 14.5, 33, b);
      for (let k = -16; k < 46; k += 7) add(o, Box(0.7, 0.8, 6), C, k, 33.4, 0);
      for (const b of [-3, 3]) {
        beam(o, [9, 32, b], [6, 47, 0], 1, C);
        beam(o, [-9, 32, b], [6, 47, 0], 1, C);
        beam(o, [6, 47, 0], [27, 34, b], 0.4, C);
        beam(o, [6, 47, 0], [45, 34, b], 0.4, C);
        beam(o, [6, 47, 0], [-17, 34, b], 0.4, C);
      }
      add(o, Box(8, 4.4, 6.6), wallW, -10, 36.6, 0);
      add(o, Box(3, 3, 3), glassM, 16, 30.4, 2.2);
      L.push([x + 6, 48, z + o.position.z, '#ff3322', 6], [x, 33, z + o.position.z, '#ffb45a', 11]);
      cr.push(o);
    }
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 17; b++) {
        const h = 1 + ((r() * 4.6) | 0);
        if (r() < 0.14) continue;
        for (let k = 0; k < h; k++)
          add(g, Box(2.44, 2.5, 12.2), M(cc[(r() * 6) | 0]), -24 - a * 17 - (b % 3) * 2.9, 1.3 + k * 2.6, -122 + b * 14 + (b % 3) * 0.6);
      }
    const tr = add(g, Box(3.5, 1.5, 5), yelM, 20, 31.6, cr[2].position.z);
    tr.userData.keep = 1;
    const bx = add(g, Box(2.5, 2.6, 12), M(0xe08e2b), 20, 20, cr[2].position.z);
    bx.userData.keep = 1;
    anims.push({
      map: p,
      f: t => {
        const q = 26 + 15 * Math.sin(t * 0.16);
        tr.position.x = bx.position.x = q;
        bx.position.y = 19 + 7 * Math.cos(t * 0.32);
      }
    });
    // ship alongside
    const sh = new T.Shape();
    [
      [0, -12],
      [142, -12],
      [160, 0],
      [142, 12],
      [0, 12]
    ].forEach((q, i) => sh[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    const s = new T.Group();
    s.position.set(33, 0, 86);
    s.rotation.y = Math.PI / 2;
    g.add(s);
    const hg = new T.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false });
    add(s, hg, M(0x20344c), 0, 9.5, 0, Math.PI / 2);
    add(s, new T.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false }), M(0x9c2f2a), 0, 1.4, 0, Math.PI / 2);
    add(s, Box(12, 17, 20), wallW, 16, 18, 0);
    add(s, Box(12.4, 1.6, 24), glassM, 16, 24, 0);
    add(s, Cyl(2, 2.4, 9, 12), M(0xe08e2b), 7, 20, 0);
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        const h = 1 + ((r() * 4) | 0);
        for (let k = 0; k < h; k++) add(s, Box(12.2, 2.5, 2.44), M(cc[(r() * 6) | 0]), 32 + a * 13.6, 10.8 + k * 2.6, -9.4 + b * 2.7);
      }
    bake(g, 200);
  },
  stadium(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const nU = 72,
      nV = 12,
      pos = [],
      uv = [],
      id = [];
    const A = 88,
      B = 78;
    for (let i = 0; i <= nU; i++) {
      const a = (i / nU) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 0.84,
        ex = Math.sign(c) * Math.abs(c) ** e,
        ez = Math.sign(s) * Math.abs(s) ** e;
      for (let j = 0; j <= nV; j++) {
        const v = j / nV,
          t = v * Math.PI * 0.98,
          rr = 1 - 0.27 * (1 - Math.cos(t)) + 0.06 * Math.sin(t),
          y = 2 + 32 * Math.pow(Math.sin(((Math.min(t, Math.PI * 0.55) / (0.55 * Math.PI)) * Math.PI) / 2), 0.8) - Math.max(0, t - Math.PI * 0.55) * 4;
        pos.push(ex * A * rr, y, ez * B * rr);
        uv.push((i / nU) * 24, v * 6);
      }
    }
    for (let i = 0; i < nU; i++)
      for (let j = 0; j < nV; j++) {
        const a = i * (nV + 1) + j,
          b = a + nV + 1;
        id.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const G2 = new T.BufferGeometry();
    G2.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    G2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    G2.setIndex(id);
    G2.computeVertexNormals();
    const dm = k =>
      tex(128, 128, x => {
        x.fillStyle = k ? '#e0243a' : '#dfe4ea';
        x.fillRect(0, 0, 128, 128);
        const g = x.createRadialGradient(64, 64, 4, 64, 64, 66);
        g.addColorStop(0, k ? '#ff6a78' : '#ffffff');
        g.addColorStop(1, k ? '#a3122a' : '#c7ced6');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(64, 0);
        x.lineTo(128, 64);
        x.lineTo(64, 128);
        x.lineTo(0, 64);
        x.fill();
        x.strokeStyle = k ? '#5a0a18' : '#97a1ac';
        x.lineWidth = 4;
        x.stroke();
      });
    const sm = new T.MeshStandardMaterial({ map: dm(0), emissive: 0xffffff, emissiveMap: dm(1), emissiveIntensity: 0, roughness: 0.35, side: T.DoubleSide });
    nightCbs.push(n => (sm.emissiveIntensity = n * 1.1));
    add(g, G2, sm);
    const bowl = [];
    for (let i = 0; i < 9; i++) bowl.push([42 + i * 3.4, 1 + i * 3]);
    for (let i = 0; i < 8; i++) {
      const o = add(g, Lathe([bowl[i], [bowl[i + 1][0], bowl[i][1]], bowl[i + 1]], 48), M(i % 3 ? 0xc42a38 : 0xe9edf2), 0, 0, 0);
      o.scale.set(1.13, 1, 0.98);
    }
    const gr = M(0x3f8a35),
      g2 = M(0x4e9c41);
    for (let i = 0; i < 8; i++) add(g, Box(9.2, 0.3, 48), i % 2 ? gr : g2, -32.2 + i * 9.2, 1, 0);
    add(g, Box(76, 0.2, 52), gr, 0, 0.85, 0);
    for (const [a, b, c, d] of [
      [0, 0, 0.4, 48],
      [-36.6, 0, 0.4, 48],
      [36.6, 0, 0.4, 48],
      [0, 24, 73, 0.4],
      [0, -24, 73, 0.4],
      [-30, 0, 0.3, 22],
      [30, 0, 0.3, 22]
    ])
      add(g, Box(c, 0.1, d), wallW, a, 1.18, b);
    add(g, new T.TorusGeometry(6.5, 0.18, 4, 30), wallW, 0, 1.18, 0, Math.PI / 2);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 6.283;
      L.push([x + Math.cos(a) * 52, 33, z + Math.sin(a) * 45, '#ffffff', 5]);
    }
    bake(g);
  },
  castle(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = 0.35;
    p.add(g);
    const W = M(0xf1eee4, { roughness: 0.8 }),
      Rf = M(0x4c5f75, { roughness: 0.55 }),
      bk = M(0xa9523c),
      rk = M(0x7d7a70, { flatShading: true }),
      top = 56;
    {
      const c = new T.ConeGeometry(118, top + 34, 30, 9),
        q = c.attributes.position;
      for (let i = 0; i < q.count; i++) {
        let X = q.getX(i),
          Y = q.getY(i) + (top + 34) / 2,
          Z = q.getZ(i);
        const n = fbmN(X / 19 + Math.atan2(Z, X) * 3, Y / 13 + Z / 21);
        if (Y > top) {
          Y = top - 0.2;
          const a = Math.hypot(X, Z) || 1;
          X *= 1.35;
          Z *= 0.8;
        } else {
          const f = 1 + (n - 0.45) * 0.75;
          X *= f * 1.25;
          Z *= f * 0.86;
        }
        q.setXYZ(i, X, Y, Z);
      }
      const n = c.toNonIndexed();
      n.computeVertexNormals();
      const cl = [],
        P = n.attributes.position,
        N = n.attributes.normal;
      for (let i = 0; i < P.count; i++) {
        const k =
          N.getY(i) > 0.62 && P.getY(i) < top - 3
            ? new T.Color(0x466b35)
            : new T.Color(0x8a867a).multiplyScalar(0.75 + 0.4 * noiseN(P.getX(i) / 9, P.getY(i) / 9));
        cl.push(k.r, k.g, k.b);
      }
      n.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
      n.setAttribute('bare', new T.BufferAttribute(new Float32Array(P.count).fill(1), 1));
      add(g, n, terrMat).userData.keep = 1;
    }
    const y = top - 1,
      win = (a, b, c, ry = 0) => {
        const o = new T.Group();
        o.position.set(a, b, c);
        o.rotation.y = ry;
        g.add(o);
        add(o, Box(0.9, 2, 0.25), M(0x2c2a33), 0, 0, 0);
        add(o, Cyl(0.45, 0.45, 0.25, 8), M(0x2c2a33), 0, 1, 0, Math.PI / 2);
        add(o, Box(0.6, 1.6, 0.3), G(0xb07430), 0, 0, 0.02);
      };
    const tower = (a, c, r, h, rh = r * 4.2) => {
      add(g, Cyl(r, r * 1.06, h, 14), W, a, y + h / 2, c);
      add(g, Cyl(r * 1.22, r, r * 0.8, 14), W, a, y + h, c);
      add(g, Cyl(r * 1.22, r * 1.22, r * 0.7, 14), W, a, y + h + r * 0.7, c);
      for (let i = 0; i < 8; i++) {
        const q = (i / 8) * 6.283;
        add(g, Box(r * 0.24, r * 0.55, r * 0.18), M(0x2c2a33), a + Math.cos(q) * r * 1.2, y + h + r * 0.7, c + Math.sin(q) * r * 1.2, 0, -q + Math.PI / 2);
      }
      add(g, cone(r * 1.45, rh, 14), Rf, a, y + h + r * 1.05 + rh / 2, c);
      add(g, Cyl(0.09, 0.09, 2.4, 5), M(0xd8b04a, { metalness: 0.8, roughness: 0.3 }), a, y + h + r * 1.05 + rh + 1, c);
      for (let k = 6; k < h - 4; k += 7) win(a + r * 0.72, y + k, c + r * 0.72, Math.PI / 4);
    };
    const roofed = (a, c, w, d, h, rh) => {
      add(g, Box(w, h, d), W, a, y + h / 2, c);
      const s = new T.Shape();
      s.moveTo(-d / 2 - 0.7, 0);
      s.lineTo(0, rh);
      s.lineTo(d / 2 + 0.7, 0);
      const e = new T.ExtrudeGeometry(s, { depth: w + 1, bevelEnabled: false });
      e.rotateY(Math.PI / 2);
      add(g, e, Rf, a - w / 2 - 0.5, y + h, c);
      for (const f of [-1, 1])
        for (let q = 5; q < h - 2; q += 6) for (let k = -w / 2 + 3; k < w / 2 - 1; k += 4.4) win(a + k, y + q, c + f * (d / 2 + 0.05), f < 0 ? Math.PI : 0);
    };
    roofed(-22, 0, 58, 17, 30, 13);
    roofed(24, -9, 34, 11, 18, 8);
    roofed(24, 11, 30, 9, 14, 7);
    roofed(52, 0, 12, 22, 13, 7);
    add(g, Box(14, 16, 17), bk, 66, y + 7.5, 0);
    for (const e of [-1, 1]) {
      add(g, Cyl(2.6, 2.8, 19, 12), bk, 72, y + 9, e * 8);
      add(g, cone(3.7, 8, 12), Rf, 72, y + 22, e * 8);
    }
    add(g, Box(3, 7, 5), M(0x2c2a33), 72, y + 3.5, 0);
    for (let k = -6; k <= 6; k += 3) add(g, Box(14.4, 1.6, 1.4), bk, 66, y + 16, k);
    add(g, Box(44, 3, 30), W, 40, y + 0.6, 0);
    tower(8, -11, 4.1, 58);
    tower(-52, 9, 3.4, 40);
    tower(-52, -9, 2.9, 35);
    tower(5, 10, 2.6, 38);
    tower(40, 14, 2.2, 24);
    tower(42, -14, 2.5, 28);
    tower(-20, -9, 1.8, 40);
    tower(58, -10, 1.9, 19);
    for (const q of [-38, -22, -6]) {
      add(g, Box(4, 5, 4), W, q, y + 32, 7);
      add(g, cone(3.2, 5, 4), Rf, q, y + 37, 7, 0, Math.PI / 4);
    }
    for (const [a, b, s] of [
      [-40, 14, 30],
      [0, 14, 34],
      [40, 16, 22],
      [8, 58, 22]
    ])
      L.push([x + a * 0.94, y + b * 0.8 + 10, z - a * 0.34 + 14, '#ffb765', s]);
    bake(g);
  },
  viaduct(p, x, z, L, A, B) {
    const st = M(0xb9ae98, { roughness: 0.9 }),
      st2 = M(0xa59a84, { roughness: 0.9 }),
      g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const R = 170,
      n = 8,
      sp = 15,
      H = 42,
      pt = q => {
        const a = q / R;
        return [Math.sin(a) * R, (1 - Math.cos(a)) * -R, a];
      };
    for (let i = 0; i < n; i++) {
      const q = (i - (n - 1) / 2) * sp,
        [a, c, t] = pt(q),
        o = new T.Group();
      o.position.set(a, 0, c);
      o.rotation.y = t;
      g.add(o);
      const s = new T.Shape();
      s.moveTo(-sp / 2 - 0.1, H - 14);
      s.lineTo(-sp / 2 - 0.1, H);
      s.lineTo(sp / 2 + 0.1, H);
      s.lineTo(sp / 2 + 0.1, H - 14);
      s.lineTo(sp / 2 - 1.7, H - 14);
      s.absarc(0, H - 8.6, sp / 2 - 1.7, 0, Math.PI, false);
      s.lineTo(-sp / 2 + 1.7, H - 14);
      const e = new T.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 14 });
      add(o, e, st, 0, 0, -2.5);
      for (const e2 of [-1, 1]) {
        add(o, Box(sp + 0.2, 0.5, 0.6), st2, 0, H + 0.2, e2 * 2.7);
        add(o, Box(sp + 0.2, 1.1, 0.25), st2, 0, H + 0.8, e2 * 2.6);
      }
      add(o, Box(sp + 0.2, 0.25, 2.6), M(0x6a5f55), 0, H + 0.25, 0);
    }
    for (let i = 0; i <= n; i++) {
      const [a, c, t] = pt((i - n / 2) * sp),
        k = add(g, new T.CylinderGeometry(2.5, 4.1, H - 13, 4, 1), st, a, (H - 13) / 2, c, 0, t + Math.PI / 4);
      k.scale.z = 1.15;
      for (let y = 6; y < H - 15; y += 5) {
        const w = lerp(4.1, 2.5, y / (H - 13));
        const b = add(g, new T.CylinderGeometry(w + 0.08, w + 0.12, 0.35, 4, 1), st2, a, y, c, 0, t + Math.PI / 4);
        b.scale.z = 1.15;
      }
    }
    // cliffs with tunnel portals at both ends
    for (const s of [-1, 1]) {
      const [a, c, t] = pt(s * ((n / 2) * sp + 6));
      const h = new T.SphereGeometry(66, 48, 22, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 80 / 66, 1).translate(0, -46, 0),
        q = h.attributes.position;
      const vm = {};
      for (let i = 0; i < q.count; i++) {
        const X = q.getX(i),
          Y = q.getY(i),
          Z = q.getZ(i),
          f = 1 + (noiseN(X / 14 + s * 9, Y / 14 + Z / 14) - 0.5) * 0.36;
        q.setXYZ(i, X * f, Y, Z * f);
      }
      h.computeVertexNormals();
      const off = 48;
      const o = add(g, hillG(h, 0x4a5e34), terrMat, a + s * off * Math.cos(t), 44, c - s * off * Math.sin(t) * 1);
      o.userData.keep = 1;
      const pr = new T.Group();
      pr.position.set(a, 0, c);
      pr.rotation.y = t;
      g.add(pr);
      add(pr, Box(14, H + 1, 10), M(0x76746a, { flatShading: true }), s * 5, (H + 1) / 2, 0);
      add(pr, Box(7, 13, 12), st, s * 5, H + 6, 0);
      add(pr, Box(0.3, 6.6, 4.6), dark, s * 1.4, H + 3.4, 0);
      add(pr, Cyl(2.3, 2.3, 0.3, 14), dark, s * 1.4, H + 6.4, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < 34; i++) {
        const an = i * 2.4,
          rr = 22 + ((i * 7) % 36);
        B.push([
          x + a + s * off + Math.cos(an) * rr,
          Math.sqrt(Math.max(0, 1 - (rr / 66) ** 2)) * 80 - 7,
          z + c + Math.sin(an) * rr,
          i,
          0.8 + (i % 4) * 0.15,
          leafs[i % 5]
        ]);
      }
    }
    bake(g);
    const cars = [];
    const rd = M(0xc8102e, { roughness: 0.35 }),
      cr = M(0xf0e8d2);
    for (let i = 0; i < 6; i++) {
      const o = new T.Group();
      g.add(o);
      o.userData.keep = 1;
      add(o, Box(13, 3.1, 2.6), rd, 0, 2.2);
      add(o, Box(13.05, 0.35, 2.65), cr, 0, 1.5);
      add(o, Box(12.6, 0.4, 2.3), M(0x8d9299), 0, 3.9);
      if (i) {
        for (let k = -5; k <= 5; k += 1.6) add(o, Box(1.1, 0.95, 2.68), i % 2 ? G(0x7a6238) : G(0x6f5a38), k, 2.7);
      } else {
        add(o, Box(1.6, 1.1, 2.4), glassM, 5.8, 2.9);
        add(o, Box(4, 0.9, 1.6), greyM, -1, 4.4);
      }
      for (const k of [-4.4, 4.4]) add(o, Box(2.6, 0.8, 2), dark, k, 0.5);
      bake(o);
      cars.push(o);
    }
    const half = (n / 2) * sp + 16;
    anims.push({
      map: p,
      f: t => {
        const q = ((t * 13) % (half * 2 + 330)) - half;
        cars.forEach((o, i) => {
          const s = q - i * 13.8;
          o.visible = Math.abs(s) < half;
          const [a, c, b] = pt(clamp(s, -half, half));
          o.position.set(a, H + 0.3, c);
          o.rotation.y = b;
        });
      }
    });
  },
  dam(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const C = M(0xb7b8b2, { roughness: 0.88 }),
      nU = 40,
      nV = 14,
      H = 108,
      pos = [],
      id = [],
      col = [];
    const P = (u, v, f) => {
      const hw = lerp(34, 100, Math.pow(v, 0.8)),
        a = u * hw,
        R = 130,
        bow = Math.sqrt(R * R - a * a) - R,
        th = lerp(13, 4, v),
        lean = Math.sin(v * Math.PI) * 4;
      return [a, v * H, -bow * -1 - 0 + (f ? 0 : -th) + lean];
    };
    for (const f of [1, 0]) {
      const b0 = pos.length / 3;
      for (let j = 0; j <= nV; j++)
        for (let i = 0; i <= nU; i++) {
          const q = P((i / nU) * 2 - 1, j / nV, f);
          pos.push(q[0], q[1], -q[2] * 0 + q[2]);
          const s = (j % 2 ? 0.95 : 1) * (0.92 + 0.12 * noiseN(i * 0.7, j * 0.35)) * (j < 4 ? 0.9 : 1);
          col.push(0.47 * s, 0.475 * s, 0.44 * s);
        }
      for (let j = 0; j < nV; j++)
        for (let i = 0; i < nU; i++) {
          const a = b0 + j * (nU + 1) + i,
            b = a + nU + 1;
          f ? id.push(a, a + 1, b, b, a + 1, b + 1) : id.push(a, b, a + 1, b, b + 1, a + 1);
        }
    }
    const G2 = new T.BufferGeometry();
    G2.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    G2.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    G2.setIndex(id);
    G2.computeVertexNormals();
    add(g, G2, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }));
    for (let i = 0; i < nU; i++) {
      const a = P((i / nU) * 2 - 1, 1, 1),
        b = P(((i + 1) / nU) * 2 - 1, 1, 1);
      beam(g, [a[0], H + 0.5, a[2] - 2], [b[0], H + 0.5, b[2] - 2], 6.4, C, 1);
      beam(g, [a[0], H + 1.6, a[2] + 1], [b[0], H + 1.6, b[2] + 1], 0.4, C, 1.3);
      if (i % 4 == 0) {
        rod(g, [a[0], H, a[2]], [a[0], H + 6, a[2]], 0.13, greyM, 5);
        L.push([x + a[0], H + 6.2, z + a[2], '#ffdca0', 6]);
      }
    }
    for (const q of [-11, 0, 11]) {
      const a = P(q / 100, 0.93, 1);
      add(g, Box(7, 5, 1.6), dark, q, H * 0.93, a[2] + 0.2);
    }
    for (const s of [-1, 1]) add(g, Box(6, 11, 8), C, s * 24, H + 4, P(s * 0.24, 1, 1)[2] - 2);
    bake(g);
    const wm = mulU(
      new T.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, side: T.DoubleSide, depthWrite: false }),
      s => s.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;'),
      s =>
        s
          .replace('#include <common>', '#include <common>\nvarying vec2 vQ;uniform float uT,uNight;' + NOI)
          .replace(
            '#include <opaque_fragment>',
            'float q=nn(vec2(vQ.x*13.,vQ.y*5.+uT*1.6))*.6+nn(vec2(vQ.x*31.,vQ.y*13.+uT*3.2))*.4;diffuseColor.a=smoothstep(.25,.62,q)*smoothstep(0.,.14,vQ.x)*(1.-smoothstep(.86,1.,vQ.x))*.9;outgoingLight*=mix(1.,.16,uNight);\n#include <opaque_fragment>'
          )
    );
    const wp = new T.PlaneGeometry(34, 1, 1, 14),
      w = wp.attributes.position;
    const z0 = P(0, 0.92, 1)[2] + 1.6;
    for (let i = 0; i < w.count; i++) {
      const v = 0.5 - w.getY(i);
      w.setXYZ(i, w.getX(i) * (1 + v * 0.35), H * 0.92 * (1 - v * v * 1), z0 + v * 22);
    }
    wp.computeVertexNormals();
    const wf = new T.Mesh(wp, wm);
    wf.renderOrder = 5;
    g.add(wf);
    // lake surface behind the wall
    const lk = noMir(new T.Mesh(new T.PlaneGeometry(520, 470), waterL));
    lk.rotation.x = -Math.PI / 2;
    lk.position.set(0, H - 6, -245);
    lk.receiveShadow = true;
    wets.push(lk);
    g.add(lk);
  },
  turbine(p, x, z, y, i) {
    const g = new T.Group();
    g.position.set(x, y - 1, z);
    g.rotation.y = 0.3;
    p.add(g);
    const W = M(0xf2f4f5, { roughness: 0.4 });
    add(
      g,
      Lathe(
        [
          [2.3, 0],
          [2.1, 8],
          [1.25, 80]
        ],
        16
      ),
      W,
      0,
      0,
      0
    );
    add(g, Cyl(3.4, 3.8, 1.2, 16), conc, 0, 0.4);
    const nb = new T.Group();
    add(g, Box(3.5, 3.8, 10.5), W, 0, 81.5, -1.5);
    add(g, Box(3.2, 0.5, 3), W, 0, 83.6, -4);
    add(g, Ball(0.4, 8), G(0xff3322), 0, 84.4, -4.5);
    const h = new T.Group();
    h.position.set(0, 81.5, 5);
    h.userData.keep = 1;
    g.add(h);
    const nc = add(h, Ball(1.9, 14), W);
    nc.scale.z = 1.5;
    for (let k = 0; k < 3; k++) {
      const b = new T.Group();
      b.rotation.z = (k / 3) * 6.283;
      h.add(b);
      const s = [
        [1, 1.2, 0.5],
        [5, 3.4, 0.32],
        [12, 3, 0.22],
        [24, 2.1, 0.16],
        [36, 1.3, 0.13],
        [44, 0.35, 0.1]
      ].map(([r, c, t], n) => [r, 0, -c * 0.35, c, t, 0.35 - n * 0.06]);
      const f = foil(s);
      f.rotateZ(Math.PI / 2);
      f.rotateY((Math.PI / 2) * 0);
      const q = add(b, f, W);
      q.rotation.y = Math.PI / 2;
    }
    bake(h);
    bake(g);
    anims.push({
      map: p,
      f: t => {
        h.rotation.z = -t * 1.45 - i * 1.3;
      }
    });
    return [x, y + 84, z - 4.5, '#ff3322', 9];
  },
  church(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = -0.5;
    p.add(g);
    const W = M(0xf7f3e8),
      Rr = M(0xa8452f),
      D = M(0x4f7f6b, { metalness: 0.5, roughness: 0.4 }),
      Au = M(0xe2b84a, { metalness: 0.9, roughness: 0.25 });
    add(g, Box(11, 8, 24), W, 0, 4, 4);
    const s = new T.Shape();
    s.moveTo(-6.2, 0);
    s.lineTo(0, 7.4);
    s.lineTo(6.2, 0);
    add(g, new T.ExtrudeGeometry(s, { depth: 25, bevelEnabled: false }), Rr, 0, 8, -8.4);
    add(g, Cyl(4.2, 4.2, 7, 12), W, 0, 3.5, 16);
    add(g, cone(4.9, 5, 12), Rr, 0, 9.5, 16);
    add(g, Box(6.4, 22, 6.4), W, 0, 11, -11);
    for (const y of [7, 14, 21.6]) add(g, Box(6.9, 0.5, 6.9), M(0xe0d3b4), 0, y, -11);
    const o = add(
      g,
      Lathe(
        [
          [3.6, 0],
          [2.5, 0.9],
          [3.5, 2.6],
          [3.7, 3.4],
          [3, 5],
          [1.3, 6.4],
          [0.75, 7.4],
          [1, 8],
          [0.35, 9],
          [0, 10.4]
        ],
        20
      ),
      D,
      0,
      22,
      -11
    );
    add(g, Ball(0.42, 10), Au, 0, 32.4, -11);
    add(g, Box(0.22, 2.8, 0.22), Au, 0, 34, -11);
    add(g, Box(1.5, 0.22, 0.22), Au, 0, 34.4, -11);
    for (const [a, b, r] of [
      [0, -3.24, Math.PI],
      [0, 3.24, 0],
      [3.24, 0, Math.PI / 2],
      [-3.24, 0, -Math.PI / 2]
    ]) {
      add(g, Cyl(1.5, 1.5, 0.12, 20), G(0xe9dfc2), a, 18, -11 + b, Math.PI / 2, 0, r);
      const h = new T.Group();
      h.position.set(a * 1.03, 18, -11 + b * 1.03);
      h.rotation.y = r;
      g.add(h);
      add(h, Box(0.14, 1.1, 0.06), dark, 0, 0.45, 0.05);
      add(h, Box(0.8, 0.14, 0.06), dark, 0.3, 0, 0.05);
      add(h, Box(1.6, 2.6, 0.1), M(0x3d3128), 0, -5.6, 0);
    }
    for (const e of [-1, 1])
      for (let k = -4; k < 14; k += 4.4) {
        add(g, Box(0.15, 3.4, 1.3), G(0x8a6a38), e * 5.52, 4.4, k);
        add(g, Cyl(0.65, 0.65, 0.15, 10), G(0x8a6a38), e * 5.52, 6.1, k, 0, 0, Math.PI / 2);
      }
    add(g, Box(2.6, 4, 0.3), M(0x5a3522), 0, 2, -14.3);
    for (const [a, b, w, d] of [
      [-17, 2, 0.7, 44],
      [17, 2, 0.7, 44],
      [0, 24, 34, 0.7],
      [-10, -20, 14, 0.7],
      [10, -20, 14, 0.7]
    ])
      add(g, Box(w, 1.5, d), M(0xd8d2c2), a, 0.75, b);
    L.push([x, 20, z - 10, '#ffd9a0', 12]);
    bake(g);
  },
  tower(p, x, z, L) {
    const g = new T.Group();
    g.position.set(x, 0, z);
    p.add(g);
    const lab = tex(2048, 512, (c, w, h) => {
      c.fillStyle = '#dceaf2';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c8372d';
      c.fillRect(0, h * 0.72, w, h * 0.09);
      c.fillStyle = '#c8372d';
      c.font = '900 175px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (const u of [0.25, 0.75]) {
        c.fillText('MAPLE', u * w, h * 0.5);
      }
    });
    const m = new T.MeshStandardMaterial({ map: lab, roughness: 0.35 }),
      W = M(0xdceaf2, { roughness: 0.35 });
    const b = add(g, new T.SphereGeometry(9.5, 40, 24), m, 0, 34, 0, 0, -0.9);
    b.scale.y = 0.8;
    b.userData.keep = 1;
    add(
      g,
      Lathe(
        [
          [6.4, 0],
          [5.2, 2],
          [2.5, 8],
          [2.1, 14],
          [2.1, 24],
          [3.6, 28],
          [6, 30.5]
        ],
        24
      ),
      W
    );
    add(g, new T.TorusGeometry(3, 0.1, 5, 24), greyM, 0, 42.4, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++) add(g, Cyl(0.06, 0.06, 1.2, 4), greyM, Math.cos(i * 0.785) * 3, 41.8, Math.sin(i * 0.785) * 3);
    add(g, Ball(0.4, 8), G(0xff3322), 0, 42.6);
    add(g, Box(1.4, 2.6, 0.2), M(0x5a6b78), 0, 1.3, 6.1);
    for (let y = 3; y < 26; y += 1) add(g, Box(0.7, 0.08, 0.08), greyM, 2.4, y, 1.4);
    L.push([x, 43, z, '#ff3322', 7]);
    bake(g);
  }
};
