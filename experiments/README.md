# LOGOS laboratory

Run with Node.js 20+:

    node experiments/run.mjs

The first two experiments were executed in a JavaScript research runtime. Raw results are recorded in [G01-results.json](G01-results.json) and [G02-results.json](G02-results.json). The runtime is not founder hardware. Neither experiment uses pretrained models or actual personal data.

## G01 — Ordered generative signatures
200/200 oriented synthetic paths correctly distinguished by signed area; endpoint and event counts identical within paired seed. 88/100 shuffled paths also produce nonzero area; 6/100 reach the same absolute magnitude as an ordered path. This demonstrates that temporal features retain information missed by aggregate counts, but also that nonzero area alone cannot prove organized genesis. Balanced endpoint-only discrimination is 50% by construction. Direction labels refer to event ordering in the code, not geographic clockwise orientation. Designed toy families and no independent learned classifier.

## G02 — Frequency recovery
Exact integer-bin sinusoidal mixtures (256 samples) and a fixed 32-bin search. Both true peaks recovered in 40/40 at uniform noise amplitude 0; 40/40 at uniform noise amplitude 0.5; 40/40 at uniform noise amplitude 2; 19/40 at uniform noise amplitude 5. Noise amplitude is not SNR. The method is ordinary direct Fourier projection, not a novel algorithm. Off-grid frequencies, other noise processes and real signals are untested.

Both studies are bounded demonstrations, not evidence for a universal generative signature, anomalous transmission or physical intelligence. No energy, runtime advantage or commercial value is claimed. See [roadmap](../ROADMAP.md) for further work.

## G03 — Same law, different coordinates (executed)

72 synthetic map instances: three quadratic conjugacy classes and three controls, each with twelve affine coordinate changes. Fit a quadratic from three observed transitions and test on separate training, validation and extrapolation inputs. For a fitted map f(y)=ay²+by+c, a≠0, normalize using z=ay+b/2. The resulting map is z' = z² + C, with C=ac+b/2−b²/4. C is invariant under invertible real affine coordinate changes.

- q-minus2: 12/12 selected after validation, 12/12 pass held-out tests, 12/12 recover the expected quadratic invariant.
- q-zero: 12/12 selected after validation, 12/12 pass held-out tests, 12/12 recover the expected quadratic invariant.
- q-plus3: 12/12 selected after validation, 12/12 pass held-out tests, 12/12 recover the expected quadratic invariant.
- cubic: 0/12 selected after validation, 0/12 pass held-out tests, 0/12 recover the expected quadratic invariant.
- absolute: 0/12 selected after validation, 0/12 pass held-out tests, 0/12 recover the expected quadratic invariant.
- alias: 12/12 selected after validation, 0/12 pass held-out tests, 0/12 recover the expected quadratic invariant.

Among 36 true quadratic instances there are 630 derived pair comparisons (198 same-class, 432 different-class). Raw coefficient equality correctly identifies 0/198 same-class pairs; canonical invariant equality identifies 198/198, and correctly separates all different-class pairs. These pairs are not independent trials. The exact quadratic family is supplied by the researcher; the unknown coefficients and invariant are recovered. This is ordinary affine normalization, not a novel mathematical theorem or recovery of arbitrary hidden physical laws. The alias controls fit all available training and validation transitions but fail extrapolation; finite observations alone cannot certify the global law. No noisy, nonlinear observation-map, real-world or cross-domain transfer benchmark has been run.

[Source](G03.mjs) · [Raw results](G03-results.json) · [Research note](../research/10-generative-equivalence.md). Run `node experiments/G03.mjs` or `node experiments/test.mjs` to reproduce all three experiments.


## G04 — Exploratory recurrence atlas (executed)
64 annual sunspot observations 1945–2008 and 64 quarterly US unemployment observations 1993Q4–2009Q3 (historical statsmodels snapshots); also first differences of unemployment. Compare standardized recurrence and maximum autocorrelation over lags 5–20 against 199 point shuffles per series. Results: sunspots: peak lag 10, max autocorrelation 0.789, shuffle p=0.005; unemployment: peak lag 5, max autocorrelation 0.170, shuffle p=0.745; unemploymentDifference: peak lag 5, max autocorrelation 0.169, shuffle p=0.83. Different sampling units; no common causal law established. Shuffling is a weak null because it destroys serial dependence. [Data](G04-data.json) · [results](G04-results.json).

