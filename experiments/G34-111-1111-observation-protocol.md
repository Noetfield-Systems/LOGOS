# G34 — Exact-string observation protocol for 111, 1111 and 11:11

**Protocol version:** 2.0 · 30 December 2026  
**Status:** Prospective design plus deterministic clock-baseline calculator; not preregistered, not field-executed, and no observation result is claimed.  
**Research note:** [R027 — 111 and 1111](../research/27-111-and-1111.md)  
**Canonical ambient-observation instrument:** [G17/G18](../observatory/README.md)  
**G34 clock model:** [Calculator](../observatory/G34-clock-baseline.mjs) · [Tests](../observatory/G34-clock-baseline.test.mjs)  
**Non-duplication rule:** G34 is a separate protocol. Do not alter the frozen G32 target family, reuse a G32 receipt as a G34 receipt, or merge clock-time and ambient-number outcomes.

## 1. Research objective

G34 separates two different observation processes:

- **G34-A — clock-display sampling:** how often a person sees the display 11:11 when checking a continuously running digital clock at prospectively randomized times.
- **G34-B — ambient repdigit observations:** how often exact strings 111 and 1111 occur in sampled number-bearing sources such as receipts, signs, licence plates or documents.

These streams have different sampling frames and different null models. They must be analyzed separately. The clock-time base rate must never be applied to receipts, vehicle identifiers or other ambient numbers.

G34 is an observational measurement project. It does not directly test angels, manifestation, intention acting on matter, consciousness-mediated collapse, nonlocal information or a physical “number energy.”

## 2. Frozen representations and target set

The primary exact-string targets are:

\[
T_{G34}=\{\texttt{"111"},\texttt{"1111"},\texttt{"11:11"}\}.
\]

Preserve the exact observed string, including punctuation, leading zeros, separators and case where relevant.

| Observed string | G34 treatment |
|---|---|
| **111** | Ambient numeric target A; exact three-character string. |
| **1111** | Ambient numeric target B; exact four-character string. |
| **11:11** | Clock-display target C; exact clock-time string. |
| **1:11, 01:11, 0111** | Distinct strings; not primary matches. |
| **11/11** | Date-like string; not a clock-time match. |
| **1111.0, 1,111, 11 11** | Distinct formats; not exact matches. |

The primary endpoint uses exact-field matching. Substring matching is secondary and reported separately because 111 is contained inside 1111; one field containing 1111 can therefore produce two substring hits, but it is still one observed field. Those overlapping matches are not independent sightings.

No primary matching operation may strip punctuation, remove leading zeros, reverse digits, parse dates, reformat a clock reading or apply arithmetic transformations.

## 3. G34-A — clock-display sampling

### 3.1 Correct sample space

A minute-resolution digital clock has 1,440 minute slots in an ordinary 24-hour day.

- A 24-hour display contains one 11:11 slot per day.
- A 12-hour display contains two 11:11 slots per day: a.m. and p.m.

If each check time is selected independently and uniformly from all 1,440 minute-of-day slots, with the display format held fixed:

\[
p_{24h}=\frac{1}{1440},\qquad
p_{12h}=\frac{2}{1440}=\frac{1}{720}.
\]

For \(N\) independent random checks with a constant per-check probability \(p\):

\[
P(K\ge1)=1-(1-p)^N,\qquad E[K]=Np.
\]

This is the probability of **looking at the clock during a target minute**. It is not the probability that the clock displays 11:11 at some point during the day; the clock necessarily passes through that time once or twice per day.

### 3.2 Reproducible baseline results

For 365 days under the assumptions above:

| Random checks/day | Total checks | 12-hour expected hits | 12-hour \(P(K\ge1)\) | 24-hour expected hits | 24-hour \(P(K\ge1)\) |
|---:|---:|---:|---:|---:|---:|
| 1 | 365 | 0.507 | 39.79% | 0.253 | 22.40% |
| 5 | 1,825 | 2.535 | 92.09% | 1.267 | 71.86% |
| 10 | 3,650 | 5.069 | 99.37% | 2.535 | 92.08% |
| 20 | 7,300 | 10.139 | 99.996% | 5.069 | 99.37% |

