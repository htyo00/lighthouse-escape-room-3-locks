# The Lighthouse Keeper's Room — Escape Room Game: 3 Locks, 8 Chained Puzzles, 7 Items

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/htyo00/lighthouse-escape-room-3-locks/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/htyo00/lighthouse-escape-room-3-locks/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)

A complete, original escape room game for the make.fun bounty
"Make the best escape room game". One painted lighthouse room in a single
frame, a storm door with three labelled locks, a clue hidden in plain
sight, a keypad and a symbol dial, and an inventory of everything you find.

![Cover: the room, three locks, keypad, inventory](screenshots/01-cover.jpg)

## The escape chain

1. **Iron key lock** — the key waits in a locker whose 3 symbol dials read
   like the painting on the wall: WAVE, STAR, MOON.
2. **Keypad lock** — the code is the minute the light died, shown by the
   stopped clock. The keypad needs power first: screwdriver, fuse panel,
   and a spare fuse hidden inside the hollow globe.
3. **Crank bolts** — oil the rusted valve, drain the flooded grate, take
   the crank handle, and turn the bolts back by hand.

Under the rug and in the desk drawer the chain begins; the keeper's torn
log note explains the room to anyone who reads it. Ten minutes before the
room floods, water rising across the floorboards. A hint button wakes only
after 35 seconds without progress. Win for a rank from C to S.

## How to play

- Click objects in the room; hover shows what can be touched.
- Click an inventory item (or press 1–7) to hold it; click the log note to read it.
- Keypad: click digits or type them. Dials: click to turn. Esc closes a close-up.
- H = hint (once stalled), M = mute, R = play again after an ending.
- Synthesized WebAudio sound for every pickup, lock, drain, and ending. No audio files.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome.

## Structure

- `game/js/room-art.js` — the painted room, drawn fresh every frame
- `game/js/puzzles.js` — state, hotspots, the whole escape chain, hints
- `game/js/inventory.js` — items, icons, the inventory bar
- `game/js/hud.js` — timer, lock checklist, keypad/dial/note close-ups
- `game/js/audio.js` — synthesized sound bank
- `game/js/endings.js` — win/flood endings and rank
- `game/js/main.js` — input and the frame loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` out and
  writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged)

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## License

MIT — see [LICENSE](LICENSE).
