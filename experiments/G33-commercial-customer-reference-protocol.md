# G33 — Commercial customer-need convergence and common-reference validation

**Status:** Prospective protocol; not preregistered, not executed, and no customer or company data/results are claimed.  
**Theory:** [R020 — Common Reference Theory](../research/20-common-reference-theory.md)  
**Ontology:** [Discovery Studio 1.1](https://github.com/Noetfield-Systems/sina-governance-SSOT/blob/main/data/DISCOVERY_STUDIO_ONTOLOGY_v1.json)  
**Operational consumer:** Launch Factory's existing Discovery Studio transfer flow; the original venture Company OS owns any customer experiment.

## 1. Research question

When independently developed businesses offer products that appear similar, how much of that similarity is explained by:

1. a recurring customer job or unmet need;
2. shared functional, economic, technical or environmental constraints;
3. shared public sources, standards, data, suppliers, investors, prompts or other exposure;
4. direct or indirect copying / transmission;
5. a candidate common reference specified before confirmation; or
6. ordinary baseline similarity and chance?

The primary commercial question is not whether two logos, interfaces or feature lists look alike. It is whether independently observed customer needs and constraints recur across businesses, and whether a predeclared functional reference predicts held-out cases better than the alternatives.

## 2. Scope and important distinction

G33 has two separate analysis lanes:

### Lane A — Same-market customer-need convergence (confirmatory candidate)

Compare businesses serving a comparable customer segment and job. For example, independent providers may each address a customer's need for predictable, quick access to a standard service. Use one fixed job taxonomy and comparable customer-outcome metrics.

This lane can test whether the same functional need recurs across independent businesses and whether different products instantiate similar responses. It is the appropriate lane for quantitative pooling.

### Lane B — Cross-domain functional analogy (exploratory)

McDonald's and AWS are useful illustrations of different implementations that reduce friction and make a service more predictable and scalable. They do **not** serve the same immediate customer job: prepared food and on-demand computing are distinct domains. They must not be treated as two observations from one customer cohort, one market, or a direct replication pair.

A cross-domain comparison must define a higher-level functional abstraction in advance (for example, reliable access to a required capability with lower coordination or provisioning friction), then test whether that abstraction makes distinct, domain-specific predictions. A broad abstraction that can be fitted to any service after the fact is not a useful reference.

## 3. Units and evidence

The units are separate and must not be conflated:

- **Business/system:** a distinct organization, product line, or independently documented development path.
- **Customer cohort:** de-identified customers sampled for a specific business and period.
- **Customer need signal:** a sourced report or behavior showing a job, pain, workaround, choice, repeat use or transaction.
- **Product manifestation:** an observed product/service function or workflow.
- **Reference hypothesis:** an independently specified functional, structural, mathematical, physical, constraint or informational relation.
- **Outcome:** a measurable result with denominator, period and source. A signup, press claim or feature launch is not automatically a customer outcome.

Minimum evidence record per business:
- canonical business/system ID and domain;
- first-party or otherwise primary sources with publication/observation dates;
- development-history evidence and known influences;
- market, customer segment, job and material constraints;
- de-identified customer cohort summary and observation period;
- customer need code(s) from a frozen taxonomy;
- evidence modes (direct interview, observed behavior, repeat use, paid transaction or documented workaround);
- product manifestation codes;
- metric definition, denominator, baseline and measured result where available;
- alternative explanations and missing fields explicitly marked UNKNOWN.

Do not collect or export names, contact details, wallet addresses, private messages, precise locations or raw CRM records for this research. Aggregate, de-identified evidence and source references are sufficient. Fieldwork remains the owner of its own source/prospect records; each venture retains its customer and consent records.

## 4. Hypotheses

- **H33a — Need recurrence:** the same predeclared functional customer job appears in multiple comparable business cohorts, supported by independent customer evidence rather than competitor descriptions alone.
- **H33b — Constraint convergence:** businesses subject to similar, measured constraints show more overlap in predeclared functional product features than businesses under varied constraints or matched control tasks.
- **H33c — Reference increment:** a candidate reference specified before confirmatory scoring predicts held-out customer-need or product-manifestation features beyond market segment, known constraints, shared exposures and baseline models.
- **H33d — Independent development:** some similar product manifestations arise without documented direct transmission. This is tested separately from shared customer need; shared need does not prove independent product development.
- **H33-null — Baseline explanation:** observed similarity is adequately explained by common market pressures, shared sources/exposure, standard practice, known copying, common causes or baseline/chance models; the candidate reference adds no held-out predictive value.

The hypotheses are not claims that a universal information field exists. Evidence for a functional need or structural constraint does not establish an informational, nonlocal or field-like mechanism.

## 5. Candidate reference specification

Before confirmatory data are opened, register:
- reference ID and domain;
- reference type;
- operational definition in observable terms;
- exact predicted need and/or feature codes;
- expected direction and primary metric;
- comparison models (copying/transmission, shared exposure, common cause, shared constraints, market/segment baseline and chance);
- expected failure conditions and disconfirming outcomes;
- source set used to formulate the hypothesis;
- date, version and analyst;
- held-out cases or time window reserved for evaluation.

A reference must be stated independently of the confirmatory outcomes. Do not derive a broad abstraction from all the observed cases and then score the same cases as evidence for it.

## 6. Independence and exposure audit

For every business pair, record evidence for:
- direct copying, licensing, acquisition, employee movement or design transfer;
- public benchmark and competitor exposure;
- common founders, investors, accelerators, vendors or consultants;
- shared suppliers, standards, platforms, APIs or regulatory constraints;
- common data, training sources, prompts, research reports or public campaigns;
- common customer cohort, overlapping users or shared distribution channels;
- environmental and economic constraints that could independently produce similar solutions.

Classify development history as:
- `DOCUMENTED_INDEPENDENT`;
- `KNOWN_DEPENDENCE`; or
- `UNKNOWN`.

Absence of a located transmission record is not proof that no transmission occurred. Unknown must stay unknown. The customer-need question may still be analyzed even where product-development independence is unknown.

For customers, record whether cohorts are `NON_OVERLAPPING`, `OVERLAP_KNOWN` or `OVERLAP_UNKNOWN`. Never count the same or potentially shared cohort as independent customer replication.

## 7. Comparison design

### 7.1 Confirmatory same-market study

Select the market, job family, eligible business criteria, observation window and source rules before coding. Include active and failed/withdrawn business cases where records are available to reduce survivorship bias. Avoid selecting only famous winners.

Build a frozen need/feature ontology with:
- a functional job statement;
- the actor and context;
- desired outcome;
- friction/cost/time dimension;
- observable customer behavior;
- explicit boundary conditions;
- mutually distinguishable codes where feasible.

Two or more trained coders, blind to company identity and the proposed reference, code anonymized records. Freeze disagreement resolution and report inter-rater reliability. Compare both customer-need codes and product-manifestation codes; do not substitute name, logo, UI wording or raw text overlap for functional similarity.

Sampling is determined by the target population, event frequency, smallest meaningful effect, within-business clustering and expected missingness. A feasibility pilot validates collection and coding only; it does not establish population convergence. Calculate sample size and power from pilot variance before confirmatory collection. If a defensible power calculation is not possible, report a descriptive case series and do not claim population-level effects.

### 7.2 Cross-domain analogy study

Keep domains separate. Define a higher-level function and a domain-specific operational mapping for each domain before comparing. Require each mapping to predict a measurable domain-specific manifestation. Do not pool unlike customer outcome metrics or interpret a generic abstraction (for example, "better service") as a discovered universal law.

## 8. Primary measures and analysis

Predeclare one primary outcome. Recommended primary outcome for Lane A:

**Cross-business recurrence of a customer-job code**, measured as the proportion of eligible, non-overlapping business cohorts with independently sourced evidence for that job, with uncertainty intervals and business-level clustering.

Secondary measures:
- pairwise Jaccard similarity of predeclared functional feature sets;
- similarity of customer-need code sets;
- customer-level prevalence within each cohort;
- repeat-use, task completion, time-to-value, cost/friction and paid transaction metrics, each with its own denominator;
- similarity under shared versus varied constraints;
- contribution of known exposure and development-history variables.

For Jaccard similarity, let (A) and (B) be predeclared feature-code sets:
[
J(A,B)=rac{|Acap B|}{|Acup B|}
]
The metric, threshold, feature ontology and missing-data policy must be frozen before scoring. Word overlap and UI resemblance are exploratory only.

Compare nested or otherwise justified models:
1. segment/job baseline;
2. measured constraints and common causes;
3. shared exposure and development lineage;
4. copying/transmission where supported by evidence;
5. chance/permutation baseline preserving relevant clustering and base rates;
6. candidate common-reference model.

Estimate incremental out-of-sample predictive value, not merely in-sample fit. Report calibration and uncertainty. Use a held-out business, cohort, time period or market where feasible. Do not treat pairwise comparisons that reuse the same companies as independent trials. Correct for multiple testing when multiple references, feature families or time windows are explored.

A candidate reference gains predictive support only if it improves the predeclared held-out metric over the best relevant baseline and the result is not explained by leakage, cohort overlap or unmeasured common exposure. Predictive support is not by itself proof of a common physical or metaphysical cause.

## 9. Decision rules

Use these labels exactly:

- `UNSOURCED`: assertion has no traceable evidence.
- `SOURCE_OBSERVED`: primary source verifies the stated observation only.
- `NEED_RECURRENCE_CANDIDATE`: a need code appears in multiple cohorts, but independence, exposure or denominator checks remain incomplete.
- `INDEPENDENT_NEED_RECURRENCE_OBSERVED`: multiple non-overlapping cohorts and businesses have source-backed need evidence; this is descriptive, not causal.
- `PRODUCT_CONVERGENCE_CANDIDATE`: functionally similar manifestations are observed; development independence may remain unknown.
- `INDEPENDENT_PRODUCT_CONVERGENCE_OBSERVED`: similarity and documented independent development survive the specified source/exposure audit; still not proof of a common cause.
- `REFERENCE_PREDICTION_SUPPORTED`: a predeclared reference adds predictive value on held-out cases against specified baselines.
- `REFERENCE_REPLICATION_SUPPORTED`: the same predeclared prediction is independently replicated.
- `CAUSAL_EFFECT_SUPPORTED`: reserved for a credible intervention or counterfactual design that supports a causal effect. It is not awarded by cross-sectional similarity or prediction alone.
- `INCONCLUSIVE`, `NOT_TESTED`, and `UNKNOWN` remain valid outcomes.

Never promote a candidate merely because two products share a feature or because an established company was first to market.

## 10. Machine-readable interchange with Discovery Studio

The existing Launch Factory consumer uses this bounded input shape:

```json
{
  "schema": "sina.crt.reference-discovery-input.v1",
  "reference_hypothesis": {
    "id": "REF-EXAMPLE-001",
    "domain": "same-market-example",
    "reference_type": "FUNCTIONAL_NEED_OR_JOB",
    "specified_at": "2026-12-24",
    "operational_definition": "A predeclared, observable customer job.",
    "specified_before_confirmation": true,
    "predicted_manifestations": ["job:rapid-reliable-access"],
    "primary_metric": "business_cohort_recurrence",
    "falsifiable_prediction": "The job code appears in held-out eligible business cohorts above the frozen baseline.",
    "competing_models": ["copying", "shared_exposure", "common_cause", "shared_constraints", "chance"],
    "source_ids": ["SRC-001"],
    "status": "EXPLORATORY"
  },
  "sources": [
    {"id":"SRC-001","url":"https://example.org/reference","observed_at":"2026-12-20T12:00:00Z","publisher":"Illustrative placeholder","source_kind":"OTHER","claim_scope":"Synthetic reference definition only."},
    {"id":"SRC-A","url":"https://example.org/system-a","observed_at":"2026-12-20T12:00:00Z","publisher":"Illustrative placeholder","source_kind":"OTHER","claim_scope":"Synthetic system A record only."},
    {"id":"SRC-A-CUSTOMERS","url":"https://example.org/system-a-cohort","observed_at":"2026-12-20T12:00:00Z","publisher":"Illustrative placeholder","source_kind":"OTHER","claim_scope":"Synthetic aggregate customer evidence only."},
    {"id":"SRC-B","url":"https://example.org/system-b","observed_at":"2026-12-20T12:00:00Z","publisher":"Illustrative placeholder","source_kind":"OTHER","claim_scope":"Synthetic system B record only."},
    {"id":"SRC-B-CUSTOMERS","url":"https://example.org/system-b-cohort","observed_at":"2026-12-20T12:00:00Z","publisher":"Illustrative placeholder","source_kind":"OTHER","claim_scope":"Synthetic aggregate customer evidence only."}
  ],
  "systems": [
    {
      "id": "SYS-A",
      "domain": "same-market-example",
      "development_history_status": "DOCUMENTED_INDEPENDENT",
      "development_sources": ["SRC-A"],
      "source_ids": ["SRC-A"],
      "customer_cohort_id": "COHORT-A-AGGREGATE",
      "customer_cohort_status": "NON_OVERLAPPING",
      "shared_exposures": [],
      "constraints": ["constraint:time"],
      "observed_features": ["feature:standardized-workflow"],
      "customer_need_signals": [
        {
          "need_code": "job:rapid-reliable-access",
          "distinct_customer_count": 12,
          "evidence_modes": ["DIRECT_INTERVIEW", "OBSERVED_BEHAVIOR"],
          "source_ids": ["SRC-A-CUSTOMERS"],
          "period": "2026-Q4"
        }
      ]
    },
    {
      "id": "SYS-B",
      "domain": "same-market-example",
      "development_history_status": "UNKNOWN",
      "development_sources": ["SRC-B"],
      "source_ids": ["SRC-B"],
      "customer_cohort_id": "COHORT-B-AGGREGATE",
      "shared_exposures": ["public-benchmark:EXAMPLE"],
      "constraints": ["constraint:time"],
      "observed_features": ["feature:standardized-workflow"],
      "customer_cohort_status": "OVERLAP_UNKNOWN",
      "customer_need_signals": [
        {
          "need_code": "job:rapid-reliable-access",
          "distinct_customer_count": 9,
          "evidence_modes": ["REPEAT_USE"],
          "source_ids": ["SRC-B-CUSTOMERS"],
          "period": "2026-Q4"
        }
      ]
    }
  ],
  "similarity": {
    "metric": "jaccard",
    "threshold": 0.5,
    "specified_before_scoring": true
  },
  "held_out_evaluation": {
    "status": "NOT_RUN",
    "data_ref": null,
    "primary_metric": null,
    "reference_score": null,
    "best_baseline_score": null,
    "higher_is_better": null,
    "uncertainty_summary": null,
    "source_ids": []
  }
}
```

All values above are illustrative schema examples, not actual customers, companies, results or a suggested threshold. A source ID must resolve to a dated source record; source IDs are not URLs by themselves. The machine consumer returns a candidate report only. It does not create a WorkPacket, send outreach, read raw CRM records, or claim customer validation.

## 11. Privacy, ownership and execution

- LOGOS owns the research protocol and scientific interpretation.
- Governance SSOT owns the canonical semantic ontology.
- Launch Factory compiles candidate-only market research transfers using its existing CLI and current read-only mirrors.
- Fieldwork owns its own public-source discovery and prospect records; it is not a universal CRM.
- Each original venture owns customer identity, consent, native product data, commercial actions and treasury.
- Company OS owns scoped execution. The existing independent verifier and original first-party sources own outcome proof.

Use aggregated, de-identified customer evidence in cross-project research. Do not copy private customer records between companies. A generated candidate is not a dispatched task, completed work, customer acceptance or collected revenue.

## 12. Execution record

- Protocol status: prospective draft.
- Preregistration: none.
- Businesses/cases: none enrolled under this protocol.
- Customer records: none collected or imported.
- Analysis: not run.
- Results: none.
- The example JSON is synthetic and is not included as evidence.

G33 is ready for protocol review and source collection. It does not claim the experiment has been executed.
