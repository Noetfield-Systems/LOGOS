#!/usr/bin/env python3
"""G21: box-counting dimension of binary images; Pillow is optional for raster files."""
import argparse
import json
import math
import re
from pathlib import Path


def sierpinski_carpet(depth=5):
    if not 1 <= depth <= 7:
        raise ValueError("depth must be 1..7")
    size = 3 ** depth
    rows = []
    for y in range(size):
        row = []
        for x in range(size):
            a, b, keep = x, y, True
            for _ in range(depth):
                if a % 3 == 1 and b % 3 == 1:
                    keep = False
                    break
                a //= 3
                b //= 3
            row.append(keep)
        rows.append(row)
    return rows


def box_count(mask, size, offset_x=0, offset_y=0):
    if size < 1 or not 0 <= offset_x < size or not 0 <= offset_y < size:
        raise ValueError("invalid box size or grid offset")
    h, w = len(mask), len(mask[0])
    count = 0
    for y in range(-offset_y, h, size):
        ya, yb = max(0, y), min(h, y + size)
        for x in range(-offset_x, w, size):
            xa, xb = max(0, x), min(w, x + size)
            if any(any(mask[yy][xa:xb]) for yy in range(ya, yb)):
                count += 1
    return count


def fit_dimension(pairs):
    if len(pairs) < 2:
        raise ValueError("at least two occupied scales are required")
    xs = [math.log(1 / s) for s, _ in pairs]
    ys = [math.log(n) for _, n in pairs]
    xm, ym = sum(xs) / len(xs), sum(ys) / len(ys)
    den = sum((x - xm) ** 2 for x in xs)
    if den == 0:
        raise ValueError("scale values have no variance")
    slope = sum((x - xm) * (y - ym) for x, y in zip(xs, ys)) / den
    intercept = ym - slope * xm
    total = sum((y - ym) ** 2 for y in ys)
    residual = sum((y - (slope*x + intercept)) ** 2 for x, y in zip(xs, ys))
    r2 = 1.0 if total == 0 and residual == 0 else (0.0 if total == 0 else 1 - residual / total)
    return slope, intercept, r2


def analyze(mask, sizes):
    if not mask or not mask[0] or any(len(r) != len(mask[0]) for r in mask):
        raise ValueError("mask must be a nonempty rectangular matrix")
    h, w = len(mask), len(mask[0])
    sizes = sorted(set(int(s) for s in sizes if 1 <= int(s) <= max(w, h)))
    pairs = [(s, box_count(mask, s)) for s in sizes]
    pairs = [(s, n) for s, n in pairs if n > 0]
    slope, intercept, r2 = fit_dimension(pairs)
    origins = {}
    for ox_name, oy_name in [("zero", "zero"), ("half", "zero"), ("zero", "half"), ("half", "half")]:
        sample = []
        for s in sizes:
            ox = 0 if ox_name == "zero" else s // 2
            oy = 0 if oy_name == "zero" else s // 2
            n = box_count(mask, s, ox, oy)
            if n:
                sample.append((s, n))
        if len(sample) >= 2:
            origins["x=" + ox_name + ",y=" + oy_name] = fit_dimension(sample)[0]
    return {
        "width_pixels": w, "height_pixels": h,
        "foreground_pixels": sum(sum(bool(v) for v in row) for row in mask),
        "box_counts": [{"box_size_pixels": s, "occupied_boxes": n} for s, n in pairs],
        "box_counting_dimension_estimate": slope,
        "log_log_intercept": intercept, "log_log_r_squared": r2,
        "fit_scales": len(pairs),
        "grid_origin_sensitivity_dimensions": origins,
        "grid_origin_sensitivity_range": [min(origins.values()), max(origins.values())] if origins else None,
        "method": "top-left square-grid box counting; OLS of log N(epsilon) versus log(1/epsilon); half-box grid origins reported",
        "limits": [
            "Finite-raster, finite-scale estimate; not proof of exact self-similarity or a power law at all scales.",
            "Thresholding, segmentation, resolution, grid origin and scale selection affect the estimate.",
            "A grayscale threshold alone is not a hydrological river/channel segmentation method.",
            "For real imagery compare alternate thresholds, grid origins and scale windows."
        ]
    }


def read_ascii_pbm_pgm(path):
    raw = path.read_bytes()
    if not raw.startswith((b"P1", b"P2")):
        raise ValueError("built-in reader supports ASCII P1/P2; install Pillow for JPEG/PNG/TIFF")
    tokens = re.sub(rb"#[^\r\n]*", b" ", raw).decode("ascii").split()
    magic, w, h = tokens[0], int(tokens[1]), int(tokens[2])
    maxv = 1 if magic == "P1" else int(tokens[3])
    vals = [int(v) for v in (tokens[3:] if magic == "P1" else tokens[4:])]
    if w < 1 or h < 1 or len(vals) != w*h:
        raise ValueError("invalid image dimensions or pixel count")
    if magic == "P1":
        pixels = [0 if v == 1 else 255 for v in vals]
    else:
        if maxv < 1 or maxv > 65535 or any(v < 0 or v > maxv for v in vals):
            raise ValueError("invalid PGM pixel range")
        pixels = [round(v * 255 / maxv) for v in vals]
    return w, h, pixels


