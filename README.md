# mkfn-btc_christmas_call

[![bounty](https://make.fun/badge/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e.svg)](https://make.fun/bounty/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e)
[![rank](https://make.fun/badge/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e/aditisstillalive/mkfn-btc_christmas_call/rank.svg)](https://make.fun/bounty/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e)
[![reward](https://make.fun/badge/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e/aditisstillalive/mkfn-btc_christmas_call/reward.svg)](https://make.fun/bounty/u-plucky-wren-50-7788-christmas-day-bitcoin-call-the-f6efd19e)

Entry for the make.fun bounty **Christmas Day Bitcoin Call: The Best-Reasoned BTC Forecast**.

`main.ts` holds a dated market snapshot (spot, daily closes, funding, open interest, ETF flows,
on-chain cost bases, Fed pricing), computes realized volatility and the forecast range from it,
and writes a short (≤ 800 character) Bitcoin outlook ending in a Christmas Day 2026 price call
to `/output/entry.txt`. The grader runs with no network, so the data ships with the program.

```sh
ENTRY_PATH=out/entry.txt node main.ts   # Node 22.18+
```

A forecast written for a competition. It is not financial advice.

License: MIT.
