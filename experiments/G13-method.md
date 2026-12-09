# G13 — Real-data frequency and law atlas

Executed analysis of three historical, public-domain datasets (upstream metadata): NOAA sunspots (309 annual), US unemployment (203 quarterly), Mauna Loa atmospheric CO2 (weekly). The exact source Git commit, blob, metadata and retained input are in [provenance](real-data/provenance.json). G04 historical snapshot comparison: {"sunspots":true,"unemployment":true}. Original series preserved. 

Train first 80% by time, select one harmonic period on an internal temporal validation split, fit linear trend plus harmonic on all training observations, evaluate the final contiguous 20% against trend, mean, persistence and detrended AR(1). Missing observations excluded, original time index retained. Results:

| Domain | Training observations | Test observations | Period (samples) | RMSE harmonic | RMSE trend | RMSE AR1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| sunspots | 247 | 62 | 11.25 | 69.1580 | 59.2782 | 56.7186 |
| unemployment | 162 | 41 | 37.25 | 1.9265 | 1.8605 | 1.0937 |
| co2 | 1768 | 457 | 52.25 | 3.7138 | 4.2295 | 4.1271 |

These are separate domains and units; no common causal law is demonstrated. Historical revised macro data are not vintage data. No claim of superiority beyond this split. [Code](real-atlas.mjs) · [Raw results](G13-results.json).
