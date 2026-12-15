import unittest
from pathlib import Path
import G22_orbital_ratio_scanner as g

ROOT=Path(__file__).resolve().parent
class G22Tests(unittest.TestCase):
    def test_catalogue_and_known_commensurabilities(self):
        data=g.load_catalog(ROOT/"G22-period-catalog.csv")
        prov=__import__("json").loads((ROOT/"G22-data-provenance.json").read_text())
        r=g.analyze(data,prov)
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
        x=g.best_small_ratio(2.001,8)
        self.assertEqual((x["p"],x["q"]),(2,1))
if __name__=="__main__":unittest.main()