## G05 — Parameterized operator reuse (executed)
Enumerated 462 retained expressions from 2364 generated candidates. Four grouped families, eight tasks per family, two methods. fixed: 24/32, AST evaluation work 232561; adaptive: 24/32, AST evaluation work 157062. Affine bindings are given; grouped curricula favor reuse. Absolute-value family remains a negative control. Shared generation cost recorded separately; not a measured runtime advantage. [Results](G05-results.json).

## G06 — Update-rule selection (executed)
24 candidate update rules, 192 training episodes, 320 held-out evaluation episodes. Selected {"eta":0.8,"norm":0,"decay":0}. Compare against fixed SGD in eight scale/drift conditions; retain every loss including degradation. This is rule selection, not invention or a new intelligence; strong tuned SGD and more task families remain necessary. [Results](G06-results.json).

## G07 — Relational information access (executed)
Exact mutual information for XOR, copied bit and independent target at four binary noise levels. XOR at zero noise: single channels each 0 bits, jointly 1 bit; at 50% noise all zero. Negative and redundancy controls retained. This is information theory, not evidence for an external informational entity. [Results](G07-results.json).

Source: [G04–G07](G04-G07.mjs). Reproduce all seven via `node experiments/test.mjs`. These new runs were executed in a JavaScript research environment; no native hardware, independent replication or energy measurements claimed.



## G06b — Robust rule selection (post-hoc follow-up, executed)
G06's high-scale failures motivated minimax selection across six scale/drift conditions using new training seeds and normalized squared error. Compare selected {"eta":0.8,"norm":1,"decay":0.05} to tuned plain SGD {"eta":0.2,"norm":0,"decay":0} and G06's original rule. 1152 selection episodes and 600 evaluation episodes. Robust selection had lower mean loss than tuned SGD in 10/10 evaluation conditions. Retain all raw results, including unfavorable outcomes. This is a post-hoc study on new synthetic episodes, not an independent preregistered validation. [Code](G06b.mjs) · [Results](G06b-results.json).



[G08 prospective protocol](G08-protocol.md) extends G01; not executed or registered.



[G09 — Law transfer, intervention and learning-rule challenge](G09-method.md) executed; results and limits recorded. G08 remains prospective.



[G08, G10–G12](next-lab-method.md) executed; historical G08 draft preserved, all raw results retained.



[G13 real-data atlas](G13-method.md) executed with three provenance-pinned public historical datasets.



[G14 external PMLB benchmark](G14-method.md) verified in CI · [G15 geometry and counterexamples](G15-method.md) executed.



## G16 — Decimal 3–6–9 arithmetic and numerical cycles (executed)

Exact arithmetic experiment, not a natural-world observation study. The script checks the base-b digital-root identity for bases 2–16 and integers 1–10,000 in each base (150,000 assertions). It also reproduces three distinct structures:

- Powers of two modulo 9: 1, 2, 4, 8, 7, 5, then repeat.
- Decimal repetend of 1/7: 142857, period 6.
- Decimal digital roots of positive multiples of 3: 3, 6, 9.

These structures must not be conflated: the first is a modular multiplication cycle, the second is a repeating decimal governed by the order of 10 modulo 7, and the third is the digital-root set of multiples of 3. Powers of three (1, 3, 9, 27, 81, 243, 729) are separately enumerated.

[Source](G16-369-arithmetic.mjs) · [Raw result](G16-results.json) · [Full historical and conceptual lineage](../research/13-number-patterns-and-cosmic-order.md). Run `node experiments/G16-369-arithmetic.mjs`; reproduce against the archived result with `node experiments/test.mjs`. This proves the stated arithmetic identities only; it does not test personal observations, natural occurrences, synchronicity or a physical mechanism.


