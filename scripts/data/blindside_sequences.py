"""Two pressing sequences for the BLINDSIDE figures, from SkillCorner's open data (MIT).

These are the two engagements of the published case study (blindside, docs/figures/tactical_case_study.png):
A is a slow carrier for whom the labels disagree, B a running carrier for whom they agree. Both are the
clearest of their kind by a fixed rule, not typical engagements.

Per 10 fps tracking frame the script writes every player position, the ball, the carrier's direction of travel
over the previous 0.5 s (the definition of blindside.features.xy_baseline) and the head facing from the ear axis
(blindside.geometry.orientation). Players are anonymous: id and name are dropped.

The run fails unless the values at the engagement start match the published figure.

Usage, inside the blindside environment, with the files named in its pose and tracking manifests:
    python blindside_sequences.py <data dir with pose/<match>.zip and trk/<match>.jsonl> <output.json>
"""

from __future__ import annotations

import json
import re
import sys
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd
from blindside.data.opendata import events_relative, metadata_relative, opendata_file
from blindside.geometry.orientation import facing_angle

data, target = Path(sys.argv[1]), Path(sys.argv[2])
LOOKBACK = 5  # tracking frames, 0.5 s
CASES = {
    # key: match, event, frames before and after the start, published speed (m/s) and proxy angle (deg)
    "slow": (1996435, "9_949", 34, 24, 1.5, 174),
    "running": (1925299, "9_119", 30, 24, 4.6, 175),
}
FRAME = re.compile(rb'^\{"frame": (\d+)')


def lines_between(stream, first: int, last: int):
    """JSON records with first <= frame <= last, decoding only those."""
    for line in stream:
        match = FRAME.match(line)
        if not match:
            continue
        frame = int(match[1])
        if frame > last:
            return
        if frame >= first:
            yield json.loads(line)


def angle_between(u: np.ndarray, v: np.ndarray) -> float:
    return float(np.degrees(np.arccos(np.clip(u @ v / np.hypot(*u) / np.hypot(*v), -1, 1))))


result = {}
for key, (match, event_id, before, after, speed_pub, angle_pub) in CASES.items():
    events = pd.read_csv(opendata_file(events_relative(match)), low_memory=False)
    event = events[events["event_id"] == event_id].iloc[0]
    meta = json.loads(Path(opendata_file(metadata_relative(match))).read_text())
    team = {p["id"]: p["team_id"] for p in meta["players"]}
    carrier, presser, t0 = int(event["player_in_possession_id"]), int(event["player_id"]), int(event["frame_start"])
    first, last = t0 - before, t0 + after

    with (data / "trk" / f"{match}.jsonl").open("rb") as stream:
        tracking = {r["frame"]: r for r in lines_between(stream, first - LOOKBACK, last)}
    with zipfile.ZipFile(data / "pose" / f"{match}.zip") as archive:
        member = next(m for m in archive.namelist() if m.endswith(".jsonl") and "__MACOSX" not in m)
        with archive.open(member) as stream:
            pose = {r["frame"]: r for r in lines_between(stream, int(first * 2.5) - 1, int(last * 2.5) + 2)}

    def positions(frame: int) -> dict[int, tuple[float, float]]:
        return {p["player_id"]: (p["x"], p["y"]) for p in tracking[frame]["player_data"] if p["x"] is not None}

    def head(frame: int) -> float | None:
        """Head facing in radians at the pose frame nearest to the tracking frame (at most 0.04 s away)."""
        for candidate in (round(frame * 2.5), round(frame * 2.5) + 1, round(frame * 2.5) - 1):
            player = next((p for p in pose.get(candidate, {}).get("player_data", []) if p["player_id"] == carrier), None)
            if player and player["joints"]:
                ears = [np.array(player["joints"][j]["xyz"][:2]) for j in ("lEar", "rEar")]
                return float(facing_angle(*ears))
        return None

    ids = sorted(set.intersection(*(set(positions(f)) for f in range(first, last + 1))), key=lambda i: (i != carrier, i != presser, i))
    assert ids[:2] == [carrier, presser]
    frames = []
    for f in range(first, last + 1):
        now, past = positions(f), positions(f - LOOKBACK)
        step = np.subtract(now[carrier], past[carrier])
        to_presser = np.subtract(now[presser], now[carrier])
        speed = float(np.hypot(*step)) / (LOOKBACK / 10)
        ball, facing = tracking[f]["ball_data"], head(f)
        frames.append({
            "p": [[round(v, 2) for v in now[i]] for i in ids],
            "b": [round(ball["x"], 2), round(ball["y"], 2)] if ball and ball["x"] is not None else None,
            "s": round(speed, 1),
            "m": round(float(np.arctan2(step[1], step[0])), 3),
            "h": None if facing is None else round(facing, 3),
            "am": round(angle_between(step, to_presser)),
            "ah": None if facing is None else round(angle_between(np.array([np.cos(facing), np.sin(facing)]), to_presser)),
        })
        if f == t0:
            print(key, "speed", round(speed, 2), "proxy angle", frames[-1]["am"], "head angle", frames[-1]["ah"])
            assert round(speed, 1) == speed_pub and frames[-1]["am"] == angle_pub, "start values differ from the published figure"
    missing = sum(f["h"] is None for f in frames)
    print(key, len(frames), "frames,", missing, "without head pose,", len(ids), "players, x",
          [min(f["p"][k][0] for f in frames for k in (0, 1)), max(f["p"][k][0] for f in frames for k in (0, 1))], "y",
          [min(f["p"][k][1] for f in frames for k in (0, 1)), max(f["p"][k][1] for f in frames for k in (0, 1))],
          "ball missing", sum(f["b"] is None for f in frames))
    result[key] = {
        "match": match, "event": event_id, "fps": 10, "start": before,
        "pitch": [meta["pitch_length"], meta["pitch_width"]],
        "possession": [int(team[i] == team[carrier]) for i in ids],
        "frames": frames,
    }
target.write_text(json.dumps(result, separators=(",", ":")))
print(target, target.stat().st_size, "bytes")
