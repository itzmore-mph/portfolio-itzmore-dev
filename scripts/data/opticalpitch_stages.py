"""One free kick in three stages of the OpticalPitch pipeline: detections, tracks, pitch positions.

Input is the pipeline's own output for SoccerTrack v2 match 118578 (Scott et al., CC BY 4.0; fixed panorama
camera), window 1st_04_free_kick: detector boxes in image pixels, track ids and the calibrated foot point in
metres. Every second stored frame is kept (6.25 fps); nothing is smoothed. Detections without a track (5 of
1,940) are left out. No video frame is read or written: the owner decided on 2026-12-01 that footage showing
the players stays off the website.

Usage:
    python opticalpitch_stages.py <broadcast-football-cv/outputs/soccertrack_tracklets_118578> <output.json>
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

WINDOW = "1st_04_free_kick"
source = Path(sys.argv[1])
meta = json.loads((source / "windows.json").read_text())
window = meta["windows"][WINDOW]
tracks = pd.read_parquet(source / "tracks.parquet")
tracks = tracks[(tracks["window"] == WINDOW) & (tracks["track_id"] >= 0)]
frames = window["frames"][::2]
ids = sorted(tracks["track_id"].unique())
rows = tracks.set_index(["frame", "track_id"])

out = []
for frame in frames:
    players = []
    for track in ids:
        if (frame, track) not in rows.index:
            players.append(None)
            continue
        r = rows.loc[(frame, track)]
        players.append([round(r.x1_px), round(r.y1_px), round(r.x2_px - r.x1_px), round(r.y2_px - r.y1_px),
                        round(r.x_m * 10), round(r.y_m * 10)])
    out.append(players)
print(len(out), "frames,", len(ids), "tracks,", sum(p is None for f in out for p in f), "gaps, kick at",
      (window["kick"] - frames[0]) / meta["fps"], "s")
Path(sys.argv[2]).write_text(json.dumps({"fps": meta["fps"] / (frames[1] - frames[0]), "kick": (window["kick"] - frames[0]) / meta["fps"],
                                         "frames": out}, separators=(",", ":")))
