# Flight model

`step(dt)` in `sim/53-step.js` is the entry point. It calls `airFree()` (free flight in the air), `takeoffStep()` (take-off run) and `concDyn()` (Concorde) when they apply.

## Jets

Per-aircraft handling is `HV` in `world/33-parked-jets.js`: `v` approach speed (m/s), `w` how fast the nose answers (lower is heavier), `vs` how fast sink rate follows, `tau` engine lag, `br` braking.

- The stick sets a target pitch. Pitch is a damped rotation with rate `g.q`, so the nose has weight. That slow answer was asked for.
- In the landing sim, sink rate comes from pitch above trim, speed error, spoilers and ground effect below 30 ft. Autothrust holds approach speed and goes idle in the flare.
- On the ground the aircraft pivots on the main wheels, the nose falls faster as lift dies, and bogies tilt (`cfg.tilt`, `g.tl`). After touchdown nothing folds or drops by itself: the trucks keep their tilt while the nose is held up and flatten only with the pitch, and the nose rises again only if the player eases the stick and pulls again (`g.el0`).
- Soft landings: `g.sf` is 1 below 140 ft/min and 0 above 420. It makes the strut spring slack and well damped, brings the weight on over about two seconds, lowers the shake and the thump, and raises the spoilers gently. It only changes what happens after the wheels touch, never the ft/min. Settings > Landing > Gear suspension (`cfg.susp`): `soft` is this, `real` keeps `g.sf` at 0, so every touchdown has the firm struts, shake and thump of version 3.3. The tyre smoke is the same in both.
- The A380 and the 747 have four main legs: wing legs at `S.track`, `S.wz` and body legs in `S.bg`. `legsAt(S)` lists them for smoke, spray and marks; `trucks()` and `low()` in `sim/51-state.js` find the lowest wheel. `hangTilt(S)` is the truck angle in the air (`S.tilt`, real degrees when the slider stands at 14). `S.tkG`: how much of a steep angle is left when the struts carry the weight, so that the 747's trucks level out gently as it settles.
- Flap steps `g.fs` 0 to 4, moving position `g.fl` 0 to 1. Spoiler modes `g.sm`: 0 off, 1 land (armed), 2 half, 3 full. **Reverse thrust works only with spoilers in Land.**
- Gear selector `g.gs`, real position `g.gr` 0 to 1.

## Wind and weather (`sim/59-weather.js`)

`WX` lists the weathers: looks (rain, snow, fog, lightning...), rough air, and five `[knots, extra gust knots]` crosswind presets each. `cfg.wx`, `cfg.wsp`, `cfg.wgu` and `cfg.wdr` are what the player chose (`wdr`: where the wind comes **from**, 0 ahead, 90 right). `cfg.wlv` is the preset, or -1 when set by hand.

- `g.v` is **airspeed** in the air and **ground speed** on the wheels. `wxTouch()` and `wxLift()` convert.
- `wxWind()` works out the wind at the aircraft: it grows with height (power 0.15), gusts, shakes in rough air and swirls round a tornado. `g.wX` blows to the right, `g.wH` is a headwind.
- `wxLat()` is the sideways physics. A change of wind is first felt as slip `g.sl`; the fin swings the nose into the wind (crab `g.cb`), and only then does the aircraft drift.
- **Nothing straightens the nose for the player. The owner asked for that.** `wxFeet()` turns the rudder keys (`,` and `.`), the arrows, the mouse and the touch buttons into `g.rd`. In the air the rudder takes out up to `RUD` (13 degrees) of crab. Above 0.2 rad left at touchdown the landing is rated "Landed sideways".
- Wing flex (`g.fx`) is only a picture: nothing in the physics reads it. Settings > Wings flex in flight (`cfg.flex`, on by default) turns it off in `posePlane()`. A damaged wing still sags in a crash.
- Settings > Assists (`cfg.asl`, off by default) lets the game press the rudder: `asAir()` fades it in below 26 ft, `asBank()` levels the wings, and on the roll it steers straight. It uses the same `g.rd` and physics, up to twice a foot's rudder, and the player's own input goes first.
- `wxRollout()` is the landing roll: the tyres push the aircraft where the nose points, as hard as the grip allows, so a crooked nose runs it off the centreline until the pilot steers. The take-off run still uses `wxGround()`.
- Slip lifts the windward wing. With "Pitch only" controls the autopilot lowers a wing into the wind; with full controls the player does it.
- On the runway the wind keeps pushing the nose upwind, and rain or snow lowers braking and grip (`wxGrip()`).
- **No wind in Clear weather must land exactly as before:** 202, 184, 176 and 206 ft/min in the smoke test.

