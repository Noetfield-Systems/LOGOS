# G09 — Law transfer, intervention and learning-rule challenge

Executed synthetic exploratory study. 240 law-transfer cases, 120 phase-intervention cases, 768 learning-rule rows. Source polynomial degree selected on separate validation; local cubic baseline gets eight target calibration observations. Affine sensor calibration is supplied; alias generator is identical within source support but differs outside it. 96/96 same-family cases accepted; 0 alien cases and 48/48 alias cases accepted. 75/96 same-family transfer predictions beat local cubic. No claim of general law identification.

Phase intervention: 120/120 correctly distinguished stipulated coupled dynamics from common-driver and independent controls using counterfactual intervention, not observational correlation. Exact simulation, no real intervention.

Rules: [{"drift":false,"nlms":0.1404791532878405,"g06b":0.25682120096189487,"adaptive-reset":0.1404791532878405},{"drift":true,"nlms":0.42875932037967024,"g06b":0.3919946484610085,"adaptive-reset":0.29153536566959076}]. Compare prior G06b decay with no-decay NLMS and a stipulated reset heuristic. No new learning law or optimized comparator asserted. New seeds, fixed sequence, no pretrained weights. Preserve failures. [Raw results](G09-results.json) · [Code](G09-discovery.mjs). G08 stays prospective; no human data used.

