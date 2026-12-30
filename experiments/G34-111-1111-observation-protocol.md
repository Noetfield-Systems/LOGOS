# G34 — Prospective observation protocol for 111, 1111 and 11:11

**Status:** Protocol proposal only · 30 December 2026  
**Related research:** [R027 — 111 and 1111](../research/27-111-and-1111.md)  
**Canonical recorder/analyzer:** [G17/G18](../observatory/README.md)  
**Non-duplication rule:** Do not alter the frozen G32 target family or treat G34 as an extension of G32's primary endpoint.

## 1. Question

In a prospectively and consistently sampled stream of eligible number-bearing observations, do the exact forms 111, 1111 and the clock string 11:11 occur at different rates across matched observation windows after accounting for exposure, source type, capture method and observation effort?

This is a descriptive/observational question. It is not a direct test of angels, manifestation, consciousness, nonlocal information or a physical field.

## 2. Frozen target strings and representations

The G34 target set is exactly:

\[
T_{G34}=\{\texttt{"111"},\texttt{"1111"},\texttt{"11:11"}\}.
\]

Preserve the original G17 value exactly. In particular:
- 111 is not 1111;
- 11:11 is a clock-time string and is not the integer 1111;
- 1:11, 01:11, 0111, 11/11, 1111.0, 1,111 and 11 11 are not exact matches to any target above;
- do not strip punctuation, remove leading zeros, reverse digits, parse dates or convert formats in the primary analysis.

Any transformed or normalized analysis is exploratory and must have its own frozen rule, target set and report.

## 3. Outcomes

1. **Primary descriptive outcome:** exact-field occurrence count and rate for each target literal, by source type and capture method.
2. **Primary confirmatory family outcome (only after compatible preregistration implementation):** exposure-level indicator that an eligible record exactly equals at least one frozen target literal.
3. **Secondary outcome:** literal-substring match rate, reported separately. The token 111 is contained in 1111, so a single value 1111 may match both literals in substring mode. This overlap must not be interpreted as two independent sightings.
4. **Exploratory:** time-of-day patterns, recurrence intervals, contextual co-occurrence, alternative formatting transformations and owner interpretation. These must not be promoted to confirmatory results.

Do not infer that each token is individually enriched from a family-level result. Token-specific tests require a declared multiplicity plan.

## 4. Sampling and exposure denominator

A valid rate requires the full set of eligible opportunities, including all non-target values.

Before collection, specify:
- equal-duration focal and control windows;
- date/time bounds with explicit timezone;
- the sampling schedule and observation settings;
- allowed source types and capture methods;
- what counts as one eligible number-bearing exposure;
- how missed opportunities and unavailable views are recorded;
- an observation-effort ceiling and stopping rule.

For clock displays, do **not** check the clock only when expecting 11:11. Use predeclared scheduled or randomized observation times across the day and preserve every sampled time display, including non-target readings. For plates, receipts, documents or other sources, use the same inclusion and capture rules during both windows.

The focal and control periods must be comparable in exposure and opportunity. If only target matches are written down, there is no denominator and no valid encounter-rate estimate.

## 5. Source strata and independence

Retain G17 source_type and capture_method unchanged. At minimum, report:
- clock;
- vehicle plate;
- receipt;
- address/building number;
- document/screen;
- route identifier;
- other, with a predeclared category rule.

Do not publish or store complete phone numbers, account identifiers, private addresses, exact routes, vehicle identities, third-party messages or sensitive personal details. Prefer a short pseudonymous event/source tag where needed.

Records from the same clock, display, document, route, location or tightly clustered time period may be dependent. G18's ordinary source-type × capture-method stratification does not by itself remove temporal, geographic or repeated-source dependence. If clustering is present, use a defensible block/cluster design or report the comparison as descriptive rather than inferential.

## 6. Analysis path and known implementation gap

Use the existing local-only G17 recorder and G18 analyzer. Do not create another raw-observation store. Keep all JSONL, media and analysis outputs outside the Git checkout.

The analyzer already supports:
- exact-field matching;
- literal-substring matching;
- multi-target strings;
- pairwise target overlap diagnostics.

The current G18 confirmatory CLI requires manifest and closeout paths and labels those paths as G32-specific. This G34 note does not claim that a G34-specific machine-verifiable registration/closeout implementation exists. Before confirmatory focal/control inference, implement and test a G34-compatible protocol receipt and closeout gate, or explicitly limit the run to descriptive G18 output. Do not bypass the existing gate or relabel a G32 registration as G34.

A later implementation should freeze at least:
- protocol version and study ID;
- the three literal targets and their SHA-256 digest;
- exact/substring match definitions;
- focal/control window start and end;
- eligibility and exposure definitions;
- source/capture strata;
- missingness and exclusion rules;
- observation effort limits;
- stopping and multiplicity rules;
- code revision and deterministic analysis seed.

## 7. Reporting requirements

A complete report should include:
- raw count of all eligible records in each window;
- focal/control window duration and effort;
- target hits by exact literal;
- exact-field and substring results in separate tables;
- source/capture stratum counts and unmatched-stratum exclusions;
- repeated-source and clustering diagnostics;
- missingness, incomplete captures and deviations;
- uncertainty intervals and a predeclared statistical procedure if inferential analysis is eligible;
- complete negative/null outcomes, not just striking matches.

A p-value does not establish a causal mechanism. The G18 exchangeability assumption must be justified at the unit of analysis; record-level shuffling is not appropriate when observations are clustered.

## 8. Privacy and safety

- Keep raw G17 JSONL, photographs, screenshots and media in a private local directory outside the repository.
- Do not commit owner-specific observation data or identifiers to LOGOS.
- Do not record while driving or in a way that distracts from road safety.
- Do not capture another person's private records or messages without permission.
- Preserve contemporaneous personal interpretation in its own private field; never merge interpretation with the exact observed value.

## 9. Execution status

| Gate | Status |
|---|---|
| Target literals frozen in this protocol | Complete |
| Exact and substring outcomes separated | Complete |
| G17/G18 reuse specified | Complete |
| G34-specific machine-verifiable registration/closeout | Not implemented |
| Observation windows | Not set |
| Focal/control records | None supplied |
| Preregistration | Not performed |
| Analysis | Not run |
| Findings | None |

**No Founder observation data were imported or inferred for this protocol.** G34 is a design specification, not an executed experiment or a claim that these numbers occur above chance.
