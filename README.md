# Butter Landing 3D

Land airliners as softly as you can, from the A320 to the A380 and the 747, fly between five airports, take Concorde to Mach 2, or launch an F-14 from an aircraft carrier.

**Play:** open **Butter Landing 3D** in Applications. To install it, double-click `Install App.command` (Macs with Apple silicon). Or open `dist/butter_landing_3d_v2.html` in Chrome.

**Change it:** edit `src/`. The Mac app rebuilds and reloads by itself, during a flight only once you are back at the menu. For the browser, run `npm run build` and refresh. Needs Node 20 or newer; no install is needed to build.

**Work on it with Claude Code:** open this folder, run `claude`, and paste the text from `START_PROMPT.md`.

| | |
|---|---|
| `HANDOVER.md` | the whole project on one page, for whoever takes it over |
| `CLAUDE.md` | loaded by Claude Code at the start of every session |
| `docs/` | how the game works, recipes, tests, status |
| `src/` | the game: `index.html`, `js/`, `styles/`, `assets/` |
| `dist/` | the finished game, made by the build |
| `app/` | the Mac app: its window, updater and icon |
| `tests/` | automatic checks and screenshots |

## Credits

The cockpit voice "Airbus GPWS" uses sounds from the [A320-family](https://github.com/legoboyvdlp/A320-family) aircraft for FlightGear, by Josh Davidson, Jonathan Redpath, merspieler, Matthew Maring, Thorsten Herrmann and Semir Gebran, under the [GNU GPL version 2](src/assets/voices/airbus/LICENSE-GPL-2.0.txt). They were trimmed and levelled for this game: see [SOURCE.md](src/assets/voices/airbus/SOURCE.md).

This is a free fan project. It is not connected to or approved by any airline or aircraft maker. Airline names and logos belong to their owners.
