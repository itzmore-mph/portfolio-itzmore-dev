---
title: OpticalPitch
order: 6
kicker: Research · Match video
question: Can one match video produce football data that analysts can check?
teaser: A research engine that turns match video into tracking tables with recorded provenance. The video engine is measured on SoccerNet test clips; possession is in progress. A commercial service is a possible later step.
category: [video]
status: Ongoing research
draft: false
audience: Computer vision and tracking engineers, and sports-tech teams assessing data derived from match video.
contribution: I lead the project and build the research engine, its benchmarks, the set-piece application and the decision log.
finding: The Phase 1 broadcast engine met every target set before it read the SoccerNet test split of 49 clips from three games, pooled. One game alone would miss three targets, and no possession number exists yet.
action: Use the engine’s tables as research data together with their provenance. Check that the calibration is valid before using pitch metres, especially on low or midfield camera views.
actionLabel: For the data team
baseline: Targets set before the test reading for each component (detection, ball, identity, teams, calibration), scored against SoccerNet GSR annotations. The set-piece application is scored against SoccerTrack v2 ground-truth positions.
dataRights: SoccerNet GSR clips under the SoccerNet NDA for non-commercial research, and SoccerTrack v2 under CC BY 4.0. Stream footage is used for research only, with its permissions recorded as unverified. No footage appears on this page, and none of the results is a claim of commercial clearance.
validation:
  - Components are scored against independent annotations. Thresholds are set on development data, and held-out matches are read once per decision.
  - The Phase 1 configuration was frozen before the test reading.
  - Every run records the footage and model weights it used, pinned by checksum, with their permissions. Unregistered inputs are refused.
  - Leakage risks are reported with every affected number. The detector learned from labels of a SoccerNet-trained model, so the SoccerNet test clips are its home ground.
limits:
  - The pooled numbers hide a weak game. One test game would miss three targets alone, through wrong calibrations on midfield views and identity swaps in crowded goalmouths at set pieces.
  - Supported camera is an elevated main broadcast camera near halfway with visible pitch lines. Low touchline cameras calibrate on 5% to 16% of frames.
  - Replays and transition wipes can be counted as main camera.
  - No possession result exists yet.
  - Box control in the set-piece application is a model estimate, not validated against outcomes, with thresholds chosen on one match.
sources:
  - label: Research repository README, status and Phase 1 measurement
    url: 'https://github.com/OpticalPitch/broadcast-football-cv/blob/91c74b3453b272d28c44545504ab7d04352ee5cc/README.md'
    commit: 91c74b3453b272d28c44545504ab7d04352ee5cc
    reviewedOn: '2026-12-22'
links:
  - { label: Research repository, href: 'https://github.com/OpticalPitch/broadcast-football-cv', kind: code }
---

## From a thesis to a research engine

My [MSc thesis](/projects/pitch-control/) showed that pitch control can be derived from broadcast set pieces, and exactly where it breaks. OpticalPitch is the separate follow-on project. Its aim is wider: one match video in, football data out, without external tracking or event data, and with every number traceable to the footage and models that produced it.

Since December 2026 the project is research first. Each component is measured on its own before anything is built on top of it.

## Where it stands

| Stage | What |
|---|---|
| Implemented and measured | Phase 1 broadcast engine, closed on 15 December 2026. The set-piece application (v0.1), frozen. |
| Experimental | Ball height and speed, goalkeeper team assignment, identity beyond one tracklet, touch detection, passes and pressure. |
| In progress | Possession (v0.2): definitions under review, then a possession engine with explicit unknown time and a quality report. |
| Planned | Full matches, football events, tactical analytics, and model optimisation on authorised footage. |

## The set-piece workflow

The first application, now frozen, follows how an analyst prepares for an opponent’s corners. For every corner and free kick, the tool finds the players and places them on the pitch. The analyst then confirms or corrects the teams in a timed check and can add a player the detector missed. The report shows a top view at the kick, the box numbers (attackers against defenders, marking, the defensive line), the space each side reaches first, and the clip. A briefing sums up one opponent’s corners over up to three matches, with every finding stated against the usable corners from that side.

It is kept working and regression-tested, without new features, while the engine underneath is rebuilt on measured components.

## What comes next

The next validation step is possession. Once the definitions are agreed, the possession engine will be scored against SoccerTrack v2’s human-annotated events and my own annotations, with held-out matches read once. A commercial service is a possible later step, once both the research and the footage rights support it.
