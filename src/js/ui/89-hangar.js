// ---------- the hangar in the menu: a big shed with a roof hatch. The chosen aircraft drops in on its real springs ----------
const HGR = { W: 62, z0: -57, z1: 60, H: 26, hx: 39, hz0: -42, hz1: 45 };
let shed = null; // { G, pL, pR, P, s, ... } while the hangar has been built
let shedOn = 0;
const shGlow = (c, k) => {
  const m = new T.MeshBasicMaterial({ color: c, fog: false });
  m.color.multiplyScalar(k);
  return m;
};
// painted, polished concrete that mirrors the hangar (the same mirror picture as water and wet runways)
function shedFloor() {
  const X = HGR.W,
    D = HGR.z1 - HGR.z0,
    map = tex(2048, 2048, (x, w, h) => {
      const r = rng(12),
        px = w / (2 * X),
        pz = h / D,
        X_ = v => (v + X) * px,
        Z_ = v => (v - HGR.z0) * pz;
      x.fillStyle = '#7f8484';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const a = r() * w,
          b = r() * h,
          q = 20 + r() * 150,
          g = x.createRadialGradient(a, b, 0, a, b, q);
        g.addColorStop(0, r() < 0.5 ? 'rgba(178,182,180,.09)' : 'rgba(84,88,90,.09)');
        g.addColorStop(1, 'rgba(120,120,120,0)');
        x.fillStyle = g;
        x.fillRect(a - q, b - q, q * 2, q * 2);
      }
      speck(x, w, h, ['#7f8484', '#a0a4a3', '#8a8e8d'], 9000, 1.4);
      // green walkway along the walls, white edge lines
      x.fillStyle = '#3f7d63';
      const wk = (a, b, c, d) => x.fillRect(X_(a), Z_(b), (c - a) * px, (d - b) * pz);
      wk(-X + 9, HGR.z0, -X + 11.4, HGR.z1 - 9);
      wk(X - 11.4, HGR.z0, X - 9, HGR.z1 - 9);
      wk(-X + 9, HGR.z1 - 11.4, X - 9, HGR.z1 - 9);
      x.strokeStyle = '#e9ebe6';
      x.lineWidth = 0.16 * px;
      for (const q of [9, 11.4]) x.strokeRect(X_(-X + q), Z_(HGR.z0 - 4), (2 * X - 2 * q) * px, (D + 4 - q) * pz);
      // yellow lead-in line with a black edge, cross bars and the stand box
      const line = (c, l, ...p) => {
        x.strokeStyle = c;
        x.lineWidth = l * px;
        x.beginPath();
        p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X_(q[0]), Z_(q[1])));
        x.stroke();
      };
      for (const [c, l] of [
        ['#1d1f20', 0.5],
        ['#f2c230', 0.26]
      ]) {
        line(c, l, [0, HGR.z0], [0, 40]);
        for (const z of [-27, -13, 0]) line(c, l, [-3, z], [3, z]);
      }
      x.setLineDash([2.2 * px, 1.4 * px]);
      line('#c9372c', 0.22, [-36, -40], [36, -40], [36, 42], [-36, 42], [-36, -40]);
      x.setLineDash([]);
      x.save();
      x.fillStyle = '#f2c230';
      x.font = `800 ${3.4 * px}px Arial,sans-serif`;
      x.textAlign = 'center';
      x.translate(X_(7), Z_(-46));
      x.scale(1, pz / px);
      x.rotate(Math.PI);
      x.fillText('BAY 1', 0, 0);
      x.restore();
      // black and yellow threshold at the doors
      for (let i = 0; i < 2 * X; i += 2) {
        x.fillStyle = (i / 2) & 1 ? '#f2c230' : '#1d1f20';
        x.beginPath();
        x.moveTo(i * px, 0);
        x.lineTo((i + 2) * px, 0);
        x.lineTo((i + 3) * px, 1.3 * pz);
        x.lineTo((i + 1) * px, 1.3 * pz);
        x.fill();
      }
      // saw-cut joints, tyre marks and a few drips
      x.strokeStyle = 'rgba(38,42,44,.5)';
      x.lineWidth = 1.2;
      for (let i = -60; i <= 60; i += 6) line('rgba(38,42,44,.42)', 0.06, [i, HGR.z0], [i, HGR.z1]);
      for (let i = -54; i <= 60; i += 6) line('rgba(38,42,44,.42)', 0.06, [-X, i], [X, i]);
      for (const a of [-5.4, -3.9, 3.9, 5.4]) line('rgba(30,30,30,.13)', 0.55, [a, HGR.z0], [a, 2]);
      for (let i = 0; i < 60; i++) {
        x.fillStyle = `rgba(32,30,28,${0.1 + r() * 0.18})`;
        x.beginPath();
        x.ellipse(X_((r() - 0.5) * 90), Z_(-45 + r() * 95), 2 + r() * 9, 2 + r() * 7, r() * 3, 0, 7);
        x.fill();
      }
    }),
    m = new T.MeshStandardMaterial({ map, roughness: 0.34, metalness: 0 });
  m.onBeforeCompile = s => {
    shareU(s);
    s.uniforms.uWx = dryU;
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
#ifdef USE_FOG
 if(uMir1.x>.5){float hd=length(vFogRay),hc=max(-vFogRay.y/hd,0.);vec2 ho=(fract(sin((cameraPosition.xz+vFogRay.xz)*mat2(12.98,78.23,39.34,11.13))*43758.5)-.5)*.006;
 float hr=dot(diffuseColor.rgb,vec3(.33)),hf=(.055+.75*pow(1.-hc,4.))*smoothstep(.02,.32,hr);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,(mirrorAt(vFogRay,ho,1.)+mirrorAt(vFogRay,ho.yx+vec2(0.,-.01),2.)+mirrorAt(vFogRay,-ho+vec2(0.,.01),2.))*.333,hf);}
#endif`
    );
  };
  const o = new T.Mesh(new T.PlaneGeometry(2 * X, D).rotateX(-Math.PI / 2), m);
  o.position.set(0, 0, (HGR.z0 + HGR.z1) / 2);
  o.receiveShadow = true;
  return noMir(o);
}
const shWall = (w, seed) =>
  tex(2048, 512, (x, W, H) => {
    // cladding with ribs, a darker band and a painted concrete foot. The wall is w metres long and HGR.H high
    const px = W / w,
      py = H / HGR.H,
      r = rng(seed);
    x.fillStyle = '#a9b1b6';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#23405c';
    x.fillRect(0, H - 6.4 * py, W, 2.2 * py);
    x.fillStyle = '#f2b632';
    x.fillRect(0, H - 6.7 * py, W, 0.3 * py);
    for (let i = 0; i < w; i += 0.5) {
      x.fillStyle = 'rgba(255,255,255,.16)';
      x.fillRect(i * px, 0, 0.12 * px, H);
      x.fillStyle = 'rgba(20,28,36,.2)';
      x.fillRect((i + 0.2) * px, 0, 0.14 * px, H);
    }
    x.fillStyle = '#8f9494';
    x.fillRect(0, H - 2.6 * py, W, 2.6 * py);
    speck(x, W, 60, ['rgba(0,0,0,0)'], 1, 1);
    for (let i = 0; i < 260; i++) {
      const a = r() * W,
        l = (2 + r() * 9) * py;
      x.fillStyle = `rgba(70,64,54,${r() * 0.07})`;
      x.fillRect(a, r() * H * 0.5, 1 + r() * 4, l);
    }
    const g = x.createLinearGradient(0, H - 4 * py, 0, H);
    g.addColorStop(0, 'rgba(40,36,30,0)');
    g.addColorStop(1, 'rgba(40,36,30,.4)');
    x.fillStyle = g;
    x.fillRect(0, H - 4 * py, W, 4 * py);
  });
