---
title: BLINDSIDE
order: 1
kicker: Pressing research
question: Can the direction a player runs tell us which presses come from the blind side?
teaser: A press is often called blind-side when it arrives from behind the carrier’s direction of travel. Checked against body pose in 1,875 presses, that label applies more than twice as often as head orientation suggests.
subtitle: Movement direction and head orientation in pressing
tags: [Tracking data, Body pose, Python]
keyFindings:
  - { value: 45.5% vs 20.5%, text: 'of presses count as blind-side by movement direction and by head orientation.' }
  - { value: 0.09 to 0.58, text: 'agreement (kappa) between the two labels, from carriers below 2 m/s to carriers above 6 m/s.' }
  - { value: No gain, text: 'from head orientation when predicting possession loss, in a test fixed in advance. With 217 losses, a moderate effect cannot be ruled out.' }
related: [body-intelligence, pitch-control]
category: [tracking, video]
status: Competition entry
draft: false
result: Submitted to the SkillCorner X PySport Analytics Cup 2.0. Result pending.
audience: Research leads and data scientists who label pressing from tracking data.
contribution: Sole author of the question, preregistration, orientation model, analysis, Python package and video.
finding: Movement direction flags more than twice as many blind-side presses as head orientation does. The two labels agree when the carrier runs and drift apart when the carrier is slow.
action: Treat blind-side labels from tracking data with care when the carrier moves slower than 2 m/s, about a third of presses. Check those clips on video before counting them.
actionLabel: For the analyst
baseline: The XY proxy that analysts use without pose, which counts a presser as blind-side when arriving more than 100° off the carrier’s direction of travel. For the outcome test, an XY-only model trained on 18 matches without pose.
dataRights: SkillCorner open data, with broadcast tracking and body pose for two matches, published openly by SkillCorner and pinned by checksum. No proprietary data.
validation:
  - Every joint comes with a predicted error. It is propagated by Monte Carlo into the facing angle and reported as a bracket between an upper and a lower bound, because joint errors may be correlated.
  - The outcome, the baseline, the features and the model were fixed in a preregistration before any outcome was joined to pose.
  - Adding pose changed the out-of-sample log loss by −0.0002 (95% interval −0.0004 to 0.0000) under both bounds. None of ten robustness checks changed that.
  - Agreement by speed is exploratory and uses no outcome.
limits:
  - Two matches. The intervals describe possessions inside them, not other matches or leagues.
  - Neither label shows gaze. The ear axis stands in for where the carrier looks, and a carrier who scanned half a second earlier still counts as blind.
  - Kappa measures agreement, not accuracy. Without ground truth, “pose adds orientation” and “one label is noisy” cannot be separated.
  - 217 possession losses can neither show nor exclude a moderate effect. The odds ratio interval runs from 0.84 to 1.47 per standard deviation.
  - The error model and the 100° visual field are assumptions, each with a sensitivity check.
sources:
  - label: Project README
    url: 'https://github.com/itzmore-mph/blindside/blob/aa10b86e8a31f979b420a530b03125d4af333b86/README.md'
    commit: aa10b86e8a31f979b420a530b03125d4af333b86
    reviewedOn: '2026-12-22'
  - label: Preregistration
    url: 'https://github.com/itzmore-mph/blindside/blob/aa10b86e8a31f979b420a530b03125d4af333b86/docs/PREREGISTRATION.md'
    commit: aa10b86e8a31f979b420a530b03125d4af333b86
    reviewedOn: '2026-12-22'
  - label: Tactical insights and power calculation
    url: 'https://github.com/itzmore-mph/blindside/blob/aa10b86e8a31f979b420a530b03125d4af333b86/docs/TACTICAL_INSIGHTS.md'
    commit: aa10b86e8a31f979b420a530b03125d4af333b86
    reviewedOn: '2026-12-22'
links:
  - { label: Code and study, href: 'https://github.com/itzmore-mph/blindside', kind: code }
  - { label: Video, href: 'https://youtu.be/gsqtVK8diJw', kind: video }
---

## Why the two labels differ

Tracking data usually holds positions but no body orientation. Analysts therefore use the direction of travel as a stand-in for where a player faces. SkillCorner’s open data adds body pose for two matches, 29 joints at 25 frames a second, which makes it possible to check that stand-in.

A running player mostly faces the direction of the run. Above 6 m/s, the hips point within 90° of it in 99.7% of poses. A player who jogs or backs away can face the presser while moving away from them. The first sequence above shows exactly that, and it is one of the clearest cases in the data, not a typical one.

Torso orientation gives a similar share to the head, 23.2%. Across all speeds, kappa between movement and head labels is 0.28 (95% interval 0.24 to 0.31).

## The test on possession loss

Before joining any outcome to the pose data, I wrote down one question: does head orientation help predict whether the pressed team loses the ball, beyond what positions already tell us?

It did not, measurably. Adding pose changed the out-of-sample log loss by −0.0002, and ten robustness checks gave the same answer. The sample limits what this means. With 217 possession losses the effect could be slightly negative or clearly positive. Detecting an odds ratio of 1.25, a planning assumption, with 80% power would take about 700 losses, or roughly seven matches.

## Using it

The Python package includes a rule that marks movement-based labels as reliable or not by carrier speed (`classify_xy_reliability`). The orientation model, with its error bounds, can be installed on its own.
