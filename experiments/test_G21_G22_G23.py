import math, tempfile, unittest
from pathlib import Path
import G21_fractal_dimension as g

class G21Tests(unittest.TestCase):
    def test_exact_sierpinski_dimension_and_grid_sensitivity(self):
        r=g.analyze(g.sierpinski_carpet(5),[1,3,9,27,81])
        self.assertAlmostEqual(r["box_counting_dimension_estimate"],math.log(8)/math.log(3),places=12)
        self.assertAlmostEqual(r["log_log_r_squared"],1.0,places=12)
        self.assertEqual([x["occupied_boxes"] for x in r["box_counts"]],[32768,4096,512,64,8])
        self.assertGreater(r["grid_origin_sensitivity_range"][0],1.7)
        self.assertAlmostEqual(r["grid_origin_sensitivity_range"][1],math.log(8)/math.log(3),places=12)
    def test_ascii_pgm_roundtrip(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"x.pgm"; mask=[[True,False],[False,True]]
            g.write_pgm(mask,p); w,h,pixels=g.read_ascii_pbm_pgm(p)
            self.assertEqual(g.to_mask(w,h,pixels),mask)
if __name__=="__main__": unittest.main()
