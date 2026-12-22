/**
 * Anatomy of the Scout Report Kit's two-page report, rebuilt from the README and the fictional demo file
 * (reports/example_cb.yaml) at the pinned commit. The player Jonas Brandt, the clubs and the league are fictional.
 * No percentile, role score or comparison player is shown: those come from a generated report, not from this page.
 */
const commit = '6ddfd3c877085363a1676e692ea4a2d101421aee';
const repo = 'https://github.com/itzmore-mph/scout-report-template/blob';

export const scoutSources = [
  { label: 'README: report structure, methodology and limitations', url: `${repo}/${commit}/README.md`, commit, reviewedOn: '2026-12-22' },
  { label: 'Fictional demo player file', url: `${repo}/${commit}/reports/example_cb.yaml`, commit, reviewedOn: '2026-12-22' },
] as const;

export type BlockSource = 'scout' | 'cohort' | 'facts';

export const sourceLabel: Record<BlockSource, string> = {
  scout: 'Scout judgement',
  cohort: 'Depends on the comparison pool',
  facts: 'Facts from the export',
};

export interface ReportBlock {
  title: string;
  source: BlockSource;
  /** Fictional demo content, where the demo file states it. */
  demo?: string;
  note?: string;
}

export const reportPages: readonly { page: string; purpose: string; blocks: readonly ReportBlock[] }[] = [
  {
    page: 'Page 1',
    purpose: 'The decision, readable on its own by a sporting director',
    blocks: [
      { title: 'Header', source: 'facts', demo: 'Jonas Brandt, 17, left centre-back, on loan', note: 'Foot, height, contract, minutes from the export when left empty' },
      { title: 'Decision box', source: 'scout', demo: 'Sign · rating 3 now, 4 potential, on a 1 to 7 scale against the club’s level', note: 'Recommendation, rating, level, projection, fit, next step' },
      { title: 'Summary, strengths, development, risks', source: 'scout', note: 'Drafted from the data and tagged “Data draft” until the scout writes them' },
      { title: 'Data profile', source: 'cohort', note: 'Percentiles and role score against the chosen pool' },
    ],
  },
  {
    page: 'Page 2',
    purpose: 'The evidence behind the decision',
    blocks: [
      { title: 'Four-corner grades', source: 'scout', note: 'Technical, tactical, physical, psychological; 1 to 7' },
      { title: 'Observation log', source: 'scout', demo: 'Four matches, one of them live', note: 'Evidence confidence states what is missing to reach High' },
      { title: 'Two scatter plots', source: 'cohort', note: 'The player and the closest comparison players in the pool' },
      { title: 'In and out of possession', source: 'scout', note: 'Traits with clip references' },
      { title: 'Data and video', source: 'scout', note: 'Each line tagged “Video + data”, “Video only” or “Data only”' },
    ],
  },
];
