"""Head scan rates per player and half, for the Football Body Intelligence figure.

Reads the project's local result file (results/awi_full.csv, not public) and writes derived values only:
position group, half and scans per minute. Matches and shirt numbers are left out, and the rows are sorted by value
so their order says nothing about a team. `p` links the two halves of one player-match.

Names are written for the eight highest averages only, the top of the ranking published in figures/awi_analysis.png.
Like there, a player is averaged per position group. `n` links every half of these players, whatever the position.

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
TOP = 8
# Everyday name and club for the players in the ranking. A new name in the top eight stops the script here.
NAMES = {
    "Hugo Emanuel Larsson": ("Hugo Larsson", "SGE"), "Rani Khedira": ("Rani Khedira", "FCU"),
    "Oscar Winther Höjlund": ("Oscar Højlund", "SGE"), "Joshua Walter Kimmich": ("Joshua Kimmich", "FCB"),
    "Aljoscha Kemlein": ("Aljoscha Kemlein", "FCU"), "Rayan Philippe": ("Rayan Philippe", "HSV"),
    "Oliver Jasen Burke": ("Oliver Burke", "FCU"), "Nicolai Remberg": ("Nicolai Remberg", "HSV"),
}

with open(sys.argv[1], encoding="utf-8") as handle:
    rows = [r for r in csv.DictReader(handle) if float(r["coverage_pct"] or 0) >= 0.5]

rows.sort(key=lambda r: float(r["awi_per_minute"]))
by_role: dict[tuple[str, str], list[float]] = defaultdict(list)
for r in rows:
    if r["position"] in GROUP_OF:
        by_role[(r["name"], GROUP_OF[r["position"]])].append(float(r["awi_per_minute"]))
ranking = sorted(by_role, key=lambda k: -sum(by_role[k]) / len(by_role[k]))[:TOP]
index = {name: i for i, (name, _) in enumerate(ranking)}
players = [{"name": NAMES[name][0], "club": NAMES[name][1], "g": group} for name, group in ranking]

halves: dict[tuple[str, ...], list[int]] = defaultdict(list)
points = []
for i, r in enumerate(rows):
    halves[(r["match_id"], r["team"], r["jersey"], r["name"])].append(i)
    points.append({"g": GROUP_OF.get(r["position"], ""), "h": 1 if r["phase_label"].startswith("1") else 2,
                   "v": round(float(r["awi_per_minute"]), 2),
                   **({"n": index[r["name"]]} if r["name"] in index else {})})

pairs = [idx for idx in halves.values() if len(idx) == 2]
for n, idx in enumerate(sorted(pairs)):
    for i in idx:
        points[i]["p"] = n

Path(sys.argv[2]).write_text(json.dumps({"players": players, "points": points}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(f"{len(points)} player-halves, {len(pairs)} pairs")
