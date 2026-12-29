# G18 — Source-aware numerical recurrence analysis

**Status:** executable and synthetic-test validated; no owner observation dataset has been imported. Raw data, private manifests and closeouts remain outside the Git checkout.

G18 extends G17 without changing its JSONL format. It verifies the SHA-256 hash chain and preserves exact observed strings, including leading zeroes, separators and punctuation. The report includes source/capture coverage, UTC-hour counts, repeated strings and intervals, literal 3/6/9 appearances, and arithmetic relations among digit-only strings using BigInt. Free-text notes, context, interpretations and media references are never exported.

## Descriptive analysis

A descriptive report does not require a G32 manifest and does not produce an inferential p-value:

```sh
node observatory/numerical-observation-analysis.mjs /private/path/observations.jsonl analyze
```

## Confirmatory focal/control comparison

Every focal/control comparison must explicitly declare `--match-mode exact|substring`, `--manifest` and `--closeout`. There is no implicit scoring mode and no confirmatory permutation without a sealed G32 manifest and complete G32 closeout.

Use `exact` when the complete observed field must equal a target literal. Use `substring` only when literal containment is the predeclared endpoint. Substring matching allows multiple target literals to match one exposure; the protocol records this dependence and does not assume target independence.

Example after completing G32 registration and closeout:

```sh
node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/G18-report.json \
  --control /private/path/control.jsonl \
  --manifest /private/G32-manifest.json \
  --closeout /private/G32-closeout.json \
  --patterns 111,112,113,311,116,611,119,911,118,818,828,898,136,137,999,35,36 \
  --match-mode exact --permutations 10000 --seed 20261222
node observatory/numerical-observation-analysis.test.mjs
```

The integrated pre-registration gate validates target-set and rule hashes, the hash-only Git receipt and its commit time, both planned windows, all observed/recorded timestamps, closeout exposure totals, raw log hashes, capture-completeness attestation, actual observation effort and exact source/capture-stratum coverage. A failed check aborts before the permutation p-value is calculated.

The report also includes target-dependence diagnostics: literal containment pairs, multi-target exposure counts/rates, and pairwise co-occurrences in focal and control logs. No independence assumption or default scalar `rho` is imposed.

For the prepare/seal/closeout lifecycle, see [G32 — Predeclared number-family frequency and context analysis](../experiments/G32-predeclared-number-family-frequency-protocol.md) and [G32 pre-registration utility](G32-preregistration.mjs).

A complete-capture flag is an operator attestation; software cannot independently observe omitted real-world encounters. Git commit history supplies repository provenance, not a trusted timestamp authority. The permutation remains an observational focal/control comparison and requires exchangeability within the registered strata; temporal, source, geographic or repeated-source clustering may require a registered block/cluster design.

The current repository contains synthetic tests only, not private Founder observations. No field result, causal claim or metaphysical mechanism is inferred from synthetic tests.
