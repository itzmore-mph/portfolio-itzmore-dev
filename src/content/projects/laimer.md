---
title: Konrad Laimer Pressing Analysis
order: 3
kicker: Player analysis
question: How often did Laimer press at EURO 2024, and how often did Austria win the ball back straight after?
teaser: Laimer pressed more often than most midfielders at EURO 2024, ranking 7th of 55. Austria regained the ball within five seconds after 13.1% of those presses, close to the midfield median.
subtitle: Pressing volume and quick regains at EURO 2024
tags: [Event data, Pressing, Coach report]
keyFindings:
  - { value: 7th of 55, text: 'midfielders for pressing volume, with 24.3 adjusted pressures per 90 against a median of 15.9.' }
  - { value: 13.1%, text: 'of his pressures led to a team regain within five seconds, 8 of 61. The median is 15.0%.' }
  - { value: 4 matches, text: 'cannot separate his regain rate from the median. The 95% interval runs from 6.8% to 23.8%.' }
related: [blindside, scouting]
category: [coaching]
status: Course project
draft: false
audience: Coaches and heads of analysis assessing a midfielder’s pressing.
contribution: Sole author of the question, regain rule, analysis, validation and coach report. Project 1 of Twelve Football’s Soccermatics Pro course.
finding: Laimer’s pressing volume at EURO 2024 was among the highest in midfield. His quick-regain rate was ordinary, and four matches are too few to call it better or worse than that.
action: Read volume and regain rate separately, and look at Laimer together with Nicolas Seiwald, who pressed just as often. Use video to see what the high presses forced when no regain followed.
baseline: Median of 55 central and defensive midfielders at EURO 2024 with at least 180 minutes, per 90 and adjusted to 50% possession. Team context from all 24 teams.
dataRights: Hudl StatsBomb Open Data, used under the StatsBomb Open Data terms with attribution on every figure. No proprietary data.
validation:
  - Hypotheses, and the results that would contradict them, were stated before the analysis.
  - Hand-read event sequences confirm that the regain rule labels real passages of play.
  - Tournament-wide checks show no regain timed on a non-ball event or before its pressure.
  - A 95% Wilson interval for his regain rate.
  - Across four versions of the regain rule he stays between the 33rd and 47th percentile. A 270-minute threshold, or his central-midfield minutes alone, leave the conclusions unchanged.
limits:
  - Four matches and 283 minutes.
  - A regain after his pressure is a team outcome. Laimer made the ball-winning action himself in four of the eight.
  - Event data only. Pressures that force a back pass or a long ball without a regain are not rewarded, and off-ball positioning is not visible.
  - The interval treats pressures as independent. His 61 pressures fall in 54 opponent possessions, so the real uncertainty is somewhat larger.
  - Possession is estimated from pass share, and first-half added time is not counted in the minutes.
sources:
  - label: Project README and result tables
    url: 'https://github.com/itzmore-mph/laimer-pressing-analysis/blob/faa753c12841b489cc30cbbda40c948998f3d6da/README.md'
    commit: faa753c12841b489cc30cbbda40c948998f3d6da
    reviewedOn: '2026-12-22'
  - label: Analysis notebook with decision log
    url: 'https://github.com/itzmore-mph/laimer-pressing-analysis/blob/faa753c12841b489cc30cbbda40c948998f3d6da/laimer_pressing_analysis.ipynb'
    commit: faa753c12841b489cc30cbbda40c948998f3d6da
    reviewedOn: '2026-12-22'
links:
  - { label: Coaching report, href: 'https://github.com/itzmore-mph/laimer-pressing-analysis/blob/main/report/report.pdf', kind: report }
  - { label: Method and notebook, href: 'https://github.com/itzmore-mph/laimer-pressing-analysis', kind: code }
---

## Volume and regains

The volume measure counts how often Laimer closed down an opponent on the ball, adjusted to equal possession. The regain rate asks how often Austria then won the ball within five seconds.

One regain more or fewer moves his rate by about 1.6 percentage points. That is why the chart shows an interval and lets you try 7 or 9 regains instead of 8.

A quick regain also belongs to the team. Laimer made the ball-winning action himself in four of the eight. In the others his pressure may have forced the mistake, or the regain may have happened anyway. Event data cannot tell the two apart.

## The team around him

Austria ranked 3rd of 24 teams for adjusted pressing volume, behind Croatia and Spain. Within the squad, Laimer was 3rd of 12 outfield players. Nicolas Seiwald had almost the same volume (24.4 per 90) and a 15.2% regain rate.

## What I would check on video

Four of the eight regains came in one 37-minute spell on the right wing against France. Midfielders regain at a similar rate in every third of the pitch, so I would treat that as something to look at, not as a pattern. The report lists all eight with match clock times. I would watch them next to the presses that led nowhere: who closed the next pass, and whether the press forced a long ball.

## Definitions

| Term | Definition |
|---|---|
| Pressure | StatsBomb *Pressure* event: a player closes down an opponent who is receiving, carrying or releasing the ball. |
| Quick regain | After a pressure made while the opponent has the ball, the pressing team wins it within 5 seconds and starts the next possession, with no opponent shot in between. |
| Possession adjustment | Per match: pressures × 0.5 / the opponent’s share of passes. |
| Comparison group | Players whose most frequent position was central or defensive midfield, with at least 180 minutes (n = 55). |
