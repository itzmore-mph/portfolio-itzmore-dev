---
title: OpticalPitch
order: 5
kicker: In development
question: Where is tracking data extracted from match video reliable enough for analysis?
teaser: A computer vision pipeline that extracts player and ball tracking data from football footage. Each step is measured against human annotations before anything is built on top of it.
subtitle: Player and ball tracking data from football footage
tags: [Computer vision, Tracking, Calibration]
keyFindings:
  - { value: 11 of 11, text: 'accuracy targets met on 49 test clips. They were set before the test was run, and results are pooled over three games.' }
  - { value: 0.59 m, text: 'median position error from camera calibration, 1.47 m at the 90th percentile.' }
  - { value: 1 of 3, text: 'test games would miss three targets on its own, because of midfield camera views and crowded goalmouths.' }
related: [pitch-control, blindside]
category: [video]
status: Ongoing research
result: Experimental
draft: false
audience: Computer vision and tracking engineers, and sports-tech teams assessing data derived from match video.
contribution: I lead the project and build the research engine, its benchmarks, the set-piece application and the decision log.
finding: On broadcast test clips the pipeline finds, follows and places players accurately enough to build on. It is weaker on midfield camera views and in crowded goalmouths.
action: Use the output as research data, together with its record of footage and models. Check that the calibration is valid before working in metres.
actionLabel: For the data team
baseline: Targets set before the test reading for each component (detection, ball, identity, teams, calibration), scored against SoccerNet GSR annotations. The set-piece application is scored against SoccerTrack v2 ground-truth positions.
dataRights: SoccerNet GSR clips under the SoccerNet NDA for non-commercial research, and SoccerTrack v2 (Scott et al.) under CC BY 4.0. No player is shown on this page. The free kick above is derived from SoccerTrack v2. Its picture is the median of 48 video frames, so everyone who moves is gone, and the players are drawn as outlines. None of this is a claim of commercial clearance.
validation:
  - Components are scored against independent annotations. Thresholds are set on development data, and held-out matches are read once per decision.
  - The Phase 1 configuration was frozen before the test reading.
  - Every run records the footage and model weights it used, pinned by checksum, with their permissions. Unregistered inputs are refused.
  - Leakage risks are reported with every affected number. The detector learned from labels of a SoccerNet-trained model, so the SoccerNet test clips are its home ground.
limits:
  - The pooled numbers hide a weak game. One test game would miss three targets alone, through wrong calibrations on midfield views and identity swaps in crowded goalmouths at set pieces.
  - Supported camera is an elevated main broadcast camera near halfway with visible pitch lines. Low touchline cameras calibrate on 5% to 16% of frames.
  - Replays and transition wipes can be counted as main camera.
  - There is no validated possession result yet.
  - Box control in the set-piece application is a model estimate, not validated against outcomes, with thresholds chosen on one match.
sources:
  - label: Research repository README, status and Phase 1 measurement
    private: true
    commit: 91c74b3453b272d28c44545504ab7d04352ee5cc
    reviewedOn: '2026-12-22'
links:
  - { label: opticalpitch.com, href: 'https://opticalpitch.com/', kind: site }
---

## Current status

| Stage | What |
|---|---|
| Measured | Detection, tracking, team assignment and camera calibration on broadcast clips. The set-piece tool (v0.1), kept as it is. |
| Experimental | Ball height and speed, goalkeeper team assignment, touches, passes and pressure. |
| In progress | Possession, scored against human-annotated events and held-out matches. |
| Planned | Full matches and football events. |

OpticalPitch follows on from my [MSc thesis](/projects/pitch-control/). It is a research project. A commercial service is a possible later step, once both the results and the footage rights support it.

## The set-piece tool

The first application helps an analyst prepare for an opponent’s corners. It finds the players and places them on the pitch. The analyst confirms or corrects the teams and can add a player the detector missed. The report shows a top view at the kick, attackers and defenders in the box, the space each side reaches first, and the clip.

## Next step

Possession comes next. It will be scored against SoccerTrack v2’s human-annotated events and my own annotations, with held-out matches read once.
