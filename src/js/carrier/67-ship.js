// ---------- the aircraft carrier NS Halcyon, hull number 96 (the ship and her name are invented) ----------
// Size and layout follow the Nimitz class: 333 m long, 77 m wide, flight deck 19.5 m above the water, four catapults, four wires, four lifts.
// The outline was measured from a Navy photograph taken straight from above.
// Ship frame: x to starboard, y up (0 = flight deck), z = metres behind the bow. Landing frame (the game's runway frame): the ramp is at z = -1500,
// the angled deck runs along -z. The ship always stands still in the game: the sea slides past her, and her speed is a wind over the deck.
const CV = {
  a: (8.5 * Math.PI) / 180, // the angled deck points this far to port
  r: [4.84, 333.5], // where its centre line crosses the stern: x, z
  v: 12.86, // 25 knots
  sea: -19.5,
  len: 236, // metres of angled deck
  wires: [47, 59.2, 71.4, 83.6], // behind the ramp
  wb: 16.2, // half the distance between the two sheaves of a wire
  aim: 90, // where the slope of the main wheels meets the deck. The hook hangs lower and further back: its slope ends at 65, between wires two and three
  eye: [3.72, 5.5], // the pilot's eye on the approach: metres above and in front of the main wheels
  gs: (3.5 * Math.PI) / 180,
  // catapults: shuttle at rest [x, z], end of the stroke
  cats: [
    [[15.0, 110], [11.8, 16]],
    [[-3.9, 114], [-7.9, 20]],
    [[-20.6, 205], [-27.4, 111]],
    [[-32.6, 222], [-33.4, 128]]
  ],
  jbd: 19, // blast deflector behind the resting shuttle
  isl: [20.6, 30.6, 205, 250], // x0, x1, z0, z1
  lifts: [
    [1, 101.5, 123.5],
    [1, 130.5, 152.5],
    [1, 257.5, 279.5],
    [-1, 264, 286]
  ],
  lx: 20.8, // inner edge of the lifts
  star: [[0, 12.5], [30, 16.6], [67, 21.8], [84, 23.6], [95, 33.6], [101.4, 35.6], [152.6, 35.6], [156, 33.6], [253, 33.6], [257.4, 35.4], [279.6, 34.4], [283, 30.4], [296, 27.8], [313, 21.6], [329, 17.6], [333.5, 16]],
  port: [[0, -12.5], [14, -14.6], [45, -17.2], [75, -19.9], [100, -41.2], [140, -41.4], [255, -41.4], [263.9, -42], [286.1, -42], [293, -39], [297.5, -27.6], [304, -22.4], [333.5, -17.2]]
};
CV.t = [Math.sin(CV.a), Math.cos(CV.a)];
SITES.sea = { code: 'CVN', name: 'NS Halcyon', len: CV.len, x: 0, z: 0, ro: 0, y: 14.5, rw: ['96', '96'], blurb: 'Aircraft carrier at sea', i: 0, a: 0, M: SITES.city.M, I: SITES.city.I };
ENVP.sea = ['#1d3f55', '#4b6c80', 1, 0];
let cvOn = false; // flying from the carrier
// ship frame <-> landing frame (both flat)
const cvL = (x, z) => {
    const a = x - CV.r[0],
      b = z - CV.r[1];
    return [a * CV.t[1] - b * CV.t[0], -1500 + a * CV.t[0] + b * CV.t[1]];
  },
  cvH = (x, z) => {
    const q = z + 1500;
    return [CV.r[0] + x * CV.t[1] + q * CV.t[0], CV.r[1] - x * CV.t[0] + q * CV.t[1]];
  },
  cvEdge = (sd, z) => {
    const t = sd > 0 ? CV.star : CV.port;
    if (z <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (z <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (z - t[i - 1][0]) / (t[i][0] - t[i - 1][0]));
    return t[t.length - 1][1];
  },
  // is this point of the ship frame on the flight deck? m: metres of margin
  cvDeck = (x, z, m = 0) => z > -m && z < 333.5 + m && x < cvEdge(1, z) + m && x > cvEdge(-1, z) - m;
siteH.sea = (x, z) => {
  const q = cvH(x, z);
  return cvDeck(q[0], q[1]) ? 0 : -60;
};
// the slow movement of the ship in the waves: [heave, pitch, roll], from the time and the height of the sea alone
const cvMove = t => {
    const k = 0.35 + Math.min(1.5, WU.hs.value * 0.4);
    return [
      k * (0.34 * Math.sin(t * 0.52) + 0.2 * Math.sin(t * 0.37 + 1.3)),
      k * (0.0021 * Math.sin(t * 0.47 + 0.7) + 0.0012 * Math.sin(t * 0.71)),
      k * (0.0042 * Math.sin(t * 0.31 + 2) + 0.002 * Math.sin(t * 0.53))
    ];
  },
  // height of the moving deck at a point of the landing frame. She turns about a point 170 m behind the bow, at the waterline
  cvY = (x, d, t) => {
    const [h, p, r] = cvMove(t),
      q = cvH(x, -d);
    return h + p * (170 - q[1]) + r * -q[0];
  };
// ---- materials
const cvHaze = 0x8b9499,
  cvM = {
    haze: M(cvHaze, { roughness: 0.62, metalness: 0.08 }),
    dark: M(0x3a3f43, { roughness: 0.8 }),
    dk: M(0x2e3134, { roughness: 0.9 }),
    blk: M(0x111315, { roughness: 0.7 }),
    whi: M(0xe9ebe8, { roughness: 0.5 }),
    steel: M(0x6d7174, { roughness: 0.4, metalness: 0.75 }),
    yel: M(0xe2b020, { roughness: 0.55 }),
    red: M(0xb3261e, { roughness: 0.55 }),
    rail: M(0x9aa2a6, { roughness: 0.5, metalness: 0.2 }),
    win: new T.MeshPhysicalMaterial({ color: 0x0f1a20, roughness: 0.08, metalness: 0.3, clearcoat: 1, envMapIntensity: 1.5 }),
    lamp: new T.MeshBasicMaterial({ color: 0x2a2620 })
  };
nightCbs.push(n => cvM.lamp.color.setRGB(0.16 + n * 5, 0.14 + n * 3.6, 0.11 + n * 2));
// non-skid: rough grit, tie-down points in a grid, plate seams, wear. The picture holds the large stains
const cvDeckMat = () => {
  const L = 336,
    W = 88,
    m = new T.MeshStandardMaterial({
      roughness: 0.93,
      metalness: 0.02,
      map: tex(4096, 1072, (x, w, h) => {
        const r = rng(12),
          k = w / L,
          X = z => z * k,
          Y = v => (v + W / 2) * k;
        x.fillStyle = '#4e4c48';
        x.fillRect(0, 0, w, h);
        // areas laid at different times
        for (let i = 0; i < 90; i++) {
          x.fillStyle = r() < 0.5 ? `rgba(108,108,104,${0.05 + r() * 0.12})` : `rgba(28,30,32,${0.06 + r() * 0.14})`;
          x.fillRect(X(r() * 320), Y(-42 + r() * 74), X(6 + r() * 34), X(4 + r() * 13));
        }
        for (let i = 0; i < 1500; i++) {
          const a = r() * w,
            b = r() * h,
            s = 4 + r() * r() * 60,
            g = x.createRadialGradient(a, b, 0, a, b, s);
          g.addColorStop(0, r() < 0.7 ? 'rgba(20,20,21,.22)' : 'rgba(120,122,120,.14)');
          g.addColorStop(1, 'rgba(60,60,60,0)');
          x.fillStyle = g;
          x.fillRect(a - s, b - s, s * 2, s * 2);
        }
        // tyre marks of thousands of landings, along the angled deck
        x.save();
        x.translate(X(CV.r[1]), Y(CV.r[0]));
        x.rotate(CV.a + Math.PI); // now +x runs up the landing area
        x.scale(1, -1);
        for (let i = 0; i < 900; i++) {
          const o = (r() + r() + r() - 1.5) * 4.2 + (r() < 0.5 ? -2.4 : 2.4),
            a = 38 + (r() + r()) * 26,
            l = 14 + r() * 70;
          const g = x.createLinearGradient(X(a), 0, X(a + l), 0);
          g.addColorStop(0, 'rgba(12,12,13,0)');
          g.addColorStop(0.12, `rgba(12,12,13,${0.1 + r() * 0.16})`);
          g.addColorStop(1, 'rgba(12,12,13,0)');
          x.fillStyle = g;
          x.fillRect(X(a), X(o), X(l), 1.5 + r() * 3.5);
        }
        // scratches from hooks and wires
        for (let i = 0; i < 120; i++) {
          x.fillStyle = `rgba(150,150,146,${0.06 + r() * 0.12})`;
          x.fillRect(X(40 + r() * 40), X((r() + r() - 1) * 7), X(4 + r() * 18), 1 + r());
        }
        x.restore();
        // grease and steam stains along the catapults, soot in front of the deflectors
        for (const [a, b] of CV.cats) {
          x.save();
          x.translate(X(a[1]), Y(a[0]));
          x.rotate(Math.atan2(b[0] - a[0], b[1] - a[1]));
          for (let i = 0; i < 260; i++) {
            const z = -10 + r() * 112,
              g = 8 + r() * 40;
            x.fillStyle = r() < 0.75 ? `rgba(14,13,12,${0.05 + r() * 0.12})` : `rgba(140,122,96,${0.04 + r() * 0.1})`;
            x.fillRect(X(z), (r() - 0.5) * X(3.4), g, 2 + r() * 7);
          }
          const g = x.createRadialGradient(X(-13), 0, 0, X(-13), 0, X(9));
          g.addColorStop(0, 'rgba(8,8,8,.55)');
          g.addColorStop(1, 'rgba(8,8,8,0)');
          x.fillStyle = g;
          x.fillRect(X(-23), -X(9), X(20), X(18));
          x.restore();
        }
      })
    });
  m.map.wrapS = m.map.wrapT = T.ClampToEdgeWrapping;
  m.map.anisotropy = 16;
  m.onBeforeCompile = s => {
    shareU(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDk=position.xz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vDk;float dh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+vec2(1,1)),f.x),f.y);}
