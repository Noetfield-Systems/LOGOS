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

The G34-A clock instrument now records one row for every scheduled check, including missed attempts, with study ID, attempt ID, planned timestamp, actual timestamp or missed-attempt code, IANA time zone, display format, exact displayed value and a tamper-evident hash chain. Its private schedule and log remain local. See the executable workflow in Section 9.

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






### Historical Phase-2 status note

The execution-status table and statements in Sections 3–8 record the project state when G34 v2 was published. They are historical snapshots, not the current implementation status. The later **G34 v3** section below supersedes any earlier statement that the clock collector, schedule generator or G34-specific preregistration/closeout had not been implemented.


---

# G34 version 3 — complete instrumented protocol

**Phase 3 implementation record · 30 December 2026**

G34 now has two executable but independent instruments. The clock stream and the ambient-number stream must never be pooled.

## 9. G34-A — executable clock schedule, preregistration, attempt log and analysis

Files:
- [G34 clock instrument](../observatory/G34-clock-study.mjs)
- [G34 clock end-to-end tests](../observatory/G34-clock-study.test.mjs)
- [G34 simple baseline calculator](../observatory/G34-clock-baseline.mjs)
- [G34 baseline tests](../observatory/G34-clock-baseline.test.mjs)

### 9.1 Statistical model

The current G34-A instrument samples unique absolute UTC minute slots **without replacement** from one preregistered time interval. Each sampled instant is converted to local wall-clock display using the registered IANA time zone and 12-hour/24-hour format. The instrument enumerates all eligible minute slots in the actual UTC window, so spring-forward and fall-back days are represented by their real number of instants rather than an assumed 1,440 local minutes.

Let:
- \(M\) be the total eligible UTC minute slots in the registered window;
- \(T\) be those slots whose registered local display is exactly 11:11;
- \(n\) be the number of unique minute slots selected;
- \(x\) be the number of valid observed 11:11 displays.

Under uniform sampling without replacement:

\[
X\sim\operatorname{Hypergeometric}(M,T,n)
\]

\[
E[X]=n\frac{T}{M}.
\]

The primary inferential statistic is the exact finite-population upper-tail probability \(P(X\ge x)\). It is not a binomial approximation. The output also provides the observed proportion, expected count, observed/expected ratio and a Wilson interval for the completed observations.

This probability model is conditional on the actual UTC window, time zone and display format. It does not model unscheduled clock checks or any ambient number-bearing source.

### 9.2 Schedule generation

Create a private JSON config outside the Git checkout. Example schema:

~~~json
{
  "study_id": "g34-clock-study-001",
  "start_at": "2027-01-10T08:00:00.000Z",
  "end_at": "2027-02-10T08:00:00.000Z",
  "time_zone": "America/Vancouver",
  "display_format": "12h",
  "checks": 60,
  "max_delay_seconds": 30
}
~~~

Start and end must be explicit-offset ISO-8601 timestamps aligned to exact UTC minute boundaries. Supported window length is up to 400 days; the maximum schedule size is 100,000 attempts. The sample uses a cryptographic random seed and Floyd's uniform sampling algorithm without replacement. The seed is retained only in the private schedule; a SHA-256 commitment and schedule digest are included in the hash-only public receipt.

~~~sh
node observatory/G34-clock-study.mjs schedule /private/G34-clock-config.json /private/G34-clock-schedule.json
~~~

Do not publish or commit the private config, schedule, random seed or attempt file.

### 9.3 Hash-only preregistration and seal

Prepare the private manifest and the hash-only receipt at the exact repository path shown by the command:

~~~sh
node observatory/G34-clock-study.mjs prepare /private/G34-clock-schedule.json /private/G34-clock-manifest.json "$PWD"
~~~

Commit and push **only** the receipt file, before the start of the registered window:

~~~sh
git add observatory/preregistration-receipts/G34-g34-clock-study-001.json
git commit -m "preregister G34-A clock study"
git push
~~~

Use the exact resulting receipt commit SHA to seal the private manifest:

~~~sh
node observatory/G34-clock-study.mjs seal /private/G34-clock-manifest.json <receipt-commit-sha> "$PWD"
~~~

The seal verifies the committed receipt contents and checks that the Git committer timestamp precedes the registered window. Git commit time is repository provenance, not a trusted third-party timestamp authority. If a stronger external timestamp is required, use an independent RFC 3161 or equivalent timestamping service and preserve its receipt separately.

### 9.4 Attempt capture

For each scheduled attempt, record exactly one result. Example successful check:

