# Flight model

`step(dt)` in `sim/53-step.js` is the entry point. It calls `airFree()` (free flight in the air), `takeoffStep()` (take-off run) and `concDyn()` (Concorde) when they apply.

## Jets

Per-aircraft handling is `HV` in `world/33-parked-jets.js`: `v` approach speed (m/s), `w` how fast the nose answers (lower is heavier), `vs` how fast sink rate follows, `tau` engine lag, `br` braking.

- The stick sets a target pitch. Pitch is a damped rotation with rate `g.q`, so the nose has weight. That slow answer was asked for.
- In the landing sim, sink rate comes from pitch above trim, speed error, spoilers and ground effect below 30 ft. Autothrust holds approach speed and goes idle in the flare.
- On the ground the aircraft pivots on the main wheels, the nose falls faster as lift dies, and bogies tilt (`cfg.tilt`, `g.tl`).
- Flap steps `g.fs` 0 to 4, moving position `g.fl` 0 to 1. Spoiler modes `g.sm`: 0 off, 1 land (armed), 2 half, 3 full. **Reverse thrust works only with spoilers in Land.**
- Gear selector `g.gs`, real position `g.gr` 0 to 1.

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

## Tuning safely

Change one number, run `npm test`, and compare the ft/min figures: A320 202, A330 184, 777 176, Concorde 206. They repeat closely between runs, so a jump means the feel changed.
