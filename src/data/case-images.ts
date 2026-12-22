import type { ImageMetadata } from 'astro';
import type { ChartSource } from './charts/types';
import laimerReport from '../assets/cases/laimer-report-p1.png';
import scoutReport from '../assets/cases/scouting-report-p1.png';
import blindsideCaseStudy from '../assets/cases/blindside-tactical-case-study.png';

/**
 * One real image per case page: an unchanged output of the project, taken from its repository at a pinned commit.
 * No frames from match video, no invented screenshots. Every number the image shows is also stated in text
 * on the case page, so the image is never the only carrier of a result.
 */
export interface CaseImage {
  image: ImageMetadata;
  alt: string;
  title: string;
  /** Optional; left out when the image already carries its own note. */
  caption?: string;
  /** Where the image leads, e.g. the full report. */
  href?: string;
  hrefLabel?: string;
  /** Data credit shown with the image. `statsbomb: true` adds the logo (StatsBomb User Agreement, clause 1.4). */
  credit: string;
  statsbomb?: boolean;
  fictional?: boolean;
  source: ChartSource;
}

const laimerCommit = 'faa753c12841b489cc30cbbda40c948998f3d6da';
const scoutCommit = '6ddfd3c877085363a1676e692ea4a2d101421aee';
const blindsideCommit = 'aa10b86e8a31f979b420a530b03125d4af333b86';

export const caseImages: Record<string, CaseImage> = {
  laimer: {
    image: laimerReport,
    alt: 'Page 1 of the coach report. Headline: Konrad Laimer, top-tier pressing volume, typical regain rate. Three key numbers: 24.3 pressures per 90, a quick-regain rate of 13.1% (8 of 61) and Austria 3rd of 24 teams for pressing volume. Below, the starting hypothesis and a scatter plot of 55 midfielders, with Laimer in the expected zone.',
    title: 'The coach report, page 1 of 4',
    caption: 'The deliverable as the coach receives it: key numbers, the hypothesis stated before the analysis, and Laimer against 55 midfielders.',
    href: `https://github.com/itzmore-mph/laimer-pressing-analysis/blob/${laimerCommit}/report/report.pdf`,
    hrefLabel: 'Open the full report (PDF)',
    credit: 'Data: Hudl StatsBomb Open Data, UEFA EURO 2024.',
    statsbomb: true,
    source: {
      label: 'report/report.pdf, page 1',
      url: `https://github.com/itzmore-mph/laimer-pressing-analysis/blob/${laimerCommit}/report/report.pdf`,
      commit: laimerCommit,
      reviewedOn: '2026-12-22',
    },
  },
  scouting: {
    image: scoutReport,
    alt: 'Page 1 of the demo scout report for the fictional left centre-back Jonas Brandt: a recommendation box (Sign, current 3 of 7, potential 4 of 7) with fit, adaptation and next step, a written summary, strengths, areas to develop and risks, and a radial data profile of percentiles against 53 centre-backs with a role score of 97 of 100.',
    title: 'The demo report, page 1 of 2',
    caption: 'The video judgement leads (recommendation, summary, strengths and risks); the data profile sits beside it. Rendered with the paper theme from the repository’s demo files.',
    credit: 'Fictional demo: Jonas Brandt, the clubs, the league and the Wyscout-format export do not exist.',
    fictional: true,
    source: {
      label: 'reports/example_cb.yaml with data/demo_wyscout_export.xlsx, rendered with --theme paper',
      url: `https://github.com/itzmore-mph/scout-report-template/blob/${scoutCommit}/reports/example_cb.yaml`,
      commit: scoutCommit,
      reviewedOn: '2026-12-22',
    },
  },
  blindside: {
    image: blindsideCaseStudy,
    alt: 'Two pressing engagements seen from above. A: a slow carrier at 1.5 m/s. The movement proxy calls the press blind-side, 174 degrees off the direction of travel, while head pose shows the presser in view. B: a running carrier at 4.6 m/s. Both labels call the press blind-side.',
    title: 'The original figure from the study',
    caption: 'Both sequences above as published, with every player and the error range of the head direction.',
    credit: 'Data: SkillCorner open data, A-League.',
    source: {
      label: 'docs/figures/tactical_case_study.png',
      url: `https://github.com/itzmore-mph/blindside/blob/${blindsideCommit}/docs/figures/tactical_case_study.png`,
      commit: blindsideCommit,
      reviewedOn: '2026-12-22',
    },
  },
};
