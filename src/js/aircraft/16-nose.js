// ---------- jet noses: one shape per type, with real window openings ----------
// s = metres back from the tip, t = angle round the section (0 = top, pi = bottom).
// The outline was measured from scale drawings; docs/RECIPES.md says how to add another type.
const smax = (a, b, r) => (a + b + Math.sqrt((a - b) ** 2 + r * r)) / 2,
  smin = (a, b, r) => (a + b - Math.sqrt((a - b) ** 2 + r * r)) / 2;
const NOSE = {
  A320: {
    len: 5.2,
    tip: 3.086,
    // height of the top line above the tip: radome and forehead, then the windscreen slope, then the crown
    up: s => smax(0.3993 * Math.pow(s / 0.11294, 0.445), smin(1.193 + 1.0747 * (s - 1.289), 2.829 - 0.12 * Math.pow(Math.max(0, 4.706 - s), 2.047), 0.08), 0.05),
    // the forehead alone, as it would run on under the windscreen
    low: s => 0.3993 * Math.pow(s / 0.11294, 0.445) - 0.06 * smooth(0.7, 1.25, s),
    down: s => 1.311 * Math.pow(1 - Math.pow(Math.max(0, 1 - s / 5.647), 3.57), 0.46),
    wide: s => 1.975 * Math.pow(1 - Math.pow(Math.max(0, 1 - s / 4.706), 1.591), 0.62 - 0.07 * Math.exp(-s / 0.5)),
    // how much the shoulders are drawn in beside the windscreen
    pinch: s => 0.21 * Math.exp(-(((s - 2) / 0.6) ** 2)) + 0.11 * Math.exp(-(((s - 3.3) / 0.75) ** 2)),
    // window corners [s, height, sideways or 0 = on the skin], one side
    panes: [
      [
        [1.31, 4.28, 0.05],
        [1.77, 4.235],
        [2.26, 4.86],
        [1.84, 4.835, 0.05]
      ],
      [
        [1.9, 4.235],
        [2.78, 4.235],
        [2.8, 4.865],
        [2.37, 4.865]
      ],
      [
        [2.91, 4.235],
        [3.38, 4.235],
        [3.38, 4.66],
        [3.2, 4.865],
        [2.93, 4.865]
      ]
    ]
  }
};
for (const S of SPEC) S.nose = NOSE[S.id];
// section of a measured nose: widest at ym, ht above it and hb below it
function noseSect(S, s) {
  const N = S.nose,
    q = Math.max(s, 0),
    top = N.tip + N.up(q),
    bot = N.tip - N.down(q),
    ym = lerp(N.tip, S.yc, smooth(0, N.len, s));
  return { yc: (top + bot) / 2, hh: (top - bot) / 2, hw: Math.max(0.004, N.wide(q)), ym, ht: top - ym, hb: ym - bot, k: N.pinch(s) };
}
// angle of the skin at height y, and height of the belly skin at x: used by paint, gear doors and probes
const skinT = (S, s, y) => {
    const q = sect(S, s),
      d = y - (q.ym ?? q.yc);
    return Math.acos(clamp(d / (q.ym === undefined ? q.hh : d > 0 ? q.ht : q.hb), -1, 1));
  },
  skinLow = (S, s, x) => {
    const q = sect(S, s);
    return (q.ym ?? q.yc) - (q.hb ?? q.hh) * Math.sqrt(Math.max(0, 1 - (x / q.hw) ** 2));
  };