Independent random checks needed to reach at least a 50% or 95% probability of seeing one target display:

| Display format | 50% threshold | 95% threshold |
|---|---:|---:|
| 12-hour | 499 checks | 2,156 checks |
| 24-hour | 998 checks | 4,313 checks |

### 3.3 Calculator and test commands

The deterministic calculator is implemented without external dependencies:

~~~sh
node observatory/G34-clock-baseline.mjs 12h 365 1,5,10,20
node observatory/G34-clock-baseline.mjs 24h 365 1,5,10,20
node observatory/G34-clock-baseline.test.mjs
~~~

The calculator returns per-check probability, expected hits, probability of at least one hit, and sample-size thresholds. Its tests validate both display formats, annual detection probabilities, threshold counts and invalid-input handling.

**Implementation boundary:** this calculator is a theoretical baseline, not an observation collector, random-schedule generator, preregistration gate, binomial test of field results or proof that a real person's checks were random.

### 3.4 Clock sampling rules

A valid clock sample requires:
1. A fixed display format (12-hour or 24-hour) and fixed minute resolution.
2. A schedule sampled independently of the target time and not chosen after noticing a near-match.
3. Every scheduled attempt retained, including missed checks, unavailable displays and late checks.
4. Planned check time and actual check time recorded separately.
5. Time zone and UTC offset retained so daylight-saving transitions can be identified.
6. No target-conditioned reminders, intentional clock checking at 11:11, or retrospective reconstruction of checks.
7. A predeclared handling rule for daylight-saving transition days. The current calculator assumes 1,440 ordinary minute slots; exclude local transition days or use a separately specified day-specific denominator.

A routine of looking at the clock at habitual times is not an independent uniform random sample. If someone checks more often at lunch, before meetings or after notifications, the uniform model does not apply without a sampling model for that behaviour.

A future clock collector should record one row for every scheduled check, with at least: study ID, attempt ID, planned timestamp, actual timestamp or missed-attempt code, time zone/offset, display format, exact displayed value and protocol deviation. This attempt log is not yet implemented as a G34 field instrument. It must remain local and private.

## 4. G34-B — ambient number-bearing sources

### 4.1 No universal probability for 111 or 1111

Under an illustrative uniform sample space of positive four-digit integers from 1000 through 9999:
- exactly 1111 is one of 9,000 possible integers, so its probability is \(1/9000\);
- the nine four-digit repdigits from 1111 through 9999 represent \(9/9000=1/1000\).

For comparison, in a uniform sample space of positive three-digit integers from 100 through 999, exactly 111 is one of 900 possibilities (1/900), and all nine three-digit repdigits represent 9/900 (1/100).

These are mathematical baselines for uniform draws from artificial sample spaces only. They are **not** default probabilities for licence plates, receipts and prices, addresses, phone or account identifiers, route numbers, odometers, dates, clocks or documents.

Real-world sources have their own generation rules, ranges, formats, exclusions, geographic constraints, pricing conventions and selection effects. Unless those rules are known and modelled, G34 must not use \(1/9000\), \(1/1000\), or an assumed uniform distribution as the ambient-source null model.

### 4.2 Sampling and denominators

For each declared source class, define before collection:
- what qualifies as an eligible number-bearing opportunity;
- which part of a source constitutes the observed field;
- whether all fields are sampled or only a defined subset;
- capture method and sampling effort;
- rules for unreadable, missed or partially visible sources;
- how repeated exposure to the same object/source is identified without retaining private identifiers.

The record stream must include non-target values under the same inclusion rules. A dataset containing only target sightings has no valid denominator and cannot estimate an encounter rate.

Keep sources separate unless a defensible common-generating model justifies pooling. A licence-plate series and receipt total are not interchangeable just because they contain digits.

