# Butter Landing 3D

A 3D airliner landing and flight game. It ships as **one self-contained HTML file** that runs offline by double-click. Plain JavaScript and three.js r160, no framework, no bundler.

## Commands

```bash
npm run build          # src/ -> dist/butter_landing_3d_v2.html (Node only, no install needed)
npm run watch          # rebuild on save; then refresh the browser
npm install && npx playwright install chromium   # once, only for the tests
npm test               # build + smoke test: 6 aircraft land, 7 cameras, replay (about 1 min)
npm run test:concorde  # takeoff, climb to Mach 2, sonic boom, engines, cockpit clicks
npm run test:trips     # slow: a robot pilot flies 8 complete free flights
npm run test:weather   # the Tab wheel, every weather, crosswind landings, replay
npm run test:crash     # sea, hill and belly-landing crashes
npm run test:wings     # wing strikes: scrape, bend, torn off with an explosion, building
npm run test:menu      # clicks through the menu: Play, hangar drop, livery, mode, airport, Fly
npm run test:carrier   # the carrier and the F-14: 4 catapults, wires, mistakes, a circuit, replay
npm run test:voice     # the Airbus GPWS voice: every clip decodes, fallbacks, height calls on a landing
npm run test:headbob   # the Headbob switch in the hangar: 6 aircraft, tempo, intensity; hiding the UI
npm run test:video     # downloads a replay as a video: pause, end, leaving, picture and sound in the file
npm run versions       # pack the older versions named in src/versions/list.json (then build)
npm run test:versions  # every old version opens, flies and returns to the newest
npm run test:phone     # phone mode: little memory, one airport at a time, light mode after a crash
npm run test:touchdown # after touchdown no wheel folds and no tail drops by itself
npm run shots -- cockpit-a320 menu   # screenshots into tests/out/ (no names = every scene)
npm run app            # make the Mac app and put it in /Applications (first time, or after changing app/)
npm run test:app       # the installed Mac app: updates itself, waits during flights, survives bad source
npm run share          # share/Butter-Landing-3D.zip: the game in one file, to send to people
npm run map            # refresh docs/CODE_MAP.md after adding or renaming top-level code
```

## Read before you change something

| Working on | Read |
|---|---|
| Anything, first time | `docs/ARCHITECTURE.md` |
| Finding a function | `docs/CODE_MAP.md` (generated), then grep `src/js` |
| Flying, landing, wind, damage, Concorde numbers | `docs/FLIGHT_MODEL.md` |
| Aircraft, liveries, cockpits, airports, weather, settings: how to add one | `docs/RECIPES.md` |
| Tests, screenshots, writing a new check | `docs/TESTING.md` |
| What was asked for, what is unfinished | `docs/STATUS.md` |

`docs/reference/` holds the owner's reference photos and pictures of the game now (`now-*.jpg`). It exists **only on the owner's Mac**. It is in `.gitignore`: never commit it, because the repository is public.

## Rules that break the game when ignored

1. **All files in `src/js` share one script scope.** There is no import or export. The number in a file name is its load order, and it must be unique. A top-level `const` cannot be used at load time by a lower-numbered file. Functions called later can use anything.
2. **Never edit `dist/`.** Edit `src/`, then build. The Mac app watches `src/` and may build at the same time; that is harmless.
3. **Names are short and global** (`g` state, `cfg` settings, `T` three.js, `V3`, `M()` material, `U` uniforms). Grep for a name before you declare it at the top level; the build fails on a duplicate.
4. **Everything visible in flight must be a function of the state `g` and the time.** That is how replay rewinds. Do not keep hidden per-frame state in models or particles. A new `g` value that is seen or heard goes in `newG()` **and** `FIELDS`; if it jumps instead of sliding, add it to `STEPF` too (`src/js/sim/51-state.js`).
5. **No network.** No CDN, web fonts or remote files. Images and voices in `src/assets` are embedded by the build.
6. **Dispose what you rebuild** (geometries and canvas textures), or switching airports leaks memory.
7. **`bake()` merges meshes.** A part that must move, change or stay clickable needs `userData.keep = 1`, or its own group outside the merge.
8. **Shaders:** guard `pow()` and `normalize()` against negative or zero input. NaN shows as black blocks that bloom spreads.

## Units

Metres, metres per second, radians. `g.vs` is in **feet per minute**. The HUD shows knots and feet. Aircraft: `y=0` ground, `z=0` main gear axle, **nose toward -z**. Airport frame: runway threshold at `z=-1500`, runway toward `-z`, `g.d` is distance along `-z`, `g.x` is sideways.

## What the owner cares about

- Realism and detail: life-accurate cockpits with **normal-size windows**, real panel layouts, real aircraft proportions. They judge by looking, so take screenshots and look at them before saying a visual change is done.
- **Every** HUD part, button and panel uses the Liquid Glass style (`.lg`, `.lg.thick` for text-heavy panels). Keep the HUD tidy, and check phone sizes: 390x844 and 844x390.
- In a crosswind **nothing may straighten the aircraft automatically**, not in the flare and not after touchdown. The player does it with the rudder. The one exception, which the owner asked for, is Settings > Assists (`cfg.asl`). It stays **off by default**.
- Heavy, slow nose movement with real inertia. Do not make the aircraft twitchy. Landing feel is the core of the game.
- New airports, aircraft and modes must match the quality of the existing ones and use the same landing physics.
- Liveries: 15 invented airlines and, since January 2027, ten real ones that the owner asked for and chose to publish, knowing that the names and logos are trademarks (`realLiv` in `aircraft/12-liveries-more.js`). They are drawn by hand in code; do not embed an airline's own logo files or fonts. Ask the owner before adding more real airlines. Concorde's and the F-14's liveries stay invented.
- Plain, short explanations in simple words.

## Publishing: the repository and the site are public

- A push to `main` puts the game online: `.github/workflows/publish.yml` runs `npm run build` and publishes the result with GitHub Pages. If the build fails, the old version stays online.
- After you finish **and test** a change the owner asked for, commit it and push it to `main`. The owner has approved these pushes, so do not ask again.
- **Never push unfinished or failing work.** Do not force-push or change settings on GitHub without asking.
- Before each commit, check that nothing private goes in: emails, passwords, keys, personal folder paths, `docs/reference/`.
- Commit with the owner's GitHub noreply address, which is set in this repository's git config (`git config user.email`). Never use another email.
- After a push, check that the publish run succeeded.

## Before you say it is done

Build, run `npm test`, and also the test for the area you touched. For anything visible, run `npm run shots -- <scene>` and look at the picture. Say what you did not test. The tests here ran without a real graphics card, so they say nothing about frame rate.
