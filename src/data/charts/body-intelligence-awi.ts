import type { ChartSource } from './types';

/**
 * Football Body Intelligence (AWS World Sports Innovation Cup 2026 finalist entry).
 * Derived, aggregated values only. Raw TRACAB data and result files stay out of every public repository.
 * Publishing derived AWI and PQI values was approved by Moritz on 2026-12-22.
 */
const commit = '37cd0e5223114058bad428cf0f5edfda7c3a8f9b';
const repo = 'https://github.com/itzmore-mph/football-body-intelligence/blob';

export const awiSource: ChartSource = {
  label: 'AWI analysis notebook, stored outputs',
  url: `${repo}/${commit}/notebooks/analysis_awi_results.ipynb`,
  commit,
  reviewedOn: '2026-12-22',
};

export const fbiReadme: ChartSource = {
  label: 'Project README',
  url: `${repo}/${commit}/README.md`,
  commit,
  reviewedOn: '2026-12-22',
};

export const fbiPrfaq: ChartSource = {
  label: 'Competition PRFAQ with limitations',
  url: `${repo}/${commit}/submission/prfaq.md`,
  commit,
  reviewedOn: '2026-12-22',
};

export const awiSample = {
  matches: 5,
  phaseRows: 400,
  /** Player-halves tracked for at least 50% of the half. */
  activeRows: 168,
  coverageMin: 50,
  frameRate: 50,
  unit: 'head scans per minute',
  rounding: 'One decimal; the notebook prints two',
} as const;

/** Mean AWI by position group, active player-halves (coverage at least 50%). Notebook cell output, rounded to one decimal. */
export const awiByPosition = [
  { group: 'Defensive midfield', code: 'DM', mean: 16.0, n: 43 },
  { group: 'Centre-back', code: 'CB', mean: 13.5, n: 33 },
  { group: 'Forward', code: 'FW', mean: 12.7, n: 24 },
  { group: 'Wide midfield', code: 'WM', mean: 12.4, n: 18 },
  { group: 'Full-back', code: 'FB', mean: 11.8, n: 9 },
  { group: 'Central midfield', code: 'CM', mean: 11.3, n: 13 },
  { group: 'Goalkeeper', code: 'GK', mean: 5.9, n: 12 },
] as const;

export const awiScaleMax = 20;

export const awiFacts = {
  /** Pearson r between first- and second-half AWI of the same player in the same match. */
  crossHalfR: 0.854,
  /** Player-match pairs with both halves at coverage of at least 50%. */
  crossHalfPairs: 69,
  /** AWI in the five seconds before a pass, relative to the player's whole-half rate. */
  prePassUplift: 59,
  /** AWI against PQI on all player-halves where both are defined. */
  awiPqiR: -0.11,
  awiPqiN: 198,
  scanThresholdDeg: 45,
  scanWindowS: 0.5,
  pqiWeights: { orientation: 40, stance: 30, proximity: 30 },
  tests: 334,
} as const;
