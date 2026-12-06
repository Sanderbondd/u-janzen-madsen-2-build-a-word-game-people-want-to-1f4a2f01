# Rung Up!

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sanderbondd/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Sanderbondd/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game: climb from one word to another, one letter at a time.

## The wordplay at its heart

Every rung of the ladder changes **exactly one letter** of the word above it — and every rung must be a real word. The puzzle is finding the bridge: CAT becomes DOG only through COT and DOT, COLD warms up to WARM through CORD, WORD and WORM. The shortest route is rarely the first one you see, and every wrong rung costs a heart, so each guess is a small bet on how English fits together.

## Rules

- Climb from the start word at the top to the target word at the bottom.
- Each rung changes exactly one letter of the word above it and must be a real word from the game's dictionary.
- Each good rung earns 10 points, multiplied by your streak (up to ×5). Finishing a level fast earns a time bonus of 2 points per second left.
- Three wrong rungs cost a heart each — lose all three hearts, or run out of time, and the climb ends.
- Stuck? The Hint button reveals the next rung on the shortest ladder. It costs 15 points and breaks your streak.
- Levels grow: 3-letter climbs, then 4, then 5, with longer ladders and a tight clock after that.

## Controls

- **Type** letters to fill the next rung, **Backspace** to fix it, **Enter** to climb.
- **Mouse:** click the on-screen letter tiles, or the Hint / Restart buttons.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, just static files under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
