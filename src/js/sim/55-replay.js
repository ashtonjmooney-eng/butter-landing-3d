// ---------- replay ----------
const FRI = FIELDS.indexOf('fr'),
  YWI = FIELDS.indexOf('yaw');
function sample(t) {
  let a = 0,
    b = rec.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    rec[m][0] <= t ? (a = m) : (b = m);
  }
  const A = rec[a],
    B = rec[b] || A,
    k = A[FRI] != B[FRI] ? 0 : clamp((t - A[0]) / Math.max(1e-5, B[0] - A[0])),
    n = FIELDS.length,
    s = {};
  FIELDS.forEach((f, i) => (s[f] = STEPF.has(f) ? (k >= 1 ? B[i] : A[i]) : i == YWI ? A[i] + wrapA(B[i] - A[i]) * k : lerp(A[i], B[i], k)));
  const src = A.length > n ? A : k >= 1 && B.length > n ? B : null;
  if (src) {
    s.pose = {};
    PARTS.forEach((p, i) => {
      const o = n + i * 7,
        q = new T.Quaternion(src[o + 3], src[o + 4], src[o + 5], src[o + 6]),
        v = new V3(src[o], src[o + 1], src[o + 2]);
      if (B.length > n && src === A) {
        v.lerp(_v.set(B[o], B[o + 1], B[o + 2]), k);
        q.slerp(new T.Quaternion(B[o + 3], B[o + 4], B[o + 5], B[o + 6]), k);
      }
      s.pose[p] = { p: v, q };
    });
  }
  s.t = t;
  return s;
}
function startReplay() {
  if (rec.length < 5) return;
  const e = events.filter(e => e.id == 'touch').pop(),
    end = rec[rec.length - 1][0];
  rp = { t: Math.max(rec[0][0], e ? e.t - 7 : 0), a: rec[0][0], b: end, play: true, sp: 1, dir: 1, last: null };
  rp.last = rp.t;
  mode = 'replay';
  ui();
  ticks();
}
function stopReplay() {
  rp = null;
  mode = 'fly';
  ui();
}

