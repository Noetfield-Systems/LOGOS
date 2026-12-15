# G23 — Vibrating plate modes and Chladni nodal geometry

G23 implements Kirchhoff–Love thin-plate theory for an isotropic rectangular plate with all four edges simply supported. It calculates flexural rigidity, modal eigenfrequencies and nodal lines for each (m,n) mode, then emits SVG mode diagrams.

D = E h^3 / (12(1−nu²)); omega_mn = pi² sqrt(D/(rho h)) ((m/a)²+(n/b)²); f=omega/(2pi). The mode shape is sin(m pi x/a) sin(n pi y/b). Gold markers on SVG node lines are illustrative deposits only; the code does not simulate granular transport.

The default 300 mm × 300 mm, 1 mm aluminum plate (E=69 GPa, rho=2700 kg/m³, nu=0.33) produces five modes: (1,1) 53.963 Hz; (2,1) 134.908 Hz; (2,2) 215.852 Hz; (3,2) 350.760 Hz; (4,3) 674.538 Hz. Results and parameters are retained in [G23-results.json](G23-results.json).

Chladni plate demonstrations show grains accumulating along nodal regions. Their patterns depend on the plate geometry, material, support conditions, resonant mode, forcing and damping. See [University of Colorado Boulder](https://physicslabs.colorado.edu/demos/oscillations-and-waves/instruments/resonance-in-plates-bars-solids/chladni-figures/), [University of Toronto](https://www.physics.utoronto.ca/~phy326/chladni/) and [Harvard Natural Sciences](https://sciencedemonstrations.fas.harvard.edu/presentations/chladni-plates). For thin-plate experimental comparison, see this [open-access study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6812332/).

This is an ideal simply-supported plate model, not a full finite-element model of a specific free, clamped or center-supported apparatus. Real support conditions change its modes. It calculates eigenmodes, not forced response, granular trajectories or particle friction.

~~~sh
python experiments/G23_chladni_plate.py --out-dir G23-output
python -m unittest discover -s experiments -p 'test_G22_G23.py' -v
~~~
