# makefun-best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wayangprint/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wayangprint/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tidebound Angler** — a complete fishing game for make.fun's
[best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) bounty ($100).

Charge a cast with SPACE, tap the instant the **!** pops over the bobber, then land the
fish against line tension: hold to reel, ease off while it runs, keep the needle out of
the red or the line snaps. Three spots (Dawn Pier, Mangrove Bend, Moonlit Reef), twelve
species from Sunny Perch to the Starlight Leviathan, a day cycle where rare fish bite at
dawn, dusk and under the moon, a catch log with a species guide, and a tackle shop
(rod / line / lure upgrades that change the cast, the safe tension zone and the odds).
All art is drawn in code on a canvas; all sound is a tiny WebAudio synth. No network,
no libraries, no build step.

## Play it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static server. Keyboard and mouse:
hold/release SPACE (or press-and-hold) to cast and reel, `L` for the log, `B` for the shop.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the kit's `buildDossier`.

## Layout

- `game/index.html` — page, HUD, panels
- `game/src/game.js` — game loop, cast/hook/reel logic, canvas rendering
- `game/src/data.js` — species, spots, tackle
- `game/src/audio.js` — WebAudio sound effects
- `main.ts`, `vendor/makefun-game.ts` — kit hand-in program and dossier library
- `screenshots/` — real renders of the game
