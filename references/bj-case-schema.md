# BJ Public Case Schema

Each JSONL row contains a synthetic `case_id` or `id`, generalized `origin`, date-level `timestamp`, heuristic `score`, normalized tags and optional assets/themes/actions/setup type, plus a sanitized `case_summary`.

The public bundle deliberately omits source IDs, account/channel identifiers, URLs, local paths, author fields, and full raw messages. Retrieve cases before reasoning, compare similarities and differences, and do not treat a historical case as a current position.
