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
