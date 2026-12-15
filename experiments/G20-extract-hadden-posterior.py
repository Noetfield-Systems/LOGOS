#!/usr/bin/env python3
"""Extract correlated Kepler-223 period samples from Hadden & Lithwick's HDF5 posterior.

Source record: https://doi.org/10.5281/zenodo.162965
HDF5 group: Kepler-223/{Default|HighMass}/Posterior
Per-planet parameter order from the source ReadMe: mu_i, P_i, h_i, k_i, T_i.

The output is a small CSV of *joint rows* (b,c,d,e), preserving cross-planet
posterior correlations. It is intentionally written outside the LOGOS checkout
so a potentially large derived dataset is not accidentally committed.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path
import sys

import h5py
import numpy as np


REPO_ROOT = Path(__file__).resolve().parents[1]
EXPECTED_PERIODS_DAYS = np.array([7.38449, 9.84564, 14.78869, 19.72567])
PLANET_IDS = ("b", "c", "d", "e")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="Downloaded NBody_MCMC_Posteriors.hdf5 file")
    parser.add_argument("--output", required=True, type=Path, help="CSV destination outside the LOGOS repository")
    parser.add_argument("--system", default="Kepler-223", choices=["Kepler-223"])
    parser.add_argument("--prior", default="Default", choices=["Default", "HighMass"])
    parser.add_argument("--samples", type=int, default=50000, help="Number of joint posterior rows to extract")
    parser.add_argument("--seed", type=int, default=20261214)
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    source = args.input.expanduser().resolve()
    destination = args.output.expanduser().resolve()

    if not source.is_file():
        raise FileNotFoundError(f"HDF5 posterior file not found: {source}")
    if args.samples < 2:
        raise ValueError("--samples must be at least 2")
    if REPO_ROOT == destination or REPO_ROOT in destination.parents:
        raise ValueError("Write the extracted posterior CSV outside the LOGOS repository")

    dataset_path = f"{args.system}/{args.prior}/Posterior"
    with h5py.File(source, "r") as handle:
        if dataset_path not in handle:
            raise KeyError(f"Missing HDF5 dataset: {dataset_path}; available top-level keys: {list(handle.keys())}")
        dataset = handle[dataset_path]
        if dataset.ndim != 2:
            raise ValueError(f"Expected a 2D posterior array, received shape {dataset.shape}")
        if dataset.shape[1] != 5 * len(PLANET_IDS):
            raise ValueError(
                f"Expected {5 * len(PLANET_IDS)} columns for four planets, received {dataset.shape[1]}"
            )
        total_rows = int(dataset.shape[0])
        selected_count = min(args.samples, total_rows)
        rng = np.random.default_rng(args.seed)
        row_indices = np.sort(rng.choice(total_rows, size=selected_count, replace=False))

        # Hadden & Lithwick's ReadMe specifies (mu_i, P_i, h_i, k_i, T_i)
        # for each planet. Thus P_i occupies columns 1, 6, 11 and 16.
        period_columns = np.array([1, 6, 11, 16], dtype=int)
        selected = np.asarray(dataset[row_indices, :])[:, period_columns]

    if not np.isfinite(selected).all() or (selected <= 0).any():
        raise ValueError("Extracted posterior contains non-finite or non-positive orbital periods")

    medians = np.median(selected, axis=0)
    relative_offsets = np.abs(medians / EXPECTED_PERIODS_DAYS - 1.0)
    if (relative_offsets > 0.01).any():
        raise ValueError(
            "Extracted period columns do not match the expected b/c/d/e ordering within 1%; "
            f"medians={medians.tolist()}"
        )

    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream)
        writer.writerow(["sample_index", *PLANET_IDS])
        for original_index, periods in zip(row_indices, selected, strict=True):
            writer.writerow([int(original_index), *(f"{value:.12f}" for value in periods)])

    digest = hashlib.sha256(destination.read_bytes()).hexdigest()
    summary = {
        "source_record": "https://doi.org/10.5281/zenodo.162965",
        "hdf5_dataset": dataset_path,
        "source_file": str(source),
        "output_file": str(destination),
        "posterior_rows_available": total_rows,
        "posterior_rows_extracted": selected_count,
        "seed": args.seed,
        "planet_order": list(PLANET_IDS),
        "period_columns_zero_based": period_columns.tolist(),
        "period_medians_days": dict(zip(PLANET_IDS, medians.tolist(), strict=True)),
        "csv_sha256": digest,
        "note": "Rows preserve the joint posterior dependence across all four planets; do not split columns into independent marginal samples."
    }
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
