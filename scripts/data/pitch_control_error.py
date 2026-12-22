"""The thesis' published pitch control error map, reformatted for the site.

Input is outputs/spatial_pc_error.parquet from soccernet-setpiece-vision, public in that repository and shared for
academic, non-commercial use. Each of its 60 x 40 cells holds the mean absolute difference between pitch control
from video-derived positions and from annotated positions, over 639 frames of 21 set pieces, attack to the right.
Nothing is recomputed: this script only rounds to three decimals and drops the coordinates.

Usage:
    python pitch_control_error.py <soccernet-setpiece-vision/outputs/spatial_pc_error.parquet> <output.json>
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

cells = pd.read_parquet(sys.argv[1]).sort_values(["iy", "ix"])
nx, ny = int(cells["ix"].max()) + 1, int(cells["iy"].max()) + 1
if len(cells) != nx * ny:
    raise SystemExit("the grid has gaps")
error = cells["mean_abs_err"]
print(f"{nx} x {ny} cells, {cells['n_frames'].iloc[0]} frames, mean {error.mean():.3f}, max {error.max():.3f}")
Path(sys.argv[2]).write_text(json.dumps({"frames": int(cells["n_frames"].iloc[0]), "nx": nx, "ny": ny,
                                         "error": [round(float(v), 3) for v in error]}, separators=(",", ":")))
