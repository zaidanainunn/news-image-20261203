# news-image-20261203 — THE WORLD TODAY

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/zaidanainunn/news-image-20261203/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/zaidanainunn/news-image-20261203/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

One image summing up the world's news of Thursday 3 December 2026, as a
morning newspaper front page: Kim wraps up his historic China visit,
India's 850-seat plan faces its final test, November was the first +2°C
month, 224 dead as a migrant boat sinks off Mauritania, and Trump seeks a
$1.5 trillion defence budget — plus a footer strip of five more stories.

`main.ts` (Node 22, standard library only, no network) copies the image
in `entry.png` to `/output/entry.png` (or `$MAKEFUN_OUTPUT_DIR` locally),
after validating it is a whole JPEG/PNG within the gate limits
(≤1 MiB, ≤1024×1024). Run it with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
