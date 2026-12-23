# G31 — Seven-day numerical and traffic-signal observation pilot

**Status:** Prospective feasibility protocol only; not preregistered, not executed, no observations imported.  
**Related research:** [R022 — Lived pattern observations](../research/22-lived-pattern-and-signal-observations.md) · [R020 — Common Reference Theory](../research/20-common-reference-theory.md).  
**Canonical instrument:** Existing [G17 local-only numerical-observation recorder](../observatory/numerical-observations.mjs) and [G18 source-aware analyzer](../observatory/numerical-observation-analysis.mjs). This protocol does not create a second recorder.

## 1. Objective

Test whether the existing private recorder can consistently capture two kinds of observations over seven days:

1. recurring numerical strings, preserved exactly as encountered;
2. observed traffic-signal states and time relationships among multiple signal heads.

This is a feasibility and descriptive pilot. Seven days are not assumed to be enough to establish an unusual statistical rate or causal mechanism.

## 2. Pilot setup

Before Day 1, write a private, dated protocol note containing:
- start and end dates with local timezone;
- observation windows and time spent observing;
- exact event categories and inclusion/exclusion rules;
- whether observation is continuous or only during fixed windows;
- the source types and tags to be used;
- any safely available signal timing plans or controller information;
- the primary descriptive output (for example, exact-string counts or signal-state transition chronology).

Do not define a new focal numerical pattern after seeing the observations and then present it as confirmatory. A post-hoc pattern may be logged as exploratory and evaluated in a later period.

## 3. Numerical observations

Use G17 to record:
- exact numeric string including leading zeros, separators and punctuation;
- ISO-8601 observation time with explicit timezone;
- source type and capture method;
- private context or owner interpretation in the corresponding private fields;
- related tags for a predeclared pattern family.

The same string in different source types remains separate in the source-aware analysis.

## 4. Traffic-signal observations

The G17 recorder accepts the new traffic_signal source type. For every observed signal head:
- value: record the exact displayed state, e.g. RED, AMBER, GREEN, or a documented sequence token;
- observed_at: timestamp with explicit timezone;
- source_type: traffic_signal;
- capture_method: direct, photograph or video_frame;
- related_tags: use a shared, pseudonymous event tag for signal heads observed in one episode, plus stable pseudonymous head aliases if useful;
- context: private note about approach/orientation or observational conditions.

Do not enter real intersection names, GPS coordinates, addresses, plate numbers or third-party identifiers into public records. These are owner-held data only. Never operate a phone or camera while driving; only record from a safe stationary position and where lawful. A single instant is not a full cycle. When feasible and safe, record the complete visible phase sequence and mark missed portions.

## 5. Traffic-signal comparison

For any candidate group of coordinated signals, record or obtain the available:
- cycle length;
- phase order and split;
- offset;
- time-of-day plan;
- actuated/adaptive control behaviour;
- approximate travel time between observed heads.

The FHWA describes coordination through cycle length, split and offset, including progression between adjacent signals. Compare observations against these variables when genuine source data are available. Do not infer common control solely from a single snapshot of identical colours.

If controller data are unavailable, report only the observed sequence and its uncertainty. Do not claim that the city uses a particular timing plan.

## 6. Phenomenological notes

If the observer chooses to retain subjective significance, felt state or other first-person context, record it separately in private owner-held notes using the observer's own wording. Do not convert it to a diagnosis or assign a physical frequency. The numerical/signal event record and the first-person interpretation remain distinct.

No health or third-party data need be collected to complete this pilot.

## 7. Analysis and reporting

At the end of seven days:
- verify the G17 hash chain;
- report number of records, date coverage, source-type coverage and capture methods;
- show exact-string counts without normalizing source strings;
- list signal observations chronologically by pseudonymous event/head tags;
- show the number and duration of observation windows;
- record missed windows, incomplete cycles and recording failures;
- keep post-hoc interpretations separate from the prespecified descriptive output.

Do not report a p-value or a finding of non-randomness from the pilot unless a separate, justified confirmatory sampling and statistical design has been preregistered. A seven-day diary is not itself a causal test.

## 8. Privacy, safety and retention

Store raw JSONL and media outside the Git checkout, using the existing G17 privacy path. Do not upload owner records to the public repository. Do not photograph or record identifiable third parties unnecessarily. No recording is to be made while driving or in a way that creates a road-safety risk. Any later study using other people's data requires lawful access and consent where applicable.

## 9. Execution status

- Protocol drafted: yes.
- Preregistration: no.
- Pilot start: not set.
- Founder data imported: no.
- Observation records: none in the repository.
- Statistical analysis: not performed.
- Results: none.

This protocol is a prospective field-observation pilot, not evidence that observed signals are coordinated in a particular way or that numerical recurrence has a single cause.