def load_image(path):
    if path.suffix.lower() in {".pbm", ".pgm"}:
        return read_ascii_pbm_pgm(path)
    try:
        from PIL import Image
    except ImportError as exc:
        raise RuntimeError("JPEG/PNG/TIFF input requires Pillow: python -m pip install Pillow") from exc
    with Image.open(path) as im:
        gray = im.convert("L")
        return gray.width, gray.height, list(gray.getdata())


def to_mask(w, h, pixels, threshold=127, foreground="dark"):
    if len(pixels) != w*h or not 0 <= threshold <= 255 or foreground not in ("dark", "bright"):
        raise ValueError("invalid pixels, threshold or foreground")
    return [[(v <= threshold if foreground == "dark" else v >= threshold)
             for v in pixels[y*w:(y+1)*w]] for y in range(h)]


def write_pgm(mask, path):
    with open(path, "w", encoding="ascii") as f:
        f.write("P2\n" + str(len(mask[0])) + " " + str(len(mask)) + "\n255\n")
        for row in mask:
            f.write(" ".join("0" if x else "255" for x in row) + "\n")


def write_svg(result, path):
    points = [(math.log(1/s), math.log(n)) for s, n in
              [(x["box_size_pixels"], x["occupied_boxes"]) for x in result["box_counts"]]]
    d, c = result["box_counting_dimension_estimate"], result["log_log_intercept"]
    width, height, left, top, pw, ph = 900, 520, 90, 70, 775, 365
    xmin, xmax = min(x for x, y in points), max(x for x, y in points)
    ymin, ymax = min(y for x, y in points), max(y for x, y in points)
    pad = max(0.1, (ymax-ymin)*0.18)
    ymin -= pad; ymax += pad
    sx = lambda x: left + (x-xmin)/(xmax-xmin)*pw
    sy = lambda y: top + (ymax-y)/(ymax-ymin)*ph
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520">',
           '<rect width="100%" height="100%" fill="white"/>',
           '<text x="450" y="35" text-anchor="middle" font-family="Arial" font-size="22">G21 — box-counting fit</text>']
    for i in range(6):
        y = ymin + (ymax-ymin)*i/5
        svg += ['<line x1="90" y1="' + str(sy(y)) + '" x2="865" y2="' + str(sy(y)) + '" stroke="#e5e7eb"/>',
                '<text x="78" y="' + str(sy(y)+4) + '" text-anchor="end" font-size="12">' + format(y,'.2f') + '</text>']
    svg += ['<line x1="90" y1="70" x2="90" y2="435" stroke="#111827"/>',
            '<line x1="90" y1="435" x2="865" y2="435" stroke="#111827"/>',
            '<text x="480" y="495" text-anchor="middle">log(1 / box size)</text>']
    for x,y in points:
        svg.append('<circle cx="' + str(sx(x)) + '" cy="' + str(sy(y)) + '" r="5" fill="#2563eb"/>')
    svg.append('<line x1="' + str(sx(xmin)) + '" y1="' + str(sy(d*xmin+c)) + '" x2="' + str(sx(xmax)) + '" y2="' + str(sy(d*xmax+c)) + '" stroke="#ea580c" stroke-width="2"/>')
    svg.append('<text x="110" y="100" font-size="15">D ≈ ' + format(d,'.6f') + '; R² = ' + format(result["log_log_r_squared"],'.6f') + '</text></svg>')
    Path(path).write_text("\n".join(svg), encoding="utf-8")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--input")
    p.add_argument("--threshold", type=int, default=127)
    p.add_argument("--foreground", choices=["dark", "bright"], default="dark")
    p.add_argument("--box-sizes")
    p.add_argument("--demo-depth", type=int, default=5)
    p.add_argument("--out-dir", default="G21-output")
    a = p.parse_args()
    out = Path(a.out_dir); out.mkdir(parents=True, exist_ok=True)
    if a.input:
        source_path = Path(a.input)
        w,h,pixels = load_image(source_path)
        mask = to_mask(w,h,pixels,a.threshold,a.foreground)
        source = {"type":"user_supplied_image","path_basename":source_path.name,"threshold":a.threshold,"foreground":a.foreground}
        sizes = [2**i for i in range(int(math.log2(max(2,min(w,h))))+1)]
    else:
        mask = sierpinski_carpet(a.demo_depth)
        source = {"type":"synthetic_sierpinski_carpet","depth":a.demo_depth,"theoretical_dimension":math.log(8)/math.log(3)}
        sizes = [3**i for i in range(a.demo_depth)]
        write_pgm(mask,out/"G21-sierpinski-carpet.pgm")
    if a.box_sizes: sizes = [int(x) for x in a.box_sizes.split(",")]
    result = analyze(mask,sizes)
    result.update({"experiment":"LOGOS G21 — box-counting fractal-dimension estimate","source":source})
    if source["type"] == "synthetic_sierpinski_carpet":
        result["absolute_error_against_theoretical_dimension"] = abs(result["box_counting_dimension_estimate"]-source["theoretical_dimension"])
    (out/"G21-results.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    write_svg(result,out/"G21-box-counting-fit.svg")
    print(json.dumps(result,indent=2))


if __name__ == "__main__":
    main()