## Landing rating

Sink rate at touchdown against `LIM = [100, 220, 420, 650, 1000, 1300]` ft/min gives `g.r`, an index into `RAT`: Butter, Great, Good, Firm, Hard, Severe, Crashed. `downgrade()` lowers it for a tail strike, burst tyre, overrun and so on.

Damage: hard landings vent the gear struts, shred tyres down to the rim, and throw sparks. Tail strikes scrape, dent, spark and can burn. Beyond the limit, `startCrash()` splits the aircraft into rigid bodies (`PARTS`, joined as `PARENT` with strength `STR`) that sag before they break.

## Concorde (`concorde/21-flight.js`)

Sizes come from the production aircraft. The aerodynamics are a tuned approximation, not certified data.

| Piece | Names |
|---|---|
| Standard atmosphere, airspeed conversion | `atm(h)`, `casOf(M, p)` |
| Drag, induced drag, lift with vortex lift | `cCD0`, `cK`, `cLs`, `cCL` |
| Dry and reheat thrust | `CC`, `cThr(M, p)` |
| Four separate engines | `concEng`: `e1-4` spool, `a1-4` reheat, `o1-4` running, `q1-4` reheat selected, `T1-4` thrust |
| Autothrottle target and autopilot | `cTarget`, `g.pa`, `apSet` |
| Fuel | `g.fq` kg left, `g.ff` flow, `g.hA` heat |
| Start points | `concInit`: `cfg.cst` = `rwy`, `m1`, `m2` |
| Time ×1, 2, 4, 8 | `tx`, `txSet`; drops to ×1 when low |

`g.fs` is the nose for Concorde: up, visor, 5°, 12.5°. The spoiler control is the air brake.

Results from `npm run test:concorde`, 40 t of fuel, autopilot climb:

| | Measured |
|---|---|
| Lift-off | 193 kt after about 1.1 km |
| 8 min | Mach 1.28 at 29,200 ft |
| 12 min | Mach 1.73 at 43,900 ft |
| 20 min | Mach 2.02 at 56,000 ft, 475 kt indicated |
| Sonic boom | once |

Test landings: 146 to 293 ft/min with no tail strike. The tail clears the ground by little, so changes to `CS.ta` (.236), `CS.trim` (.155) or `CS.ge` (13) need the landing test again.

## The carrier (`carrier/73-carrier-flight.js`)

`cvOn` is true in the mode `carrier` (`cfg.mode`), map `sea`. The landing frame is the one every airport uses: `g.d` runs along the **angled deck**, `y=0` is the deck, the sea is 20 m lower. The ship stands still in this frame and the sea slides past her, so `g.v` is the speed **over the deck**; the speed through the air is `g.v + g.wH`, about 25 knots more.

| Piece | Names |
|---|---|
| Ship: size, angle, wires, catapults, speed | `CV`; ship frame to landing frame `cvL`, back `cvH` |
| Slow heave, pitch and roll of the deck | `cvMove(t)`, height of a deck point `cvY(x, d, t)` |
| Catapult: 1 rolls up, 2 launch bar and deflector, 3 ready and waits for Launch, 4 salute at full power, 5 stroke, 6 away | `g.ct` which one, `g.cp` step, `g.cs` metres run, `g.jb` deflector, `g.lb` launch bar |
| Wire: number, metres pulled out, wave in the rope | `g.wi`, `g.wp`, `g.wq`, `g.wh`; force `g.wf` is set for the energy of the jet, so every trap is about 90 m long |
| Hook: switch, angle, bounce | `g.hs`, `g.hk`, `g.hb` |
| Light: how far off the slope, wave-off | `g.mb`, `g.wo` |
| Air behind the ship (a little lift, then a sink) | "the ship leaves a hole in the air" |
| Wings, air brake, afterburners, angle of attack | `g.sw`, `g.sb`, `g.ab1/2`, `g.al` |
| Grade of a pass | `g.grade`, `g.notes` |

With wheels or full flaps down the stick sets the attitude, and centred it holds the 3.5 degree slope. Clean, it sets roll rate and g, and the jet can loop and roll.

Measured by `npm run test:carrier`: 151 knots through the air after a 2.8 s stroke at 2.6 g; 137 knots at the wire, stopped in 3.0 s and 89 m. Nobody gets help: hands off the stick ends on wire 4, following the light gives wire 2 or 3.

## Tuning safely

Change one number, run `npm test`, and compare the ft/min figures: A320 202, A330 184, 777 176, A380 174, 747 154, Concorde 206. They repeat closely between runs, so a jump means the feel changed.