~~~sh
node observatory/G34-clock-study.mjs record /private/G34-clock-schedule.json /private/G34-clock-attempts.jsonl G34A-000001 2027-01-10T08:00:12.000Z 12:00
~~~

Example missed check:

~~~sh
node observatory/G34-clock-study.mjs record /private/G34-clock-schedule.json /private/G34-clock-attempts.jsonl G34A-000002 --missed "Device unavailable"
~~~

The actual timestamp must be within the registered delay tolerance and within the same local displayed minute as the scheduled sample. The displayed value is validated against the registered time zone and display format. Duplicate attempt IDs, wrong values and out-of-window attempts are rejected. Every attempt, including a missed one, has to be represented in the hash-chained private log.

### 9.5 Closeout and analysis

After the registered window ends:

~~~sh
node observatory/G34-clock-study.mjs closeout /private/G34-clock-manifest.json /private/G34-clock-schedule.json /private/G34-clock-attempts.jsonl /private/G34-clock-closeout.json "$PWD"
node observatory/G34-clock-study.mjs analyze /private/G34-clock-manifest.json /private/G34-clock-schedule.json /private/G34-clock-attempts.jsonl /private/G34-clock-closeout.json "$PWD"
~~~

Closeout verifies every scheduled attempt has exactly one observed or missed entry, validates the registration receipt, and commits raw-log hashes into the private closeout. Analysis revalidates the manifest, seed, exact schedule, Git receipt, attempt provenance, hash chain and closeout digest.

**Fail-closed rule:** if any scheduled attempt is missed, the tool suppresses the inferential p-value and reports descriptive results and missingness only. This avoids pretending that potentially non-random missing checks are random non-hits. A complete schedule and all completed observations are required for the registered hypergeometric test.

### 9.6 Operational limitation

G34-A includes schedule generation, exact attempt recording, closeout and analysis. The neutral-cue runner is implemented at [G34-clock-runner.mjs](../observatory/G34-clock-runner.mjs). Start it only after the private manifest is sealed to the pre-window receipt:

~~~sh
node observatory/G34-clock-runner.mjs /private/G34-clock-schedule.json /private/G34-clock-manifest.json /private/G34-clock-attempts.jsonl
~~~

At each due cue it attempts a native notification on Windows (PowerShell information dialog), macOS (AppleScript notification), or Linux (the `notify-send` utility). The notification text is neutral: it does not reveal the scheduled timestamp, target number or future schedule. If the native mechanism is unavailable, the runner falls back to a terminal bell and prompt. The runner verifies the seal, keeps future sample times hidden, records responses and missed checks, and safely skips previously recorded attempt IDs on restart. It is a manually launched foreground process; it does not install itself at login or provide an Android client. Keep the process running and a live operator available throughout the registered window. A terminal process or external reminder that reveals future target times would weaken the design. If the registered time is missed, it is recorded as missed; never reconstruct a result from memory.

## 10. G34-B — executable source-specific ambient-number analysis

Files:
- [G34-B ambient instrument](../observatory/G34-ambient-study.mjs)
- [G34-B end-to-end tests](../observatory/G34-ambient-study.test.mjs)
- [G17 recorder and G18 context](../observatory/README.md)

### 10.1 Fixed primary endpoint

G34-B fixes the exact primary literals to:

\[
T_{G34B}=\{\texttt{"111"},\texttt{"1111"}\}.
\]

The primary exposure-level outcome is one if a complete observed field exactly equals either target. Exact 1111 is not an exact 111 match. Substring outcomes are separately descriptive: 1111 contains the substring 111, so one field may match both substrings. Substring overlap is never treated as two independent exposures or as a second confirmatory test.

### 10.2 Source-generation and sampling rule

A user must freeze:
- eligible exposure definition;
- focal and control windows of equal planned duration;
- allowed G17 source types and capture methods;
- one independent sampling-cluster definition;
- the maximum permitted difference in focal/control observation effort;
- stopping and multiplicity rules;
- analysis seed, permutation count and bootstrap count.

There is no universal ambient-number probability. A four-digit integer draw, a receipt total, a licence plate and an address do not share a default uniform sample space. G34-B therefore does not assign a generic chance rate to 111 or 1111.

### 10.3 Independent cluster unit

Every G17 record must carry exactly one pseudonymous tag in related_tags with the form:

~~~json
"related_tags": ["g34-cluster:opaque-token"]
~~~

