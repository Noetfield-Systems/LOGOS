# G28 — Independent convergence under shared and varied constraints

**Status:** Prospective protocol draft; not preregistered, not executed, no participant data or results.  
**Related theory:** [R020 — Common Reference Theory](../research/20-common-reference-theory.md).

## 1. Research question

When people independently solve the same functional problem, how much structural similarity appears in their solutions, and how much of that similarity is explained by shared prompts, common constraints, prior exposure, standard design conventions or a candidate reference structure?

The study tests convergence. It does not presume a universal information field.

## 2. Hypotheses

- **H28a — Constraint convergence:** solutions generated under shared functional constraints will be more structurally similar than solutions under varied constraints or matched null tasks.
- **H28b — Residual-reference prediction:** a candidate structure defined before confirmatory data will predict solution features beyond measured constraints, prompt content, prior exposure and common design conventions.
- **H28c — Null alternative:** observed similarity will not exceed the preregistered baseline after the above factors are modeled.

The advisor's suggested value of “more than 70%” similarity is retained as an exploratory prediction. It is not a validated threshold or a substitute for power analysis.

## 3. Design

### Feasibility pilot

A pilot with 10 participants may be used to validate task wording, output format, coding rubric and logistics. The pilot is not a confirmatory estimate of population convergence and must not be used to claim that a 70% rate has been established.

### Confirmatory design

Use independently recruited participants randomly assigned to conditions:

1. **Shared-constraint condition:** same functional goal and same explicit resource, time, user and environment constraints.
2. **Varied-constraint condition:** same broad functional goal, but systematically varied constraints.
3. **Baseline condition:** a matched problem where expected solution overlap is lower, or a permutation / pre-existing solution corpus baseline.

Exact prompts, randomization, participant count and exclusion rules must be frozen before confirmatory collection. Participants work without communicating and do not see other submissions.

A possible task is to propose a time-management application or service. The task must be sufficiently specific to compare functions and architecture while avoiding a prompt that directly lists the expected solution.

## 4. Outcomes and coding

Primary outcome: a preregistered structural-similarity score based on a fixed feature ontology (for example, functional decomposition, workflow, scheduling mechanism, input/output model, coordination and feedback). Word overlap, names and visual styling are secondary outcomes only.

- Two or more independent raters code anonymized outputs.
- Raters are blind to condition and the predicted reference.
- Resolve coding disagreement using a frozen rule; report inter-rater reliability.
- Define the similarity metric (D), cluster rule and threshold (delta) before unblinding.
- Preserve complete submissions, exclusions and coder decisions.

The study should compare both within-condition similarity and similarity against an external corpus of existing products or publicly available designs, where licensing and collection rules permit.

## 5. Controls and confounds

Record or control:
- prior work experience and relevant design expertise;
- prior use or awareness of analogous applications;
- prompt wording and examples;
- cultural, occupational and demographic context where consented and analytically justified;
- external information access during the task;
- time allowed and output length;
- communication among participants;
- rater expectations and coding drift.

A common prompt is itself a common input. Similarity after a common prompt is not evidence of a hidden field unless the model adds predictive value beyond that input and the imposed constraints.

## 6. Sample size and analysis

Do not declare (n=10) sufficient. Use pilot variance and the smallest effect of interest to determine sample size and power for the preregistered comparison. If the 70% threshold is retained, define its denominator precisely (participants, feature clusters or pairwise matches); these are different quantities.

Use:
- condition-level structural similarity estimates with uncertainty intervals;
- permutation tests that preserve the task and condition structure;
- comparison to the pre-existing product corpus;
- sensitivity analyses for prior exposure and coding choices;
- held-out task or constraint combinations to test generalization.

A candidate reference should be specified before confirmatory scoring and evaluated on held-out outputs. If no incremental prediction remains after known constraints and common inputs are modeled, the specific residual-reference hypothesis is not supported by this study.

## 7. Data, privacy and ethics

Obtain informed consent and follow institutional requirements for human-participant research. Collect only necessary background variables. Store names/contact details separately from coded outputs. Do not publish identifiable submissions without explicit permission. Retain raw data and exclusions under the approved protocol.

## 8. Execution record

- Protocol status: draft only.
- Preregistration: none.
- Participants: none.
- Data: none.
- Analysis: none.
- Results: none.

This document is a proposed method, not an executed experiment.
