# G18 — Source-aware numerical recurrence analysis

**Status:** executable and locally tested; no owner observation dataset has been imported. Raw data remain in private JSONL files outside the Git checkout.

G18 extends G17 without changing its JSONL format. It verifies the SHA-256 hash chain and preserves exact observed strings, including leading zeroes, separators and punctuation. The report includes source/capture coverage, UTC-hour counts, repeated strings and intervals, literal 3/6/9 appearances, and arithmetic relations among digit-only strings using BigInt. Free-text notes, context, interpretations and media references are never exported.

## Optional focal/control test

A focal/control comparison must explicitly declare `--match-mode exact|substring`; the CLI rejects comparisons that omit it. Use `exact` when the complete observed string must equal a target. Use `substring` only when literal containment is the intended, separately reported endpoint. The test shuffles focal/control labels within shared source_type × capture_method strata, preserves sample sizes and reports a weighted difference in hit rates with a two-sided Monte Carlo p-value and plus-one correction.

~~~sh
node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/G18-report.json --control /private/path/control.jsonl --pattern 369 --match-mode substring --permutations 10000 --seed 20261214
node observatory/numerical-observation-analysis.test.mjs
~~~

Both logs must contain all eligible sampled identifiers under the same capture rules and comparable exposure. The pattern must be specified before inspection. Strata not represented in both periods are excluded and reported. The permutation assumes exchangeability within strata; temporal, geographic or repeated-source clustering may require block/cluster permutation. This is an observational comparison, not a causal experiment. Multiple tested patterns require multiplicity correction.

The current repository contains synthetic tests only, not private Founder observations. A small p-value is evidence against the specified conditional null under sampling assumptions, not a causal or metaphysical conclusion.

The CLI refuses input/control/output paths inside the Git checkout. Hash chains detect ordinary edits but are not trusted external timestamps.