### 4.3 Analysis tiers

- **Tier 1 — exact descriptive counts:** count exact 111 and exact 1111 separately by predeclared source/capture class.
- **Tier 2 — substring description:** report embedded occurrences separately, with overlap diagnostics. Never merge them with exact-field matches.
- **Tier 3 — source-specific statistical comparison:** allowed only when the source-generation or matched-control process is specified, the full opportunity denominator is available, and the dependence structure is addressed.
- **Tier 4 — causal or non-ordinary interpretation:** not tested by G34. It requires a different hypothesis, prospective blinded design, leakage audit, an explicit likelihood model and independent replication.

Do not derive a significant family result and then claim that every token is independently enriched. Token-specific claims need a predeclared multiplicity plan.

## 5. Data integrity, privacy and non-independence

G34-B should reuse the existing local-only G17 recorder and G18 descriptive analyzer. Do not create a second raw ambient-observation store. G34-A clock attempts need their own future attempt-level schema because missed checks are sampling-effort records, not ordinary positive G17 sightings.

All raw JSONL, manifests, media, screenshots and analysis outputs must remain outside the Git checkout. Do not commit complete phone numbers, account identifiers, addresses, licence plates, exact routes, third-party messages or identifiable source records. Use pseudonymous source tags and retain only the minimum private context needed for analysis.

Repeated checks of the same clock, the same receipt, the same vehicle, a repeated route or a time-clustered observation stream may be dependent. Source-type × capture-method stratification alone does not remove temporal, spatial or repeated-source clustering. If independence/exchangeability cannot be justified, keep the output descriptive or use a predeclared block/cluster method.

## 6. Preregistration and implementation status

The G32 manifest/receipt/closeout tool is explicitly G32-specific. Do not invoke it for G34, edit its frozen target family, or label a G32 receipt as G34.

A G34-specific registration gate remains to be implemented and tested before confirmatory ambient focal/control inference. At minimum, it must freeze:
- protocol version and study ID;
- target literals and their digest;
- exact/substring matching definitions;
- source classes and eligibility rules;
- for clock sampling, display format, random schedule-generation method, minute-slot sample space and missed-attempt handling;
- window dates, timezone, exposure definitions, effort limits and stopping rule;
- primary outcome and multiplicity plan;
- dependence assumptions, exclusion rules and analysis-code revision.

For G34-A, the fixed mathematical clock baseline can be evaluated without G32. Any claim that observed results depart from the baseline still requires the complete predeclared attempt log and a separately validated analysis method.

For G34-B, no confirmatory test is valid until the source-specific denominator and appropriate null model are justified.

## 7. Reporting requirements

Every G34 report must state:
- which stream was analysed (clock or ambient);
- exact target and display representation;
- observation window, effort and all scheduled/eligible attempts;
- target counts and non-target counts;
- source/capture strata and exclusions;
- missingness, missed attempts and protocol deviations;
- whether the comparison is descriptive or inferential;
- probability model and each assumption used;
- uncertainty intervals and multiplicity correction, if inferential;
- repeated-source and temporal/spatial dependence diagnostics;
- all null and negative findings.

A p-value or low model probability does not establish an external message, causal process, manifestation effect or physical energy mechanism.

## 8. Execution status

| Gate | Current status |
|---|---|
| Exact strings and non-normalization rule | Complete |
| Clock 12h/24h base-rate derivation | Complete |
| Deterministic clock-baseline calculator | Implemented |
| Calculator tests | Implemented and passed locally |
| Clock attempt-level data collector / schedule generator | Not implemented |
| Ambient source-specific sampling plan | Not set |
| G34-specific machine-verifiable preregistration / closeout | Not implemented |
| Observation windows and complete attempt logs | None supplied |
| Preregistration | Not performed |
| Field analysis | Not run |
| Statistical or causal findings | None |

**No personal observation data were imported, inferred or published.** G34 v2 is an upgraded design and a tested mathematical baseline calculator; it is not an executed human observation study.
