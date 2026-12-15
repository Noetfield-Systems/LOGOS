# G21 — Fractal dimension from binary images

**Status:** executable; synthetic reference demonstration completed. A real-world river/channel image has not yet been segmented or measured in this release.

G21 converts grayscale images to a binary foreground mask and estimates box-counting dimension from the slope in log N(epsilon) against log(1/epsilon). It accepts ASCII PBM/PGM directly; JPEG, PNG and TIFF require optional Pillow. The output includes the finite-scale fit, R-squared and alternate half-box grid-origin estimates.

The synthetic depth-5 Sierpiński carpet is 243×243 pixels. Occupied-box counts for widths 1, 3, 9, 27 and 81 are 32768, 4096, 512, 64 and 8. The aligned-grid fit is 1.8927892607143721, matching the exact dimension log(8)/log(3)=1.892789260714372. Its R-squared is 1.0. Alternate half-box origins yield estimates from about 1.7528 to 1.8928; this sensitivity is retained rather than hidden.

The [NASA Earth Observatory Mississippi River Delta page](https://science.nasa.gov/earth/earth-observatory/mississippi-river-delta-8103/) (7 October 2007) describes Landsat observations including 1976 and 2001. It is recorded as a candidate real-image source in [G21 data provenance](G21-data-provenance.json). The [synthetic reference result](G21-results.json) and [box-counting fit plot](G21-box-counting-fit.svg) are committed with the experiment. No NASA image or derived channel mask was downloaded or measured in this run. A reviewed river/channel segmentation is required: grayscale thresholding alone is not a hydrological segmentation algorithm.

Finite raster measurements do not prove exact self-similarity or a power law at all scales. Results depend on segmentation, resolution, threshold, grid origin and scale window. Compare alternate thresholds, mask variants and scales before interpreting natural images. See [USGS Open-File Report 91-18](https://pubs.usgs.gov/of/1991/0018/report.pdf), Wu et al. 2020 ([DOI](https://doi.org/10.1016/j.rineng.2020.100106)) and Li, Du & Sun 2009 ([DOI](https://doi.org/10.1016/j.patcog.2009.03.001)).

~~~sh
python experiments/G21_fractal_dimension.py --out-dir G21-output
python -m unittest discover -s experiments -p 'test_G21_G22_G23.py' -v
~~~