float gDk;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{vec2 p=vDk;float fw=max(length(fwidth(p)),1e-4),nr=1.-smoothstep(.03,.12,fw),md=1.-smoothstep(.12,.6,fw);
vec2 pr=mat2(.8,.6,-.6,.8)*p;float a=dn(p*.35)*.6+dn(pr*1.7)*.4,b=dn(pr*41.)*.6+dn(p*67.)*.4,c=dn(pr*13.);
diffuseColor.rgb*=mix(.82,1.2,a)*mix(1.,mix(.6,1.42,b),nr)*mix(1.,mix(.88,1.12,c),md);
// rolled ridges of the non-skid
diffuseColor.rgb*=1.+.05*nr*sin(p.x*58.+dn(pr*3.)*5.);
// tie-down points: a cup with a cross in it
vec2 q=mod(p+vec2(.9,1.05),vec2(1.8,2.1))-vec2(.9,1.05);float r=length(q),e=fw*.9;
float cup=(1.-smoothstep(.115-e,.115+e,r))*md,cr=(1.-smoothstep(.014,.014+e,min(abs(q.x),abs(q.y))))*cup;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),cup*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.19,.17),cr*.8);
diffuseColor.rgb*=1.-.3*md*(1.-smoothstep(.02,.02+e,abs(r-.15)));
// welded plates
vec2 s=abs(fract(p/vec2(3.6,14.7))-.5)*vec2(3.6,14.7);float sm=1.-smoothstep(.015,.015+e*1.5,min(1.8-s.x,7.35-s.y));diffuseColor.rgb*=1.-.3*sm*md;
gDk=b*nr;}`
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.12*gDk,.3,1.);');
  };
  m.customProgramCacheKey = () => 'cvdeck';
  return m;
};
// flat paint on the deck, drawn in order on top of it
const cvPaint = (p, x, z, w, d, c, o = -40, ry = 0) => {
  const q = drect(p, x, z, w, d, c, o, ry);
  return q;
};
// a picture with holes, lying on the deck
const cvSign = (p, w, d, pw, ph, draw, x, z, ry = 0, o = -36) => {
  const m = new T.MeshStandardMaterial({ map: tex(pw, ph, draw), transparent: true, roughness: 0.9, ...DEC }),
    q = add(p, new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, x, 0, z, 0, ry);
  q.castShadow = false;
  q.renderOrder = o;
  q.userData.keep = 1;
  noMir(q);
  return q;
};
const cvWear = (x, w, h, n, seed = 3) => {
  // worn paint: small holes
  const r = rng(seed);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < n; i++) {
    x.globalAlpha = 0.2 + r() * 0.6;
    x.fillRect(r() * w, r() * h, 1 + r() * 7, 1 + r() * 3);
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
};
// railing along points [x, y, z]: posts and three bars
function cvRail(p, pts, h = 1.05, m = cvM.rail, st = 1.6) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      n = Math.max(1, Math.round(L / st));
    for (const k of [0.36, 0.7, 1]) beam(p, [a[0], a[1] + h * k, a[2]], [b[0], b[1] + h * k, b[2]], k == 1 ? 0.05 : 0.03, m).castShadow = k == 1;
    for (let j = i > 1 ? 1 : 0; j <= n; j++) {
      const t = j / n;
      add(p, Box(0.045, h, 0.045), m, lerp(a[0], b[0], t), lerp(a[1], b[1], t) + h / 2, lerp(a[2], b[2], t));
    }
  }
}
// ---- hull
const cvHullT = () =>
  new T.MeshStandardMaterial({
    roughness: 0.6,
    metalness: 0.06,
    side: T.DoubleSide,
    map: tex(4096, 512, (x, w, h) => {
      // across: 0..336 m from the bow, up: -26..0 m
      const r = rng(5),
        k = w / 336,
        X = s => s * k,
        Y = y => (-y / 26) * h,
        v = h / 26;
      x.fillStyle = '#8b9499';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.02 + r() * 0.05})` : `rgba(40,48,54,${0.02 + r() * 0.06})`;
        x.fillRect(r() * w, r() * h, 20 + r() * 140, 10 + r() * 50);
      }
      for (let s = 0; s < 336; s += 8.4) {
        x.fillStyle = 'rgba(30,36,40,.16)';
        x.fillRect(X(s), 0, 1.5, h);
      }
      for (let y = 0; y > -26; y -= 2.44) {
        x.fillStyle = 'rgba(30,36,40,.18)';
        x.fillRect(0, Y(y), w, 1.3);
        x.fillStyle = 'rgba(255,255,255,.07)';
        x.fillRect(0, Y(y) + 1.5, w, 1);
      }
      // the frames press through the plates a little ("hungry horse")
      for (let s = 0; s < 336; s += 1.2) {
        x.fillStyle = `rgba(24,30,34,${0.012 + r() * 0.03})`;
        x.fillRect(X(s), 0, X(0.35), h);
      }
      // rust and dirt that rain draws down the side
      for (let i = 0; i < 420; i++) {
        const a = r() * w,
          y = Y(-2 - r() * 14),
          l = 20 + r() * r() * 190,
          g = x.createLinearGradient(0, y, 0, y + l),
          c = r() < 0.55 ? '124,72,38' : '52,54,54';
        g.addColorStop(0, `rgba(${c},${0.08 + r() * 0.2})`);
        g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g;
        x.fillRect(a, y, 1 + r() * 4.5, l);
      }
      // openings for water, with their stains
      for (let i = 0; i < 90; i++) {
        const a = r() * w,
          y = Y(-11 - r() * 5);
        x.fillStyle = '#23282b';
        x.beginPath();
        x.arc(a, y, 2 + r() * 2.5, 0, 7);
        x.fill();
        x.fillStyle = 'rgba(60,52,44,.35)';
        x.fillRect(a - 2, y, 4, 30 + r() * 60);
      }
      // black band at the waterline with a grey salt line
      x.fillStyle = '#191c1e';
      x.fillRect(0, Y(-18.2), w, h);
      x.fillStyle = 'rgba(180,186,180,.28)';
      for (let i = 0; i < 700; i++) x.fillRect(r() * w, Y(-18.2) - 3 + r() * 14, 8 + r() * 40, 1 + r() * 3);
      // draught marks
      x.fillStyle = '#eceeea';
      x.font = `700 ${v * 0.75}px Arial`;
      for (const s of [16, 318]) for (let i = 0; i < 6; i++) x.fillText(String(38 + i * 2), X(s), Y(-19 + i * 0.95));
    })
  });
