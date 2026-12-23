---
title: Football Body Intelligence
order: 4
kicker: AWS World Sports Innovation Cup
question: What can 3D skeleton data add to player analysis?
teaser: Using 3D skeletons from five Bundesliga matches, we built an experimental measure of how often players turn their head to scan. Scan rates held steady between halves. The entry reached the final of the AWS World Sports Innovation Cup 2026.
subtitle: Head scanning and pressing posture from 3D skeleton data
tags: [3D pose data, AWS, Team project]
keyFindings:
  - { value: 16.0 per minute, text: 'head scans for defensive midfielders, the highest of all position groups. Goalkeepers are lowest at 5.9.' }
  - { value: r = 0.854, text: 'between a player’s scan rate in the first and second half, over 69 player-matches.' }
  - { value: +57%, text: 'average scan rate in the five seconds before a pass, 19.0 against 12.1 per minute over the half. The method somewhat overstates the rise.' }
related: [blindside, pitch-control]
category: [tracking]
status: Competition entry
draft: false
teamEntry: true
result: Finalist, AWS World Sports Innovation Cup 2026.
audience: Heads of analysis and data teams with access to skeleton or pose tracking.
contribution: Team entry for Challenge 2, “Unlock the Power of 3D Football Data”. We built the AWS pipeline, both metrics, the tests, the analysis and the dashboard.
finding: Players differ in how often they turn their head to scan, and they do so consistently from one half to the next. We have not shown that a higher scan rate means better awareness.
action: Compare scan rates within one position group, not across positions, and use video before drawing a conclusion about a player.
actionLabel: For the analyst
baseline: Each value is read against the mean of its position group, from 168 player-halves tracked for at least 50% of the half. Published pre-reception scan rates (Jordet et al., 2020, about 26 per minute in the ten seconds before receiving) serve as a range check, not as a like-for-like baseline.
dataRights: TRACAB 3D skeleton data of five Bundesliga matches, provided to participants for the competition. Under its data rules derived metrics may be published and raw tracking data may not. This page shows derived scan rates only, with names for the eight highest averages, and the public repository holds no match data or result files.
validation:
  - The scan detector smooths the head direction over 11 frames and counts a scan when the head turns at least 45° within 0.5 seconds. One sustained turn counts once.
  - The 45° threshold was set so that scan rates fall in the published range, then checked against two players. That agreement is a sanity check, not independent validation.
  - AWI is stable between halves, r = 0.854 across 69 player-matches with both halves tracked for at least 50% of the time.
  - In the five seconds before a pass, AWI averages 19.0 scans per minute against 12.1 over the whole half, a rise of 57% across 160 player-halves with pass data. That fits scanning before a decision.
  - 334 unit and property-based tests run without AWS access.
limits:
  - Stability shows a consistent measure, not that AWI measures awareness. We did not compare AWI with video-coded scans of these matches.
  - The threshold is anchored on published rates and two players, so agreement with published research is not independent evidence.
  - A scan already under way when the five seconds before a pass begin counts as a new one, so the 57% rise is somewhat overstated.
  - Head angles are projected onto the pitch plane, which compresses 3D turns. Occlusion in headers and sprints removes frames.
  - AWI counts every head turn, with or without the ball nearby. PQI scores body mechanics while pressing, not whether the press won the ball.
  - Five matches. Both metrics are experimental.
sources:
  - label: Project README
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/d97a36f5a616836cc8a96177c06d1ce311cf60ea/README.md'
    commit: d97a36f5a616836cc8a96177c06d1ce311cf60ea
    reviewedOn: '2026-12-23'
  - label: AWI analysis notebook with stored outputs
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/d97a36f5a616836cc8a96177c06d1ce311cf60ea/notebooks/analysis_awi_results.ipynb'
    commit: d97a36f5a616836cc8a96177c06d1ce311cf60ea
    reviewedOn: '2026-12-23'
  - label: AWI pipeline notebook with stored outputs, rate before passes
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/d97a36f5a616836cc8a96177c06d1ce311cf60ea/notebooks/run_awi_pipeline.ipynb'
    commit: d97a36f5a616836cc8a96177c06d1ce311cf60ea
    reviewedOn: '2026-12-23'
  - label: Competition PRFAQ with limitations
    url: 'https://github.com/itzmore-mph/football-body-intelligence/blob/d97a36f5a616836cc8a96177c06d1ce311cf60ea/submission/prfaq.md'
    commit: d97a36f5a616836cc8a96177c06d1ce311cf60ea
    reviewedOn: '2026-12-23'
links:
  - { label: Code and documentation, href: 'https://github.com/itzmore-mph/football-body-intelligence', kind: code }
  - { label: Competition recap, href: 'https://www.linkedin.com/feed/update/urn:li:activity:7510275272487936000/', kind: video }
---

## The competition

The entry answered Challenge 2, “Unlock the Power of 3D Football Data”. It was one of 138 projects from 370 students at 117 universities. We presented it at the DFB Campus in Frankfurt in June 2026, to a jury from adidas, DFL, AWS and Slalom.

## The two metrics

TRACAB’s skeleton data adds joints to the usual player position, among them the nose, neck, ears, shoulders, hips and knees, 50 times a second.

**AWI (Awareness Index)** counts head scans per minute. A scan is a head turn of at least 45° within half a second. The direction comes from the nose and neck, with the ears as a fallback.

**PQI (Pressure Quality Index)** scores body posture while a player presses, from 0 to 100. It combines orientation to the ball carrier (40%), knee stance (30%) and distance (30%), for every spell of at least 0.2 seconds within 5 metres.

Both are experimental, and neither has been compared with a coach’s view of the same scenes.

## What the results mean

A stable value between halves rules out a measure that is mostly noise. The measure could still be consistent about the wrong thing, such as heads following the ball. The rise before passes suggests scanning for a decision, but it comes from the same data.

## Processing

Each match is about 4 GB, or 141 million data points. The pipeline reads it from S3 and runs ten SageMaker jobs in parallel. Five matches took 15 to 20 minutes. We have not measured the cost of a full season.

## Next step

Code head scans by hand on video for players from every position group and compare them with AWI.
