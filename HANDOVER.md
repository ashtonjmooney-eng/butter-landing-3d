# Butter Landing 3D: handover

Written 29 December 2026, for the game as of commit `e5c10ed`. This page is enough to understand the project and start working. The details are in `docs/`. **If you are an AI agent taking over, do "New agent: check these first" before anything else.**

## What it is

A 3D airliner landing and flight game that runs in a web browser. The whole game is **one HTML file** of about 2.3 MB. It works offline by double-click: no server, account or downloads. It is written in plain JavaScript with three.js r160, with no framework and no bundler.

| | |
|---|---|
| Play online | https://ashtonjmooney-eng.github.io/butter-landing-3d/ |
| Source (public) | https://github.com/ashtonjmooney-eng/butter-landing-3d |
| Branch | `main`, the only one in use |
| Finished game | `dist/butter_landing_3d_v2.html` (made by the build) |

## What is in the game

- **Two modes:** a landing simulator (you start on final approach) and free flight (take-off, cruise and landing between any two airports).
- **Four aircraft:** A320, A330, 777 and Concorde, which has a droop nose, four separate engines with reheat, Mach 2 and a sonic boom.
- **Five airports:** Harbour City, Maple Suburbs, Santa Vela Island, Southern Bay and Los Angeles (LAX).
- **Eight kinds of weather:** clear, cloudy, rain, storm, fog, snow, tornado and hurricane. Each has five crosswind strengths, from none to severe.
- **The Tab wheel:** weather, wind, time of day and camera, chosen in flight.
- **Also:** detailed cockpits, invented liveries and ten real airlines, landing ratings, damage and crashes, replay, seven cameras, voice call-outs, phone layouts.
- **Settings worth knowing:** Water (3D or the older OG Water) and Assists (straighten the plane on landing, off by default).

Default keys: arrows fly, `,` and `.` rudder, `F`/`V` flaps, `R`/`E` spoilers, `G` gear, `X`/`Z` thrust, `Space` brakes, `T` reverse, `Tab` wheel, `P` pause. The full list is in `src/js/ui/81-key-bindings.js`, and players can change keys in Settings.

## Start working on it

You need Node 20 or newer. Building needs no install.

```bash
git clone https://github.com/ashtonjmooney-eng/butter-landing-3d.git
cd butter-landing-3d
npm run build
```

Then open `dist/butter_landing_3d_v2.html` in Chrome. `npm run watch` rebuilds when you save.

The tests need Playwright, once:

```bash
npm install
npx playwright install chromium
```

| Command | What it does |
|---|---|
| `npm test` | build, land all four aircraft, cameras, replay |
| `npm run test:weather` | the wheel, all weather, crosswind, the landing assist |
| `npm run test:concorde` | take-off to Mach 2, boom, cockpit clicks |
| `npm run test:crash` | sea, hill and belly-landing crashes |
| `npm run test:trips` | six complete free flights (slow) |
| `npm run shots -- menu` | screenshots into `tests/out/` |
| `npm run share` | `share/Butter-Landing-3D.zip`, to send to people |
| `npm run app` | builds and installs the Mac app (Apple silicon) |
| `npm run test:app` | tests the installed Mac app |
| `npm run map` | refreshes `docs/CODE_MAP.md` |

With Claude Code: open the folder, run `claude` and paste the text from `START_PROMPT.md`. `CLAUDE.md` loads by itself.

## New agent: check these first

Do this before the first change. Report to the owner what works and what does not. **Change nothing on GitHub while checking.**

**1. Tools.** Node must be version 20 or newer. `gh` is GitHub's command-line tool.

```bash
node --version
git --version
gh --version
```

If one is "not found", it may be installed but not on the PATH. On the owner's Mac, Node and `gh` are in folders under `~/.local/`. Look there first, and **ask the owner before downloading anything**.

**2. The right project, up to date.** The address must be `ashtonjmooney-eng/butter-landing-3d` (or your own fork), the branch `main`, with nothing uncommitted and nothing behind.

```bash
git remote -v
git fetch origin
git status -sb
```

**3. Permission to update GitHub.** The second command must say `WRITE`, `MAINTAIN` or `ADMIN`. The third only pretends to push, and must end without an error.

```bash
gh auth status
gh repo view --json viewerPermission
git push --dry-run origin main
```

If this fails, the owner must sign in (`gh auth login`, then `gh auth setup-git`) or give your GitHub account write access. The owner types passwords and codes themselves. Never ask for them in chat or save them in a file.

**4. A private commit address.** This must end in `@users.noreply.github.com`. A fresh clone does **not** have it set. Use the noreply address of the account that will commit (GitHub > Settings > Emails), and set it for this repository only.

```bash
git config user.email
```

**5. The game builds, and the tests run.** After the build, `git status` must still show no changes. For the tests, install Playwright first (see "Start working on it"; it is a download, so ask).

```bash
npm run build
git status --short
npm test
```

**6. Publishing works.** The newest run must say `success`, and the site must open.

```bash
gh run list --limit 3
curl -sI https://ashtonjmooney-eng.github.io/butter-landing-3d/
```

