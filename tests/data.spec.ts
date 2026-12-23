import { test, expect } from '@playwright/test';
import { pressingMeasures, regainRate, laimerSample, teamContext, laimerSource } from '../src/data/charts/laimer-pressing';
import { kappaBySpeed, blindsideFacts } from '../src/data/charts/blindside-kappa';

// Values copied by hand from the source READMEs at the pinned commits (reviewed 2026-12-22).
test('Laimer values match the source table', () => {
  const byKey = Object.fromEntries(pressingMeasures.map((m) => [m.key, m]));
  expect([byKey.volume.laimer, byKey.volume.median, byKey.volume.rank]).toEqual([24.3, 15.9, 7]);
  expect([byKey.rate.laimer, byKey.rate.median, byKey.rate.rank]).toEqual([13.1, 15.0, 30]);
  expect([byKey.rate.numerator, byKey.rate.denominator]).toEqual([8, 61]);
  expect(byKey.rate.interval).toEqual([6.8, 23.8]);
  expect([byKey.regains90.laimer, byKey.regains90.median, byKey.regains90.rank]).toEqual([2.6, 2.1, 20]);
  expect([laimerSample.matches, laimerSample.minutes, laimerSample.cohortSize]).toEqual([4, 283, 55]);
  expect([teamContext.seiwaldVolume, teamContext.austriaRank, teamContext.teams]).toEqual([24.4, 3, 24]);
  expect(laimerSource.url).toContain(laimerSource.commit);
});

test('regain rate is consistent with 8 of 61 and moves about 1.6 points per regain', () => {
  expect(regainRate(8)).toBe(13.1);
  expect(regainRate(7)).toBe(11.5);
  expect(regainRate(9)).toBe(14.8);
});

test('every chart value fits inside its scale', () => {
  for (const m of pressingMeasures) {
    expect(m.laimer).toBeLessThanOrEqual(m.scaleMax);
    expect(m.median).toBeLessThanOrEqual(m.scaleMax);
    if (m.interval) expect(m.interval[1]).toBeLessThanOrEqual(m.scaleMax);
  }
});

test('BLINDSIDE kappa values match the source', () => {
  expect(kappaBySpeed.map((k) => k.kappa)).toEqual([0.09, 0.31, 0.54, 0.58]);
  expect(blindsideFacts).toEqual({ engagements: 1875, matches: 2, xyBlindShare: 45.5, headBlindShare: 20.5 });
});

import { readFileSync } from 'node:fs';
import { awiByPosition, awiFacts, awiSample, awiSource } from '../src/data/charts/body-intelligence-awi';
import { clipValidation, pitchControlSample, pitchControlFacts, thesisSource } from '../src/data/charts/pitch-control-validation';
import { blindsideAgreement, blindsideTest, blindsideSource } from '../src/data/charts/blindside-kappa';
import { phase1Lines, phase1Sample, opticalPitchSource } from '../src/data/charts/opticalpitch-phase1';
import { scoutSources } from '../src/data/scout-report-anatomy';

// Values copied by hand from the sources at the pinned commits (reviewed 2026-12-22).
test('Body Intelligence values match the notebook and README', () => {
  expect(awiByPosition.map((g) => [g.code, g.mean, g.n])).toEqual([
    ['DM', 16.0, 43], ['CB', 13.5, 33], ['FW', 12.7, 24], ['WM', 12.4, 18], ['FB', 11.8, 9], ['CM', 11.3, 13], ['GK', 5.9, 12],
  ]);
  expect(awiByPosition.reduce((s, g) => s + g.n, 0)).toBeLessThanOrEqual(awiSample.activeRows);
  expect([awiFacts.crossHalfR, awiFacts.crossHalfPairs, awiFacts.prePassUplift]).toEqual([0.854, 69, 57]);
  const { half, before } = awiFacts.prePass;
  expect(Math.round((before / half - 1) * 100)).toBe(awiFacts.prePassUplift);
  expect(readFileSync('src/content/projects/body-intelligence.md', 'utf8')).toContain(`value: +${awiFacts.prePassUplift}%`);
  expect(awiSource.url).toContain(awiSource.commit);
});

test('pitch control values match thesis Table 10', () => {
  const byKey = Object.fromEntries(clipValidation.map((m) => [m.key, m]));
  expect(byKey.pc_in_box).toMatchObject({ pipeline: 0.486, reference: 0.282, bias: 0.204, ci: [0.097, 0.317], wilcoxonP: 0.004 });
  expect(byKey.pc_at_ball).toMatchObject({ bias: -0.029, ci: [-0.083, 0.016] });
  // Only the penalty box interval excludes zero.
  const off = clipValidation.filter((m) => m.ci[0] > 0 || m.ci[1] < 0).map((m) => m.key);
  expect(off).toEqual(['pc_in_box']);
  for (const m of clipValidation) {
    expect(m.bias).toBeCloseTo(m.pipeline - m.reference, 2);
    expect(m.ci[0]).toBeLessThanOrEqual(m.bias);
    expect(m.ci[1]).toBeGreaterThanOrEqual(m.bias);
  }
  expect([pitchControlSample.clipsProcessed, pitchControlSample.clipsEvaluated, pitchControlSample.framesEvaluated]).toEqual([33, 21, 651]);
  expect([pitchControlFacts.boxAttackerFramesPipeline, pitchControlFacts.boxAttackerFramesReference]).toEqual([303, 27]);
  expect(thesisSource.url).toContain(thesisSource.commit);
});

test('BLINDSIDE agreement and preregistered test match the README', () => {
  expect([blindsideAgreement.overallKappa, ...blindsideAgreement.overallKappaCi]).toEqual([0.28, 0.24, 0.31]);
  expect([blindsideTest.possessionLosses, blindsideTest.logLossChange, ...blindsideTest.oddsRatioCi]).toEqual([217, -0.0002, 0.84, 1.47]);
  expect(blindsideSource.url).toContain(blindsideSource.commit);
});

test('OpticalPitch Phase 1 lines match the README', () => {
  expect(phase1Lines).toHaveLength(12);
  expect(phase1Lines.filter((l) => l.met === false)).toHaveLength(0);
  expect([phase1Sample.clips, phase1Sample.games]).toEqual([49, 3]);
  // The research repository is private: the source names the commit and links nowhere.
  expect(opticalPitchSource.private).toBe(true);
  expect(opticalPitchSource.url).toBeUndefined();
});

test('case frontmatter sources use the same commits as the data files', () => {
  const pairs: [string, string][] = [
    ['body-intelligence', awiSource.commit],
    ['pitch-control', thesisSource.commit],
    ['blindside', blindsideSource.commit],
    ['opticalpitch', opticalPitchSource.commit],
    ['scouting', scoutSources[0].commit],
  ];
  for (const [id, commit] of pairs) {
    expect(readFileSync(`src/content/projects/${id}.md`, 'utf8'), id).toContain(`commit: ${commit}`);
  }
});
