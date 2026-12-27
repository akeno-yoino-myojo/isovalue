#!/usr/bin/env python3
"""Top-level wrapper for generating UDC2026 mock/reference JSON datasets.

Generates:
  - destinations.json
  - lines.json (with station express-stop metadata)
  - grid_{dest_id}_{timeslot}.json (with station_rail_times for bus simulation)
  - timeline_{dest_id}.json (2016-2026 yearly land prices, T_eff, OLS, isochrones)

Usage:
    python pipeline/generate_mock_data.py
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

from src.generate_data import run_reference_mode


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate UDC2026 mock/reference datasets")
    parser.add_argument(
        "--output",
        type=Path,
        default=PIPELINE_DIR.parent / "frontend" / "public" / "data",
        help="Output directory for generated JSON files",
    )
    args = parser.parse_args()
    run_reference_mode(args.output)


if __name__ == "__main__":
    main()
