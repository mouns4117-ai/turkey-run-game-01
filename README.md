[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/mouns4117-ai/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/mouns4117-ai/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Turkey's Great Escape

A complete, original turkey escape game for make.fun's "Make the best turkey escape game" bounty. Thanksgiving is coming, and one turkey refuses to be dinner: sprint through the farmyard, the barn and the kitchen, jump fences and ovens, duck the farmer's carving knives, grab corn and golden feathers — and run 1,500 metres to freedom before the farmer catches up.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files. SPACE / ↑ / click to jump, ↓ to duck under knives, P to pause, M to mute, R to run again. The farmer trails behind you and closes in every time you stumble — keep him off your tail feathers.

## How it is built

- `game/index.html` + `game/src/*.js` — the game itself: a canvas side-scroller with its own vector art and synthesized WebAudio sounds. Source is split by job: `config.js` (tuning), `random.js` (seeded RNG), `audio.js` (synth), `input.js` (keyboard + mouse), `world.js` (spawning), `turkey.js` (player physics), `farmer.js` (chase AI), `render.js` (scene), `screens.js` (HUD, title, end screens), `main.js` (loop, collisions, scoring).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.
- `screenshots/` — 4 real renders of the game's own code (title, farmyard run, kitchen run, escape), staged deterministically with `?shot=start|play|kitchen|end&seed=7` (see `shots.json`).
- `vendor/makefun-game.ts` — the kit's copy, unchanged.

## Run the hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

Entered on [make.fun](https://make.fun/?ref=yj3dej2g&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards
