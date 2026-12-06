# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/badboy0771/pointclick-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/badboy0771/pointclick-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point and click game for the [make.fun](https://make.fun) bounty
"Make the best point and click game". One room, one old keeper, one last
night of light — and a small story-driven puzzle to solve before the storm
eats the coast.

## The story

Elias has kept the lighthouse for forty years. Tonight is his last night:
the lamp has gone dark, a storm is coming, and the sea does not care about
his schedule. Neither does his back. Help him light the lamp one more
time — and watch the sea answer.

## How to play

- **Mouse:** click the glowing hotspots — the brass storeroom door, the
  old painting of the ship *Marigold*, the radio, the desk drawer, and
  Elias himself. Hovering a hotspot shows what the click will do.
- **Keyboard:** `Tab` / arrow keys move between hotspots, `Enter` uses
  the focused one, `H` asks Elias for a hint, `M` mutes the sound, `R`
  restarts the night after the ending.
- **The puzzle:** find the matches in the desk drawer, find the brass key
  hidden behind the painting, unlock the storeroom door, and light the
  lamp with the matches. Elias remembers everything you do — his lines
  change with your progress, and the radio plays a new fragment of the
  sea report every time you tune it.

## What is in the room

- A painted scene: dusk sky, round window over the sea, stone walls,
  wooden floor, the keeper Elias (readable from his silhouette alone),
  a hanging lamp, and drifting dust motes. All art is drawn in code —
  no image or sound files, no network requests.
- Three visible hotspots (plus the drawer and the keeper himself), a
  dialogue line with a typewriter reveal and a speaker portrait, and an
  inventory strip with two objects: **Korek Api** (matches) and
  **Kunci Kuningan** (brass key).
- Optional synthesised sound (WebAudio): clicks, pickup chimes, radio
  static, the door's creak, the lamp's swell, and the ship's foghorn.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, status line, module entry |
| `game/src/main.js` | Bootstrap, game loop, mouse + keyboard input |
| `game/src/scene.js` | Painting the room, the keeper, the beam, the chrome |
| `game/src/hotspots.js` | Hotspot definitions and what each click does |
| `game/src/dialogue.js` | Elias's lines and his memory of the player's deeds |
| `game/src/inventory.js` | The inventory strip and its two objects |
| `game/src/puzzle.js` | Puzzle state, goals, and the deed log |
| `game/src/audio.js` | Synthesised WebAudio sounds, no sound files |
| `main.ts` | The hand-in program |
| `serve.ts` | The local static server |
