"""One annotated frame of a real free kick, for the pitch control figure on the site.

Input is the public soccernet-setpiece-vision repository: outputs/detections_gt_full.parquet and
outputs/gt_ball_positions.parquet, both derived only from SoccerNet's open annotations, not from video. The clip,
SNGS-066, is also the free kick example in the thesis. Frame 16 is the middle of its 31 frames. Nothing from the
video pipeline is read.

Positions are turned so that the attack runs to the right, in metres on a 105 x 68 m pitch, rounded to 0.1 m. The
attacking team is the one with a player closest to the ball, as in the thesis. Track ids are dropped.

Usage:
    python pitch_control_scene.py <soccernet-setpiece-vision/outputs> <output.json>
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

CLIP, FRAME = "SNGS-066", 16
outputs = Path(sys.argv[1])


def frame(name: str) -> pd.DataFrame:
    rows = pd.read_parquet(outputs / name)
    return rows[(rows["clip_id"] == CLIP) & (rows["frame_idx"] == FRAME)]


players, balls = frame("detections_gt_full.parquet"), frame("gt_ball_positions.parquet")
xy, ball = players[["x_m", "y_m"]].to_numpy(), balls[["ball_x_m", "ball_y_m"]].to_numpy()[0]
if ball[0] < 52.5:
    xy, ball = [105, 68] - xy, [105, 68] - ball
team = players["team"].to_numpy()
attacking = team == team[np.argmin(np.hypot(*(xy - ball).T))]
points = lambda rows: [[round(float(v), 1) for v in row] for row in rows]  # noqa: E731
scene = {"clip": CLIP, "frame": FRAME, "ball": points([ball])[0], "attack": points(xy[attacking]), "defence": points(xy[~attacking])}
print(len(scene["attack"]), "attackers,", len(scene["defence"]), "defenders, ball", scene["ball"])
Path(sys.argv[2]).write_text(json.dumps(scene, separators=(",", ":")))
