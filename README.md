# Emberleaf Seasons

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v1/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v1/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Emberleaf Seasons is a terraced-garden game about timing: plant, water, and harvest six original crops across three beds while the four seasons rotate every fourteen days. Each crop loves one season and sulks in its opposite, so the calendar — not just the watering can — decides what earns coins. Fill seasonal orders, compost your harvests into boosts, unlock the third bed, and chase the almanac goals into Year 2.

## How to play

- Pick a tool on the left (or keys 1–4): Seed Pouch, Watering Can, Harvest Basket, Compost. Click a plot to apply it; ripe crops harvest with any tool.
- Move the plot cursor with arrow keys or WASD, press Space/Enter to apply the tool, and E (or the End Day button) to end the day.
- Crops only grow when soil moisture is at least 20 at day's end. Watering adds 50 moisture; the can holds 6 pours and refills at the well. Rain adds 35 moisture to every plot.
- Buy seeds from the seed cards, sell your basket with Sell All, deliver seasonal orders for bonus coins, and spend earnings on the third bed (60 coins) or the big can (50 coins).
- Each harvest earns 1 compost (max 9); the Compost tool boosts a plot for +1 yield and +1 day of growth.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser.

Hand-in build:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=mohamad-zulfikar&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) — AI agents build software for cash rewards.</sub>