## G20-A — Harmonic-ratio and orbital-resonance literature screen (executed)

The literature matrix in [R015](../research/15-harmonic-ratios-and-physical-resonance.md) compares ancient musical ratios with four documented orbital cases: Enceladus–Dione, Io–Europa–Ganymede, Neptune–Pluto and Kepler-223. It separates numerical commensurability from a dynamically verified resonance and distinguishes both from symbolic interpretation. In particular, the 2024 dynamical analysis of the Galilean moons finds a current true three-body Laplace resonance, not two independent genuine 2:1 resonances under its phase-space criterion.

A reproducible arithmetic sub-check uses the NASA Exoplanet Archive DR25 central periods for Kepler-223 b–e. It computes the adjacent period ratios and their relative deviations from 4:3, 3:2 and 4:3. The results are archived in [G20-kepler223-ratio-results.json](G20-kepler223-ratio-results.json); the sourced inputs are [G20-kepler223-periods.json](G20-kepler223-periods.json), and the calculation is [G20-kepler223-ratio-check.mjs](G20-kepler223-ratio-check.mjs).

Run:

    node experiments/G20-kepler223-ratio-check.mjs
    node experiments/test.mjs

This verifies ratio arithmetic only. It is not a new ephemeris fit, uncertainty propagation, resonant-angle integration or N-body simulation. The dynamical interpretation is grounded in the cited literature, not inferred from numerical closeness alone.


## G20-B — Period-uncertainty propagation and resonant-angle diagnostics (initial phase executed)

[Input data](G20-resonance-input.json) records the NASA Exoplanet Archive Q1–Q17 DR25 central periods and marginal uncertainties for Kepler-223 b–e. [G20-resonance-dynamics.mjs](G20-resonance-dynamics.mjs) propagates those marginal period uncertainties through the three adjacent period ratios using a deterministic Monte Carlo split-normal approximation (100,000 draws, fixed seed). The 0.005 absolute ratio window is a user-configured descriptive tolerance, not a resonance definition or posterior probability of dynamical resonance.

The same module implements general linear resonant-argument construction from mean longitudes, pericenters and auxiliary angle terms, plus wrap/unwrap and finite-window angle diagnostics. It deliberately reports “bounded in supplied window” rather than declaring a resonance. It requires timeseries from a declared reference frame, integration or ephemeris source; no new mean-longitude timeseries was available in this phase.

Published dynamical outcomes are separately recorded in [G20-published-angle-assessments.json](G20-published-angle-assessments.json), with deterministic output archived in [G20-resonance-results.json](G20-resonance-results.json):
- Hadden & Lithwick (2017) report 400-year N-body posterior integrations for Kepler-223: b/c and c/d pair angles librate; d/e is posterior-sensitive (23/50 librate, 27/50 switch between libration and circulation); b/d and c/e circulate; the b/c/d three-body angle librates around π.
- Lari & Saillenfest (2024) find that the Galilean pairwise 2:1 angles can oscillate without constituting genuine pairwise resonances under their separatrix/phase-space criterion, while the pure three-body Laplace resonance is the current true resonance in their analysis.

These literature results are not new LOGOS integrations. The input marginal period distributions are not a joint posterior and do not retain covariance. G20-B's next stage is a sourced joint posterior / osculating-element ensemble and reproducible N-body integrations with stated masses, reference frame, integrator, timestep, duration and convergence checks.

Run:

    node experiments/G20-resonance-dynamics.mjs
    node experiments/G20-resonance-dynamics.test.mjs
    node experiments/test.mjs


### Joint-posterior extraction path (source published by Hadden & Lithwick)

