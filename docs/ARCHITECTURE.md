# Architecture

## From source to one file

`build.mjs` fills the placeholders in `src/index.html`:

| Placeholder | Filled from |
|---|---|
| `/*{{css}}*/` | `src/styles/*.css` in number order |
| `/*{{three}}*/` | `vendor/three.r160.min.js` (global `THREE`) |
| `/*{{voices}}*/` | `src/assets/voices/<voice>/<clip>.mp3` or `.flac` as `window.VOICE_CLIPS` |
| `/*{{archive}}*/` | `src/versions/archive.b64`: the older versions of the game (their list goes in with the voices) |
| `/*{{js}}*/` | `src/js/**/*.js` in number order, joined into **one** strict-mode script |
| `{{img:maps/x.jpg}}` | `src/assets/maps/x.jpg` (menu card pictures) |

The build parses each script on its own (so a syntax error names its file and line), then the joined script (so duplicate names are caught).

## The website

`.github/workflows/publish.yml` builds the game on every push to `main` and publishes it as the `index.html` of the GitHub Pages site. It builds from `src/`, not from the `dist/` in the repository.

## The Mac app

`/Applications/Butter Landing 3D.app` is Electron (its own Chromium) plus `app/main.mjs`. `tools/mac-app.mjs` puts it together; `Install App.command` runs that on a double-click.

- It looks at `build.mjs`, `src/` and `vendor/` every 1.5 s. When files have changed and settled, it runs the project's `build.mjs` and loads the result. No separate Node is needed for this.
- It waits while `mode` is not `'title'`, or `#load` or `#settings` is open. It reads those names from the page, so renaming them means changing `busy()` in `app/main.mjs`.
- A build that fails, or a game that leaves its `#load` screen up, is refused. The last good one stays, and is saved for when the project folder is missing.
- The window title says when an update waits or fails. Cmd+R loads the newest version at once.
- All network access is blocked.
- Changes to `app/`, a moved project folder or a new Electron version need `npm run app` again.

## Folders of `src/js`

| Folder | Numbers | What is in it |
|---|---|---|
| `core` | 00-07 | helpers, shader hooks and fog, renderer and lights, material and geometry tools, sky, post effects and quality levels, time of day, the mirror for water and wet ground |
| `aircraft` | 10-18 | `SPEC` sizes, 15 airliner liveries, paint and shared parts, wheels and legs, retracting gear, `buildPlane()`, the measured noses, the cabin seen inside a wreck, the engines |
| `concorde` | 20-22 | model and liveries, atmosphere, engines, flight and autopilot, sound and sonic boom |
| `world` | 27-47 | the airport kit (tower, hangars, sheds, signs), the gates, ground and building materials, terrain, airports, parked jets, road generator, landmarks, the two original areas, the wider world, the island and the bay, how weather looks. `43-ground.js` is the look of all ground (turf, woods, rock, snow, concrete, runway), `45-trees.js` the trees (leaves near, a picture of the same tree far away, switched by `treeStep()`), `46-facades.js` the building walls and shops, `47-lax.js` Los Angeles. An airport with its own coast (`ownLand(k)`) has its sea at `seaL(k)` |
| `sim` | 50-59 | free flight, state and settings, damage, the step function, crash bodies, replay, posing, particles, cameras, wind and weather |
| `cockpit` | 60-66 | panel drawing kit, live displays, Airbus and Boeing decks, Concorde deck, Concorde cabin, linings and seats, passenger cabins of the jets |
| `audio` | 70 | engine, wind, tyre and warning sounds made in Web Audio, plus the voice clips |
| `ui` | 76-89 | hiding the UI, Headbob in the hangar, the Versions window, menu stages (home, hangar, modes, setup), settings, keys, flap panel, maps, Liquid Glass lensing, title film, the Tab wheel, the hangar |
| `main` | 90 | `frame()` and `tick()` |

Older section comments inside a file (`// ---- wings`) are the quickest way to jump around.

## One frame

`frame(now)` runs on requestAnimationFrame, calls `tick(realDt, now)`, then `adapt()` lowers or raises the render resolution.

`tick()`:
1. `mode` is `'title'`, `'fly'` or `'replay'`.
2. Fly: calls `step(dt)` in fixed small steps, times `slow` (crash slow motion) and `tx` (Concorde time compression). `snap()` records the state.
3. Replay: `sample(t)` rebuilds a state from the recording.
4. `posePlane(P, s)` or `poseConc(P, s)` moves every part from that state.
5. Particles, marks, loose debris and dents are drawn for time `t`.
6. `cameraStep()`, HUD, displays, sound, then `draw()`.

`draw()` first draws the mirror picture (`drawMirror()`), then shadows, the scene (or the cockpit scene over it), Concorde's heat shimmer, contact shadows (`drawAO()`), bloom and the final grade.

