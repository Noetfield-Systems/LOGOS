# G22 — Low-order orbital-period commensurability scanner

**Status:** executed on a curated, source-backed catalogue of 18 selected satellites orbiting Jupiter and Saturn.

The scanner orders each primary's bodies by semi-major axis and compares every inner/outer period ratio against reduced small-integer fractions p:q, with numerator and denominator no larger than 8. The default relative-error tolerance is 1%. For every ordered triplet it also calculates the Laplace-style combination n1 − 3n2 + 2n3, where n=1/P and periods are in days.

Sources: [NASA NSSDC Jovian Satellite Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html) and [Saturnian Satellite Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturniansatfact.html). Values and provenance are in the [18-row CSV](G22-period-catalog.csv) and [provenance record](G22-data-provenance.json). A [scan summary](G22-results.json) records the executed candidate counts and highlighted pairs/triplets; run the CLI for the complete candidate table.

The default scan identifies 13 pairwise commensurability candidates and 2 three-body frequency-detuning candidates. Illustrative pair candidates include Io–Europa, Europa–Ganymede and Enceladus–Dione near 2:1. Io–Europa–Ganymede has a very small Laplace-type detuning.

**A period ratio is not proof of dynamical resonance.** Confirmation requires appropriate resonant-angle time series, libration/circulation diagnosis, and often N-body integration or phase-space/separatrix analysis. NASA describes the Galilean 1:2:4 relationship; Lari & Saillenfest (2024) explain why pairwise angle oscillation alone does not establish separate pairwise resonances ([DOI](https://doi.org/10.1007/s10569-024-10191-6)). This scanner is intended to feed candidates into existing G20 diagnostics, not duplicate them.

JPL cautions that published satellite mean elements are not precise ephemerides and directs users to Horizons for accurate ephemerides: [JPL satellite elements](https://ssd.jpl.nasa.gov/sats/elem/sep.html). The 18-object catalogue is a demonstration subset, not a complete census or a scan of thousands of bodies.

~~~sh
python experiments/G22_orbital_ratio_scanner.py --output experiments/G22-results.json
python -m unittest discover -s experiments -p 'test_G22_G23.py' -v
~~~