**7. Things only on the owner's Mac.** See whether you have them, and say so if not: `docs/reference/` (photos for cockpits and airports) and the Mac app in Applications (`npm run app` makes it again).

**8. Permission to push.** The owner has said that finished, tested changes they asked for may be pushed to `main` without asking each time. If someone else is now in charge, ask them whether that still holds. Always ask before a force-push or a change to GitHub settings.

After each push, check that the publish run succeeded and that the site shows the change.

## Where things are

| Place | What is there |
|---|---|
| `src/index.html` | page, menu, settings, HUD |
| `src/js/core` | renderer, sky, light, reflections, picture effects |
| `src/js/aircraft`, `src/js/concorde` | sizes, models, liveries; Concorde's own flight and sound |
| `src/js/world` | ground, water, trees, buildings, airports, how weather looks |
| `src/js/sim` | flying, landing, wind, damage, crashes, replay, cameras |
| `src/js/cockpit` | flight decks and live displays |
| `src/js/audio`, `src/js/ui` | sound; menu, keys, maps, Tab wheel |
| `src/js/main/90-loop.js` | the main loop |
| `src/styles`, `src/assets` | styles; map pictures and voices |
| `build.mjs` | puts `src/` and `vendor/` into one file |
| `app/`, `tools/` | the Mac app; helper scripts |
| `tests/` | automatic checks and scripted pilots |

Good first files: `sim/51-state.js` (state and settings), `sim/53-step.js` (one step of flight), `sim/59-weather.js` (wind, rudder, assist).

## Rules that are easy to break

1. **All scripts share one global scope**, joined in file-number order. No import or export, no duplicate top-level names, and every file number is unique.
2. **Never edit `dist/`.** Edit `src/` and build.
3. **Everything seen or heard in flight must come from the state `g` and the time**, or replay goes wrong. New values go in `newG()` and `FIELDS`.
4. **No network use in the game.** Everything is inside the file.
5. **Units:** metres, metres per second, radians. Only `g.vs` is in feet per minute. The nose points toward -z.
6. **Landing feel is protected.** With no wind in clear weather the test landings must stay at A320 202, A330 184, 777 176 and Concorde 206 ft/min.

`CLAUDE.md` has the full list.

## What the owner wants

- Realism and detail, judged by eye. Look at screenshots before calling a visual change done.
- Cockpits with normal-size windows: two wide windscreens and **one slim post in the middle**.
- Heavy, slow nose movement. Never twitchy.
- **No automatic straightening in a crosswind**, except through Settings > Assists, which stays off by default.
- OG Water stays exactly as it is. Improve only the 3D water.
- Liquid Glass style on every HUD part, button and panel. Check 390x844 and 844x390 phone sizes.
- Ten real airlines were added at the owner's request in January 2027. Ask before adding more; see `CLAUDE.md`.
- Plain, short explanations.

## Publishing

Every push to `main` builds the game and puts it online through GitHub Pages (`.github/workflows/publish.yml`). If the build fails, the old version stays online. **The workflow does not run the tests**, so run them before you push.

The repository is public. Never commit emails, passwords, keys, personal folder paths or `docs/reference/` (the owner's reference photos).

**To take over publishing**, you need write access to the repository, given by its owner on GitHub. Or fork it and turn on Pages with "GitHub Actions" as the source; the site address will then be different.

## State now

Everything the owner asked for is delivered, and nothing is half finished. The last addition was the landing assist.

| Check | Last result |
|---|---|
| Smoke, weather, crash, Concorde | pass, 29 December 2026, with the current game |
| Free flight with the assist on and off | pass, one route |
| All six free flights | passed before the last two changes (cockpits, landing assist); not repeated since |

The latest runs used a stand-in for Playwright on a Mac, because Playwright was not installed there. Run the tests once with real Playwright on your own computer before you rely on them.

**Not tested:** a real phone, Safari and Firefox, the sounds by ear, frame rate across different graphics cards, a whole Concorde trip including the descent from Mach 2, and the Mac app's self-update with the current version.

**Known limits:**
- Many cockpit switches are only decoration.
- Concorde has no autopilot help for the descent, and only Concorde can speed up time.
- The trip time in the menu is worked out for jets, not Concorde.
- Weather is the same at every airport in a free flight.
- The Liquid Glass bending effect needs a Chromium browser. Others show blur.
- Some names in the code are very short and cryptic.

**Ideas, not requested:** Concorde autopilot descent, gamepad support, a speed pass on real graphics cards.

## Before you hand it on

- **Licence:** the repository has no licence file, so others have no clear permission to reuse the code. The owner should decide on one.
- **Reference photos** are not in the repository. The owner must pass them on separately if they are needed.

## Read next

| Working on | Read |
|---|---|
| Anything | `CLAUDE.md`, then `docs/ARCHITECTURE.md` |
| Finding a function | `docs/CODE_MAP.md` |
| Flying, landing, wind | `docs/FLIGHT_MODEL.md` |
| Adding aircraft, airports, weather, settings | `docs/RECIPES.md` |
| Tests | `docs/TESTING.md` |
| Everything asked for so far | `docs/STATUS.md` |
