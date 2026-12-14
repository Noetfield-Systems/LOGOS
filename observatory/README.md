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

Supported source types: `clock`, `vehicle_plate`, `building_number`, `phone_number`, `receipt`, `address`, `route_identifier`, `document`, `screen`, `other`.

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
