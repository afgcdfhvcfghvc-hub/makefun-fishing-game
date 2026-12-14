[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/afgcdfhvcfghvc-hub/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/afgcdfhvcfghvc-hub/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# Tideledger — read the water, land the fish, balance the day's ledger

A complete 2D canvas fishing game: **48 fish species, 6 fishing spots, 8 baits,
6 rods, 6 upgrades and 12 quests**, across a dawn-to-night clock with 4 weathers.
Every number is counted from the content tables at runtime.

## The loop

1. **Aim and cast** — hold SPACE or the mouse to charge, release to throw.
   Farther casts reach deeper, bigger fish.
2. **Read the bobber** — nibbles tease; when it plunges with a **!**, strike fast.
3. **Play the tension** — hold to reel, ease off when the fish runs (red zone
   snaps the line), reel hard when it charges (slack line lets it escape).
4. **Balance the ledger** — every catch is counted in the day's ledger with its
   weight and worth. Sell the creel at the dock shop, buy baits, rods and
   upgrades, travel from Willow Pond to the Volcanic Deep, and fill the
   48-species collection log before the day closes at 21:00.

Species bite by spot, bait preference and time of day: Kingfisher Koi at dawn,
Ghost Catfish at night, a Crown Manta at golden hour. Fish are drawn
procedurally from each species' shape, pattern and palette; all sound is
synthesized WebAudio. No libraries, no network, no assets.

## Controls

- **Hold SPACE / mouse** charge cast · **A/D or mouse** aim · **release** throw
- **SPACE** on the plunge to hook · **hold/release** to work the tension meter
- **Q/E** change bait · **B** shop · **L** log · **M** spots · **H** help · **N** sound
- **Enter** keep catch / start · **R** release catch · **Esc** close panel

## Run it

```sh
node serve.ts          # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

Source layout: `game/src/data.js` (content tables), `scene.js` (sky, biomes,
water, angler, line), `fish-art.js` (procedural species portraits),
`panels.js` (HUD, ledger, shop, log, spot map), `audio.js` (synthesized
sound bank), `main.js` (state machine, cast/bite/reel simulation, quests).
Screenshots are real renders of this code (`?shot=cover|catch|shop|spots`).
MIT licensed.
