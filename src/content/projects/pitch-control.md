---
title: Pitch control from broadcast video
order: 3
kicker: MSc thesis · Computer vision
question: Who controls the space around a corner?
teaser: I derived pitch control from broadcast video for 33 set pieces and evaluated 21 of them, 651 frames, against SoccerNet reference positions. Distributions match at cohort level. In the crowded penalty box the model can hand control to the wrong team. That is where I would check the footage first.
category: [video, tracking]
status: Academic research
draft: false
teaserFigure: pitch-control-schematic
result: Graded 100 of 100 points. MSc final grade 10/10.
audience: Computer vision and tracking roles, and set-piece analysts who have broadcast footage but no tracking data.
contribution: Sole author of the MSc final project (MSc AI Applied to Sports, Sports Data Campus), covering the pipeline, calibration, validation design, statistics and the report.
finding: At clip level, four of five control measures are statistically indistinguishable from the SoccerNet reference on 21 clips. Penalty-box control is not. The pipeline hands the box to the attackers where defenders hold it, a bias of +0.20 (95% interval +0.10 to +0.32).
action: Compare control at the ball and across the whole pitch between corners. Do not use penalty-box control from this pipeline, and check crowded-box frames on video first.
actionLabel: For the analyst
baseline: SoccerNet Game State Reconstruction reference positions for the same frames, run through the same pitch control model. A second, deliberately strong baseline predicts the reference mean for every frame.
dataRights: SoccerNet GSR under its NDA, for academic, non-commercial research. Video and positions derived from the video are not redistributed. The diagram on this page is an original schematic with invented positions; the numbers come from the graded thesis.
validation:
  - Reference positions come from SoccerNet’s annotations, independent of the pipeline. The reference side also uses the annotated ball, so it does not inherit pipeline errors.
  - Frames within a clip are nearly identical (ICC 0.89 to 0.93), so inference uses one value per clip, a paired bias with a bootstrap 95% interval and a Wilcoxon signed-rank test on 21 clips.
  - Frame-level tests are reported as descriptive only, because 651 frames carry the information of about 22 to 24 independent observations.
  - Against a baseline that always predicts the reference mean, every measure does worse frame by frame. The pipeline is useful for comparing distributions, not for predicting a single frame.
  - All committed numbers reproduce bit for bit on CPU with fixed seeds.
limits:
  - Penalty-box control is inverted. The pipeline gives attackers the box in 303 of 639 frames, the reference in 27. Team labels from shirt colour fail when both teams crowd the box.
  - The pipeline finds 8.1 defenders per frame against 10.5 in the reference, so it overstates attacking control.
  - Ball detection worked on 21 of 33 clips. The other 12 could not be evaluated.
  - Clip-level rankings barely agree with the reference. Do not rank one corner against another with it.
  - It needs a steady camera with visible pitch lines, treats players as standing still at the kick, and was tested on SoccerNet broadcast footage only.
sources:
  - label: Graded thesis (tag v1.0-thesis), sections 6.5 and 7
    url: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/8612380738623ed0ea1b50973d279b4d04af4349/report.md'
    commit: 8612380738623ed0ea1b50973d279b4d04af4349
    reviewedOn: '2026-12-22'
  - label: Repository README, data and licensing
    url: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/8612380738623ed0ea1b50973d279b4d04af4349/README.md'
    commit: 8612380738623ed0ea1b50973d279b4d04af4349
    reviewedOn: '2026-12-22'
links:
  - { label: Thesis report, href: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/main/report.md', kind: report }
  - { label: Graded thesis PDF, href: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/releases/download/v1.0-thesis/report.pdf', kind: report }
  - { label: Code, href: 'https://github.com/itzmore-mph/soccernet-setpiece-vision', kind: code }
---

## From broadcast frames to a control surface

Most clubs have match video but no tracking data. The thesis asks whether broadcast footage of a set piece is enough to estimate who controls which part of the pitch. The pipeline runs on the first 31 frames of each corner or direct free kick, on a laptop CPU:

1. Detect players, referees and the ball (Soccana, a football-tuned YOLOv11n).
2. Track them across frames (ByteTrack).
3. Assign teams by shirt colour (k-means on colour features over the whole clip).
4. Calibrate the camera onto a 105 × 68 m pitch (TVCalib).
5. Compute pitch control on a 60 × 40 grid (Laurie Shaw’s time-to-intercept model).

No tracking hardware and no manual annotation are needed at run time.

## How a position error becomes a control error

Pitch control asks which team would reach each point first. Every error in where a player stands therefore moves control somewhere else. A missed defender leaves space that the model gives to the attackers. A metre of calibration error moves a player by half a cell to a cell, and near the ball, where control changes fastest, that matters most. A wrong team label is the worst case: it moves a player’s whole zone to the other side.

The error map in the thesis shows exactly that pattern. The mean error per cell is 0.23 in the own and middle thirds, 0.29 in the attacking third, and up to 0.49 in the penalty box and the wide channels, where bodies overlap and colours blur.

## Reference positions are not ground truth for control

SoccerNet supplies annotated positions, not control. Both sides of the comparison run through the same model. The validation therefore measures how far the pipeline’s positions change the model’s answer. It does not test whether the model itself is right about football, and no outcome such as a goal or a first contact is used.

## Why one clip counts once

The 31 frames of a set piece barely change, so they are not 31 observations. With an intraclass correlation of about 0.9, the 651 frames carry the information of roughly one observation per clip. Frame-level tests reject every measure. At clip level only the penalty box differs, which is the honest reading.

## From thesis to research project

The thesis is frozen at the graded version. The pipeline continues as a separate research project, [OpticalPitch](/projects/opticalpitch/), which measures each component on its own and has not yet produced a possession result.
