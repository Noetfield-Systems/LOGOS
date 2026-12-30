# G35 — Prospective 3–4 numeric-family observation study

**Protocol version:** 0.2 · 30 December 2026  
**Status:** Design draft only; not preregistered, not field-executed, and no results. A G35-specific machine-verifiable registration/closeout gate is not yet implemented.  
**Research note:** [R028 — The 3–4 numeric-pattern family](../research/28-the-3-4-numeric-pattern-family.md).  
**Canonical observation instrument:** Existing [G17/G18 private recorder and analyzer](../observatory/README.md).  
**Non-duplication rule:** G35 does not create a second recorder and does not alter the frozen G32 family, G32 protocol, G32 receipt or G32 analysis.

## 1. Research objective

G35 asks whether a **predeclared family of exact numerical strings** occurs at a different rate across prospectively sampled focal and control observation windows when source type, capture method, observation effort and dependence are handled consistently.

A separate descriptive workstream documents predeclared digit reversals and decimal-separator transformations. The study does not assume that a mathematical relation is a shared cause, that a repeated string is a message, or that a string carries physical energy.

## 2. Frozen candidate family

The current Founder-supplied literal set (expanded to version 0.2 before registration or field collection) is:

\[
F=\{34,43,113,311,114,411,3.13,3.14,4.13,314,413,144,441\}.
\]

The set is frozen for the first proposed G35 confirmatory period. Any additional value discovered after this version is approved must be dated and labelled exploratory; it cannot silently enter the primary outcome.

Preserve exact source representations. In particular:
- `3.14`, `4.13`, `314` and `413` are separate exact strings.
- `3:14` and `3.14` are different representations and different source types where applicable.
- Leading zeroes, punctuation, whitespace and surrounding text are never silently stripped for the exact-field endpoint.

## 3. Two distinct analysis streams

### 3.1 G35-A — exact-field family rate (proposed primary)

**Primary match:** the complete original G17 `value` field equals one member of F exactly. No reversal, punctuation removal, digital-root conversion, partial match or semantic interpretation is permitted in this endpoint.

**Secondary diagnostic:** literal-substring membership, reported separately. A long phone number, document ID or other identifier containing a target fragment is not an exact standalone encounter. Multiple substring hits in one exposure are dependent and must not be treated as independent events.

The unit is one eligible G17 exposure record, not every matching fragment within a single screen, receipt, document or transaction. Where several target strings appear in one source artifact, retain the original source/event grouping privately and report the clustering.

### 3.2 G35-B — structural-transform audit (descriptive until separately validated)

The following transformation families are fixed for the initial descriptive audit:

| Transformation | Predeclared relation |
|---|---|
| Digit reversal | `34↔43`, `113↔311`, `114↔411`, `314↔413`, `144↔441` |
| Decimal-separator removal | `3.13→313`, `3.14→314`, `4.13→413` |
| Reversal after decimal-separator removal | `3.14→314↔413←4.13` |
| Palindrome diagnostic | `3.13→313`; the normalized digit string reads the same in either direction |
| Digit-sum / digital-root | Calculate only on the explicitly defined digit-only representation; report as a derived modular property, not a new observed value |

These operations are deterministic transformations of strings. A reversal pair necessarily has the same digit sum; digital-root equality is therefore not an independent second match. Removing a decimal separator creates a derived digit sequence and does not make the original decimal value equal to the resulting integer.

G35-B must not generate a confirmatory p-value until a tested transform-aware analyzer, a suitable matched null model, and a separate preregistered primary endpoint exist. Until then, it is an arithmetic description only.

## 4. Sampling and exposure denominator

Use the existing G17 local-only numerical recorder. The JSONL file, private manifests, focal/control logs, closeouts, output JSON, source media and owner interpretations must remain outside the Git checkout.

Before collection, define:
- equal-duration focal and control windows;
- local time bands, weekdays and observation settings;
- eligible source types and capture methods;
- what constitutes one eligible exposure;
- how repeated exposures from the same source artifact, device, document, vehicle, location or time cluster are tagged;
- planned observation effort and maximum permitted effort difference;
- stopping rule and missingness handling.

Record every eligible number-bearing exposure under the inclusion rule, including non-target and unremarkable values. Do not record only sightings that contain a member of F; doing so removes the denominator.

Keep clock displays, decimal measurements, receipts, vehicle identifiers, public signage and document values in their source classes. Source/capture strata alone may not remove temporal, spatial or repeated-source dependence. If exchangeability cannot be justified, keep the result descriptive or implement a prospectively declared block/cluster design.

