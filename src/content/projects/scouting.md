---
title: Scout Report Kit
order: 5
kicker: Recruitment workflow
question: How much of a scout report can be automated?
teaser: A template that turns Wyscout exports into two-page reports, while the scout’s video judgement stays in writing. Demo with a fictional player.
category: [recruitment]
status: Workflow template
draft: false
audience: Recruitment staff, heads of scouting and sporting directors.
contribution: Sole author of the template, covering the report design, the data pipeline, the role score, the drafting rules and the fictional demo.
finding: A scout report splits into what an export can compute (percentiles, role score, comparison players, factual risks) and what only video can supply (ratings, projection, fit, traits). The template drafts the first and never drafts the second.
action: Read page one as the scout’s decision and page two as its evidence. Treat every percentile as a statement about the comparison pool, and ask which pool was used before comparing two reports.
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

## Two pages, two readers

A recruitment meeting needs a decision first and evidence second. Page one works on its own for a sporting director: recommendation, current and potential rating against the club’s level, projection, fit and next step, with a data profile alongside. Page two is for the people who will challenge it: grades in four areas, a log of the matches watched with an evidence rating, scatter plots against comparison players, traits with clip references, and each interpretation tagged “Video + data”, “Video only” or “Data only”.

The demo player, Jonas Brandt, is fictional, and so are the clubs and the league. The diagram shows where each block comes from. It is not a screenshot and shows no percentiles.

## Where the scout decides, and where the pool decides

Everything the scout grades uses one scale from 1 to 7, measured against the club’s own level, so a 4 means good enough for this club. Everything computed from data uses 0 to 100, measured against the comparison pool, so a 90 means better than most players in that pool, in that league and role. The two scales answer different questions and the report never mixes them.

The template fills in the parts that an export can support and leaves the rest visibly empty. A scout cannot accidentally send a report whose projection was written by the data.

## The role score

For each metric of a position template, the role score takes the distance from the pool mean in standard deviations and averages these with the weights of a role, for example a ball-playing centre-back. It is shown as a percentile with a rank. Averaging distances rather than percentiles keeps a clear lead worth more than a narrow one.

The data profile is a pizza chart rather than a radar. For one player against one pool, percentiles share a single scale, and the order of the slices does not change the impression.

## What I would test before using it on a shortlist

Change one role weight and count how many of the top ten change. Until that has been run, a ranking is a starting point for video, not a result.