## State

- `g`: the aircraft now. Plain numbers, created by `newG()`, recorded through `FIELDS`. `reset()` starts a new approach or flight.
- `g.phase`: `'air'`, `'roll'`, `'crash'`. `g.done` ends the run.
- `cfg`: settings, saved in `localStorage` under `butter3d`. Map names are under `butterMaps3`. HTML controls carry `data-k="<cfg key>"`; `applyCfg(key)` applies a change.
- `events`: things that happened at a time (`touch`, `call`, `gear`, `boom`...). `ev(id, data)` adds one and `onEvent()` plays it, live and in replay.
- `crash`: rigid bodies while breaking up.
- `trip = {from, to}`: the free flight.

## Two modes, one simulation

**Landing sim** (`cfg.mode='sim'`): one airport, the start is on final approach, and the world slides under the aircraft.

**Free flight** (`cfg.mode='free'`): five airports 19 to 52 km apart with sea between them. The simulation still runs in the local frame of the **nearest runway end**: `g.fr = siteIndex * 2 + flip`. So the landing code is identical in both modes. `SITES[k].M[0|1]` turns that frame into world space and `.I` turns it back. `setFr()` changes frame and converts position and yaw. The `LF` group holds everything that lives in the local frame. `gPos(s)` gives the world position. Heading is `270 - yaw` degrees, north is `+x`, east is `+z`. Sea level is `SEA = -5`.

Distant towns and airports are switched by `siteLod()`. Above the clouds Concorde uses `highSky()`: dark sky, a far sea and a cloud deck.

## Rendering notes

- **Speed.** What keeps it fast, and what to respect:
  - `placeAll()` (`core/05-post.js`) works out all positions once per frame and skips hidden groups. `sc.matrixWorldAutoUpdate` is off, so code that moves something and reads its world position in the same frame must call `updateWorldMatrix()` itself.
  - `mirReuse()` keeps the mirror picture for a second frame when the camera is high enough, and `mirSee()` skips it where no water or wet runway is in view.
  - `bake()` removes the meshes it merged and the empty groups.
  - `warm()` (`main/90-loop.js`) draws the cockpit, the cabin and the wreck once behind the loading screen. The first look at them used to stop the game for up to a third of a second. Add new things that appear in mid-flight there.
  - `adapt()` lowers the sharpness in small steps when frames are slow, and takes a step back if it did not help.
- **Versions** (`ui/78-versions.js`): `npm run versions` packs the builds named in `src/versions/list.json` (by commit) into `archive.b64`; lines that versions share are stored once. The window opens an old version in a frame of its own, with a button to come back. Pictures and voices that an old version shares with the current one are not stored twice, so the build stops if one of them has gone: run `npm run versions` again.
- Quality levels are in `Q` (`core/05-post.js`): low, medium, high. Low also halves cockpit panel resolution.
- `shareU()` adds the shared uniforms and fog to a material's shader. New shader materials that should fog need it.
- **Mirror** (`core/07-reflections.js`): the scenery is drawn once more from below the water plane into `mirRT`. Water and wet ground read it with `mirrorAt()` in the shader. `noMir(mesh)` keeps a mesh out of it: do that for flat ground, water, rain and tiny details. There is one mirror height at a time (`mirY()`). Off in low quality, where water reflects only the sky.
- **Water** (`world/29-water.js`): `cfg.water` is `3d` (default) or `og`. **3D**: three sets of 48 waves (`seaSets`), each wave with the deep water speed for its length and a height from the steady wind (`seaWind()`). `seaDraw()` turns them into textures each frame: where the surface moves (`d`) and its slope and breaking crests (`s`). The sea (`waterD`) is a round net that follows the camera (`seaNet()`, `seaFollow()`) and is really lifted; waves shrink over shallow water. Rivers (`waterMat`) and the lake (`waterL`) stay flat and use the short waves only. `afloat(C, list)` puts boats on the same waves: call it once per map, before `bake()`. `SHORE` gives each coast a depth map. **OG**: `ogWater()`, the first water of the game, flat and without a mirror; do not improve it. New water meshes must go in `wets[]`, or the setting cannot switch them.
- `envPlace(k)` paints what stands on the horizon in reflections on glass and aircraft, per place (`ENVP`).
- Two sun shadow maps: near and far. `placeSun()` snaps them to texels to stop shimmer.
- Ground markings are decals (`decal`, `drect`) drawn in order without depth writes, so they do not flicker.
- Static scenery goes through `bake()`; repeated objects through `instanced()` or `instChunks()`.
- The cockpit is a separate scene (`deckScene()`) drawn over the world with its own near plane.
- Liquid Glass bends the background with an SVG displacement filter built per element size in `ui/86-liquid-glass.js`. Browsers without support fall back to blur.
