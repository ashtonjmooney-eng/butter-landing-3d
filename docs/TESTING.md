# Testing

Tests open the **built** file in headless Chromium through Playwright. Set-up, once:

```bash
npm install
npx playwright install chromium
```

`CHROMIUM_PATH=/path/to/chrome` uses another browser. On Linux the tests use a software renderer. On a Mac or Windows PC they use Chromium's default; if pages stay black, set `SOFT_GL=1`. These tests have only been run on Linux so far.

## How the harness works

`tests/lib/harness.mjs` switches off the game's animation loop, so a test moves time itself and gives the same result on a slow computer:

- `step(1/60)` moves the simulation and draws nothing. It is fast.
- `tick(dt, performance.now())` moves and draws one frame.

Because the game is one global script, page code can use its names directly:

```js
import { open, check } from './lib/harness.mjs';
await open(async T => {
  await T.start('sim', 2, 'city');                    // mode, aircraft 0-4, map
  const kt = await T.ev(() => { reset(); ready = true; for (let i = 0; i < 300; i++) step(1 / 60); return g.v * 1.944; });
  check(kt > 120, `speed ${kt.toFixed(0)} kt`);
  await T.shot('my-picture', "setView('Cockpit')");   // tests/out/my-picture.png
});
```

`open(fn, { loop: true })` keeps the real loop running. `{ w, h }` sets the size; use 390x844 and 844x390 for phones.

## Scripted pilots

- `tests/lib/land.js`: `landJet(sink)` and `landConc(flareFeet)` fly one approach.
- `tests/lib/bot.js`: `bot()` flies a whole free flight in the jets: take-off, climb, cruise, base, final, stop. It does not fly Concorde. In wind it holds a wing low and steers on the runway.
- `tests/lib/carrier.js`: `CB.cat(until)` launches from the catapult, `CB.fin(until, {hi, x})` flies the approach (or a wrong one), `CB.lap()` a whole circuit.

## Results on 26 December 2026, from this source

| Test | Result |
|---|---|
| smoke (2 January) | pass: A320 202, A330 184, 777 176, A380 174, 747 154, Concorde 206 ft/min; the size of the A380 and the 747; 7 cameras; replay |
| concorde | pass: lift-off 193 kt, Mach 2.02 at 56,098 ft, one boom, engine relight, 3 cockpit clicks |
| crash | pass: sea, hill, gear-up runway |
| phone | pass: phone mode, one airport in memory, two in free flight, light mode after a cut-off start. It runs in Chrome on a computer: a real iPhone still has to be tried by hand |
| touchdown | pass: trucks and tail stay still until the player lowers the nose |
| weather (29 December) | pass: the wheel, a landing in each of 8 weathers, crab 0 to 27 degrees, replay, Concorde in rain, free flight in rain |
| wings (29 December) | pass: scrape, bent and burning, torn off, on 6 aircraft (2 January); a building tears a wing off |
| menu (29 December) | pass: title film, the old aircraft drives out and the new one drops in, 7 aircraft (2 January), liveries, modes, setup, back |
| versions (2 January) | pass: 12 old versions start, fly and return. `node tests/versions.mjs 0/2` and `1/2` run half each |
| carrier (30 December) | pass: menu, 4 catapults, a wire, hook up, ramp strike, wheels up, sea, a whole circuit, replay, an airliner afterwards |
| trips | pass: all 8 flights arrive, 152 to 225 ft/min |

## The Mac app

`npm run test:app` tests the app in `/Applications`, so run `npm run app` first. It needs no Playwright. It works on a throwaway copy of the project with its own settings, shows no window (`--quiet`), and takes under a minute.

## Not tested

- Frame rate on a real graphics card.
- How the sound and voices actually sound.
- One complete Concorde trip including the descent from Mach 2 and the landing.
- Safari and Firefox.
- Rain, wind and thunder sounds, by ear.
