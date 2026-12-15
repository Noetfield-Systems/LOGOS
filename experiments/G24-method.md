# G24 — Deterministic number audit and illustrative beat-frequency experiment

**Status:** implemented and locally tested. This is a bounded descriptive experiment, not a statistical test of anomalous recurrence.

## Question

What exact arithmetic structures are present in the owner-supplied list

\`436, 34, 35, 36, 63, 37, 313, 314, 315, 316, 613, 614, 619, 319\`

and what does a separate acoustic demonstration of 313 Hz plus 314 Hz show?

## Data and provenance

The 14 values and their supplied order were provided in a conversation on 14 December 2026. No observation timestamps, source types, capture method, sampling frame or omitted observations were supplied. The experiment preserves the supplied order but does not interpret it as chronology. Integer values are not assigned units.

## Methods

The standard-library Python implementation computes base-10 digital roots, primality, prime factorization, residues modulo 7/9/11/13, consecutive runs in the **sorted set**, exact +300 pairs and digit-reversal pairs. It emits JSON, CSV and two SVG plots.

A separate waveform demonstration treats 313 and 314 as Hz only as an explicit assumption. It synthesizes their sum into a WAV file and applies

\[
\sin(2\pi f_1t)+\sin(2\pi f_2t)
=2\sin\left(2\pi\frac{f_1+f_2}{2}t\right)\cos\left(\pi(f_2-f_1)t\right).
\]

The conventional beat rate is \(|f_2-f_1|\), which is 1 Hz for 313 and 314 Hz. The absolute-amplitude envelope repeats its maxima once per second; the signed cosine factor changes sign at half that rate.

## Exact findings

- Both set-based runs 34–37 and 313–316 have digital-root sequence \`7, 8, 9, 1\`.
- Their starting values differ by 279, a multiple of 9. This—not the +300 relation—explains the identical digital-root sequence.
- Exact +300 pairs are 313/613, 314/614 and 319/619. Since \(300\equiv3\pmod9\), each +300 shift advances the digital root by three places modulo 9; it does not preserve the root.
- Digit reversals within the supplied set are 36/63 and 316/613. Both preserve their digital root.
- A sorted-set consecutive run 613–614 is also present. This does not assert that these values were observed consecutively in time.
- The illustrative 313+314 Hz waveform has a 1 Hz conventional beat rate.

## Interpretation limits

These are exact descriptions of a selected 14-number list. They do **not** establish that the list is non-random, that the values share a common source, that they are physical frequencies, or that the acoustic demonstration describes the circumstances of the original observations.

A statistical claim requires the complete observation protocol and raw record: timestamps, source category, passive/active capture method, preselection rules, all eligible observations and the exposure denominator. The list alone is insufficient for a defensible significance test.

The sound demonstration establishes a standard interference identity; it is not evidence of biological, psychological or cosmic coupling.

## Reproduction

\`\`\`bash
python experiments/G24_number_wave_analysis.py --out-dir G24-output
python -m unittest discover -s experiments -p 'test_G24*.py' -v
\`\`\`

The implementation uses only the Python standard library.
