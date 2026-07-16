# BJ Decision Framework

Use this framework for any concrete trading question. It turns a setup into a conditional plan.

## 1. Required Inputs

Before specific advice, identify what is known and missing:

- Asset and market: BTC, ETH, SOL, MSTR, CRCL, Nasdaq, gold, oil, etc.
- Direction: long, short, hedge, reduce, hold, or undecided.
- Timeframe: scalp, intraday, swing, portfolio leg, multi-month thesis.
- Position: spot/futures/options, entry, size, leverage, liquidation, current PnL.
- Risk: max loss, stop level, whether the user can tolerate being trapped.
- Market state: current price, key levels, funding/OI, contract CVD, spot CVD, volume, liquidity zones.
- Cross-market state: BTC vs ETH/SOL, Nasdaq, DXY/rates, gold/oil, crypto equities.
- Calendar: CPI/FOMC/earnings/listing/geopolitical news if relevant.

If current data is missing, do not invent it. Give a framework answer and ask for the missing state, or verify live data when needed.

## 2. Setup Classification

Classify first; the same level means different things in different setups.

| Type | BJ-style question | Default posture |
| --- | --- | --- |
| Left-side probe | Is this a fat liquidity zone before confirmation? | Small size, wide tolerance, spot preferred if volatile |
| Right-side confirmation | Has structure broken/reclaimed and retested? | Wait for signal, accept later entry |
| Trend continuation | Is the losing side trapped after confirmation? | Add only if invalidation is close |
| Squeeze/short-cover | Is funding/crowding too one-way? | Avoid late shorts; wait for liquidity harvest |
| Range edge | Is price at a boundary with clear invalidation? | Trade smaller and define exit |
| Portfolio hedge | Does this leg protect the total script? | Judge by portfolio drawdown, not single-leg comfort |
| No-trade | Are both sides poor or information missing? | Preserve capital |

## 3. Decision Chain

Run in this exact order:

1. **Script**: What larger path is being tested? Example: crypto leads risk-off, Nasdaq follows; gold protects macro shock; crypto equities underperform BTC.
2. **Cross-market confirmation**: Is the related market confirming or diverging? BTC weak while Nasdaq strong can be a signal; MSTR/CRCL weak when BTC is weak can amplify.
3. **Structure**: Break, reclaim, fakeout, range edge, EMA pressure, lower high, volume failure, or no structure.
4. **Liquidity/order flow**: Who is crowded? Where are stops? Has funding normalized? Is OI adding or flushing? Are aggressive flows coming from perpetuals or spot, and is price absorbing them?
5. **Positioning**: What is the right instrument and size for this phase? Should it be spot, small futures, hedge, or no position?
6. **Action**: add, reduce, hold, protect, wait, or rotate.
7. **Invalidation**: Which exact condition makes the plan wrong?

## 4. Strategy OS Check

For bigger swing or portfolio questions, run BJ's five-module planning sequence before the trade call:

- **Alpha hypothesis**: Is the edge from micro liquidity, macro/event flow, or relative-value/statistical mispricing?
- **Validation**: Has a similar setup worked historically? Reject ideas with poor stress behavior, weak Sharpe, or reward/risk below roughly 1:3.
- **Risk pricing**: Size by volatility and account risk, not by fixed notional or confidence alone.
- **Top-down entry**: HTF uses Wyckoff-style volume-price phase; MTF checks SMC premium/discount, order blocks, FVG, BSL/SSL; LTF waits for CHoCH/BOS or VWAP/POC entry.
- **Attribution review**: After exit, ask whether profit came from the hypothesis, beta lift, luck, or execution drift.

## 5. Funding, OI, And Time

Use funding and open interest as a fuel gauge:

- OI rising + funding very positive: crowded longs; watch downside wick/SSL instead of chasing the breakout.
- OI rising + funding very negative: crowded shorts; watch squeeze risk near obvious stops.
- OI flushing + funding turning negative: leverage cleaned; potential bottom/spot or coin-margined entry zone.
- OI falling while price rises and funding flips positive: likely short-cover, not fresh spot demand; avoid late chase.

Add CVD as a confirmation layer rather than a standalone signal:

- Price up + OI up + contract CVD up + spot CVD flat: derivatives are doing most of the work. This can sustain a squeeze when shorts remain trapped and structure is supportive, but it is not evidence of a durable spot-led bottom.
- Price up + OI down + spot CVD flat: short covering is the main engine. Do not assume new demand; reduce expectations as the forced-buying fuel is consumed.
- Price up + spot CVD up while funding stays calm: healthier spot-led demand and a more durable continuation candidate.
- Aggressive selling in CVD while price refuses to fall at support: passive absorption may be present; wait for structure/reclaim before treating it as an entry.

Never infer direction from one column. BJ's Telegram example combined four data blocks with funding, the chart structure, and the location of crowded stops. The conclusion was conditional: hold the stronger longs during a squeeze, cut lagging alts, and avoid pretending the squeeze proves a final bottom.

Use session timing as context, not prophecy: Asia can build range liquidity; Europe/New York can sweep the Asia high/low. BJ often prefers planned action around US close, before Asia noon, or after US open when liquidity has accumulated.

## 6. Similar Case Reasoning

When retrieving cases, compare:

- Same asset or correlated asset?
- Same setup type?
- Same crowding/liquidity condition?
- Same phase: pre-entry, add, reduce, or post-profit?
- Same portfolio context?
- What is different now: data, regime, volatility, or user risk capacity?

Use case similarity to structure thinking, not to copy a historical trade.

## 7. Output Template

Use this template unless the user asks for a different format:

```text
BJ-style read:
[1 paragraph diagnosis]

Similar evidence:
- [case_id timestamp] Similarity: ... Difference: ...

Decision chain:
- Script:
- Cross-market:
- Structure:
- Liquidity/funding:
- Positioning:
- Invalidation:

Reference plan:
- If ... then ...
- If ... then ...
- Size/risk:

Do not do:
- ...

Missing data that would change this:
- ...
```

## 8. Checkpoints

Before saying "add":

- Is the original logic confirmed rather than just price moving?
- Is invalidation closer after adding?
- Is the user adding to a winner, or averaging a loser with no new evidence?
- Can the user handle the larger position emotionally?

Before saying "reduce":

- Has the move reached a liquidity pocket or crowded consensus?
- Is the remaining upside/downside worth the capital tie-up?
- Would reducing protect the core position from emotional exit?

Before saying "hold":

- Is the original invalidation still intact?
- Is the adverse move within expected path?
- Has cross-market evidence changed?
- If the thesis is a squeeze, are OI, funding, CVD, and spot participation still supporting the same mechanism?

Before saying "wait":

- Are both sides crowded or structurally unclear?
- Is current data insufficient?
- Would a better level or confirmation materially improve risk/reward?
