/**
 * Writing. Each entry names its authorship and how the link was checked.
 * World Cup of Data: listed without per-article links or co-author names (decided by Moritz, 2026-12-22),
 * because the analyses sit behind a free registration and their bylines cannot be checked publicly.
 */
export interface WritingItem {
  title: string;
  kind: string;
  where: string;
  href: string;
  authorship: string;
  summary: string;
  note?: string;
  related?: { href: string; label: string };
}

export const writing: readonly WritingItem[] = [
  {
    title: 'Beyond player detection: can we trust football data extracted from video?',
    kind: 'Article',
    where: 'Medium',
    href: 'https://medium.com/@itzmore.dev/beyond-player-detection-can-we-trust-football-data-extracted-from-video-9741ab6d1caf',
    authorship: 'Sole author',
    summary: 'Detecting players well does not make football data extracted from broadcast video trustworthy.',
  },
  {
    title: 'Pitch control from broadcast video',
    kind: 'MSc thesis',
    where: 'GitHub',
    href: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/main/report.md',
    authorship: 'Sole author',
    summary: 'A computer vision pipeline for set pieces, evaluated against SoccerNet reference positions. Graded 100 of 100 points.',
    related: { href: '/projects/pitch-control/', label: 'Read the case' },
  },
  {
    title: 'World Cup of Data: match analyses of the 2026 FIFA World Cup',
    kind: 'Co-authored analyses',
    where: 'Sports Data Campus',
    href: 'https://worldcup2026.sportsdatacampus.com/',
    authorship: 'Co-author',
    summary: 'Mexico vs South Africa, Canada vs Qatar and Group G, written as part of the Sports Data Campus series.',
    note: 'The analyses require a free registration on the project site.',
  },
];