Use a random or otherwise non-identifying token representing the predeclared independent sampling cluster (for example, a receipt batch or a source-day unit). Repeated exposures within the same unit share the same tag. Do not use names, full licence plates, account numbers, phone numbers, addresses, routes or third-party identifiers as cluster tags.

A cluster cannot appear in both focal and control windows under this unpaired protocol. If the same physical source must be measured in both windows, design a paired protocol rather than reusing G34-B's unpaired permutation test.

The analysis aggregates records into clusters within each source-type × capture-method stratum. A stratum is eligible for inference only when it has at least two independent clusters in both windows. Other strata are reported as excluded. If no eligible stratum remains, or actual effort differs by more than the preregistered limit, the report is descriptive only.

### 10.4 Cluster-level inference

The primary inferential method permutes focal/control labels among independent clusters within each common source/capture stratum, preserving the number of clusters in each window. The statistic is the exposure-weighted, source-stratified difference in exact-family hit rates (focal minus control). The report includes:
- exact hits by token and family;
- substring counts and overlap diagnostics;
- exposures and cluster counts by window;
- included and excluded source/capture strata;
- observed weighted rate difference;
- two-sided cluster-label permutation p-value;
- cluster bootstrap 95% percentile interval;
- actual observation effort and its relative difference.

This is an observational comparison. Its null requires independent clusters and exchangeability of cluster outcomes across the matched windows within each declared stratum. The permutation does not randomize real-world exposure or establish causation. If the cluster definition is not defensible, the correct result is descriptive only.

### 10.5 G34-B commands

The config JSON stays private. It must identify protocol_id G34, stream G34-B-ambient, exact targets ["111","1111"], equal-duration focal/control windows, sampling_plan, permutations, bootstrap_replicates, analysis_seed, stopping_rule and multiple_testing_plan.

Prepare the manifest and hash-only receipt:

~~~sh
node observatory/G34-ambient-study.mjs prepare /private/G34B-config.json /private/G34B-manifest.json "$PWD"
~~~

Commit and push only the hash-only receipt under observatory/preregistration-receipts/, before either window begins. Then seal:

~~~sh
node observatory/G34-ambient-study.mjs seal /private/G34B-manifest.json <receipt-commit-sha> "$PWD"
~~~

After complete focal/control G17 logs have been recorded, create the closeout with positive actual effort seconds and the explicit capture-complete attestation:

~~~sh
node observatory/G34-ambient-study.mjs closeout /private/G34B-manifest.json /private/focal.jsonl /private/control.jsonl 3600 3600 /private/G34B-closeout.json "$PWD" --capture-complete
~~~

Generate the private analysis report:

~~~sh
node observatory/G34-ambient-study.mjs analyze /private/G34B-manifest.json /private/focal.jsonl /private/control.jsonl /private/G34B-closeout.json "$PWD" /private/G34B-report.json
~~~

The analysis verifies G17 hash chains, exact registered windows, source/capture eligibility, cluster tags, focal/control cluster separation, receipt, closeout, raw-log hashes and effort. Reports contain counts and statistical summaries only; they do not export the original values, cluster tags or personal notes.

## 11. Integrated completion gates and known limits

| Component | Implementation status |
|---|---|
| R027 mathematical, historical, psychological and claim-boundary synthesis | Complete for current source review; not a final theory of meaning |
| G34-A timezone-aware UTC minute population and DST-aware target counting | Implemented |
| G34-A cryptographic-seed, uniform no-replacement schedule | Implemented |
| G34-A public hash-only receipt / private manifest / Git pre-window seal | Implemented |
| G34-A append-only attempt hash chain and strict local-minute validation | Implemented |
| G34-A complete-capture closeout and hypergeometric analysis | Implemented |
| G34-A missed-attempt fail-closed rule | Implemented |
| G34-A neutral interactive cue runner | Implemented with native Windows/macOS/Linux cues and terminal fallback; process must be launched manually; no Android client |
| G34-B exact literal source-specific sampling plan | Implemented as a configurable pre-registration schema |
| G34-B cluster-level stratified permutation and bootstrap interval | Implemented |
| G34-B source-type/capture stratification, cluster separation and effort gate | Implemented |
| G34-B real source-generation model for a particular plate, receipt or address system | Must be specified for that source; not universal |
| Real observation windows, preregistration receipts and field records | None supplied |
| Personal observation results | None analysed or claimed |

**Completion boundary:** G34 is now a complete, executable research instrument for its declared clock and ambient observational questions. The empirical study itself remains unexecuted because no real focal/control observation windows or private records have been supplied. Implementation completeness must not be confused with an empirical finding.

