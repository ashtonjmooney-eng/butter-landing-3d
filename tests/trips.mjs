// Slow (several minutes without a GPU): a robot pilot flies eight whole free flights, from brake release to a stop at the other airport.
import { open, check, TRIP_BOT } from './lib/harness.mjs';
await open(async T => {
  await T.ev(TRIP_BOT);
  await T.start('free', 2);
  const legs = [['city', 'bay'], ['bay', 'island'], ['island', 'valley'], ['valley', 'city'], ['city', 'lax'], ['lax', 'bay'], ['lax', 'city', 5], ['bay', 'lax', 6]];
  const only = process.argv[2]; // node tests/trips.mjs 0  flies only the first leg
  for (const [i, [a, b, t = i % 3]] of legs.entries()) {
    if (only && +only != i) continue;
    const r = JSON.parse(
      await T.ev(([a, b, t]) => { trip = { from: a, to: b }; trail = []; cfg.type = String(t); applyCfg('type'); loadPlane(); reset(); return bot(); }, [a, b, t])
    );
    check(r.done && r.at == b && r.r <= 2, `${a} to ${b}: ${r.fpm} fpm, rating ${r.r}, at ${r.at}, ${r.t} s ${r.notes.join(', ')}`);
  }
});