function cvHull(p) {
  const wl = [[0, 0.15], [11, 2.2], [31, 6], [51, 9.8], [71, 13.2], [91, 16], [111, 18.3], [136, 20], [161, 20.4], [262, 20.4], [292, 19.4], [312, 17.6], [326, 16.4]],
    up = [[0, 0.3], [2, 3.2], [6, 6.0], [17, 9.8], [37, 13.6], [57, 16.2], [77, 18.2], [97, 19.5], [117, 20.3], [142, 20.6], [267, 20.6], [297, 20], [322, 18], [331, 17]],
    at = (t, s) => tcAt(t, s)[0],
    // levels: height, where the stem is, half width from the distance behind the stem, and the deck edge
    stem = y => (y < -9.5 ? lerp(3.4, 9.2, (-9.5 - y) / 10) : lerp(0.35, 3.4, (-3 - y) / 6.5)),
    st = new Set();
  for (let s = 0; s < 330; s += s < 40 ? 2 : 6) st.add(s);
  const el = CV.lifts;
  for (const t of [CV.star, CV.port]) for (const [z] of t) if (z > 1 && z < 330) st.add(z);
  for (const [, a, b] of el) for (const q of [a - 0.4, a - 0.3, b + 0.3, b + 0.4]) st.add(q);
  st.add(330);
  const S = [...st].sort((a, b) => a - b),
    mat = cvHullT();
  for (const sd of [1, -1]) {
    const strip = (f, y0, y1, n, crease) => {
      const rows = S.map(s => {
        const r = [];
        for (let j = 0; j <= n; j++) r.push(f(s, lerp(y0, y1, j / n), j / n));
        return r;
      });
      const o = add(p, tcSkin(rows, q => [q[2] / 336, 1 + q[1] / 26], (x, y) => [x, 0], { crease }), mat);
      o.castShadow = o.receiveShadow = true;
      return o;
    };
    const lift = s => el.some(([k, a, b]) => k == sd && s > a - 0.35 && s < b + 0.35),
      low = (s, y) => {
        const k = clamp((-9.5 - y) / 10),
          q = stem(y),
          z = Math.max(s, q),
          u = Math.max(0, z - q);
        return [sd * lerp(at(up, u), at(wl, Math.min(326, u)), smooth(0, 1, k) * 0.6 + k * 0.4), y, z + (s > 300 ? ((s - 300) / 30) * (y < -9.5 ? -3 * k : 0) : 0)];
      };
    strip(low, -24, -9.5, 9, 0.5);
    // above the hangar deck: at the bow the side flares out to the deck edge, further back the hull stays upright behind the sponsons
    strip(
      (s, y) => {
        const a = low(s, -9.5),
          e = Math.abs(cvEdge(sd, s)) - 0.7,
          v = clamp((y + 9.5) / 7.1),
          f = s < 84 ? smooth(0, 1, v) * 0.55 + v * 0.45 : 0,
          q = stem(y);
        return [sd * lerp(Math.abs(a[0]), Math.max(e, Math.abs(a[0])), f), y, s < 6 ? Math.max(s, q) : s];
      },
      -9.5,
      -0.5,
      8,
      0.5
    );
    // sponsons: the slanted underside that carries the deck where it is wider than the hull
    const out = S.filter(s => s >= 78 && s <= 331),
      runs = [];
    let run = [];
    for (const s of out) {
      if (lift(s) || Math.abs(cvEdge(sd, s)) < 21.4) {
        if (run.length > 1) runs.push(run);
        run = [];
      } else run.push(s);
    }
    if (run.length > 1) runs.push(run);
    for (const R of runs) {
      const rows = R.map(s => {
          const e = Math.abs(cvEdge(sd, s)),
            h = Math.abs(low(s, -9.5)[0]) - 0.1,
            w = e - h,
            yb = -2.6 - Math.min(6.2, w * 0.5);
          return [[sd * h, yb - 0.8, s], [sd * h, yb - 0.8, s], [sd * lerp(h, e, 0.55), lerp(yb, -4.2, 0.55), s], [sd * (e - 1.3), -4.2, s], [sd * (e - 1.3), -4.2, s], [sd * (e - 0.35), -3.9, s], [sd * (e - 0.35), -3.9, s], [sd * (e - 0.35), -0.6, s]];
        }),
        o = add(p, tcSkin(rows, q => [q[2] / 336, 1 + q[1] / 26], (x, y) => [x * 0.4, y + 1], { crease: 0.7 }), mat);
      // closed ends
      for (const q of [rows[0], rows[rows.length - 1]]) {
        const g = new T.BufferGeometry(),
          a = [],
          n = [];
        for (const i of [[0, 2, 7], [2, 3, 7], [3, 5, 7]]) for (const k of i) a.push(...q[k]);
        const c = [sd * Math.abs(q[0][0]), -0.6, q[0][2]];
        a.push(...q[0], ...q[7], ...c);
        g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
        for (let i = 0; i < a.length / 3; i++) n.push(0, 0, q === rows[0] ? -1 : 1);
        g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(a.flatMap((v, i) => (i % 3 == 2 ? [v / 336, 1 + a[i - 1] / 26] : [])), 2));
        add(p, g, mat);
      }
      // frames under the overhang
      for (let s = R[0] + 3; s < R[R.length - 1] - 2; s += 6.1) {
        const e = Math.abs(cvEdge(sd, s)),
          h = Math.abs(low(s, -9.5)[0]);
        if (e - h > 5) beam(p, [sd * h, -2.9 - Math.min(6.2, (e - h) * 0.5) - 0.7, s], [sd * (e - 1.6), -4.35, s], 0.22, cvM.haze, 0.5);
      }
    }
    // anchor in its pocket: the point of the hull side at s metres and height y
    const side = (s, y) => {
        const t = (y + 9.5) / 7.1,
          a = Math.abs(low(s, Math.min(y, -9.5))[0]);
        return y < -9.5 ? a : lerp(a, Math.max(Math.abs(cvEdge(sd, s)) - 0.7, a), smooth(0, 1, t) * 0.55 + t * 0.45);
      },
      pt = (s, y, o) => [sd * (side(s, y) + o), y, s];
    beam(p, pt(27, -5.4, -0.2), pt(27, -5.0, 0.35), 1.7, cvM.dark, 1.9);
    beam(p, pt(27, -5.2, 0.45), pt(27, -8.6, 0.4), 0.36, cvM.dk);
    beam(p, pt(25.6, -8.5, 0.35), pt(28.4, -8.5, 0.35), 0.5, cvM.dk, 0.6);
    for (const q of [-1.35, 1.35]) beam(p, pt(27 + q, -8.4, 0.4), pt(27 + q * 1.25, -7.2, 0.4), 0.3, cvM.dk, 0.5);
  }
  // the blunt front between the two sides, under the deck
  {
    const R = [];
    for (let j = 0; j <= 8; j++) {
      const y = lerp(-9.5, -0.5, j / 8),
        v = clamp((y + 9.5) / 7.1),
        a = at(up, 0) * 0.98,
        x = lerp(a, 11.85, smooth(0, 1, v) * 0.55 + v * 0.45);
      R.push([[-x, y, stem(y)], [-x * 0.5, y, stem(y) - 0.3 * v], [0, y, stem(y) - 0.4 * v], [x * 0.5, y, stem(y) - 0.3 * v], [x, y, stem(y)]]);
    }
    add(p, tcSkin(R, q => [0.02 + (q[0] + 12) / 336, 1 + q[1] / 26], () => [0, 0, -1]), mat);
  }
  // stern: flat transom with the open fantail
  const g = [];
  for (let i = 0; i <= 12; i++) {
    const y = lerp(-24, -9.5, i / 12);
    g.push([[-lerp(16.4, 17, i / 12), y, 330 - 3 * clamp((-9.5 - y) / 10)], [lerp(16.4, 17, i / 12), y, 330 - 3 * clamp((-9.5 - y) / 10)]]);
  }
  add(p, tcSkin(g, q => [0.9 + q[0] / 336, 1 + q[1] / 26], () => [0, 0, 1]), mat);
  const F = 330;
  add(p, Box(34, 0.5, 0.6), cvM.haze, 0, -9.4, F);
  add(p, Box(34, 2.9, 0.6), cvM.haze, 0, -1.9, F + 0.4);
  for (const s of [-1, 1]) add(p, Box(4.4, 6.4, 0.6), cvM.haze, s * 14.9, -6.4, F);
  add(p, Box(26, 0.2, 14), cvM.dk, 0, -9.3, F - 7);
  add(p, Box(26, 6.4, 0.3), M(0xb9b6a8, { roughness: 0.9 }), 0, -6.2, F - 13.8);
  add(p, Box(26, 0.2, 14), cvM.dk, 0, -3.35, F - 7);
  for (const s of [-1, 1]) add(p, Box(0.3, 6, 14), M(0xa9a79b, { roughness: 0.9 }), s * 12.8, -6.3, F - 7);
  for (const x of [-9, -3, 3, 9]) {
    add(p, Box(3.4, 0.12, 0.5), cvM.lamp, x, -3.5, F - 6);
    add(p, Box(0.35, 6, 0.35), cvM.haze, x + 3, -6.3, F - 1);
  }
  // jet engine test stand, crates, rail
  add(p, Cyl(0.6, 0.6, 5, 18), cvM.steel, -5, -7.6, F - 5, Math.PI / 2);
  for (const [x, w] of [[4, 2.6], [8, 2], [-10, 2.2]]) add(p, Box(w, 2, 2), M(0x6b6f58, { roughness: 0.8 }), x, -8.2, F - 9);
  cvRail(p, [[-12.4, -9.2, F - 0.2], [12.4, -9.2, F - 0.2]]);
  // white fenders and the ladder light line under the ramp
  for (let i = 0; i < 7; i++) add(p, Box(0.55, 6.6, 0.25), cvM.blk, -16.4 + i * 0.0, -14, 327.9).visible = i < 1;
  const nm = cvSign(p, 15, 2.1, 1024, 144, (x, w, h) => {
    x.font = `900 ${h * 0.86}px Arial`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#101214';
    x.fillText('HALCYON', w / 2 + 5, h / 2 + 5);
    x.fillStyle = '#eef0ec';
    x.fillText('HALCYON', w / 2, h / 2);
  }, 0, 0);
  nm.rotation.x = Math.PI / 2;
  nm.position.set(0, -11.6, 329.62);
  nm.renderOrder = 2;
  nm.layers.set(0);
}
// ---- deck plate, edges, catwalks, nets, lifts
function cvFlat(p) {
  const sh = new T.Shape(),
    [, a, b] = CV.lifts[1], // the lift that moves leaves a hole
    st = [];
  for (const [z, x] of CV.star) {
    if (z > a && z < b) continue;
    st.push([x, z]);
  }
  const i = st.findIndex(q => q[1] > a);
  st.splice(i, 0, [35.6, a], [CV.lx, a], [CV.lx, b], [35.6, b]);
  const ring = [...st, ...CV.port.slice().reverse().map(([z, x]) => [x, z])];
  ring.forEach((q, k) => sh[k ? 'lineTo' : 'moveTo'](q[0], q[1]));
  const g = new T.ShapeGeometry(sh).rotateX(Math.PI / 2),
    P = g.attributes.position,
    u = g.attributes.uv,
    n = g.attributes.normal,
    ix = g.index.array;
  for (let k = 0; k < P.count; k++) {
    u.setXY(k, P.getZ(k) / 336, 1 - (P.getX(k) + 44) / 88);
    n.setXYZ(k, 0, 1, 0);
    P.setY(k, 0);
  }
  // the plate must face up
  {
    const A = new V3().fromBufferAttribute(P, ix[0]),
      B = new V3().fromBufferAttribute(P, ix[1]),
      C = new V3().fromBufferAttribute(P, ix[2]);
    if (B.sub(A).cross(C.sub(A)).y < 0)
      for (let k = 0; k < ix.length; k += 3) {
        const t = ix[k + 1];
        ix[k + 1] = ix[k + 2];
        ix[k + 2] = t;
      }
  }
  const dm = (CV.dm = cvDeckMat()),
    d = add(p, g, dm);
  d.renderOrder = -70;
  d.userData.keep = 1;
  d.castShadow = false;
  noMir(d);
  add(p, g.clone().translate(0, -0.7, 0), M(0x4a5054, { side: T.DoubleSide, roughness: 0.9 })); // underside, casts the shadow
  // side of the plate
  for (let k = 0; k < ring.length; k++) {
    const A = ring[k],
      B = ring[(k + 1) % ring.length],
      L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (L < 0.05) continue;
    const m = add(p, Box(0.24, 0.72, L), cvM.haze, (A[0] + B[0]) / 2, -0.37, (A[1] + B[1]) / 2, 0, Math.atan2(B[0] - A[0], B[1] - A[1]));
    m.castShadow = false;
  }
  // walkways below the edge with rails, hoses, life raft canisters and nets
  const net = new T.MeshStandardMaterial({
    alphaTest: 0.35,
    side: T.DoubleSide,
    roughness: 0.9,
    map: tex(128, 128, (x, w, h) => {
      x.strokeStyle = '#8d8f86';
      x.lineWidth = 5;
      for (let i = 0; i <= 4; i++) {
        x.beginPath();
        x.moveTo((i * w) / 4, 0);
        x.lineTo((i * w) / 4, h);
        x.moveTo(0, (i * h) / 4);
        x.lineTo(w, (i * h) / 4);
        x.stroke();
      }
    })
  });
  const r = rng(77);
  for (const [t, sd] of [[CV.star, 1], [CV.port, -1]])
    for (let k = 1; k < t.length; k++) {
      const [z0, x0] = t[k - 1],
        [z1, x1] = t[k];
      if (z1 - z0 < 9 || CV.lifts.some(([q, a, b]) => q == sd && z0 < b - 1 && z1 > a + 1) || z0 > 320) {
        if (z1 - z0 < 9 || !CV.lifts.some(([q, a, b]) => q == sd && z0 < a - 12 && z1 > b)) continue;
      }
      const L = Math.hypot(z1 - z0, x1 - x0),
        ry = Math.atan2(x1 - x0, z1 - z0),
        G = new T.Group();
      G.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
      G.rotation.y = ry;
      p.add(G);
      const w = 1.5,
        o = sd * (w / 2 + 0.1);
      add(G, Box(w, 0.08, L - 0.6), cvM.dark, o, -1.75, 0);
      cvRail(G, [[sd * (w + 0.05), -1.7, -L / 2 + 0.3], [sd * (w + 0.05), -1.7, L / 2 - 0.3]], 1.05, cvM.rail, 2.2);
      // net that leans out
      const n = add(G, new T.PlaneGeometry(L - 1, 1.5), net, sd * (w + 0.75), -0.5, 0, 0, 0, 0);
      n.rotation.set(-Math.PI / 2, 0, 0);
      n.geometry.rotateZ(Math.PI / 2);
      n.rotation.set(0, 0, 0);
      n.geometry.rotateX(-Math.PI / 2);
      n.rotation.z = sd * 0.42;
      {
        const u2 = n.geometry.attributes.uv;
        for (let q = 0; q < u2.count; q++) u2.setXY(q, u2.getX(q) * (L / 1.2), u2.getY(q) * 1.4);
      }
      for (let z = -L / 2 + 1; z < L / 2; z += 3.1) beam(G, [sd * (w + 0.05), -0.85, z], [sd * (w + 1.45), -0.2, z], 0.06, cvM.rail);
      for (let z = -L / 2 + 4; z < L / 2 - 4; z += 5 + r() * 9) {
        const q = r();
        if (q < 0.45) {
          // life rafts in white barrels
          for (let j = 0; j < 3; j++) {
            add(G, Cyl(0.36, 0.36, 1.35, 14), cvM.whi, sd * (w + 0.25), -2.4, z + j * 1.5, Math.PI / 2);
            add(G, Cyl(0.375, 0.375, 0.08, 14), cvM.dk, sd * (w + 0.25), -2.4, z + j * 1.5, Math.PI / 2);
          }
        } else if (q < 0.7) {
          add(G, Cyl(0.42, 0.42, 0.22, 16), cvM.red, sd * 0.35, -1.0, z, 0, 0, Math.PI / 2);
          add(G, Cyl(0.3, 0.3, 0.26, 16), M(0xcfc8b0), sd * 0.38, -1.0, z, 0, 0, Math.PI / 2);
        } else add(G, Box(0.5, 1.0, 0.8), q < 0.85 ? cvM.haze : cvM.yel, sd * 0.4, -1.2, z);
      }
      // whip aerials that fold outwards while aircraft fly
      if (L > 40 && sd < 0) for (const z of [-L * 0.3, L * 0.25]) rod(G, [sd * 1.7, -1.8, z], [sd * 10.6, -0.4, z], 0.05, cvM.whi, 6);
    }
  // hangar openings behind the lifts, seen when a lift is down or from the side
  const hang = tex(1024, 320, (x, w, h) => {
      const r = rng(31);
      x.fillStyle = '#2e2f2c';
      x.fillRect(0, 0, w, h);
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#17181a');
      g.addColorStop(0.25, '#8f8b76');
      g.addColorStop(0.8, '#a39e88');
      g.addColorStop(1, '#3d3f40');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        x.fillStyle = 'rgba(40,40,36,.5)';
        x.fillRect((i * w) / 24, 0, 5, h);
        x.fillStyle = '#fff2cf';
        if (i % 3 == 1) x.fillRect((i * w) / 24 + 8, 36, 30, 7);
      }
      for (let i = 0; i < 34; i++) {
        x.fillStyle = ['#8a2b22', '#5d6b4a', '#c9c6b8', '#41474c', '#b98a2a'][(r() * 5) | 0];
        const s = 16 + r() * 34;
        x.fillRect(r() * w, h * 0.86 - s, s * (0.6 + r()), s);
      }
      // a jet with its wings swept, standing inside
      x.fillStyle = '#69737b';
      x.beginPath();
      x.moveTo(230, 232);
      x.lineTo(420, 200);
      x.lineTo(470, 172);
      x.lineTo(540, 176);
      x.lineTo(720, 196);
      x.lineTo(790, 90);
      x.lineTo(850, 92);
      x.lineTo(842, 206);
      x.lineTo(810, 236);
      x.lineTo(420, 246);
      x.fill();
      x.fillStyle = '#20262b';
      x.fillRect(470, 176, 66, 18);
      x.fillStyle = '#121416';
      for (const q of [330, 640]) {
        x.beginPath();
        x.arc(q, 262, 13, 0, 7);
        x.fill();
      }
    }),
    hm = new T.MeshStandardMaterial({ map: hang, emissiveMap: hang, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.9 });
  nightCbs.push(n => (hm.emissiveIntensity = 0.16 + n * 0.75));
  CV.moveLift = null;
  CV.lifts.forEach(([sd, a, b], i) => {
    const m = (a + b) / 2,
      L = b - a;
    const back = add(p, new T.PlaneGeometry(L - 1, 6.9), hm, sd * 20.95, -6.0, m, 0, (sd * Math.PI) / 2);
    back.castShadow = false;
    for (const [w, h, y] of [[0.9, 7.2, -6]]) for (const z of [a + 0.2, b - 0.2]) add(p, Box(1.2, h, w), cvM.haze, sd * 21.1, y, z);
    add(p, Box(1.2, 0.9, L), cvM.haze, sd * 21.1, -2.5, m);
    // guide rails and cables
    for (const z of [a + 1.6, b - 1.6]) {
      add(p, Box(0.7, 9.6, 0.7), cvM.steel, sd * 21.5, -5.4, z);
      for (const q of [-0.5, 0.5]) add(p, Cyl(0.04, 0.04, 8.6, 6), cvM.blk, sd * 21.95, -5.0, z + q);
    }
    // the platform itself
    const e = Math.abs(cvEdge(sd, m)),
      w = e - CV.lx - 0.12,
      G = new T.Group();
    G.position.set(sd * (CV.lx + 0.06 + w / 2), 0, m);
    p.add(G);
    const moves = i == 1,
      top = moves ? 0 : -0.72;
    if (moves) {
      G.userData.keep = 1;
      CV.moveLift = G;
      const pg = new T.PlaneGeometry(w, L - 0.12).rotateX(-Math.PI / 2),
        q = pg.attributes.uv,
        pp = pg.attributes.position;
      for (let k = 0; k < pp.count; k++) q.setXY(k, (pp.getZ(k) + m) / 336, 1 - (pp.getX(k) + G.position.x + 44) / 88);
      const o = add(G, pg, dm);
      o.userData.keep = 1;
      o.renderOrder = -69;
      o.castShadow = false;
      noMir(o);
    }
    const dw = moves ? G : p,
      ox = moves ? 0 : G.position.x,
      oz = moves ? 0 : m;
    add(G, Box(w, 1.1, L - 0.12), cvM.haze, 0, top - 0.57, 0);
    for (let k = -2; k <= 2; k++) add(G, Box(w - 0.6, 0.9, 0.4), cvM.haze, 0, top - 1.5, (k * L) / 5.2);
    // border: yellow edge, red and white dashes
    for (const s of [-1, 1]) {
      cvPaint(dw, ox, oz + s * (L / 2 - 0.25), w, 0.16, 0xd8a520, -41);
      cvPaint(dw, ox + s * (w / 2 - 0.15), oz, 0.16, L, 0xd8a520, -41);
      for (let k = 0; k < 10; k++) cvPaint(dw, ox - w / 2 + ((k + 0.5) * w) / 10, oz + s * (L / 2 - 0.62), w / 21, 0.4, k % 2 ? 0xd9dbd8 : 0xa8302a, -41);
    }
    if (moves) bake(G);
  });
}
// ---- everything painted on the deck
function cvMarks(p) {
  const W = 0xd6d9d6,
    Y = 0xd8a520,
    R = 0xa8302a,
    LG = new T.Group();
  // group in which the landing frame is straight: z = -(metres from the ramp)
  LG.position.set(CV.r[0], 0, CV.r[1]);
  LG.rotation.y = CV.a;
  p.add(LG);
  CV.LG = LG;
  const n = CV.len;
  // centre line: white dashes between two thin yellow lines
  for (let z = 6; z < n - 6; z += 10) cvPaint(LG, 0, -z - 3, 0.9, 6.4, W, -39);
  for (const s of [-1, 1]) cvPaint(LG, s * 0.72, -n / 2, 0.16, n - 8, Y, -39);
  // edges of the landing area
  for (const s of [-1, 1]) cvPaint(LG, s * 11.3, -n / 2 - (s < 0 ? 2 : -1), 0.9, n - (s < 0 ? 14 : 2), W, -39);
  // foul line: nobody stands to the left of it while aircraft land
  for (let z = 3; z < n - 8; z += 2.4) cvPaint(LG, 13.6, -z, 0.42, 1.2, (z / 2.4) & 1 ? W : R, -39);
  for (let z = 4; z < n - 26; z += 2.4) cvPaint(LG, -13.3, -z, 0.3, 1.2, (z / 2.4) & 1 ? W : R, -39);
  // ramp: white round-down with a broad cross line and ladder steps
  cvPaint(LG, 0, -0.9, 23, 1.2, W, -39);
  for (let i = -4; i <= 4; i++) if (i) cvPaint(LG, i * 2.4, -3.3, 0.9, 2.6, W, -39);
  // forward end
  cvPaint(LG, -1.4, -n + 6, 18, 0.9, W, -39);
  // catapults: steel cover plates with the slot, white border rivets, safety lines
  CV.cats.forEach(([a, b], i) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      L = Math.hypot(dx, dz),
      ry = Math.atan2(-dx, -dz),
      G = new T.Group();
    G.position.set(a[0], 0, a[1]);
    G.rotation.y = ry; // local -z runs down the track
    p.add(G);
    const m = -L / 2 - 1,
      ln = L + 7;
    cvPaint(G, 0, m, 1.9, ln, 0x57534c, -38);
    for (const s of [-1, 1]) {
      cvPaint(G, s * 0.5, m, 0.72, ln, 0x7b6c55, -37);
      cvPaint(G, s * 0.98, m, 0.1, ln, W, -36);
      for (let z = 2; z > -L - 4; z -= 1.83) cvPaint(G, s * 0.5, z, 0.72, 0.035, 0x2c2822, -36);
      // safety lines
      for (let z = 6; z > -L - 2; z -= 3) cvPaint(G, s * 5.2, z, 0.18, 1.7, Y, -39);
    }
    cvPaint(G, 0, m, 0.13, ln, 0x050505, -35);
    // cross lines where the shuttle rests and stops
    for (const z of [0.4, -L]) cvPaint(G, 0, z, 6, 0.24, W, -39);
    cvSign(G, 2.6, 2.6, 128, 128, (x, w, h) => {
      x.fillStyle = '#d6d9d6';
      x.font = `900 ${h * 0.9}px Arial`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(String(i + 1), w / 2, h * 0.55);
      cvWear(x, w, h, 120);
    }, 3.2, 3);
    // lead-in line for the nose wheel
    cvPaint(G, 0, 20 + 9, 0.2, 18, Y, -39);
  });
  // the hull number: 17 m high, right way up for a pilot coming in from behind
  cvSign(p, 15, 17, 1024, 1160, (x, w, h) => {
    x.font = `900 ${h * 0.98}px "Arial Narrow","Helvetica Neue",Arial`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    x.save();
    x.translate(w / 2, h * 0.54);
    x.scale(0.92, 1);
    x.lineWidth = 34;
    x.strokeStyle = '#1c1e20';
    x.strokeText('96', 0, 0);
    x.fillStyle = '#d9dcd8';
    x.fillText('96', 0, 0);
    x.restore();
    cvWear(x, w, h, 5200);
  }, 2.2, 34);
  // parking lines beside the island and on the bow
  for (let z = 160; z < 200; z += 9) cvPaint(p, 27, z, 12, 0.14, W, -39, 0.4);
  for (const [x, z, w, d] of [[17.6, 228, 0.3, 54], [17.6, 180, 0.3, 40]]) for (let q = 0; q < d; q += 2) cvPaint(p, x, z - d / 2 + q, w, 1, (q / 2) & 1 ? Y : R, -39);
  // three round helicopter spots down the angled deck
  for (const z of [120, 165, 205]) {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.2832,
        c = ((i + 1) / 40) * 6.2832;
      if (i % 5 == 4) continue;
      decal(LG, [[Math.cos(a) * 4, -z + Math.sin(a) * 4], [Math.cos(c) * 4, -z + Math.sin(c) * 4], [Math.cos(c) * 4.25, -z + Math.sin(c) * 4.25], [Math.cos(a) * 4.25, -z + Math.sin(a) * 4.25]], 0xb9bcb8, -39);
    }
  }
}
