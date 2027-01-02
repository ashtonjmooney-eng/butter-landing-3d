// ---------- what is inside the body when it breaks open: seats, floor, bins, frames and insulation behind a torn skin ----------
// The skin is cut away in its own shader. How far is worked out from where the pieces lie, so a replay closes the body again
const tornSkin = m => {
  const u = (m.userData.torn = { cut: { value: new T.Vector4() }, yc: { value: 0 }, tr: { value: [0, 1, 2, 3].map(() => new T.Vector4()) } });
  m.onBeforeCompile = function (s) {
    shareU(s);
    s.uniforms.uWx = dryU;
    s.uniforms.uCut = u.cut;
    s.uniforms.uCy = u.yc;
    s.uniforms.uTr = u.tr;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vO;uniform vec4 uCut,uTr[4];uniform float uCy;
float zz(float a){return abs(fract(a*.83+.21)-.5)*1.1+abs(fract(a*2.3)-.5)*.75+abs(fract(a*5.7+.4)-.5)*.3;}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{float rim=9.;
if(uCut.y+uCut.w>0.){float a=atan(vO.x,vO.y-uCy)*1.9;
for(int i=0;i<2;i++){float z=i==0?uCut.x:uCut.z,k=i==0?uCut.y:uCut.w;if(k>0.){float d=vO.z-z;rim=min(rim,abs(d)-k*(.08+1.15*pow(zz(a+(d>0.?.37:0.)),1.6)));}}}
for(int i=0;i<4;i++){vec4 t=uTr[i];if(t.w>0.){vec3 d=vO-t.xyz;d.z*=.42;float a=atan(d.y,d.z);rim=min(rim,length(d)-t.w*(.62+.5*zz(a*1.6)));}}
if(rim<0.)discard;
diffuseColor.rgb*=mix(.2,1.,smoothstep(.0,.3,rim));}`
      );
  };
  return m;
};
function wreckInside(S, P, l) {
  const out = [],
    co = !!S.conc,
    L = co ? { side: [0.97, 0.5], mid: [], bin: 1.42, top: 1.76 } : CAB_L[S.id],
    y0 = co ? S.yc - 0.95 : S.winY - 1.02,
    r = rng(77),
    al = M(0xa9b08c, { metalness: 0.35, roughness: 0.55 }), // primer on the frames
    alu = M(0xaab0b4, { metalness: 0.75, roughness: 0.4 }),
    ins = M(0xc7b878, { roughness: 0.95 }),
    wal = M(0xdedad0, { roughness: 0.7 }),
    bin = M(0xe6e3da, { roughness: 0.6 }),
    flr = M(0x4d545c, { roughness: 0.95 }),
    drk = M(0x23272b, { roughness: 0.9 }),
    yel = M(0xf0c02c, { roughness: 0.6 });
  const h = {},
    c = new T.Color(l.tc);
  new T.Color(l.fin).getHSL(h);
  if (h.l > 0.8 || h.s < 0.12) c.getHSL(h);
  const fab = M(new T.Color().setHSL(h.h, Math.min(0.6, h.s), clamp(h.l, 0.2, 0.3)).getHex(), { roughness: 0.95 }),
    zb1 = S.nz + S.b1,
    zb2 = S.nz + S.b2,
    zN = S.nz + (co ? 9.4 : S.nl * 1.25),
    zT = Math.min(S.nz + S.L * 0.86, zb2 + 11);
  // a tube that follows the body, a little inside the skin. a0, a1: from the top round to this angle on both sides
  const lining = (z0, z1, k, m, a0, a1) => {
    const n = Math.max(1, Math.round((z1 - z0) / 1.6)),
      N = 22,
      p = [],
      ix = [];
    for (let i = 0; i <= n; i++) {
      const z = lerp(z0, z1, i / n),
        q = sect(S, z - S.nz);
      for (let j = 0; j <= N; j++) {
        const a = lerp(a0, a1, j / N);
        p.push(Math.sin(a) * (q.hw - k), q.yc + Math.cos(a) * (q.hh - k), z);
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < N; j++) {
        const a = i * (N + 1) + j,
          b = a + N + 1;
        ix.push(a, a + 1, b, b, a + 1, b + 1); // seen from inside only: through a hole you look straight at the seats
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  for (const [n, z0, z1, cuts] of [
    ['fwd', zN, zb1, [[zb1, -1]]],
    ['mid', zb1, zb2, [[zb1, 1], [zb2, -1]]],
    ['aft', zb2, zT, [[zb2, 1]]]
  ]) {
    const w = new T.Group(),
      q0 = sect(S, (z0 + z1) / 2 - S.nz);
    w.userData.keep = 1;
    const zm = (z0 + z1) / 2,
      len_ = z1 - z0,
      half = (y, z = zm) => {
        const q = sect(S, z - S.nz);
        return (q.hw - 0.13) * Math.sqrt(Math.max(0.05, 1 - ((y - q.yc) / (q.hh - 0.13)) ** 2));
      },
      aw = Math.acos(clamp((y0 - q0.yc) / (q0.hh - 0.13), -1, 1));
    // cream panels above the floor, insulation below it. Near a cut the panels are gone and the insulation shows
    const c0 = cuts.some(k => k[0] == z0) ? 0.9 : 0,
      c1 = cuts.some(k => k[0] == z1) ? 0.9 : 0;
    add(w, lining(z0 + c0, z1 - c1, 0.13, wal, -aw, aw), wal);
    add(w, lining(z0 + 0.12, z1 - 0.12, 0.07, ins, 0, 2 * Math.PI), ins);
    // window band
    if (!co || n != 'aft')
      for (const s of [-1, 1])
        for (let z = z0 + 0.6; z < z1 - 0.4; z += S.win || 0.51) {
          const y = co ? S.yc + 0.02 : S.winY;
          add(w, Box(0.03, co ? 0.2 : 0.36, co ? 0.14 : 0.25), drk, s * (half(y, z) + 0.005), y, z);
        }
    // the upper deck: its floor and seats
    const up = S.up && [Math.max(z0 + c0, S.nz + S.up.s[0] - 1), Math.min(z1 - c1, S.nz + S.up.s[1] + 1)],
      yu = S.up ? S.up.y - 1.02 : 0;
    if (up && up[1] - up[0] > 1.5) {
      for (let z = up[0]; z < up[1] - 0.2; z += 1.06) {
        const l = Math.min(1.06, up[1] - z);
        add(w, Box(Math.min(half(yu, z), half(yu, z + l)) * 2, 0.05, l), flr, 0, yu - 0.03, z + l / 2);
        add(w, Box(half(yu - 0.12, z) * 2, 0.14, 0.05), al, 0, yu - 0.13, z);
      }
      for (const s of [-1, 1]) for (let z = up[0] + 0.4; z < up[1] - 0.3; z += S.win) add(w, Box(0.03, 0.36, 0.25), drk, s * (half(S.up.y, z) + 0.005), S.up.y, z);
    }
    // floor with its beams, the cargo hold below
    add(w, Box(half(y0) * 2, 0.05, len_ - c0 * 0.5 - c1 * 0.5), flr, 0, y0 - 0.03, zm + (c0 - c1) * 0.25);
    for (let z = z0 + 0.3; z < z1; z += 1.06) add(w, Box(half(y0 - 0.12, z) * 2, 0.14, 0.05), al, 0, y0 - 0.13, z);
    if (!co)
      for (let z = z0 + 1; z < z1 - 1.4; z += 1.75)
        if (r() < 0.72) {
          const hh = Math.min(1.5, (y0 - (q0.yc - q0.hh)) * 0.68);
          add(w, Box(Math.min(half(y0 - 0.6), 1.5) * 1.7, hh, 1.5), r() < 0.6 ? alu : M(0x8d99a4, { roughness: 0.6 }), 0, y0 - 0.24 - hh / 2, z + 0.5);
        }
    // bins, ceiling and its light line
    const tp = y0 + L.top,
      bn = y0 + L.bin,
      xi = co ? 0.66 : L.xi;
    for (const s of [-1, 1]) {
      for (let z = z0 + c0; z < z1 - c1 - 0.5; z += 1.2) {
        const xo = Math.min(half(bn + 0.3, z), half(bn + 0.3, z + 1.2));
        if (xo < xi + 0.12) continue;
        add(w, Box(xo - xi, tp - bn - 0.08, 1.17), bin, (s * (xo + xi)) / 2, (tp + bn) / 2, z + 0.6);
        // some doors have fallen open
        if (r() < 0.3) add(w, Box(0.03, 0.4, 1.1), bin, s * (xi - 0.16), tp + 0.02, z + 0.6, 0, 0, s * 1.05);
      }
      add(w, Box(0.06, 0.02, len_ - 2), M(0xfff1d8, { roughness: 0.6, emissive: 0x5a4c36 }), s * (xi - 0.12), tp + 0.02, zm);
    }
    add(w, Box(xi * 2, 0.03, len_ - c0 - c1), bin, 0, tp + 0.05, zm + (c0 - c1) / 2);
    if (L.mid.length) {
      const x = L.mid[L.mid.length - 1] + 0.05;
      for (let z = z0 + c0; z < z1 - c1 - 0.5; z += 1.2) add(w, Box(x * 2, tp - bn - 0.14, 1.17), bin, 0, (tp + bn) / 2 + 0.06, z + 0.6);
    }
    // frames and stringers that the torn skin leaves bare
    for (const [zc, d] of cuts) {
      for (let k = 0; k < 4; k++) {
        const z = zc + d * (0.22 + k * 0.5),
          q = sect(S, z - S.nz),
          N = 30;
        for (let j = 0; j < N; j++) {
          if (k == 0 && noiseN(j * 0.7, zc) < 0.36) continue;
          const a = (j / N) * 6.2832,
            b = ((j + 1) / N) * 6.2832,
            p = t => [Math.sin(t) * (q.hw - 0.065), q.yc + Math.cos(t) * (q.hh - 0.065), z];
          beam(w, p(a), p(b), 0.035, al, 0.1);
        }
      }
      const q = sect(S, zc - S.nz);
      for (let j = 0; j < 34; j++) {
        const a = (j / 34) * 6.2832,
          e = -0.1 - r() * 0.45,
          b = R1(0.12),
          x = Math.sin(a) * (q.hw - 0.04),
          y = q.yc + Math.cos(a) * (q.hh - 0.04);
        rod(w, [x, y, zc + d * 1.7], [x + b, y + R1(0.12), zc + d * -e * 0.35], 0.016, al, 4);
      }
      // hanging wires, pipes, torn floor sheets
      for (let j = 0; j < 9; j++) {
        const x = R1(q.hw * 0.72),
          y = tp + 0.1 + r() * 0.2,
          ln = 0.4 + r() * 1.3;
        rod(w, [x, y, zc + d * (0.5 + r() * 0.5)], [x + R1(0.15), y - ln, zc + d * r() * 0.5], 0.011, [drk, yel, M(0xb03a2e, { roughness: 0.7 })][j % 3], 4);
      }
      for (let j = 0; j < 7; j++) add(w, Box(0.3 + r() * 0.5, 0.025, 0.7 + r() * 0.6), j & 1 ? alu : flr, lerp(-0.8, 0.8, j / 6) * half(y0), y0 - 0.04 + R1(0.05), zc + d * (0.35 + r() * 0.3), R1(0.22), R1(0.4), R1(0.15));
    }
    // the end walls away from the cuts
    for (const [z, on] of [[z0, !c0], [z1, !c1]])
      if (on) {
        const q = sect(S, z - S.nz),
          o = add(w, new T.CylinderGeometry(q.hw - 0.1, q.hw - 0.1, 0.05, 28), wal, 0, q.yc, z, Math.PI / 2);
        o.scale.z = (q.hh - 0.1) / (q.hw - 0.1);
        add(w, Box(0.62, 1.95, 0.07), drk, L.aisle && L.aisle.length > 1 ? L.aisle[1] : 0, y0 + 0.97, z);
      }
    clean(() => bake(w));
    // seats, loose masks
    const st = new T.Group(),
      soft = (a, b, e, x, y, z, rx, m = fab) => add(st, pillow(a, b, e, { n: 4 }), m, x, y, z, rx);
    soft(0.44, 0.46, 0.15, 0, y0 + 0.43, 0, -1.5);
    soft(0.44, 0.7, 0.13, 0, y0 + 0.79, 0.27, 0.2);
    soft(0.29, 0.2, 0.15, 0, y0 + 1.06, 0.315, 0.2, M(0xf0eee8, { roughness: 0.95 }));
    add(st, Box(0.3, 0.3, 0.04), drk, 0, y0 + 0.86, 0.36, 0.2);
    add(st, Box(0.05, 0.3, 0.42), drk, 0.24, y0 + 0.5, 0.02);
    for (const z of [-0.15, 0.17]) add(st, Box(0.04, 0.36, 0.04), alu, 0.12, y0 + 0.18, z);
    clean(() => bake(st));
    const mk = new T.Group();
    rod(mk, [0, 0, 0], [0.02, -0.52, 0], 0.005, wal, 3);
    add(mk, Cyl(0.045, 0.03, 0.07, 8), yel, 0.02, -0.55, 0);
    clean(() => bake(mk));
    const A = [],
      B = [],
      m = new T.Matrix4(),
      e = new T.Euler(),
      ps = co ? 0.95 : 0.8;
    for (let z = z0 + (c0 ? 0.75 : 0.9); z < z1 - (c1 ? 0.6 : 1); z += ps) {
      const near = Math.min(...cuts.map(k => Math.abs(z - k[0])));
      for (const x of [...L.side.map(x => -x), ...L.mid, ...L.side]) {
        // the seats beside the break are bent or gone
        if (near < 1.3 && r() < 0.3) continue;
        const b = near < 2.4 ? 1 : 0.12;
        e.set(R1(0.22) * b, R1(0.3) * b, R1(0.16) * b);
        A.push(new T.Matrix4().makeTranslation(x, y0, z).multiply(m.makeRotationFromEuler(e)).multiply(new T.Matrix4().makeTranslation(0, -y0, 0)));
        if (r() < 0.45) B.push(new T.Matrix4().makeTranslation(x, bn - 0.02, z - 0.25).multiply(new T.Matrix4().makeRotationFromEuler(e.set(R1(0.25), r() * 6, R1(0.25)))));
      }
    }
    if (up)
      for (let z = up[0] + 1.2; z < up[1] - 0.8; z += 1)
        for (const x of S.id == 'A380' ? [-2.1, -1.55, -0.52, 0, 0.52, 1.55, 2.1] : [-1.5, -0.98, 0.98, 1.5]) if (half(yu + 0.9, z) > Math.abs(x) + 0.3) A.push(new T.Matrix4().makeTranslation(x, yu - y0, z));
    for (const [g, M_] of [[st, A], [mk, B]])
      for (const o of g.children) {
        if (!o.isMesh || !M_.length) continue;
        const I = new T.InstancedMesh(o.geometry, o.material, M_.length);
        M_.forEach((q, i) => I.setMatrixAt(i, q));
        I.receiveShadow = true;
        I.frustumCulled = false;
        w.add(I);
      }
    w.traverse(o => {
      if (!o.isMesh) return;
      o.userData.hub = 1; // dents bend the skin, not the seats
      o.castShadow = false;
    });
    w.visible = false;
    P[n].add(w);
    out.push(w);
  }
  return out;
}
// places where the skin rips open in a hard crash, on the side the camera moves to. Events in time, like the dents
let rips = [];
function ripOpen() {
  const S = plane.S,
    c = S.conc,
    w = S.wing[0],
    i = rips.length;
  if (i > 1) return;
  const a = i ? 0.55 : 0.95; // from the top round to the right side
  rips.push({ t: simT, x: Math.sin(a) * S.hw, y: S.yc + Math.cos(a) * S.hh, z: i ? w[2] + w[3] + S.hh * 1.5 : c ? S.nz + S.b1 + 5 : w[2] - S.hh * 0.75, r: S.hh * (i ? 0.62 : 0.8) });
}
// how far each joint has opened: 0 closed, 1 torn off
const _w1 = new V3(),
  _w2 = new V3();
const gapOf = (s, n, x, y, z) => {
  const a = s.pose[n],
    b = s.pose.mid;
  _w1.set(x, y, z).applyQuaternion(a.q).add(a.p);
  _w2.set(x, y, z).applyQuaternion(b.q).add(b.p);
  return smooth(0.12, 0.6, _w1.distanceTo(_w2));
};
function showTorn(P, s) {
  if (!P.torn) return;
  const S = P.S,
    u = P.torn;
  let on = 0;
  if (s.pose) {
    const a = gapOf(s, 'fwd', 0, S.yc, S.nz + S.b1),
      b = gapOf(s, 'aft', 0, S.yc, S.nz + S.b2),
      w = S.wing[0],
      y = S.conc ? S.yc - 0.3 : lerp(w[1], S.winY, 0.62),
      z = w[2] + w[3] * 0.42;
    u.yc.value = S.yc;
    u.cut.value.set(S.nz + S.b1, a, S.nz + S.b2, b);
    on = a + b;
    for (const i of [0, 1]) {
      const x = (i ? 1 : -1) * S.hw,
        k = gapOf(s, i ? 'wingR' : 'wingL', x, w[1], z);
      u.tr.value[i].set(x, y, z, k * S.hh * (S.conc ? 0.7 : 0.95));
      on += k;
      const q = rips[i],
        f = q ? smooth(0, 0.35, (s.t || 0) - q.t) : 0;
      if (q) u.tr.value[i + 2].set(q.x, q.y, q.z, f * q.r);
      else u.tr.value[i + 2].w = 0;
      on += f;
    }
  } else {
    u.cut.value.set(0, 0, 0, 0);
    for (const q of u.tr.value) q.w = 0;
  }
  for (const o of P.inside) o.visible = on > 0;
}
