# R016 — Fractal scaling, orbital commensurability and vibrational geometry

**Status:** interdisciplinary synthesis connecting three executable LOGOS laboratory modules. The methods differ by domain; no single universal physical law is claimed.

## Common research question

Across branching geometry, celestial mechanics and vibrating matter, compact mathematical models expose recurring structure. The scientific questions are distinct:

- Fractal analysis asks whether a measured object follows a scale-dependent count relation over a declared finite range.
- Orbital resonance asks whether a phase relation is dynamically bounded; a near-integer period ratio is only a candidate screen.
- Vibrational geometry asks how an eigenvalue problem and boundary conditions determine natural modes and nodal sets.

The useful connection is methodological: define the observation operator and model, extract a candidate structure, compare it with a mathematical or independent reference, and test sensitivity to measurement choices and physical assumptions.

## Scale laws and fractal dimension

For a binary image, box-counting dimension is estimated from the slope of log N(epsilon) against log(1/epsilon). The result depends on segmentation, finite resolution, scale window and grid origin. The [USGS fractal report](https://pubs.usgs.gov/of/1991/0018/report.pdf) presents the coastline/box-counting context; later image-analysis research documents estimator sensitivity (Wu et al. 2020, [DOI](https://doi.org/10.1016/j.rineng.2020.100106); Li, Du & Sun 2009, [DOI](https://doi.org/10.1016/j.patcog.2009.03.001)).

G21 validates the implementation on a depth-5 Sierpiński carpet with exact dimension log(8)/log(3). The aligned grid recovers the exact value to floating-point precision, while alternate grid origins yield lower estimates for the same finite raster. This is a reproducible benchmark and a direct measurement of alignment sensitivity, not evidence that a river or biological image has the same dimension.

NASA Earth Observatory's [Mississippi River Delta page](https://science.nasa.gov/earth/earth-observatory/mississippi-river-delta-8103/) is a candidate real-image source. No source image was analyzed in the current G21 run. A reviewed hydrological channel mask is required before claiming a river-network dimension.

## Integer ratios and dynamical resonance

For adjacent orbiting bodies, a period ratio close to p:q is a commensurability. Dynamical resonance additionally requires suitable resonant-angle behaviour, including libration rather than circulation. G22 searches a curated NASA NSSDC satellite subset for reduced small-integer pair ratios and a three-body frequency combination. It produces candidates rather than physical resonance confirmations.

The Io–Europa–Ganymede 1:2:4 chain is a documented resonance (NASA [Ganymede facts](https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/)). Lari & Saillenfest (2024) distinguish the true three-body Laplace resonance from pairwise-angle oscillations that do not constitute independent genuine pairwise resonances ([DOI](https://doi.org/10.1007/s10569-024-10191-6)). G22 feeds candidate discovery into the more detailed G20 resonant-angle diagnostics rather than duplicating them.

## Vibrational eigenmodes and nodal geometry

For a simply supported isotropic thin rectangular plate, Kirchhoff–Love theory determines eigenfrequencies from flexural rigidity, density, thickness and dimensions. The corresponding mode shapes determine nodal lines. Chladni demonstrations show particles gathering around nodal regions; their patterns depend on geometry, material, support conditions and excitation ([University of Colorado Boulder](https://physicslabs.colorado.edu/demos/oscillations-and-waves/instruments/resonance-in-plates-bars-solids/chladni-figures/); [University of Toronto](https://www.physics.utoronto.ca/~phy326/chladni/); [Harvard Natural Sciences](https://sciencedemonstrations.fas.harvard.edu/presentations/chladni-plates/)). See also this [open-access thin-plate study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6812332/).

G23 computes five modes of an ideal simply supported aluminum plate. It does not solve granular transport or prove that frequency alone organizes arbitrary matter. The physical geometry and boundary conditions are part of the model.

## Shared LOGOS workflow

1. Preserve source data and measurement conventions.
2. State the forward model and boundary conditions.
3. Extract candidate structure with a reproducible algorithm.
4. Compare with exact, synthetic or independently sourced reference data.
5. Test sensitivity to segmentation, scale, phase, boundary conditions or uncertainty.
6. Keep numerical candidates separate from mechanistic confirmation.

## Open questions

- How stable are natural river-network dimension estimates across segmentation, resolution, grid origins and scale windows?
- Which G22 candidates persist under osculating-element integrations, posterior uncertainty and phase-space/separatrix analysis?
- How closely do G23 modal predictions match an actual plate with measured supports, material properties and excitation?
- Which methodological parts can be reused across domains without conflating distinct physical mechanisms?

## Executable records

- G21: experiments/G21-method.md
- G22: experiments/G22-method.md
- G23: experiments/G23-method.md
- G20: research/15-harmonic-ratios-and-physical-resonance.md
