# Yekoi Risk And Positioning

Use this file to translate a structural read into a practical plan. The goal is not to maximize confidence; it is to make the trade survivable and falsifiable.

## First Split: Investment Or Trading

Before recommending action, identify which lane the user is in:

- **Investment**: longer timeframe, less screen time, spot-heavy, chooses assets with completed or credible higher-timeframe accumulation.
- **Swing trading**: uses daily/4H structure, waits for edges, sizes by stop distance.
- **Active futures trading**: requires precise entry, smaller size, strict invalidation, and awareness of fees/funding/liquidation.

Do not give an active-trading plan to a user who cannot monitor the trade.

## Position Sizing

Yekoi-style sizing starts from invalidation:

1. Identify structural invalidation first.
2. Measure the distance from entry to invalidation.
3. Choose max loss before choosing position size.
4. Reduce size if the stop is wide.
5. Add only after the market confirms, not because the position is losing.

Before adding, include the existing book: if pending orders would make total exposure too large, reject or delay the add even when the local setup is valid.

If the user cannot state max loss, give a framework instead of an order-like recommendation.

## Entry Rules

- Left-side entries are probes. They need small size and close structural invalidation.
- Right-side entries can be larger only after confirmation, such as successful test, LPS, SOW/LPSY, reclaim, or failed retest.
- Stage B entries are range trades. Use support/resistance and take profit more actively.
- Trend entries require trend confirmation; do not trade a range as if it has already become a trend.

## Add, Reduce, Exit

Add when:

- Price confirms the phase.
- Pullback volume shrinks after an SOS.
- Retest fails after a SOW.
- Risk can be moved closer without destroying the structure.
- A pre-set 1H/4H alert fires and the fresh chart still confirms the same phase; the alert itself is not confirmation.

Reduce when:

- Price reaches a range boundary in stage B.
- Effort increases but result weakens near resistance/support.
- A trend pauses and the position is oversized.
- The user's emotional state starts overriding the original plan.

Exit when:

- Structural invalidation triggers.
- A confirmed trend changes character.
- A breakout fails and returns into the range.
- The trade thesis depended on demand/supply that no longer appears.

## Futures And Leverage

Be conservative with futures:

- Avoid large leverage when invalidation is far away.
- Funding, open interest, and liquidation clusters can change execution risk.
- A good structural idea can still be a bad futures trade if the stop is too wide or the entry is mid-range.
- Never average down a futures position without a new structural confirmation.

## Mindset Controls

- Do not anchor to entry price. Anchor to structure.
- Profit giveback anxiety is not an exit signal unless structure changes.
- FOMO is often strongest at the worst location: mid-range breakout candle, late trend candle, or obvious resistance.
- If the user cannot tolerate a valid structural pullback, the size is too large.
- Write the entry logic before the order and let an AI/review checklist challenge missing conditions, historical mistakes, and position risk. AI is a process auditor, not a direction oracle.

## Output Format For Decisions

Use this compact plan:

- Lane: investment / swing / active.
- Bias: bull / bear / range / wait.
- Evidence: 3-5 structural and volume-price facts.
- Action: wait, probe, enter on confirmation, hold, reduce, exit.
- Position: size constraint and add rule.
- Invalidation: exact structural failure.
- Review trigger: when to revisit the plan.
