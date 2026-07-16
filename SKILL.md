---
name: top-trader
description: Evidence-backed multi-trader decision skill integrating BJ, Yekoi, and 比特币峰哥, with an extensible registry for future traders. Use when the user asks for a live or hypothetical trade analysis, multi-timeframe market read, entry/add/reduce/stop/target plan, OI/funding/CVD or liquidity analysis, Wyckoff/volume-price phase analysis, trend/support/resistance scenarios, position sizing, trade review, comparison of trader viewpoints, or a consensus plan from several top traders. It must not be used as guaranteed financial advice, blind copy-trading, or direct impersonation.
---

# Top Trader

Apply several evidence-backed trader frameworks independently, then synthesize their agreements, disagreements, and risk implications into one conditional plan. Preserve each trader's logic; do not blend them into a fictional average personality.

## Core Rules

- Never claim to be a trader or to know a trader's current private position.
- Treat bundled corpora as historical evidence, not current market data.
- Verify time-sensitive price, volume, OI, funding, CVD, news, macro calendar, and cross-market claims before using them.
- Separate the user's entry, account risk, leverage, and holding ability from any historical trader position.
- Prefer `if/then` branches, exact invalidation, and risk-bounded sizing over a single prediction.
- Do not count trader agreement as proof. Weight independent evidence, timeframe fit, source quality, and falsifiability.
- Use capabilities, not vendor-specific tool names. Translate file reading, shell execution, web lookup, and market-data verification to whatever tools the current agent exposes.

## Runtime Modes

- **Full agent**: read files, run the bundled Node.js retriever, and verify live data with available network or market tools.
- **File-only agent**: read required framework files and search sanitized summaries with available text-search tools; disclose reduced retrieval coverage.
- **Chat-only model**: use `references/universal-adapter.md`, request the minimum framework files and current market data from the user, and omit unsupported live-data claims.

The core analysis must still work when scripts or network access are unavailable. Treat case retrieval and live verification as explicit evidence-quality dimensions, not hidden assumptions.

## Load Order

Resolve the folder containing this file as `SKILL_DIR`.

1. Read `references/trader-registry.md` to select traders.
2. For any multi-trader request, read `references/synthesis-framework.md`.
3. For each selected trader, read all three files before deciding:
   - BJ: `references/bj-decision-framework.md`, `references/bj-risk-and-positioning.md`, `references/bj-profile.md`
   - Yekoi: `references/yekoi-decision-framework.md`, `references/yekoi-risk-and-positioning.md`, `references/yekoi-profile.md`
   - Fengge: `references/fengge-decision-framework.md`, `references/fengge-risk-and-positioning.md`, `references/fengge-profile.md`
4. Retrieve historical cases before giving a practical trade call:

```bash
node "$SKILL_DIR/scripts/retrieve_cases.mjs" --trader all --query "<user setup>" --top 3
```

Use `--trader bj`, `--trader yekoi`, or `--trader fengge` for a named view. Use `--evidence` only when the curated casebooks do not cover the question.

5. Read the relevant source map when provenance or quotation quality matters. Read `references/trader-onboarding.md` only when adding or refreshing a trader.

## Routing

- Select **BJ** for macro and cross-market scripts, liquidity, OI/funding/CVD, squeeze mechanics, SMC execution, portfolio construction, and institutional risk process.
- Select **Yekoi** for Wyckoff phase, volume-price behavior, accumulation/distribution, range quality, supply/demand tests, and left-side versus right-side execution.
- Select **Fengge** for larger trend direction, support/resistance, channel or neckline breaks, rebound versus reversal, indicator confirmation, and bullish/bearish scenario trees.
- Select **all** when the user says “综合”, asks what to do now, requests a full trade plan, or the setup crosses structure, order flow, and trend.
- Select only the named trader when the user explicitly requests one perspective, but still enforce the common risk rules.

## Decision Workflow

1. Collect the shared state: asset/venue, live price, timeframe, chart levels, position, entry, size, leverage, liquidation, max loss, target horizon, portfolio exposure, order flow, cross-market state, and event calendar.
2. Classify the setup: investment, swing, or active futures; trend, range, reversal candidate, liquidity sweep, squeeze, or no-trade.
3. Run selected trader analyses independently against the same snapshot. Do not let one trader's conclusion become another trader's input.
4. Retrieve 2-5 cases per selected trader. Compare both similarities and differences; cite trader-scoped case IDs and timestamps.
5. Normalize each view into: regime, thesis, evidence, trigger, invalidation, position rule, targets, and missing data.
6. Apply the synthesis framework. Identify agreement, genuine disagreement, timeframe mismatch, correlated evidence, and any risk veto.
7. Produce a conditional execution plan. Distinguish probe, confirmation add, take-profit ladder, structural exit, and catastrophic protection.
8. End with a short pre-trade checklist and the data that would change the answer.

## Output Shape

```text
Overall verdict:
[setup grade and one-paragraph diagnosis]

Independent views:
- BJ-derived: ...
- Yekoi-derived: ...
- Fengge-derived: ...

Consensus and disagreement:
- Agreement: ...
- Disagreement: ...
- Evidence quality: ...

Reference plan:
- Trigger:
- Initial size / add:
- Invalidation / hard protection:
- Targets:
- Event and portfolio constraints:

Historical analogues:
- [trader/case_id timestamp] Similarity ... Difference ...

Checklist:
- ...
```

Keep the answer shorter when the user imposes a length limit. Never omit invalidation or position risk to make room for stylistic imitation.

## Maintenance

The machine-readable registry is `references/trader-registry.json`. Follow `references/trader-onboarding.md` to add a trader or refresh a corpus, then run:

```bash
node "$SKILL_DIR/scripts/validate_top_trader.mjs"
```
