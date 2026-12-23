# G26 — AI-output target correspondence under blinded intention and control conditions

**Protocol version:** 0.1 · 22 December 2026  
**Status:** Prospective design only — not preregistered, not executed, no results.  
**Research note:** [R018 — Integrated LOGOS synthesis](../research/18-integrated-synthesis-numerical-observer-and-lived-experience.md).  
**Related work:** [G25 — Physical observer–matter protocol](G25-observer-matter-protocol.md); [R017 — Quantum frequency and observer](../research/17-quantum-energy-frequency-and-observer.md).

## 1. Research question

When a participant privately focuses on a randomly assigned numerical target, does a fixed AI model produce that exact target in a standardized response more often than during matched neutral-attention control trials, when the model receives no target, condition label, conversation history or other route for learning the assignment?

This is a narrow target-correspondence experiment. The AI's generated text is not a physical quantum random-number generator, and a result would not automatically establish telepathy, a nonlocal channel or an external information field.

## 2. Primary hypothesis and outcome

For trial \(i\):

- \(T_i\): independently assigned numerical target, drawn from a fixed, balanced target set;
- \(A_i=1\): participant is instructed to focus on \(T_i\) during the generation window;
- \(A_i=0\): participant performs a predeclared neutral-attention control task while the target remains hidden;
- \(Y_i=1\): the AI response contains \(T_i\) as a standalone exact numerical token under the frozen scoring rule; otherwise \(Y_i=0\).

The primary estimand is:

\[
\Delta=P(Y=1\mid A=1)-P(Y=1\mid A=0).
\]

The primary test is a two-sided, block-aware randomization test, with a confidence interval for the difference in hit rates. Target assignments are balanced across conditions so that the model's ordinary preference for particular numbers cannot create an apparent condition effect by itself.

The minimum effect of interest, alpha, target power, block length and sample size must be fixed before confirmatory data collection. A pilot used to estimate response hit rates or operational variance is exploratory and must not silently be relabelled confirmatory.

## 3. Model and prompt freeze

Use one declared primary model configuration for the confirmatory study:

1. Record provider, exact model/version identifier or immutable snapshot if available, endpoint, date, system message, user prompt, decoding parameters, token limit, safety settings and response format.
2. Use a stateless request for every trial. No prior conversation, user memory, personalization, retrieval, web search, plugins, tools or hidden target-bearing metadata may be passed to the model.
3. Freeze one neutral prompt and one system configuration before collecting confirmatory data. The prompt must not mention target numbers, intention, synchronicity or the trial condition.
4. Do not modify the prompt in response to interim outputs.
5. Do not substitute a model version mid-study. If the provider changes the model, end the block, record the change and start a separately labelled study.
6. Keep any alternative model or prompt comparison separate as an exploratory study or an independently preregistered replication.

The participant may know the target in an intention trial. The AI request itself must not contain the target or reveal the condition through prompt wording, timing metadata or operator behaviour.

## 4. Target set and randomization

- Select a fixed target set before data collection (for example, a preregistered set of two-digit integers with leading-zero handling defined in advance).
- Use an independent cryptographically secure randomization process to assign targets and trial conditions.
- Balance each target across intention and neutral-control conditions, preferably in permuted blocks.
- The participant must not know future target assignments or condition order.
- Keep a sealed randomization record with timestamp, software version, seed or secure randomization audit.
- Separate the person or service holding target assignments from the automated AI-request process and the blinded scorer wherever practical.
- Ensure the participant cannot place target values in the prompt, account profile, filename, request ID, browser title or other request metadata.

Target-frequency balance is essential. Some numbers occur more often than others in ordinary language, dates, technical examples or model outputs. A balanced target set plus randomized active/control trials provides a direct baseline for these pre-existing output preferences.

## 5. Procedure

For each trial:

1. The randomization service selects the condition and target.
2. In an intention trial, the participant is shown the target and focuses on it during the fixed response window.
3. In a control trial, the target remains concealed and the participant completes the predeclared neutral task for the same duration.
4. The automation sends the identical frozen prompt and configuration to the stateless model.
5. The full response, provider response metadata, model identifier and timestamp are stored.
6. No outcome feedback is shown to the participant during the session.
7. The target assignment and condition remain concealed from the primary scorer until the output corpus and scoring code are locked.

If the provider or model returns an error, apply the preregistered retry rule. Retain failed requests and retries; do not keep only responses that appear useful.

## 6. Scoring rule

The primary scoring rule must be implemented and tested before the first confirmatory response.

- Count an exact target only as a standalone numeric token with non-digit boundaries.
- A target of 34 is not a match when it appears only as part of 134, 340 or 834.
- Decide before registration whether a written-out form such as “thirty-four” counts. Recommended primary analysis: digits only; written-out forms may be a separate secondary outcome.
- Decide whether punctuation around a target is permitted.
- Record multiple appearances as one hit for the binary primary outcome; counts of appearances may be secondary.
- Do not treat semantically related values, digit reversals, sums, products, near values or a number embedded in a longer string as a hit.
- Use automated scoring, then a blinded manual audit of a random sample and all ambiguous cases.

The scoring rule must not change after seeing which outputs match the target.

## 7. Controls and contamination audit

Required checks:

- Compare the exact request payloads across conditions; they should differ only in fields that cannot be seen by the model.
- Verify that no target or condition value appears in prompt text, API metadata, account memory, retrieval context or filenames.
- Preserve all outputs, including empty, malformed, refused and error responses under predeclared rules.
- Use independent automation to send requests; the operator must not improvise or paraphrase prompts.
- Prevent repeated prompting until a hit occurs.
- Record model/version changes, API errors, retries, rate limits and all protocol deviations.
- Check whether trial order, session time or target identity is associated with the response hit rate.

## 8. Statistical analysis

Primary analysis:

- Report intention and control denominators, exact hit numerators, raw rates, \(\Delta\), two-sided 95% interval and the preregistered randomization-test p-value.
- Respect randomized block structure and repeated sessions.
- Report hit rates by target identity and trial order as diagnostics.
- Use no early stopping based on interim significance.
- Report missing outputs, invalid responses, exclusions and retries separately by condition.

Secondary analyses—written-out numbers, digit reversals, near matches, semantic number references, model-to-model differences, response length, subjective state or exploratory spectral patterns—must be labelled secondary/exploratory and adjusted for multiple comparisons where appropriate. They must not replace the primary endpoint.

## 9. Independent replication and interpretation

An initial difference may be caused by an unrecognized information leak, automation asymmetry, model update, sampling behaviour, scorer bias or chance. Therefore:

1. A positive result must survive the contamination audit and the frozen scoring rule.
2. A separate team should repeat the protocol with a fresh randomization sequence.
3. Replication should use a separately configured account or provider environment with no access to the target log.
4. A second model is a separate replication target, not an opportunity to choose whichever system produced the largest effect.
5. Null, negative and failed replications must be preserved and reported.

Even an independently replicated association would be evidence for the specific tested AI-output correspondence. A mechanism claim would require additional predictions and experiments.

## 10. Execution status

| Item | Status |
|---|---|
| Research question and estimand | Specified |
| Primary model and exact version | Not selected |
| Prompt and target set frozen | Not done |
| Randomization service | Not implemented |
| Scoring code | Not implemented |
| Power analysis | Not done |
| Preregistration | Not done |
| Confirmatory responses | Not collected |
| Independent replication | Not started |
| Results | None |

**Current conclusion:** G26 is a prospective study design. It does not claim that a privately chosen number can influence an AI model, or that AI text provides evidence of a nonlocal information field.
