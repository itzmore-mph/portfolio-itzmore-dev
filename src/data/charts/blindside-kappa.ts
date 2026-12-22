import type { ChartSource } from './types';

export const blindsideSource: ChartSource = {
  label: 'blindside README',
  url: 'https://github.com/itzmore-mph/blindside/blob/aa10b86e8a31f979b420a530b03125d4af333b86/README.md',
  commit: 'aa10b86e8a31f979b420a530b03125d4af333b86',
  reviewedOn: '2026-12-22',
};

/** Cohen's kappa between the XY proxy and the head-pose blind-side label, by carrier speed (m/s). */
export const kappaBySpeed = [
  { band: 'under 2', kappa: 0.09 },
  { band: '2 to 4', kappa: 0.31 },
  { band: '4 to 6', kappa: 0.54 },
  { band: 'over 6', kappa: 0.58 },
] as const;

export const blindsideFacts = {
  engagements: 1875,
  matches: 2,
  xyBlindShare: 45.5,
  headBlindShare: 20.5,
} as const;

const commit = 'aa10b86e8a31f979b420a530b03125d4af333b86';

export const blindsidePrereg: ChartSource = {
  label: 'Preregistration, approved before any outcome was joined to pose',
  url: `https://github.com/itzmore-mph/blindside/blob/${commit}/docs/PREREGISTRATION.md`,
  commit,
  reviewedOn: '2026-12-22',
};

export const blindsideInsights: ChartSource = {
  label: 'Tactical insights and power calculation',
  url: `https://github.com/itzmore-mph/blindside/blob/${commit}/docs/TACTICAL_INSIGHTS.md`,
  commit,
  reviewedOn: '2026-12-22',
};

/** Exploratory agreement and the preregistered test. README at the pinned commit. */
export const blindsideAgreement = {
  overallKappa: 0.28,
  overallKappaCi: [0.24, 0.31] as const,
  torsoBlindShare: 23.2,
  /** Share of engagements with the carrier below 2 m/s. */
  slowCarrierShare: 35,
  /** Head p_blind_side above 0.8 under both error bounds. */
  confidentlyBlind: 296,
  visualFieldDeg: 100,
  proxyAngleDeg: 100,
  poseFps: 25,
  joints: 29,
} as const;

export const blindsideTest = {
  possessionLosses: 217,
  logLossChange: -0.0002,
  logLossCi: [-0.0004, 0.0] as const,
  robustnessChecks: 10,
  oddsRatioCi: [0.84, 1.47] as const,
  /** Planning assumption, not a finding. */
  plannedOddsRatio: 1.25,
  lossesForPower: 700,
  matchesForPower: 7,
  power: 80,
  baselineMatches: 18,
} as const;