// smooth body before the flat glass is let in: [x, y, s] on the right side
const skin0 = (S, s, t, q = sect(S, s)) => {
  const c = Math.cos(t),
    n = Math.sin(t),
    d = Math.sin(2 * t);
  return new V3(q.hw * n * (1 - (c > 0 ? (q.k || 0) * d * d : 0)), (q.ym ?? q.yc) + c * (c > 0 ? (q.ht ?? q.hh) : (q.hb ?? q.hh)), s);
};
// flat planes of the three panes on the right side, with their outlines in plane coordinates
function nosePanes(S) {
  const N = S.nose;
  if (N.flat) return N.flat;
  return (N.flat = N.panes.map(c => {
    const p = c.map(([s, y, x]) => {
        const v = skin0(S, s, skinT(S, s, y));
        if (x) v.x = x;
        return v;
      }),
      o = p.reduce((a, v) => a.add(v), new V3()).multiplyScalar(1 / p.length),
      n = new V3();
    p.forEach((v, i) => n.add(v.clone().sub(o).cross(p[(i + 1) % p.length].clone().sub(o))));
    n.normalize();
    if (n.x < 0) n.negate();
    const e1 = new V3(0, 1, 0).cross(n).normalize(),
      e2 = n.clone().cross(e1),
      q = p.map(v => [v.clone().sub(o).dot(e1), v.clone().sub(o).dot(e2)]);
    let a = 0;
    q.forEach((v, i) => (a += v[0] * q[(i + 1) % q.length][1] - v[1] * q[(i + 1) % q.length][0]));
    if (a < 0) q.reverse();
    return { o, n, e1, e2, q, off: Math.max(...p.map(v => Math.abs(v.clone().sub(o).dot(n)))) };
  }));
}
// distance from a point to a convex outline, 0 inside
const polyOut = (q, x, y) => {
  let b = 1e9,
    ins = 1;
  q.forEach((a, i) => {
    const c = q[(i + 1) % q.length],
      dx = c[0] - a[0],
      dy = c[1] - a[1],
      u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
    if (dx * (y - a[1]) - dy * (x - a[0]) < 0) ins = 0;
    b = Math.min(b, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u));
  });
  return ins ? 0 : b;
};
// the finished skin: a round cabin with the flat planes of the windows cut into it, and the forehead added in front
function nosePt(S, s, t) {
  const m = t < 0 ? -1 : 1,
    N = S.nose,
    a = Math.abs(t),
    q = sect(S, s),
    p = skin0(S, s, a, q);
  if (N && s > 0.7 && s < 4.4 && a < 1.9) {
    const v = new V3(),
      F = nosePanes(S),
      d0 = F.map(f => {
        v.copy(p).sub(f.o);
        return polyOut(f.q, v.dot(f.e1), v.dot(f.e2));
      }),
      up = 0.036 * (1 - smooth(0.05, 0.9, Math.min(...d0))),
      sn = Math.sin(a),
      cs = Math.cos(a);
    p.x += up * sn * 0.8;
    p.y += up * 0.6;
    let cut = 0;
    // move onto a plane by h; near the centre line straight back and up, so the two sides never fold over each other
    const g = smooth(0, 0.3, p.x),
      push = (f, h) => {
        const k = f.n.x * g;
        h /= k * f.n.x + f.n.y ** 2 + f.n.z ** 2;
        p.x -= h * k;
        p.y -= h * f.n.y;
        p.z -= h * f.n.z;
      };
    F.forEach((f, i) => {
      v.copy(p);
      // the two windscreen planes meet in a rounded, not a sharp, line above and below the centre post
      if (!i) v.x = lerp(v.x, Math.sqrt(v.x * v.x + 0.02) - 0.07, smooth(0.03, 0.14, d0[0]));
      const h = smax(v.sub(f.o).dot(f.n), 0, 0.02);
      cut += h;
      push(f, h);
    });
    // where the planes run on into the nose, the forehead is further out and wins
    const w = skin0(S, s, a, { ...q, ht: Math.min(q.ht, N.tip + N.low(s) - q.ym) }),
      o = (w.x - p.x) * sn + (w.y - p.y) * cs,
      l = smax(o, 0, 0.05 * smooth(0, 0.08, cut));
    p.lerp(w, clamp(smooth(-0.05, 0.08, o)) * smooth(0, 0.05, cut));
    p.x += (l - Math.max(o, 0)) * sn;
    p.y += (l - Math.max(o, 0)) * cs;
    // the last few millimetres: exactly flat under the frame
    F.forEach((f, i) => {
      const w = 1 - smooth(0.045, 0.1, d0[i]);
      if (w > 0) push(f, w * v.copy(p).sub(f.o).dot(f.n));
    });
  }
  p.x = Math.max(0, p.x) * m;
  return p;
}
const noseN = (S, s, t) => {
  if (s < 0.004) return new V3(0, 0, -1);
  const k = Math.min(0.03, s * 0.5),
    a = nosePt(S, s + k, t).sub(nosePt(S, s - k, t)),
    b = nosePt(S, s, Math.min(Math.PI, t + 0.03)).sub(nosePt(S, s, t - 0.03));
  return a.cross(b).normalize();
};
// outline moved out by d, with round corners of radius r
function roundPoly(q, d, r, k) {
  const n = q.length,
    e = q.map((a, i) => {
      const c = q[(i + 1) % n],
        l = Math.hypot(c[0] - a[0], c[1] - a[1]),
        u = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
      return { u, p: [a[0] + u[1] * d, a[1] - u[0] * d] };
    }),
    out = [];
  for (let i = 0; i < n; i++) {
    const A = e[(i + n - 1) % n],
      B = e[i],
      x = A.u[0] * B.u[1] - A.u[1] * B.u[0],
      w = ((B.p[0] - A.p[0]) * B.u[1] - (B.p[1] - A.p[1]) * B.u[0]) / x,
      c = [A.p[0] + A.u[0] * w, A.p[1] + A.u[1] * w],
      th = Math.atan2(x, A.u[0] * B.u[0] + A.u[1] * B.u[1]),
      R = r + d,
      l = R * Math.tan(th / 2),
      o = [c[0] - A.u[0] * l - A.u[1] * R, c[1] - A.u[1] * l + A.u[0] * R];
    for (let j = 0; j <= k; j++) {
      const g = (th * j) / k,
        s = Math.sin(g),
        z = Math.cos(g);
      out.push([o[0] + R * (A.u[1] * z + A.u[0] * s), o[1] + R * (-A.u[0] * z + A.u[1] * s)]);
    }
  }
  return out;
}
// cut a convex outline out of one triangle; every corner is a flat array [x, y, z, nx, ny, nz, s, t, a, b]
function cutTri(tri, q) {
  let left = tri;
  const out = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i],
      c = q[(i + 1) % q.length],
      side = v => {
        const k = (c[0] - a[0]) * (v[9] - a[1]) - (c[1] - a[1]) * (v[8] - a[0]);
        return Math.abs(k) < 1e-9 ? 0 : k;
      },
      I = [],
      O = [];
    left.forEach((v, j) => {
      const w = left[(j + 1) % left.length],
        d = side(v),
        e = side(w);
      (d >= 0 ? I : O).push(v);
      if (d * e < 0) {
        const m = v.map((k, l) => k + ((w[l] - k) * d) / (d - e));
        I.push(m);
        O.push(m);
      }
    });
    if (O.length > 2) out.push(O);
    if (I.length < 3) return null;
    left = I;
  }
  return out;
}
const PANE_R = 0.055;
// rows round the section, closer together beside the windows; shared with the body behind so the joint is exact
const noseRows = lo => {
  const r = [],
    a = lo ? 10 : 38,
    b = lo ? 7 : 14;
  for (let i = 0; i < a; i++) r.push((i / a) * 1.38);
  for (let i = 0; i <= b; i++) r.push(1.38 + ((Math.PI - 1.38) * i) / b);
  return r;
};
// skin of the nose as triangles with the window openings cut out: fills pos, nor, uv, idx
function noseSkin(S, lo, pos, nor, uv, idx) {
  const N = S.nose,
    ts = noseRows(lo),
    ss = [],
    n = ts.length,
    seg = lo ? [6, 8, 5, 4] : [14, 42, 18, 8];
  for (let i = 0; i < seg[0]; i++) ss.push(1.1 * (i / seg[0]) ** 2);
  for (let i = 0; i < seg[1]; i++) ss.push(1.1 + (1.35 * i) / seg[1]);
  for (let i = 0; i < seg[2]; i++) ss.push(2.45 + (1.15 * i) / seg[2]);
  for (let i = 0; i <= seg[3]; i++) ss.push(3.6 + ((N.len - 3.6) * i) / seg[3]);
  const V = ss.map(s =>
      ts.map(t => {
        const p = nosePt(S, s, t),
          m = noseN(S, s, t);
        if (t == 0 || t == Math.PI) ((p.x = 0), (m.x = 0), m.normalize());
        return [p.x, p.y, p.z, m.x, m.y, m.z, s, t, 0, 0];
      })
    ),
    // light should run evenly over the edges round the glass: average each normal with its neighbours
    ease = () => {
      const o = V.map(r => r.map(v => v.slice(3, 6)));
      for (let i = 1; i < ss.length - 1; i++)
        for (let j = 0; j < n - 1; j++) {
          if (ss[i] < 0.9 || ss[i] > 4.4 || ts[j] > 1.9) continue;
          const v = [0, 0, 0];
          for (const [a, b, w] of [[0, 0, 4], [1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [1, -1, 1], [-1, 1, 1], [-1, -1, 1]]) {
            const q = o[i + a][Math.abs(j + b)],
              m = j + b < 0 ? -1 : 1;
            v[0] += q[0] * w * m;
            v[1] += q[1] * w;
            v[2] += q[2] * w;
          }
          const l = Math.hypot(...v);
          for (let k = 0; k < 3; k++) V[i][j][3 + k] = v[k] / l;
        }
    },
    holes = nosePanes(S).map(f => ({ f, q: roundPoly(f.q, 0, PANE_R, lo ? 1 : 5) })),
    w = new V3(),
    tris = [];
  if (!lo) for (let i = 0; i < 2; i++) ease();
  const emit = (t, h0 = 0) => {
    for (let h = h0; h < holes.length; h++) {
      const { f, q } = holes[h];
      if (t[0][6] < 1 || t[0][6] > 3.7 || t[0][7] > 1.7) break;
      const p = t.map(v => {
        w.set(v[0], v[1], v[2]).sub(f.o);
        const c = v.slice();
        c[8] = w.dot(f.e1);
        c[9] = w.dot(f.e2);
        c.h = w.dot(f.n);
        return c;
      });
      if (p.some(v => Math.abs(v.h) > 0.25)) continue;
      const o = cutTri(p, q);
      if (!o) continue;
      for (const g of o) for (let i = 1; i < g.length - 1; i++) emit([g[0], g[i], g[i + 1]], h + 1);
      return;
    }
    tris.push(t);
  };
  for (let i = 0; i < ss.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = V[i][j],
        b = V[i + 1][j],
        c = V[i][j + 1],
        d = V[i + 1][j + 1];
      emit([a, b, c]);
      emit([b, d, c]);
    }
  for (const m of [1, -1]) {
    const at = new Map(),
      put = v => {
        if (at.has(v)) return at.get(v);
        const k = pos.length / 3;
        pos.push(v[0] * m, v[1], S.nz + v[2]);
        nor.push(v[3] * m, v[4], v[5]);
        uv.push(m > 0 ? 1 - v[6] / S.L : v[6] / S.L, 1 - ((m > 0 ? 0.5 : 0) + v[7] / Math.PI / 2));
        at.set(v, k);
        return k;
      };
    for (const [a, b, c] of tris) m > 0 ? idx.push(put(a), put(b), put(c)) : idx.push(put(a), put(c), put(b));
  }
}
// raised window frames, and flat glass set back in them
function noseGlass(S, p, lo) {
  const fr = { p: [], i: [] },
    gl = { p: [], i: [] },
    geo = b => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((b.p.length / 3) * 2), 2));
      g.setIndex(b.i);
      g.computeVertexNormals();
      return g;
    };
  for (const f of nosePanes(S))
    for (const m of [1, -1]) {
      const loop = (d, h) =>
          roundPoly(f.q, d, PANE_R, lo ? 1 : 5).map(([a, b]) => {
            const v = f.o.clone().addScaledVector(f.e1, a).addScaledVector(f.e2, b).addScaledVector(f.n, h);
            return [v.x * m, v.y, S.nz + v.z];
          }),
        steps = lo
          ? [
              [0.036, 0.004],
              [0, 0.004],
              [-0.002, -0.02]
            ]
          : [
              [0.032, -0.004],
              [0.028, 0.006],
              [0.005, 0.006],
              [0, 0.002],
              [-0.002, -0.02]
            ];
      for (let k = 0; k < steps.length - 1; k++) {
        const a = loop(...steps[k]),
          b = loop(...steps[k + 1]),
          n = a.length,
          o = fr.p.length / 3;
        a.concat(b).forEach(v => fr.p.push(...v));
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          m > 0 ? fr.i.push(o + i, o + j, o + n + i, o + j, o + n + j, o + n + i) : fr.i.push(o + i, o + n + i, o + j, o + j, o + n + i, o + n + j);
        }
      }
      const c = loop(0.004, -0.016),
        o = gl.p.length / 3;
      c.forEach(v => gl.p.push(...v));
      for (let i = 1; i < c.length - 1; i++) m > 0 ? gl.i.push(o, o + i, o + i + 1) : gl.i.push(o, o + i + 1, o + i);
    }
  add(p, geo(fr), paneRim);
  add(p, geo(gl), glassM);
}
const paneRim = M(0x9aa1a8, { metalness: 0.55, roughness: 0.36 });
