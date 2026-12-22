---
title: Football Body Intelligence
order: 4
kicker: AWS finalist · 3D skeleton tracking
question: What can 3D skeleton data add to player analysis?
teaser: Two experimental metrics, AWI for head scanning and PQI for pressing mechanics, from TRACAB 3D skeleton data of five Bundesliga matches.
category: [tracking]
status: Competition entry
draft: false
teamEntry: true
pointer: '#recognition'
result: Finalist, AWS World Sports Innovation Cup 2026. Not a winner.
audience: Heads of analysis and data teams with access to skeleton or pose tracking.
contribution: Team entry for Challenge 2, “Unlock the Power of 3D Football Data”. We built the AWS pipeline, both metrics, the tests, the analysis and the dashboard.
finding: From 3D skeletons we count head scans per minute (AWI). The rate holds between halves (r = 0.854 over 69 player-matches) and follows the expected position order, with defensive midfielders highest and goalkeepers lowest. That shows a consistent measure. It does not show that AWI measures awareness.
action: Use AWI to compare scanning habits within one position group, never across positions, and confirm on video before calling a player aware or unaware.
actionLabel: For the analyst
baseline: Each value is read against the mean of its position group, from 168 player-halves tracked for at least 50% of the half. Published pre-reception scan rates (Jordet et al., 2020, about 26 per minute in the ten seconds before receiving) serve as a range check, not as a like-for-like baseline.
dataRights: TRACAB 3D skeleton data of five Bundesliga matches, provided to participants for the competition. Under its data rules derived metrics may be published and raw tracking data may not. This page shows derived, aggregated values only, and the public repository holds no match data or result files.
validation:
  - The scan detector smooths the head direction over 11 frames and counts a scan when the head turns at least 45° within 0.5 seconds. One sustained turn counts once.
  - The 45° threshold was set so that scan rates fall in the published range, then checked against two players. That agreement is a sanity check, not independent validation.
  - AWI is stable between halves, r = 0.854 across 69 player-matches with both halves tracked for at least 50% of the time.
  - In the five seconds before a pass, AWI is 59% above the player’s rate over the whole half, which fits scanning before a decision.
  - 334 unit and property-based tests run without AWS access.
limits:
  - Stability shows a consistent measure, not that AWI measures awareness. We did not compare AWI with video-coded scans of these matches.
  - The threshold is anchored on published rates and two players, so agreement with published research is not independent evidence.
  - Head angles are projected onto the pitch plane, which compresses 3D turns. Occlusion in headers and sprints removes frames.
  - AWI counts every head turn, with or without the ball nearby. PQI scores body mechanics while pressing, not whether the press won the ball.
  - Five matches. Both metrics are experimental.
sources:
  - label: Project README
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/37cd0e5223114058bad428cf0f5edfda7c3a8f9b/README.md'
    commit: 37cd0e5223114058bad428cf0f5edfda7c3a8f9b
    reviewedOn: '2026-12-22'
  - label: AWI analysis notebook with stored outputs
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/37cd0e5223114058bad428cf0f5edfda7c3a8f9b/notebooks/analysis_awi_results.ipynb'
    commit: 37cd0e5223114058bad428cf0f5edfda7c3a8f9b
    reviewedOn: '2026-12-22'
  - label: Competition PRFAQ with limitations
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/37cd0e5223114058bad428cf0f5edfda7c3a8f9b/submission/prfaq.md'
    commit: 37cd0e5223114058bad428cf0f5edfda7c3a8f9b
    reviewedOn: '2026-12-22'
links:
  - { label: Code and documentation, href: 'https://github.com/itzmore-mph/football-body-intelligence', kind: code }
  - { label: Competition recap, href: 'https://www.linkedin.com/feed/update/urn:li:activity:7510275272487936000/', kind: video }
---

## Two metrics from one skeleton

Optical tracking usually gives a dot per player. TRACAB’s skeleton data adds joints: nose, neck, ears, shoulders, hips and knees, 50 times a second. We used them for two questions a video analyst asks by eye.

**AWI, the Awareness Index,** counts head scans per minute. The head direction comes from the nose and neck, with the ears as a fallback. A scan is a turn of at least 45° within half a second.

**PQI, the Pressure Quality Index,** scores body mechanics while a player presses, from 0 to 100. A press is any spell of at least 0.2 seconds within 5 metres of the ball carrier. The score weights orientation to the carrier at 40%, knee stance at 30% (best at a knee angle of 130°) and distance at 30%.

Both are experimental. Neither has been checked against what a coach would see on video.

## What the stability number says, and what it does not

A player who scans a lot in the first half also scans a lot in the second: r = 0.854 across 69 player-matches. That rules out a metric that is mostly noise. It does not rule out a metric that measures the wrong thing consistently, for example head movement that follows the ball rather than looks for space. The rise before passes points towards scanning for a decision, but it is the same data, not a second source.

## Scanning and pressing are different skills

Across all 198 player-halves where both are defined, AWI and PQI barely move together (r = −0.11). With the same coverage filter as the stability check the relationship is significant but still weak (r = −0.25). Knowing how often a player scans tells you little about how that player presses, so the two should be read side by side, not combined into one score.

## Built to run a season

Each match is about 4 GB of skeleton data, about 141 million data points. The pipeline streams it from S3 and runs ten SageMaker jobs in parallel, one per match and metric, and finished the five matches in 15 to 20 minutes end to end. A full season would mean more jobs, not new code. Cost per season has not been measured.

## What I would check next

Hand-code scans on video for a sample of player-halves in every position group and compare them with AWI. Then join the pre-pass scans to pass outcomes, to see whether more scanning before a pass goes with better passes. Until then, AWI is a screening signal for the video room, not a rating.