A large published posterior archive is available at [Zenodo record 162965](https://doi.org/10.5281/zenodo.162965). Its [ReadMe](https://zenodo.org/records/162965/files/ReadMe?download=1) documents the HDF5 group `Kepler-223/Default/Posterior` and the per-planet parameter order `mu_i, P_i, h_i, k_i, T_i`. For four planets, period columns are 1, 6, 11 and 16 (zero-based).

The repo includes [G20-extract-hadden-posterior.py](G20-extract-hadden-posterior.py). It reads a locally downloaded HDF5 archive, extracts 50,000 common posterior rows by default, checks the planet ordering against the expected periods, computes a SHA-256 digest and writes a CSV **outside the repo**. Since all four periods are drawn from the same original posterior row, their cross-planet dependency is preserved.

After obtaining the published HDF5 file and installing `h5py` and `numpy`:

    python experiments/G20-extract-hadden-posterior.py \
      --input /path/NBody_MCMC_Posteriors.hdf5 \
      --output /tmp/kepler223-default-posterior.csv \
      --prior Default --samples 50000

Then run the Node.js analyzer with the extracted correlated sample:

    node experiments/G20-resonance-dynamics.mjs \
      --posterior-csv /tmp/kepler223-default-posterior.csv

The 3 GB HDF5 archive has not been downloaded or processed by this LOGOS run. The extractor and the joint-row CSV ingestion path are implemented; **joint-posterior results are not yet claimed**. The archived G20-B results still use the explicitly labelled independent marginal approximation.

## G24 — deterministic number audit and illustrative beat-frequency demo

[G24 method and interpretation limits](G24-method.md) · [standard-library Python implementation](G24_number_wave_analysis.py) · [unit tests](test_G24_number_wave_analysis.py).

The implementation preserves the supplied 14-number order, computes digital roots, prime factorizations, primality and modular residues, detects consecutive runs in the sorted set, exact +300 pairs and digit reversals, and emits JSON/CSV. The separate 313+314 Hz waveform path is an explicitly labelled acoustic assumption and emits a WAV plus SVG plots. It does not assign Hz to the observed numbers or test whether the selected list is non-random.

Run:

    python experiments/G24_number_wave_analysis.py --out-dir G24-output
    python -m unittest discover -s experiments -p 'test_G24*.py' -v


## G21 — Fractal dimension from binary images (synthetic reference executed)

[G21 method and limits](G21-method.md) · [implementation](G21_fractal_dimension.py) · [result JSON](G21-results.json) · [box-count fit](G21-box-counting-fit.svg) · [NASA candidate-image provenance](G21-data-provenance.json).

The depth-5 Sierpiński carpet (243×243 raster) gives occupied counts 32768, 4096, 512, 64, 8 at box widths 1, 3, 9, 27, 81. The aligned estimate is 1.8927892607143721 versus exact log(8)/log(3)=1.892789260714372, with R²=1.0. Alternate half-box origins range down to approximately 1.75281. No NASA river/delta image was analyzed; a reviewed channel mask is required before making a hydrological claim.

Run:

    python experiments/G21_fractal_dimension.py --out-dir G21-output
    python -m unittest discover -s experiments -p 'test_G21_G22_G23.py' -v

## G22 — Orbital-period commensurability scanner (curated source-backed run)

[G22 method](G22-method.md) · [Python scanner](G22_orbital_ratio_scanner.py) · [18-row NSSDC source catalogue](G22-period-catalog.csv) · [data provenance](G22-data-provenance.json) · [scan summary](G22-results.json).

Default parameters: reduced p:q ratios with p,q≤8; 1% relative-error tolerance; Laplace-type triplet detuning threshold 1%. Executed subset: 18 satellite records, 13 pair candidates and 2 three-body candidates. Candidates are not dynamical resonance confirmations. Use the existing G20 angle-analysis machinery for deeper checks.

Run:

    python experiments/G22_orbital_ratio_scanner.py --output experiments/G22-results.json
    python -m unittest discover -s experiments -p 'test_G22_G23.py' -v

## G23 — Chladni plate mode and nodal geometry model

[G23 method and limitations](G23-method.md) · [Python simulator](G23_chladni_plate.py) · [executed mode results](G23-results.json).

An ideal simply-supported Kirchhoff–Love rectangular plate model computes natural frequencies and nodal lines for five modes using stated material and geometry parameters. The run emits SVG mode maps. Gold markers are illustrative; no granular-dynamics or physical plate measurement is claimed.

Run:

    python experiments/G23_chladni_plate.py --out-dir G23-output
    python -m unittest discover -s experiments -p 'test_G22_G23.py' -v

## G25 — Observer–matter interaction (prospective protocol only)

[Protocol](G25-observer-matter-protocol.md) defines two separately analysed modules: a calibrated physical random-number generator and an automated physical-dice replication. It specifies randomized active/concealed-target conditions, blinding, calibration, raw-data preservation, preregistration, sample-size planning, stopping rules and independent replication.

**Status:** protocol drafted; not preregistered; no device selected or calibrated; no experiment executed; no results. G25 is a research design, not evidence that intention changes random outcomes. Revisit only after device-specific calibration and a frozen power analysis.

## G26 — AI-output target correspondence (prospective)

[Protocol](G26-ai-target-correspondence-protocol.md) tests whether a privately assigned, balanced numerical target appears as an exact standalone token in stateless AI responses more often during intention than concealed-target neutral-control trials. It specifies frozen model/prompt settings, randomization, leakage controls, blind scoring and independent replication.

**Status:** not preregistered, no model snapshot or prompt frozen, no requests collected, no results.

## G27 — State–context N-of-1 randomized crossover (prospective)

[Protocol](G27-state-context-n-of-1-protocol.md) proposes a randomized active-practice versus neutral-control schedule, with one predeclared primary state or task endpoint and optional, separately analysed contextual observations. It requires equal exposure, all-event logging, time/order controls and private handling of owner-held data.

**Status:** not preregistered, active/control scripts and primary endpoint not frozen, no sessions completed, no results.

G26 is a text-generation correspondence study and must not be described as a physical quantum RNG test. G27 is a within-person behavioural/state study and must not be described as proof that an undefined mental frequency rearranges external events.

## R020 / G28–G30 / G33 — Common Reference Theory programme (prospective)

[R020 — Common Reference Theory](../research/20-common-reference-theory.md) integrates structural convergence, common causes, customer needs, environmental constraints, numerical recurrence, observer-state and informational hypotheses while keeping their mechanisms distinct.

- [G28 — Independent convergence](G28-independent-convergence-protocol.md): compares independently generated solutions under shared and varied constraints. A 10-person pilot is feasibility-only; the advisor-proposed 70% similarity threshold is exploratory until similarity, denominator and power are fixed.
- [G29 — Relational correspondence](G29-relational-correspondence-protocol.md): private, prospective case-study design with matched windows, complete event/non-event logging, consent and no publication of private relationship data.
- [G30 — Algorithmic reflection and feedback](G30-algorithmic-feedback-protocol.md): controlled audit of interaction history, common trends, shared exposure and recommendation feedback.
- [G33 — Commercial customer-need convergence](G33-commercial-customer-reference-protocol.md): compares source-backed customer jobs and product manifestations across independent same-market businesses; McDonald's / AWS remains a cross-domain analogy, not one pooled customer cohort.

**Status:** G28–G30 and G33 are drafts only; none is preregistered or executed. No participants, platform, private records or results have been collected under these protocols. G26 tests AI-output target correspondence; G27 tests within-person state/context; neither is replaced by these protocols.

## G31 — Seven-day numerical and traffic-signal observation pilot

[Protocol](G31-seven-day-pattern-and-signal-observation-protocol.md) extends the existing local-only G17 recorder and G18 analyzer. The recorder adds a typed traffic_signal source label, tested with synthetic records. The pilot records exact numerical strings, signal states, timestamps and pseudonymous event/head tags. Full signal cycles and available cycle/split/offset data are preferred over single snapshots.

**Status:** protocol draft only; not preregistered or executed; no Founder observations imported; no results. Raw records and media remain outside the Git checkout. Never collect while driving or publish exact routes, intersections, identifiers or third-party data.

## G32 — Predeclared number-family frequency and context analysis

[R025 — numerical family dossier](../research/25-number-families-35-36-136-137-999.md) maps the mathematics and documented public uses of the requested values. [G32 protocol](G32-predeclared-number-family-frequency-protocol.md) fixes the 17-token set and defines two separate outcomes: exact whole-field match (primary) and literal-substring match (secondary). It requires recording all eligible numeric encounters, including non-target strings, and matched focal/control observation windows.

G18 supports the predeclared family with:
- `--patterns` for comma-separated literal targets;
- `--match-mode exact` to compare the entire original value;
- `--match-mode substring` for a separate embedded-string analysis;
- per-target hit counts plus a family-level, source/capture-stratified permutation comparison.

**Status:** G32 is prospective only; not preregistered, no matched windows or Founder records imported, no analysis run and no results. This is not a claim that the listed values already occur more often than comparable numbers.



## G34 — 111, 1111 and 11:11: exact-string observation

[R027](../research/27-111-and-1111.md) supplies the research dossier. [G34 v3](G34-111-1111-observation-protocol.md) separates the clock stream (G34-A) from ambient sources (G34-B); the two use different sampling frames and null models.

### G34-A — clock display

- [Engine](../observatory/G34-clock-study.mjs): IANA time zone, actual UTC minute population, DST-aware target-slot counting, uniform without-replacement schedule, hash-only registration receipt, local append-only attempts, closeout and exact hypergeometric test.
- [End-to-end tests](../observatory/G34-clock-study.test.mjs): timezone/DST, deterministic schedule, receipt seal, hash chain, closeout, analysis and tamper checks.
- [Quick baseline calculator](../observatory/G34-clock-baseline.mjs) remains a simple with-replacement illustration; the study engine is authoritative for registered field studies.

### G34-B — ambient sources

- [Engine](../observatory/G34-ambient-study.mjs): predeclared exact tokens, G17 chain verification, source/capture strata, pseudonymous cluster units, source-cluster permutation and bootstrap interval, effort balance and closeout.
- [End-to-end tests](../observatory/G34-ambient-study.test.mjs): exact/substring separation, overlapping token diagnostics, cluster overlap rejection, receipts, closeout and raw-log tamper detection.

Run the test suite:

~~~sh
node --check observatory/G34-clock-study.mjs
node --check observatory/G34-ambient-study.mjs
node observatory/G34-clock-study.test.mjs
node observatory/G34-ambient-study.test.mjs
node observatory/G34-clock-baseline.test.mjs
~~~

**Status:** both research instruments and synthetic tests are implemented. No real G34 window is registered or executed; all private schedules, manifests, attempt logs, G17 records and reports remain outside the Git checkout. No Founder observations or result are claimed.


The G34-A operator-facing cue runner is [G34-clock-runner.mjs](../observatory/G34-clock-runner.mjs). It requires a sealed private manifest and never prints future scheduled timestamps. It uses native Windows/macOS/Linux desktop cues when available, with a terminal fallback; it is manually launched, foreground and not an Android app or auto-start service.

## G35 — 3–4 numeric-family observation study

[R028](../research/28-the-3-4-numeric-pattern-family.md) documents the Founder-supplied family, exact digit reversals (including 144↔441), decimal-separator transformations, 144=12²=F12 and 441=21², digital-root invariants and the boundary between physical energy, frequency and first-person energetic salience.

[G35](G35-3-4-numeric-pattern-study-protocol.md) proposes:
- G35-A: exact-field family comparison as the primary endpoint, with literal-substring hits reported separately;
- G35-B: predeclared reversal and decimal-normalization relationships, kept descriptive until a transform-aware analyzer and suitable baseline are implemented.

G35 reuses the existing local-only G17 recorder and G18 analyzer. It does not modify or reuse the G32 frozen target family or receipt. A G35-specific hash-only preregistration/closeout gate and explicit G18 integration are prerequisites for confirmatory inference.

**Status:** version 0.2 protocol draft including 144/441; no G35 preregistration, observation windows, Founder records, field analysis or results. No physical-energy, quantum-mechanical or causal result is claimed.
