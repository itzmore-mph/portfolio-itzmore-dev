"""The 55 midfielders behind the Laimer comparison, plus Laimer's own pressures, from the course notebook.

Input is laimer_pressing_analysis.ipynb, which computes every rate from StatsBomb Open Data (EURO 2024). The
notebook is run unchanged, so the site shows its numbers and not a second implementation of its rules. It runs in
a temporary copy of its folder because it writes tables and figures next to itself. Without the notebook's cached
data folder it downloads the events first.

Fields: n name, t team, m minutes, v pressures per 90 adjusted to 50% possession, r regain rate in percent,
g adjusted regains per 90, e pressures in the regain denominator. Pressures: x, y in StatsBomb pitch units
(120 x 80), g true if Austria regained the ball within five seconds.

Usage (environment: the notebook's requirements.txt):
    python laimer_cohort.py <laimer-pressing-analysis> <output.json>
"""

from __future__ import annotations

import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
source, target = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
notebook = json.loads((source / "laimer_pressing_analysis.ipynb").read_text())
cells = ["".join(c["source"]) for c in notebook["cells"] if c["cell_type"] == "code"]

with tempfile.TemporaryDirectory() as folder:
    work = Path(folder) / source.name
    shutil.copytree(source, work)
    os.chdir(work)
    scope: dict = {"display": lambda *args, **kwargs: None}
    for cell in cells:
        exec("\n".join(line for line in cell.splitlines() if not line.startswith(("%", "!"))), scope)
    os.chdir(source)

group, pressures = scope["group"], scope["eligible_laimer"]
players = [{"n": r.player_name, "t": r.team_name, "m": round(float(r.minutes)), "v": round(float(r.adj_pressures_p90), 1),
            "r": round(float(r.regain_rate) * 100, 1), "g": round(float(r.adj_regain_pressures_p90), 2),
            "e": int(r.eligible_pressures)} for r in group.itertuples()]
marks = [{"x": round(float(r.x), 1), "y": round(float(r.y), 1), "g": bool(r.regain)} for r in pressures.itertuples()]
print(len(players), "players,", len(marks), "pressures,", sum(m["g"] for m in marks), "regains")
target.write_text(json.dumps({"players": players, "pressures": marks}, ensure_ascii=False, separators=(",", ":")))
