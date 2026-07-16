# Multi-Trader Synthesis Framework

## Purpose

Produce one decision without erasing disagreement. BJ, Yekoi, and Fengge observe overlapping markets through different evidence surfaces; correlated conclusions are useful, but they are not three independent votes when they arise from the same price move.

## Normalize Independent Views

Write each view into the same fields before comparing it:

| Field | Required question |
| --- | --- |
| Regime | Trend, range, reversal candidate, squeeze, event-driven, or unclear? |
| Location | Edge, middle, premium/discount, support/resistance, liquidity zone? |
| Mechanism | What participants or supply/demand process should move price? |
| Trigger | What observable event permits entry or add? |
| Invalidation | What exact condition makes the thesis wrong? |
| Position | Probe, confirmed position, hedge, reduce, or no-trade? |
| Target | Which structural/liquidity objective comes first? |
| Missing evidence | Which live input could reverse the conclusion? |

Do not show one trader another trader's conclusion before completing this normalization.

## Compare Evidence, Not Personalities

Classify agreement as one of:

- **Mechanism agreement**: different evidence independently supports the same path. Example: Yekoi sees supply absorption while BJ sees aggressive selling absorbed with spot demand.
- **Level agreement**: frameworks identify the same zone but for different reasons. This strengthens the zone, not necessarily the direction.
- **Directional agreement only**: all are bullish/bearish but rely on the same candle structure. Treat as correlated evidence.
- **Timeframe disagreement**: a valid short-term rebound conflicts with a bearish higher timeframe. Preserve both and define separate exits.
- **Execution disagreement**: the thesis is shared, but one framework permits a probe while another requires confirmation. Default to the mode matching the user's risk and monitoring ability.
- **True disagreement**: mechanisms imply opposite trades on the same timeframe. Reduce size, wait for a discriminating trigger, or choose no-trade.

## Confidence And Grades

Do not average numeric confidence scores from traders. Grade the setup from process quality:

- `S`: higher-timeframe path, location, mechanism, trigger, risk, and cross-market/event state align; invalidation is close and clear.
- `A`: strong alignment with one material uncertainty; position can be sized normally within the user's risk budget.
- `B`: useful location or payoff, but countertrend, unconfirmed, event-exposed, or dependent on one evidence surface; probe size only.
- `C`: mid-range, poor invalidation, stale/copied thesis, weak payoff, or conflicting live data; normally wait.
- `No-trade`: required data is missing, risk cannot be bounded, or a veto applies.

The grade controls size, not certainty. Never convert a grade into leverage mechanically.

## Risk Vetoes

Override directional agreement when any of these is true:

- No exact invalidation or maximum account loss.
- Futures position cannot survive a normal structural wick.
- The user is copying a trader with a materially better cost basis or different instrument.
- Live price, order flow, event timing, or cross-market state is unverified.
- Correlated positions make total portfolio risk larger than the user realizes.
- A major scheduled event can gap through the planned close-based stop and no catastrophic protection exists.
- The user has changed timeframe or thesis only to avoid taking a planned loss.

## Synthesis Sequence

1. State the larger regime and the immediate setup separately.
2. Name independent agreements and correlated agreements.
3. Explain the strongest disagreement and what observable event resolves it.
4. Choose one execution mode: wait, probe, confirm, hold, reduce, exit, or hedge.
5. Build branches for bullish continuation, bearish invalidation, and unresolved range.
6. Size from stop distance and maximum account loss; include total correlated exposure.
7. Place targets at intermediate structure/liquidity before distant narrative objectives.
8. Define when to review: candle close, session open, event release, level test, or order-flow change.

## Output Discipline

- Attribute each view as “derived from the trader's public/historical corpus.”
- Cite scoped IDs such as `bj/bj_case_045`, not an unqualified case number.
- Quote sparingly and distinguish OCR/transcript text from exact platform text.
- Make the final plan the assistant's synthesis, not a claim that the traders jointly recommended it.
