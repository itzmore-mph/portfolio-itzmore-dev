"""One free kick in four stages of the OpticalPitch pipeline: detections, tracks, teams, pitch positions.

Input is the pipeline's own output for SoccerTrack v2 match 118578 (Scott et al., CC BY 4.0; fixed panorama
camera), window 1st_04_free_kick: detector boxes in image pixels, track ids, the automatic team label at the
kick and the calibrated foot point in metres. Every second stored frame is kept (6.25 fps); nothing is
smoothed. Detections without a track (5 of 1,940) are left out.

The owner decided on 2026-12-01 that footage showing the players stays off the website, because the scope of
their consent is unverified. Two things are therefore derived from the video, and neither shows a person:

- The background is the median of 48 frames spread over 20 minutes. Whoever moves disappears. The benches,
  where people sit still, are blurred.
- The players are flat outlines: the pixels in a detector box that differ from that background, as a polygon.

Usage (in the environment of broadcast-football-cv, from its root):
    python opticalpitch_stages.py <panorama_1st_half.mp4> <output.json> <output-background.png>
"""

from __future__ import annotations

import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import pandas as pd

WINDOW = "1st_04_free_kick"
CROP = (1940, 100, 1428, 666)  # x, y, width, height in the panorama
BENCHES = (1500, 60, 1080, 94)  # the strip behind the far touchline
video, target, background = sys.argv[1:4]
source = Path("outputs/soccertrack_tracklets_118578")

meta = json.loads((source / "windows.json").read_text())
window = meta["windows"][WINDOW]
kick = window["kick"]
tracks = pd.read_parquet(source / "tracks.parquet")
tracks = tracks[(tracks["window"] == WINDOW) & (tracks["track_id"] >= 0)]
frames = window["frames"][::2]
ids = sorted(tracks["track_id"].unique())
rows = tracks.set_index(["frame", "track_id"])


def grab(wanted: np.ndarray) -> list[np.ndarray]:
    capture = cv2.VideoCapture(video)
    images = []
    for index in wanted:
        capture.set(cv2.CAP_PROP_POS_FRAMES, int(index))
        ok, image = capture.read()
        if not ok:
            raise RuntimeError(f"frame {index} not readable")
        images.append(image)
    capture.release()
    return images


def grab_all(wanted) -> list[np.ndarray]:
    with ThreadPoolExecutor(4) as pool:
        return [image for part in pool.map(grab, np.array_split(np.asarray(wanted), 4)) for image in part]


plate = np.median(np.stack(grab_all(np.linspace(kick - 15000, kick + 15000, 48))), axis=0).astype(np.uint8)


def outline(image: np.ndarray, r) -> list[int]:
    """Polygon of the person in the box, in pixels from the middle of the box's lower edge. Empty if unclear."""
    x1, y1, x2, y2 = (round(v) for v in (r.x1_px, r.y1_px, r.x2_px, r.y2_px))
    change = np.abs(image[y1:y2, x1:x2].astype(int) - plate[y1:y2, x1:x2]).max(axis=2).astype(np.uint8)
    change = cv2.resize(cv2.GaussianBlur(change, (3, 3), 0), None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC)
    level = max(24.0, cv2.threshold(change, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[0] * 0.62)
    mask = cv2.morphologyEx((change > level).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((13, 5), np.uint8))
    shapes, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not shapes:
        return []
    shape = max(shapes, key=cv2.contourArea)
    if cv2.contourArea(shape) < 0.12 * mask.size:
        return []
    points = cv2.approxPolyDP(shape, 2.6, True)[:, 0, :] / 4
    return [round(v) for x, y in points for v in (x + x1 - (x1 + x2) / 2, y - (y2 - y1))]


images = dict(zip(frames, grab_all(frames)))
out, shapes = [], []
for frame in frames:
    players, people = [], []
    for track in ids:
        if (frame, track) not in rows.index:
            players.append(None)
            people.append([])
            continue
        r = rows.loc[(frame, track)]
        players.append([round(r.x1_px), round(r.y1_px), round(r.x2_px - r.x1_px), round(r.y2_px - r.y1_px),
                        round(r.x_m * 10), round(r.y_m * 10)])
        people.append(outline(images[frame], r))
    out.append(players)
    shapes.append(people)

# The team label exists for the kick frame only: match each track to the nearest labelled box there.
labels = pd.read_parquet("outputs/setpiece_team_check_118578/prelabels.parquet")
labels = labels[(labels["half"] == "1st") & (labels["frame"] == kick)]
near = min(tracks["frame"].unique(), key=lambda f: abs(f - kick))
teams = []
for track in ids:
    r = rows.loc[(near, track)]
    gap = np.hypot(labels["x1_px"] - r.x1_px, labels["y1_px"] - r.y1_px)
    assert gap.min() < 8, (track, gap.min())
    teams.append(str(labels.loc[gap.idxmin(), "label"]))

x, y, w, h = BENCHES
soft = np.zeros(plate.shape[:2], np.float32)
soft[y:y + h, x:x + w] = 1
strip = plate[: y + h].copy()  # blurred without the grass, so no green bleeds in
soft = cv2.GaussianBlur(soft, (0, 0), 5)
soft[y + h:] = 0
soft[y + 20:y + h, x + 20:x + w - 20] = 1
blurred = plate.copy()
blurred[: y + h] = cv2.GaussianBlur(strip, (0, 0), sigmaX=22, sigmaY=7)
plate = (plate * (1 - soft[..., None]) + blurred * soft[..., None]).astype(np.uint8)
x, y, w, h = CROP
cv2.imwrite(background, plate[y:y + h, x:x + w])

print(len(out), "frames,", len(ids), "tracks,", sum(p is None for f in out for p in f), "gaps,",
      sum(not s for f in shapes for s in f), "without outline, teams", "".join(t[0] for t in teams))
Path(target).write_text(json.dumps({
    "fps": meta["fps"] / (frames[1] - frames[0]), "kick": (kick - frames[0]) / meta["fps"],
    "crop": CROP, "teams": teams, "frames": out, "shapes": shapes}, separators=(",", ":")))
