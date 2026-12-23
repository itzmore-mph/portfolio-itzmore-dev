---
title: Pitch Control from Broadcast Video
order: 2
kicker: MSc thesis
question: Is broadcast footage enough to estimate who controls the space at a set piece?
teaser: My MSc thesis estimates space control at set pieces from broadcast video alone. Four of five measures were statistically indistinguishable from annotated positions. In the crowded penalty box, the pipeline gives attackers too much space.
subtitle: Space control at set pieces, measured without tracking data
tags: [Computer vision, Pitch control, Validation]
keyFindings:
  - { value: 4 of 5, text: 'control measures showed no significant difference from annotated positions across 21 set pieces.' }
  - { value: 48.6% vs 28.2%, text: 'attacking control of the penalty box, from the video pipeline and from annotated positions.' }
  - { value: 8.1 vs 10.5, text: 'defenders found per frame by the pipeline and in the annotations. Missing defenders leave space the model hands to the attack.' }
related: [opticalpitch, laimer]
category: [video, tracking]
status: Academic research
draft: false
result: Graded 100 of 100 points. MSc final grade 10/10.
audience: Computer vision and tracking roles, and set-piece analysts who have broadcast footage but no tracking data.
contribution: Sole author of the pipeline, calibration, validation design, statistics and report.
finding: Video alone was enough for a usable picture of space control across a group of set pieces. Inside the crowded penalty box it was not, because the pipeline often gave the attackers space that the defenders held.
action: Compare control at the ball and across the whole pitch between groups of set pieces. Leave out penalty-box control from this pipeline, and check crowded frames on video.
actionLabel: For the analyst
baseline: SoccerNet Game State Reconstruction reference positions for the same frames, run through the same pitch control model. A second, deliberately strong baseline predicts the reference mean for every frame.
dataRights: SoccerNet GSR under its NDA, for academic, non-commercial research. No video frame and no position from the video pipeline is shown here. The free kick uses SoccerNet’s open annotations, as published in the thesis repository. The averages come from the graded thesis.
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

## How the pipeline works

It uses the first 31 frames of each corner or direct free kick and runs on a laptop.

1. Detect players, referees and the ball (Soccana, a football-tuned YOLOv11n).
2. Follow them across frames (ByteTrack).
3. Assign teams by shirt colour (k-means over the whole clip).
4. Map the camera image onto a 105 × 68 m pitch (TVCalib).
5. Compute pitch control on a 60 × 40 grid (Laurie Shaw’s time-to-intercept model).

## Where position errors turn into control errors

Pitch control asks which team would reach each point first, so every position error moves control somewhere else. A missed defender leaves space that goes to the attackers. A wrong team label is worse, because it moves a player’s whole area to the other side.

The free kick at the top shows both errors. Without the marked defender, attacking control of the penalty box rises from 23% to 27%. With the wrong team label it rises to 42%. I chose this defender because nobody stands nearby. Leaving out any other outfield defender in the scene moves the value by less than one point, because a teammate covers the same space.

Across all 639 compared frames, the [error map in the thesis repository](https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/8612380738623ed0ea1b50973d279b4d04af4349/outputs/figures/17_spatial_pc_error.png) shows an average gap of 21 to 22 percentage points in the own and middle thirds and 29 in the attacking third. It peaks at 49 in front of the goal, where players overlap and shirt colours blur together.

## What the comparison can and cannot show

SoccerNet provides annotated positions, not measured control. Both sides of the comparison run through the same model, so the test shows how much the video positions change the answer. It does not show whether the model describes football correctly.

The 31 frames of one set piece are almost identical. I therefore count each clip once, instead of treating 651 frames as independent observations.

## After the thesis

The thesis stays frozen at its graded version. The work continues in [OpticalPitch](/projects/opticalpitch/), where each part of the pipeline is measured separately.
