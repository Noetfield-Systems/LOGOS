# G25 — Observer–matter interaction: preregistered random-process protocol

**Protocol version:** 0.1 · 22 December 2026  
**Status:** Prospective design only — not preregistered, not executed, no results.  
**Research note:** [R017 — Mass, energy, quantum frequency and the observer](../research/17-quantum-energy-frequency-and-observer.md)  
**Related work:** H10, H12; [G17 private observation recorder](../observatory/README.md); [LOGOS research integrity charter](../docs/ai-interaction-integrity-charter.md).

## 1. Research question

Under precisely specified conditions, is directed mental intention associated with a reproducible change in the distribution of outcomes produced by a physical random process, compared with randomized control periods in which the target is concealed?

This is a direct empirical question. It is **not** derived from \(E=mc^2\), \(E=h\nu\), the quantum measurement problem or the word “observer.” Those provide context and motivation, not a mechanism or prediction for the proposed outcome.

## 2. Hypothesis and estimand

### Primary hypothesis

In intention blocks, the participant's preassigned target outcome occurs more frequently than in matched control blocks where the target remains hidden from the participant.

For a six-outcome device, let:

- \(Y_i=1\) if trial \(i\) matches its independently assigned target, otherwise \(Y_i=0\);
- \(A_i=1\) for an intention trial and \(A_i=0\) for a concealed-target control trial;
- \(\Delta=P(Y=1\mid A=1)-P(Y=1\mid A=0)\).

The primary estimand is \(\Delta\), with a two-sided confidence interval. Under an ideal uniform six-outcome process, the marginal target-match rate is \(1/6\); the device's measured baseline distribution must nevertheless be calibrated rather than assumed.

### Competing outcomes

- **Positive:** a predeclared, statistically reliable intention–control difference that survives device calibration, all exclusions, multiplicity control and independent replication.
- **Null:** the interval is compatible with no practically meaningful difference under the predeclared minimum effect of interest.
- **Inconclusive:** device instability, missingness, inadequate precision, protocol breach or contradictory replication prevents a clear conclusion.

A positive result would establish an association under the tested protocol, not automatically a quantum mechanism, nonlocal information channel or universal mind–matter law.

## 3. Separate experimental modules

Do not pool different devices or mechanisms into one analysis.

### G25-A — Physical random-number generator

Use a documented physical entropy source (preferably a hardware quantum random-number generator with published design and calibration information) and retain raw output. A software pseudorandom generator may be included as a separately analysed negative-control source; do not label it a physical quantum source.

1. Record device manufacturer/model, firmware, entropy source, sampling rate, environmental conditions, raw data format and calibration procedure.
2. Test baseline uniformity, serial dependence, bit balance, drift and device health before and after the study.
3. Convert raw output to six equiprobable outcomes using an explicitly documented unbiased mapping (for example, rejection sampling); do not use an uncorrected modulo operation.
4. Generate each target independently before the block. In intention trials, reveal the target to the participant. In control trials, keep the target concealed and assign a neutral task.
5. Preserve every raw bit, target, trial index, timestamp and condition label. Do not display outcome feedback during data collection.

### G25-B — Automated physical dice replication

This module tests the practical “mental dice” claim with a physical object. It is distinct from G25-A and must have a separate analysis.

1. Use a documented, mechanically automated dice tower or tumbler; the participant must not touch, breathe on or otherwise physically influence the die.
2. Fix the die, launch geometry, surface, camera position, lighting and settling criterion before the run.
3. Measure the die's baseline face distribution and mechanical repeatability before intention trials.
4. Assign one target face at random per throw. Reveal the target only in intention trials; keep it hidden in control trials.
5. Capture each throw continuously with time-synchronized video and retain the complete sequence, including failed, cocked or ambiguous throws under predeclared handling rules.
6. Analyse G25-B separately from the electronic random-process module. A mechanical bias or a change in launch conditions must not be mislabelled as a mental effect.

The two modules should not be run simultaneously in a way that allows one result to influence the other.

## 4. Randomization, blinding and contamination controls

- Generate condition order and target assignments using an independent randomization script before data collection; archive its version and seed or secure randomization record.
- Use balanced, randomized blocks with active and concealed-target control trials. The participant must not know future assignments.
- The participant cannot be blind to whether a target is revealed in an intention trial; the data custodian and primary analyst should remain blind to condition labels until the dataset is locked.
- Keep the target-generation system independent of the tested output device.
- Prevent live outcome feedback, selective re-running and trial deletion.
- Record device restarts, environmental changes, dropped frames, software versions, operator actions and all protocol deviations.
- Use automated logging wherever possible. The experimenter should not hand-select “successful” trials.

