---
title: Konrad Laimer pressing analysis
order: 1
kicker: Coaching report · EURO 2024
question: What sets Konrad Laimer’s pressing apart?
teaser: He ranked 7th of 55 midfielders for pressing volume. Austria won the ball back within five seconds after 8 of his 61 pressures, close to the midfield median. His edge is workload, not hit rate.
category: [coaching]
status: Course project
draft: false
audience: Coaches and heads of analysis assessing a midfielder’s pressing.
contribution: Sole author of the question, hypotheses, regain rule, analysis, validation and the two-page coach report. Project 1 of Twelve Football’s Soccermatics Pro course.
finding: Laimer presses at a volume few midfielders reach, 7th of 55. Quick regains follow his pressures at a typical rate, 30th of 55, and four matches cannot separate that rate from the median.
action: Pick him for workload rather than hit rate, judge him together with Nicolas Seiwald, and review on video what his high pressures forced when no regain followed.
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

## Two measures, two different stories

Pressing volume counts how often Laimer closed down an opponent who had the ball. The quick-regain rate asks how often Austria then won the ball within five seconds. The two measures rank him 7th and 30th of 55 midfielders.

The volume is clear: 24.3 adjusted pressures per 90 against a median of 15.9. The rate is not. Eight regains from 61 pressures give 13.1%, and one regain more or fewer moves that by about 1.6 percentage points. The interval around his rate includes the median, so the data does not show that he is better or worse than a typical midfielder at winning the ball back. It only shows that four matches cannot tell.

## A team outcome, not individual credit

A quick regain belongs to the team. Laimer made the ball-winning action himself in four of the eight. His pressure may have forced the pass that a teammate intercepted, or the regain may have happened despite it. Event data cannot separate the two.

## The team around him

Austria pressed more than almost anyone at the tournament: 3rd of 24 teams for adjusted volume, behind only Croatia and Spain. Inside that system Laimer was 3rd of 12 Austrian outfield players, and Nicolas Seiwald pressed just as much (24.4 per 90, 15.2% regain rate). For a coach this means judging him as part of a high-volume pair, not as a lone outlier.

## What I would check on video

Four of the eight quick regains came in one 37-minute spell on the right wing against France. That looks striking, but midfielders regain at a similar rate in every third of the pitch, so it is a lead, not a pattern. I would review those sequences together with the unsuccessful pressures: who closed the next passing lane, how the support angles behind him looked, and whether his high pressures forced long balls or rushed decisions without an immediate regain. The report appendix lists the eight regains with match clock times.

## How the measures are defined

| Term | Definition |
|---|---|
| Pressure | StatsBomb *Pressure* event: a player closes down an opponent who is receiving, carrying or releasing the ball. It need not win the ball. |
| Quick regain | After a pressure made while the opponent has the ball, the pressing team wins the ball within 5 seconds and starts the next possession, with no opponent shot in between. |
| Quick-regain rate | Pressures followed by a quick regain, divided by pressures made while the opponent had the ball. |
| Possession adjustment | Per match: pressures × 0.5 / the opponent’s share of passes. |
| Comparison group | Players whose most frequent position was central or defensive midfield, with at least 180 minutes (n = 55). |
