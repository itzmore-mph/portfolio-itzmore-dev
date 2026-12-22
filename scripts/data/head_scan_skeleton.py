"""A real 3D skeleton turning its head twice, for the Football Body Intelligence figure.

The competition's TRACAB skeletons may not be published, so the figure uses SkillCorner's open body pose data
(MIT) instead: 63 frames at 25 fps of the ball carrier in the "slow" BLINDSIDE sequence, before the pass arrives.
The site labels it as open data, not as competition data.

Positions are centimetres relative to the hip centre, so the player's place on the pitch is not part of the file.
`h` is the head facing in degrees from the ear axis (blindside.geometry.orientation).

Usage, inside the blindside environment:
    python head_scan_skeleton.py <data dir with pose/1996435.zip> <output.json>
"""

from __future__ import annotations

import json
import re
import sys
import zipfile
from pathlib import Path

import numpy as np
from blindside.geometry.orientation import facing_angle

MATCH, PLAYER, FIRST, LAST = 1996435, 560895, 133183, 133245
JOINTS = ["nose", "lEar", "rEar", "neck", "lShoulder", "rShoulder", "lElbow", "rElbow", "lWrist", "rWrist",
          "midHip", "lHip", "rHip", "lKnee", "rKnee", "lAnkle", "rAnkle", "lBigToe", "rBigToe"]
FRAME = re.compile(rb'^\{"frame": (\d+)')

frames, heads = [], []
with zipfile.ZipFile(Path(sys.argv[1]) / "pose" / f"{MATCH}.zip") as archive:
    member = next(m for m in archive.namelist() if m.endswith(".jsonl") and "__MACOSX" not in m)
    with archive.open(member) as stream:
        for line in stream:
            match = FRAME.match(line)
            frame = int(match[1]) if match else -1
            if frame > LAST:
                break
            if frame < FIRST:
                continue
            joints = next(p["joints"] for p in json.loads(line)["player_data"] if p["player_id"] == PLAYER)
            xyz = np.array([joints[j]["xyz"] for j in JOINTS])
            xyz[:, :2] -= xyz[JOINTS.index("midHip"), :2]
            frames.append(np.rint(xyz * 100).astype(int).ravel().tolist())
            heads.append(round(float(np.degrees(facing_angle(joints["lEar"]["xyz"][:2], joints["rEar"]["xyz"][:2])))))
assert len(frames) == LAST - FIRST + 1, "missing pose frames"
print(len(frames), "frames, head", heads)
Path(sys.argv[2]).write_text(json.dumps({"fps": 25, "joints": JOINTS, "h": heads, "frames": frames}, separators=(",", ":")))
