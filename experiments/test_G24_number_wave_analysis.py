import sys
import tempfile
import unittest
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import G24_number_wave_analysis as g24


class G24Tests(unittest.TestCase):
    def test_digital_root_sequences(self):
        self.assertEqual([g24.digital_root(n) for n in (34, 35, 36, 37)], [7, 8, 9, 1])
        self.assertEqual([g24.digital_root(n) for n in (313, 314, 315, 316)], [7, 8, 9, 1])

    def test_plus_300_is_shift_by_three_modulo_9(self):
        result = g24.analyze_numbers(g24.DEFAULT_NUMBERS)
        pairs = result["exact_plus_300_pairs"]
        self.assertEqual([(p["lower"], p["upper"]) for p in pairs],
                         [(313, 613), (314, 614), (319, 619)])
        self.assertTrue(all(p["mod9_shift"] == 3 for p in pairs))
        self.assertEqual((313 - 34) % 9, 0)

    def test_primes_and_factorization(self):
        self.assertEqual(g24.factorize(436), [(2, 2), (109, 1)])
        self.assertEqual(g24.factorize(315), [(3, 2), (5, 1), (7, 1)])
        for n in (37, 313, 613, 619):
            self.assertTrue(g24.is_prime(n))
        for n in (34, 35, 36, 63, 314, 315, 316, 614, 319):
            self.assertFalse(g24.is_prime(n))

    def test_reversals(self):
        result = g24.analyze_numbers(g24.DEFAULT_NUMBERS)
        pairs = {(p["first"], p["reversed"]) for p in result["digit_reversal_pairs"]}
        self.assertEqual(pairs, {(36, 63), (316, 613)})

    def test_sorted_set_runs(self):
        result = g24.analyze_numbers(g24.DEFAULT_NUMBERS)
        self.assertEqual(result["consecutive_runs_in_sorted_set"],
                         [[34, 35, 36, 37], [313, 314, 315, 316], [613, 614]])

    def test_wav_and_svg_outputs(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            result = g24.create_wave_outputs(out, 0.2, 16000, 313, 314)
            self.assertEqual(result["beat_frequency_hz"], 1)
            with wave.open(str(out / "G24-313-314-beat-demo.wav"), "rb") as audio:
                self.assertEqual(audio.getframerate(), 16000)
                self.assertEqual(audio.getnframes(), 3200)
            self.assertTrue((out / "G24-waveform-short-window.svg").is_file())
            self.assertTrue((out / "G24-beat-envelope.svg").is_file())


if __name__ == "__main__":
    unittest.main()
