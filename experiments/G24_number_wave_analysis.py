#!/usr/bin/env python3
"""LOGOS G24: deterministic number audit and illustrative acoustic beat demo.

Input values remain unitless observations. The sound demo separately assumes
313 and 314 are frequencies in Hz. Standard library only.
"""
import argparse
import csv
import html
import json
import math
import struct
import wave
from collections import defaultdict
from pathlib import Path

DEFAULT_NUMBERS = [436, 34, 35, 36, 63, 37, 313, 314, 315, 316, 613, 614, 619, 319]


def digital_root(n):
    if n <= 0:
        raise ValueError("Expected positive integers.")
    return 1 + (n - 1) % 9


def factorize(n):
    factors, divisor = [], 2
    while divisor * divisor <= n:
        exponent = 0
        while n % divisor == 0:
            n //= divisor
            exponent += 1
        if exponent:
            factors.append((divisor, exponent))
        divisor = 3 if divisor == 2 else divisor + 2
    if n > 1:
        factors.append((n, 1))
    return factors


def is_prime(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2
    return True


def _factor_text(factors):
    return " × ".join(f"{p}^{e}" if e > 1 else str(p) for p, e in factors)


def _consecutive_runs(values):
    ordered = sorted(set(values))
    runs = []
    for n in ordered:
        if not runs or n != runs[-1][-1] + 1:
            runs.append([n])
        else:
            runs[-1].append(n)
    return [run for run in runs if len(run) > 1]


def analyze_numbers(numbers):
    if not numbers or any(n <= 0 for n in numbers):
        raise ValueError("Provide at least one positive integer.")
    rows = []
    for position, n in enumerate(numbers, 1):
        factors = factorize(n)
        rows.append({
            "original_position": position,
            "number": n,
            "digital_root_base10": digital_root(n),
            "is_prime": is_prime(n),
            "prime_factorization": _factor_text(factors),
            "mod_7": n % 7, "mod_9": n % 9,
            "mod_11": n % 11, "mod_13": n % 13,
        })

    values = set(numbers)
    offsets = [
        {"lower": n, "upper": n + 300, "difference": 300,
         "lower_digital_root": digital_root(n),
         "upper_digital_root": digital_root(n + 300),
         "mod9_shift": 300 % 9}
        for n in sorted(values) if n + 300 in values
    ]
    reversals = []
    for n in sorted(values):
        reverse = int(str(n)[::-1])
        if reverse in values and n < reverse:
            reversals.append({
                "first": n, "reversed": reverse,
                "first_digital_root": digital_root(n),
                "reversed_digital_root": digital_root(reverse),
            })
    groups = defaultdict(list)
    for n in numbers:
        groups[str(digital_root(n))].append(n)
    runs = _consecutive_runs(numbers)
    run_map = {run[0]: run for run in runs}
    comparison = None
    if run_map.get(34) == [34, 35, 36, 37] and run_map.get(313) == [313, 314, 315, 316]:
        comparison = {
            "run_a": [34, 35, 36, 37],
            "run_b": [313, 314, 315, 316],
            "start_difference": 279,
            "start_difference_is_multiple_of_9": True,
            "digital_root_sequence_a": [7, 8, 9, 1],
            "digital_root_sequence_b": [7, 8, 9, 1],
        }
    return {
        "experiment": "LOGOS G24 deterministic number audit",
        "input": {"numbers_in_original_order": numbers, "count": len(numbers),
                  "interpretation": "unitless observed values; no physical unit inferred"},
        "rows": rows,
        "digital_root_groups": dict(sorted(groups.items(), key=lambda item: int(item[0]))),
        "consecutive_runs_in_sorted_set": runs,
        "exact_plus_300_pairs": offsets,
        "digit_reversal_pairs": reversals,
        "four_term_run_comparison": comparison,
        "methodological_limits": [
            "Descriptive arithmetic only; this is not a statistical test of non-randomness.",
            "Input order is preserved but is not assumed to represent chronology.",
            "Base-10 digital roots are determined by residues modulo 9.",
            "Adding 300 shifts the residue modulo 9 by 3; it does not preserve digital roots.",
            "A physical frequency interpretation requires an independently established unit such as Hz.",
        ],
    }


def write_number_outputs(result, out_dir):
    (out_dir / "G24-number-analysis.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    fields = ["original_position", "number", "digital_root_base10", "is_prime",
              "prime_factorization", "mod_7", "mod_9", "mod_11", "mod_13"]
    with (out_dir / "G24-number-analysis.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows({k: row[k] for k in fields} for row in result["rows"])


def _svg_plot(path, title, x_label, y_label, series, x_max, y_min, y_max):
    width, height, left, right, top, bottom = 1000, 460, 90, 30, 60, 75
    plot_w, plot_h = width - left - right, height - top - bottom
    def sx(x):
        return left + x / x_max * plot_w
    def sy(y):
        return top + (y_max - y) / (y_max - y_min) * plot_h
    colors = ["#2563eb", "#ea580c", "#16a34a"]
    svg = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}">',
        '<rect width="100%" height="100%" fill="white"/>',
        f'<text x="{width/2}" y="32" text-anchor="middle" font-family="Arial" font-size="22">{html.escape(title)}</text>',
    ]
    for i in range(6):
        x = x_max * i / 5
        px = sx(x)
        svg += [f'<line x1="{px}" y1="{top}" x2="{px}" y2="{top+plot_h}" stroke="#e5e7eb"/>',
                f'<text x="{px}" y="{top+plot_h+22}" text-anchor="middle" font-family="Arial" font-size="12">{x:.3f}</text>']
    for i in range(5):
        y = y_min + (y_max-y_min) * i / 4
        py = sy(y)
        svg += [f'<line x1="{left}" y1="{py}" x2="{left+plot_w}" y2="{py}" stroke="#e5e7eb"/>',
                f'<text x="{left-10}" y="{py+4}" text-anchor="end" font-family="Arial" font-size="12">{y:.2f}</text>']
    svg += [
        f'<line x1="{left}" y1="{top+plot_h}" x2="{left+plot_w}" y2="{top+plot_h}" stroke="#111827"/>',
        f'<text x="{left+plot_w/2}" y="{height-18}" text-anchor="middle" font-family="Arial" font-size="15">{html.escape(x_label)}</text>',
        f'<text x="20" y="{top+plot_h/2}" transform="rotate(-90 20 {top+plot_h/2})" text-anchor="middle" font-family="Arial" font-size="15">{html.escape(y_label)}</text>',
    ]
    for i, (label, points) in enumerate(series):
        coords = " ".join(f"{sx(x):.2f},{sy(y):.2f}" for x, y in points)
        color = colors[i % len(colors)]
        svg.append(f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="2"/>')
        svg.append(f'<text x="{left+plot_w-160}" y="{top+20+i*20}" font-family="Arial" font-size="13" fill="{color}">{html.escape(label)}</text>')
    svg.append("</svg>")
    path.write_text("\n".join(svg), encoding="utf-8")


def create_wave_outputs(out_dir, duration=3.0, sample_rate=44100, f1=313.0, f2=314.0):
    if duration <= 0 or sample_rate < 8000 or f1 <= 0 or f2 <= 0:
        raise ValueError("Invalid duration, sample rate or frequency.")
    count = round(duration * sample_rate)
    wav_path = out_dir / "G24-313-314-beat-demo.wav"
    with wave.open(str(wav_path), "wb") as audio:
        audio.setnchannels(1)
        audio.setsampwidth(2)
        audio.setframerate(sample_rate)
        frames = bytearray()
        for i in range(count):
            t = i / sample_rate
            sample = (math.sin(2 * math.pi * f1 * t) +
                      math.sin(2 * math.pi * f2 * t)) / 2 * 0.85
            frames.extend(struct.pack("<h", int(max(-1, min(1, sample)) * 32767)))
        audio.writeframes(frames)

    short = min(0.04, duration)
    raw_a, raw_b, summed = [], [], []
    for i in range(1001):
        t = short * i / 1000
        a, b = math.sin(2*math.pi*f1*t), math.sin(2*math.pi*f2*t)
        raw_a.append((t, a)); raw_b.append((t, b)); summed.append((t, (a+b)/2))
    _svg_plot(out_dir / "G24-waveform-short-window.svg",
              "G24 — nearby sine waves", "Time (seconds)", "Amplitude",
              [(f"{f1:g} Hz", raw_a), (f"{f2:g} Hz", raw_b), ("sum / 2", summed)],
              short, -1.1, 1.1)

    delta = abs(f2 - f1)
    env_duration = min(duration, max(2.0, 2.0/delta if delta else duration))
    envelope = [(env_duration*i/2000, 2*abs(math.cos(math.pi*delta*env_duration*i/2000)))
                for i in range(2001)]
    _svg_plot(out_dir / "G24-beat-envelope.svg",
              f"G24 — beat envelope |Δf| = {delta:g} Hz",
              "Time (seconds)", "Envelope amplitude",
              [(f"absolute envelope ({delta:g} Hz beat)", envelope)],
              env_duration, 0, 2.1)
    return {
        "assumption": "313 and 314 are treated as acoustic frequencies in Hz for this demonstration only.",
        "frequency_a_hz": f1, "frequency_b_hz": f2,
        "carrier_frequency_hz": (f1+f2)/2, "beat_frequency_hz": delta,
        "identity": "sin(2πf1t)+sin(2πf2t)=2sin(2π((f1+f2)/2)t)cos(π(f2-f1)t)",
        "duration_seconds": duration, "sample_rate_hz": sample_rate,
        "wav_file": wav_path.name,
        "plots": ["G24-waveform-short-window.svg", "G24-beat-envelope.svg"],
    }


def parse_numbers(raw):
    try:
        numbers = [int(part.strip()) for part in raw.split(",") if part.strip()]
    except ValueError as exc:
        raise argparse.ArgumentTypeError("Use comma-separated positive integers.") from exc
    if not numbers or any(n <= 0 for n in numbers):
        raise argparse.ArgumentTypeError("Use comma-separated positive integers.")
    return numbers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out-dir", default="G24-output")
    parser.add_argument("--duration", type=float, default=3.0)
    parser.add_argument("--sample-rate", type=int, default=44100)
    parser.add_argument("--frequency-a", type=float, default=313.0)
    parser.add_argument("--frequency-b", type=float, default=314.0)
    parser.add_argument("--numbers", type=parse_numbers, default=DEFAULT_NUMBERS)
    args = parser.parse_args()
    out = Path(args.out_dir).expanduser().resolve()
    out.mkdir(parents=True, exist_ok=True)
    result = analyze_numbers(args.numbers)
    write_number_outputs(result, out)
    wave_result = create_wave_outputs(out, args.duration, args.sample_rate,
                                      args.frequency_a, args.frequency_b)
    (out / "G24-wave-assumption.json").write_text(
        json.dumps(wave_result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"G24 outputs: {out}")
    print("Consecutive runs:", result["consecutive_runs_in_sorted_set"])
    print("+300 pairs:", result["exact_plus_300_pairs"])
    print("Digit reversals:", result["digit_reversal_pairs"])
    print("Illustrative beat frequency:", wave_result["beat_frequency_hz"], "Hz")


if __name__ == "__main__":
    main()
