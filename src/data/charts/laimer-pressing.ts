import type { ChartSource } from './types';

export interface PressingMeasure {
  key: 'volume' | 'rate' | 'regains90';
  label: string;
  title: string;
  unit: '' | '%';
  /** Values as published in the source, already rounded to one decimal. */
  laimer: number;
  median: number;
  rank: number;
  of: number;
  scaleMax: number;
  note: string;
  interval?: readonly [number, number];
  numerator?: number;
  denominator?: number;
}

export const laimerSource: ChartSource = {
  label: 'laimer-pressing-analysis README',
  url: 'https://github.com/itzmore-mph/laimer-pressing-analysis/blob/faa753c12841b489cc30cbbda40c948998f3d6da/README.md',
  commit: 'faa753c12841b489cc30cbbda40c948998f3d6da',
  reviewedOn: '2026-12-22',
};

export const laimerSample = {
  matches: 4,
  minutes: 283,
  cohort: '55 central and defensive midfielders with at least 180 minutes',
  cohortSize: 55,
  competition: 'UEFA EURO 2024',
  data: 'Hudl StatsBomb Open Data',
  dataUrl: 'https://github.com/statsbomb/open-data',
  rounding: 'One decimal, as in the source tables',
} as const;

export const teamContext = {
  seiwaldVolume: 24.4,
  seiwaldRate: 15.2,
  austriaRank: 3,
  teams: 24,
  laimerSquadRank: 3,
  squadSize: 12,
} as const;

export const pressingMeasures: readonly PressingMeasure[] = [
  {
    key: 'volume',
    label: 'Volume',
    title: 'Pressures per 90, adjusted to 50% possession',
    unit: '',
    laimer: 24.3,
    median: 15.9,
    rank: 7,
    of: 55,
    scaleMax: 30,
    note: 'Rank 7 of 55. Teammate Nicolas Seiwald pressed just as much (24.4). Austria ranked 3rd of 24 teams for adjusted pressing volume.',
  },
  {
    key: 'rate',
    label: 'Regain rate',
    title: 'Team regains within 5 s of his pressure',
    unit: '%',
    laimer: 13.1,
    median: 15.0,
    rank: 30,
    of: 55,
    scaleMax: 30,
    interval: [6.8, 23.8],
    numerator: 8,
    denominator: 61,
    note: 'Rank 30 of 55. The 95% Wilson interval, 6.8% to 23.8%, includes the median.',
  },
  {
    key: 'regains90',
    label: 'Regains / 90',
    title: 'Pressures followed by a quick regain, per 90, adjusted',
    unit: '',
    laimer: 2.6,
    median: 2.1,
    rank: 20,
    of: 55,
    scaleMax: 4,
    note: 'Rank 20 of 55. Adjusted to 50% possession.',
  },
];

/** What-if steps for the regain rate: one regain more or fewer out of 61 pressures. */
export const regainSteps = [7, 8, 9] as const;
export const regainRate = (regains: number, pressures = 61): number =>
  Math.round((regains / pressures) * 1000) / 10;
