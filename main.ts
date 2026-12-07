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
  spot: 48075,
  spotAt: "Dec 7 06:28 UTC", // 2026-12-07
  ath: 126200,
  athDate: "2025-10-06",
  low: 40833, // Binance daily low, 2026-12-05
  funding8h: -0.012, // % per 8h, Binance BTCUSDT, same timestamp
  oiNov8: 96025, // BTC, Binance BTCUSDT open interest, 2026-11-08 daily
  oiNow: 112518, // BTC, same timestamp as spot
};

// Post-2024-halving issuance: 3.125 BTC per block, ~144 blocks a day.
const MINED_PER_DAY = 3.125 * 144;
const DEC_FLOW_DAYS = 5; // Dec 1-5, calendar days, same basis as mining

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
// Dec 1-5 ETF selling per calendar day vs new supply per day at current spot.
const decFlowPerDay = (FLOWS.etfDecWk1B * 1e9) / DEC_FLOW_DAYS;
const flowVsMined = Math.round(decFlowPerDay / (MINED_PER_DAY * SNAP.spot));

const text = [
  `BTC ${usd(SNAP.spot)} (Coinbase, ${SNAP.spotAt}), ${drawdown}% below the ${k(SNAP.ath)} peak (${SNAP.athDate}).`,
  `1) US spot ETFs: -$${FLOWS.etfNovB}B in Nov (record); Dec 1-5 ~$${Math.round(decFlowPerDay / 1e6)}M/d out (~${flowVsMined}x daily mined).`,
  `2) Capitulation: record realized losses Dec 3-5 on quantum fears; price is at long-term holders' cost (${k(ONCHAIN.lthCost)}), below network cost basis (${k(ONCHAIN.realized)}).`,
  `3) Perps: open interest ${k(SNAP.oiNow).slice(1)} BTC (${k(SNAP.oiNov8).slice(1)} Nov 8), funding ${SNAP.funding8h}%/8h (shorts pay).`,
  `4) Macro: ${MACRO.fedDate} Fed hike to ${MACRO.range} is ${MACRO.hikeOdds}% priced.`,
  `Case: sellers spent, shorts crowded: a squeeze toward ${k(ONCHAIN.realized)} before trapped buyers fade it to ~$50k.`,
  `Assumes outflows slow, no hawkish 2027 guidance. Wrong on a close under Dec 5's ${k(SNAP.low)} low or Dec outflows >$4B.`,
  `Christmas Day 2026 call: ${usd(call)}; range ${usd(lo)}-${usd(hi)} (±1σ lognormal, ${Math.round(vol * 100)}% vol); 65% confidence.`,
].join("\n");

// The gate counts the file as written, trailing newline included.
const written = text + "\n";
const chars = [...written].length;
if (chars > MAX_CHARS) throw new Error(`entry is ${chars} chars, gate is ${MAX_CHARS}`);
if (chars > TARGET_CHARS) console.warn(`warning: ${chars} chars, above ${TARGET_CHARS} target`);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, written, "utf8");
console.log(`${OUT}: ${chars} chars, ${Buffer.byteLength(written)} bytes`);
