# Status

## What the owner asked for, in order (all delivered)

1. A review of the original game: menu, settings, gameplay.
2. Real pictures on map cards, gear camera centred under the fuselage, detailed cockpit, background aircraft as detailed as the player's, Liquid Glass for all HUD and buttons, heavier and slower nose, more realistic physics, tidier HUD.
3. Better grass, a male cockpit warning voice, key bindings in settings, visible hard-landing damage (gear leaks, tyres, sparks), tail-strike fire and soft-body damage, flap and spoiler controls, reverse only with spoilers in Land.
4. Cockpit camera at the left seat, a moving joystick, short, normal and long approaches, gear on G with folding doors.
5. Free flight with a large map, two more airports, chosen departure and destination, take-off, a GPS map in Liquid Glass.
6. Ten more airliner liveries, and Concorde: droop nose, four separate engines with reheat, heat haze, Mach 2.04 design speed, 55,000 to 60,000 ft, fuel and temperatures, cabin, sonic boom, tilting main gear, its own liveries and cockpit.
7. Rebuilt Airbus and Boeing cockpits: realistic, 4K panels, normal-size windows.
8. This project hand-off.
9. A Mac app in Applications that does not use the installed Chrome and updates itself when the source changes.
10. A public website on GitHub Pages that updates on every push to `main`.
11. A Liquid Glass wheel on Tab: eight kinds of weather with their own crosswind presets, wind speed, direction and gusts, time of day and camera. Realistic crosswind physics.
    The cockpits have two wide windscreens with one slim centre post, moulded linings, upholstered seats, a rear wall with a door, and light that fades towards the floor.
12. No automatic straightening in a crosswind, neither before nor after touchdown: the pilot does it with the rudder. Settings > Assists can do it for the player (off by default).
13. 3D water: a simulated sea with real moving waves whose length, height and speed follow the wind; foam on breaking crests, surf, rain rings, reflections, and boats that ride the waves. Settings > Water switches back to OG Water, the first look, which the owner wants kept as it was. Mirrors on wet runways; contact shadows.
14. More detailed maps: woods, rock and meadows on the hills, new trees, eight kinds of building walls with real depth and shop fronts, concrete slabs, tyre marks and joints at the airports.
15. Los Angeles (LAX), a fifth airport from a photo and the real layout: four runways, nine terminals, the Theme Building, the tower, the city around it, the beach, downtown and the hills. Some places (downtown, the hills) stand closer than in reality so they can be seen.
16. After touchdown the tilted wheel trucks no longer fold flat by themselves and the tail no longer drops back: both follow the nose as the player lowers it. Settings > Wings flex in flight turns the wing flex off (on by default).
17. The A320 nose rebuilt from real measurements, with windows that are part of the shape.
18. Wing strikes: a wing tip can scrape, bend and burn, or in severe cases tear off and explode.
19. A new menu: a title with a film of the game, a hangar where the chosen aircraft drops onto its wheels and shows its livery, then cards for Landing Simulator and Free Flight.
20. A passenger cabin in every aircraft (camera "Cabin"): the real seat rows (3-3, 2-4-2, 3-3-3) in the airline's colours, with seat screens and a moving map. Display options > Cabin seat puts you at the window, behind the wing.
21. Concorde's landing gear made bigger than the real one, as the owner asked: wheels about 25 %, legs about 35 % thicker (`tr`, `nr`, `fat` in `concorde/20-model.js`).
22. New gates at Harbour City, Maple Suburbs and Southern Bay (`world/28-gate.js`): a glass departure hall, passenger bridges, marked stands, ground vehicles and staff.
23. A crash shows the cabin inside the broken body (`aircraft/17-wreck-inside.js`), and the camera glides to the crash view, it never jumps.
24. In the hangar the old aircraft drives out through the door before the new one drops in.
25. Wet ground is much duller; only runways mirror (`core/01-shader-hooks.js`).
26. A small "Versions" button in the menu opens 13 versions of the game, 2.0 to 3.4, all inside the one file.
27. A faster game with fewer hitches: see "Speed" in `ARCHITECTURE.md`.
28. New airports: terminals, towers, hangars, fire stations, cargo sheds, fuel depots, radar and signs, each place with its own style, and the new gates at Santa Vela and LAX too (`world/27-airport-kit.js`, `world/28-gate.js`).
29. Maps: new clouds, farmland, concrete edges with worn soil, terraces with vines on Santa Vela, garden trees in Maple Suburbs, detailed industrial sheds at Harbour City.
30. New noses with real windows for the A330 and 777, new engines for the three jets (`aircraft/18-engines.js`), new wheels, legs and brakes for all four aircraft.
31. A cockpit voice "Airbus GPWS" in Settings > Sound, with callouts from FlightGear's A320 (GPL 2, see `src/assets/voices/airbus/SOURCE.md`) and four extra height calls.
32. Headbob: a switch in the hangar. The nose sinks into its gear on every beat and bounces out again, with sliders for tempo and intensity (`ui/77-headbob.js`). The torque links of every nose gear now fold as the leg moves, in flight too.
33. Hide UI: the key U, the eye button in the hangar or View options > Hide HUD leave only the picture, in the hangar, in flight and in a replay. U, Esc or the button at the top bring it back (`ui/76-hide-ui.js`).
34. Free mouse: the arrow button at the top left or the key L stops the mouse from steering, so it can go to the buttons. The stick stays where it was, the keys still fly, and on the ground the nose wheel goes back to the middle (`ui/75-free-mouse.js`).
35. A second round of speed work with the same picture: Liquid Glass drawn by the game, less than half the draw orders, no freezes at first sight, far less graphics memory. See "Speed" in `ARCHITECTURE.md`.
36. An aircraft carrier at sea and the F-14 Tomcat, which flies only there. (The owner wrote "F16 Tomcat"; the Tomcat is the F-14.) Four steam catapults with a launch bar that locks in, blast deflectors that rise behind the jet, four arresting wires that stretch and stop it, a tailhook, afterburners, swinging wings, a landing light, deck crew, a moving ship with a wake, four invented squadrons, its own cockpit, HUD, sounds and start screen (`carrier/`, `tomcat/`). See "The carrier" in `FLIGHT_MODEL.md`.
37. Calmer aircraft skins: about half the panel lines, the rest finer and fainter, and only a hint of rivets, on all five aircraft. Gaps around parts that move stay visible.
38. Download video, in the replay bar: films the replay with its sound from the slider to the end and saves an MP4 (WebM where the browser cannot make MP4). Camera, speed and pauses follow the player, and no button is in the picture (`ui/91-replay-video.js`). Spoken calls made by the computer's own voice are not in the film, recorded ones are.

