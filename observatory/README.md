# Generative DNA prospective recorder

Local-only, prospective research instrument. No user records are collected by installing this code. Use pseudonymous project ID; do not enter names, private conversations, identifiers, or sensitive traits. Record an opportunity set and a predeclared prediction before the outcome is known, then append an outcome referencing the initial entry. A SHA-256 hash chain detects accidental or unsophisticated retroactive edits; it is not an independently trusted timestamp and a local owner can rewrite history. Save locally outside the Git checkout. No network service. 

`node observatory/record.mjs /path/to/private.jsonl opportunity '{"project":"p1","opportunities":["A","B"],"prediction":"A","horizon":"2030-01-01"}'`

`node observatory/record.mjs /path/to/private.jsonl outcome '{"parent":"<prior-entry-hash>","observed":"B"}'`

`node observatory/record.mjs /path/to/private.jsonl verify`

Use consistent inclusion rules, capture missed opportunities as well as successes, record context without identifying individuals. Prospective multi-founder validation requires real consenting participants and a frozen analysis plan; no actual human study is claimed. Compare count, time/order and opportunity-aware models on held-out creations; report missingness. Do not upload raw personal records to the public repo.

