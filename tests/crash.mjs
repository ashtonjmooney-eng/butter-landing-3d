// Fly into the sea, a hill and the ground: each must end in a settled wreck that a replay can show.
import { open, check } from './lib/harness.mjs';
await open(async T => {
  await T.start('free', 2);
  for (const [name, fr, at, m] of [
    ['sea', 0, { x: 9000, d: -1000, h: 300, yaw: 1 }, 0.8],
    ['hill', 4, { x: -2600, d: 1500, h: 500, yaw: 0 }, 0.45],
    ['runway', 0, { x: 0, d: 1700, h: 200, yaw: 0 }, 0.95]
  ]) {
    const r = await T.ev(([fr, at, m]) => {
      setView('Chase'); reset(); setFr(fr);
      Object.assign(g, { phase: 'air', down: 0, v: 120, fs: 0, fl: 0, gs: 0, gr: 0, lift: -99, tm: 1, th: 0.4, vs: 0, last: 1e9 }, at);
      my = m; mx = 0.5; camS.vk = null;
      for (let i = 0; i < 60 * 80 && !g.done; i++) step(1 / 60);
      const ok = g.phase == 'crash' && crash.B.every(b => isFinite(b.pos.x + b.pos.y + b.pos.z));
      if (!g.done || !ok) return { ok: false, phase: g.phase, done: g.done };
      startReplay(); tick(0.03, performance.now()); const rep = mode; stopReplay();
      return { ok: rep == 'replay', pieces: crash.B.length, notes: g.notes };
    }, [fr, at, m]);
    check(r.ok, `${name}: ${JSON.stringify(r)}`);
  }
});