function shedProps(G) {
  const red = M(0xb3261e, { roughness: 0.45, metalness: 0.2 }),
    yel = M(0xe9b11f, { roughness: 0.5, metalness: 0.15 }),
    blu = M(0x1f4e79, { roughness: 0.5, metalness: 0.2 }),
    gry = M(0x6d747a, { roughness: 0.55, metalness: 0.4 }),
    drk = M(0x22262a, { roughness: 0.7 }),
    wht = M(0xe9ecee, { roughness: 0.5 }),
    wood = M(0xa9804f, { roughness: 0.9 }),
    stl = M(0xaab2b8, { roughness: 0.35, metalness: 0.8 }),
    r = rng(5);
  const at = (x, z, ry, f) => {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    G.add(g);
    f(g);
    return g;
  };
  const cast = (g, x, z, q = 0.12) => add(g, Cyl(q, q, 0.09, 12), drk, x, q, z, 0, 0, Math.PI / 2);
  // rolling tool chests with drawers
  const chest = (x, z, ry, m) =>
    at(x, z, ry, g => {
      add(g, Box(1.5, 1.05, 0.65), m, 0, 0.72, 0);
      for (let i = 0; i < 6; i++) {
        add(g, Box(1.38, 0.13, 0.02), m, 0, 0.3 + i * 0.165, 0.335);
        add(g, Box(1.2, 0.02, 0.05), stl, 0, 0.345 + i * 0.165, 0.36);
      }
      add(g, Box(1.56, 0.05, 0.72), drk, 0, 1.27, 0);
      for (const a of [-0.62, 0.62]) for (const b of [-0.22, 0.22]) cast(g, a, b);
      for (let i = 0; i < 4; i++) add(g, Box(0.1 + r() * 0.2, 0.06 + r() * 0.1, 0.12 + r() * 0.12), [stl, yel, drk, blu][i], -0.5 + i * 0.33, 1.34, R1(0.12));
    });
  // a yellow access stair on wheels
  const stair = (x, z, ry, h) =>
    at(x, z, ry, g => {
      const n = Math.round(h / 0.24),
        run = n * 0.27;
      for (const s of [-0.62, 0.62]) {
        beam(g, [s, 0.45, run], [s, h, 0], 0.09, yel, 0.2);
        rod(g, [s, 1.5, run], [s, h + 1.05, 0], 0.03, yel);
        rod(g, [s, 0.98, run], [s, h + 0.53, 0], 0.022, yel);
        for (let i = 0; i <= 5; i++) {
          const z2 = run * (1 - i / 5),
            y = lerp(0.45, h, i / 5);
          rod(g, [s, y, z2], [s, y + 1.05, z2], 0.028, yel);
        }
        for (const q of [0, -1.9]) rod(g, [s, 0.2, q], [s, h + 1.1, q], 0.045, yel);
        rod(g, [s, h + 1.05, 0], [s, h + 1.05, -1.9], 0.03, yel);
        rod(g, [s, 0.3, -1.9], [s, h * 0.95, 0], 0.03, yel);
        rod(g, [s, 0.25, run], [s, 0.25, -1.9], 0.05, yel);
        for (const q of [run - 0.2, -1.8]) cast(g, s, q, 0.18);
      }
      for (let i = 0; i < n; i++) add(g, Box(1.18, 0.035, 0.27), gry, 0, 0.45 + ((i + 0.5) / n) * (h - 0.45), run * (1 - (i + 0.5) / n));
      add(g, Box(1.24, 0.06, 1.95), gry, 0, h, -0.95);
    });
  // blue crates and boxes on pallets
  const pallet = (x, z, ry, n) =>
    at(x, z, ry, g => {
      for (const b of [-0.5, 0, 0.5]) add(g, Box(1.2, 0.1, 0.12), wood, 0, 0.05, b);
      for (let i = 0; i < 6; i++) add(g, Box(0.16, 0.025, 1.15), wood, -0.5 + i * 0.2, 0.12, 0);
      for (let i = 0; i < n; i++) add(g, Box(0.55, 0.42, 0.5), [M(0xb98f5d, { roughness: 0.95 }), wht, blu][(r() * 3) | 0], i & 1 ? 0.3 : -0.3, 0.35 + ((i / 4) | 0) * 0.43, i & 2 ? 0.27 : -0.27, 0, R1(0.05));
    });
  // aircraft tug
  at(-49, -32, 0.5, g => {
    add(g, Box(2.5, 0.72, 5), yel, 0, 0.78, 0);
    add(g, Box(2.3, 0.28, 1.7), drk, 0, 1.24, 1.4);
    add(g, Box(1.9, 0.12, 1.7), yel, 0, 2.35, -1);
    for (const a of [-0.88, 0.88]) for (const b of [-0.25, -1.75]) rod(g, [a, 1.1, b], [a, 2.32, b], 0.05, drk);
    add(g, Box(1.8, 0.95, 0.04), M(0x6f8794, { roughness: 0.1, metalness: 0.6 }), 0, 1.72, -1.8);
    add(g, Box(1.5, 0.5, 0.5), drk, 0, 1.32, -0.55);
    for (const a of [-1.15, 1.15])
      for (const b of [-1.55, 1.55]) {
        add(g, Cyl(0.5, 0.5, 0.4, 20), drk, a, 0.5, b, 0, 0, Math.PI / 2);
        add(g, Cyl(0.24, 0.24, 0.42, 14), yel, a, 0.5, b, 0, 0, Math.PI / 2);
      }
    for (const a of [-0.9, 0.9]) add(g, Box(0.3, 0.18, 0.05), wht, a, 0.92, -2.52);
    rod(g, [0, 0.45, 2.5], [0, 0.35, 6.4], 0.07, red);
    add(g, Box(0.7, 0.16, 0.3), red, 0, 0.35, 6.4);
    add(g, Cyl(0.09, 0.09, 0.16, 10), M(0xff8c1a, { roughness: 0.3 }), 0, 2.5, -1);
  });
  // scissor lift
  at(47, -30, -0.35, g => {
    add(g, Box(1.5, 0.45, 3), blu, 0, 0.55, 0);
    for (const a of [-0.7, 0.7]) for (const b of [-1.1, 1.1]) add(g, Cyl(0.27, 0.27, 0.2, 16), drk, a, 0.27, b, 0, 0, Math.PI / 2);
    for (let i = 0; i < 4; i++)
      for (const a of [-0.55, 0.55]) {
        beam(g, [a, 0.8 + i * 0.95, -1.2], [a, 1.75 + i * 0.95, 1.2], 0.06, gry, 0.12);
        beam(g, [a, 0.8 + i * 0.95, 1.2], [a, 1.75 + i * 0.95, -1.2], 0.06, gry, 0.12);
      }
    add(g, Box(1.55, 0.1, 3.1), gry, 0, 4.65, 0);
    for (const y of [5.15, 5.7]) {
      for (const a of [-0.74, 0.74]) rod(g, [a, y, -1.5], [a, y, 1.5], 0.025, blu);
      for (const b of [-1.5, 1.5]) rod(g, [-0.74, y, b], [0.74, y, b], 0.025, blu);
    }
    for (const a of [-0.74, 0.74]) for (const b of [-1.5, 0, 1.5]) rod(g, [a, 4.7, b], [a, 5.7, b], 0.03, blu);
  });
  // an engine on its transport cradle, without a nacelle door to hide it
  at(-46, 28, 2.3, g => {
    const S = SPEC[0],
      e = engine(S, 1, 2, [], []);
    e.position.set(-S.eng.x, 2.35 - S.eng.y, -S.eng.z - S.eng.l / 2);
    const h = new T.Group();
    h.add(e);
    g.add(h);
    for (const b of [-1.6, 1.6]) {
      for (const s of [-1, 1]) rod(g, [s * 1.7, 0.35, b], [s * 1.15, 1.35, b], 0.09, blu);
      beam(g, [-1.8, 0.35, b], [1.8, 0.35, b], 0.2, blu);
      add(g, Box(1.9, 0.22, 0.3), drk, 0, 0.85, b);
    }
    for (const s of [-1.75, 1.75]) {
      beam(g, [s, 0.35, -2.8], [s, 0.35, 2.8], 0.2, blu);
      for (const b of [-2.5, 2.5]) cast(g, s, b, 0.2);
    }
  });
  // workbenches with shelves and a board of tools, along the left wall
  for (let i = 0; i < 4; i++)
    at(-HGR.W + 1.7, -18 + i * 9, Math.PI / 2, g => {
      add(g, Box(5.4, 0.08, 1.1), wood, 0, 0.95, 0);
      for (const a of [-2.6, 0, 2.6]) for (const b of [-0.45, 0.45]) add(g, Box(0.08, 0.92, 0.08), gry, a, 0.46, b);
      add(g, Box(5.2, 0.04, 0.95), gry, 0, 0.3, 0);
      for (let k = 0; k < 6; k++) add(g, Box(0.4 + r() * 0.4, 0.3, 0.45), [blu, red, gry, wht][(r() * 4) | 0], -2.2 + k * 0.85, 0.47, 0);
      add(g, Box(5, 1.5, 0.05), M(0x39576f, { roughness: 0.8 }), 0, 2.1, -0.9);
      for (let k = 0; k < 16; k++) add(g, Box(0.05 + r() * 0.09, 0.3 + r() * 0.55, 0.04), r() < 0.7 ? stl : [red, yel][(r() * 2) | 0], -2.3 + k * 0.3, 2.1 + R1(0.25), -0.85);
      for (let k = 0; k < 5; k++) add(g, Box(0.2 + r() * 0.35, 0.12 + r() * 0.25, 0.25), [stl, drk, yel, wht][(r() * 4) | 0], -2 + k + R1(0.2), 1.1, R1(0.2));
    });
  chest(-41, -14, 1.3, red);
  chest(-41.6, -11.6, 1.5, red);
  chest(41, 12, -1.4, blu);
  chest(44, 9, -1.8, red);
  chest(-40, 44, 2.4, red);
  stair(42, 25, -2.2, 4.2);
  stair(-43, 9, 1.9, 3.1);
  stair(27, 47, 3.3, 5.4);
  for (const [x, z, n] of [
    [56, -44, 8],
    [54, -41, 5],
    [57, -39.6, 4],
    [56, 34, 8],
    [54, 37, 6],
    [57, 38, 8],
    [-30, 56, 6],
    [-27, 57, 8]
  ])
    pallet(x, z, R1(0.3), n);
  // racking on the right wall
  for (let k = 0; k < 3; k++)
    at(HGR.W - 1.4, -12 + k * 12, -Math.PI / 2, g => {
      for (const a of [-5, 0, 5]) for (const b of [-0.6, 0.6]) add(g, Box(0.12, 7, 0.12), blu, a, 3.5, b);
      for (let y = 0; y < 4; y++) {
        for (const b of [-0.6, 0.6]) add(g, Box(10.1, 0.14, 0.06), M(0xe2701d, { roughness: 0.6 }), 0, 0.25 + y * 2, b);
        for (let i = 0; i < 7; i++)
          if (r() < 0.8) add(g, Box(0.7 + r() * 0.55, 0.5 + r() * 1.1, 1), [wht, blu, M(0xb98f5d, { roughness: 0.95 }), gry, red][(r() * 5) | 0], -4.4 + i * 1.45, 0.7 + y * 2, 0);
      }
    });
  // drums, gas bottles, extinguishers, cones
  for (let i = 0; i < 7; i++) add(G, Cyl(0.3, 0.3, 0.9, 18), [blu, red, gry][i % 3], 38 + (i % 4) * 0.75, 0.45, 55 + ((i / 4) | 0) * 0.75);
  for (let i = 0; i < 5; i++) {
    add(G, Cyl(0.13, 0.13, 1.4, 12), [wht, M(0x2f7d4f, { roughness: 0.5 }), drk][i % 3], -57.6 + i * 0.34, 0.7, 40);
    add(G, Ball(0.13, 12), stl, -57.6 + i * 0.34, 1.4, 40);
  }
  for (const [x, z] of [
    [-34, -38],
    [34, -38],
    [-34, 40],
    [34, 40],
    [-36, 0],
    [36, 0]
  ]) {
    add(G, Cyl(0.03, 0.2, 0.7, 14), M(0xf0641e, { roughness: 0.6 }), x, 0.39, z);
    add(G, Box(0.46, 0.05, 0.46), M(0xf0641e, { roughness: 0.6 }), x, 0.025, z);
    add(G, Cyl(0.09, 0.13, 0.13, 14), wht, x, 0.47, z);
  }
}
// what lies outside the doors: apron, taxi line, grass and the skyline of the airfield
function shedYard(z0) {
  const Y = new T.Group();
  Y.userData.keep = 1;
  const pl = (w, d, m, x, y, z) => {
      const o = add(Y, new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m, x, y, z);
      o.castShadow = false;
      return noMir(o);
    },
    ap = tex(1024, 1024, (x, w, h) => {
      const r = rng(4),
        k = w / 40; // one tile is 40 m
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const v = 146 + r() * 20;
          x.fillStyle = `rgb(${v},${v - 1},${v - 6})`;
          x.fillRect(i * 5 * k, j * 5 * k, 5 * k, 5 * k);
        }
      for (let i = 0; i < 260; i++) {
        const a = r() * w,
          b = r() * h,
          q = 8 + r() * 60,
          g = x.createRadialGradient(a, b, 0, a, b, q);
        g.addColorStop(0, r() < 0.4 ? 'rgba(60,58,54,.12)' : 'rgba(190,188,180,.1)');
        g.addColorStop(1, 'rgba(120,118,112,0)');
        x.fillStyle = g;
        x.fillRect(a - q, b - q, q * 2, q * 2);
      }
      x.fillStyle = 'rgba(46,46,44,.7)';
      for (let i = 0; i < 8; i++) (x.fillRect(i * 5 * k - 1, 0, 2, h), x.fillRect(0, i * 5 * k - 1, w, 2));
    }),
    am = new T.MeshStandardMaterial({ map: ap, roughness: 0.9 });
  ap.repeat.set(9, 5);
  pl(360, 200, am, 0, -0.03, z0 - 100);
  pl(1500, 900, M(0x5d7a3a, { roughness: 1 }), 0, -0.12, z0 - 440);
  const ye = M(0xf2c230, { roughness: 0.7 }),
    bk = M(0x22262a, { roughness: 0.8 });
  pl(0.5, 190, bk, 0, -0.012, z0 - 96);
  pl(0.2, 190, ye, 0, 0, z0 - 96);
  for (const s of [-1, 1]) {
    pl(0.2, 190, ye, s * 47, -0.012, z0 - 96);
    for (let i = 0; i < 9; i++) add(Y, Ball(0.16, 8), G(0x4a8cff), s * 60, 0.25, z0 - 12 - i * 22);
  }
  // skyline on a wide curved screen: hills, trees, hangars, the tower
  const sk = tex(4096, 512, (x, w, h) => {
      const r = rng(31),
        hill = (y0, a, c, n) => {
          x.fillStyle = c;
          x.beginPath();
          x.moveTo(0, h);
          for (let i = 0; i <= 256; i++) x.lineTo((i / 256) * w, h - y0 - a * (noiseN(i * n, y0) * 0.75 + noiseN(i * n * 3.1, y0 + 4) * 0.25));
          x.lineTo(w, h);
          x.fill();
        };
      x.clearRect(0, 0, w, h);
      hill(70, 150, '#a9bccb', 0.05);
      hill(56, 96, '#8aa3a6', 0.085);
      hill(46, 48, '#6d8a72', 0.16);
      const bx = (X, W2, H2, c, roof) => {
        x.fillStyle = c;
        x.fillRect(X, h - 40 - H2, W2, H2);
        const g = x.createLinearGradient(0, h - 40 - H2, 0, h - 40);
        g.addColorStop(0, 'rgba(255,255,255,.16)');
        g.addColorStop(1, 'rgba(20,30,40,.22)');
        x.fillStyle = g;
        x.fillRect(X, h - 40 - H2, W2, H2);
        x.fillStyle = roof;
        x.fillRect(X - 3, h - 44 - H2, W2 + 6, 7);
      };
      for (let i = 0; i < 9; i++) {
        const X = 160 + i * 450 + r() * 120,
          W2 = 150 + r() * 130,
          H2 = 48 + r() * 34;
        bx(X, W2, H2, ['#c3c9cc', '#aeb8bf', '#d2cfc6', '#93a5b0'][i % 4], '#6c7880');
        x.fillStyle = 'rgba(52,66,78,.75)';
        for (let k = 0; k < 5; k++) x.fillRect(X + 10 + (k * (W2 - 20)) / 5, h - 40 - H2 * 0.72, (W2 - 20) / 5 - 6, H2 * 0.72);
      }
      // the tower
      const tx = 2360;
      x.fillStyle = '#d9dcda';
      x.fillRect(tx - 13, h - 250, 26, 212);
      x.fillStyle = 'rgba(30,40,50,.18)';
      x.fillRect(tx + 2, h - 250, 11, 212);
      x.fillStyle = '#e6e8e6';
      x.fillRect(tx - 36, h - 262, 72, 16);
      x.fillStyle = '#3f5666';
      x.beginPath();
      x.moveTo(tx - 30, h - 262);
      x.lineTo(tx - 40, h - 296);
      x.lineTo(tx + 40, h - 296);
      x.lineTo(tx + 30, h - 262);
      x.fill();
      x.fillStyle = '#e6e8e6';
      x.fillRect(tx - 43, h - 306, 86, 11);
      x.fillRect(tx - 2, h - 346, 4, 42);
      for (let i = 0; i < 1500; i++) {
        const X = r() * w,
          s = 9 + r() * 20;
        x.fillStyle = `hsl(${88 + r() * 34},${22 + r() * 16}%,${20 + r() * 17}%)`;
        x.beginPath();
        x.ellipse(X, h - 34 - s * 0.55, s, s * (0.75 + r() * 0.4), 0, 0, 7);
        x.fill();
      }
      x.fillStyle = '#5d7a3a';
      x.fillRect(0, h - 36, w, 36);
    }),
    c = new T.Mesh(
      new T.CylinderGeometry(420, 420, 92, 48, 1, true, Math.PI - 1.25, 2.5),
      new T.MeshBasicMaterial({ map: sk, transparent: true, side: T.BackSide, fog: false, depthWrite: false })
    );
  c.position.set(0, 39, z0 + 20);
  c.renderOrder = -1;
  Y.add(c);
  // the front of the building above and beside the doors, as seen from outside
  Y.visible = false;
  return Y;
}
function buildShed() {
  const G = new T.Group(),
    { W, z0, z1, H, hx, hz0, hz1 } = HGR,
    D = z1 - z0,
    zc = (z0 + z1) / 2,
    st = M(0xc3cacf, { roughness: 0.55, metalness: 0.15 }),
    dk = M(0x4d565e, { roughness: 0.6, metalness: 0.3 }),
    lamp = shGlow(0xfff6e4, 5),
    daylight = shGlow(0xdcecf8, 1.15);
  G.add(shedFloor());
  const flat = (w, h, x, y, z, ry, m) => {
    const o = add(G, new T.PlaneGeometry(w, h), m, x, y, z, 0, ry, 0);
    o.castShadow = false;
    return o;
  };
  const wm = (w, s) => new T.MeshStandardMaterial({ map: shWall(w, s), roughness: 0.62, metalness: 0.12 });
  const side = wm(D, 3);
  flat(D, H, -W, H / 2, zc, Math.PI / 2, side);
  flat(D, H, W, H / 2, zc, -Math.PI / 2, side);
  flat(2 * W, H, 0, H / 2, z1, Math.PI, wm(2 * W, 8));
  // roof deck around the hatch, seen from below
  const roof = M(0x9aa3a9, { roughness: 0.8 });
  for (const [x0, x1, a, b] of [
    [-W, -hx, z0, z1],
    [hx, W, z0, z1],
    [-hx, hx, z0, hz0],
    [-hx, hx, hz1, z1]
  ]) {
    const o = add(G, Box(x1 - x0, 0.3, b - a), roof, (x0 + x1) / 2, H + 6.6, (a + b) / 2);
    o.castShadow = false;
  }
  const nc = q => ((q.castShadow = false), q);
  // gables and the wall strip between wall and roof
  for (const s of [-1, 1]) nc(add(G, Box(0.3, 6.6, D), dk, s * W, H + 3.3, zc));
  for (const z of [z0, z1]) nc(add(G, Box(2 * W, 6.6, 0.3), dk, 0, H + 3.3, z));
  // columns, windows high in the side walls
  for (let i = 0; i <= 10; i++) {
    const z = z0 + 0.6 + (i / 10) * (D - 1.2);
    for (const s of [-1, 1]) {
      add(G, Box(0.12, H + 6, 0.55), st, s * (W - 0.45), (H + 6) / 2, z);
      for (const e of [-0.27, 0.27]) add(G, Box(0.62, H + 6, 0.05), st, s * (W - 0.45), (H + 6) / 2, z + e);
    }
    if (i < 10)
      for (const s of [-1, 1]) {
        const zm = z + (D - 1.2) / 20;
        nc(add(G, Box(0.06, 5.4, 9.6), daylight, s * (W - 0.05), 18.2, zm));
        for (let k = 0; k <= 6; k++) nc(add(G, Box(0.16, 5.5, 0.14), dk, s * (W - 0.12), 18.2, zm - 4.8 + k * 1.6));
        for (const y of [15.45, 18.2, 20.95]) nc(add(G, Box(0.18, 0.16, 9.7), dk, s * (W - 0.12), y, zm));
      }
  }
  for (let i = 0; i <= 10; i++) {
    const x = -W + 2 + (i / 10) * (2 * W - 4);
    add(G, Box(0.5, H + 6, 0.5), st, x, (H + 6) / 2, z1 - 0.4);
  }
  // trusses: full ones in front of and behind the hatch, short ones beside it
  const truss = (a, b, y, h, n) => {
    const A = new V3(...a),
      B = new V3(...b),
      p = (t, q) => {
        const v = A.clone().lerp(B, t);
        return [v.x, y + q, v.z];
      };
    nc(beam(G, p(0, 0), p(1, 0), 0.32, st));
    nc(beam(G, p(0, h), p(1, h), 0.32, st));
    for (let i = 0; i < n; i++) {
      nc(beam(G, p(i / n, 0), p((i + 0.5) / n, h), 0.14, st));
      nc(beam(G, p((i + 0.5) / n, h), p((i + 1) / n, 0), 0.14, st));
    }
  };
  for (const z of [z0 + 5, hz0 - 1, hz1 + 1, z1 - 5]) truss([-W, 0, z], [W, 0, z], H + 1.6, 4.2, 26);
  for (const s of [-1, 1]) {
    truss([s * (hx + 0.8), 0, hz0], [s * (hx + 0.8), 0, hz1], H + 1.6, 4.2, 18);
    for (let i = 1; i < 8; i++) truss([s * (hx + 1), 0, lerp(hz0, hz1, i / 8)], [s * W, 0, lerp(hz0, hz1, i / 8)], H + 2.4, 3.2, 5);
    // lights: long strips beside the hatch
    for (let i = 0; i < 7; i++)
      for (const x of [44, 53]) {
        const z = hz0 + 6 + i * 12.6;
        nc(add(G, Box(0.5, 0.2, 5.6), dk, s * x, H + 1.45, z));
        nc(add(G, Box(0.38, 0.06, 5.4), lamp, s * x, H + 1.33, z));
      }
    // yellow gantry rail with a hoist
    nc(add(G, Box(0.5, 0.9, D - 8), M(0xe9b11f, { roughness: 0.5 }), s * (W - 4), H - 1.2, zc));
  }
  for (const z of [z0 + 9, hz1 + 7])
    for (let x = -32; x <= 32; x += 12.8) {
      nc(add(G, Box(5.6, 0.2, 0.5), dk, x, H + 1.45, z));
      nc(add(G, Box(5.4, 0.06, 0.38), lamp, x, H + 1.33, z));
    }
  // the great doors: eight leaves with a band of windows, each on its own rail. They slide behind each other to both sides
  const lv = [];
  for (let i = 0; i < 8; i++) {
    const w = (2 * W) / 8,
      k = i < 4 ? i : 7 - i,
      x = -W + w * (i + 0.5),
      z = z0 + 0.3 + k * 0.5,
      q = new T.Group();
    add(q, Box(w + 0.3, H, 0.24), M(i & 1 ? 0xb9c1c6 : 0xc6cdd1, { roughness: 0.55, metalness: 0.2 }), x, H / 2, z);
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 3; j++) {
        nc(add(q, Box(3.2, 3.1, 0.06), daylight, x - 5.6 + k * 3.75, 8.2 + j * 5.2, z + 0.12));
        nc(add(q, Box(3.2, 3.1, 0.06), M(0x2e3c47, { roughness: 0.15, metalness: 0.5 }), x - 5.6 + k * 3.75, 8.2 + j * 5.2, z - 0.12));
      }
    for (let j = 0; j < 9; j++) nc(add(q, Box(w, 0.16, 0.12), dk, x, 1 + j * 3, z + 0.16));
    for (const s of [-1, 1]) nc(add(q, Box(0.35, H, 0.3), dk, x + (s * w) / 2, H / 2, z + 0.06));
    if (i == 1) add(q, Box(1.3, 2.3, 0.08), M(0x2f7d4f, { roughness: 0.5 }), x, 1.15, z + 0.18);
    clean(() => bake(q));
    q.userData.keep = 1;
    q.userData.to = (i < 4 ? -k : k) * w;
    G.add(q);
    lv.push(q);
    if (i < 4) add(G, Box(2 * W, 0.03, 0.08), dk, 0, 0.02, z);
  }
  const yard = shedYard(z0);
  G.add(yard);
  // offices on two floors at the back, with a stair and lit windows
  {
    const pan = M(0xd8dcdc, { roughness: 0.7 }),
      warm = shGlow(0xffdca6, 1.5);
    add(G, Box(44, 8.4, 7), pan, 32 - 4, 4.2, z1 - 3.6);
    add(G, Box(45, 0.3, 9.6), dk, 28, 4.3, z1 - 4.8);
    add(G, Box(45, 0.4, 7.6), dk, 28, 8.6, z1 - 3.8);
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 9; i++) {
        if (k == 0 && i == 4) continue;
        const x = 9 + i * 4.75;
        nc(add(G, Box(3.6, 1.9, 0.06), i % 4 == 2 ? M(0x31414c, { roughness: 0.15, metalness: 0.5 }) : warm, x, 1.95 + k * 4.5, z1 - 7.13));
        for (const a of [-1.8, -0.6, 0.6, 1.8]) nc(add(G, Box(0.08, 2, 0.1), dk, x + a, 1.95 + k * 4.5, z1 - 7.16));
        for (const a of [-1, 1]) nc(add(G, Box(3.7, 0.08, 0.1), dk, x, 1.95 + a * 0.97 + k * 4.5, z1 - 7.16));
      }
    for (const y of [5, 5.5]) rod(G, [5.6, y, z1 - 9.5], [50.4, y, z1 - 9.5], 0.03, M(0xe9b11f, { roughness: 0.5 }));
    for (let i = 0; i <= 24; i++) rod(G, [5.6 + i * 1.866, 4.4, z1 - 9.5], [5.6 + i * 1.866, 5.5, z1 - 9.5], 0.025, M(0xe9b11f, { roughness: 0.5 }));
    for (let i = 0; i < 18; i++) add(G, Box(0.32, 0.05, 1.1), dk, 5.2 - i * 0.3, 4.3 - i * 0.24, z1 - 8.9);
    add(G, Box(2.2, 2.4, 0.1), M(0x23405c, { roughness: 0.5 }), 28, 1.25, z1 - 7.16);
  }
  // the hangar's name on the back wall
  {
    const sg = tex(1024, 256, (x, w, h) => {
      x.fillStyle = '#23405c';
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#f2b632';
      x.fillRect(0, h - 14, w, 14);
      x.fillStyle = '#fff';
      x.textAlign = 'center';
      x.font = 'italic 900 118px "Trebuchet MS",Arial,sans-serif';
      x.fillText('Butter Landing', w / 2, 128);
      x.font = '700 48px Arial,sans-serif';
      x.fillStyle = '#ffe08a';
      x.fillText('H A N G A R   1', w / 2, 204);
    });
    flat(30, 7.5, -32, 14.5, z1 - 0.75, Math.PI, new T.MeshStandardMaterial({ map: sg, roughness: 0.6 }));
  }
  shedProps(G);
  clean(() => bake(G));
  // the two halves of the hatch slide apart above the side roofs
  const half = s => {
    const q = new T.Group(),
      L = hz1 - hz0,
      m = (hz0 + hz1) / 2;
    nc(add(q, Box(hx, 0.35, L), roof, (s * hx) / 2, H + 7.1, m));
    for (let i = 0; i <= 7; i++) nc(add(q, Box(hx, 0.7, 0.3), st, (s * hx) / 2, H + 6.6, lerp(hz0 + 0.3, hz1 - 0.3, i / 7)));
    nc(add(q, Box(0.4, 0.9, L), M(0xe9b11f, { roughness: 0.5 }), s * 0.22, H + 6.6, m));
    for (let i = 0; i < 6; i++)
      for (const x of [9, 20, 31]) {
        const z = hz0 + 7.5 + i * 14.4;
        nc(add(q, Cyl(0.5, 0.75, 0.55, 20), dk, s * x, H + 6.1, z));
        nc(add(q, Cyl(0.66, 0.66, 0.05, 20), lamp, s * x, H + 5.8, z));
      }
    clean(() => bake(q));
    G.add(q);
    return q;
  };
  const pL = half(-1),
    pR = half(1);
  // what the paint reflects: a grey room with bright strips above
  const eS = new T.Scene(),
    rm = new T.Mesh(new T.BoxGeometry(124, 34, 117).translate(0, 15, 0), new T.MeshBasicMaterial({ color: 0x6b7378, side: T.BackSide, fog: false })),
    fl = new T.Mesh(new T.PlaneGeometry(124, 117).rotateX(-Math.PI / 2).translate(0, -1.9, 0), new T.MeshBasicMaterial({ color: 0x5d6162, fog: false }));
  eS.add(rm, fl);
  for (const x of [-53, -44, -30, -18, -6, 6, 18, 30, 44, 53]) for (let i = 0; i < 5; i++) eS.add(new T.Mesh(new T.BoxGeometry(1.6, 0.4, 14).translate(x, 28, -44 + i * 22), shGlow(0xfff4e0, 9)));
  for (const s of [-1, 1]) eS.add(new T.Mesh(new T.BoxGeometry(0.4, 6, 108).translate(s * 61, 17, 0), shGlow(0xdcecf8, 2.6)));
  eS.add(new T.Mesh(new T.BoxGeometry(108, 14, 0.4).translate(0, 13, -57), shGlow(0xdcecf8, 1.6)));
  const env = pm.fromScene(eS, 0.015, 0.1, 200);
  eS.traverse(o => o.geometry && (o.geometry.dispose(), o.material.dispose()));
  G.visible = false;
  world.add(G);
  return { G, pL, pR, lv, yard, door: 0, O: null, env, P: null, hid: [], hatch: 0, want: 0, ph: 'rest', pt: 0, az: -0.62, el: 0.13, dist: 1, spin: 1, drag: null, shake: 0, puffAt: 0, bob: 0, bph: 0, bc: 0, look: 0 };
}
const shedS0 = () => ({
  x: 0, h: 0, d: 0, p: 0, yaw: 0, roll: 0, v: 0, vs: 0, tl: 0, ext: 0, next: 0, rev: 0, sp: 0, spin: 0, down: 1, crashed: 0, gr: 1, fl: 0, fx: 0.012, ab: 0,
  wl: 0, wr: 0, ts: 0, sx: 0, sy: 0, hA: 0, wsL: 0, wsR: 0, ev: 0, nv: 0, q: 0, fv: 0, rv: 0, sq: 0, on: 1, vy: 0, t: 0
});
// the lowest wheel of a menu aircraft: low() works on the global plane
const lowOf = (P, s, w) => {
  const was = plane;
  plane = P;
  const y = low(s, w);
  plane = was;
  return y;
};
function shedBuild() {
  const D = shed;
  if (D.P) freePlane(D.P);
  D.P = dryAir(clean(() => buildPlane(+cfg.type, +cfg.liv)));
  D.key = cfg.type + '_' + cfg.liv;
  D.G.add(D.P.root);
}
// a new aircraft: the doors slide open, the old one drives out on its own engines, and the new one falls in through the roof behind it
function shedDrop() {
  const D = shed;
  if (D.P && D.ph == 'rest') {
    shedBye();
    D.O = { P: D.P, s: D.s, v: 0, z: 0, t: 0 };
    D.P = null;
    D.ph = 'out';
    D.pt = 0;
    shedBuild(); // built now, while nothing moves yet, and kept out of sight until it falls
    D.P.root.visible = false;
    D.s = shedS0();
    D.s.h = 60;
    shot('bandpass', 170, 0.7, 0.5, 4.2, { to: 620 });
    shot('lowpass', 70, 0.8, 1.1, 1.3, { to: 120 });
  } else if (D.ph == 'out' && D.O) {
    // the player changed their mind before it fell
    shedBuild();
    D.P.root.visible = false;
  } else if (D.P && D.ph == 'drop') shedRepaint();
  else shedFall();
}
// the aircraft that left is out of sight: put it away
function shedBye() {
  const D = shed;
  if (D.O) freePlane(D.O.P);
  D.O = null;
}
function shedFall() {
  const D = shed;
  if (!D.P || D.key != cfg.type + '_' + cfg.liv) shedBuild();
  D.P.root.visible = true;
  const s = (D.s = shedS0()),
    S = D.P.S;
  D.ph = 'drop';
  D.pt = 0;
  Object.assign(s, { on: 0, ext: 1, next: 1, p: 0.05, roll: 0.012, h: 46, vy: -4, fx: 0, tl: S.ax > 1 && !S.conc ? (12 * Math.PI) / 180 : 0 });
  D.want = 1;
  shot('bandpass', 190, 0.7, 0.55, 1.5, { to: 520 });
}
// another livery on the same aircraft: the picture melts into the new one
function shedPaint() {
  const D = shed;
  if (!D.P || D.ph != 'rest') return D.P && D.ph == 'drop' ? shedRepaint() : 0;
  draw(1); // without the glass, or its blur would stay in the melting picture
  glassHold(1000);
  const c = $('melt'),
    k = Math.min(1, 1600 / rn.domElement.width);
  c.width = rn.domElement.width * k;
  c.height = rn.domElement.height * k;
  c.getContext('2d').drawImage(rn.domElement, 0, 0, c.width, c.height);
  c.style.transition = 'none';
  c.style.opacity = 1;
  void c.offsetWidth;
  shedRepaint();
  requestAnimationFrame(() => {
    c.style.transition = '';
    c.style.opacity = 0;
  });
  shot('highpass', 2600, 0.6, 0.22, 0.7, { to: 5200 });
}
const shedRepaint = () => {
  const s = shed.s;
  shedBuild();
  shed.s = s;
};
// springs and wheels, the same stiffness as in flight but with less damping, so the bounce can be seen
function shedMove(dt) {
  const D = shed,
    s = D.s,
    S = D.P && D.P.S;
  D.pt += dt;
  D.hatch += clamp(D.want - D.hatch, -dt * 0.62, dt * 1.7);
  D.shake = Math.max(0, D.shake - dt * 1.5);
  const O = D.O;
  D.door = clamp(D.door + (O && O.z < 150 ? dt * 0.85 : -dt * 0.5));
  if (O) {
    // brakes off, a little squat on the tail, and away through the doors
    const q = O.s,
      a = 9.5 * smooth(0.45, 1.5, O.t);
    O.t += dt;
    O.v = Math.min(42, O.v + a * dt);
    O.z += O.v * dt;
    q.t += dt;
    q.d = O.z;
    q.v = O.v;
    q.spin += (O.v * dt) / O.P.S.tr;
    q.p += (0.012 * clamp(a / 9) - q.p) * Math.min(1, dt * 2.2);
    q.ext += (-0.1 * Math.sin(O.t * 2.4) * Math.exp(-O.t * 0.5) - q.ext) * Math.min(1, dt * 4);
    q.tl -= q.tl * Math.min(1, dt * 4);
    legSit(O.P, q);
    if (O.z > 230) shedBye();
  }
  if (!S) return;
  s.t += dt;
  if (D.ph == 'out') {
    // the hatch opens early enough; the new one falls when the tail of the old one is clear
    const o = D.O;
    D.want = !o || o.z > 16 ? 1 : 0;
    if (!o || o.z > S.L * 0.42 + 14) shedFall();
    return;
  }
  if (!s.on) {
    s.vy -= 15 * dt;
    s.h += s.vy * dt;
    if (s.h + lowOf(D.P, s) <= 0) {
      s.on = 1;
      s.ev = -5.2;
      s.fv = -1.15;
      s.q = -0.1;
      s.rv = 0.02;
      s.sq = 0;
      s.sqv = 9;
      D.ph = 'rest';
      D.pt = 0;
      D.want = 0;
      D.shake = 1;
      shedDust();
      onEvent({ id: 'touch', r: 5 });
      shot('lowpass', 95, 0.9, 2.6, 0.9, { to: 34 });
      setTimeout(() => shed && shedOn && onEvent({ id: 'thump', k: 0.8 }), 330);
    }
    return;
  }
  const n = Math.max(1, Math.ceil(dt * 240)),
    h = dt / n,
    pc = (S.ext * 0.6) / -S.nzG;
  bobOff(s);
  for (let i = 0; i < n; i++) {
    s.ev += (-s.ext * 58 - s.ev * 3.1) * h;
    s.ext += s.ev * h;
    if (s.ext < -0.45) {
      s.ext = -0.45;
      s.ev *= -0.25;
    }
    s.ext = Math.min(1, s.ext);
    // the nose comes down after the main wheels and nods on its own strut
    s.q += (-(s.p + 0.0) * 34 - s.q * (s.p < pc ? 3.4 : 1.2)) * h;
    s.p += s.q * h;
    s.rv += (-s.roll * 40 - s.rv * 3) * h;
    s.roll += s.rv * h;
    s.fv += (-(s.fx - 0.006) * 105 - s.fv * 2.1) * h;
    s.fx = clamp(s.fx + s.fv * h, -0.075, 0.075);
    s.sqv = (s.sqv || 0) + (-s.sq * 900 - (s.sqv || 0) * 16) * h;
    s.sq += s.sqv * h;
    if (s.tl) s.tl -= Math.sign(s.tl) * Math.min(Math.abs(s.tl), h * 1.5);
  }
  bobAdd(D, dt);
  if (s.bk) return legSit(D.P, s);
  s.next = clamp(Math.sin(s.p) / pc, -0.5, 1);
  s.h = -Math.min(lowOf(D.P, s, 'm'), s.p < 0.03 ? lowOf(D.P, s, 'n') : 1e9) - Math.max(0, s.sq) * S.tr * 0.55;
}
function shedDust() {
  const S = shed.P.S;
  simT = demo.t;
  partG = 0;
  for (let i = 0; i < 190; i++) {
    const a = Math.random() * 6.283,
      v = 7 + Math.random() * 15,
      sd = i % 3 - 1;
    puff(i % 5 ? 'mist' : 'dust', sd * S.track + Math.cos(a) * 1.2, 0.3, (sd ? 0 : S.nzG) + Math.sin(a) * 1.4, Math.cos(a) * v, 0.4 + Math.random() * 1.6, Math.sin(a) * v, 1.3 + Math.random() * 1.4, 1.2 + Math.random() * 1.5);
  }
  for (let i = 0; i < 46; i++) for (const sd of [-1, 1]) puff('tyre', sd * S.track + R1(0.8), 0.3, R1(1.6), R1(4), 0.6 + Math.random() * 1.6, R1(4), 0.9, 1.4);
}
// show or hide the hangar. Everything else in the world is hidden meanwhile
function shedShow() {
  if (!shed) shed = buildShed();
  const D = shed;
  if (shedOn) return;
  shedOn = 1;
  D.hid = world.children.filter(o => o !== LF && o !== D.G && o.visible);
  D.hid.forEach(o => (o.visible = false));
  D.G.visible = true;
  D.env0 = sc.environment;
  D.hr = curHr;
  setTime(13);
  sc.environment = D.env.texture;
  sunDir.set(-0.5, 0.86, -0.42).normalize();
  sun.color.setRGB(1, 0.975, 0.93);
  sun.intensity = 2.5;
  hemi.intensity = 0.34;
  hemi.color.set(0xeaf2f7);
  hemi.groundColor.set(0x6a6c69);
  finalM.uniforms.expo.value = 0.98;
  U.uSunTint.value.setRGB(0, 0, 0);
  sc.fog.color.set(0xb9c4cc);
  world.position.z = 0;
  puffs = [];
  focus.d = undefined;
  D.hatch = D.want = 0;
}
function shedHide() {
  if (!shedOn) return;
  shedOn = 0;
  const D = shed;
  D.G.visible = false;
  D.hid.forEach(o => (o.visible = true));
  D.hid = [];
  shedBye();
  D.door = 0;
  if (D.P) {
    freePlane(D.P);
    D.P = null;
  }
  puffs = [];
  cam.clearViewOffset();
  envHr = -9; // bake the sky again: it was replaced by the hangar's own light
  setTime(D.hr);
  focus.d = undefined;
}
function shedStep(dt) {
  const D = shed,
    Z = D.P ? D.P.S : SPEC[2];
  shedMove(dt);
  const s = D.s || shedS0();
  D.pL.position.x = -HGR.hx * smooth(0, 1, D.hatch);
  D.pR.position.x = HGR.hx * smooth(0, 1, D.hatch);
  const dr = smooth(0, 1, D.door);
  for (const q of D.lv) q.position.x = q.userData.to * dr;
  D.yard.visible = dr > 0.001;
  if (D.O) posePlane(D.O.P, D.O.s);
  if (D.P) {
    posePlane(D.P, s);
    if (s.sq > 0.004) {
      // tyres flatten for a moment
      const k = clamp(s.sq, 0, 0.45);
      for (const w of D.P.wheels) if (w.userData.t) w.userData.t.scale.set(1 + k * 0.7, 1 - k * 0.55, 1 + k * 0.25);
    }
  }
  // camera: slow turn, or where the player dragged it
  const w = box.clientWidth,
    h = box.clientHeight,
    tall = w < h,
    pn = $('hang').getBoundingClientRect(),
    ox = tall || !pn.width ? 0 : pn.width + 14,
    oy = pn.height && (tall || (D.bob && h <= 560)) ? h - $('bob').getBoundingClientRect().top + 8 : 0, // on phones the panel lies under the aircraft
    vw = w - ox,
    vh = h - oy;
  // Headbob: come close to the nose gear, seen from the side, and stay there. The player can still look around
  const bob = D.bob && D.ph == 'rest' && D.P;
  D.bc = lerp(D.bc, bob ? 1 : 0, 1 - Math.exp(-dt * 2.4));
  if (D.drag) D.look = 0;
  if (!D.drag && D.spin && !D.bob) D.az += dt * 0.045 * D.spin;
  if (D.O && D.ph == 'out' && !D.drag) {
    // step aside for the wings, and look after the aircraft that leaves
    const q = Math.sin(D.az) < 0 ? -2.3 : 2.3;
    D.av = lerp(D.av || 0, clamp(wrapA(q - D.az) * 1.5, -0.85, 0.85), 1 - Math.exp(-dt * 2.6));
  } else if (bob && D.look) {
    const q = Math.sin(D.az) < 0 ? -1.15 : 1.15;
    D.av = lerp(D.av || 0, clamp(wrapA(q - D.az) * 1.5, -0.85, 0.85), 1 - Math.exp(-dt * 2.6));
    D.el = lerp(D.el, 0.05, 1 - Math.exp(-dt * 1.6));
  } else D.av = lerp(D.av || 0, 0, 1 - Math.exp(-dt * 2.6));
  if (!D.drag) D.az += D.av * dt;
  cam.fov = 38;
  cam.aspect = w / h;
  const half = Math.tan((cam.fov * Math.PI) / 360),
    span = Z.wing[Z.wing.length - 1][0] * 2,
    need = Math.max((Math.abs(Math.cos(D.az)) * span + Math.abs(Math.sin(D.az)) * Z.L) * 0.5 / (half * (vw / h)), (Z.L * 0.2) / (half * (vh / h))),
    nh = Z.yc + Z.hh, // height of the top of the fuselage
    nf = Z.nzG - Z.nz, // from the nose gear to the tip of the nose
    R1w = lerp(clamp(need * 1.08 * D.dist, Z.L * 0.42, 92), clamp(Math.max((nh * 0.78) / (half * (vh / h)), Math.max(nh * 0.95, nf * 0.6 + 2.2) / (half * (vw / h))) * D.dist, 7, 60), D.bc),
    kf = D.fr ? 1 - Math.exp(-dt * 2.6) : 1, // a bigger or smaller aircraft: the camera glides, it never jumps
    R = (D.fr = lerp(D.fr || R1w, R1w, D.drag ? 1 : kf)),
    a = D.az,
    e = D.el,
    tw = D.ph == 'out' && D.O ? new V3(0, D.O.P.S.yc, D.O.P.S.nz + D.O.P.S.L * 0.49 - Math.min(26, D.O.z * 0.5)) : new V3(0, Z.yc * 0.95 + clamp(s.h, 0, 30) * 0.5, Z.nz + Z.L * 0.49),
    tb = tw.lerp(new V3(0, nh * 0.47, Z.nzG - nf * 0.4), D.ph == 'out' ? 0 : D.bc),
    t = (D.tg = (D.tg || tb.clone()).lerp(tb, D.fr && dt ? 1 - Math.exp(-dt * 3.4) : 1)).clone(),
    c = cam.position.set(Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R + 1, -Math.cos(a) * Math.cos(e) * R).add(t);
  D.dy = lerp(D.dy || 0, D.ph == 'out' ? 0 : clamp(s.h, 0, 30) * 0.42, 1 - Math.exp(-dt * 4));
  c.y = Math.max(1.3, c.y - D.dy);
  // stay inside the walls: come closer along the line of sight and widen the view instead
  const m = 2.2,
    d0 = c.distanceTo(t),
    f = Math.min(
      1,
      (HGR.W - m) / Math.max(1e-3, Math.abs(c.x)),
      c.z < t.z ? (HGR.z0 + m - t.z) / Math.min(-1e-3, c.z - t.z) : (HGR.z1 - 10 - t.z) / Math.max(1e-3, c.z - t.z),
      c.y > t.y ? (HGR.H - 1 - t.y) / Math.max(1e-3, c.y - t.y) : 1
    );
  if (f < 1) {
    c.lerpVectors(t, c, f);
    cam.fov = Math.min(74, (Math.atan(half / f) * 360) / Math.PI);
  }
  if (D.shake && !calm()) {
    const q = D.shake * D.shake * 0.3 * (cfg.shake / 100) * 2;
    c.x += R1(q);
    c.y += R1(q);
    t.y += R1(q * 0.6);
  }
  cam.up.set(0, 1, 0);
  cam.lookAt(t);
  cam.near = 0.6;
  cam.setViewOffset(w, h, -ox / 2, oy / 2, w, h);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  sun.intensity = 2.5 + 0.9 * D.hatch;
  hemi.intensity = 0.34 + 0.2 * dr;
  focus(0, Z.yc + clamp(s.h, 0, 40) * 0.5, 0, 0, Z.L * 1.12);
  spot.intensity = 0;
}
