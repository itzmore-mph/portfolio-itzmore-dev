---
title: Scout Report Kit
order: 6
kicker: Recruitment tool
question: Which parts of a scouting report can be filled in from data, and which need a scout?
teaser: A template that turns a Wyscout export into a two-page player report. Data fills in the profile and comparisons. Ratings, projection and recommendation stay with the scout.
subtitle: Two-page player reports from Wyscout exports
tags: [Scouting, Python, Reporting]
keyFindings:
  - { value: 2 pages, text: 'one with the recommendation for a sporting director, one with the evidence behind it.' }
  - { value: Never drafted, text: 'ratings, projection, fit and next step stay empty until the scout has watched the player.' }
related: [laimer, body-intelligence]
category: [recruitment]
status: Workflow template
draft: false
audience: Recruitment staff, heads of scouting and sporting directors.
contribution: Sole author of the report design, data pipeline, role score, drafting rules and fictional demo.
finding: The template computes percentiles, a role score and comparison players from the export. Everything that needs video is left for the scout and is visibly marked until it is written.
action: Read page one as the scout’s decision and page two as the evidence. Before comparing two reports, check which comparison group each one used.
actionLabel: For recruitment
baseline: Each metric is ranked against a comparison pool the scout chooses, made of players in the listed leagues and the same position group above a minutes threshold. A percentile of 50 is the pool average.
dataRights: Wyscout data is licensed, so real exports, real reports and personal settings are kept out of the repository. The public demo uses a fictional player and a fictional league export.
validation:
  - Drafted text is tagged “Data draft”, is replaced by anything the scout writes, and never changes the scout’s file.
  - Fields that need video (projection, fit, adaptation, next step, traits, grades) are never drafted. Until written they read “To be completed after video review”.
  - The report warns when a pool is small, because below 20 players one player moves a percentile by about 100 / n points.
  - A second pool can be checked, for example after a transfer. A drop of 30 or more percentile points in the role score adds a risk line.
limits:
  - Percentiles and the role score describe output in one league and role. They do not adjust for league strength, team style or possession beyond Wyscout’s possession-adjusted metrics.
  - Several leagues in one pool are compared as if they were equal in level.
  - Role weights express a playing style chosen by the scout, not a fit to later success. Only the centre-back template has explicit weights; the others weight every metric equally.
  - I have not yet tested how far a changed role weight reorders a shortlist, so this page makes no claim about ranking stability.
  - Event data only. Off-ball work and physical output come from the video grades, not the data.
sources:
  - label: README with report structure, methodology and limitations
    url: 'https://github.com/itzmore-mph/scout-report-template/blob/6ddfd3c877085363a1676e692ea4a2d101421aee/README.md'
    commit: 6ddfd3c877085363a1676e692ea4a2d101421aee
    reviewedOn: '2026-12-22'
  - label: Fictional demo player file
    url: 'https://github.com/itzmore-mph/scout-report-template/blob/6ddfd3c877085363a1676e692ea4a2d101421aee/reports/example_cb.yaml'
    commit: 6ddfd3c877085363a1676e692ea4a2d101421aee
    reviewedOn: '2026-12-22'
links:
  - { label: Code and demo, href: 'https://github.com/itzmore-mph/scout-report-template', kind: code }
---

## Two scales

Everything the scout grades runs from 1 to 7, measured against the club’s own level. A 4 means good enough for this club. Everything computed from data runs from 0 to 100, measured against the comparison group. A 90 means better than most players in that group, league and role. The report keeps the two apart.

## The role score

For each metric, the score takes the distance from the group average in standard deviations and weights it for a role, such as a ball-playing centre-back. It is shown as a percentile with a rank.

The demo player, Jonas Brandt, is fictional, and so are the clubs and the league.

## Next step

Change one role weight and count how many of the top ten change. Until that has been tested, a ranking is a starting point for video work.
