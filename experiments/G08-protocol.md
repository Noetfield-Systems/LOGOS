# G08 — Prospective generative trajectory test (not executed or registered)

Hypothesis: order-aware features improve held-out classification of generated trajectory families beyond count-and-endpoint baselines when those aggregates are matched. Specify independent seeded generator families: repeated loops, alternating reversed loops, random permutations of the same event multiset. Train on 100 seeds per family, test on 100 disjoint seeds per family with unseen cycle counts. Compare count/endpoint logistic model, transition-count logistic model and second-order signed-area features using identical deterministic training splits; report balanced accuracy, confusion matrices, uncertainty across seeds, failure cases and generated-data source. Predeclare code and exact generator parameters before collection. No human or private data. The protocol remains a draft and must not be described as preregistered. G01–G07 are already executed and excluded from prospective registration.


## Execution update
The original draft is retained above. An internal parameter freeze precedes the executed synthetic study; see [frozen protocol](G08-frozen.json) and [results](G08-results.json). Not external preregistration or human validation.