39. Ten real airlines for the A320, A330 and 777: Air Canada, Emirates, Qantas, Etihad, Lufthansa, TAP Air Portugal, American, Korean Air, British Airways and Singapore Airlines. Drawn by hand from photos, with similar fonts and made-up registrations. The owner was told that names and logos are trademarks and chose to publish them. To take one out, give it a key such as `off: 1` and let `livOk()` skip it: removing it from the list would change the saved choice of everyone after it.
40. Paint with a satin gloss. The very shiny paint that came with the ten airlines was too much for the owner: now the clear coat mirrors the sky softly, like a real airliner. `COAT` in `aircraft/13-paint-and-parts.js` sets how sharp the mirror image is, for every aircraft.
41. Soft landings feel soft: the softer the touchdown, the more slowly the struts give way, without a dip or a rebound, with less shake, a quiet long squeal instead of a thump, and thick tyre smoke that hangs over the runway. Hard landings are as before. See `g.sf` in `FLIGHT_MODEL.md`.
42. The Airbus A380-800 and the Boeing 747-400 (`aircraft/09-jumbos.js`), types 5 and 6: real size within half a percent (the smoke test measures them), two decks of windows, four engines, four main legs with the real truck angles, four thrust levers, their own cabins, gear order, voice and flap names. All 25 airliner liveries fit them. The owner wrote that the A380's wheels tilt backwards; photos and pilots' reports show that its front wheels hang low, about 14 degrees on the wing legs and 7 on the body legs, so it is built that way. The 747's outer trucks hang at about 52 degrees with the rear wheels low, the inner ones at about 8.
43. The game runs on an iPhone: it used about 2.7 GB at the title, too much for a phone. Phone mode needs 1.0 to 1.5 GB, measured in Safari's engine on a Mac, not on a phone (see "Phones" in `docs/ARCHITECTURE.md`). The automatic sharpness, which had stopped working in version 3.0, works again on every device.
44. Settings > Landing > Gear suspension: Smooth (the gentle one of 41, the default) or Realistic (the firmer one from before).

## About this source

The game grew as one HTML file with very dense code. For the hand-off it was formatted and cut into 53 scripts and 10 stylesheets. Put through the same minifier, the rebuilt game script is byte-identical to the last delivered version, so nothing about the gameplay changed. The code is still written as one big script: files are cut by topic, not turned into modules.

## Known limits

- Many cockpit switches are decorative.
- The flight decks of the A380 and the 747 are the game's Airbus and Boeing decks with four of everything. The real A380 has bigger screens and a keyboard table, the real 747 a narrower room.
- No A380 or 747 is parked at the gates: the stands are too narrow for them.
- That the 747's body gear folds forward comes from general knowledge, no clear source was found.
- Time compression is offered only for Concorde.
- The trip time shown in the menu is worked out for jets, not Concorde.
- Concorde's descent from Mach 2 has no autopilot help, and the whole trip has not been flown start to finish in a test.
- Liquid Glass bending works in Chromium browsers; others get blur.
- Weather is the same everywhere: it does not differ between the airports of a free flight.
- The F-14 flies only from the carrier, and the carrier takes no other aircraft. There is no second crew member to talk to, no weapons, and no taxiing back to a catapult after a landing: "Launch from the catapult" starts a new flight.
- The carrier's catapult, wire and approach numbers follow public sources; the lift and drag of the F-14 are a tuned approximation.
- Some global names are cryptic (`cCL`, `kM`, `isl`). Rename them when you work in that area, not all at once.

## Ideas, not requested

- Autopilot descent and approach for Concorde.
- Gamepad support.
