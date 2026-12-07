// Christmas Day 2026 Bitcoin call: builds an evidence-first BTC outlook from a
// dated market snapshot and writes it to /output/entry.txt (gate: 1-800 chars).
// The grader's sandbox has no network, so the snapshot below was pulled from
// public APIs on 2026-12-07 UTC and is shipped with the program.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUT = process.env.ENTRY_PATH ?? "/output/entry.txt";
const MAX_CHARS = 800;
const TARGET_CHARS = 760; // keep margin under the gate

// Spot snapshot (Coinbase BTC-USD spot) and Binance BTCUSDT perp telemetry.
const SNAP = {
  spot: 48016,
  spotAt: "2026-12-07 06:26 UTC",
  ath: 126200,
  athDate: "2025-10-06",
  low: 40833, // Binance daily low, 2026-12-05
  funding8h: -0.0117, // % per 8h, Binance BTCUSDT, 2026-12-07 06:26 UTC
  oiNov8: 96025, // BTC, Binance BTCUSDT open interest
  oiNow: 110365,
};

// Binance BTCUSDT daily closes, 2026-11-06 .. 2026-12-06 (31 closes).
const CLOSES = [
  75844, 75868, 74851, 75368, 73796, 74015, 71460, 68314, 64150, 65351, 64883,
  64947, 63068, 61987, 58952, 60216, 61271, 61271, 59832, 60458, 60577, 59923,
  59373, 60013, 59613, 59696, 58935, 52853, 45500, 43079, 46429,
];

// Flow, on-chain and macro figures from public reports (Farside/SoSoValue,
// Glassnode, CME FedWatch), as of 2026-12-05..07.
const FLOWS = { etfNovB: 6.2, etfDecWk1B: 1.8 };
const ONCHAIN = { lthCost: 47900, realized: 52500 };
const MACRO = { fedDate: "Dec 9", hikeOdds: 95, range: "4.00-4.25%" };

const CHRISTMAS = Date.UTC(2026, 11, 25);
const NOW = Date.UTC(2026, 11, 7);

function realizedVol(closes: number[]): number {
  const r = closes.slice(1).map((c, i) => Math.log(c / closes[i]));
  const m = r.reduce((s, x) => s + x, 0) / r.length;
  const v = r.reduce((s, x) => s + (x - m) ** 2, 0) / (r.length - 1);
  return Math.sqrt(v * 365);
}

const k = (n: number) => `$${(n / 1000).toFixed(1)}k`;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const round = (n: number, step: number) => Math.round(n / step) * step;

const days = Math.round((CHRISTMAS - NOW) / 86_400_000);
const vol = realizedVol(CLOSES);
const sigma = vol * Math.sqrt(days / 365);
const call = 50000;
const lo = round(call * Math.exp(-sigma), 1000);
const hi = round(call * Math.exp(sigma), 1000);
const drawdown = Math.round((1 - SNAP.spot / SNAP.ath) * 100);

const text = [
  `BTC on Christmas Day 2026: ${usd(call)}, range ${usd(lo)}-${usd(hi)}, 65% confidence.`,
  `Now: ${usd(SNAP.spot)} (Coinbase, ${SNAP.spotAt}), -${drawdown}% from the ${k(SNAP.ath)} high of ${SNAP.athDate}; Dec 5 low ${usd(SNAP.low)}.`,
  `1) Flows: US spot ETFs lost $${FLOWS.etfNovB}B in Nov, the worst month on record, and $${FLOWS.etfDecWk1B}B in Dec's first week.`,
  `2) Capitulation: record realized losses Dec 3-5; price sits on the long-term holder cost basis (${k(ONCHAIN.lthCost)}), below the realized price (${k(ONCHAIN.realized)}).`,
  `3) Leverage: open interest up to ${Math.round(SNAP.oiNow / 1000)}k BTC with funding ${SNAP.funding8h}%/8h: crowded shorts.`,
  `4) Macro: a ${MACRO.fedDate} Fed hike to ${MACRO.range} is ${MACRO.hikeOdds}% priced.`,
  `Range = ${Math.round(vol * 100)}% 30-day vol over ${days} days.`,
  `Wrong if: a daily close under ${k(SNAP.low)}, or ETF outflows keep running.`,
].join("\n");

if (text.length > MAX_CHARS) throw new Error(`entry is ${text.length} chars, gate is ${MAX_CHARS}`);
if (text.length > TARGET_CHARS) console.warn(`warning: ${text.length} chars, above ${TARGET_CHARS} target`);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, text + "\n", "utf8");
console.log(`${OUT}: ${text.length} chars`);
