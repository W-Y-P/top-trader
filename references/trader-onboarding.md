# Trader Onboarding And Refresh Contract

Use this contract when adding another trader or refreshing an existing corpus. A trader is eligible only when there is enough attributable evidence to infer repeated decision patterns; a tutorial or a few second-hand summaries are not sufficient.

## Required Bundle

For trader ID `<id>` using lowercase letters, digits, and hyphens, add:

- `references/<id>-profile.md`: supported identity, strengths, weak surfaces, and impersonation boundary.
- `references/<id>-decision-framework.md`: sequential decision process and setup classifications.
- `references/<id>-risk-and-positioning.md`: sizing, entry, add/reduce, stop, and portfolio rules.
- `references/<id>-case-schema.md`: casebook fields and evidence-use rules.
- `references/<id>-source-map.md`: platforms, accounts/channels, coverage dates, extraction method, and fidelity limits.
- `references/<id>-corpus-manifest.json`: generation metadata and row counts.
- `references/<id>-casebook.jsonl`: curated high-signal cases.
- `references/<id>-evidence-index.jsonl`: broader tagged evidence.
- `scripts/retrievers/<id>.mjs`: trader-specific query tagging and retrieval scoring, exporting `retrieveCases`.

Optional concept notes may be added when videos or courses provide terminology not captured in the decision framework.

## Registry Changes

1. Add the trader to `references/trader-registry.json` and `references/trader-registry.md`.
2. Add the retriever import and display name to `scripts/retrieve_cases.mjs`.
3. Add required-file and smoke-query coverage to `scripts/validate_top_trader.mjs`.
4. Add routing language and load paths to `SKILL.md` only when the trader contributes a genuinely distinct evidence surface.

## Evidence Standards

- Preserve source identity, timestamp, platform URL when available, and extraction method.
- Separate direct posts, OCR, machine transcripts, titles, and second-hand summaries by origin.
- Weight repeated, generative decision patterns above memorable one-off calls.
- Keep marketing, reactions, PnL celebration, and low-context chat out of the core casebook.
- Never infer a current position from historical text.
- Avoid exact quotations from OCR or machine transcription unless manually verified.
- Keep full raw exports and private-source evidence outside the public skill repository.
- Before publishing, remove local paths, credentials, account/channel IDs, author identifiers, source URLs, message IDs, and full raw messages.
- Publish only the minimum sanitized summary needed for retrieval, together with tags, synthetic IDs, generalized origin, and date-level provenance.

## Refresh Existing Trader

Replace the casebook, evidence index, manifest, and source map together. Update profile/framework files only when new evidence adds or contradicts a repeated pattern. Keep stable case IDs where possible. Run `scripts/sanitize_public_corpus.mjs` on staged JSONL files, inspect the diff, then run the full validator and representative retrieval queries before publishing.
