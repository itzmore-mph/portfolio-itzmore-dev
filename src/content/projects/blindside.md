---
title: BLINDSIDE
order: 2
kicker: Research · Tracking and body pose
question: Can movement tell us where a player is looking?
teaser: Across 1,875 on-ball engagements in two matches, the movement proxy called 45.5% of pressures blind-side. Head pose called 20.5%. The two only agree when the carrier runs. A preregistered test found no detectable gain from pose for predicting possession loss.
category: [tracking, video]
status: Competition entry
draft: false
teaserFigure: blindside-kappa
result: Submitted to the SkillCorner X PySport Analytics Cup 2.0. Result pending.
audience: Research leads and data scientists who label pressing from tracking data.
contribution: Sole author of the entry, from the question and the preregistration to the orientation model with error propagation, the analysis, the Python package and the video.
finding: The XY proxy calls 45.5% of 1,875 pressures blind-side, head pose 20.5%. The two agree only when the carrier runs, with kappa 0.09 below 2 m/s and 0.58 above 6 m/s. A preregistered test found no detectable gain from pose for predicting possession loss.
action: Do not count blind-side pressures from XY alone when the carrier moves slower than 2 m/s, about a third of engagements. Check those clips on video before tagging them automatically.
actionLabel: For the research lead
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

## Two labels for the same press

Pressing a ball carrier from outside their field of view is a coaching staple. Tracking data has positions but no body orientation, so analysts use a proxy: the presser comes from behind the carrier’s direction of travel. SkillCorner’s open data adds broadcast body pose for two matches, 29 joints at 25 frames a second, which lets me check whom the proxy labels.

The proxy calls 45.5% of 1,875 engagements blind-side. Head pose calls 20.5%, torso pose 23.2%. The proxy flags more than twice as many.

## When the proxy is good enough

The disagreement depends on speed. A carrier who runs usually faces the direction of the run: above 6 m/s the hips point within 90° of the direction of travel in 99.7% of poses. A carrier who jogs or backs away can face the presser while moving away. That is where the proxy fails, and it is a third of all engagements.

Agreement by speed band is in the chart. Overall kappa is 0.28 (95% interval 0.24 to 0.31).

## The preregistered test

Before any outcome was set against pose, I fixed the question in writing. Does pose explain whether the pressed team loses the ball, beyond what XY tracking already explains? The answer is no detectable increment. Adding the pose features changed the out-of-sample log loss by −0.0002, and ten robustness checks agreed.

That is a null result, not evidence of no effect. With 217 possession losses, the effect of the blind-side probability could lie anywhere from a slight decrease to a clear increase in the odds of losing the ball. For an odds ratio of 1.25, an assumption for planning rather than a finding, about 700 losses would give 80% power. That is roughly seven matches. The design reruns unchanged once more pose matches are published.

## What I would do with it

Use XY labels for fast carriers and send slow-carrier presses to video before they enter any blind-side count. The package encodes that rule for matches without pose (`classify_xy_reliability`), and it installs on its own for anyone who wants to reuse the orientation model with its error bounds.