## 5. Sample size and preregistration

Do not choose a convenient round number of trials after looking at the data.

Before collection, specify:

1. the smallest effect size \(\Delta_{\min}\) that would be scientifically meaningful;
2. baseline outcome probabilities from calibration data;
3. type-I error rate (default two-sided \(\alpha=0.05\));
4. target statistical power (default 90%);
5. number of participants, devices, sessions and trials per condition;
6. clustering or repeated-measures structure;
7. all exclusions, missing-data rules, stopping rules and secondary outcomes.

Calculate the required sample size from these inputs using an appropriate binomial, randomization or hierarchical model. If a pilot is needed to estimate device variance, label it exploratory and do not silently reuse it as confirmatory evidence. Freeze the confirmatory protocol and analysis plan before the first confirmatory trial.

Register the protocol and analysis plan in a time-stamped public registry before data collection. Publish a cryptographic digest of the locked protocol and analysis code.

## 6. Primary and secondary analysis

### Primary analysis

Estimate the intention–control difference in target-match probability with a two-sided 95% confidence interval and a prespecified randomization or binomial test. For repeated sessions or participants, use a model or permutation scheme that respects the block/session structure. Report the raw denominators and numerators, not only a p-value.

### Required diagnostics

- Baseline and post-run calibration.
- Outcome frequencies by device, session, condition and target face/value.
- Autocorrelation and temporal drift.
- Missingness and excluded-trial counts by condition.
- Condition-order and carry-over effects.
- Sensitivity to the preregistered treatment of invalid trials.
- Effect size and confidence interval, including null-compatible values.

Secondary analyses (participant differences, time-of-day, subjective state, selected targets, lagged effects or exploratory spectral structure) must be labelled secondary or exploratory and corrected for multiplicity where applicable. Do not search many subgroups and report only the strongest one.

## 7. Evidence and data integrity

Preserve:

- protocol and preregistration URI;
- source-code commit and runtime versions;
- device identity and calibration certificate or report;
- randomization record;
- raw, unfiltered device output;
- trial-level targets, condition assignments and timestamps;
- raw video for G25-B;
- full analysis code, logs and environment metadata;
- cryptographic hashes for raw data and outputs;
- deviations, exclusions and failed runs.

Do not publish personal notes, identifiable video or private location details without explicit authorization. Public data should be minimally sufficient for independent verification while respecting consent and privacy.

## 8. Independent replication and interpretation

A result is not considered a robust finding after one dataset or one participant. A positive primary result must be followed by an independently controlled replication using a separately calibrated device, a fresh randomization sequence and analysts who did not tune the original protocol.

Interpretation ladder:

1. **Observed distributional difference:** the raw data show a difference.
2. **Statistical evidence:** the difference survives the frozen analysis and uncertainty assessment.
3. **Instrumental robustness:** calibration and controls do not explain the result.
4. **Independent replication:** a separate team reproduces the result.
5. **Mechanistic explanation:** a specific mechanism makes additional testable predictions and survives those tests.

Do not jump from level 1 or 2 to level 5. Conversely, a null or failed replication must be published and retained; it does not invalidate the participant's original report as an observation.

## 9. Stop and decision rules

Stop a session for equipment malfunction, compromised blinding, unsafe conditions or a documented protocol breach. Do not stop early because the interim p-value becomes attractive. Confirmatory data collection ends only at the preregistered sample size or under a preregistered safety/instrument rule. Record the reason for every early stop.

## 10. Execution status

| Item | Status |
|---|---|
| Research question and primary estimand | Specified |
| G25-A physical RNG design | Specified at protocol level |
| G25-B automated dice design | Specified at protocol level |
| Device selected and calibrated | Not done |
| Protocol registry entry | Not done |
| Sample-size calculation | Awaiting locked device/pilot variance and minimum effect |
| Confirmatory data collection | Not started |
| Independent replication | Not started |
| Results | None |

**Current conclusion:** G25 is a prospective, falsifiable research design. No claim of mental influence, anomalous coupling or quantum consciousness is made. The design is intended to make a possible effect measurable while preserving null results and instrumental explanations.