## 5. Outcomes and multiplicity

| Role | Outcome | Status |
|---|---|---|
| Primary | Difference in source/capture-stratified rate of exact-field hits to any member of F | Proposed for G35-A |
| Secondary | Literal-substring family-hit rate | Separate diagnostic; overlap allowed |
| Descriptive | Per-token counts, recurrence intervals, exact source strings, source/capture distribution and all non-target values | Required |
| Structural | Counts of the predeclared reversal and decimal-normalization relations | Descriptive until a validated transform-aware method exists |
| Optional phenomenology | Contemporaneous owner-reported meaning or felt salience, if voluntarily recorded | Separate first-person field; not inferred |
| Physical | Instrumented energy/frequency measurement with a specified physical signal and SI units | Not part of the current protocol |

The primary inferential claim, if later enabled, is one family-level comparison. It does not establish that each member of F is independently enriched. Per-token significance requires a separate multiplicity plan (for example, Holm correction) and should remain secondary. Do not keep trying new families or transformations after seeing which one yields the strongest result.

## 6. Analysis and implementation dependency

G18 already supports:
- G17 hash-chain verification;
- source/capture coverage and exact recurrence;
- pairwise relationships for digit-only integer strings, including digit reversal and equal digital root;
- multi-target exact-field and literal-substring matching;
- source/capture-stratified focal/control permutation when a valid registration gate and closeout are supplied.

However, the current G18 confirmatory gate is explicitly **G32-specific**. G35 must not pass a G35 manifest through the G32 gate or reuse a G32 receipt. Before confirmatory inference, implement and test a G35-specific registration/closeout adapter and an explicit G18 integration path that validates:
1. protocol and version;
2. frozen target and transformation-set hashes;
3. source/capture eligibility and matched sampling windows;
4. private focal/control log hashes and G17 hash chains;
5. capture completeness, actual effort, missingness and stopping rule;
6. observation-level cluster handling;
7. primary endpoint and multiplicity plan;
8. a hash-only repository receipt committed before both observation windows.

Until that dependency is implemented, G18 descriptive analysis may be used for private exploratory review, but no G35 confirmatory p-value or field result may be claimed.

## 7. Privacy and safety

- Do not upload private Founder observation JSONL, personal notes, transaction/order identifiers, full telephone numbers, licence plates, exact addresses, precise route/location data or source media.
- Use pseudonymous source/event tags in owner-held logs; keep the mapping outside the public repository.
- The hash chain helps detect ordinary edits; it is not a trusted external timestamp authority.
- Never collect or interact with a device while driving or in another unsafe situation.
- A public receipt, if eventually required, contains hashes and protocol metadata only—not target sightings or private logs.

## 8. Interpretation rules

A higher family-hit rate under a defensible design would indicate a difference relative to the specified sampling and null model. It would not, by itself, establish:
- an external message or intention;
- a universal meaning for the numbers;
- a physical energy or frequency;
- a shared informational field;
- a quantum-mechanical process;
- a causal mechanism.

A null result does not erase a first-person experience or its reported meaning. It constrains only the predeclared statistical claim.

## 9. Execution status and gates

| Gate | Status |
|---|---|
| Candidate family and transformation list documented | Complete for exploratory R028 |
| Exact-field and substring endpoints distinguished | Complete in protocol draft |
| G17/G18 remain canonical instruments | Complete |
| G35-specific preregistration / closeout adapter | Not implemented |
| G18 transform-aware confirmatory analysis | Not implemented |
| Study windows, source classes and sampling schedule frozen | Not done |
| Private focal/control data collected | None supplied |
| Preregistration | Not performed |
| Field analysis | Not run |
| Statistical, physical-energy or causal result | None claimed |

**Decision:** G35 is a research design, not an executed experiment. Do not report results until the implementation dependency, study registration and prospective collection gates are complete.


## 10. Version 0.2 amendment — 144 and 441

On 30 December 2026, the Founder identified 144 as especially important and 441 as an occasional related value. They are added as two separate exact-field literals and as a predeclared reversal pair. The pair is mathematically distinctive in several exact ways: 144=12²=F₁₂; 441=21²; both have digit sum 9 and digital root 9; and 441−144=297=9×33. The equal digit sum/root is mechanically implied by digit reversal and is not counted as independent evidence. The square and Fibonacci properties are arithmetic classifications, not evidence of an energetic mechanism.

This amendment predates G35 preregistration and field collection. No prior G35 results exist to be reanalysed. Freeze version 0.2 before preparing any manifest; after registration, any further target change requires a new version/study ID and must not overwrite the sealed family.
