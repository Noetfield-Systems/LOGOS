# G32 — Predeclared number-family frequency and context analysis

**Status:** Prospective protocol draft; not preregistered or executed. No Founder observation data imported and no results.  
**Research note:** [R025 — Number families, 35–36 and 136–137–999](../research/25-number-families-35-36-136-137-999.md).  
**Canonical instrument:** Existing G17 local-only recorder and G18 analyzer.

## 1. Research question

Do the Founder-selected number strings occur in a prospectively sampled stream of eligible numeric observations at a rate that differs between matched observation windows, after preserving source type, capture method, observation effort and complete non-target records?

The predeclared target family for this protocol is:

\[
T=\{111,112,113,311,116,611,119,911,118,818,828,898,136,137,999,35,36\}.
\]

The list is fixed for the primary analysis. Additional strings discovered later may be logged, but must be labelled exploratory and evaluated in a later confirmatory period.

## 2. Two different match definitions

Never merge these into one endpoint:

1. **Exact-field match (primary):** the complete G17 value field equals one of the predeclared target strings exactly. Leading zeros, separators and punctuation are preserved. For example, 035 is not an exact match for 35.
2. **Literal-substring match (secondary):** a G17 value field contains one of the target strings as a literal substring. For example, 137.035999177 contains the substrings 137, 35, 999 and 177 (the last is not a member of the primary target set). A substring match is not the same as encountering the standalone value. It can occur inside a longer telephone number, identifier or decimal constant and must be reported separately.

For both modes, preserve the original value and report which target token matched. Do not use digit reversal, arithmetic transformations, sums, approximate values or semantic associations as matches in the primary analysis.

## 3. Observation design

### 3.1 Prospective capture

Use the existing G17 local-only recorder. Store the JSONL file outside the Git checkout. For each eligible sampled number-bearing event, record:
- exact string, including leading zeros, separators, punctuation and decimal point;
- ISO-8601 timestamp with explicit timezone;
- source type and capture method;
- a pseudonymous source/event tag where useful;
- the owner's contemporaneous note or interpretation only in the designated private fields.

The observation stream must include eligible non-target values, not only surprising or target-number encounters. If only target matches are recorded, there is no denominator and no valid encounter-rate estimate.

### 3.2 Matched windows

Before the observation period, define equal-duration focal and control windows, local time bands, weekdays, observation settings and eligible source types. Keep recording effort comparable. The control window must use the same inclusion rules and source/capture strata as the focal window.

The owner should record the number and duration of each observation window in a separate private protocol log. Do not publish exact routes, intersections, addresses, phone numbers, identifiers or third-party information.

### 3.3 Source and capture strata

Keep source-type and capture-method categories separate. The G18 comparison uses shared source_type × capture_method strata; records in unmatched strata are reported as excluded rather than silently pooled. Do not change source classifications after seeing which category produced the most target hits.

## 4. Primary and secondary outcomes

- **Primary:** focal-minus-control difference in the source/capture-stratified rate of exact-field matches to any member of T.
- **Secondary:** the corresponding literal-substring family-hit rate.
- **Descriptive:** exact occurrence count per target number, recurrence intervals, source/capture distribution, date/time distribution, and all non-target eligible values.
- **Exploratory:** per-token clusters, digit reversals, arithmetic relations, contextual or interpretive links, and number families added after the protocol freeze.

Because there are 17 predeclared target strings, individual-token claims require multiplicity correction and should remain secondary unless a separate primary token is declared before collection. A significant family-level result does not mean every member of the family is independently enriched.

## 5. Analysis

Use the G18 analyzer with the predeclared target set and match mode. Example for the exact-field primary outcome:

    node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/G32-exact.json --control /private/path/control.jsonl --patterns 111,112,113,311,116,611,119,911,118,818,828,898,136,137,999,35,36 --match-mode exact --permutations 10000 --seed 20261222

Example for the separate substring analysis:

    node observatory/numerical-observation-analysis.mjs /private/path/focal.jsonl analyze /private/path/G32-substring.json --control /private/path/control.jsonl --patterns 111,112,113,311,116,611,119,911,118,818,828,898,136,137,999,35,36 --match-mode substring --permutations 10000 --seed 20261222

The G18 permutation test is observational and depends on exchangeability within shared source/capture strata. If observations are temporally clustered, repeated from the same source, or geographically clustered, use block/cluster permutation or another design that preserves that dependence. The number of permutations, seed, exclusions and code version must be retained. Do not treat individual records as independent if the sampling process makes them dependent.

The main output must report:
- focal and control total eligible records;
- total records and target hits in shared strata;
- records excluded due to unmatched strata;
- hit rates and the weighted rate difference;
- permutation p-value and uncertainty interval where implemented;
- per-target exact counts in both windows;
- window duration, observation effort and missingness from the separate private protocol log.

## 6. Controls and interpretation

The primary control is a matched observation window, not a hand-picked collection of numbers. Record exposure opportunities using the same rules in both windows. Do not compare a focal window with only selected control values.

The interpretation must distinguish:
- an increase in number-bearing exposure;
- a change in the types of sources encountered;
- a change in exact-string encounter rate;
- a change in substring matches in longer identifiers;
- a change in capture/recording effort;
- the observer's contemporaneous interpretation.

A result above the specified baseline supports only the tested family, windows, source categories and sampling design. It does not by itself establish why the values occur, what they mean, or whether a shared information field is involved. A null or inconclusive result does not erase the original first-person observations.

## 7. Privacy and safety

- Keep private logs and media outside the public repository.
- Do not enter or publish complete phone numbers, account numbers, private addresses, plate identifiers, precise travel routes or third-party messages.
- Use pseudonymous source tags and only the minimum contextual detail required for the private analysis.
- Never record while driving or in a way that creates a road-safety risk.
- Do not import another person's private records without their informed consent and an appropriate protocol.

## 8. Execution record

- Target family frozen in this protocol: yes.
- Exact and substring endpoints separated: yes.
- Observation windows: not set.
- Focal/control data: none.
- Preregistration: none.
- Analysis run: none.
- Results: none.

G32 is a prospective frequency-measurement protocol. It does not claim that the listed numbers are already statistically more frequent than comparable values.
