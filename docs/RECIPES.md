# Recipes

## Add an airliner livery

1. Add an entry with `LIV.push({...})` in `aircraft/12-liveries-more.js`: `n` menu name, `t` title on the fuselage, `base` `belly` `eng` `ring` `tip` `tc` `fin` colours, `font`, `ls` letter spacing, `reg` registration.
2. Add `art.<n>` for the fuselage and `finArt.<n>` for the fin. They draw in unit space: `x` 0 nose to 1 tail, `y` 0 top to 1 bottom. Both get the side as last argument (1 = right, where the picture is mirrored), for letters and shapes that must not be mirrored. `onBody()` and `wrap()` place shapes in half body heights from the front door.
3. **Add it at the end of the list.** The saved setting is an index, so inserting in the middle changes everyone's choice. Indexes 15 to 19 are Concorde only (`sst: 1`), 20 to 23 are the F-14's squadrons (`navy: 1`), 24 to 33 are the real airlines (`realLiv`, added to the list at the end of `tomcat/25-paint.js`), so a new livery goes at the end of `realLiv` and gets 34.
4. Invented airlines are free to add. Ask the owner before adding a real one. The optional keys (`clean`, `tt`, `word`, `cone` and so on) are explained above `realLiv`.

Concorde liveries need `sst: 1`; their paint is drawn in `concTex()` in `concorde/20-model.js`.

## Add an aircraft

1. A new object in `SPEC` (`aircraft/10-specs.js`) with the same keys as the others, and handling in `HV`. The index in `SPEC` is `cfg.type`. Concorde is index 3 (added by `SPEC.push(CS)`), 4 is the F-14, 5 the A380, 6 the 747. Code tests `cfg.type == '3'` and `plane.type`, so add new ones at the end.
2. `buildPlane()` builds from the numbers. A very different shape needs its own builder, as `buildConc()` is.
   - Nose: an entry in `NOSE` (`aircraft/16-nose.js`), measured from a side and front drawing: outline above and below the tip, width, window corners, where the mesh must be dense. Without one the old round nose with painted windows is used.
   - A body that is not an ellipse, with two decks or four engines: see `aircraft/09-jumbos.js`. `sec` gives the shape at every metre from a table, `up` the upper windows and doors, `eng2` the outer engines, `bg` the body legs, `tilt` the truck angle, `eye` the pilots' eyes.
   - Engines: an entry in `ENG` (`aircraft/18-engines.js`): number of blades, their width and sweep, one long duct or a bare hot end.
3. The menu entry in `ui/80-interface.js`, a card in `src/index.html` with a picture in `src/assets/menu`, a cockpit in `jetDeck()`, a cabin in `CAB_L`, and a parked version in `parkKinds`.
4. Add it to `tests/smoke.mjs`.

## Change a cockpit

- Panels are drawn in **millimetres** with `Pnl(parent, W, H, position, rotation, colour)` from `cockpit/60-kit.js`. It paints colour, back-light and bump canvases together, and places solid parts on top.
- Tools on a panel: `t` text, `sec` framed section, `key`, `kor` lit push button, `knob`, `tog` toggle, `guard`, `scr` display with bezel, `line`, `screw`. Finish with `done()`.
- Live displays are in `cockpit/61-displays.js`: `dPFD`, `dND`, `dEW` (engines), `dSD` (systems). `b7` selects the Boeing drawing style.
- Both jets come from `jetDeck(b7, name)`. Concorde is `concDeck()`.
- Clickable controls: hit boxes in `userData.hit` with a `tip`. Keep the boxes thin and apart; overlapping boxes once made a click land on the wrong switch.
- Windows: two wide windscreens with **one slim post in the middle**; the next post is out at the corner. The rails `lo` and `hi` place them, `dkWin` cuts them. No post may look wider than about 6 cm. The owner asked for this; do not add posts in front of a pilot.
- `cockpit/65-deck-trim.js` has what surrounds the panels: `dkLining` (moulded walls and ceiling), `pilotSeat`, `dkFittings`, `dkBack` (rear wall and door) and `dkLight` (less light near the floor, under panels and at the back). Call `dkLight` after `bake`.
- Keep the windows at real size. Compare with photos of the real flight decks. The owner's Mac has two, `a320-cockpit.jpg` and `a350-cockpit.jpg`, in `docs/reference/` (not in the repository).

## Add an airport

1. A site in `SITES` (`world/40-sites-and-coasts.js`): code, name, runway length, world position `x z`, turn `ro`, height `y`, runway numbers.
2. A height function in `siteH`, a builder in `buildMap`, options in `apOpt`. Copy the island (`world/41-...`) as the model.
3. The runway sits at local `z=-1500` toward `-z` at `y=0`. Keep `maxH()` clear so nothing stands in the approach.
   - Buildings come from `world/27-airport-kit.js`: `atcTower`, `hangar`, `fireHouse`, `cargoShed`, `fuelFarm`, `deckPark`, `radarMast`, `windSock`, `taxiSign`. Gates come from `world/28-gate.js`: `gtBlock(..., look)` for a terminal with stands (looks 0-3), `standCopy()` for single stands. Give each airport its own look.
4. A menu card in `src/index.html` with a real picture of the place taken in the game, saved in `src/assets/maps/`.
5. Add it at the end of `SITES`: `g.fr` depends on the order. Then extend `tests/trips.mjs`.

## Keep a version of the game

Before a big release: add a line to `src/versions/list.json` (id, commit that is online now, date, name, text), raise `VER` in `ui/78-versions.js` and write in `VERN` what the new version brought (its old words go into the new line of the list), raise `version` in `package.json`, run `npm run versions`, build, then `npm run test:versions`.

## Add a setting

Default in `cfg` (`sim/51-state.js`), a control with `data-k="name"` (see how others are listed in `ui/80-interface.js`), and an action in `applyCfg()` if it must take effect at once.

## Add a weather

1. A line in `WX` (`sim/59-weather.js`): name, default preset `l`, side `d`, the looks and the five wind presets `w`.
2. An icon with the same key in `WI` (`ui/88-wheel.js`). The wheel makes its own slice.
3. Anything new to draw goes in `world/44-weather-view.js`, worked out from the state and the time, so replay shows it. Extend `tests/weather.mjs`.

## Add a page to the Tab wheel

A list in `WHP`, a title in `WHT`, and a slice on the `root` page (`ui/88-wheel.js`). The flight stands still while the wheel is open.

## Add a key

One line in `ACT` (`ui/81-key-bindings.js`). It then appears in Settings and can be rebound. Handle its id where the others are handled.

## Voice clips

`src/assets/voices/<voice>/<clip>.mp3` or `.flac`. An underscore in a file name is a space in the code: `pull_up.mp3` is `say('pull up')`. The voices `captain`, `officer` and `british` need the same 18 clips. They were made with the open Piper voices `en_US-norman-medium`, `en_US-john-medium` and `en_GB-cori-high`.

`airbus` ("Airbus GPWS") holds sounds from FlightGear's A320 under the GPL 2: read `src/assets/voices/airbus/SOURCE.md` before you change or add one, and keep the credits. A clip it lacks is said by the captain.

Height calls are in `CALLS` and `CALLN` (`sim/51-state.js`). The ones in `EXTRA` (400, 300, hundred above, minimum) are said only by a voice that has the clip; the others stay quiet. `npm run test:voice` checks all of this.
