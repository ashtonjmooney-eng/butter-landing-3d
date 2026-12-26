// ---------- polygon tools for the road generator ----------
const area = p => {
    let a = 0;
    for (let i = 0; i < p.length; i++) {
      const b = p[(i + 1) % p.length];
      a += p[i][0] * b[1] - b[0] * p[i][1];
    }
    return a / 2;
  },
  cen = p => {
    let x = 0,
      y = 0;
    for (const q of p) {
      x += q[0];
      y += q[1];
    }
    return [x / p.length, y / p.length];
  };
const clipP = (p, n, d) => {
  const o = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      s = a[0] * n[0] + a[1] * n[1] - d,
      t = b[0] * n[0] + b[1] * n[1] - d;
    if (s >= 0) o.push(a);
    if (s * t < 0) {
      const k = s / (s - t);
      o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return o;
};
const insetP = (p, d) => {
  if (area(p) < 0) p = p.slice().reverse();
  const c = cen(p);
  let q = [
    [c[0] - 4e3, c[1] - 4e3],
    [c[0] + 4e3, c[1] - 4e3],
    [c[0] + 4e3, c[1] + 4e3],
    [c[0] - 4e3, c[1] + 4e3]
  ];
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) continue;
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    q = clipP(q, n, a[0] * n[0] + a[1] * n[1] + d);
    if (q.length < 3) return [];
  }
  return q;
};
const obb = p => {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1) continue;
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const q of p) {
      const s = q[0] * u[0] + q[1] * u[1],
        t = -q[0] * u[1] + q[1] * u[0];
      x0 = Math.min(x0, s);
      x1 = Math.max(x1, s);
      y0 = Math.min(y0, t);
      y1 = Math.max(y1, t);
    }
    const A = (x1 - x0) * (y1 - y0);
    if (!best || A < best.A)
      best = { A, u, w: x1 - x0, h: y1 - y0, c: [((x0 + x1) / 2) * u[0] - ((y0 + y1) / 2) * u[1], ((x0 + x1) / 2) * u[1] + ((y0 + y1) / 2) * u[0]] };
  }
  return best;
};
const inP = (p, x, y) => {
  const s = area(p) < 0 ? -1 : 1;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    if (((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) * s < 0) return false;
  }
  return true;
};
// irregular street network: recursive cuts steered by a direction field, never a regular grid
function streets(poly, r, o) {
  const blocks = [],
    segs = [];
  const go = (p, dep, pa) => {
    const A = Math.abs(area(p)),
      c = cen(p),
      tgt = o.block(c[0], c[1]);
    if (A < tgt || dep > 10) {
      blocks.push(p);
      return;
    }
    for (let k = 0; k < 7; k++) {
      const b = obb(p),
        lng = b.w > b.h ? b.u : [-b.u[1], b.u[0]],
        L = Math.max(b.w, b.h);
      let a = Math.atan2(lng[1], lng[0]);
      let f = o.field(c[0], c[1]);
      while (f - a > Math.PI / 4) f -= Math.PI / 2;
      while (f - a < -Math.PI / 4) f += Math.PI / 2;
      a = lerp(a, f, 0.5) + (r() - 0.5) * 0.42;
      if (Math.abs(a - pa) < 0.09) a += 0.13;
      const n = [Math.cos(a), Math.sin(a)],
        off = (r() - 0.5) * 0.4 * L,
        d = (b.c[0] + lng[0] * off) * n[0] + (b.c[1] + lng[1] * off) * n[1],
        w = dep < 2 ? 20 : dep < 4 ? 14 : 9.5;
      const p1 = clipP(p, n, d + w / 2),
        p2 = clipP(p, [-n[0], -n[1]], -d + w / 2);
      if (p1.length < 3 || p2.length < 3) continue;
      const ok = q => {
        const z = obb(q),
          as = Math.max(z.w, z.h) / Math.min(z.w, z.h);
        return as < 3.6 && Math.min(z.w, z.h) > 30;
      };
      if (!ok(p1) || !ok(p2)) continue;
      const t = [-n[1], n[0]],
        hs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i],
          b = p[(i + 1) % p.length],
          s = a[0] * n[0] + a[1] * n[1] - d,
          u = b[0] * n[0] + b[1] * n[1] - d;
        if (s * u < 0) {
          const k = s / (s - u);
          hs.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
        }
      }
      if (hs.length == 2) segs.push([...hs[0], ...hs[1], w]);
      go(p1, dep + 1, a);
      go(p2, dep + 1, a);
      return;
    }
    blocks.push(p);
  };
  go(poly, 0, 99);
  return { blocks, segs };
}
function lots(block, r, tgt) {
  const out = [];
  const go = (p, d) => {
    const A = Math.abs(area(p));
    if (A < tgt * (0.8 + r() * 0.7) || d > 7) {
      if (A > 120) out.push(p);
      return;
    }
    const b = obb(p),
      l = b.w > b.h ? b.u : [-b.u[1], b.u[0]],
      L = Math.max(b.w, b.h),
      off = (r() - 0.5) * 0.24 * L,
      D = (b.c[0] + l[0] * off) * l[0] + (b.c[1] + l[1] * off) * l[1];
    const p1 = clipP(p, l, D),
      p2 = clipP(p, [-l[0], -l[1]], -D);
    if (p1.length < 3 || p2.length < 3) {
      out.push(p);
      return;
    }
    go(p1, d + 1);
    go(p2, d + 1);
  };
  go(block, 0);
  return out;
}

