# Generative DNA prospective recorder

Local-only, prospective research instrument. No user records are collected by installing this code. Use pseudonymous project ID; do not enter names, private conversations, identifiers, or sensitive traits. Record an opportunity set and a predeclared prediction before the outcome is known, then append an outcome referencing the initial entry. A SHA-256 hash chain detects accidental or unsophisticated retroactive edits; it is not an independently trusted timestamp and a local owner can rewrite history. Save locally outside the Git checkout. No network service. 

`node observatory/record.mjs /path/to/private.jsonl opportunity '{"project":"p1","opportunities":["A","B"],"prediction":"A","horizon":"2030-01-01"}'`

`node observatory/record.mjs /path/to/private.jsonl outcome '{"parent":"<prior-entry-hash>","observed":"B"}'`

`node observatory/record.mjs /path/to/private.jsonl verify`

Use consistent inclusion rules, capture missed opportunities as well as successes, record context without identifying individuals. Prospective multi-founder validation requires real consenting participants and a frozen analysis plan; no actual human study is claimed. Compare count, time/order and opportunity-aware models on held-out creations; report missingness. Do not upload raw personal records to the public repo.



## Numerical observations — private recorder

The separate [numerical observation recorder](numerical-observations.mjs) preserves recurring numerical sightings without normalizing their original form. It records an ISO-8601 observation time with explicit timezone, exact string (including leading zeros and punctuation), source type, capture method, optional context/note/owner interpretation, media reference and related tags.

All records are written to a local JSONL file **outside the Git checkout**. The recorder has no network access and does not upload photographs, video, number strings or notes. Do not commit the private JSONL or source media to this public repository. A hash chain detects accidental or ordinary edits, but it is not an independent timestamp or immutable external attestation.

Example:

```sh
node observatory/numerical-observations.mjs /path/outside/repo/numbers.jsonl add '{"observed_at":"2026-12-14T11:11:00-08:00","value":"11:11","source_type":"clock","capture_method":"direct","context":"Dashboard clock","owner_interpretation":"Personal note recorded at the time"}'
```

Supported source types: `clock`, `vehicle_plate`, `building_number`, `phone_number`, `receipt`, `address`, `route_identifier`, `document`, `screen`, `traffic_signal`, `other`.

Supported capture methods: `direct`, `photograph`, `video_frame`, `transcription`, `imported`.

Verify integrity:

```sh
node observatory/numerical-observations.mjs /path/outside/repo/numbers.jsonl verify
```

Generate descriptive counts without interpreting them:

```sh
node observatory/numerical-observations.mjs /path/outside/repo/numbers.jsonl stats
```

The summary counts exact strings, source types, capture methods and literal appearances of digits 3, 6 and 9. It does not infer causation, symbolism or metaphysical meaning. Preserve the Founder’s interpretation in its own field so subsequent research can compare the observation, context and interpretation without merging them.

Tests: `node observatory/numerical-observations.test.mjs`, also included in `node observatory/test.mjs`.


## G18 — source-aware numerical observation analysis

The companion [G18 analyzer](numerical-observation-analysis.mjs) consumes the existing G17 private JSONL format, verifies its hash chain and preserves exact numerical strings. It reports source/capture coverage, exact recurrence, recurrence intervals, literal digit presence and pairwise arithmetic relations. Free-text notes, context, interpretation and media references are deliberately omitted from the analysis output.

All inputs and optional output JSON must remain outside the repository. No personal observation records are stored here.

Descriptive analysis:

    node observatory/numerical-observation-analysis.mjs /private/path/observations.jsonl analyze /private/path/G18-report.json

Optional prospective focal/control test, with a predeclared literal substring:

    node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/report.json --control /private/path/control.jsonl --pattern 369 --permutations 10000 --seed 20261214

The control test compares pattern-hit rates within shared source_type × capture_method strata. It requires complete, comparably sampled logs; record-level exchangeability; a predeclared pattern; and appropriate multiplicity control. Temporal or location clustering can require block/cluster permutation. It is not a causal test.

Run synthetic tests:

    node observatory/numerical-observation-analysis.test.mjs

The test fixtures are generated in a temporary directory and deleted; they are not Founder observations.


## Traffic-signal observations — G31

The G17 recorder accepts the dedicated `traffic_signal` source type for the prospective [G31 seven-day observation pilot](../experiments/G31-seven-day-pattern-and-signal-observation-protocol.md). Record each signal head separately, use pseudonymous event/head tags, and keep intersection identities and precise locations private. Never record while driving or in a way that creates a road-safety risk. G31 is a protocol-only extension; no Founder observations are stored in this repository.

### G18 — Multi-target numerical family comparisons

The G18 analyzer supports a fixed comma-separated family of literal targets. Keep exact-field and substring matches separate:

    node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/exact-report.json --control /private/path/control.jsonl --patterns 111,112,113,311,116,611,119,911,118,818,828,898,136,137,999,35,36 --match-mode exact --permutations 10000 --seed 20261222

For the separate embedded-string outcome, use the same inputs with `--match-mode substring`. Exact mode requires the entire original value to equal a target; substring mode counts a target appearing inside a longer string. Leading zeros, punctuation and the original representation remain unchanged. The family-level comparison reports per-target hits as descriptive results; token-specific significance requires a separate multiple-testing plan.

The focal and control logs must contain all eligible number-bearing observations under the same capture rules, not only target matches. Both logs and all output JSON remain outside the Git checkout. See [G32](../experiments/G32-predeclared-number-family-frequency-protocol.md).



## G34 — clock-display probability baseline

[G34 protocol](../experiments/G34-111-1111-observation-protocol.md) separates clock-time sampling from ambient number observations. The calculator [G34-clock-baseline.mjs](G34-clock-baseline.mjs) gives the per-check probability, expected count, probability of at least one target check, and 50% / 95% sample-size thresholds for a fixed 12-hour or 24-hour digital display.

Run:

~~~sh
node observatory/G34-clock-baseline.mjs 12h 365 1,5,10,20
node observatory/G34-clock-baseline.mjs 24h 365 1,5,10,20
node observatory/G34-clock-baseline.test.mjs
~~~

The model assumes independent, uniform sampling over the 1,440 minute-of-day slots and a fixed display format. It is not a schedule generator, observation collector or inferential test of actual field data. Do not use it for routine or target-conditioned checks, or as a probability model for licence plates, receipts, addresses or other ambient numeric sources. The calculator's tests use synthetic deterministic inputs only; no Founder data is involved.
