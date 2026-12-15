import unittest
from pathlib import Path
import G22_orbital_ratio_scanner as g22

ROOT=Path(__file__).resolve().parent
class G22Tests(unittest.TestCase):
    def test_catalogue_and_known_commensurabilities(self):
        data=g22.load_catalog(ROOT/"G22-period-catalog.csv")
        prov=__import__("json").loads((ROOT/"G22-data-provenance.json").read_text())
        r=g22.analyze(data,prov)
        self.assertEqual(len(data),18)
        pairs=r["pair_scan"]["candidates"]
        self.assertEqual(r["pair_scan"]["candidate_count"],13)
        self.assertEqual(next(x for x in pairs if (x["inner_body"],x["outer_body"])==("Io","Europa"))["candidate_ratio"],"2:1")
        self.assertEqual(next(x for x in pairs if (x["inner_body"],x["outer_body"])==("Enceladus","Dione"))["candidate_ratio"],"2:1")
        trip=r["three_body_scan"]["candidates"]
        self.assertEqual(r["three_body_scan"]["candidate_count"],2)
        gal=next(x for x in trip if x["ordered_bodies"]==["Io","Europa","Ganymede"])
        self.assertLess(gal["absolute_relative_detuning"],1e-6)
        self.assertTrue(all(x["classification"].endswith("only") for x in pairs))
        self.assertTrue(all("not_dynamical_confirmation" in x["classification"] for x in trip))
    def test_rational_fraction_is_reduced(self):
        x=g22.best_small_ratio(2.001,8)
        self.assertEqual((x["p"],x["q"]),(2,1))

import unittest,tempfile
from pathlib import Path
import G23_chladni_plate as g23

class G23Tests(unittest.TestCase):
    def test_frequency_and_thickness_scaling(self):
        a=(2,1,.3,.3,69e9,2700,.001,.33)
        f1=g23.frequency(*a);f2=g23.frequency(2,1,.3,.3,69e9,2700,.002,.33)
        self.assertGreater(f1,0);self.assertAlmostEqual(f2/f1,2,places=12)
    def test_nodal_geometry_and_svg(self):
        n=g23.nodal_lines(3,2)
        self.assertEqual(n["internal_vertical_x_over_length"],[1/3,2/3])
        self.assertEqual(n["internal_horizontal_y_over_length"],[.5])
        with tempfile.TemporaryDirectory() as d:
            params={"length_x_m":.3,"length_y_m":.3,"thickness_m":.001,"young_pa":69e9,"density_kg_m3":2700,"poisson_ratio":.33}
            r=g23.simulate([(1,1),(3,2)],params,d)
            self.assertEqual(len(r["modes"]),2)
            self.assertTrue((Path(d)/"G23-mode-3-2.svg").is_file())
            self.assertEqual(r["modes"][1]["internal_vertical_nodal_lines"],2)
    def test_rectangular_plate_render_preserves_aspect(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"mode.svg";g23.svg_mode(2,1,100,.2,.3,p,res=24)
            text=p.read_text()
            self.assertIn('width="400.00" height="600.00"',text)
if __name__=="__main__":unittest.main()

if __name__=="__main__":unittest.main()
