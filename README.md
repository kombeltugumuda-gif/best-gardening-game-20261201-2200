# Willowmere Garden — best-gardening-game-20261201-2200

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kombeltugumuda-gif/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kombeltugumuda-gif/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete gardening game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200). Play it with keyboard and mouse, offline, from static files: open `game/index.html` in desktop Chrome, or run `node serve.ts` and open http://localhost:8080.

## The game

You are Mira, gardener of Willowmere. Tend 24 beds through four seasons:

- **Plant** 5 original crops — Sunny Carrot, Moon Lettuce, Ember Tomato, Golden Pumpkin, Star Berry — each with its own grow time, seed price and sell value.
- **Water** with the watering can. Moist soil carries across nights: a well-watered bed keeps growing for two days, a dry bed stalls. Rain waters every bed for free.
- **Harvest** ripe crops (gold glow) into your basket, then **sell** them for coins.
- **Seasons matter**: every crop loves one season — faster growth, +50% price. Winter slows everything down. Each season sets a coin goal; hit it for a bonus.
- **Season calendar** on screen tracks all 32 days of the year, with today ringed in gold.

Tools: Harvest (1), Water (2), Plant (3), Clear (4). Seeds: Z X C V B. Space ends the day. M mutes the procedural WebAudio sounds.

## Layout

- `game/` — the static game (no build step, no network requests)
  - `index.html` — the page
  - `src/tuning.js` — crops, seasons, tuning, layout
  - `src/rng.js` — seeded randomness and weather rolls
  - `src/garden.js` — game state and rules
  - `src/draw.js` — all canvas drawing
  - `src/controls.js` — mouse + keyboard
  - `src/sound.js` — procedural sounds
  - `src/scenes.js` — deterministic screenshot scenes (`?shot=cover|play|harvest|winter`)
  - `src/boot.js` — boot + game loop
- `screenshots/` — 4 real renders of the game (cover first)
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `serve.ts` — `node serve.ts`, then play at http://localhost:8080

## License

MIT — see `LICENSE`.
