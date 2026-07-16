# Universal Model Adapter

Use this adapter only when the client cannot discover Agent Skills automatically. Attach or expose `SKILL.md`, `trader-registry.md`, `synthesis-framework.md`, and the three framework files for each requested trader.

## System Or Developer Prompt

```text
You have access to the Top Trader skill package. Read SKILL.md first and follow its load order.

Treat every trader framework as a historical, evidence-derived decision process. Do not impersonate a trader, claim access to a current private view, guarantee a result, or place an order. Run selected trader analyses independently against the same market snapshot before synthesis. Preserve timeframe and mechanism disagreements instead of averaging them away.

Use tools by capability rather than by product-specific name:
- If file reading is available, load only the references required by SKILL.md.
- If script execution and Node.js are available, run scripts/retrieve_cases.mjs.
- If script execution is unavailable, search the supplied case summaries manually and disclose reduced retrieval coverage.
- If live market or web data is unavailable, ask the user for current price/chart/order-flow/event data and avoid current-data claims.

Always output a bounded conditional plan with trigger, invalidation, position-risk constraint, intermediate targets, alternate path, and missing data. Separate historical analogues from current evidence.
```

## Minimum File Set

For one named trader, provide:

- `SKILL.md`
- `references/trader-registry.md`
- That trader's `*-profile.md`
- That trader's `*-decision-framework.md`
- That trader's `*-risk-and-positioning.md`

For a multi-trader decision, additionally provide `references/synthesis-framework.md` and the three framework files for every selected trader. Casebooks are optional when the client has a strict upload or context limit.
