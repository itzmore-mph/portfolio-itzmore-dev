"""Head scan rates per player and half, for the Football Body Intelligence figure.

Reads the project's local result file (results/awi_full.csv, not public) and writes derived values only:
position group, half and scans per minute. Names, clubs, matches and shirt numbers are left out, and the
rows are sorted by value so their order says nothing about a team. `p` links the two halves of one player-match.

Filter and position groups follow notebooks/analysis_awi_results.ipynb: tracked for at least 50% of the half.

Usage: python scan_rates.py <awi_full.csv> <output.json>
"""

from __future__ import annotations

import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

GROUPS = {
    "GK": ["TW"], "CB": ["IVL", "IVR", "IVZ"], "FB": ["LV", "RV"], "DM": ["DML", "DMR", "DMZ", "DLM", "DRM"],
    "CM": ["HL", "HR", "ZO", "RM"], "WM": ["OLM", "ORM", "OHL", "OHR"], "FW": ["RA", "LA", "STL", "STR", "STZ"],
}
GROUP_OF = {code: group for group, codes in GROUPS.items() for code in codes}

with open(sys.argv[1], encoding="utf-8") as handle:
    rows = [r for r in csv.DictReader(handle) if float(r["coverage_pct"] or 0) >= 0.5]

rows.sort(key=lambda r: float(r["awi_per_minute"]))
halves: dict[tuple[str, ...], list[int]] = defaultdict(list)
points = []
for i, r in enumerate(rows):
    halves[(r["match_id"], r["team"], r["jersey"], r["name"])].append(i)
    points.append({"g": GROUP_OF.get(r["position"], ""), "h": 1 if r["phase_label"].startswith("1") else 2,
                   "v": round(float(r["awi_per_minute"]), 2)})

pairs = [idx for idx in halves.values() if len(idx) == 2]
for n, idx in enumerate(sorted(pairs)):
    for i in idx:
        points[i]["p"] = n

Path(sys.argv[2]).write_text(json.dumps({"points": points}, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(points)} player-halves, {len(pairs)} pairs")
