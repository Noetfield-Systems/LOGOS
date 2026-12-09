# LOGOS laboratory

Run with Node.js 20+:

    node experiments/run.mjs

The first two experiments were executed in a JavaScript research runtime. Raw results are recorded in [G01-results.json](G01-results.json) and [G02-results.json](G02-results.json). The runtime is not founder hardware. Neither experiment uses pretrained models or actual personal data.

## G01 — Ordered generative signatures
200/200 oriented synthetic paths correctly distinguished by signed area; endpoint and event counts identical within paired seed. 88/100 shuffled paths also produce nonzero area; 6/100 reach the same absolute magnitude as an ordered path. This demonstrates that temporal features retain information missed by aggregate counts, but also that nonzero area alone cannot prove organized genesis. Balanced endpoint-only discrimination is 50% by construction. Direction labels refer to event ordering in the code, not geographic clockwise orientation. Designed toy families and no independent learned classifier.

## G02 — Frequency recovery
Exact integer-bin sinusoidal mixtures (256 samples) and a fixed 32-bin search. Both true peaks recovered in 40/40 at uniform noise amplitude 0; 40/40 at uniform noise amplitude 0.5; 40/40 at uniform noise amplitude 2; 19/40 at uniform noise amplitude 5. Noise amplitude is not SNR. The method is ordinary direct Fourier projection, not a novel algorithm. Off-grid frequencies, other noise processes and real signals are untested.

Both studies are bounded demonstrations, not evidence for a universal generative signature, anomalous transmission or physical intelligence. No energy, runtime advantage or commercial value is claimed. See [roadmap](../ROADMAP.md) for further work.
